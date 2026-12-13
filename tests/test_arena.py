import asyncio
import base64
from pathlib import Path

import pytest
from aiohttp import web
from aiohttp.test_utils import TestServer

from sc2_remote_viewer import arena
from sc2_remote_viewer.arena import ArenaClient, replay_url


@pytest.mark.parametrize(
    "url",
    [
        "http://aiarena.net/replay",
        "https://localhost/replay",
        "https://127.0.0.1/replay",
        "file:///etc/passwd",
        "https://aiarena.net.evil.example/replay",
        "https://aiarena.net:444/replay",
        "https://name:pass@aiarena.net/replay",
        "https://@aiarena.net/replay",
        "https://:pass@aiarena.net/replay",
        "https://aiarena.net:badport/replay",
        "https://.s3.eu-central-1.amazonaws.com/replay",
        "https://169.254.169.254/latest/meta-data",
        "https://s3.eu-central-1.amazonaws.com.evil.example/replay",
    ],
)
def test_download_hosts_and_redirects_cannot_target_private_services(url):
    with pytest.raises(ValueError):
        replay_url(url)


def test_arena_media_host_and_origin_are_allowed():
    for url in [
        "https://aiarena.net/replay/1",
        "https://aiarena-mediaproductionbucket-rrwubgechzmq.s3.eu-central-1.amazonaws.com/1",
    ]:
        assert replay_url(url) == url


def archive(path):
    if not Path(path).read_bytes().startswith(b"valid replay"):
        raise ValueError("Invalid archive")
    return "Base75689", "B" * 32


@pytest.mark.parametrize("size", [9, 10])
def test_cache_at_or_below_threshold_is_not_pruned(tmp_path, size):
    path = tmp_path / "1.SC2Replay"
    path.write_bytes(b"x" * size)
    ArenaClient(tmp_path, "", cache_limit_bytes=10)._prune_cache()
    assert path.exists()


def test_cache_prunes_one_batch_of_ten_by_numeric_id_not_mtime(tmp_path):
    ids = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 100, 101, 102, 103, 104]
    import os

    for index, id in enumerate(ids):
        path = tmp_path / f"{id}.SC2Replay"
        path.write_bytes(b"x")
        os.utime(path, (1000 - index, 1000 - index))
    ArenaClient(tmp_path, "", cache_limit_bytes=1)._prune_cache()
    assert sorted(int(path.stem) for path in tmp_path.glob("*.SC2Replay")) == [
        100,
        101,
        102,
        103,
        104,
    ]
    # Still above the threshold: only one batch, not repeated deletion.


def test_cache_cleanup_only_removes_regular_canonical_replay_files(tmp_path):
    (tmp_path / "1.SC2Replay").write_bytes(b"xx")
    outside = tmp_path.parent / (tmp_path.name + "-outside")
    outside.write_bytes(b"keep")
    (tmp_path / "2.SC2Replay").symlink_to(outside)
    (tmp_path / "3.SC2Replay").mkdir()
    (tmp_path / "01.SC2Replay").write_bytes(b"keep")
    (tmp_path / "notes.SC2Replay").write_bytes(b"keep")
    (tmp_path / ".download-partial").write_bytes(b"keep")
    (tmp_path / "1.log").write_bytes(b"keep")
    nested = tmp_path / "nested"
    nested.mkdir()
    (nested / "4.SC2Replay").write_bytes(b"keep")
    ArenaClient(tmp_path, "", cache_limit_bytes=1)._prune_cache()
    assert not (tmp_path / "1.SC2Replay").exists()
    assert (tmp_path / "2.SC2Replay").is_symlink()
    assert outside.read_bytes() == b"keep"
    assert (tmp_path / "3.SC2Replay").is_dir()
    for name in [
        "01.SC2Replay",
        "notes.SC2Replay",
        ".download-partial",
        "1.log",
        "nested/4.SC2Replay",
    ]:
        assert (tmp_path / name).read_bytes() == b"keep"


@pytest.mark.parametrize("limit", [0, -1, True, 1.5])
def test_cache_threshold_must_be_positive_integer_bytes(tmp_path, limit):
    with pytest.raises(ValueError, match="positive"):
        ArenaClient(tmp_path, "", cache_limit_bytes=limit)


async def test_cache_precedes_api_and_invalid_cache_is_replaced_atomically(
    tmp_path, monkeypatch
):
    monkeypatch.setattr(arena, "replay_version", archive)
    calls = []
    api = web.Application()

    async def graphql(request):
        calls.append("lookup")
        assert all((tmp_path / f"{id}.SC2Replay").exists() for id in range(1, 16))
        assert request.headers["Authorization"] == "Token test-token"
        query = await request.json()
        assert base64.b64decode(query["variables"]["id"]) == b"MatchType:42"
        return web.json_response(
            {
                "data": {
                    "node": {
                        "databaseId": 42,
                        "result": {"replayFile": str(server.make_url("/replay"))},
                    }
                }
            }
        )

    async def replay(request):
        calls.append("download")
        assert all(not (tmp_path / f"{id}.SC2Replay").exists() for id in range(1, 11))
        assert all((tmp_path / f"{id}.SC2Replay").exists() for id in range(11, 16))
        assert "Authorization" not in request.headers
        return web.Response(body=b"valid replay contents")

    api.router.add_post("/graphql", graphql)
    api.router.add_get("/replay", replay)
    async with TestServer(api) as server:
        monkeypatch.setattr(arena, "GRAPHQL", str(server.make_url("/graphql")))
        monkeypatch.setattr(arena, "replay_url", lambda value: value)
        client = ArenaClient(tmp_path, "test-token", cache_limit_bytes=1)
        for id in range(1, 16):
            (tmp_path / f"{id}.SC2Replay").write_bytes(b"old replay")
        await client.start()
        try:
            (tmp_path / "42.SC2Replay").write_bytes(b"broken partial cache")
            path = await client.resolve("42")
            assert path.read_bytes() == b"valid replay contents"
            assert calls == ["lookup", "download"]
            assert await client.resolve("42") == path
            assert calls == ["lookup", "download"]
            assert all((tmp_path / f"{id}.SC2Replay").exists() for id in range(11, 16))
            assert not list(tmp_path.glob(".download-*"))
        finally:
            await client.close()


