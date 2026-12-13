from dataclasses import replace

from sc2_remote_viewer.demo import demo_sample
from sc2_remote_viewer.replay_data import (
    Chat,
    Death,
    Economy,
    Participant,
    PlayerTimeline,
    ReplayData,
    Resources,
    Tracker,
    parse_tracker,
    participants_from_details,
    resource_losses,
)
from sc2_remote_viewer.snapshots import replay_snapshot


def event(kind, loop=0, **values):
    return {"_event": "NNet.Replay.Tracker." + kind, "_gameloop": loop, **values}


def unit(kind, loop=0, recycle=1, **values):
    return event(kind, loop, m_unitTagIndex=10, m_unitTagRecycle=recycle, **values)


def economy(loop, minerals=50, **values):
    return Economy.read(
        loop,
        {
            "m_scoreValueMineralsCurrent": minerals,
            "m_scoreValueFoodUsed": 13 * 4096 + 2048,
            **values,
        },
    )


def replay(tracker=None, chat=()):
    tracker = tracker or Tracker()
    return ReplayData(
        "example.SC2Replay",
        "Map",
        75689,
        1000,
        (Participant(7, "Bob"), Participant(3, "Alice")),
        tracker,
        chat,
        tuple(d.loop for d in tracker.deaths),
        tuple(c.loop for c in chat),
    )


def test_signed_loss_categories_and_missing_fields():
    stats = {}
    for category in ("Army", "Economy", "Technology"):
        for resource in ("Minerals", "Vespene"):
            stats[f"m_scoreValue{resource}Lost{category}"] = 0
            stats[f"m_scoreValue{resource}FriendlyFire{category}"] = 0
    stats.update(
        m_scoreValueMineralsLostTechnology=-113,
        m_scoreValueVespeneLostTechnology=-75,
        m_scoreValueMineralsFriendlyFireTechnology=150,
        m_scoreValueVespeneFriendlyFireTechnology=100,
    )
    assert resource_losses(stats, "Technology") == Resources(37, 25)
    assert resource_losses(stats, "Army") == Resources(0, 0)
    sample = Economy.read(13120, stats)
    assert sample.public(13121)["total_losses"] == {"minerals": 37, "vespene": 25}
    del stats["m_scoreValueMineralsFriendlyFireEconomy"]
    public = Economy.read(13120, stats).public(13120)
    assert public["losses"]["economy"] is None
    assert public["total_losses"] is None
    assert public["minerals"] is None
    # Preserve negative adjustments rather than clamping recorded totals.
    stats["m_scoreValueMineralsLostTechnology"] = -200
    assert resource_losses(stats, "Technology").minerals == -50


def test_preceding_samples_independent_noncontiguous_players_and_supply():
    a = (economy(1), economy(160, 200))
    b = (economy(10, 100),)
    data = replay(
        Tracker((PlayerTimeline(3, a, (1, 160)), PlayerTimeline(7, b, (10,))))
    )
    assert all(player["stats"] is None for player in data.at(0)["players"])
    at_159 = data.at(159)["players"]
    assert [p["id"] for p in at_159] == [7, 3]
    assert at_159[1]["stats"]["minerals"] == 50
    assert at_159[1]["stats"]["supply_used"] == 13.5
    assert data.at(160)["players"][1]["stats"]["minerals"] == 200
    assert data.at(159)["players"][0]["stats"]["sample_loop"] == 10
    # Repeated/backward queries are pure; no future cache leaks.
    assert data.at(1)["players"][0]["stats"] is None


def test_lifecycle_priority_ownership_type_changes_and_recycle_identity():
    events = [
        unit(
            "SUnitInitEvent",
            m_upkeepPlayerId=3,
            m_controlPlayerId=7,
            m_unitTypeName=b"Factory",
        ),
        unit(
            "SUnitBornEvent", 1, recycle=2, m_upkeepPlayerId=7, m_unitTypeName=b"Marine"
        ),
        # Even when the death is first in this loop's stream, apply lifecycle
        # updates before recording it. A reused index is a different identity.
        unit("SUnitDiedEvent", 2),
        unit("SUnitTypeChangeEvent", 2, m_unitTypeName=b"FactoryFlying"),
        unit("SUnitOwnerChangeEvent", 2, m_upkeepPlayerId=7, m_controlPlayerId=3),
        unit("SUnitDiedEvent", 3, recycle=2),
    ]
    tracker = parse_tracker(events)
    assert tracker.deaths_available
    assert tracker.deaths == (Death(2, 7, "FactoryFlying"), Death(3, 7, "Marine"))
    assert replay(tracker).at(2)["recent_deaths"] == [
        {"player_id": 7, "name": "FactoryFlying", "count": 1}
    ]


