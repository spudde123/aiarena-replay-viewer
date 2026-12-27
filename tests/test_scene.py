import base64
import os
import time
from pathlib import Path
from types import MappingProxyType

import pytest
from _decoders import decode_chunk_frames
from aiohttp.test_utils import TestClient, TestServer
from s2clientprotocol import common_pb2 as common
from s2clientprotocol import data_pb2 as data
from s2clientprotocol import raw_pb2 as raw
from s2clientprotocol import sc2api_pb2 as pb

from sc2_remote_viewer.baker import BakeJob
from sc2_remote_viewer.capture import Sample
from sc2_remote_viewer.footprints import footprints, presentation_flags
from sc2_remote_viewer.production import Catalog, Product
from sc2_remote_viewer.replay_data import ReplayEffectHints, ScanCommand
from sc2_remote_viewer.sc2_adapter import SC2Adapter
from sc2_remote_viewer.scene import (
    ObserverEffectTracker,
    capture_scene,
    capture_terrain,
    grid,
)
from sc2_remote_viewer.server import create_app
from sc2_remote_viewer.timeline import TimelineStore
from sc2_remote_viewer.units import capture_units


def image(data=b"\0\1\2\3", bits=8, width=2, height=2):
    return common.ImageData(
        bits_per_pixel=bits, size=common.Size2DI(x=width, y=height), data=data
    )


def catalog():
    return Catalog(
        MappingProxyType(
            {48: Product(48, "Marine"), 341: Product(341, "MineralField")}
        ),
        MappingProxyType({}),
        frozenset(),
    )


def terrain(game_data=None):
    info = pb.ResponseGameInfo(
        start_raw=raw.StartRaw(
            terrain_height=image(),
            pathing_grid=image(),
            placement_grid=image(),
            playable_area=common.RectangleI(
                p0=common.PointI(x=0, y=0), p1=common.PointI(x=2, y=2)
            ),
        )
    )
    return capture_terrain(info, catalog(), data=game_data)


def observation():
    return raw.ObservationRaw(
        units=[
            raw.Unit(
                tag=(1 << 53) + 1,
                unit_type=48,
                owner=1,
                display_type=raw.Visible,
                pos=common.Point(x=1, y=1, z=14),
                health=35,
                health_max=45,
                radius=0.5,
                build_progress=1,
            )
        ],
        map_state=raw.MapState(visibility=image(b"\2" * 4), creep=image(b"\xa0", 1)),
    )


def test_runtime_building_footprints_and_mode_aliases():
    c = Catalog(
        MappingProxyType(
            {
                18: Product(18, "CommandCenter", is_structure=True),
                132: Product(132, "OrbitalCommand", is_structure=True),
            }
        ),
        MappingProxyType({}),
        frozenset(),
    )
    response = pb.ResponseData(
        units=[
            data.UnitTypeData(unit_id=18, ability_id=318),
            data.UnitTypeData(unit_id=132, tech_alias=[18]),
        ],
        abilities=[data.AbilityData(ability_id=318, footprint_radius=2.5)],
    )
    values = {v[0]: v for v in footprints(c, response)}
    assert values[18][2:4] == values[132][2:4] == (5, 5)
    assert values[18][1] == values[132][1] == "townhall"
    assert values[132][5] == "runtime_placement_ability+townhall_corner_rule"


@pytest.mark.parametrize(
    "name,size,shape",
    [
        (n, 5, "townhall")
        for n in (
            "Nexus",
            "Hatchery",
            "Lair",
            "Hive",
            "CommandCenter",
            "OrbitalCommand",
            "PlanetaryFortress",
        )
    ]
    + [
        ("UnknownLargeStructure", 5, "rectangle"),
        ("Barracks", 3, "rectangle"),
        ("Pylon", 2, "rectangle"),
    ],
)
def test_building_corner_rule_does_not_trim_other_buildings(name, size, shape):
    c = Catalog(
        MappingProxyType({1: Product(1, name, is_structure=True)}),
        MappingProxyType({}),
        frozenset(),
    )
    response = pb.ResponseData(
        units=[data.UnitTypeData(unit_id=1, ability_id=2)],
        abilities=[data.AbilityData(ability_id=2, footprint_radius=size / 2)],
    )
    assert footprints(c, response)[0][1:4] == (shape, size, size)


@pytest.mark.parametrize("active,expected", [(False, 32), (True, 64), (None, 64)])
def test_lowered_depot_state_requires_reported_inactive(active, expected):
    u = raw.Unit()
    if active is not None:
        u.is_active = active
    assert (
        presentation_flags(u, Product(47, "SupplyDepotLowered", is_structure=True))
        == expected
    )


