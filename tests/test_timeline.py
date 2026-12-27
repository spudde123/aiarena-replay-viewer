import base64
import json
import shutil
import subprocess
from dataclasses import replace
from pathlib import Path

import numpy as np
import pytest
from _decoders import decode_chunk_frames, decode_compact_detail

from sc2_remote_viewer.capture import Sample
from sc2_remote_viewer.codec import (
    CHUNK_MAGIC,
    EncodedChunk,
    decode_binary_chunk,
    slice_compact_frames,
)
from sc2_remote_viewer.demo import DEMO_REPLAY, demo_sample, demo_terrain
from sc2_remote_viewer.production import (
    Activity,
    InventoryGroup,
    Product,
    ProductionGroup,
)
from sc2_remote_viewer.scene import Grid, Scene
from sc2_remote_viewer.timeline import (
    ChunkBuilder,
    TimelineStore,
    arena_timeline_id,
    local_timeline_id,
)
from sc2_remote_viewer.units import Order, Position, Unit, UnitScene, Vitals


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
    assert isinstance(chunk, EncodedChunk)
    assert chunk.payload.startswith(CHUNK_MAGIC)
    assert chunk.start_loop == 0 and chunk.end_loop == 24
    assert chunk.frame_count == 4
    assert chunk.first_frame_id == 1 and chunk.last_frame_id == 4

    decoded = decode_chunk_frames(chunk)
    assert len(decoded) == 4
    assert [tuple(r) for r in decoded[0]["units"]] == list(s1.scene.units)
    assert [tuple(r) for r in decoded[1]["units"]] == list(s2.scene.units)
    assert decoded[0]["creep"] == g1.public_bits()
    assert decoded[1]["creep"] == g1.public_bits()
    assert decoded[2]["creep"] == g2.public_bits()
    assert decoded[3]["creep"] is None
    assert not decoded[3]["creep_available"]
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
    assert isinstance(chunk, EncodedChunk)
    # Moving unit u1 changed position only -> d_upd stream S19 must encode 0 updates.
    from sc2_remote_viewer.codec import NUM_STREAMS, _Reader

    hdr = _Reader(chunk.payload, 6)
    for _ in range(4):
        hdr.read_uvarint()
    assert hdr.read_uvarint() == NUM_STREAMS
    lens = [hdr.read_uvarint() for _ in range(NUM_STREAMS)]
    s19_off = hdr.pos + sum(lens[:19])
    assert chunk.payload[s19_off : s19_off + lens[19]] == b"\x00"
    decoded = decode_chunk_frames(chunk, type_names=type_names)
    by_tag = {d["tag"]: d for d in decoded[1]["details"]}
    assert by_tag["1001"]["position"] == {"x": 12.5, "y": 21.0, "z": 8.0}
    assert by_tag["1002"]["position"] is None
    assert by_tag["1002"]["focus_source"] == "transport"
    assert by_tag["1003"]["passengers"] == ["1002"]


