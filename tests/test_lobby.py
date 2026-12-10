import asyncio
from pathlib import Path

import aiohttp
import pytest
from aiohttp import WSMsgType
from aiohttp.test_utils import TestClient, TestServer

from sc2_remote_viewer.lobby import Lobby, match_id
from sc2_remote_viewer.server import create_app
from sc2_remote_viewer.session import Session


async def until(predicate):
    async with asyncio.timeout(3):
        while not predicate():
            await asyncio.sleep(0.01)


async def message(ws, predicate):
    async with asyncio.timeout(3):
        while True:
            value = await ws.receive_json()
            if predicate(value):
                return value


async def command(ws, id, kind, **values):
    await ws.send_json({"id": id, "type": kind, **values})
    return await message(
        ws, lambda value: value.get("type") == "result" and value["id"] == id
    )


class Arena:
    def __init__(self):
        self.calls = []
        self.gate = asyncio.Event()
        self.gate.set()
        self.closed = False

    async def start(self):
        pass

    async def resolve(self, id):
        self.calls.append(id)
        await self.gate.wait()
        if id == "404":
            raise ValueError("Match was not found on AI Arena")
        return Path(f"{id}.SC2Replay")

    async def close(self):
        self.closed = True


def lobby():
    return Lobby(Arena(), lambda path, id: Session(fps=60), "private-clear-word")


@pytest.mark.parametrize(
    "value", ["0", "01", "-1", "1.2", "../4", "2147483648", 1, None, "3\n"]
)
def test_match_ids_are_bounded_canonical_path_safe(value):
    with pytest.raises(ValueError):
        match_id(value)


def test_queue_capacity_duplicates_and_secret_clear_do_not_touch_active():
    manager = lobby()
    manager.active = "100"
    manager.phase = "loading"
    for id in range(1, 6):
        manager.request(str(id))
    with pytest.raises(ValueError, match="full"):
        manager.request("6")
    for id in ["100", "3"]:
        with pytest.raises(ValueError, match="already"):
            manager.request(id)
    assert manager.request("private-clear-word") == {"status": "cleared", "count": 5}
    assert manager.active == "100" and manager.phase == "loading"
    assert "private-clear-word" not in str(manager.public())
    assert manager.request("6")["status"] == "queued"


async def test_lookup_is_serial_clear_waiting_while_loading_then_advance():
    manager = lobby()
    manager.arena.gate.clear()
    await manager.start()
    try:
        manager.request("1")
        await until(lambda: manager.arena.calls == ["1"])
        for id in range(2, 7):
            manager.request(str(id))
        assert manager.active == "1" and manager.phase == "loading"
        assert manager.request("private-clear-word")["count"] == 5
        manager.request("7")
        assert manager.arena.calls == ["1"]
        manager.arena.gate.set()
        await until(lambda: manager.phase == "playing")
        first = manager.current
        first.state = "ended"
        await until(lambda: manager.active == "7" and manager.phase == "playing")
        assert first.task.done()
        assert manager.history[0] == {"match_id": "1", "status": "finished"}
        assert manager.arena.calls == ["1", "7"]
    finally:
        await manager.close()
    assert manager.arena.closed


async def test_bad_match_and_missing_map_do_not_block_following_match():
    from test_scene import RawAdapter

    class MissingMap(RawAdapter):
        async def __aenter__(self):
            raise RuntimeError("Cannot start replay: MissingMap")

    failed = MissingMap()
    manager = lobby()
    manager.session_factory = lambda path, id: (
        Session(adapter=failed) if id == "2" else Session()
    )
    manager.request("404")
    manager.request("2")
    manager.request("3")
    await manager.start()
    try:
        await until(lambda: manager.active == "3" and manager.phase == "playing")
        assert failed.closed
        assert len(manager.history) == 2
        assert all(entry["status"] == "error" for entry in manager.history)
        assert "map/data" in manager.history[0]["error"]
        assert manager.arena.calls == ["404", "2", "3"]
    finally:
        await manager.close()


async def test_shutdown_while_loading_closes_worker_and_arena():
    manager = lobby()
    manager.arena.gate.clear()
    await manager.start()
    manager.request("1")
    await until(lambda: manager.active == "1")
    await manager.close()
    assert manager.task.done() and manager.arena.closed
    assert manager.current is None


