import asyncio
import json
import os
import threading

import aiohttp
import pytest
from aiohttp.test_utils import TestClient, TestServer
from test_lobby import command, until

from sc2_remote_viewer.local_replays import LocalLobby, LocalReplays
from sc2_remote_viewer.server import create_app
from sc2_remote_viewer.session import Session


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


async def test_local_lobby_routes_queue_join_end_and_return_to_picker(tmp_path):
    catalog = catalog_in(tmp_path)
    first, second = [entry["id"] for entry in catalog.public()]
    sessions = []
    paths = []

    def factory(path, key):
        assert not sessions or sessions[-1].task.done()
        paths.append(path)
        session = Session(fps=60)
        sessions.append(session)
        return session

    manager = LocalLobby(catalog, factory)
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
        await until(lambda: manager.phase == "playing")
        assert (await http.post("/lobby/queue", json={"match_id": first})).status == 400
        assert (
            await http.post("/lobby/queue", json={"match_id": second})
        ).status == 200
        with pytest.raises(aiohttp.WSServerHandshakeError):
            await http.ws_connect(f"/control?match={second}")
        viewer = await http.ws_connect(f"/control?match={first}")
        assert (await viewer.receive_json())["state"]["is_controller"]
        assert (await command(viewer, "end-first", "end"))["status"] == "applied"
        await until(lambda: manager.active == second and manager.phase == "playing")
        assert sessions[0].task.done()
        await viewer.close()
        next_viewer = await http.ws_connect(f"/control?match={second}")
        assert (await next_viewer.receive_json())["state"]["is_controller"]
        assert (await command(next_viewer, "end-second", "end"))["status"] == "applied"
        await until(lambda: manager.phase == "idle")
        assert manager.current is None
        assert manager.public()["replays"] == catalog.public()
        assert len(manager.history) == 2
        await next_viewer.close()
    assert paths == [tmp_path / "Alpha.SC2Replay", tmp_path / "beta.sc2replay"]
    assert all(session.task.done() for session in sessions)
    assert (tmp_path / "Alpha.SC2Replay").read_bytes() == b"first"
    assert (await catalog.resolve(first)).is_file()


async def test_removed_file_reports_error_and_next_local_replay_can_start(tmp_path):
    catalog = catalog_in(tmp_path)
    first, second = [entry["id"] for entry in catalog.public()]
    (tmp_path / "Alpha.SC2Replay").unlink()
    manager = LocalLobby(catalog, lambda path, key: Session())
    manager.request(first)
    manager.request(second)
    await manager.start()
    try:
        await until(lambda: manager.active == second and manager.phase == "playing")
        assert manager.history[0]["status"] == "error"
        assert "no longer available" in manager.history[0]["error"]
    finally:
        await manager.close()


async def test_http_refresh_adds_and_removes_files_without_changing_active_or_queue(
    tmp_path,
):
    catalog = catalog_in(tmp_path)
    first, second = [entry["id"] for entry in catalog.public()]
    sessions = []

    def factory(path, key):
        session = Session()
        sessions.append(session)
        return session

    manager = LocalLobby(catalog, factory)
    manager.request(first)
    async with TestClient(TestServer(create_app(lobby=manager))) as http:
        await until(lambda: manager.phase == "playing")
        current = manager.current
        manager.request(second)
        (tmp_path / "Z-new.SC2Replay").write_bytes(b"new")
        (tmp_path / "Alpha.SC2Replay").unlink()
        (tmp_path / "beta.sc2replay").unlink()
        response = await http.post("/lobby/refresh", json={})
        assert response.status == 200
        state = await response.json()
        assert (await http.post("/lobby/refresh", json={})).status == 429
        assert [entry["name"] for entry in state["replays"]] == ["Z-new.SC2Replay"]
        assert state["active"] == first and state["queue"] == [second]
        assert state["joinable"] and manager.current is current and len(sessions) == 1
        assert state["replay_names"] == {
            first: "Alpha.SC2Replay",
            second: "beta.sc2replay",
        }
        assert str(tmp_path) not in str(state)
        added = state["replays"][0]["id"]
        assert (await http.post("/lobby/queue", json={"match_id": added})).status == 200
        current.state = "ended"
        await until(lambda: manager.active == added and manager.phase == "playing")
        assert current.task.done() and len(sessions) == 2
        assert (
            manager.history[0]["status"] == "error"
        )  # Removed waiting file fails normally.
        assert manager.public()["replay_names"][second] == "beta.sc2replay"


async def test_refresh_is_off_loop_and_rejects_parallel_scans(tmp_path, monkeypatch):
    catalog = catalog_in(tmp_path)
    original = catalog.scan
    entered, release = threading.Event(), threading.Event()

    def scan():
        entered.set()
        assert release.wait(5)
        return original()

    monkeypatch.setattr(catalog, "scan", scan)
    manager = LocalLobby(catalog, lambda path, key: Session())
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
    catalog = catalog_in(tmp_path)
    before = catalog.public()

    def broken():
        raise OSError(f"private path: {tmp_path}")

    monkeypatch.setattr(catalog, "scan", broken)
    manager = LocalLobby(catalog, lambda path, key: Session())
    async with TestClient(TestServer(create_app(lobby=manager))) as http:
        response = await http.post("/lobby/refresh", json={})
        assert response.status == 503
        assert str(tmp_path) not in await response.text()
        assert catalog.public() == before


@pytest.mark.parametrize("body", [{"directory": "/etc"}, [], None])
async def test_refresh_rejects_client_paths_and_nonempty_or_nonobject_json(
    tmp_path, body
):
    manager = LocalLobby(catalog_in(tmp_path), lambda path, key: Session())
    async with TestClient(TestServer(create_app(lobby=manager))) as http:
        response = await http.post(
            "/lobby/refresh",
            data=json.dumps(body),
            headers={"Content-Type": "application/json"},
        )
        assert response.status == 400


async def test_refresh_requires_origin_and_json_and_is_not_available_in_single_file_mode(
    tmp_path,
):
    manager = LocalLobby(catalog_in(tmp_path), lambda path, key: Session())
    async with TestClient(
        TestServer(create_app(lobby=manager, public_origin="https://watch.example"))
    ) as http:
        assert (
            await http.post(
                "/lobby/refresh", json={}, headers={"Origin": "https://evil.example"}
            )
        ).status == 403
        assert (await http.post("/lobby/refresh", data="")).status == 415
    async with TestClient(TestServer(create_app(Session()))) as http:
        assert (await http.post("/lobby/refresh", json={})).status == 404


async def test_refresh_does_not_follow_a_replaced_root_or_list_symlinks(tmp_path):
    root, outside = tmp_path / "replays", tmp_path / "outside"
    root.mkdir()
    outside.mkdir()
    catalog = catalog_in(root)
    (outside / "private.SC2Replay").write_bytes(b"private")
    (root / "linked.SC2Replay").symlink_to(outside / "private.SC2Replay")
    manager = LocalLobby(catalog, lambda path, key: Session())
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