@pytest.mark.parametrize(
    "name", ["CreepTumor", "CreepTumorQueen", "CreepTumorBurrowed"]
)
@pytest.mark.parametrize(
    "progress,expected", [(1, 32 | 256), (0.5, 256), (None, 256), (float("nan"), 256)]
)
def test_tumor_marker_requires_known_completion(name, progress, expected):
    u = raw.Unit()
    if progress is not None:
        u.build_progress = progress
    assert presentation_flags(u, Product(1, name, is_structure=True)) == expected


@pytest.mark.parametrize(
    "name",
    [
        "UnbuildableRocksDestructible",
        "UnbuildableBricksDestructible",
        "UnbuildablePlatesDestructible",
        "UnbuildableBricksSmallUnit",
        "UnbuildablePlatesSmallUnit",
        "UnbuildablePlatesUnit",
        "UnbuildableRocksSmallUnit",
        "UnbuildableBricksUnit",
        "UnbuildableRocksUnit",
    ],
)
def test_known_unbuildable_details_are_ground_markers(name):
    assert presentation_flags(raw.Unit(), Product(1, name)) == 512


def test_unbuildable_detail_flag_is_captured_without_flattening_actual_rocks():
    value = observation()
    c = Catalog(
        MappingProxyType({48: Product(48, "UnbuildablePlatesDestructible")}),
        MappingProxyType({}),
        frozenset(),
    )
    assert capture_scene(value, c).units[0][10] & 512
    assert presentation_flags(raw.Unit(), Product(1, "DestructibleRock6x6")) == 0
    assert presentation_flags(raw.Unit(), Product(1, "UnbuildableCustomWall")) == 0


def test_state_hints_are_paired_with_scene_capture_and_follow_type_changes():
    value = observation()
    value.units[0].unit_type = 47
    value.units[0].is_active = False
    c = Catalog(
        MappingProxyType(
            {
                47: Product(47, "SupplyDepotLowered", is_structure=True),
                19: Product(19, "SupplyDepot", is_structure=True),
            }
        ),
        MappingProxyType({}),
        frozenset(),
    )
    first = capture_scene(value, c)
    assert first.units[0][10] & 32
    value.units[0].is_active = True
    assert capture_scene(value, c).units[0][10] & 64
    value.units[0].unit_type = 19
    assert not (capture_scene(value, c).units[0][10] & (32 | 64))
    assert first.units[0][10] & 32  # no mutation of the old display state
    assert presentation_flags(raw.Unit(), Product(1, "SpineCrawlerUprooted")) == 128


@pytest.mark.parametrize(
    "name",
    [
        "TechLab",
        "Reactor",
        "BarracksTechLab",
        "FactoryTechLab",
        "StarportTechLab",
        "BarracksReactor",
        "FactoryReactor",
        "StarportReactor",
    ],
)
@pytest.mark.parametrize("ability_present", [True, False])
def test_addons_use_own_two_cell_footprint_not_build_ability_radius(
    name, ability_present
):
    c = Catalog(
        MappingProxyType(
            {
                1: Product(1, name, is_structure=True),
                2: Product(2, "Factory", is_structure=True),
            }
        ),
        MappingProxyType({}),
        frozenset(),
    )
    response = pb.ResponseData(
        units=[
            data.UnitTypeData(unit_id=1, ability_id=3),
            data.UnitTypeData(unit_id=2, ability_id=4),
        ],
        abilities=[data.AbilityData(ability_id=4, footprint_radius=1.5)],
    )
    if ability_present:
        response.abilities.add(
            ability_id=3, footprint_radius=3.5
        )  # misleading actual API value
    values = {v[0]: v for v in footprints(c, response)}
    assert values[1][1:4] == ("rectangle", 2, 2)
    assert values[1][5] == "known_addon_2x2_rule"
    assert values[2][2:4] == (3, 3)
    # Observed offset is +2.5 X, -.5 Y. These independent bases meet at X=1.5;
    # they do not overlap and we do not relocate the add-on to its parent's center.
    assert 2.5 - values[1][2] / 2 == values[2][2] / 2