async def test_multiplayer_handoff_permissions_and_independent_capture_selection():
    session = Session(fps=60)
    async with TestClient(TestServer(create_app(session))) as http:
        first = await http.ws_connect("/control")
        hello1 = await first.receive_json()
        second = await http.ws_connect("/control")
        hello2 = await second.receive_json()
        third = await http.ws_connect("/control")
        hello3 = await third.receive_json()
        assert hello1["state"]["is_controller"]
        assert (
            not hello2["state"]["is_controller"]
            and not hello3["state"]["is_controller"]
        )
        assert (await command(first, "pause", "pause", paused=True))[
            "status"
        ] == "applied"
        for id, kind, values in [
            ("speed", "speed", {"speed": 16}),
            ("pause", "pause", {"paused": False}),
            ("step", "step", {}),
        ]:
            assert (await command(second, id, kind, **values))["status"] == "error"
        assert session.playback.speed == 1 and session.playback.paused
        from dataclasses import replace

        from sc2_remote_viewer.scene import Grid

        sample = session.slot.sample
        session.slot.publish(
            replace(
                sample, scene=replace(sample.scene, visibility=Grid(2, 2, bytes(4)))
            )
        )
        scene1, scene2 = (
            await http.ws_connect("/scene"),
            await http.ws_connect("/scene"),
        )
        await scene1.send_json({"token": hello1["token"]})
        await scene2.send_json({"token": hello2["token"]})
        packet1, packet2 = await scene1.receive_json(), await scene2.receive_json()
        assert packet1["frame_id"] == packet2["frame_id"]
        assert packet1["visibility"] is not None and packet2["visibility"] is not None
        assert (await command(second, "select", "select", tag="9007199254740993"))[
            "status"
        ] == "applied"
        selected = await message(
            scene2, lambda v: v["state"]["inspection"]["selected_tag"] is not None
        )
        assert selected["state"]["inspection"]["selected_tag"] == "9007199254740993"
        assert selected["frame_id"] == packet2["frame_id"]
        assert (await command(first, "select", "select", tag="9007199254740995"))[
            "status"
        ] == "applied"
        own = await message(
            scene1, lambda v: v["state"]["inspection"]["selected_tag"] is not None
        )
        assert own["state"]["inspection"]["selected_tag"] == "9007199254740995"
        await first.close()
        promoted = await message(
            second, lambda v: v.get("type") == "state" and v["is_controller"]
        )
        assert promoted["paused"]
        assert (await command(second, "new-speed", "speed", speed=2))[
            "status"
        ] == "applied"
        await second.close()
        await message(third, lambda v: v.get("type") == "state" and v["is_controller"])
        await third.close()
        await scene1.close()
        await scene2.close()
        # Empty role can be filled by the next joiner without resetting playback.
        await asyncio.sleep(0.03)
        fresh = await http.ws_connect("/control")
        assert (await fresh.receive_json())["state"]["is_controller"]
        assert session.playback.speed == 2
        await fresh.close()


async def test_public_lobby_routes_completion_clear_and_no_stale_match_join():
    manager = lobby()
    async with TestClient(TestServer(create_app(lobby=manager))) as http:
        assert "Replay Lobby" in await (await http.get("/")).text()
        assert (await http.get("/lobby.js")).status == 200
        assert (await (await http.get("/lobby/status")).json())["phase"] == "idle"
        with pytest.raises(aiohttp.WSServerHandshakeError):
            await http.ws_connect("/control")
        assert (await http.post("/lobby/queue", json={"match_id": "1"})).status == 200
        await until(lambda: manager.phase == "playing")
        for id in ["2", "3"]:
            assert (
                await http.post("/lobby/queue", json={"match_id": id})
            ).status == 200
        response = await http.post(
            "/lobby/queue", json={"match_id": "private-clear-word"}
        )
        assert (await response.json())["count"] == 2
        assert manager.active == "1" and manager.phase == "playing"
        assert (
            "private-clear-word" not in await (await http.get("/lobby/status")).text()
        )
        with pytest.raises(aiohttp.WSServerHandshakeError):
            await http.ws_connect("/control?match=3")
        ws = await http.ws_connect("/control?match=1")
        await ws.receive_json()
        manager.current.state = "ended"
        async with asyncio.timeout(3):
            while (await ws.receive()).type != WSMsgType.CLOSE:
                pass
        assert ws.close_code == 4001
        await ws.close()
        await until(lambda: manager.phase == "idle")
        assert (await (await http.get("/lobby/status")).json())["history"][0][
            "status"
        ] == "finished"


