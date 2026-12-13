import pytest
from aiohttp.test_utils import TestClient, TestServer

from sc2_remote_viewer.server import create_app


@pytest.mark.parametrize(
    "method,path,status,logged",
    [
        ("GET", "/lobby/status", 200, False),
        ("GET", "/timelines/demo/manifest", 200, False),
        ("GET", "/lobby/status", 500, True),
        ("GET", "/lobby/status", 403, True),
        ("POST", "/lobby/status", 200, True),
        ("GET", "/status", 200, True),
    ],
)
def test_access_logger_only_suppresses_successful_polling(method, path, status, logged):
    import logging
    from types import SimpleNamespace
    from unittest.mock import patch

    from aiohttp.web_log import AccessLogger

    from sc2_remote_viewer.server import ReplayAccessLogger

    logger = ReplayAccessLogger(
        logging.getLogger("test.access"), AccessLogger.LOG_FORMAT
    )
    with patch.object(AccessLogger, "log") as original:
        logger.log(
            SimpleNamespace(method=method, path=path),
            SimpleNamespace(status=status),
            0.01,
        )
        assert original.called is logged


@pytest.fixture
async def client():
    async with TestClient(TestServer(create_app())) as client:
        yield client


async def test_static_assets_status_and_demo_timeline_endpoints(client):
    for path in ("/", "/app.js", "/panels.js", "/inspector.js", "/favicon.svg"):
        assert (await client.get(path)).status == 200
    manifest_asset = await (await client.get("/stylized-units.json")).json()
    assert manifest_asset["version"] == 1 and len(manifest_asset["models"]) >= 100
    mesh = await client.get("/stylized-units.glb")
    assert mesh.status == 200 and (await mesh.read()).startswith(b"glTF")
    assert (await client.get("/not-a-file")).status == 404

    status = await (await client.get("/status")).json()
    assert status["mode"] == "demo" and status["timeline_id"] == "demo"
    assert status["status"] == "ready"

    lobby_status = await client.get("/lobby/status")
    assert lobby_status.headers["Cache-Control"] == "no-store"
    assert await lobby_status.json() == {"enabled": False, "timeline_id": "demo"}

    manifest = await (await client.get("/timelines/demo/manifest")).json()
    assert manifest["status"] == "ready" and len(manifest["chunks"]) >= 4

    boot_res = await client.get("/timelines/demo/bootstrap")
    assert boot_res.status == 200
    assert "immutable" in boot_res.headers["Cache-Control"]
    bootstrap = await boot_res.json()
    assert bootstrap["terrain"]["session_id"] == "demo"
    assert bootstrap["terrain"]["types"][0][1] == "Marine"

    chunk_res = await client.get("/timelines/demo/chunks/0")
    assert chunk_res.status == 200
    assert "immutable" in chunk_res.headers["Cache-Control"]
    chunk = await chunk_res.json()
    assert chunk["index"] == 0 and len(chunk["frames"]) > 0
    assert len(chunk["frames"][0]["units"][0]) == 12
    assert chunk["frames"][0]["creep"]["encoding"] == "u1-base64"

    assert (await client.get("/timelines/demo/chunks/999")).status == 404
    assert (await client.get("/timelines/missing/manifest")).status == 404
    assert (await client.get("/watch/demo")).status == 200
    assert (await client.get("/watch/missing")).status == 404