@pytest.mark.parametrize(
    "payload,error",
    [
        ({"data": {"node": None}}, "not found"),
        ({"data": {"node": {"databaseId": 42, "result": None}}}, "no downloadable"),
        (
            {"errors": [{"message": "do not expose upstream private details"}]},
            "could not resolve",
        ),
        ({"data": {"node": {"databaseId": 43}}}, "not found"),
    ],
)
async def test_match_lookup_failures_are_clear_and_do_not_create_cache(
    tmp_path, monkeypatch, payload, error
):
    app = web.Application()

    async def graphql(request):
        return web.json_response(payload)

    app.router.add_post("/", graphql)
    async with TestServer(app) as server:
        monkeypatch.setattr(arena, "GRAPHQL", str(server.make_url("/")))
        client = ArenaClient(tmp_path, "private-token", cache_limit_bytes=1)
        cached = tmp_path / "1.SC2Replay"
        cached.write_bytes(b"keep cached replay despite failed lookup")
        await client.start()
        try:
            with pytest.raises(ValueError, match=error):
                await client.resolve("42")
            assert cached.read_bytes() == b"keep cached replay despite failed lookup"
            assert list(tmp_path.iterdir()) == [cached]
        finally:
            await client.close()


@pytest.mark.parametrize("mode", ["invalid", "oversize", "redirect", "cancel"])
async def test_failed_downloads_never_leave_final_or_partial_files(
    tmp_path, monkeypatch, mode
):
    monkeypatch.setattr(arena, "replay_version", archive)
    monkeypatch.setattr(arena, "MAX_REPLAY", 32)
    monkeypatch.setattr(arena, "replay_url", lambda value: value)
    gate = asyncio.Event()
    app = web.Application()

    async def graphql(request):
        return web.json_response(
            {
                "data": {
                    "node": {
                        "databaseId": 42,
                        "result": {"replayFile": str(server.make_url("/replay"))},
                    }
                }
            }
        )

    async def replay(request):
        if mode == "redirect":
            raise web.HTTPFound("/replay")
        if mode == "cancel":
            gate.set()
            await asyncio.sleep(0.2)
        return web.Response(body=b"invalid" if mode == "invalid" else b"a" * 40)

    app.router.add_post("/", graphql)
    app.router.add_get("/replay", replay)
    async with TestServer(app) as server:
        monkeypatch.setattr(arena, "GRAPHQL", str(server.make_url("/")))
        client = ArenaClient(tmp_path, "token")
        await client.start()
        try:
            if mode == "cancel":
                task = asyncio.create_task(client.resolve("42"))
                await gate.wait()
                task.cancel()
                with pytest.raises(asyncio.CancelledError):
                    await task
            else:
                with pytest.raises(ValueError):
                    await client.resolve("42")
            assert not list(tmp_path.iterdir())
        finally:
            await client.close()


async def test_cache_path_traversal_and_symlink_rejected(tmp_path):
    client = ArenaClient(tmp_path, "")
    await client.start()
    try:
        for id in ["../1", "01", "1/2"]:
            with pytest.raises(ValueError):
                await client.resolve(id)
        target = tmp_path / "other"
        target.write_bytes(b"do not remove")
        (tmp_path / "1.SC2Replay").symlink_to(target)
        with pytest.raises(ValueError, match="symlink"):
            await client.resolve("1")
        assert target.read_bytes() == b"do not remove"
    finally:
        await client.close()


async def test_redirect_without_location_fails_fast(tmp_path, monkeypatch):
    monkeypatch.setattr(arena, "replay_url", lambda value: value)
    hits = 0
    app = web.Application()

    async def graphql(_):
        return web.json_response(
            {
                "data": {
                    "node": {
                        "databaseId": 42,
                        "result": {"replayFile": str(server.make_url("/replay"))},
                    }
                }
            }
        )

    async def replay(_):
        nonlocal hits
        hits += 1
        return web.Response(status=302)

    app.router.add_post("/", graphql)
    app.router.add_get("/replay", replay)
    async with TestServer(app) as server:
        monkeypatch.setattr(arena, "GRAPHQL", str(server.make_url("/")))
        client = ArenaClient(tmp_path, "token")
        await client.start()
        try:
            with pytest.raises(ValueError, match="missing Location"):
                await client.resolve("42")
            assert hits == 1
        finally:
            await client.close()
