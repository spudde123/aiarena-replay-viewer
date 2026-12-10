import json
from dataclasses import FrozenInstanceError, replace

import pytest
from s2clientprotocol import data_pb2 as data
from s2clientprotocol import raw_pb2 as raw
from s2clientprotocol import sc2api_pb2 as pb

from sc2_remote_viewer.demo import demo_sample
from sc2_remote_viewer.production import (
    Activity,
    Catalog,
    Product,
    capture_activity,
)
from sc2_remote_viewer.replay_data import Participant, ReplayData
from sc2_remote_viewer.snapshots import replay_snapshot


def ability(id, name, remap=0):
    return data.AbilityData(
        ability_id=id, friendly_name=name, remaps_to_ability_id=remap
    )


def unit_type(id, name, creation=0, structure=False, alias=0):
    return data.UnitTypeData(
        unit_id=id,
        name=name,
        ability_id=creation,
        unit_alias=alias,
        attributes=[data.Structure] if structure else [],
    )


def catalog():
    response = pb.ResponseData(
        units=[
            unit_type(45, "SCV", 524),
            unit_type(48, "Marine", 560),
            unit_type(104, "Drone", 1342),
            unit_type(103, "Egg"),
            unit_type(687, "RavagerCocoon"),
            unit_type(688, "Ravager", 2330),
            unit_type(19, "SupplyDepot", 319, True),
            unit_type(21, "Barracks", 321, True),
            unit_type(86, "Hatchery", 1152, True),
            unit_type(100, "Lair", 1216, True),
            unit_type(18, "CommandCenter", 318, True),
            unit_type(132, "OrbitalCommand", 1516, True),
            unit_type(47, "SupplyDepotLowered", 556, True, 19),
            unit_type(32, "SiegeTankSieged", 388, alias=33),
            unit_type(33, "SiegeTank", 591),
            unit_type(502, "LurkerMP", 2104),
            unit_type(503, "LurkerMPBurrowed", 2108, alias=502),
            unit_type(81, "WarpPrism"),
            unit_type(136, "WarpPrismPhasing", 1528, alias=81),
            unit_type(73, "Zealot", 916),
        ],
        abilities=[
            ability(524, "Train SCV"),
            ability(560, "Train Marine"),
            ability(1342, "Train Drone"),
            ability(2330, "Morph Ravager"),
            ability(1216, "Morph Lair"),
            ability(1516, "Morph OrbitalCommand"),
            ability(319, "Build SupplyDepot"),
            ability(321, "Build Barracks"),
            ability(318, "Build CommandCenter"),
            ability(1152, "Build Hatchery"),
            ability(556, "Morph SupplyDepot Lower"),
            ability(388, "Morph SiegeMode"),
            ability(591, "Train SiegeTank"),
            ability(16, "Move"),
            ability(2104, "Morph LurkerMPFromHydraliskBurrowed"),
            ability(2108, "BurrowDown Lurker"),
            ability(2332, "Morph Lurker"),
            ability(652, "Research TerranInfantryWeaponsLevel1"),
            ability(1225, "Research Burrow"),
            ability(999, "Research Unknown"),
            ability(1000, "Train Unknown"),
            ability(1528, "Morph WarpPrismPhasingMode"),
            ability(916, "Train Zealot"),
            ability(1413, "TrainWarp Zealot"),
        ],
        upgrades=[
            data.UpgradeData(
                upgrade_id=7, ability_id=652, name="TerranInfantryWeaponsLevel1"
            ),
            data.UpgradeData(upgrade_id=64, ability_id=1225, name="Burrow"),
        ],
    )
    return Catalog.from_data(
        response,
        training=[(2332, 502), (1413, 73), (99999, 73), (560, 99999), (1528, 136)],
    )


def order(ability, progress):
    return raw.UnitOrder(ability_id=ability, progress=progress)


def unit(
    tag=1,
    type=48,
    owner=3,
    build=1,
    orders=(),
    passengers=(),
    display=raw.Visible,
    **values,
):
    return raw.Unit(
        tag=tag,
        unit_type=type,
        owner=owner,
        build_progress=build,
        display_type=display,
        orders=orders,
        passengers=passengers,
        **values,
    )


def capture(units, max_groups=128):
    return capture_activity(units, catalog(), (3, 7), max_groups)


def groups_by_id(activity, inventory=False):
    return {
        (g.player_id, g.product.kind, g.product.id): g
        for g in (activity.inventory if inventory else activity.production)
    }


