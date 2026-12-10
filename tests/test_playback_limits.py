"""Policy expiry uses the real owner loop, with aged monotonic timestamps."""

import asyncio
import time
from contextlib import AsyncExitStack

import pytest
from aiohttp.test_utils import TestClient, TestServer
from test_lobby import Arena, command, message, until
from test_session import FakeSC2, send

from sc2_remote_viewer.controls import Command
from sc2_remote_viewer.lobby import Lobby
from sc2_remote_viewer.server import create_app
from sc2_remote_viewer.session import Session


@pytest.mark.parametrize("limit", [0, -1, float("inf"), float("nan"), "120", None])
@pytest.mark.parametrize("name", ["pause_timeout", "max_duration"])
def test_invalid_playback_limits(name, limit):
    with pytest.raises(ValueError, match="positive finite"):
        Session(**{name: limit})


async def test_pause_expiry_resumes_at_one_x_without_reset_by_repeated_pause_speed_or_step():
    fake = FakeSC2()
    session = Session(fps=60, adapter=fake)
    assert session.pause_timeout == 120 and session.max_duration == 3600
    assert session.started_at is None
    try:
        await session.start()
        await send(session, "pause", paused=True)
        began = session.paused_at
        await send(session, "pause", paused=True)
        await send(session, "speed", speed=0.25)
        await send(session, "step")
        assert session.paused_at == began
        session.paused_at = time.monotonic() - 121
        await until(lambda: session.state == "running")
        assert not session.playback.paused and session.playback.speed == 1
        assert session.paused_at is None and not session.end_requested
        await send(session, "pause", paused=True)
        assert session.paused_at > began
        await send(session, "pause", paused=False)
        assert session.paused_at is None
    finally:
        await session.close()
    assert fake.closed and fake.owners == {session.task}


async def test_duration_expiry_wins_over_pause_and_pending_commands_without_extra_step():
    fake = FakeSC2()
    session = Session(fps=60, adapter=fake)
    try:
        await session.start()
        await send(session, "pause", paused=True)
        loop = fake.loop
        # Both policies expired, and a step is waiting: ending must win.
        session.started_at = time.monotonic() - 3601
        session.paused_at = time.monotonic() - 121
        pending = session.submit(Command("step", "step", {}))
        assert (await pending)["status"] == "error"
        await until(lambda: session.task.done())
        assert fake.loop == loop and fake.closed
        assert (
            session.end_requested
            and session.snapshot()["end_reason"] == "duration_limit"
        )
        assert fake.owners == {session.task}
    finally:
        await session.close()


async def test_duration_limit_is_rechecked_between_pending_step_commands():
    class ExpiringStep(FakeSC2):
        expire = False

        async def step(self, count):
            await super().step(count)
            if self.expire:
                session.started_at = time.monotonic() - 3601

    fake = ExpiringStep()
    session = Session(fps=60, adapter=fake)
    try:
        await session.start()
        await send(session, "pause", paused=True)
        loop = fake.loop
        fake.expire = True
        first = session.submit(Command("first", "step", {}))
        second = session.submit(Command("second", "step", {}))
        assert (await first)["status"] == "applied"
        assert (await second)["status"] == "error"
        await until(lambda: session.task.done())
        assert fake.loop == loop + 1 and fake.closed
        assert session.end_reason == "duration_limit"
        assert fake.owners == {session.task}
    finally:
        await session.close()


async def test_slow_playback_duration_limit_advances_queue_and_returns_viewers_to_lobby():
    sessions = []

    def factory(path, id):
        session = Session(fps=60)
        sessions.append(session)
        return session

    manager = Lobby(Arena(), factory, "clear-word")
    async with TestClient(TestServer(create_app(lobby=manager))) as http:
        manager.request("1")
        manager.request("2")
        await until(lambda: manager.phase == "playing")
        control = await http.ws_connect("/control")
        hello = await control.receive_json()
        assert hello["state"]["is_controller"]
        await command(control, "slow", "speed", speed=0.25)
        sessions[0].started_at = time.monotonic() - 3601
        await message(control, lambda v: v.get("type") == "match_end")
        await until(lambda: manager.active == "2" and manager.phase == "playing")
        assert sessions[0].task.done()
        assert manager.history[0] == {
            "match_id": "1",
            "status": "stopped",
            "reason": "duration_limit",
        }
        assert sessions[1].end_reason is None and sessions[1].playback.speed == 1
        # New match explicitly joined, with fresh role assignment.
        fresh = await http.ws_connect("/control")
        assert (await fresh.receive_json())["state"]["is_controller"]
        await fresh.close()
        await control.close()


