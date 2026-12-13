import asyncio
from pathlib import Path

import pytest
from aiohttp.test_utils import TestClient, TestServer
from test_baker import FakeAdapter

from sc2_remote_viewer.lobby import Lobby, match_id
from sc2_remote_viewer.server import create_app
from sc2_remote_viewer.timeline import TimelineStore


async def until(condition, timeout=5):
    async with asyncio.timeout(timeout):
        while not condition():
            await asyncio.sleep(0.01)


class FakeArena:
    def __init__(self, tmp_path: Path, *, fail=None):
        self.tmp_path = tmp_path
        self.fail = fail or {}
        self.resolved = []
        self.started = False
        self.closed = False

    async def start(self):
        self.started = True

    async def close(self):
        self.closed = True

    async def resolve(self, mid):
        self.resolved.append(mid)
        if mid in self.fail:
            raise self.fail[mid]
        path = self.tmp_path / f"{mid}.SC2Replay"
        path.write_bytes(b"fake")
        return path


@pytest.mark.parametrize(
    "bad", ["", "0", "01", "-5", "abc", "2147483648", "12345678901", None, 42]
)
def test_match_id_validation(bad):
    with pytest.raises(ValueError):
        match_id(bad)


def test_lobby_queue_capacity_dedup_and_admin_clear(tmp_path):
    store = TimelineStore(tmp_path / "timelines")
    lobby = Lobby(
        FakeArena(tmp_path),
        lambda p, k: FakeAdapter(16),
        store,
        "clear-secret",
        end_match_secret_word="stop-secret",
    )
    for i in range(1, 6):
        assert lobby.request(str(i)) == {"status": "queued", "match_id": str(i)}
    with pytest.raises(ValueError, match="already queued"):
        lobby.request("1")
    with pytest.raises(ValueError, match="full"):
        lobby.request("6")
    assert lobby.request("clear-secret") == {"status": "cleared", "count": 5}
    assert lobby.public()["queue"] == []
    with pytest.raises(ValueError, match="No active replay processing"):
        lobby.request("stop-secret")


async def test_lobby_bakes_sequentially_caches_and_serves_concurrent_library(tmp_path):
    store = TimelineStore(tmp_path / "timelines")
    arena = FakeArena(tmp_path)
    created = []

    def factory(path, key):
        adapter = FakeAdapter(total_loops=400)
        created.append((key, adapter))
        return adapter

    lobby = Lobby(
        arena,
        factory,
        store,
        "clear-secret",
        end_match_secret_word="stop-secret",
        step=8,
    )
    async with TestClient(TestServer(create_app(lobby=lobby))) as http:
        res1 = await http.post("/lobby/queue", json={"match_id": "101"})
        assert res1.status == 200 and (await res1.json())["status"] == "queued"
        res2 = await http.post("/lobby/queue", json={"match_id": "102"})
        assert res2.status == 200 and (await res2.json())["status"] == "queued"

        await until(lambda: len(store.entries) == 2 and lobby.phase == "idle")
        assert all(adapter.closed for _, adapter in created)

        # Requesting an already-baked match returns immediately without re-queueing SC2
        hit = await http.post("/lobby/queue", json={"match_id": "101"})
        assert hit.status == 200
        hit_body = await hit.json()
        assert hit_body["status"] == "ready"
        assert hit_body["url"] == "/watch/a101_s8_p0"
        assert len(created) == 2

        status = await (await http.get("/lobby/status")).json()
        assert status["enabled"] is True
        assert len(status["timelines"]) == 2
        # Both matches are watchable concurrently
        for tid in ("a101_s8_p0", "a102_s8_p0"):
            assert (await http.get(f"/watch/{tid}")).status == 200
            manifest = await (await http.get(f"/timelines/{tid}/manifest")).json()
            assert manifest["status"] == "ready"
            assert (await http.get(f"/timelines/{tid}/bootstrap")).status == 200
            assert (await http.get(f"/timelines/{tid}/chunks/0")).status == 200


async def test_lobby_admin_cancel_active_bake_and_halt_on_cleanup_failure(tmp_path):
    store = TimelineStore(tmp_path / "timelines")
    arena = FakeArena(tmp_path)
    lobby = Lobby(
        arena,
        lambda p, k: FakeAdapter(total_loops=5000, slow=True),
        store,
        "clear-secret",
        end_match_secret_word="stop-secret",
    )
    await lobby.start()
    try:
        lobby.request("201")
        await until(lambda: lobby.phase == "baking")
        assert lobby.request("stop-secret") == {"status": "ending", "match_id": "201"}
        await until(lambda: lobby.phase == "idle")
        assert lobby.history[0]["status"] == "stopped"
        assert lobby.history[0]["reason"] == "admin"
    finally:
        await lobby.close()

    # Engine cleanup failure must halt the queue in error phase
    bad_store = TimelineStore(tmp_path / "bad_timelines")
    bad_lobby = Lobby(
        FakeArena(tmp_path),
        lambda p, k: FakeAdapter(total_loops=16, fail_close=True),
        bad_store,
        "clear-secret",
    )
    await bad_lobby.start()
    try:
        bad_lobby.request("301")
        await until(lambda: bad_lobby.phase == "error")
        with pytest.raises(ValueError, match="restart"):
            bad_lobby.request("302")
    finally:
        await bad_lobby.close()
