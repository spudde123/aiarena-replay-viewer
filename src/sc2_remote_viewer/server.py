"""Progressive chunked VOD HTTP server, bake lobby, clips, and local browser assets."""

import asyncio
import gzip
import hashlib
import mimetypes
import re
import time
from collections.abc import Sequence
from functools import lru_cache
from html import escape
from pathlib import Path

from aiohttp import web
from aiohttp.web_log import AccessLogger

from .clips import ClipStore, validate_camera
from .demo import populate_demo_timeline
from .local_replays import LocalLobby
from .timeline import TimelineStore, arena_timeline_id, valid_timeline_id

STATIC = Path(__file__).parent / "static"
BROWSER_ASSETS = frozenset(
    {
        "style.css",
        "tactical.bundle.js",
        "lobby.js",
        "embed.js",
    }
)
STATIC_ASSETS = BROWSER_ASSETS | frozenset(
    {
        "index.html",
        "lobby.html",
        "favicon.svg",
        "three-LICENSE.txt",
        "stylized-units.glb",
        "stylized-units.json",
    }
)


class RateLimit:
    def __init__(self, rate=60, burst=90):
        self.rate, self.burst = rate, burst
        self.tokens, self.previous = float(burst), time.monotonic()

    def allow(self):
        now = time.monotonic()
        self.tokens = min(self.burst, self.tokens + (now - self.previous) * self.rate)
        self.previous = now
        if self.tokens < 1:
            return False
        self.tokens -= 1
        return True


@lru_cache(maxsize=128)
def _asset_hash(path: Path, modified: int, changed: int, size: int):
    # Stat metadata invalidates the bounded cache on in-place static-file deployments.
    return hashlib.sha256(path.read_bytes()).hexdigest()[:16]


@lru_cache(maxsize=32)
def _gzip_asset(path: Path, modified: int, changed: int, size: int):
    return gzip.compress(path.read_bytes(), mtime=0)


@lru_cache(maxsize=16)
def _read_static_text(path: Path, modified: int, changed: int, size: int) -> str:
    return path.read_text(encoding="utf-8")


def static_text(name: str) -> str:
    path = STATIC / name
    info = path.stat()
    return _read_static_text(path, info.st_mtime_ns, info.st_ctime_ns, info.st_size)


async def static_file(request: web.Request, path: Path) -> web.StreamResponse:
    """Serve a browser asset, gzipped when accepted; meshes and bundles shrink 3-4x."""
    headers = {"Cache-Control": "no-cache", "Vary": "Accept-Encoding"}
    if (
        "gzip" not in request.headers.get("Accept-Encoding", "")
        or "Range" in request.headers
    ):
        return web.FileResponse(path, headers=headers)
    info = path.stat()
    key = (path, info.st_mtime_ns, info.st_ctime_ns, info.st_size)
    etag = f"{_asset_hash(*key)}-gzip"
    headers["ETag"] = f'"{etag}"'
    if any(tag.value in (etag, "*") for tag in request.if_none_match or ()):
        return web.Response(status=304, headers=headers)
    return web.Response(
        body=await asyncio.to_thread(_gzip_asset, *key),
        content_type=mimetypes.guess_type(path.name)[0] or "application/octet-stream",
        headers={**headers, "Content-Encoding": "gzip"},
    )


def version_assets(page: str):
    for name in BROWSER_ASSETS:
        if not any(f"{quote}/{name}{quote}" in page for quote in ('"', "'")):
            continue
        path = STATIC / name
        if not path.is_file():
            continue
        info = path.stat()
        version = _asset_hash(path, info.st_mtime_ns, info.st_ctime_ns, info.st_size)
        for quote in ('"', "'"):
            page = page.replace(
                f"{quote}/{name}{quote}", f"{quote}/{name}?v={version}{quote}"
            )
    return page


class ReplayAccessLogger(AccessLogger):
    """Keep routine lobby and manifest polling quiet without hiding failed requests."""

    def log(self, request, response, time):
        if (
            request.method == "GET"
            and (request.path == "/lobby/status" or request.path.endswith("/manifest"))
            and 200 <= response.status < 300
        ):
            return
        super().log(request, response, time)


def _apply_page_metadata(
    page: str, title: str, description: str, sharing_url: str
) -> str:
    safe_title = escape(title, quote=True)
    safe_desc = escape(description, quote=True)
    page = re.sub(
        r"<title>[^<]*</title>", lambda _: f"<title>{safe_title}</title>", page
    )
    for fields, value in (
        ("og:title|twitter:title", safe_title),
        ("description|og:description|twitter:description", safe_desc),
    ):
        page = re.sub(
            rf'(<meta (?:property|name)="(?:{fields})" content=")[^"]*(">)',
            lambda match: match[1] + value + match[2],
            page,
        )
    return page.replace("<!-- public-sharing-url -->", sharing_url)