async def test_pause_limit_works_after_last_viewer_disconnects():
    session = Session(fps=60)
    async with TestClient(TestServer(create_app(session))) as http:
        control = await http.ws_connect("/control")
        await control.receive_json()
        await command(control, "pause", "pause", paused=True)
        await control.close()
        session.paused_at = time.monotonic() - 121
        await until(lambda: session.state == "running")
        assert not session.playback.paused and session.playback.speed == 1


async def test_admin_end_is_idempotent_bypasses_admission_and_waits_for_owned_cleanup():
    release = asyncio.Event()
    sessions = []
    adapters = []

    class SlowClose(FakeSC2):
        async def close(self):
            self.owned()
            if self is adapters[0]:
                async with asyncio.timeout(3):
                    await release.wait()
            self.closed = True

    def factory(path, id):
        adapter = SlowClose()
        adapters.append(adapter)
        session = Session(fps=60, adapter=adapter)
        sessions.append(session)
        return session

    manager = Lobby(
        Arena(), factory, "clear-word", end_match_secret_word="private-end-word"
    )
    try:
        async with (
            TestClient(TestServer(create_app(lobby=manager))) as http,
            AsyncExitStack() as cleanup,
        ):
            cleanup.callback(release.set)
            manager.request("1")
            manager.request("2")
            await until(lambda: manager.phase == "playing")
            await send(sessions[0], "pause", paused=True)
            # Drain public admission using invalid requests.
            for _ in range(15):
                await http.post("/lobby/queue", json={"match_id": "invalid"})
            assert (
                await http.post("/lobby/queue", json={"match_id": "3"})
            ).status == 429
            result = await http.post(
                "/lobby/queue", json={"match_id": "private-end-word"}
            )
            assert result.status == 200
            assert await result.json() == {"status": "ending", "match_id": "1"}
            await until(lambda: sessions[0].end_requested)
            assert list(manager.queue) == ["2"] and len(adapters) == 1
            assert not adapters[0].closed
            public = await (await http.get("/lobby/status")).text()
            html = await (await http.get("/")).text()
            assert "private-end-word" not in public + html
            assert "clear-word" not in public + html
            release.set()
            await until(lambda: manager.active == "2" and manager.phase == "playing")
            assert sessions[0].task.done() and adapters[0].closed
            assert adapters[0].owners == {sessions[0].task}
            assert not sessions[1].end_requested
            assert manager.history[0] == {
                "match_id": "1",
                "status": "stopped",
                "reason": "admin",
            }
    finally:
        release.set()


async def test_duplicate_admin_requests_only_queue_one_end_command():
    manager = Lobby(
        Arena(),
        lambda path, id: Session(fps=60),
        "clear-word",
        end_match_secret_word="end-word",
    )
    await manager.start()
    try:
        manager.request("1")
        await until(lambda: manager.phase == "playing")
        for _ in range(5):
            assert manager.request("end-word") == {"status": "ending", "match_id": "1"}
        assert len(manager.current.mailbox.items) == 1
        await until(lambda: manager.phase == "idle")
        assert manager.history[0]["reason"] == "admin"
    finally:
        await manager.close()


def test_end_secret_is_optional_and_never_stops_loading_or_clears_queue():
    manager = Lobby(Arena(), lambda path, id: Session(), "clear-word")
    assert not manager.is_end_request("")
    manager.end_match_secret_word = "end-word"
    manager.phase = "loading"
    manager.active = "1"
    manager.request("2")
    with pytest.raises(ValueError, match="No playing match"):
        manager.request("end-word")
    assert list(manager.queue) == ["2"] and manager.active == "1"
