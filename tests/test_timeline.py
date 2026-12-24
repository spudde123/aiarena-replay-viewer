import base64
from dataclasses import replace

import numpy as np
import pytest
from _decoders import decode_chunk_frames, decode_compact_detail

from sc2_remote_viewer.demo import DEMO_REPLAY, demo_sample, demo_terrain
from sc2_remote_viewer.scene import Grid
from sc2_remote_viewer.timeline import (
    ChunkBuilder,
    TimelineStore,
    arena_timeline_id,
    local_timeline_id,
)


def test_grid_public_bits_packs_binary_mask_msb_first():
    raw = bytes([1, 0, 1, 1, 0, 0, 1, 0, 1])
    g = Grid(3, 3, raw)
    pub = g.public_bits()
    assert pub["encoding"] == "u1-base64"
    assert pub["width"] == 3 and pub["height"] == 3
    packed = base64.b64decode(pub["data"])
    assert len(packed) == 2
    unpacked = np.unpackbits(np.frombuffer(packed, dtype=np.uint8), bitorder="big")[:9]
    assert unpacked.tobytes() == raw


def test_chunk_builder_delta_round_trips_units_creep_activity_and_details():
    g1 = Grid(4, 4, bytes([0, 1] * 8))
    g2 = Grid(4, 4, bytes([1, 1] * 8))
    s1 = demo_sample(0)
    s1 = replace(s1, scene=replace(s1.scene, creep=g1))
    s2 = demo_sample(8)
    s2 = replace(s2, scene=replace(s2.scene, creep=g1))  # unchanged creep
    s3 = demo_sample(16)
    s3 = replace(s3, scene=replace(s3.scene, creep=g2))  # changed creep
    s4 = demo_sample(24)
    s4 = replace(s4, scene=replace(s4.scene, creep=None))  # unavailable creep

    builder = ChunkBuilder()
    for fid, sample in enumerate((s1, s2, s3, s4), 1):
        builder.add(fid, sample)
    chunk = builder.finish(0)
    assert chunk["start_loop"] == 0 and chunk["end_loop"] == 24
    assert "units" in chunk["frames"][0]
    assert "units_delta" in chunk["frames"][1]
    assert chunk["frames"][1]["creep"] is None and chunk["frames"][1]["creep_available"]
    assert chunk["frames"][2]["creep"]["encoding"] == "u1-base64"
    assert (
        chunk["frames"][3]["creep"] is None
        and not chunk["frames"][3]["creep_available"]
    )

    decoded = decode_chunk_frames(chunk)
    assert len(decoded) == 4
    assert [tuple(r) for r in decoded[0]["units"]] == list(s1.scene.units)
    assert [tuple(r) for r in decoded[1]["units"]] == list(s2.scene.units)
    assert decoded[1]["creep"] == g1.public_bits()
    assert decoded[2]["creep"] == g2.public_bits()
    assert decoded[3]["creep"] is None
    assert decoded[2]["details"][0]["tag"] == "9007199254740993"


def test_timeline_store_disk_persistence_recovery_lru_and_clip_slicing(tmp_path):
    store = TimelineStore(tmp_path, cache_limit_bytes=50_000)
    terrain = demo_terrain()

    def bake(tid, match_id, count=3):
        store.begin_bake(
            tid,
            match_id=match_id,
            label=f"Match #{match_id}",
            source="arena",
            step=8,
            player=0,
            terrain=terrain,
            replay_data=DEMO_REPLAY,
        )
        fid = 0
        for idx in range(count):
            b = ChunkBuilder()
            for j in range(10):
                fid += 1
                b.add(fid, demo_sample((idx * 10 + j) * 22))
            store.append_chunk(tid, b.finish(idx))
        return store.finish_bake(tid)

    first = bake(arena_timeline_id("100", 8, 0), "100")
    assert first["status"] == "ready"
    assert len(first["chunks"]) == 3

    # Incomplete leftover from crash must be cleaned on restart scan
    store.begin_bake(
        "crashed_bake",
        match_id="999",
        label="Crashed",
        source="arena",
        step=8,
        player=0,
        terrain=terrain,
        replay_data=DEMO_REPLAY,
    )

    restarted = TimelineStore(tmp_path, cache_limit_bytes=50_000)
    assert restarted.scan() == 1
    assert restarted.get("crashed_bake") is None
    assert not (tmp_path / "crashed_bake").exists()
    assert restarted.find_by_match("100", step=8, player=0) is not None

    # Slice a 10s clip from the cached timeline
    clip = restarted.slice_clip(first["timeline_id"], 25, 10, None)
    assert clip["version"] == 2
    decoded_clip = decode_chunk_frames(clip["chunk"])
    assert decoded_clip[-1]["frame_id"] == 25
    assert 8 <= clip["duration"] <= 10.5
    assert decoded_clip[0]["details"][0]["tag"] == "9007199254740993"

    # LRU eviction under tight cache limit
    tiny = TimelineStore(tmp_path, cache_limit_bytes=first["size_bytes"] + 100)
    tiny.scan()
    tiny.entries[first["timeline_id"]]["last_accessed"] = 1.0
    second_id = arena_timeline_id("101", 8, 0)
    tiny.begin_bake(
        second_id,
        match_id="101",
        label="Match #101",
        source="arena",
        step=8,
        player=0,
        terrain=terrain,
        replay_data=DEMO_REPLAY,
    )
    b = ChunkBuilder()
    b.add(1, demo_sample(0))
    tiny.append_chunk(second_id, b.finish(0))
    tiny.finish_bake(second_id)
    assert tiny.get(first["timeline_id"]) is None
    assert tiny.get(second_id) is not None