async def test_public_origin_json_requirement_and_viewer_bound():
    manager = lobby()
    async with TestClient(
        TestServer(
            create_app(
                lobby=manager, public_origin="https://watch.example", max_viewers=1
            )
        )
    ) as http:
        assert (
            await http.post(
                "/lobby/queue",
                json={"match_id": "1"},
                headers={"Origin": "https://evil.example"},
            )
        ).status == 403
        assert (await http.post("/lobby/queue", data={"match_id": "1"})).status == 415
        assert (
            await http.post(
                "/lobby/queue",
                json={"match_id": "1"},
                headers={"Origin": "https://watch.example"},
            )
        ).status == 200
        await until(lambda: manager.phase == "playing")
        ws = await http.ws_connect(
            "/control", headers={"Origin": "https://watch.example"}
        )
        await ws.receive_json()
        with pytest.raises(aiohttp.WSServerHandshakeError) as exc:
            await http.ws_connect("/control")
        assert exc.value.status == 503
        await ws.close()


async def test_next_match_has_fresh_roles_selection_and_session_identity():
    manager = lobby()
    manager.request("1")
    manager.request("2")
    async with TestClient(TestServer(create_app(lobby=manager))) as http:
        await until(lambda: manager.phase == "playing")
        first = await http.ws_connect("/control?match=1")
        hello = await first.receive_json()
        other = await http.ws_connect("/control?match=1")
        await other.receive_json()
        assert (await command(first, "pick", "select", tag="9007199254740993"))[
            "status"
        ] == "applied"
        previous = manager.current
        previous.state = "ended"
        await until(lambda: manager.active == "2" and manager.phase == "playing")
        fresh = await http.ws_connect("/control?match=2")
        now = await fresh.receive_json()
        assert now["state"]["is_controller"]
        assert now["state"]["session_id"] != hello["state"]["session_id"]
        assert now["state"]["inspection"]["selected_tag"] is None
        assert previous.task.done()
        for socket in [first, other]:
            async with asyncio.timeout(3):
                while True:
                    closed = await socket.receive()
                    if closed.type == WSMsgType.CLOSE:
                        break
            assert closed.data == 4001
            await socket.close()
        await fresh.close()


async def test_cleanup_failure_halts_queue_without_launching_second_engine():
    class Unreaped(Session):
        attempts = 0

        async def close(self):
            self.attempts += 1
            if self.attempts == 1:
                raise RuntimeError("owned process could not be reaped")
            await super().close()

    manager = lobby()
    first = Unreaped()
    manager.session_factory = lambda path, id: first
    manager.request("1")
    manager.request("2")
    await manager.start()
    try:
        await until(lambda: manager.phase == "playing")
        first.state = "ended"
        await until(lambda: manager.phase == "error")
        assert manager.arena.calls == ["1"]
        assert manager.current is first
        assert manager.history[0]["status"] == "error"
        with pytest.raises(ValueError, match="operator"):
            manager.request("3")
        assert manager.request("private-clear-word")["count"] == 1
    finally:
        await manager.close()
    assert first.task.done() and manager.arena.closed


async def test_public_submission_rate_bound_and_secret_not_served():
    manager = lobby()
    manager.arena.gate.clear()
    async with TestClient(TestServer(create_app(lobby=manager))) as http:
        for _ in range(10):
            assert (
                await http.post("/lobby/queue", json={"match_id": "0"})
            ).status == 400
        assert (await http.post("/lobby/queue", json={"match_id": "1"})).status == 429
        # Queue spam must not consume the admin word\'s ability to clear waiting entries.
        cleared = await http.post(
            "/lobby/queue", json={"match_id": "private-clear-word"}
        )
        assert cleared.status == 200 and (await cleared.json())["status"] == "cleared"
        for path in ["/.env", "/data/1.SC2Replay", "/../.env"]:
            assert (await http.get(path)).status == 404
        response = await http.get("/")
        assert "frame-ancestors 'none'" in response.headers["Content-Security-Policy"]
        assert "private-clear-word" not in await response.text()


