"""Shared replay HTTP/WebSocket server and local browser assets."""

import asyncio
import contextlib
import hashlib
import json
import re
import secrets
import time
from collections import deque
from functools import lru_cache
from html import escape
from pathlib import Path

from aiohttp import WSMsgType, web
from aiohttp.web_log import AccessLogger

from .clips import ClipHistory, ClipStore
from .controls import RateLimit, error_request_id, parse_command
from .local_replays import LocalLobby
from .session import Session
from .units import parse_roster_query

STATIC = Path(__file__).parent / "static"
BROWSER_ASSETS = frozenset(
    {
        "style.css",
        "app.js",
        "panels.js",
        "inspector.js",
        "tactical.bundle.js",
        "lobby.js",
        "clips.js",
    }
)


@lru_cache(maxsize=128)
def _asset_hash(path: Path, modified: int, changed: int, size: int):
    # Stat metadata invalidates the bounded cache on in-place static-file deployments.
    return hashlib.sha256(path.read_bytes()).hexdigest()[:16]


def version_assets(page: str):
    for name in BROWSER_ASSETS:
        if not any(f"{quote}/{name}{quote}" in page for quote in ('"', "'")):
            continue
        path = STATIC / name
        info = path.stat()
        version = _asset_hash(path, info.st_mtime_ns, info.st_ctime_ns, info.st_size)
        for quote in ('"', "'"):
            page = page.replace(
                f"{quote}/{name}{quote}", f"{quote}/{name}?v={version}{quote}"
            )
    return page


class ReplayAccessLogger(AccessLogger):
    """Keep routine lobby polling quiet without hiding failed requests."""

    def log(self, request, response, time):
        if (
            request.method == "GET"
            and request.path == "/lobby/status"
            and 200 <= response.status < 300
        ):
            return
        super().log(request, response, time)