def test_destructible_shape_names_correct_axes_and_ex1_prefix():
    names = [
        "DestructibleCityDebris2x4Horizontal",
        "DestructibleRockEx12x4Vertical",
        "DestructibleCityDebris6x6",
        "DestructibleRockEx1DiagonalHugeBLUR",
        "DestructibleRockEx1HorizontalHuge",
    ]
    c = Catalog(
        MappingProxyType({i: Product(i, n) for i, n in enumerate(names, 1)}),
        MappingProxyType({}),
        frozenset(),
    )
    values = {v[0]: v for v in footprints(c)}
    assert values[1][2:4] == (4, 2)
    assert values[2][2:4] == (2, 4)
    assert values[3][1:4] == ("clipped", 6, 6)
    assert values[4][2:4] == (12, 4) and values[4][4] > 0
    assert values[5][2:4] == (12, 4)
    assert all("approximation" in v[5] for v in values.values())


@pytest.mark.skipif(
    not (os.environ.get("SC2_SMOKE_ROOT") and os.environ.get("SC2_SMOKE_REPLAY")),
    reason="opt-in local SC2/replay fixture",
)
async def test_real_numeric_scene_capture_and_cleanup(tmp_path):
    adapter = SC2Adapter(
        Path(os.environ["SC2_SMOKE_ROOT"]),
        Path(os.environ["SC2_SMOKE_REPLAY"]),
        engine_log=tmp_path / "raw-engine.log",
    )
    async with adapter:
        process = adapter.process
        first, ended = await adapter.observe()
        assert not ended
        assert adapter.terrain and first.scene and first.scene.units
        assert adapter.terrain.footprints
        assert adapter.terrain.ranged_types
        assert all(len(row) == 12 for row in first.scene.units)
        assert first.scene.creep.height == adapter.terrain.heights.height
        await adapter.step(2)
        second, _ = await adapter.observe()
        assert second.game_loop == first.game_loop + 2 and second.scene
    assert process.returncode is not None


def test_ranged_type_metadata_uses_only_reported_finite_weapon_ranges():
    game_data = pb.ResponseData()
    for id, ranges in [
        (48, [5]),
        (105, [0.1]),
        (126, [5, 7]),
        (109, [1]),
        (999, [float("nan"), float("inf")]),
    ]:
        unit = game_data.units.add(unit_id=id)
        for reach in ranges:
            unit.weapons.add(range=reach)
    game_data.units.add(
        unit_id=998
    ).weapons.add()  # Absent range is not a ranged weapon.
    value = terrain(game_data)
    assert value.ranged_types == (48, 126)
    assert value.public()["ranged_types"] == (48, 126)
    game_data.units[0].weapons[0].range = 0.1
    assert value.ranged_types == (48, 126)  # Owned metadata, not protobuf-backed.
    assert terrain().ranged_types == ()


@pytest.mark.parametrize(
    "value,expected",
    [
        (None, None),
        (0, 0),
        (11.0941, 11.094),
        (-1, None),
        (float("nan"), None),
        (float("inf"), None),
    ],
)
def test_weapon_cooldown_is_captured_without_inventing_missing_zero(value, expected):
    raw_value = observation()
    if value is not None:
        raw_value.units[0].weapon_cooldown = value
    scene = capture_scene(raw_value, catalog())
    assert len(scene.units[0]) == 12
    assert scene.units[0][11] == expected
    raw_value.units[0].weapon_cooldown = 99
    assert scene.units[0][11] == expected
    assert scene.units[0][0] == str((1 << 53) + 1)


def test_grid_bytes_bits_orientation_and_bounds():
    g = grid(image(b"\xa0", 1))
    assert g.data == bytes([1, 0, 1, 0])
    assert g.public()["origin"] == "bottom_left"
    assert base64.b64decode(g.public()["data"]) == g.data
    assert grid(image()).data == b"\0\1\2\3"
    for bad in [
        image(b"", 8),
        image(b"\0", 16),
        image(b"", 8, width=2048),
        image(b"", 8, height=0),
    ]:
        with pytest.raises(ValueError):
            grid(bad)


def test_terrain_height_encoding_and_static_type_ownership():
    value = terrain().public()
    assert value["height_offset"] == -16
    assert value["height_scale"] * 255 + value["height_offset"] == 16
    assert value["coordinates"] == "x_east_y_north_z_up"
    assert value["types"][0] == (48, "Marine", False)
    assert value["playable"] == (0, 0, 2, 2)


