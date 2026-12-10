import asyncio
import base64
import os
import time
from pathlib import Path
from types import MappingProxyType

import pytest
from aiohttp import WSMsgType
from aiohttp.test_utils import TestClient, TestServer
from s2clientprotocol import common_pb2 as common
from s2clientprotocol import data_pb2 as data
from s2clientprotocol import raw_pb2 as raw
from s2clientprotocol import sc2api_pb2 as pb

from sc2_remote_viewer.capture import Sample
from sc2_remote_viewer.footprints import footprints, presentation_flags
from sc2_remote_viewer.production import Catalog, Product
from sc2_remote_viewer.sc2_adapter import SC2Adapter
from sc2_remote_viewer.scene import capture_scene, capture_terrain, grid
from sc2_remote_viewer.server import create_app
from sc2_remote_viewer.session import Session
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
        assert first.scene.visibility.width == adapter.terrain.heights.width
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
    assert scene.public()["units"][0][0] == str((1 << 53) + 1)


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
    packet = scene.public((scene.visibility, scene.creep))
    assert packet["visibility"] is None and packet["visibility_available"]
    assert packet["creep"] is None and packet["creep_available"]
    assert scene.public()["visibility"] is not None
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
    assert not scene.public()["visibility_available"]
    assert not scene.public()["creep_available"]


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

    def __init__(self):
        self.loop = 0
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
        ), False

    async def step(self, count):
        self.loop += count

    async def close(self):
        self.closed = True


async def result(ws, id):
    async with asyncio.timeout(2):
        while True:
            value = await ws.receive_json()
            if value.get("type") == "result" and value["id"] == id:
                return value


async def test_scene_stream_auth_pause_selection_step_and_read_only():
    adapter = RawAdapter()
    session = Session(fps=25, adapter=adapter)
    async with TestClient(TestServer(create_app(session))) as http:
        assert (await http.get("/terrain.json")).status == 200
        assert (await http.post("/offer", json={})).status == 405
        response = await http.get("/scene")
        assert response.status == 403
        control = await http.ws_connect("/control")
        hello = await control.receive_json()
        await control.send_json({"id": "pause", "type": "pause", "paused": True})
        assert (await result(control, "pause"))["status"] == "applied"
        bad = await http.ws_connect("/scene")
        await bad.send_json({"token": "wrong"})
        assert (await bad.receive()).type == WSMsgType.CLOSE
        await bad.close()
        scene = await http.ws_connect("/scene")
        await scene.send_json({"token": hello["token"]})
        first = await asyncio.wait_for(scene.receive_json(), 2)
        assert first["state"]["paused"] and first["visibility"] is not None
        assert first["state"]["frame_id"] == first["frame_id"]
        assert first["state"]["game_loop"] == first["game_loop"]
        await control.send_json(
            {"id": "select", "type": "select", "tag": str((1 << 53) + 1)}
        )
        assert (await result(control, "select"))["status"] == "applied"
        selected = await asyncio.wait_for(scene.receive_json(), 2)
        assert (
            selected["frame_id"] == first["frame_id"]
        )  # state changes without a new capture
        assert selected["sequence"] > first["sequence"]
        assert selected["state"]["inspection"]["selected_tag"] == str((1 << 53) + 1)
        assert selected["visibility"] is None and selected["visibility_available"]
        await control.send_json({"id": "step", "type": "step"})
        assert (await result(control, "step"))["status"] == "applied"
        stepped = await asyncio.wait_for(scene.receive_json(), 2)
        assert stepped["game_loop"] == selected["game_loop"] + 1
        await scene.send_json({"type": "step"})
        assert (await scene.receive()).type == WSMsgType.CLOSE
        await scene.close()
        await control.close()
    assert adapter.closed