def create_app(
    session: Session | None = None,
    *,
    lobby=None,
    public_origin=None,
    max_viewers=100,
    clip_dir=None,
):

    @web.middleware
    async def security(request, handler):
        response = await handler(request)
        response.headers.update(
            {
                "X-Content-Type-Options": "nosniff",
                "Referrer-Policy": "no-referrer",
                "Content-Security-Policy": "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'",
            }
        )
        return response

    app = web.Application(client_max_size=4096, middlewares=[security])
    clips = ClipStore(clip_dir or Path("data/clips"))
    clip_lock = asyncio.Lock()
    clip_limiter = RateLimit(rate=0.2, burst=2)
    scene_sockets = set()
    lock = asyncio.Lock()
    controller = None
    viewers = []
    pending_viewers = 0
    submissions = RateLimit(rate=2, burst=10)
    rescans = RateLimit(rate=0.5, burst=1)
    refreshing = False

    def current():
        return lobby.current if lobby else session

    def state_for(owner=None):
        target = owner["session"] if owner else current()
        if target is None:
            return {"state": "idle", "scene_available": False, "lobby": bool(lobby)}
        value = target.snapshot(selected_tag=owner["selected_tag"] if owner else None)
        value["is_controller"] = owner is not None and controller is owner
        value["lobby"] = bool(lobby)
        if lobby and value.get("error"):
            value["error"] = (
                "Replay engine unavailable; see lobby history and private server logs."
            )
        return value

    def check_origin(request):
        if request.headers.get("Origin") and request.headers["Origin"] != (
            public_origin or f"{request.scheme}://{request.host}"
        ):
            raise web.HTTPForbidden(text="Cross-origin access is disabled")

    async def control(request):
        nonlocal controller, pending_viewers
        check_origin(request)
        requested_match = request.query.get("match")
        async with lock:
            if current() is None or (lobby and lobby.phase != "playing"):
                raise web.HTTPConflict(
                    text="No replay is currently available; return to the lobby"
                )
            if lobby and (requested_match or lobby.active) != lobby.active:
                raise web.HTTPConflict(
                    text="That match has finished; return to the lobby"
                )
            if len(viewers) + pending_viewers >= max_viewers:
                raise web.HTTPServiceUnavailable(text="Viewer capacity reached")
            expected_session = current()
            expected_match = lobby.active if lobby else None
            pending_viewers += 1
        reserved = True
        ws = web.WebSocketResponse(max_msg_size=4096, heartbeat=10, receive_timeout=45)
        owner = None
        stale = False
        try:
            async with asyncio.timeout(10):
                await ws.prepare(request)
            async with lock:
                pending_viewers -= 1
                reserved = False
                if current() is not expected_session or (
                    lobby
                    and (lobby.phase != "playing" or lobby.active != expected_match)
                ):
                    stale = True
                else:
                    owner = {
                        "ws": ws,
                        "token": secrets.token_urlsafe(24),
                        "session": expected_session,
                        "selected_tag": None,
                        "scene": None,
                        "writer": None,
                    }
                    viewers.append(owner)
                    if controller is None:
                        controller = owner
        except BaseException:
            if reserved:
                async with lock:
                    pending_viewers -= 1
            raise
        if stale:
            await ws.close(code=4001, message=b"Replay finished; return to lobby")
            return ws
        events = asyncio.Queue(maxsize=128)
        overflow = False
        writer = None
        close_args = None
        recent, seen = deque(), set()
        limiter = RateLimit()

        def enqueue(result):
            nonlocal overflow
            try:
                events.put_nowait(result)
            except asyncio.QueueFull:
                overflow = True

        def completed(future):
            if not future.cancelled() and not ws.closed:
                result = future.result()
                if (
                    lobby
                    and owner["session"].state == "error"
                    and result.get("status") == "error"
                ):
                    result = {
                        **result,
                        "error": "Replay engine failed; returning to lobby.",
                    }
                enqueue(result)

        async def send(message):
            async with asyncio.timeout(5):
                await ws.send_json(message)

        async def write():
            next_state = time.monotonic() + 0.2
            while not ws.closed:
                if overflow:
                    await ws.close(code=1013, message=b"Slow viewer; reconnect")
                    return
                try:
                    async with asyncio.timeout(
                        max(0.001, next_state - time.monotonic())
                    ):
                        event = await events.get()
                except TimeoutError:
                    event = None
                if event is not None:
                    await send(event)
                if time.monotonic() >= next_state:
                    await send({"type": "state", **state_for(owner)})
                    next_state = time.monotonic() + 0.2

        try:
            await send(
                {
                    "type": "hello",
                    "token": owner["token"],
                    "state": state_for(owner),
                }
            )
            writer = asyncio.create_task(write())
            owner["writer"] = writer
            async for message in ws:
                if not limiter.allow():
                    close_args = (1008, b"Control rate exceeded")
                    break
                if message.type != WSMsgType.TEXT:
                    if message.type == WSMsgType.BINARY:
                        close_args = (1003, b"JSON text commands required")
                        break
                    continue
                request_id = None
                try:
                    data = json.loads(message.data)
                    request_id = error_request_id(data)
                    command = parse_command(data)
                    request_id = command.request_id
                    if request_id in seen:
                        raise ValueError("Duplicate request id")
                    recent.append(request_id)
                    seen.add(request_id)
                    if len(recent) > 256:
                        seen.remove(recent.popleft())
                    target = owner["session"]
                    if command.kind == "select":
                        tag = command.values["tag"]
                        sample = target.slot.sample
                        if tag is not None and (
                            not sample
                            or not sample.units
                            or sample.units.find(int(tag)) is None
                        ):
                            raise ValueError("Unit is not currently reported")
                        owner["selected_tag"] = tag
                        enqueue(
                            {
                                "type": "result",
                                "id": request_id,
                                "status": "applied",
                                "frame_id": target.slot.count,
                                "game_loop": sample.game_loop if sample else None,
                            }
                        )
                    else:
                        if controller is not owner:
                            raise ValueError(
                                "Only the current controller can change playback"
                            )
                        if command.kind == "end" and not lobby:
                            raise ValueError("Ending a match requires lobby mode")
                        target.submit(command).add_done_callback(completed)
                except (ValueError, TypeError, OverflowError, RecursionError) as exc:
                    enqueue(
                        {
                            "type": "result",
                            "id": request_id,
                            "status": "error",
                            "error": str(exc),
                        }
                    )
        finally:
            if writer:
                writer.cancel()
                with contextlib.suppress(
                    asyncio.CancelledError, ConnectionError, TimeoutError
                ):
                    await writer
            async with lock:
                if owner in viewers:
                    viewers.remove(owner)
                if controller is owner:
                    controller = next(
                        (viewer for viewer in viewers if not viewer["ws"].closed), None
                    )
            if owner["scene"]:
                await owner["scene"].close()
            if close_args is not None:
                await ws.close(code=close_args[0], message=close_args[1])
            else:
                await ws.close()
        return ws

    async def create_clip(request):
        check_origin(request)
        if request.content_type != "application/json":
            raise web.HTTPUnsupportedMediaType(text="JSON required")
        try:
            body = await request.json()
            if not isinstance(body, dict) or set(body) != {
                "token",
                "frame_id",
                "seconds",
                "camera",
            }:
                raise ValueError("Expected token, frame_id, seconds and camera")
            if not isinstance(body["token"], str):
                raise ValueError("Invalid viewer token")
            owner = controller
            if (
                not owner
                or owner["ws"].closed
                or not secrets.compare_digest(body["token"], owner["token"])
            ):
                raise web.HTTPForbidden(text="Only the primary viewer can create clips")
            if owner["session"] is not current():
                raise web.HTTPConflict(text="Replay has changed")
            if type(body["seconds"]) is not int or body["seconds"] not in (10, 15, 30):
                raise ValueError("Clip length must be 10, 15 or 30 seconds")
            if type(body["frame_id"]) is not int:
                raise ValueError("Invalid capture")
            selection = owner["session"].clip_history.select(
                owner["session"], body["frame_id"], body["seconds"], body["camera"]
            )
            if clip_lock.locked() or not clip_limiter.allow():
                raise web.HTTPTooManyRequests(
                    text="Wait a moment before creating another clip"
                )
        except (ValueError, TypeError, RecursionError) as exc:
            raise web.HTTPBadRequest(text=str(exc)) from exc

        def build_and_save():
            package = ClipHistory.build_package(*selection)
            return clips.save(package)

        async with clip_lock:
            try:
                result = await asyncio.to_thread(build_and_save)
            except OSError as exc:
                raise web.HTTPServiceUnavailable(text="Could not save clip") from exc
        return web.json_response(
            result, status=201, headers={"Cache-Control": "no-store"}
        )

    async def clip_data(request):
        try:
            path = clips.path(request.match_info["clip_id"])
            if not path.is_file():
                raise FileNotFoundError()
        except FileNotFoundError as exc:
            raise web.HTTPNotFound(
                text="Clip unavailable; it may have been removed as newer clips were created"
            ) from exc
        return web.FileResponse(
            path,
            headers={
                "Content-Type": "application/json",
                "Content-Encoding": "gzip",
                "Cache-Control": "no-store",
            },
        )

    async def clip_page(request):
        try:
            metadata = await asyncio.to_thread(
                clips.sharing_metadata, request.match_info["clip_id"]
            )
        except FileNotFoundError as exc:
            raise web.HTTPNotFound(
                text="Clip unavailable; only the newest 50 clips are retained"
            ) from exc
        except (ValueError, OSError) as exc:
            raise web.HTTPServiceUnavailable(text="Clip is unreadable") from exc
        page = (STATIC / "index.html").read_text(encoding="utf-8")
        title = escape(metadata["title"], quote=True)
        description = escape(metadata["description"], quote=True)
        page = re.sub(
            r"<title>[^<]*</title>", lambda _: f"<title>{title}</title>", page
        )
        for fields, value in (
            ("og:title|twitter:title", title),
            ("description|og:description|twitter:description", description),
        ):
            page = re.sub(
                rf'(<meta (?:property|name)="(?:{fields})" content=")[^"]*(">)',
                lambda match: match[1] + value + match[2],
                page,
            )
        sharing_url = ""
        if public_origin:
            url = escape(public_origin.rstrip("/") + request.path, quote=True)
            sharing_url = (
                f'<meta property="og:url" content="{url}">\n'
                f'<link rel="canonical" href="{url}">'
            )
        page = page.replace("<!-- public-sharing-url -->", sharing_url)
        return web.Response(
            text=version_assets(page),
            content_type="text/html",
            headers={"Cache-Control": "no-store", "X-Robots-Tag": "noindex, nofollow"},
        )

    async def status(_):
        return web.json_response(state_for(), headers={"Cache-Control": "no-store"})

    async def units(request):
        try:
            filters = parse_roster_query(request.query)
        except ValueError as exc:
            raise web.HTTPBadRequest(text=str(exc)) from exc
        if current() is None:
            raise web.HTTPConflict(text="No active replay")
        return web.json_response(
            current().unit_roster(**filters), headers={"Cache-Control": "no-store"}
        )

    async def terrain(_):
        target = current()
        value = target.terrain if target else None
        if value is None:
            raise web.HTTPNotFound(text="Tactical terrain unavailable")
        return web.json_response(
            {"session_id": target.session_id, **value.public()},
            headers={"Cache-Control": "no-store"},
        )

    async def scene_stream(request):
        check_origin(request)
        if not viewers:
            raise web.HTTPForbidden(
                text="Connect a viewer before opening a scene stream"
            )
        if len(scene_sockets) >= max_viewers * 2:
            raise web.HTTPConflict(text="Tactical stream capacity reached")
        ws = web.WebSocketResponse(max_msg_size=4096, heartbeat=10, compress=True)
        scene_sockets.add(ws)
        writer = None
        try:
            await ws.prepare(request)
            async with asyncio.timeout(5):
                auth = await ws.receive_json()
            owner = next(
                (
                    viewer
                    for viewer in viewers
                    if isinstance(auth, dict)
                    and secrets.compare_digest(
                        str(auth.get("token", "")), viewer["token"]
                    )
                ),
                None,
            )
            if (
                owner is None
                or owner["ws"].closed
                or (owner["scene"] and not owner["scene"].closed)
            ):
                await ws.close(
                    code=1008, message=b"Invalid viewer token or duplicate scene"
                )
                return ws
            owner["scene"] = ws
            target = owner["session"]

            async def write_scene():
                last_frame, last_maps, last_state, sequence = -1, None, None, 0
                while not ws.closed and owner in viewers and not owner["ws"].closed:
                    sample = target.slot.sample
                    state_key = (
                        target.state,
                        target.playback.paused,
                        target.playback.speed,
                        owner["selected_tag"],
                        controller is owner,
                    )
                    if (
                        sample
                        and sample.scene
                        and (target.slot.count != last_frame or state_key != last_state)
                    ):
                        sequence += 1
                        packet = {
                            "sequence": sequence,
                            "type": "scene",
                            "session_id": target.session_id,
                            "frame_id": target.slot.count,
                            "game_loop": sample.game_loop,
                            **sample.scene.public(last_maps),
                            "state": state_for(owner),
                        }
                        async with asyncio.timeout(5):
                            await ws.send_json(packet)
                        last_frame = packet["frame_id"]
                        last_state = state_key
                        last_maps = (sample.scene.visibility, sample.scene.creep)
                    await asyncio.sleep(1 / 15)
                await ws.close()

            writer = asyncio.create_task(write_scene())
            async for message in ws:
                if message.type in {WSMsgType.TEXT, WSMsgType.BINARY}:
                    await ws.close(code=1008, message=b"Scene stream is read-only")
                    break
        except (TimeoutError, ValueError, TypeError, ConnectionError):
            await ws.close()
        finally:
            if writer:
                writer.cancel()
                with contextlib.suppress(
                    asyncio.CancelledError, ConnectionError, TimeoutError
                ):
                    await writer
            scene_sockets.discard(ws)
            await ws.close()
        return ws

    async def shutdown(_):
        if lobby:
            lobby.stopping = True
        await asyncio.gather(*(ws.close(code=1001) for ws in list(scene_sockets)))
        await asyncio.gather(
            *(
                viewer["ws"].close(code=1001, message=b"Server stopping")
                for viewer in list(viewers)
            )
        )

    async def match_finished():
        nonlocal controller
        async with lock:
            departing = list(viewers)
            viewers.clear()
            controller = None

        async def leave(viewer):
            writer = viewer.get("writer")
            if writer:
                writer.cancel()
                with contextlib.suppress(
                    asyncio.CancelledError, ConnectionError, TimeoutError
                ):
                    await writer
            with contextlib.suppress(ConnectionError, TimeoutError, RuntimeError):
                async with asyncio.timeout(5):
                    await viewer["ws"].send_json({"type": "match_end"})
                    await viewer["ws"].close(
                        code=4001, message=b"Replay finished; return to lobby"
                    )

        await asyncio.gather(*(leave(viewer) for viewer in departing))

    async def lobby_state(_):
        if not lobby:
            return web.json_response(
                {"enabled": False}, headers={"Cache-Control": "no-store"}
            )
        return web.json_response(
            {"enabled": True, **lobby.public(), "viewers": len(viewers)},
            headers={"Cache-Control": "no-store"},
        )

    async def refresh_replays(request):
        nonlocal refreshing
        if not isinstance(lobby, LocalLobby):
            raise web.HTTPNotFound()
        check_origin(request)
        if request.content_type != "application/json":
            raise web.HTTPUnsupportedMediaType(text="JSON required")
        try:
            body = await request.json()
            if not isinstance(body, dict) or body:
                raise ValueError("Expected an empty JSON object")
        except (ValueError, TypeError, RecursionError) as exc:
            raise web.HTTPBadRequest(text=str(exc)) from exc
        if refreshing:
            raise web.HTTPConflict(text="Replay list refresh is already in progress")
        if not rescans.allow():
            raise web.HTTPTooManyRequests(text="Wait a moment before refreshing again")
        refreshing = True
        try:
            await lobby.refresh_catalog()
        except (OSError, ValueError, RuntimeError) as exc:
            raise web.HTTPServiceUnavailable(
                text="Could not refresh replay list; check the configured folder"
            ) from exc
        finally:
            refreshing = False
        return await lobby_state(request)

    async def queue_match(request):
        if not lobby:
            raise web.HTTPNotFound()
        check_origin(request)
        if request.content_type != "application/json":
            raise web.HTTPUnsupportedMediaType(text="JSON required")
        try:
            body = await request.json()
            if not isinstance(body, dict) or set(body) != {"match_id"}:
                raise ValueError("Expected only match_id")
            if not lobby.is_admin_request(body["match_id"]) and not submissions.allow():
                raise web.HTTPTooManyRequests(
                    text="Too many requests; try again shortly"
                )
            result = lobby.request(body["match_id"])
        except (ValueError, TypeError, RecursionError) as exc:
            raise web.HTTPBadRequest(text=str(exc)) from exc
        return web.json_response(result)

    async def lifespan(_):
        await asyncio.to_thread(clips.backfill_metadata)
        resource = lobby or session
        if lobby:
            lobby.finished = match_finished
        await resource.start()
        try:
            yield
        finally:
            await resource.close()

    async def file(request):
        name = request.match_info.get("name", "index.html")
        if lobby and request.path == "/":
            name = "lobby.html"
        elif request.path == "/watch":
            name = "index.html"
        if name not in {
            "index.html",
            "lobby.html",
            "lobby.js",
            "clips.js",
            "app.js",
            "panels.js",
            "inspector.js",
            "style.css",
            "favicon.svg",
            "tactical.bundle.js",
            "three-LICENSE.txt",
            "stylized-units.glb",
            "stylized-units.json",
        }:
            raise web.HTTPNotFound()
        if name in {"index.html", "lobby.html"}:
            page = (STATIC / name).read_text(encoding="utf-8")
            sharing_url = ""
            if public_origin:
                # Use configured deployment identity, never Host/forwarded headers
                # or query strings (which can contain private connection details).
                path = "/watch" if lobby and name == "index.html" else "/"
                url = escape(public_origin.rstrip("/") + path, quote=True)
                sharing_url = (
                    f'<meta property="og:url" content="{url}">\n'
                    f'<link rel="canonical" href="{url}">'
                )
            return web.Response(
                text=version_assets(
                    page.replace("<!-- public-sharing-url -->", sharing_url)
                ),
                content_type="text/html",
                headers={"Cache-Control": "no-cache"},
            )
        return web.FileResponse(STATIC / name, headers={"Cache-Control": "no-cache"})

    app.cleanup_ctx.append(lifespan)
    app.on_shutdown.append(shutdown)
    app.router.add_get("/lobby/status", lobby_state)
    app.router.add_post("/lobby/queue", queue_match)
    app.router.add_post("/lobby/refresh", refresh_replays)
    app.router.add_post("/clips", create_clip)
    app.router.add_get("/clips/{clip_id}/data", clip_data)
    app.router.add_get("/clips/{clip_id}", clip_page)
    app.router.add_get("/watch", file)
    app.router.add_get("/control", control)
    app.router.add_get("/status", status)
    app.router.add_get("/units", units)
    app.router.add_get("/terrain.json", terrain)
    app.router.add_get("/scene", scene_stream)
    app.router.add_get("/", file)
    app.router.add_get("/{name}", file)
    return app
