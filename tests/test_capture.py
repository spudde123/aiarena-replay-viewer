from dataclasses import FrozenInstanceError

import pytest

from sc2_remote_viewer.capture import LatestFrame, Sample
from sc2_remote_viewer.demo import demo_sample, demo_terrain


def test_capture_is_immutable_and_latest_slot_replaces_without_history():
    slot = LatestFrame()
    for i in range(100):
        slot.publish(Sample(i, float(i)))
    assert slot.count == 100 and slot.sample.game_loop == 99
    with pytest.raises(FrozenInstanceError):
        slot.sample.game_loop = 0


def test_synthetic_demo_keeps_scene_details_and_targets_capture_paired():
    sample = demo_sample(42)
    assert demo_terrain().types[0][1] == "Marine"
    assert sample.scene.units[0][0] == str(sample.units.units[0].tag)
    assert sample.units.units[0].orders[0].target_tag == sample.units.units[1].tag
    assert (
        sample.units.units[0].orders[0].target_position
        == sample.units.units[1].position
    )
    assert sample.scene.units[0][3] == sample.units.units[0].position.x
