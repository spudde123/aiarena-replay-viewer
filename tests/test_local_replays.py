import asyncio
import json
import os
import threading

import pytest
from aiohttp.test_utils import TestClient, TestServer
from test_baker import FakeAdapter
from test_lobby import until

from sc2_remote_viewer.local_replays import LocalLobby, LocalReplays
from sc2_remote_viewer.server import create_app
from sc2_remote_viewer.timeline import TimelineStore


def catalog_in(directory):
    (directory / "Alpha.SC2Replay").write_bytes(b"first")
    (directory / "beta.sc2replay").write_bytes(b"second")
    os.utime(directory / "Alpha.SC2Replay", ns=(200, 200))
    os.utime(directory / "beta.sc2replay", ns=(100, 100))
    return LocalReplays(directory)


def test_empty_folder_and_non_directory_input(tmp_path):
    assert LocalReplays(tmp_path).public() == []
    file = tmp_path / "not-a-directory"
    file.write_text("plain file")
    with pytest.raises(ValueError, match="directory"):
        LocalReplays(file)


async def test_catalog_is_sorted_read_only_top_level_and_ids_survive_other_files(
    tmp_path,
):
    outside = tmp_path / "outside.SC2Replay"
    outside.write_bytes(b"private")
    root = tmp_path / "replays"
    root.mkdir()
    (root / "notes.txt").write_text("not a replay")
    (root / "nested.SC2Replay").mkdir()
    (root / "linked.SC2Replay").symlink_to(outside)
    catalog = catalog_in(root)
    listing = catalog.public()
    assert [entry["name"] for entry in listing] == ["Alpha.SC2Replay", "beta.sc2replay"]
    assert str(root) not in str(listing)
    for entry in listing:
        assert await catalog.resolve(entry["id"]) == root / entry["name"]
    (root / "Z-new.SC2Replay").write_bytes(b"new")
    os.utime(root / "Z-new.SC2Replay", ns=(300, 300))
    refreshed = LocalReplays(root)
    assert refreshed.public()[0]["name"] == "Z-new.SC2Replay"
    assert refreshed.public()[1:] == listing
    os.utime(root / "beta.sc2replay", ns=(200, 200))
    assert LocalReplays(root).public()[1:] == listing  # Filename order breaks ties.
    assert (
        catalog.public() == listing
    )  # Startup snapshot, not per-request filesystem I/O.
    assert outside.read_bytes() == b"private"


@pytest.mark.parametrize(
    "value", ["../outside.SC2Replay", "/etc/passwd", "%2e%2e", "1", "unknown", None]
)
async def test_unlisted_ids_and_paths_cannot_be_resolved(tmp_path, value):
    catalog = catalog_in(tmp_path)
    with pytest.raises(ValueError, match="local file list"):
        await catalog.resolve(value)


@pytest.mark.parametrize("replacement", ["missing", "symlink", "directory"])
async def test_catalog_rechecks_files_before_playback(tmp_path, replacement):
    catalog = catalog_in(tmp_path)
    entry = catalog.public()[0]
    path = tmp_path / entry["name"]
    path.unlink()
    if replacement == "symlink":
        path.symlink_to(tmp_path / "beta.sc2replay")
    elif replacement == "directory":
        path.mkdir()
    with pytest.raises(ValueError, match="no longer available"):
        await catalog.resolve(entry["id"])


async def test_local_lobby_bakes_queues_and_serves_concurrent_replays(tmp_path):
    replays_dir = tmp_path / "replays"
    replays_dir.mkdir()
    catalog = catalog_in(replays_dir)
    first, second = [entry["id"] for entry in catalog.public()]
    store = TimelineStore(tmp_path / "timelines")
    adapters = []
    paths = []

    def factory(path, key):
        paths.append(path)
        adapter = FakeAdapter(total_loops=64)
        adapters.append(adapter)
        return adapter

    manager = LocalLobby(catalog, factory, store)
    async with TestClient(TestServer(create_app(lobby=manager))) as http:
        page = await (await http.get("/")).text()
        assert 'id="local-picker"' in page
        assert (await http.get("/Alpha.SC2Replay")).status == 404
        state = await (await http.get("/lobby/status")).json()
        assert state["enabled"] and state["source"] == "local"
        assert state["replays"] == catalog.public()
        assert str(tmp_path) not in str(state)
        assert (
            await http.post("/lobby/queue", json={"match_id": "../bad"})
        ).status == 400
        assert (await http.post("/lobby/queue", json={"match_id": first})).status == 200
        assert (
            await http.post("/lobby/queue", json={"match_id": second})
        ).status == 200
        await until(lambda: len(store.entries) == 2 and manager.phase == "idle")
        assert all(a.closed for a in adapters)
        assert len(manager.history) == 2
        # Cache hit on re-request returns ready immediately
        again = await (await http.post("/lobby/queue", json={"match_id": first})).json()
        assert again["status"] == "ready"
        assert (await http.get(again["url"])).status == 200
    assert paths == [replays_dir / "Alpha.SC2Replay", replays_dir / "beta.sc2replay"]