@pytest.mark.parametrize("queued,paused", [(False, False), (True, True)])
async def test_controller_can_end_for_all_viewers_and_advance_queue(queued, paused):
    from test_session import FakeSC2

    manager = lobby()
    engines = []
    sessions = []

    def factory(path, id):
        assert not engines or engines[-1].closed
        engine = FakeSC2()
        engines.append(engine)
        session = Session(fps=60, adapter=engine)
        sessions.append(session)
        return session

    manager.session_factory = factory
    manager.request("1")
    if queued:
        manager.request("2")
    async with TestClient(TestServer(create_app(lobby=manager))) as http:
        await until(lambda: manager.phase == "playing")
        controller = await http.ws_connect("/control?match=1")
        await controller.receive_json()
        spectator = await http.ws_connect("/control?match=1")
        await spectator.receive_json()
        denied = await command(spectator, "end-denied", "end")
        assert denied["status"] == "error" and not engines[0].closed
        if paused:
            await command(controller, "pause", "pause", paused=True)
        result = await command(controller, "end-match", "end")
        assert result["status"] == "applied"
        await message(controller, lambda v: v.get("type") == "match_end")
        await message(spectator, lambda v: v.get("type") == "match_end")
        await controller.close()
        await spectator.close()
        await until(lambda: len(manager.history) == 1)
        assert manager.history[0] == {"match_id": "1", "status": "stopped"}
        assert sessions[0].task.done() and engines[0].closed
        assert engines[0].owners == {sessions[0].task}
        if queued:
            await until(lambda: manager.active == "2" and manager.phase == "playing")
            next_viewer = await http.ws_connect("/control?match=2")
            assert (await next_viewer.receive_json())["state"]["is_controller"]
            await next_viewer.close()
        else:
            assert manager.current is None and manager.phase == "idle"


async def test_end_cleanup_failure_does_not_start_a_second_engine():
    from test_session import FakeSC2

    class CleanupFailure(FakeSC2):
        async def close(self):
            self.owned()
            raise RuntimeError("cannot reap owned engine")

    manager = lobby()
    manager.session_factory = lambda path, id: Session(adapter=CleanupFailure())
    manager.request("1")
    manager.request("2")
    async with TestClient(TestServer(create_app(lobby=manager))) as http:
        await until(lambda: manager.phase == "playing")
        controller = await http.ws_connect("/control")
        await controller.receive_json()
        assert (await command(controller, "end", "end"))["status"] == "applied"
        await message(controller, lambda v: v.get("type") == "match_end")
        await controller.close()
        await until(lambda: manager.phase == "error")
        assert manager.current.cleanup_failed
        assert manager.arena.calls == ["1"]


async def test_lobby_sharing_urls_use_public_origin_and_canonical_paths():
    async with TestClient(
        TestServer(create_app(lobby=lobby(), public_origin="https://replay.example"))
    ) as http:
        for path, canonical in [
            ("/", "/"),
            ("/watch", "/watch"),
            ("/index.html", "/watch"),
        ]:
            response = await http.get(path)
            page = await response.text()
            assert response.status == 200
            assert (
                f'property="og:url" content="https://replay.example{canonical}"' in page
            )
            assert f'rel="canonical" href="https://replay.example{canonical}"' in page


async def test_each_viewer_has_at_most_one_authenticated_scene():
    async with TestClient(TestServer(create_app(Session()))) as http:
        control = await http.ws_connect("/control")
        hello = await control.receive_json()
        scene = await http.ws_connect("/scene")
        await scene.send_json({"token": hello["token"]})
        await scene.receive_json()
        duplicate = await http.ws_connect("/scene")
        await duplicate.send_json({"token": hello["token"]})
        assert (await duplicate.receive()).type == WSMsgType.CLOSE
        await duplicate.close()
        await control.close()
        await scene.close()
