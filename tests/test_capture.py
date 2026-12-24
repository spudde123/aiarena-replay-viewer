from dataclasses import FrozenInstanceError

import pytest

from sc2_remote_viewer.capture import Sample
from sc2_remote_viewer.demo import demo_sample, demo_terrain


def test_capture_is_immutable():
    sample = Sample(99, 99.0)
    with pytest.raises(FrozenInstanceError):
        sample.game_loop = 0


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
