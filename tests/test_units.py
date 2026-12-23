import json
from dataclasses import replace

import pytest
from multidict import MultiDict
from s2clientprotocol import common_pb2 as common
from s2clientprotocol import data_pb2 as data
from s2clientprotocol import raw_pb2 as raw
from s2clientprotocol import sc2api_pb2 as pb

from sc2_remote_viewer.production import Catalog
from sc2_remote_viewer.timeline import decode_compact_detail, encode_compact_detail
from sc2_remote_viewer.units import (
    MAX_ORDERS,
    MAX_PASSENGERS,
    UnitScene,
    capture_units,
    parse_roster_query,
    selection_snapshot,
    valid_tag,
)


def catalog():
    return Catalog.from_data(
        pb.ResponseData(
            units=[
                data.UnitTypeData(unit_id=48, name="Marine"),
                data.UnitTypeData(unit_id=54, name="Medivac"),
                data.UnitTypeData(unit_id=45, name="SCV"),
                data.UnitTypeData(unit_id=341, name="MineralField"),
                data.UnitTypeData(
                    unit_id=18, name="CommandCenter", attributes=[data.Structure]
                ),
            ],
            abilities=[
                data.AbilityData(ability_id=16, friendly_name="Move"),
                data.AbilityData(ability_id=295, friendly_name="Harvest Gather SCV"),
            ],
        )
    )


def unit(tag=1, owner=3, type=48, **values):
    return raw.Unit(
        tag=tag,
        owner=owner,
        unit_type=type,
        display_type=raw.Visible,
        build_progress=1,
        **values,
    )


def capture(values, **kwargs):
    return capture_units(values, catalog(), (3, 7), **kwargs)


def test_presence_missing_zero_and_nonfinite_vitals_upgrades():
    scene = capture(
        [
            unit(
                health=0,
                health_max=45,
                shield=0,
                shield_max=0,
                energy=float("nan"),
                energy_max=float("inf"),
                attack_upgrade_level=0,
                armor_upgrade_level=2,
                assigned_harvesters=0,
            )
        ]
    )
    public = scene.units[0].public()
    assert public["vitals"] == {
        "health": 0,
        "health_max": 45,
        "shield": 0,
        "shield_max": 0,
        "energy": None,
        "energy_max": None,
    }
    assert public["upgrades"] == {"attack": 0, "armor": 2, "shield": None}
    assert public["position"] is None and not public["can_focus"]
    assert public["assigned_harvesters"] == 0
    assert public["ideal_harvesters"] is None
    assert public["orders"] == []  # no orders reported, not a claim of idle
    json.dumps(public, allow_nan=False)


def test_tags_are_exact_decimal_strings_beyond_javascript_integer_precision():
    first, second = (1 << 53), (1 << 53) + 1
    scene = capture([unit(tag=second), unit(tag=first)])
    assert [u.tag for u in scene.units] == [first, second]
    rows = scene.roster()["items"]
    assert [u["tag"] for u in rows] == [str(first), str(second)]
    assert scene.find(second).tag == second
    assert json.loads(json.dumps(scene.find(second).public()))["tag"] == str(second)


@pytest.mark.parametrize(
    "tag",
    [
        0,
        1,
        True,
        "",
        "0",
        "-1",
        "+1",
        "01",
        "1.0",
        "1e5",
        "18446744073709551616",
        "1" * 1000,
    ],
)
def test_tag_validation_rejections(tag):
    assert not valid_tag(tag)


def test_tag_validation_accepts_canonical_uint64():
    assert valid_tag("18446744073709551615")
    assert valid_tag("1")