def test_recent_window_exact_boundaries_and_unavailable_not_empty():
    deaths = (
        Death(0, 3, "Marine"),
        Death(1, 3, "Marine"),
        Death(336, 7, "Factory"),
        Death(337, 3, "Marine"),
    )
    data = replay(Tracker(deaths=deaths))
    assert data.at(0)["recent_deaths"] == [
        {"player_id": 3, "name": "Marine", "count": 1}
    ]
    assert data.at(336)["recent_deaths"] == [
        {"player_id": 3, "name": "Marine", "count": 1},
        {"player_id": 7, "name": "Factory", "count": 1},
    ]
    assert data.at(1000)["recent_deaths"] == []
    broken = parse_tracker([unit("SUnitDiedEvent")])
    assert replay(broken).at(0)["recent_deaths"] is None
    assert replay(Tracker()).at(0)["recent_deaths"] == []
    assert replace(data, tracker=None).at(0)["recent_deaths"] is None


def test_participants_join_by_protocol_id_and_slot_not_alliance_or_list_order():
    tracker = Tracker(setups=((3, 0, 1), (7, 4, 0)))
    details = {
        "m_playerList": [
            {
                "m_name": b"Bob",
                "m_workingSetSlotId": 4,
                "m_race": b"Zerg",
                "m_color": {"m_r": 1, "m_g": 2, "m_b": 3},
            },
            {"m_name": b"Alice", "m_workingSetSlotId": 0, "m_race": b"Terran"},
        ]
    }
    players = participants_from_details(
        details, tracker, (Participant(7, "Bob"), Participant(3, "Alice"))
    )
    assert [p.id for p in players] == [7, 3]
    assert players[0].race == "Zerg"
    assert players[0].color == "#010203"
    assert players[1].race == "Terran"


def test_chat_no_future_bounded_history_and_safe_snapshot_pairing():
    messages = tuple(Chat(i, 3, f"<script>{i}</script>", 0) for i in range(140))
    data = replay(chat=messages)
    assert (
        data.at(0)["chat"][0]["message"] == "<script>0</script>"
    )  # frontend uses textContent
    assert len(data.at(128)["chat"]) == 128
    assert data.at(128)["chat_omitted"] == 1
    assert data.at(10)["chat_omitted"] == 0
    assert data.at(10)["chat"][-1]["game_loop"] == 10
    capture = demo_sample(10)
    snapshot = replay_snapshot(data, capture, 42)
    assert snapshot["panels"]["game_loop"] == 10
    assert snapshot["panels"]["frame_id"] == 42
    assert snapshot["panels"]["timing"] == "capture_boundary"
    assert replay_snapshot(None, capture, 42)["panels"] is None


def test_participants_handle_explicit_null_color():
    tracker = Tracker(setups=((1, 0, 0),))
    details = {
        "m_playerList": [{"m_name": b"Alice", "m_workingSetSlotId": 0, "m_color": None}]
    }
    players = participants_from_details(details, tracker)
    assert len(players) == 1
    assert players[0].color == "#72a9ff"


def test_read_mpq_file_rejects_oversized_declared_block_before_decompress():
    from types import SimpleNamespace
    from unittest.mock import Mock

    import pytest

    from sc2_remote_viewer.replay_data import _read_mpq_file

    archive = Mock()
    archive.get_hash_table_entry.return_value = SimpleNamespace(block_table_index=0)
    archive.block_table = [SimpleNamespace(size=65 * 1024 * 1024)]
    with pytest.raises(ValueError, match="exceeds local parsing limit"):
        _read_mpq_file(archive, "replay.tracker.events", 64 * 1024 * 1024, "Tracker")
    archive.read_file.assert_not_called()