def test_local_timeline_id_changes_when_file_changes(tmp_path):
    replay = tmp_path / "match.SC2Replay"
    replay.write_bytes(b"version-1")
    first = local_timeline_id(replay, 8, 0)
    replay.write_bytes(b"version-2-updated")
    second = local_timeline_id(replay, 8, 0)
    assert first != second
    with pytest.raises(FileNotFoundError):
        TimelineStore(tmp_path).bootstrap_bytes("../escape")


def test_compact_detail_round_trip_and_zero_delta_on_movement():
    from sc2_remote_viewer.capture import Sample
    from sc2_remote_viewer.production import Product
    from sc2_remote_viewer.scene import Scene
    from sc2_remote_viewer.timeline import encode_compact_detail
    from sc2_remote_viewer.units import Order, Position, Unit, UnitScene, Vitals

    marine = Product(48, "Marine", is_structure=False)
    medivac = Product(54, "Medivac", is_structure=False)
    scv = Product(45, "SCV", is_structure=False)
    type_names = {48: "Marine", 54: "Medivac", 45: "SCV"}

    u1_f0 = Unit(
        1001,
        1,
        marine,
        Vitals(45.0, 45.0, 0.0, 0.0, 0.0, 0.0),
        Position(10.25, 20.5, 8.0),
        1.0,
        upgrades=(1, 0, 0),
        harvesters=(0, 0),
        cargo=(None, None),
        flying=False,
        burrowed=None,
        hallucination=False,
        orders=(Order(16, "Move", None, target_position=Position(30.0, 40.0)),),
        focus_position=Position(10.25, 20.5, 8.0),
    )
    u1_f1 = replace(
        u1_f0,
        position=Position(12.5, 21.0, 8.0),
        focus_position=Position(12.5, 21.0, 8.0),
    )
    loaded = Unit(
        1002,
        1,
        scv,
        Vitals(45.0, 45.0, 0.0, 0.0, 0.0, 0.0),
        None,
        1.0,
        flying=None,
        burrowed=True,
        hallucination=True,
        orders=None,
        container_tag=1003,
        focus_position=Position(15.0, 15.0, 12.0),
    )
    transport = Unit(
        1003,
        1,
        medivac,
        Vitals(150.0, 150.0, 0.0, 0.0, 50.0, 200.0),
        Position(15.0, 15.0, 12.0),
        1.0,
        cargo=(1, 8),
        flying=True,
        orders=(Order(394, "MedivacTrain", 0.5, product=marine),),
        passengers=(1002,),
        focus_position=Position(15.0, 15.0, 12.0),
    )

    row1_f0 = ("1001", 48, 1, 10.25, 20.5, 8.0, 0.5, 0, 1.0, 1.0, 0, None)
    row1_f1 = ("1001", 48, 1, 12.5, 21.0, 8.0, 0.5, 0, 1.0, 1.0, 0, None)
    row3 = ("1003", 54, 1, 15.0, 15.0, 12.0, 1.0, 0, 1.0, 1.0, 1, None)

    d1 = decode_compact_detail(
        encode_compact_detail(u1_f0, row1_f0, type_names), row1_f0, type_names
    )
    assert d1["tag"] == "1001" and d1["name"] == "Marine"
    assert d1["position"] == {"x": 10.25, "y": 20.5, "z": 8.0}
    assert d1["upgrades"] == {"attack": 1, "armor": 0, "shield": 0}
    assert d1["orders"][0]["target_position"] == {"x": 30.0, "y": 40.0, "z": None}
    d2 = decode_compact_detail(
        encode_compact_detail(loaded, None, type_names), None, type_names
    )
    assert d2["loaded"] and d2["position"] is None and d2["orders"] is None
    assert d2["focus_source"] == "transport" and d2["container_tag"] == "1003"
    d3 = decode_compact_detail(
        encode_compact_detail(transport, row3, type_names), row3, type_names
    )
    assert (
        d3["cargo_taken"] == 1 and d3["cargo_max"] == 8 and d3["passengers"] == ["1002"]
    )

    b = ChunkBuilder(type_names=type_names)
    b.add(
        1,
        Sample(
            0,
            0.0,
            units=UnitScene((u1_f0, loaded, transport)),
            scene=Scene((row1_f0, row3), None),
        ),
    )
    b.add(
        2,
        Sample(
            8,
            0.1,
            units=UnitScene((u1_f1, loaded, transport)),
            scene=Scene((row1_f1, row3), None),
        ),
    )
    chunk = b.finish(0)
    # Moving unit u1 changed position only -> must NOT appear in details_delta!
    assert chunk["frames"][1]["details_delta"] == {"set": [], "del": []}
    decoded = decode_chunk_frames(chunk, type_names=type_names)
    by_tag = {d["tag"]: d for d in decoded[1]["details"]}
    assert by_tag["1001"]["position"] == {"x": 12.5, "y": 21.0, "z": 8.0}
    assert by_tag["1002"]["position"] is None
    assert by_tag["1002"]["focus_source"] == "transport"
    assert by_tag["1003"]["passengers"] == ["1002"]