def test_passengers_are_deduplicated_limited_and_not_given_fabricated_position_or_orders():
    passenger = raw.PassengerUnit(tag=10, unit_type=48, health=35, health_max=45)
    scene = capture(
        [
            unit(
                tag=20,
                owner=7,
                type=54,
                pos=common.Point(x=80, y=90, z=2),
                passengers=[passenger, passenger],
            ),
            unit(tag=21, owner=3, type=54, passengers=[passenger]),
        ]
    )
    loaded = scene.find(10)
    assert len(scene.units) == 3
    assert loaded.player_id == 7
    assert loaded.position is None and loaded.orders is None
    assert loaded.focus_position.x == 80
    public = loaded.public()
    assert public["container_tag"] == "20"
    assert public["focus_source"] == "transport"
    assert public["upgrades"] == {"attack": None, "armor": None, "shield": None}
    # Current top-level identity/vitals win, but cargo membership suppresses its
    # possibly stale own pose/orders and uses the current visible transport.
    top = unit(
        tag=10,
        owner=3,
        health=20,
        health_max=45,
        pos=common.Point(x=5, y=5),
        orders=[raw.UnitOrder(ability_id=16, progress=0.4)],
    )
    transport = unit(
        tag=20, owner=7, type=54, pos=common.Point(x=80, y=90), passengers=[passenger]
    )
    actor = unit(tag=1, orders=[raw.UnitOrder(ability_id=16, target_unit_tag=10)])
    scene = capture([transport, top, actor])
    assert scene.find(10).player_id == 3
    assert scene.find(10).container_tag == 20
    assert scene.find(10).vitals.health == 20
    assert scene.find(10).position is None and scene.find(10).orders is None
    assert scene.find(10).focus_position.x == 80
    assert scene.find(1).orders[0].target_position is None
    top.display_type = raw.Snapshot
    scene = capture([unit(tag=20, owner=7, type=54, passengers=[passenger]), top])
    assert scene.find(10).container_tag == 20


def test_orders_copy_labels_targets_and_presence_without_future_or_hidden_target_positions():
    unknown_tag = (1 << 64) - 1
    target = unit(tag=90, owner=0, type=341, pos=common.Point(x=30, y=40))
    actor = unit(
        type=45,
        orders=[
            raw.UnitOrder(ability_id=295, progress=0, target_unit_tag=90),
            raw.UnitOrder(
                ability_id=16,
                progress=0.5,
                target_world_space_pos=common.Point(x=20, y=25),
            ),
            raw.UnitOrder(ability_id=99999, target_unit_tag=unknown_tag),
        ],
    )
    scene = capture([actor, target])
    assert (
        len(scene.units) == 1
    )  # neutral resource isn't an inspectable participant unit
    orders = scene.units[0].orders
    assert orders[0].name == "Harvest Gather SCV"
    assert orders[0].target_name == "MineralField"
    assert orders[0].target_position.x == 30
    assert orders[0].progress == 0  # not guessed to be active or queued
    assert orders[1].target_position.y == 25
    assert orders[2].name == "Ability #99999"
    assert orders[2].public()["target_tag"] == str(unknown_tag)
    assert orders[2].target_position is None
    # Mutating a later response cannot mutate the owned old scene.
    target.pos.x = 100
    actor.orders[0].progress = 0.9
    assert orders[0].target_position.x == 30 and orders[0].progress == 0
    target.display_type = raw.Snapshot
    assert capture([actor, target]).units[0].orders[0].target_position is None


def test_visibility_blips_ownership_and_exact_full_tag_identity_across_morphs():
    visible = unit(tag=10, owner=3)
    hidden = unit(tag=11, owner=7)
    hidden.display_type = raw.Hidden
    stale = unit(tag=12, owner=7)
    stale.display_type = raw.Snapshot
    blip = unit(tag=13, owner=7, is_blip=True)
    scene = capture(
        [visible, hidden, stale, blip, unit(tag=14, owner=0), unit(tag=15, owner=16)]
    )
    assert [u.tag for u in scene.units] == [10]
    visible.owner = 7
    visible.unit_type = 45
    changed = capture([visible])
    assert scene.find(10).player_id == 3
    assert changed.find(10).player_id == 7 and changed.find(10).product.id == 45
    recycled = capture([unit(tag=11, owner=7)])
    result = selection_snapshot(recycled, "10", 20, 30)
    assert result["status"] == "not_reported" and result["unit"] is None
    assert result["selected_tag"] == "10"
    assert (
        selection_snapshot(UnitScene(available=False, error="missing"), "10", 20, 31)[
            "status"
        ]
        == "unavailable"
    )
    assert selection_snapshot(UnitScene(), None, 20, 31)["status"] == "none"


