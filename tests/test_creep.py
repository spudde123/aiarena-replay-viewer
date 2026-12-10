import base64
import json
from pathlib import Path

import numpy as np
import pytest
from s2clientprotocol import common_pb2 as common
from s2clientprotocol import raw_pb2 as raw
from s2clientprotocol import sc2api_pb2 as pb

from sc2_remote_viewer.sc2_adapter import replay_interface_options
from sc2_remote_viewer.scene import (
    Grid,
    Terrain,
    capture_observation_scene,
    capture_scene,
    feature_minimap_creep,
    grid,
)


def image(values, bits=1):
    data = np.asarray(values, dtype=np.uint8)
    height, width = data.shape
    packed = np.packbits(data.reshape(-1)).tobytes() if bits == 1 else data.tobytes()
    return common.ImageData(
        bits_per_pixel=bits,
        size=common.Size2DI(x=width, y=height),
        data=packed,
    )


def observation():
    ob = pb.Observation(
        raw_data=raw.ObservationRaw(
            units=[
                raw.Unit(
                    tag=9007199254740993,
                    unit_type=48,
                    owner=1,
                    display_type=raw.Visible,
                    pos=common.Point(x=1, y=1, z=12),
                    health=36,
                    health_max=60,
                )
            ]
        )
    )
    ob.raw_data.map_state.creep.CopyFrom(image([[1, 1], [1, 1]]))
    ob.raw_data.map_state.visibility.CopyFrom(image([[0, 0], [0, 0]], 8))
    ob.feature_layer_data.minimap_renders.visibility_map.CopyFrom(
        image([[2, 2], [2, 2]], 8)
    )
    return ob


def terrain(source="feature_minimap"):
    g = Grid(2, 2, bytes(4))
    return Terrain(g, g, g, (), (0, 0, 2, 2), 0, creep_source=source)


def test_observer_requests_only_numeric_features_with_minimal_screen():
    options = replay_interface_options(0)
    assert options.raw and not options.score
    assert not options.HasField("render")
    f = options.feature_layer
    assert (f.resolution.x, f.resolution.y) == (1, 1)
    assert (f.minimap_resolution.x, f.minimap_resolution.y) == (256, 256)
    assert not f.crop_to_playable_area and not f.allow_cheating_layers
    for player in [1, 2]:
        assert not replay_interface_options(player).HasField("feature_layer")


@pytest.mark.parametrize("bits", [1, 8])
def test_square_feature_grid_flips_north_to_south(bits):
    im = image([[1, 0], [0, 1]], bits)
    result = feature_minimap_creep(im, 2, 2)
    assert result == Grid(2, 2, bytes([0, 1, 1, 0]))


def test_wide_world_does_not_stretch_into_bottom_padding():
    im = image([[1, 0, 0, 0], [0, 1, 0, 0], [1, 1, 1, 1], [1, 1, 1, 1]])
    assert feature_minimap_creep(im, 4, 2) == Grid(
        4, 2, bytes([0, 1, 0, 0, 1, 0, 0, 0])
    )


def test_tall_world_does_not_stretch_into_right_padding():
    im = image([[1, 0, 1, 1], [0, 0, 1, 1], [0, 1, 1, 1], [0, 0, 1, 1]])
    assert feature_minimap_creep(im, 2, 4) == Grid(
        2, 4, bytes([0, 0, 0, 1, 0, 0, 1, 0])
    )


def test_feature_pixels_are_sampled_at_world_cell_centers():
    pixels = np.zeros((8, 8), dtype=np.uint8)
    pixels[3, 1] = pixels[1, 7] = 1
    assert feature_minimap_creep(image(pixels), 4, 2) == Grid(
        4, 2, bytes([1, 0, 0, 0, 0, 0, 0, 1])
    )


@pytest.mark.parametrize(
    "invalid",
    [
        None,
        common.ImageData(),
        common.ImageData(bits_per_pixel=1, size=common.Size2DI(x=2, y=2), data=b""),
        common.ImageData(bits_per_pixel=16, size=common.Size2DI(x=1, y=1), data=b"00"),
        common.ImageData(bits_per_pixel=8, size=common.Size2DI(x=1025, y=1), data=b"0"),
        image([[0, 0, 0], [0, 0, 0]]),
        image([[0, 2], [0, 0]], 8),
    ],
)
def test_bad_optional_feature_data_is_unavailable(invalid):
    assert feature_minimap_creep(invalid, 2, 2) is None


def test_missing_feature_creep_never_falls_back_to_unusable_observer_raw():
    ob = observation()
    original = capture_scene(ob.raw_data, None)
    scene = capture_observation_scene(ob, None, terrain())
    assert scene.units == original.units
    assert scene.creep is None
    assert not scene.public()["creep_available"]
    # Feature visibility is deliberately ignored; raw visibility stays unchanged.
    assert scene.visibility == original.visibility == Grid(2, 2, bytes(4))


def test_changed_zero_and_missing_creep_clear_old_capture_without_inventing_deaths():
    ob = observation()
    ob.feature_layer_data.minimap_renders.creep.CopyFrom(image([[1, 0], [0, 0]]))
    first = capture_observation_scene(ob, None, terrain())
    assert first.creep.data == bytes([0, 0, 1, 0])
    assert terrain().public()["creep_source"] == "feature_minimap"
    ob.feature_layer_data.minimap_renders.creep.CopyFrom(image([[0, 0], [0, 0]]))
    empty = capture_observation_scene(ob, None, terrain())
    packet = empty.public((first.visibility, first.creep))
    assert packet["creep_available"] and packet["creep"] is not None
    assert empty.creep.data == bytes(4)
    assert empty.public((empty.visibility, empty.creep))["creep"] is None
    ob.feature_layer_data.minimap_renders.ClearField("creep")
    missing = capture_observation_scene(ob, None, terrain())
    assert missing.creep is None and missing.units == first.units
    assert not missing.public((empty.visibility, empty.creep))["creep_available"]


def test_player_perspective_keeps_its_existing_raw_creep():
    ob = observation()
    ob.feature_layer_data.minimap_renders.creep.CopyFrom(image([[0, 0], [0, 0]]))
    scene = capture_observation_scene(ob, None, terrain("raw"))
    assert scene.creep == Grid(2, 2, bytes([1, 1, 1, 1]))


@pytest.mark.parametrize(
    "fixture",
    json.loads((Path(__file__).parent / "fixtures/creep-minimap.json").read_text()),
)
def test_real_square_and_rectangular_minimaps_match_raw_zerg_creep(fixture):
    im = common.ImageData(
        bits_per_pixel=1,
        size=common.Size2DI(x=fixture["minimap_size"], y=fixture["minimap_size"]),
        data=base64.b64decode(fixture["minimap_b64"]),
    )
    expected = common.ImageData(
        bits_per_pixel=1,
        size=common.Size2DI(x=fixture["width"], y=fixture["height"]),
        data=base64.b64decode(fixture["expected_raw_b64"]),
    )
    assert feature_minimap_creep(im, fixture["width"], fixture["height"]) == grid(
        expected
    )