async def test_removed_file_reports_error_and_next_local_replay_can_bake(tmp_path):
    replays_dir = tmp_path / "replays"
    replays_dir.mkdir()
    catalog = catalog_in(replays_dir)
    first, second = [entry["id"] for entry in catalog.public()]
    (replays_dir / "Alpha.SC2Replay").unlink()
    store = TimelineStore(tmp_path / "timelines")
    manager = LocalLobby(catalog, lambda p, k: FakeAdapter(total_loops=32), store)
    manager.request(first)
    manager.request(second)
    await manager.start()
    try:
        await until(lambda: len(manager.history) == 2 and manager.phase == "idle")
        assert manager.history[1]["status"] == "error"
        assert "no longer available" in manager.history[1]["error"]
        assert manager.history[0]["status"] == "finished"
    finally:
        await manager.close()


async def test_http_refresh_adds_and_removes_files_without_changing_queue(tmp_path):
    replays_dir = tmp_path / "replays"
    replays_dir.mkdir()
    catalog = catalog_in(replays_dir)
    first, second = [entry["id"] for entry in catalog.public()]
    store = TimelineStore(tmp_path / "timelines")
    manager = LocalLobby(
        catalog, lambda p, k: FakeAdapter(total_loops=5000, slow=True), store
    )
    manager.request(first)
    async with TestClient(TestServer(create_app(lobby=manager))) as http:
        await until(lambda: manager.phase == "baking")
        manager.request(second)
        (replays_dir / "Z-new.SC2Replay").write_bytes(b"new")
        (replays_dir / "Alpha.SC2Replay").unlink()
        (replays_dir / "beta.sc2replay").unlink()
        response = await http.post("/lobby/refresh", json={})
        assert response.status == 200
        state = await response.json()
        assert (await http.post("/lobby/refresh", json={})).status == 429
        assert [entry["name"] for entry in state["replays"]] == ["Z-new.SC2Replay"]
        assert state["active"] == first and state["queue"] == [second]
        assert state["replay_names"] == {
            first: "Alpha.SC2Replay",
            second: "beta.sc2replay",
        }
        assert str(tmp_path) not in str(state)


async def test_refresh_is_off_loop_and_rejects_parallel_scans(tmp_path, monkeypatch):
    replays_dir = tmp_path / "replays"
    replays_dir.mkdir()
    catalog = catalog_in(replays_dir)
    original = catalog.scan
    entered, release = threading.Event(), threading.Event()

    def scan():
        entered.set()
        assert release.wait(5)
        return original()

    monkeypatch.setattr(catalog, "scan", scan)
    store = TimelineStore(tmp_path / "timelines")
    manager = LocalLobby(catalog, lambda p, k: FakeAdapter(16), store)
    async with TestClient(TestServer(create_app(lobby=manager))) as http:

        async def refresh():
            return await http.post("/lobby/refresh", json={})

        task = asyncio.create_task(refresh())
        try:
            await until(entered.is_set)
            assert (await http.get("/lobby/status")).status == 200
            assert (await http.post("/lobby/refresh", json={})).status == 409
        finally:
            release.set()
        assert (await task).status == 200


async def test_failed_refresh_retains_catalog_and_hides_filesystem_errors(
    tmp_path, monkeypatch
):
    replays_dir = tmp_path / "replays"
    replays_dir.mkdir()
    catalog = catalog_in(replays_dir)
    before = catalog.public()

    def broken():
        raise OSError(f"private path: {tmp_path}")

    monkeypatch.setattr(catalog, "scan", broken)
    store = TimelineStore(tmp_path / "timelines")
    manager = LocalLobby(catalog, lambda p, k: FakeAdapter(16), store)
    async with TestClient(TestServer(create_app(lobby=manager))) as http:
        response = await http.post("/lobby/refresh", json={})
        assert response.status == 503
        assert str(tmp_path) not in await response.text()
        assert catalog.public() == before


