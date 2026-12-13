import gzip
import json

import pytest
from aiohttp.test_utils import TestClient, TestServer

from sc2_remote_viewer.clips import ClipHistory, ClipStore, validate_camera
from sc2_remote_viewer.demo import DEMO_REPLAY, demo_sample
from sc2_remote_viewer.server import create_app
from sc2_remote_viewer.session import Session


def history_session():
    target = Session()
    for frame_id, loop in enumerate(range(0, 1121, 22), 1):
        sample = demo_sample(loop)
        target.clip_history.publish(sample, frame_id, DEMO_REPLAY)
        target.slot.publish(sample)
    return target


def test_history_window_and_presented_endpoint():
    target = history_session()
    end_id = target.slot.count - 2
    package = target.clip_history.package(target, end_id, 10, None)
    assert package["version"] == 1
    assert package["frames"][-1]["frame_id"] == end_id
    assert 9 <= package["duration"] <= 10
    first = package["frames"][0]
    assert first["creep_available"] is False
    assert first["details"][0]["tag"] == "9007199254740993"
    for frame in package["frames"]:
        assert frame["state"]["panels"]["frame_id"] == frame["frame_id"]
        assert frame["state"]["inspection"]["game_loop"] == frame["game_loop"]
    with pytest.raises(ValueError, match="no longer available"):
        target.clip_history.package(target, 1, 10, None)


def test_short_history_and_unavailable_details():
    from dataclasses import replace

    target = Session()
    sample = replace(demo_sample(0), units=None)
    target.clip_history.publish(sample, 1, None)
    package = target.clip_history.package(target, 1, 30, None)
    assert package["duration"] == 0
    assert package["frames"][0]["state"]["inspection"]["status"] == "unavailable"
    assert package["frames"][0]["details"] == []
    assert package["frames"][0]["state"]["panels"] is None


def test_clip_first_grid_is_self_contained_and_unavailability_is_explicit():
    from dataclasses import replace

    from sc2_remote_viewer.scene import Grid

    target = Session()
    grid = Grid(2, 2, b"\x00\x01\x01\x00")
    for fid, loop in enumerate((0, 246, 448, 470), 1):
        sample = demo_sample(loop)
        sample = replace(
            sample, scene=replace(sample.scene, creep=grid if fid < 4 else None)
        )
        target.clip_history.publish(sample, fid, None)
    package = target.clip_history.package(target, 4, 10, None)
    first, second, final = package["frames"]
    assert first["frame_id"] == 2
    assert first["creep"] == grid.public()
    assert second["creep"] is None and second["creep_available"]
    assert final["creep"] is None and not final["creep_available"]


def test_history_is_bounded_even_without_game_time_progress():
    history = ClipHistory()
    sample = demo_sample(0)
    for i in range(2500):
        history.publish(sample, i, None)
    assert len(history.frames) == 2400


def test_store_retains_newest_fifty_and_survives_restart(tmp_path):
    import os

    store = ClipStore(tmp_path)
    package = history_session().clip_history.package(history_session(), 50, 10, None)
    ids = []
    for i in range(52):
        clip = store.save(package)
        ids.append(clip["id"])
        os.utime(store.path(clip["id"]), (1000 + i, 1000 + i))
    assert len(list(tmp_path.glob("*.json.gz"))) == 50
    assert not store.path(ids[0]).exists()
    assert not store.path(ids[1]).exists()
    assert len(list(tmp_path.glob("*.metadata.json"))) == 50
    assert not store.metadata_path(ids[0]).exists()
    assert not store.metadata_path(ids[1]).exists()
    restarted = ClipStore(tmp_path)
    with gzip.open(restarted.path(ids[-1]), "rt") as stream:
        assert json.load(stream) == json.loads(json.dumps(package))
    assert not list(tmp_path.glob("*.tmp"))
    with pytest.raises(FileNotFoundError):
        store.path("../secrets")


@pytest.mark.parametrize(
    "camera",
    [
        {},
        {"position": [0, 1, float("nan")], "target": [0, 0, 0], "zoom": 1},
        {"position": [0, 1, 2], "target": [0, 0, 0], "zoom": True},
    ],
)
def test_invalid_camera(camera):
    with pytest.raises(ValueError):
        validate_camera(camera)


async def test_clip_http_permissions_persistence_and_independent_reading(tmp_path):
    target = Session()
    async with TestClient(TestServer(create_app(target, clip_dir=tmp_path))) as http:
        primary = await http.ws_connect("/control")
        hello = await primary.receive_json()
        spectator = await http.ws_connect("/control")
        other = await spectator.receive_json()
        body = {
            "token": other["token"],
            "seconds": 30,
            "frame_id": target.slot.count,
            "camera": None,
        }
        assert (await http.post("/clips", json=body)).status == 403
        body["token"] = hello["token"]
        body["seconds"] = True
        assert (await http.post("/clips", json=body)).status == 400
        body["seconds"] = 30
        assert (
            await http.post(
                "/clips", json=body, headers={"Origin": "https://evil.example"}
            )
        ).status == 403
        response = await http.post("/clips", json=body)
        assert response.status == 201
        clip = await response.json()
        assert (await http.get(clip["url"])).status == 200
        data = await (await http.get(clip["url"] + "/data")).json()
        assert data["frames"][-1]["frame_id"] == body["frame_id"]
        assert (await http.get("/clips")).status == 404
        assert (await http.get("/clips/" + "x" * 24)).status == 404
        await primary.close()
        await spectator.close()
    # A fresh application serves clips without any viewer/control connection.
    async with TestClient(TestServer(create_app(Session(), clip_dir=tmp_path))) as http:
        page = await http.get(clip["url"])
        assert page.status == 200
        assert page.headers["X-Robots-Tag"] == "noindex, nofollow"
        assert (await http.head(clip["url"] + "/data")).status == 200
        assert (await http.get(clip["url"] + "/data")).status == 200
        ClipStore(tmp_path).path(clip["id"]).unlink()
        assert (await http.get(clip["url"])).status == 404


def test_store_pruning_ignores_unrelated_gz_files(tmp_path):
    import os

    store = ClipStore(tmp_path)
    unrelated = tmp_path / "backup.json.gz"
    unrelated.write_bytes(b"keep-me")
    os.utime(unrelated, (100, 100))
    package = history_session().clip_history.package(history_session(), 50, 10, None)
    for i in range(51):
        clip = store.save(package)
        os.utime(store.path(clip["id"]), (1000 + i, 1000 + i))
    assert unrelated.exists() and unrelated.read_bytes() == b"keep-me"


async def test_invalid_clip_camera_does_not_consume_rate_limit(tmp_path):
    target = Session()
    async with TestClient(TestServer(create_app(target, clip_dir=tmp_path))) as http:
        primary = await http.ws_connect("/control")
        hello = await primary.receive_json()
        bad = {
            "token": hello["token"],
            "seconds": 10,
            "frame_id": target.slot.count,
            "camera": {"bad": True},
        }
        for _ in range(5):
            assert (await http.post("/clips", json=bad)).status == 400
        good = {**bad, "camera": None}
        assert (await http.post("/clips", json=good)).status == 201
        await primary.close()
