import gzip
import json

import pytest
from aiohttp.test_utils import TestClient, TestServer

from sc2_remote_viewer.clips import ClipStore, validate_camera
from sc2_remote_viewer.demo import populate_demo_timeline
from sc2_remote_viewer.server import create_app
from sc2_remote_viewer.timeline import TimelineStore


def demo_store():
    store = TimelineStore(None)
    meta = populate_demo_timeline(store, "demo", duration_seconds=60, step=8)
    return store, meta


def test_store_retains_newest_fifty_and_survives_restart(tmp_path):
    import os

    tstore, meta = demo_store()
    package = tstore.slice_clip("demo", meta["frame_count"] - 1, 10, None)
    store = ClipStore(tmp_path)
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


async def test_clip_http_creation_persistence_and_independent_reading(tmp_path):
    tstore, meta = demo_store()
    async with TestClient(
        TestServer(create_app(store=tstore, default_timeline="demo", clip_dir=tmp_path))
    ) as http:
        body = {
            "timeline_id": "demo",
            "seconds": True,
            "frame_id": meta["frame_count"],
            "camera": None,
        }
        assert (await http.post("/clips", json=body)).status == 400
        body["seconds"] = 10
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
        assert data["version"] == 2
        assert data["chunk"]["frames"][-1]["frame_id"] == body["frame_id"]
        assert (await http.get("/clips")).status == 404
        assert (await http.get("/clips/" + "x" * 24)).status == 404
    # A fresh application serves clips independently of the original timeline.
    async with TestClient(TestServer(create_app(clip_dir=tmp_path))) as http:
        page = await http.get(clip["url"])
        assert page.status == 200
        assert page.headers["X-Robots-Tag"] == "noindex, nofollow"
        assert (await http.head(clip["url"] + "/data")).status == 200
        assert (await http.get(clip["url"] + "/data")).status == 200
        ClipStore(tmp_path).path(clip["id"]).unlink()
        assert (await http.get(clip["url"])).status == 404


def test_store_pruning_ignores_unrelated_gz_files(tmp_path):
    import os

    tstore, meta = demo_store()
    package = tstore.slice_clip("demo", meta["frame_count"], 10, None)
    store = ClipStore(tmp_path)
    unrelated = tmp_path / "backup.json.gz"
    unrelated.write_bytes(b"keep-me")
    os.utime(unrelated, (100, 100))
    for i in range(51):
        clip = store.save(package)
        os.utime(store.path(clip["id"]), (1000 + i, 1000 + i))
    assert unrelated.exists() and unrelated.read_bytes() == b"keep-me"


async def test_invalid_clip_camera_does_not_consume_rate_limit(tmp_path):
    tstore, meta = demo_store()
    async with TestClient(
        TestServer(create_app(store=tstore, default_timeline="demo", clip_dir=tmp_path))
    ) as http:
        bad = {
            "timeline_id": "demo",
            "seconds": 10,
            "frame_id": meta["frame_count"],
            "camera": {"bad": True},
        }
        for _ in range(5):
            assert (await http.post("/clips", json=bad)).status == 400
        good = {**bad, "camera": None}
        assert (await http.post("/clips", json=good)).status == 201