def mark_embed(request, page: str, control_origins: Sequence[str] = ()) -> str:
    if request.query.get("embed") != "1":
        return page
    body = '<body class="embed"'
    if control_origins:
        origins = escape(" ".join(control_origins), quote=True)
        body += f' data-control-origins="{origins}"'
    return page.replace("<body>", body + ">", 1)


def embed_waiting_page(
    match_id: str, tid: str, message: str | None, *, poll: bool = True
) -> str:
    heading = "Preparing replay…" if poll else "Replay unavailable"
    default_detail = "Queued for processing." if poll else "Replay unavailable."
    detail = escape(message or default_detail)
    script = '<script src="/embed.js"></script>' if poll else ""
    return (
        '<!doctype html><html lang="en"><head><meta charset="utf-8">'
        '<meta name="viewport" content="width=device-width,initial-scale=1">'
        f'<meta name="color-scheme" content="dark"><title>{heading}</title>'
        '<link rel="stylesheet" href="/style.css"></head>'
        f'<body class="embed" data-embed-timeline="{escape(tid, quote=True)}" '
        f'data-embed-match="{escape(match_id, quote=True)}">'
        '<main class="shell"><section class="stage panel"><div class="viewport">'
        '<div class="scene-empty">'
        '<span class="empty-orbit" aria-hidden="true">◈</span>'
        f'<h2 id="embed-title">{heading}</h2>'
        f'<p id="embed-detail">{detail}</p></div></div></section></main>'
        f"{script}</body></html>"
    )