def test_supported_spell_positions_and_visible_force_fields():
    value = raw.ObservationRaw()
    scan = value.effects.add(effect_id=6, owner=2, radius=13.0)
    scan.pos.add(x=10.125, y=8)
    scan.pos.add(x=12, y=6)
    scan.pos.add(x=float("nan"), y=6)
    scan.pos.add(y=3)
    value.effects.add(effect_id=9, owner=1).pos.add(x=9, y=5)
    # Unsupported effects (e.g. Psi Storm = 1, unknown = 777) are skipped.
    value.effects.add(effect_id=1, owner=1).pos.add(x=5, y=5)
    value.effects.add(effect_id=777).pos.add(x=1, y=2)
    ff_tag = (1 << 32) | (244 << 18) | 1
    for tag, display in ((ff_tag, raw.Visible), (ff_tag + 1, raw.Snapshot)):
        field = value.units.add(
            tag=tag, unit_type=135, owner=16, radius=1.5, display_type=display
        )
        field.pos.CopyFrom(common.Point(x=7, y=12, z=10))
    scene = capture_scene(value, None, force_field_owners={ff_tag & 0xFFFFFFFF: 1})
    assert scene.units == ()
    assert scene.effects == (
        (6, 2, 10.125, 8, 13.0),
        (6, 2, 12, 6, 13.0),
        (9, 1, 9, 5, 0),
        (135, 1, 7, 12, 1.5),
    )


def test_observer_effect_tracker_reconstructs_scans_and_liberator_zones():
    oc_low = (10 << 18) | 1
    oc_tag = (1 << 32) | oc_low
    lib_low = (20 << 18) | 1
    lib_tag = (1 << 32) | lib_low
    live_lib_low = (21 << 18) | 1
    live_lib_tag = (1 << 32) | live_lib_low

    hints = ReplayEffectHints(
        force_field_owners=(),
        liberator_morphs=((lib_low, (130,)),),
        scan_commands=(
            # Command on exact bake step boundary (64) executes on 65.
            ScanCommand(64, 1, 50.0, 60.0, (oc_low,)),
            # Second scan on the same step should be rejected (OC only spent 50).
            ScanCommand(64, 1, 55.0, 65.0, (oc_low,)),
        ),
        liberator_commands=((lib_low, ((128, 32.0, 44.0),)),),
    )
    tracker = ObserverEffectTracker(hints)

    def make_oc(energy):
        return (
            oc_tag,
            raw.Unit(
                tag=oc_tag,
                unit_type=132,
                owner=1,
                energy=energy,
                display_type=raw.Visible,
                pos=common.Point(x=10, y=10, z=8),
            ),
        )

    def make_lib(tag, unit_type, pos, orders=()):
        u = raw.Unit(
            tag=tag,
            unit_type=unit_type,
            owner=1,
            display_type=raw.Visible,
            pos=common.Point(x=pos[0], y=pos[1], z=10),
        )
        for ab, pt in orders:
            o = u.orders.add(ability_id=ab)
            if pt is not None:
                o.target_world_space_pos.CopyFrom(common.Point(x=pt[0], y=pt[1], z=10))
        return (tag, u)

    # Loop 64: scan command hasn't taken effect yet (still 80 energy).
    assert tracker.update(64, [make_oc(80.0)], ()) == ()
    # Repeated observation at the same loop is idempotent.
    assert tracker.update(64, [make_oc(80.0)], ()) == ()

    # Loop 72: OC energy dropped by ~50 -> first scan confirmed, second rejected.
    fx72 = tracker.update(
        72,
        [
            make_oc(30.2),
            make_lib(live_lib_tag, 689, (70, 70), [(2558, (74.0, 72.0))]),
        ],
        (),
    )
    assert fx72 == ((6, 1, 50.0, 60.0, 0),)

    # Loop 136: both Liberators are LiberatorAG (morphing -> kind 8).
    fx136 = tracker.update(
        136,
        [
            make_oc(32.5),
            make_lib(lib_tag, 734, (30, 40), [(2554, None)]),
            make_lib(live_lib_tag, 734, (70, 70), [(2554, None)]),
        ],
        (),
    )
    assert fx136 == (
        (6, 1, 50.0, 60.0, 0),
        (8, 1, 32.0, 44.0, 0),
        (8, 1, 74.0, 72.0, 0),
    )

    # Loop 200: Liberators finish morphing (no 2554 order -> kind 9).
    fx200 = tracker.update(
        200,
        [
            make_oc(34.7),
            make_lib(lib_tag, 734, (30, 40)),
            make_lib(live_lib_tag, 734, (70, 70)),
        ],
        (),
    )
    assert fx200 == (
        (6, 1, 50.0, 60.0, 0),
        (9, 1, 32.0, 44.0, 0),
        (9, 1, 74.0, 72.0, 0),
    )

    # Loop 264 (> 64 + 197): scan expired; live_lib undeployed back to 689.
    fx264 = tracker.update(
        264,
        [
            make_oc(37.0),
            make_lib(lib_tag, 734, (30, 40)),
            make_lib(live_lib_tag, 689, (70, 70)),
        ],
        (),
    )
    assert fx264 == ((9, 1, 32.0, 44.0, 0),)

    # Native raw effects take precedence over reconstructed ones.
    native = ((9, 1, 33.0, 45.0, 5.0),)
    assert (
        tracker.update(272, [make_oc(37.3), make_lib(lib_tag, 734, (30, 40))], native)
        == native
    )