def test_roster_filters_pagination_caps_and_unknown_types():
    scene = capture(
        [
            unit(tag=i + 1, owner=3 if i < 50 else 7, type=48 if i % 2 else 45)
            for i in range(90)
        ]
    )
    assert len(scene.roster()["items"]) == 40
    assert scene.roster(page=999)["page"] == 2
    assert scene.roster(player=7)["total"] == 40
    assert scene.roster(player=3, type_id=45)["total"] == 25
    assert scene.roster(search="marine")["total"] == 45
    assert scene.roster(search="90")["items"][0]["tag"] == "90"
    assert scene.roster(search="#90")["items"][0]["tag"] == "90"
    # Exact #tag search must not match tags that merely contain the digits.
    assert [u["tag"] for u in scene.roster(search="#9")["items"]] == ["9"]
    assert capture([unit(type=18)]).roster(search="command center")["total"] == 1
    capped = capture([unit(tag=i + 1, type=9000) for i in range(10)], max_units=2)
    assert len(capped.units) == 2 and capped.omitted_units == 8
    assert capped.units[0].product.is_structure is None
    unavailable = replace(scene, available=False)
    assert unavailable.roster()["items"] == []
    assert unavailable.find(1) is None


@pytest.mark.parametrize(
    "query",
    [
        {"page": "-1"},
        {"page": "100001"},
        {"player": "0"},
        {"type": "NaN"},
        {"page": "01"},
        {"search": "x" * 81},
        {"search": "x\nq"},
        {"path": "/tmp"},
        {"type": "4294967296"},
        MultiDict([("page", "0"), ("page", "1")]),
    ],
)
def test_roster_query_validation(query):
    with pytest.raises(ValueError):
        parse_roster_query(query)


def test_bounded_orders_and_passenger_links_and_query_defaults():
    scene = capture(
        [
            unit(
                orders=[raw.UnitOrder(ability_id=16, progress=0.4)] * 30,
                passengers=[
                    raw.PassengerUnit(tag=100 + i, unit_type=48) for i in range(40)
                ],
            )
        ]
    )
    detail = scene.find(1).public()
    assert len(detail["orders"]) == MAX_ORDERS
    assert detail["omitted_orders"] == 14
    assert len(detail["passengers"]) == MAX_PASSENGERS
    assert detail["omitted_passengers"] == 8
    assert len(scene.units) == 41
    assert parse_roster_query(
        {"page": "2", "player": "7", "type": "48", "search": " Marine "}
    ) == {"page": 2, "player": 7, "type_id": 48, "search": "Marine"}


def test_cloak_state_is_reported_never_guessed():
    states = {
        raw.Cloaked: (True, False),
        raw.CloakedDetected: (True, True),
        raw.CloakedAllied: (True, None),
        raw.NotCloaked: (False, None),
        raw.CloakedUnknown: (None, None),
    }
    units = [unit(tag=i + 1, cloak=state) for i, state in enumerate(states)]
    scene = capture([*units, unit(tag=9)])
    found = [(u.public()["cloaked"], u.public()["detected"]) for u in scene.units]
    assert found == [*states.values(), (None, None)]
    for u in scene.units:
        compact = encode_compact_detail(u, None)
        assert decode_compact_detail(compact)["cloaked"] is u.cloaked
        assert decode_compact_detail(compact)["detected"] is u.detected
