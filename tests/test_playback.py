import pytest

from sc2_remote_viewer.playback import Playback


def test_fractional_budget_and_no_pause_catchup():
    clock = Playback(0)
    assert sum(clock.due(i / 100) for i in range(1, 101)) == 22
    clock.set_paused(True, 1)
    assert clock.due(100) == 0
    clock.set_paused(False, 100)
    assert clock.due(100) == 0
    assert clock.due(100.05) == 1


def test_speed_and_bounded_stall():
    clock = Playback(0)
    clock.set_speed(16, 0)
    assert clock.due(1000) == 16
    assert clock.due(1000) == 0
    clock.set_speed(0.25, 1000)
    assert clock.due(1000.2) == 1
    with pytest.raises(ValueError):
        clock.set_speed(3, 1001)
