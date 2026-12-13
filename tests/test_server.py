import pytest
from aiohttp.test_utils import TestClient, TestServer

from sc2_remote_viewer.server import create_app
from sc2_remote_viewer.session import Session


@pytest.mark.parametrize(
    "method,path,status,logged",
    [
        ("GET", "/lobby/status", 200, False),
        ("GET", "/lobby/status", 500, True),
        ("GET", "/lobby/status", 403, True),
        ("POST", "/lobby/status", 200, True),
        ("GET", "/status", 200, True),
    ],
)
def test_access_logger_only_suppresses_successful_lobby_polls(
    method, path, status, logged
):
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
    session = Session()
    async with TestClient(TestServer(create_app(session))) as client:
        yield client, session


async def test_static_assets_status_and_terrain(client):
    http, session = client
    for path in ("/", "/app.js", "/panels.js", "/inspector.js", "/favicon.svg"):
        assert (await http.get(path)).status == 200
    manifest = await (await http.get("/stylized-units.json")).json()
    assert manifest["version"] == 1 and len(manifest["models"]) >= 100
    mesh = await http.get("/stylized-units.glb")
    assert mesh.status == 200 and (await mesh.read()).startswith(b"glTF")
    assert (await http.get("/not-a-file")).status == 404
    status = await (await http.get("/status")).json()
    assert status["source"] == "demo" and status["scene_available"]
    terrain = await (await http.get("/terrain.json")).json()
    assert terrain["session_id"] == session.session_id
    assert terrain["types"][0][1] == "Marine"


async def test_demo_scene_stream_is_available_without_media(client):
    http, session = client
    control = await http.ws_connect("/control")
    hello = await control.receive_json()
    scene = await http.ws_connect("/scene")
    await scene.send_json({"token": hello["token"]})
    packet = await scene.receive_json()
    assert packet["type"] == "scene" and len(packet["units"]) == 2
    assert len(packet["units"][0]) == 12 and packet["units"][0][11] is None
    assert packet["units"][0][0] == "9007199254740993"
    assert packet["state"]["source"] == "demo"
    assert packet["state"]["panels"]["error"].startswith("Synthetic")
    lobby_status = await http.get("/lobby/status")
    assert lobby_status.headers["Cache-Control"] == "no-store"
    assert await lobby_status.json() == {"enabled": False}
    await control.close()
    await scene.close()