@pytest.mark.parametrize("body", [{"directory": "/etc"}, [], None])
async def test_refresh_rejects_client_paths_and_nonempty_or_nonobject_json(
    tmp_path, body
):
    replays_dir = tmp_path / "replays"
    replays_dir.mkdir()
    store = TimelineStore(tmp_path / "timelines")
    manager = LocalLobby(catalog_in(replays_dir), lambda p, k: FakeAdapter(16), store)
    async with TestClient(TestServer(create_app(lobby=manager))) as http:
        response = await http.post(
            "/lobby/refresh",
            data=json.dumps(body),
            headers={"Content-Type": "application/json"},
        )
        assert response.status == 400


async def test_refresh_requires_origin_and_json_and_is_not_available_in_demo(
    tmp_path,
):
    replays_dir = tmp_path / "replays"
    replays_dir.mkdir()
    store = TimelineStore(tmp_path / "timelines")
    manager = LocalLobby(catalog_in(replays_dir), lambda p, k: FakeAdapter(16), store)
    async with TestClient(
        TestServer(create_app(lobby=manager, public_origin="https://watch.example"))
    ) as http:
        assert (
            await http.post(
                "/lobby/refresh", json={}, headers={"Origin": "https://evil.example"}
            )
        ).status == 403
        assert (await http.post("/lobby/refresh", data="")).status == 415
    async with TestClient(TestServer(create_app())) as http:
        assert (await http.post("/lobby/refresh", json={})).status == 404


async def test_refresh_does_not_follow_a_replaced_root_or_list_symlinks(tmp_path):
    root, outside = tmp_path / "replays", tmp_path / "outside"
    root.mkdir()
    outside.mkdir()
    catalog = catalog_in(root)
    (outside / "private.SC2Replay").write_bytes(b"private")
    (root / "linked.SC2Replay").symlink_to(outside / "private.SC2Replay")
    store = TimelineStore(tmp_path / "timelines")
    manager = LocalLobby(catalog, lambda p, k: FakeAdapter(16), store)
    await manager.refresh_catalog()
    assert [entry["name"] for entry in catalog.public()] == [
        "Alpha.SC2Replay",
        "beta.sc2replay",
    ]
    before = catalog.public()
    root.rename(tmp_path / "original")
    root.symlink_to(outside, target_is_directory=True)
    with pytest.raises(ValueError, match="unavailable"):
        await manager.refresh_catalog()
    assert catalog.public() == before


async def test_local_lobby_disables_arena_embed_route(tmp_path):
    replays_dir = tmp_path / "replays"
    replays_dir.mkdir()
    store = TimelineStore(tmp_path / "timelines")
    manager = LocalLobby(catalog_in(replays_dir), lambda p, k: FakeAdapter(16), store)
    async with TestClient(TestServer(create_app(lobby=manager))) as http:
        assert (await http.get("/embed/123")).status == 404


async def test_local_lobby_rebakes_when_replay_file_is_replaced_in_place(tmp_path):
    replays_dir = tmp_path / "replays"
    replays_dir.mkdir()
    catalog = catalog_in(replays_dir)
    first = catalog.public()[0]["id"]
    store = TimelineStore(tmp_path / "timelines")
    manager = LocalLobby(catalog, lambda p, k: FakeAdapter(total_loops=32), store)
    async with TestClient(TestServer(create_app(lobby=manager))) as http:
        res1 = await (await http.post("/lobby/queue", json={"match_id": first})).json()
        assert res1["status"] == "queued"
        await until(lambda: len(store.entries) == 1 and manager.phase == "idle")
        first_tid = next(iter(store.entries))
        # Cache hit while file is unchanged
        hit = await (await http.post("/lobby/queue", json={"match_id": first})).json()
        assert hit["status"] == "ready" and hit["timeline_id"] == first_tid
        # Replace file content in place -> must re-bake with a new timeline_id
        (replays_dir / "Alpha.SC2Replay").write_bytes(b"replaced-replay-contents")
        res2 = await (await http.post("/lobby/queue", json={"match_id": first})).json()
        assert res2["status"] == "queued"
        await until(lambda: len(store.entries) == 2 and manager.phase == "idle")
        assert first_tid in store.entries
        assert any(tid != first_tid for tid in store.entries)