def test_raw_scene_visibility_cargo_neutrals_vitals_and_immutability():
    value = observation()
    value.units.add(
        tag=2,
        unit_type=341,
        owner=0,
        display_type=raw.Visible,
        pos=common.Point(x=0, y=0, z=14),
        mineral_contents=1500,
    )
    value.units.add(
        tag=3,
        unit_type=48,
        owner=2,
        display_type=raw.Snapshot,
        pos=common.Point(x=0, y=0, z=14),
    )
    value.units.add(
        tag=4, unit_type=48, owner=2, display_type=raw.Visible, is_blip=True
    )
    scene = capture_scene(value, catalog())
    assert len(scene.units) == 2
    assert scene.units[0][10] & 8
    assert scene.units[1][0] == str((1 << 53) + 1)
    assert scene.units[1][7] is None  # absent facing is not a reported zero angle
    assert scene.units[1][8] == pytest.approx(35 / 45, abs=0.001)
    value.units[0].pos.x = 99
    assert scene.units[1][3] == 1
    assert scene.creep is not None
    value.units[0].passengers.add(tag=2, unit_type=341)
    assert len(capture_scene(value, catalog()).units) == 1
    capped = capture_scene(observation(), catalog(), max_units=0)
    assert not capped.units and capped.omitted == 1


def test_scene_missing_maps_and_invalid_positions_are_not_invented():
    value = observation()
    value.ClearField("map_state")
    value.units[0].pos.ClearField("z")
    assert not capture_scene(value, catalog()).units
    value.units[0].pos.z = 14
    value.units[0].pos.x = float("nan")
    scene = capture_scene(value, catalog())
    assert not scene.units
    assert scene.creep is None


async def test_adapter_observe_builds_scene_and_units_from_raw_observation(
    tmp_path, monkeypatch
):
    adapter = SC2Adapter(tmp_path, tmp_path / "test.SC2Replay")
    adapter.catalog = catalog()
    adapter.terrain = terrain()
    adapter.participant_ids = (1, 2)

    async def request(**kwargs):
        return pb.Response(
            status=pb.in_replay,
            observation=pb.ResponseObservation(
                observation=pb.Observation(game_loop=123, raw_data=observation())
            ),
        )

    monkeypatch.setattr(adapter, "request", request)

    sample, ended = await adapter.observe()
    assert not ended and sample.game_loop == 123
    assert sample.scene and sample.units


class RawAdapter:
    ws = None
    terrain = terrain()

    def __init__(self, end_loop=16):
        self.loop = 0
        self.end_loop = end_loop
        self.closed = False

    async def __aenter__(self):
        return self

    async def observe(self):
        r = observation()
        return Sample(
            self.loop,
            time.monotonic(),
            scene=capture_scene(r, catalog()),
            units=capture_units(r.units, catalog(), (1, 2)),
        ), self.loop >= self.end_loop

    async def step(self, count):
        self.loop += count

    async def close(self):
        self.closed = True


async def test_baked_scene_timeline_serves_bootstrap_and_chunks(tmp_path):
    adapter = RawAdapter(end_loop=16)
    store = TimelineStore(tmp_path)
    job = BakeJob(adapter, store, "raw_test", step=8)
    await job.start()
    assert adapter.closed
    async with TestClient(
        TestServer(create_app(store=store, default_timeline="raw_test"))
    ) as http:
        boot = await (await http.get("/timelines/raw_test/bootstrap")).json()
        assert boot["terrain"]["session_id"] == "raw_test"
        chunk_res = await http.get("/timelines/raw_test/chunks/0")
        assert chunk_res.status == 200
        assert chunk_res.content_type == "application/octet-stream"
        frames = decode_chunk_frames(await chunk_res.read())
        assert [f["game_loop"] for f in frames] == [0, 8, 16]
        assert frames[0]["units"][0][0] == str((1 << 53) + 1)
        assert frames[0]["details"][0]["tag"] == str((1 << 53) + 1)