def test_catalog_runtime_labels_aliases_morphs_modes_and_research():
    c = catalog()
    assert c.products[560].name == "Marine"
    assert c.products[652].kind == "research"
    assert c.products[1225].name == "Burrow"
    assert c.products[1216].replaces_construction
    assert c.products[1516].is_structure
    assert c.products[2332].id == 502  # corrected training alias, no hardcoded ID patch
    assert c.products[1413].id == c.products[916].id == 73  # Warp Gate/Gateway variants
    assert 99999 not in c.products  # supplemental ability absent from running data
    for id in [16, 319, 321, 556, 388, 2104, 2108, 1528]:
        assert id not in c.products
    assert (
        c.types[32].name == "SiegeTankSieged"
    )  # retained as a distinct inventory type
    assert c.unit(99999).is_structure is None
    with pytest.raises(ValueError, match="no unit type data"):
        Catalog.from_data(pb.ResponseData())
    with pytest.raises(TypeError):
        c.types[48] = Product(48, "bad")
    with pytest.raises(FrozenInstanceError):
        c.types[48].name = "bad"


def test_catalog_does_not_choose_arbitrary_generic_upgrade_levels():
    response = pb.ResponseData(
        units=[unit_type(1, "Unit")],
        abilities=[
            ability(101, "Research Level1", 200),
            ability(102, "Research Level2", 200),
            ability(200, "Research Generic"),
            ability(301, "Train Unit", 300),
            ability(300, "Train Generic"),
            ability(555, "Research ZerglingMetabolicBoost"),
        ],
        upgrades=[
            data.UpgradeData(upgrade_id=1, ability_id=101, name="Level1"),
            data.UpgradeData(upgrade_id=2, ability_id=102, name="Level2"),
            data.UpgradeData(
                upgrade_id=3, ability_id=555, name="zerglingmovementspeed"
            ),
        ],
    )
    response.units[0].ability_id = 301
    c = Catalog.from_data(response)
    response.units[0].name = "Changed"  # no proto-backed names escape startup
    assert c.products[300].name == "Unit"
    assert 200 not in c.products
    assert c.products[101].id == 1
    assert c.products[102].id == 2
    assert c.products[555].name == "ZerglingMetabolicBoost"


def test_parallel_training_and_research_exclude_queues_modes_moves_and_completed_orders():
    result = capture(
        [
            unit(
                type=21,
                orders=[
                    order(560, 0.3),
                    order(560, 0.6),
                    order(560, 0),
                    order(560, 1),
                    order(652, 0.4),
                    order(16, 0.5),
                    order(388, 0.5),
                    order(1528, 0.5),
                    order(999, 0.2),
                    order(1000, 0),
                ],
            )
        ]
    )
    groups = groups_by_id(result)
    assert set(groups) == {(3, "unit", 48), (3, "research", 7)}
    assert groups[(3, "unit", 48)].count == 2
    assert groups[(3, "unit", 48)].progress == pytest.approx((0.6, 0.3))
    assert (
        result.unresolved_orders == 1
    )  # unknown research, not movement or a queued job
    inventory = groups_by_id(result, True)
    assert inventory[(3, "unit", 21)].ready == 1
    assert inventory[(3, "unit", 48)].pending == 2
    assert not any(g.product.kind == "research" for g in result.inventory)


def test_construction_is_not_counted_again_from_worker_build_commands():
    result = capture(
        [unit(type=45, orders=[order(319, 0.7)]), unit(tag=2, type=19, build=0.4)]
    )
    group = result.production[0]
    assert group.product.id == 19
    assert group.count == 1
    assert group.progress == pytest.approx((0.4,))


def test_egg_cocoon_and_morph_result_replace_incomplete_shell_only_once():
    result = capture(
        [
            unit(type=103, build=0.4, orders=[order(1342, 0)]),
            unit(
                tag=2, type=687, build=0.6, orders=[order(2330, 0.5), order(2330, 0.5)]
            ),
            unit(tag=3, type=86, build=0.5, orders=[order(1216, 0.5)]),
            unit(tag=4, type=48, build=0.2, orders=[order(560, 0)]),
        ]
    )
    groups = groups_by_id(result)
    assert {g.product.id for g in result.production} == {104, 688, 100, 48}
    assert groups[(3, "unit", 104)].progress == pytest.approx((0.4,))
    assert groups[(3, "unit", 688)].count == 1
    # A zero queued morph on an unfinished source must not replace construction.
    queued = capture([unit(type=86, build=0.5, orders=[order(1216, 0)])])
    assert [g.product.id for g in queued.production] == [86]


def test_zero_progress_structure_morph_is_unknown_not_fake_zero_percent():
    result = capture([unit(type=18, orders=[order(1516, 0)])])
    group = result.production[0]
    assert group.product.id == 132
    assert group.count == group.unknown_progress == 1
    assert group.progress == ()
    inventory = groups_by_id(result, True)
    assert inventory[(3, "unit", 18)].ready == 1  # source still reported complete
    assert inventory[(3, "unit", 132)].pending == 1
    assert (
        capture([unit(type=18, orders=[order(524, 0), order(1516, 0)])]).production
        == ()
    )
    assert (
        capture([unit(type=18, build=0.4, orders=[order(1516, 0)])])
        .production[0]
        .product.id
        == 18
    )