def test_binary_chunk_round_trips_edge_cases_and_matches_js_decoder():
    marine = Product(48, "Marine", is_structure=False)
    marauder = Product(51, "Marauder", is_structure=False)
    stim = Product(15, "Stimpack", kind="research", is_structure=None)
    rax = Product(21, "Barracks", is_structure=True)
    big_a = (1 << 53) + 1
    big_b = 9007199254740999
    type_names = {48: "Marine", 51: "Marauder", 21: "Barracks"}

    g1 = Grid(4, 4, bytes([1, 0, 0, 1] * 4))
    g2 = Grid(4, 4, bytes([1, 1, 0, 0] * 4))

    def mk_unit(tag, prod, x, y, z, hp, sh, en, bp, orders, **kw):
        return Unit(
            tag=tag,
            player_id=kw.get("owner", 1),
            product=prod,
            vitals=Vitals(
                hp, 45.0, sh, kw.get("sh_max", None), en, kw.get("en_max", 0.0)
            ),
            position=Position(x, y, z),
            build_progress=bp,
            upgrades=kw.get("upgrades", (0, 0, 0)),
            harvesters=kw.get("harvesters", (0, 0)),
            cargo=kw.get("cargo", (None, None)),
            flying=kw.get("flying", False),
            burrowed=kw.get("burrowed", False),
            hallucination=kw.get("hallucination", False),
            cloaked=kw.get("cloaked", None),
            detected=kw.get("detected", None),
            orders=orders,
            focus_position=Position(x, y, z),
        )

    def mk_row(tag, type_id, owner, x, y, z, fac, hp, bp, flags, cd):
        return (str(tag), type_id, owner, x, y, z, 0.5, fac, hp, bp, flags, cd)

    # Frame 0: negative z and facing, >2^53 tags, target_pos synced to big_b, activity None
    s0 = Sample(
        10,
        0.0,
        activity=None,
        units=UnitScene(
            (
                mk_unit(
                    big_a,
                    marine,
                    10.125,
                    20.25,
                    -2.5,
                    45.0,
                    None,
                    0.0,
                    0.25,
                    (
                        Order(
                            23,
                            "Attack",
                            None,
                            target_tag=big_b,
                            target_name="Marauder",
                            target_position=Position(15.0, 22.0, -1.5),
                        ),
                    ),
                ),
                mk_unit(big_b, marauder, 15.0, 22.0, -1.5, 125.0, 0.0, 0.0, 1.0, ()),
            )
        ),
        scene=Scene(
            (
                mk_row(big_a, 48, 1, 10.125, 20.25, -2.5, -1.5708, 1.0, 0.25, 0, None),
                mk_row(big_b, 51, 2, 15.0, 22.0, -1.5, 0.0, 1.0, 1.0, 0, 5.25),
            ),
            g1,
        ),
    )
    # Frame 1: constant velocity start, synced bp changes, order target moves (synced),
    # activity unavailable, creep unchanged
    s1 = Sample(
        18,
        0.1,
        activity=Activity(available=False, error="No game data"),
        units=UnitScene(
            (
                mk_unit(
                    big_a,
                    marine,
                    11.125,
                    20.75,
                    -2.0,
                    40.5,
                    5.0,
                    10.25,
                    0.5,
                    (
                        Order(
                            23,
                            "Attack",
                            None,
                            target_tag=big_b,
                            target_name="Marauder",
                            target_position=Position(16.0, 22.0, -1.5),
                        ),
                    ),
                    sh_max=10.0,
                    en_max=50.0,
                    upgrades=(1, 0, 0),
                ),
                mk_unit(big_b, marauder, 16.0, 22.0, -1.5, 125.0, 0.0, 0.0, 1.0, ()),
            )
        ),
        scene=Scene(
            (
                mk_row(big_a, 48, 1, 11.125, 20.75, -2.0, -1.0, 0.9, 0.5, 0, 3.5),
                mk_row(big_b, 51, 2, 16.0, 22.0, -1.5, None, 1.0, 1.0, 0, 4.0),
            ),
            g1,
        ),
    )
    # Frame 2: type morph (type_id > 256 -> 341? use 51), facing None->pos,
    # activity full available, creep XOR diff
    s2 = Sample(
        26,
        0.2,
        activity=Activity(
            available=True,
            production=(
                ProductionGroup(1, marine, 4, (0.25, 0.5, 0.75), 1),
                ProductionGroup(1, stim, 1, (0.4,), 0),
            ),
            inventory=(
                InventoryGroup(1, rax, 1, 0),
                InventoryGroup(1, marine, 2, 4),
            ),
            omitted_production=1,
            unresolved_orders=2,
        ),
        units=UnitScene(
            (
                mk_unit(
                    big_a,
                    marauder,
                    12.125,
                    21.25,
                    -2.0,
                    40.5,
                    None,
                    10.531,
                    1.0,
                    (
                        Order(
                            23,
                            "Attack",
                            0.5,
                            target_tag=big_b,
                            target_name="Marauder",
                            target_position=Position(99.0, 99.0, None),
                        ),
                    ),
                    en_max=50.0,
                    upgrades=(1, 1, 0),
                    harvesters=(8, 16),
                ),
                mk_unit(big_b, marauder, 17.0, 22.0, -1.5, 125.0, 0.0, 0.0, 1.0, ()),
            )
        ),
        scene=Scene(
            (
                mk_row(big_a, 51, 1, 12.125, 21.25, -2.0, -1.0, None, 1.0, 0, None),
                mk_row(big_b, 51, 2, 17.0, 22.0, -1.5, 2.5, 1.0, 1.0, 0, 0.0),
            ),
            g2,
        ),
    )
    # Frame 3: activity delta (delete stim, update marine, add rax), creep unavailable
    s3 = Sample(
        34,
        0.3,
        activity=Activity(
            available=True,
            production=(ProductionGroup(1, marine, 2, (0.6, 0.8), 0),),
            inventory=(InventoryGroup(1, marine, 3, 2),),
        ),
        units=UnitScene(
            (mk_unit(big_b, marauder, 17.0, 22.0, -1.5, 125.0, 0.0, 0.0, 1.0, ()),)
        ),
        scene=Scene(
            (mk_row(big_b, 51, 2, 17.0, 22.0, -1.5, 2.5, 1.0, 1.0, 0, 0.0),), None
        ),
    )

    builder = ChunkBuilder(type_names=type_names)
    zones = ((6, 1, 25.125, 23.75, 0), (135, 16, 8, 6, 1.5))
    s1 = replace(s1, scene=replace(s1.scene, effects=zones))
    s2 = replace(s2, scene=replace(s2.scene, effects=zones))
    for fid, s in enumerate((s0, s1, s2, s3), 1):
        builder.add(fid, s)
    encoded = builder.finish(7)
    decoded = decode_binary_chunk(encoded.payload, type_names=type_names)
    assert decoded["index"] == 7
    expected = [list(row) for row in zones]
    assert [f["effects"] for f in decoded["frames"]] == [[], expected, expected, []]
    # Start on an unchanged frame; the clip cannot rely on its predecessor.
    clipped = slice_compact_frames([decoded], 26, 34, 4)
    assert [f["effects"] for f in clipped] == [expected, []]
    assert decoded["start_loop"] == 10 and decoded["end_loop"] == 34
    frames = decode_chunk_frames(encoded, type_names=type_names)
    assert frames[0]["activity"] is None
    assert frames[0]["units"][0][0] == str(big_a)
    assert frames[0]["units"][0][5] == -2.5
    assert frames[0]["units"][0][7] == -1.5708
    assert frames[0]["details"][0]["orders"][0]["target_position"] == {
        "x": 15,
        "y": 22,
        "z": -1.5,
    }
    assert frames[1]["activity"]["available"] is False
    assert frames[1]["activity"]["error"] == "No game data"
    assert frames[1]["details"][0]["build_progress"] == 0.5
    assert frames[1]["details"][0]["orders"][0]["target_position"] == {
        "x": 16,
        "y": 22,
        "z": -1.5,
    }
    assert frames[2]["details"][0]["type_id"] == 51
    assert frames[2]["details"][0]["vitals"]["shield"] is None
    assert frames[2]["details"][0]["vitals"]["energy"] == 10.531
    assert frames[2]["details"][0]["orders"][0]["target_position"] == {
        "x": 99,
        "y": 99,
        "z": None,
    }
    assert frames[2]["creep"] == g2.public_bits()
    assert frames[2]["activity"]["omitted_production"] == 1
    assert frames[2]["activity"]["unresolved_orders"] == 2
    assert frames[2]["activity"]["production"][0]["more"] == 0
    assert frames[3]["activity"]["production"][0]["count"] == 2
    assert len(frames[3]["activity"]["inventory"]) == 1
    assert frames[3]["creep"] is None and not frames[3]["creep_available"]

    # Cross-language parity against the real JS decoder (skipped if node is absent)
    if shutil.which("node"):
        repo_root = Path(__file__).resolve().parents[1]
        js_script = """
import { decodeBinaryChunk, expandDetail } from './frontend/ui/timeline.js';
const chunks = [];
for await (const c of process.stdin) chunks.push(c);
const buf = Buffer.concat(chunks);
const typeNames = new Map([[48, 'Marine'], [51, 'Marauder'], [21, 'Barracks']]);
const decoded = decodeBinaryChunk(buf);
const out = decoded.frames.map((f) => ({
  frame_id: f.frame_id,
  game_loop: f.game_loop,
  units: f.units,
  creep: f.creep ? Array.from(f.creep._decoded) : null,
  creep_available: f.creep_available,
  effects: f.effects,
  activity: f.activity,
  details: [...f.detailsByTag.values()].map((item) =>
    expandDetail(item, f.unitsByTag.get(item[0]) || null, typeNames, f.unitsByTag)
  ),
}));
process.stdout.write(JSON.stringify({ index: decoded.index, start_loop: decoded.start_loop, end_loop: decoded.end_loop, frames: out }));
"""
        proc = subprocess.run(
            ["node", "--input-type=module", "-e", js_script],
            input=encoded.payload,
            capture_output=True,
            check=True,
            cwd=repo_root,
        )
        js_out = json.loads(proc.stdout)
        assert js_out["index"] == 7
        assert js_out["start_loop"] == 10 and js_out["end_loop"] == 34
        for fi in range(4):
            py_f = frames[fi]
            js_f = js_out["frames"][fi]
            assert js_f["frame_id"] == py_f["frame_id"]
            assert js_f["game_loop"] == py_f["game_loop"]
            assert js_f["units"] == py_f["units"]
            assert js_f["effects"] == decoded["frames"][js_f["frame_id"] - 1]["effects"]
            assert js_f["activity"] == py_f["activity"]
            assert js_f["details"] == py_f["details"]
            assert js_f["creep_available"] == py_f["creep_available"]
            if py_f["creep"] is None:
                assert js_f["creep"] is None
            else:
                packed = base64.b64decode(py_f["creep"]["data"])
                bits = np.unpackbits(
                    np.frombuffer(packed, dtype=np.uint8), bitorder="big"
                )[:16].tolist()
                assert js_f["creep"] == bits


