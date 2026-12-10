import asyncio
import json

import aiohttp
import pytest
from aiohttp.test_utils import TestClient, TestServer

from sc2_remote_viewer.server import create_app
from sc2_remote_viewer.session import Session


async def result(ws, request_id=None):
    async with asyncio.timeout(2):
        while True:
            data = await ws.receive_json()
            if data["type"] == "result" and data["id"] == request_id:
                return data


async def state(ws, condition):
    async with asyncio.timeout(2):
        while True:
            data = await ws.receive_json()
            if data["type"] == "state" and condition(data):
                return data


async def reconnect(http):
    # Wait for the old connection's cleanup, not a new replay task.
    for _ in range(50):
        try:
            return await http.ws_connect("/control")
        except aiohttp.WSServerHandshakeError:
            await asyncio.sleep(0.01)
    raise AssertionError("Could not reconnect")


async def test_command_acks_validation_and_playback_survive_reconnect():
    session = Session(fps=60)
    async with TestClient(TestServer(create_app(session))) as http:
        ws = await http.ws_connect("/control")
        hello = await ws.receive_json()
        assert hello["state"]["is_controller"]
        session_id = hello["state"]["session_id"]
        await ws.send_json({"id": "pause", "type": "pause", "paused": True})
        assert (await result(ws, "pause"))["status"] == "applied"
        loop = session.slot.sample.game_loop
        await ws.send_json({"id": "step", "type": "step"})
        assert (await result(ws, "step"))["game_loop"] == loop + 1
        await ws.send_json({"id": "step", "type": "step"})
        assert "Duplicate" in (await result(ws, "step"))["error"]
        await ws.send_str('{"id":"bad","type":"speed","speed":NaN}')
        assert (await result(ws, "bad"))["status"] == "error"
        await ws.send_str("not json")
        assert (await result(ws))["status"] == "error"
        await ws.close()
        ws = await reconnect(http)
        hello = await ws.receive_json()
        assert hello["state"]["session_id"] == session_id
        assert hello["state"]["is_controller"]
        assert hello["state"]["paused"]
        assert hello["state"]["game_loop"] == loop + 1
        await ws.close()


async def test_unit_roster_and_per_viewer_selection_keep_exact_tag():
    from dataclasses import replace

    from sc2_remote_viewer.production import Product
    from sc2_remote_viewer.units import Unit, UnitScene, Vitals

    tag = (1 << 53) + 1
    session = Session(fps=60)
    async with TestClient(TestServer(create_app(session))) as http:
        assert (await (await http.get("/units")).json())["available"]
        for query in [
            "page=-1",
            "page=0&page=1",
            "path=/tmp",
            "type=NaN",
            "search=" + "x" * 81,
        ]:
            assert (await http.get("/units?" + query)).status == 400
        ws = await http.ws_connect("/control")
        await ws.receive_json()
        await ws.send_json({"id": "pause", "type": "pause", "paused": True})
        await result(ws, "pause")
        scene = UnitScene(
            (
                Unit(
                    tag,
                    3,
                    Product(48, "Marine"),
                    Vitals(35, 45, None, None, None, None),
                ),
            ),
            (tag,),
        )
        session.slot.publish(replace(session.slot.sample, units=scene))
        response = await http.get("/units?player=3&type=48&search=marine")
        assert response.headers["Cache-Control"] == "no-store"
        roster = await response.json()
        assert roster["items"][0]["tag"] == str(tag)
        assert roster["frame_id"] == session.slot.count
        assert roster["game_loop"] == session.slot.sample.game_loop
        await ws.send_json({"id": "inspect", "type": "select", "tag": str(tag)})
        assert (await result(ws, "inspect"))["status"] == "applied"
        selected = await state(
            ws, lambda v: v["inspection"]["selected_tag"] is not None
        )
        assert selected["inspection"]["selected_tag"] == str(tag)
        assert selected["inspection"]["unit"]["vitals"]["health"] == 35
        assert (await (await http.get("/status")).json())["inspection"][
            "selected_tag"
        ] is None
        await ws.close()
        ws = await reconnect(http)
        again = await ws.receive_json()
        assert again["state"]["inspection"]["selected_tag"] is None
        await ws.close()


async def test_control_origin_and_message_size():
    session = Session(fps=25)
    async with TestClient(TestServer(create_app(session))) as http:
        with pytest.raises(aiohttp.WSServerHandshakeError) as exc:
            await http.ws_connect("/control", headers={"Origin": "http://evil.example"})
        assert exc.value.status == 403
        ws = await http.ws_connect("/control")
        await ws.receive_json()
        await ws.send_str("x" * 5000)
        async with asyncio.timeout(2):
            while not ws.closed:
                await ws.receive()
        assert ws.close_code == 1009


async def test_rate_limit_closes_instead_of_accumulating_requests():
    session = Session(fps=25)
    async with TestClient(TestServer(create_app(session))) as http:
        ws = await http.ws_connect("/control")
        await ws.receive_json()
        for i in range(110):
            await ws.send_str(json.dumps({"id": f"r{i}", "type": "speed", "speed": 1}))
        async with asyncio.timeout(2):
            while not ws.closed:
                await ws.receive()
        assert ws.close_code == 1008
        assert len(session.mailbox.items) <= 64