def test_inventory_deduplicates_loaded_passengers_top_level_units_and_owners():
    marine = raw.PassengerUnit(tag=10, unit_type=48)
    result = capture(
        [
            unit(tag=1, type=21, owner=3, passengers=[marine, marine]),
            unit(
                tag=2,
                type=21,
                owner=7,
                passengers=[
                    marine,
                    raw.PassengerUnit(tag=11, unit_type=48),
                    raw.PassengerUnit(tag=0, unit_type=48),
                ],
            ),
            unit(tag=10, type=48, owner=3),  # prefer this over either transport's owner
            unit(tag=12, type=48, owner=7, display=raw.Snapshot),
            unit(tag=13, type=48, owner=0),
            unit(tag=14, type=48, owner=16),
            unit(tag=15, type=48, owner=7, is_blip=True),
        ]
    )
    inventory = groups_by_id(result, True)
    assert inventory[(3, "unit", 48)].ready == 1
    assert inventory[(7, "unit", 48)].ready == 1
    assert all(g.player_id in (3, 7) for g in result.inventory)


def test_loaded_passenger_can_replace_a_stale_top_level_snapshot():
    result = capture(
        [
            unit(tag=10, owner=3, display=raw.Snapshot),
            unit(tag=20, owner=7, passengers=[raw.PassengerUnit(tag=10, unit_type=48)]),
        ]
    )
    assert (
        groups_by_id(result, True)[(7, "unit", 48)].ready == 2
    )  # transport + passenger
    assert (3, "unit", 48) not in groups_by_id(result, True)


def test_invalid_progress_unknown_types_and_bounded_output():
    result = capture([unit(tag=i + 1, type=19, build=(i + 1) / 10) for i in range(7)])
    group = result.production[0]
    assert group.count == 7
    assert group.progress == pytest.approx((0.7, 0.6, 0.5))
    assert group.public()["more"] == 4
    invalid = capture(
        [
            unit(tag=1, build=float("nan")),
            unit(tag=2, build=float("inf")),
            unit(
                tag=3,
                type=21,
                orders=[order(560, float("nan")), order(560, float("inf"))],
            ),
        ]
    )
    assert invalid.production == ()
    assert len(invalid.inventory) == 1
    limited = capture(
        [unit(tag=i + 1, type=10000 + i, build=0.5) for i in range(10)], max_groups=2
    )
    assert len(limited.production) == len(limited.inventory) == 2
    assert limited.omitted_production == 8
    assert all(g.product.is_structure is None for g in limited.inventory)
    ready_limited = capture(
        [unit(tag=i + 1, type=10000 + i) for i in range(10)], max_groups=2
    )
    assert len(ready_limited.inventory) == 2
    assert ready_limited.omitted_inventory == 8
    json.dumps(limited.public(10, 20), allow_nan=False)
    assert capture([]).available and not capture([]).inventory  # known empty
    assert not Activity(
        available=False, error="No raw data"
    ).available  # unavailable is different


def test_owned_activity_remains_paired_to_its_capture_and_not_newer_observation():
    c = catalog()
    units = [unit(type=21, orders=[order(560, 0.5)])]
    old = capture_activity(units, c, (3, 7))
    frame = replace(demo_sample(123), activity=old)
    units[0].orders[0].progress = 0.9
    units[0].owner = 7
    newer = capture_activity(units, c, (3, 7))
    assert newer.production[0].player_id == 7
    assert old.production[0].player_id == 3
    assert old.production[0].progress == (0.5,)
    replay = ReplayData(
        "fixture", "map", 75689, 1000, (Participant(3, "Alice"), Participant(7, "Bob"))
    )
    snapshot = replay_snapshot(replay, frame, 42)["panels"]
    assert snapshot["activity"]["game_loop"] == snapshot["game_loop"] == 123
    assert snapshot["activity"]["frame_id"] == snapshot["frame_id"] == 42
    assert snapshot["activity"]["production"][0]["progress"] == [0.5]
    assert snapshot["activity"]["production"][0]["player_id"] == 3
    unavailable = replace(
        frame, activity=Activity(available=False, error="Missing raw data")
    )
    snapshot = replay_snapshot(replay, unavailable, 43)["panels"]["activity"]
    assert not snapshot["available"]
    assert snapshot["production"] == snapshot["inventory"] == []
    assert snapshot["error"] == "Missing raw data"