def test_binary_chunk_transport_sync_submask_and_creep_resize_paths():
    marine = Product(48, "Marine", is_structure=False)
    marauder = Product(51, "Marauder", is_structure=False)
    medivac = Product(54, "Medivac", is_structure=False)
    type_names = {48: "Marine", 51: "Marauder", 54: "Medivac"}

    g_4x4 = Grid(4, 4, bytes([1, 0, 1, 0] * 4))
    g_6x4 = Grid(6, 4, bytes([0, 1, 1] * 8))

    def mk_unit(tag, prod, owner, pos, bp, **kw):
        return Unit(
            tag=tag,
            player_id=owner,
            product=prod,
            vitals=Vitals(45.0, 45.0, 0.0, 0.0, 0.0, 0.0),
            position=pos,
            build_progress=bp,
            upgrades=kw.get("upgrades", (0, 0, 0)),
            harvesters=kw.get("harvesters", (0, 0)),
            cargo=kw.get("cargo", (None, None)),
            flying=kw.get("flying", False),
            orders=kw.get("orders", ()),
            passengers=kw.get("passengers", ()),
            container_tag=kw.get("container_tag"),
            focus_position=kw.get("focus_position", pos),
        )

    def mk_row(tag, type_id, owner, x, y, z, bp):
        return (str(tag), type_id, owner, x, y, z, 0.5, 0.0, 1.0, bp, 0, None)

    # Frame 0: unit 100 synced to units row, no orders (None), empty passengers,
    # explicit_pos None (matches unit row), upgrades=(0,0,0), harvesters=(0,0), creep 4x4.
    f0 = Sample(
        0,
        0.0,
        units=UnitScene(
            (
                mk_unit(
                    100,
                    marine,
                    1,
                    Position(10.0, 10.0, 8.0),
                    0.5,
                    orders=None,
                    upgrades=(0, 0, 0),
                    harvesters=(0, 0),
                ),
                mk_unit(200, medivac, 1, Position(12.0, 10.0, 12.0), 1.0, flying=True),
            )
        ),
        scene=Scene(
            (
                mk_row(100, 48, 1, 10.0, 10.0, 8.0, 0.5),
                mk_row(200, 54, 1, 12.0, 10.0, 12.0, 1.0),
            ),
            g_4x4,
        ),
    )
    # Frame 1: unit 100 loaded into medivac 200 (removed from units, stays in details ->
    # unsyncs player_id/type_id/bp, sets container_tag, passengers=[100], explicit_pos=2D,
    # upgrades=(None,None,None), harvesters=(None,None), orders=[]).
    f1 = Sample(
        8,
        0.1,
        units=UnitScene(
            (
                mk_unit(
                    100,
                    marine,
                    1,
                    Position(20.0, 21.0, None),
                    0.5,
                    orders=(),
                    upgrades=(None, None, None),
                    harvesters=(None, None),
                    container_tag=200,
                    focus_position=Position(12.0, 10.0, 12.0),
                ),
                mk_unit(
                    200,
                    medivac,
                    1,
                    Position(12.0, 10.0, 12.0),
                    1.0,
                    flying=True,
                    passengers=(100,),
                ),
            )
        ),
        scene=Scene((mk_row(200, 54, 1, 12.0, 10.0, 12.0, 1.0),), g_4x4),
    )
    # Frame 2: unit 100 unloaded (re-added to units & re-synced), explicit_pos=3D
    # (differs from unit row), passengers=[], container_tag=None, upgrades=(1,2,0),
    # harvesters=(4,8), orders=[Move], creep resized 4x4 -> 6x4 (mode 0 after mode 0).
    f2 = Sample(
        16,
        0.2,
        units=UnitScene(
            (
                mk_unit(
                    100,
                    marine,
                    1,
                    Position(15.0, 15.0, 8.0),
                    0.5,
                    orders=(
                        Order(16, "Move", None, target_position=Position(30.0, 30.0)),
                    ),
                    upgrades=(1, 2, 0),
                    harvesters=(4, 8),
                ),
                mk_unit(200, medivac, 1, Position(12.0, 10.0, 12.0), 1.0, flying=True),
            )
        ),
        scene=Scene(
            (
                mk_row(100, 48, 1, 15.0, 15.0, 8.0, 0.5),
                mk_row(200, 54, 1, 12.0, 10.0, 12.0, 1.0),
            ),
            g_6x4,
        ),
    )
    # Frame 3: uUpd ONLY propagates synced owner/type/bp into details (0 dUpd entries
    # for unit 100 on this frame). Previous frame's detailsByTag must stay immutable!
    f3 = Sample(
        24,
        0.3,
        units=UnitScene(
            (
                mk_unit(
                    100,
                    marauder,
                    2,
                    Position(15.0, 15.0, 8.0),
                    0.75,
                    orders=(
                        Order(16, "Move", None, target_position=Position(30.0, 30.0)),
                    ),
                    upgrades=(1, 2, 0),
                    harvesters=(4, 8),
                ),
                mk_unit(200, medivac, 1, Position(12.0, 10.0, 12.0), 1.0, flying=True),
            )
        ),
        scene=Scene(
            (
                mk_row(100, 51, 2, 15.0, 15.0, 8.0, 0.75),
                mk_row(200, 54, 1, 12.0, 10.0, 12.0, 1.0),
            ),
            g_6x4,
        ),
    )
    # Frame 4: explicit_pos back to None (matches unit row), orders back to None.
    f4 = Sample(
        32,
        0.4,
        units=UnitScene(
            (
                mk_unit(
                    100,
                    marauder,
                    2,
                    Position(15.0, 15.0, 8.0),
                    0.75,
                    orders=None,
                    upgrades=(1, 2, 0),
                    harvesters=(4, 8),
                ),
                mk_unit(200, medivac, 1, Position(12.0, 10.0, 12.0), 1.0, flying=True),
            )
        ),
        scene=Scene(
            (
                mk_row(100, 51, 2, 15.0, 15.0, 8.0, 0.75),
                mk_row(200, 54, 1, 12.0, 10.0, 12.0, 1.0),
            ),
            g_6x4,
        ),
    )
    # Also make frame 2's detail explicit_pos differ from frame 2's unit row so None->2D->3D->None is exercised.
    f2 = replace(
        f2,
        units=UnitScene(
            (
                replace(f2.units.units[0], position=Position(16.0, 17.0, 9.0)),
                f2.units.units[1],
            )
        ),
    )

    builder = ChunkBuilder(type_names=type_names)
    for fid, sample in enumerate((f0, f1, f2, f3, f4), 1):
        builder.add(fid, sample)
    encoded = builder.finish(2)
    frames = decode_chunk_frames(encoded, type_names=type_names)

    d = [{item["tag"]: item for item in fr["details"]} for fr in frames]
    assert d[0]["100"]["orders"] is None
    assert d[0]["100"]["position"] == {"x": 10, "y": 10, "z": 8}
    assert d[1]["100"]["container_tag"] == "200"
    assert d[1]["100"]["position"] == {"x": 20, "y": 21, "z": None}
    assert d[1]["100"]["orders"] == []
    assert d[1]["100"]["upgrades"] == {"attack": None, "armor": None, "shield": None}
    assert d[1]["100"]["assigned_harvesters"] is None
    assert d[1]["200"]["passengers"] == ["100"]
    assert d[2]["100"]["container_tag"] is None
    assert d[2]["100"]["position"] == {"x": 16, "y": 17, "z": 9}
    assert d[2]["100"]["upgrades"] == {"attack": 1, "armor": 2, "shield": 0}
    assert d[2]["100"]["assigned_harvesters"] == 4
    assert d[2]["100"]["ideal_harvesters"] == 8
    assert d[2]["200"]["passengers"] == []
    assert frames[2]["creep"] == g_6x4.public_bits()
    # Frame 3 propagated synced owner/type/bp without mutating frame 2
    assert (
        d[2]["100"]["player_id"],
        d[2]["100"]["type_id"],
        d[2]["100"]["build_progress"],
    ) == (1, 48, 0.5)
    assert (
        d[3]["100"]["player_id"],
        d[3]["100"]["type_id"],
        d[3]["100"]["build_progress"],
    ) == (2, 51, 0.75)
    assert d[4]["100"]["orders"] is None
    assert d[4]["100"]["position"] == {"x": 15, "y": 15, "z": 8}

    if shutil.which("node"):
        repo_root = Path(__file__).resolve().parents[1]
        js_script = """
import { decodeBinaryChunk, expandDetail } from './frontend/ui/timeline.js';
const chunks = [];
for await (const c of process.stdin) chunks.push(c);
const buf = Buffer.concat(chunks);
const typeNames = new Map([[48, 'Marine'], [51, 'Marauder'], [54, 'Medivac']]);
const decoded = decodeBinaryChunk(buf);
const out = decoded.frames.map((f) => ({
  creep_w: f.creep?.width ?? null,
  creep_h: f.creep?.height ?? null,
  creep_bits: f.creep ? Array.from(f.creep._decoded) : null,
  details: [...f.detailsByTag.values()].map((item) =>
    expandDetail(item, f.unitsByTag.get(item[0]) || null, typeNames, f.unitsByTag)
  ),
}));
process.stdout.write(JSON.stringify(out));
"""
        proc = subprocess.run(
            ["node", "--input-type=module", "-e", js_script],
            input=encoded.payload,
            capture_output=True,
            check=True,
            cwd=repo_root,
        )
        js_frames = json.loads(proc.stdout)
        for fi, (py_f, js_f) in enumerate(zip(frames, js_frames)):
            assert js_f["details"] == py_f["details"], f"Mismatch at frame {fi}"
            assert js_f["creep_w"] == py_f["creep"]["width"]
            assert js_f["creep_h"] == py_f["creep"]["height"]
            packed = base64.b64decode(py_f["creep"]["data"])
            bits = np.unpackbits(np.frombuffer(packed, dtype=np.uint8), bitorder="big")[
                : py_f["creep"]["width"] * py_f["creep"]["height"]
            ].tolist()
            assert js_f["creep_bits"] == bits


def test_decode_binary_chunk_rejects_malformed_inputs():
    with pytest.raises(ValueError, match="magic"):
        decode_binary_chunk(b"NOPE\x02\x00")
    b = ChunkBuilder()
    b.add(1, demo_sample(0))
    good = b.finish(0).payload
    bad_ver = bytearray(good)
    bad_ver[4] = 99
    with pytest.raises(ValueError, match="version"):
        decode_binary_chunk(bad_ver)
    with pytest.raises(ValueError):
        decode_binary_chunk(good[:-1])
    with pytest.raises(ValueError):
        decode_binary_chunk(good + b"\x00")