def create_app(
    *,
    store: TimelineStore | None = None,
    lobby=None,
    runner=None,
    default_timeline: str | None = None,
    public_origin=None,
    frame_ancestors: Sequence[str] = (),
    clip_dir=None,
):
    for ancestor in frame_ancestors:
        if (
            not isinstance(ancestor, str)
            or not ancestor
            or any(ch.isspace() or ch in ";,'\"\\" for ch in ancestor)
        ):
            raise ValueError(f"Invalid frame-ancestors entry: {ancestor!r}")
    ancestors = " ".join(frame_ancestors) if frame_ancestors else "'none'"
    csp = (
        "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; "
        "img-src 'self' data: blob:; connect-src 'self'; "
        f"frame-ancestors {ancestors}; base-uri 'none'; form-action 'self'"
    )

    if store is None:
        if lobby is not None:
            store = lobby.store
        elif runner is not None:
            store = runner.store
        else:
            store = TimelineStore(None)
            populate_demo_timeline(store, "demo")
            default_timeline = default_timeline or "demo"

    @web.middleware
    async def security(request, handler):
        response = await handler(request)
        response.headers.update(
            {
                "X-Content-Type-Options": "nosniff",
                "Referrer-Policy": "no-referrer",
                "Content-Security-Policy": csp,
            }
        )
        return response

    app = web.Application(client_max_size=4096, middlewares=[security])
    clips = ClipStore(clip_dir or Path("data/clips"))
    clip_lock = asyncio.Lock()
    clip_limiter = RateLimit(rate=0.2, burst=2)
    submissions = RateLimit(rate=2, burst=10)
    rescans = RateLimit(rate=0.5, burst=1)
    refreshing = False

    def active_default_timeline() -> str | None:
        if runner is not None:
            return runner.timeline_id
        return default_timeline

    def check_origin(request):
        if request.headers.get("Origin") and request.headers["Origin"] != (
            public_origin or f"{request.scheme}://{request.host}"
        ):
            raise web.HTTPForbidden(text="Cross-origin access is disabled")

    def sharing_tags(path: str) -> str:
        if not public_origin:
            return ""
        url = escape(public_origin.rstrip("/") + path, quote=True)
        return (
            f'<meta property="og:url" content="{url}">\n'
            f'<link rel="canonical" href="{url}">'
        )

    def serve_gzip(
        source: bytes | Path,
        *,
        immutable: bool,
        content_type: str = "application/json",
    ) -> web.StreamResponse:
        headers = {
            "Content-Type": content_type,
            "Content-Encoding": "gzip",
            "Cache-Control": (
                "public, max-age=31536000, immutable" if immutable else "no-store"
            ),
        }
        if isinstance(source, Path):
            return web.FileResponse(source, headers=headers)
        return web.Response(body=source, headers=headers)

    async def status(_):
        tid = active_default_timeline()
        meta = store.get(tid) if tid else None
        return web.json_response(
            {
                "mode": "lobby" if lobby else ("single" if runner else "demo"),
                "lobby": bool(lobby),
                "timeline_id": tid,
                "status": meta["status"]
                if meta
                else ("error" if runner and runner.error else "starting"),
                "error": runner.error if runner else None,
                "timelines": store.list_public(),
            },
            headers={"Cache-Control": "no-store"},
        )

    async def timeline_manifest(request):
        tid = request.match_info["timeline_id"]
        try:
            valid_timeline_id(tid)
        except FileNotFoundError as exc:
            raise web.HTTPNotFound(text="Timeline unavailable") from exc
        meta = store.get(tid)
        if meta is None:
            if runner is not None and runner.timeline_id == tid:
                return web.json_response(
                    {
                        "timeline_id": tid,
                        "status": "error" if runner.error else "starting",
                        "error": runner.error,
                        "chunks": [],
                        "buffered_loops": 0,
                        "duration_loops": 0,
                        "lobby": bool(lobby),
                    },
                    headers={"Cache-Control": "no-store"},
                )
            raise web.HTTPNotFound(
                text="Match timeline unavailable; queue it from the lobby"
            )
        store.touch(tid)
        return web.json_response(
            {**meta, "lobby": bool(lobby)},
            headers={"Cache-Control": "no-store"},
        )

    async def timeline_bootstrap(request):
        tid = request.match_info["timeline_id"]
        try:
            source = store.bootstrap_bytes(tid)
        except FileNotFoundError as exc:
            raise web.HTTPNotFound(text="Timeline bootstrap unavailable") from exc
        store.touch(tid)
        return serve_gzip(source, immutable=True)

    async def timeline_chunk(request):
        tid = request.match_info["timeline_id"]
        raw_index = request.match_info["index"]
        if not re.fullmatch(r"0|[1-9][0-9]{0,5}", raw_index):
            raise web.HTTPNotFound(text="Invalid chunk index")
        index = int(raw_index)
        try:
            source = store.chunk_bytes(tid, index)
        except FileNotFoundError as exc:
            raise web.HTTPNotFound(text="Timeline chunk unavailable") from exc
        store.touch(tid)
        return serve_gzip(
            source, immutable=True, content_type="application/octet-stream"
        )

    async def watch_page(request):
        tid = request.match_info.get("timeline_id")
        if tid is None:
            if lobby:
                raise web.HTTPFound("/")
            return await file(request)
        try:
            valid_timeline_id(tid)
        except FileNotFoundError as exc:
            raise web.HTTPNotFound(text="Match timeline unavailable") from exc
        meta = store.get(tid)
        if meta is None and not (runner is not None and runner.timeline_id == tid):
            raise web.HTTPNotFound(
                text="Match timeline unavailable; queue it from the lobby"
            )
        page = static_text("index.html")
        if meta is not None:
            replay = meta.get("replay") or {}
            names = [
                p.get("name") or "Unknown player"
                for p in replay.get("participants", [])
            ]
            players = " vs ".join(names) or meta.get("label") or "SC2 Replay"
            map_name = replay.get("map_name") or "SC2 Replay"
            page = _apply_page_metadata(
                page,
                f"{players} · {map_name}",
                f"Watch {players} on {map_name} with full timeline scrubbing and 3D tactical view.",
                sharing_tags(f"/watch/{tid}"),
            )
        else:
            page = page.replace(
                "<!-- public-sharing-url -->", sharing_tags(f"/watch/{tid}")
            )
        return web.Response(
            text=version_assets(mark_embed(request, page, frame_ancestors)),
            content_type="text/html",
            headers={"Cache-Control": "no-cache"},
        )

    async def embed_match(request):
        if not lobby or isinstance(lobby, LocalLobby):
            raise web.HTTPNotFound()
        raw = request.match_info["match_id"]
        try:
            match_id = lobby.id_validator(raw)
        except (ValueError, TypeError) as exc:
            raise web.HTTPBadRequest(text=str(exc)) from exc
        embed_headers = {
            "Cache-Control": "no-store",
            "X-Robots-Tag": "noindex, nofollow",
        }
        existing = lobby.store.find_by_match(
            match_id, step=lobby.step, player=lobby.player
        )
        if existing is not None:
            lobby.store.touch(existing["timeline_id"])
            raise web.HTTPFound(
                f"/watch/{existing['timeline_id']}?embed=1",
                headers=embed_headers,
            )
        tid = arena_timeline_id(match_id, lobby.step, lobby.player)
        message = None
        try:
            if not submissions.allow():
                raise web.HTTPTooManyRequests(
                    text="Too many requests; try again shortly"
                )
            result = lobby.request(match_id)
            if result.get("timeline_id"):
                raise web.HTTPFound(
                    f"/watch/{result['timeline_id']}?embed=1",
                    headers=embed_headers,
                )
        except ValueError as exc:
            message = str(exc)
            if "already queued" not in message:
                return web.Response(
                    text=version_assets(
                        embed_waiting_page(match_id, tid, message, poll=False)
                    ),
                    content_type="text/html",
                    status=409,
                    headers=embed_headers,
                )
        return web.Response(
            text=version_assets(embed_waiting_page(match_id, tid, message, poll=True)),
            content_type="text/html",
            headers=embed_headers,
        )

    async def create_clip(request):
        check_origin(request)
        if request.content_type != "application/json":
            raise web.HTTPUnsupportedMediaType(text="JSON required")
        try:
            body = await request.json()
            if not isinstance(body, dict) or set(body) != {
                "timeline_id",
                "frame_id",
                "seconds",
                "camera",
            }:
                raise ValueError("Expected timeline_id, frame_id, seconds and camera")
            tid = body["timeline_id"]
            if not isinstance(tid, str):
                raise ValueError("Invalid timeline_id")
            try:
                valid_timeline_id(tid)
            except FileNotFoundError as exc:
                raise ValueError("Invalid timeline_id") from exc
            if type(body["seconds"]) is not int or body["seconds"] not in (10, 15, 30):
                raise ValueError("Clip length must be 10, 15 or 30 seconds")
            if type(body["frame_id"]) is not int or body["frame_id"] < 1:
                raise ValueError("Invalid capture")
            camera = validate_camera(body["camera"])
            meta = store.get(tid)
            if meta is None or not meta["chunks"]:
                raise ValueError("Timeline is unavailable")
            if clip_lock.locked() or not clip_limiter.allow():
                raise web.HTTPTooManyRequests(
                    text="Wait a moment before creating another clip"
                )
        except (ValueError, TypeError, RecursionError) as exc:
            raise web.HTTPBadRequest(text=str(exc)) from exc

        def slice_and_save():
            package = store.slice_clip(tid, body["frame_id"], body["seconds"], camera)
            return clips.save(package)

        async with clip_lock:
            try:
                result = await asyncio.to_thread(slice_and_save)
            except ValueError as exc:
                raise web.HTTPBadRequest(text=str(exc)) from exc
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
        page = static_text("index.html")
        page = _apply_page_metadata(
            page,
            metadata["title"],
            metadata["description"],
            sharing_tags(request.path),
        )
        return web.Response(
            text=version_assets(page),
            content_type="text/html",
            headers={"Cache-Control": "no-store", "X-Robots-Tag": "noindex, nofollow"},
        )

    async def lobby_state(_):
        if not lobby:
            return web.json_response(
                {"enabled": False, "timeline_id": active_default_timeline()},
                headers={"Cache-Control": "no-store"},
            )
        return web.json_response(
            {"enabled": True, **lobby.public()},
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
        resource = lobby or runner
        if resource is not None:
            await resource.start()
        try:
            yield
        finally:
            if resource is not None:
                await resource.close()
            await asyncio.to_thread(store.flush_access)

    async def file(request):
        name = request.match_info.get("name", "index.html")
        if lobby and request.path == "/":
            name = "lobby.html"
        elif request.path == "/watch":
            name = "index.html"
        if name not in STATIC_ASSETS:
            raise web.HTTPNotFound()
        if name in {"index.html", "lobby.html"}:
            page = static_text(name)
            if name == "index.html":
                page = mark_embed(request, page)
            path = "/watch" if lobby and name == "index.html" else "/"
            return web.Response(
                text=version_assets(
                    page.replace("<!-- public-sharing-url -->", sharing_tags(path))
                ),
                content_type="text/html",
                headers={"Cache-Control": "no-cache"},
            )
        return await static_file(request, STATIC / name)

    app.cleanup_ctx.append(lifespan)
    app.router.add_get("/lobby/status", lobby_state)
    app.router.add_post("/lobby/queue", queue_match)
    app.router.add_post("/lobby/refresh", refresh_replays)
    app.router.add_get("/timelines/{timeline_id}/manifest", timeline_manifest)
    app.router.add_get("/timelines/{timeline_id}/bootstrap", timeline_bootstrap)
    app.router.add_get("/timelines/{timeline_id}/chunks/{index}", timeline_chunk)
    app.router.add_post("/clips", create_clip)
    app.router.add_get("/clips/{clip_id}/data", clip_data)
    app.router.add_get("/clips/{clip_id}", clip_page)
    app.router.add_get("/embed/{match_id}", embed_match)
    app.router.add_get("/watch/{timeline_id}", watch_page)
    app.router.add_get("/watch", watch_page)
    app.router.add_get("/status", status)
    app.router.add_get("/", file)
    app.router.add_get("/{name}", file)
    return app
