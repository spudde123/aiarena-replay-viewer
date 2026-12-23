"""StarCraft II replay viewer: progressive chunked VOD over AI Arena, local files, or demo."""

import argparse
import logging
import os
import re
import stat
from collections.abc import Sequence
from pathlib import Path
from urllib.parse import urlsplit

from aiohttp import web
from dotenv import load_dotenv

from .arena import DEFAULT_CACHE_MB, ArenaClient
from .baker import (
    BAKE_STEPS,
    DEFAULT_BAKE_STEP,
    DEFAULT_BAKE_TIMEOUT,
    SingleMatchRunner,
)
from .demo import populate_demo_timeline
from .lobby import Lobby
from .local_replays import LocalLobby, LocalReplays
from .sc2_adapter import SC2Adapter
from .server import ReplayAccessLogger, create_app
from .timeline import DEFAULT_TIMELINE_CACHE_MB, TimelineStore

MAX_ENGINE_LOGS = 50


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(description=__doc__)
    commands = parser.add_subparsers(dest="command", title="commands")
    descriptions = {
        "arena": "Shared AI Arena bake queue and cached match library",
        "local": "Bake a local replay file, or browse/bake files from a folder lobby",
        "demo": "Synthetic multi-chunk demo; no SC2 installation or replay required",
    }
    for name, description in descriptions.items():
        command = commands.add_parser(name, help=description, description=description)
        if name == "local":
            command.add_argument(
                "path", type=Path, help="Replay file or folder of .SC2Replay files"
            )
        command.add_argument(
            "--host", default="127.0.0.1", help="Listening address (default: 127.0.0.1)"
        )
        command.add_argument(
            "--port", type=int, default=8080, help="HTTP port (default: 8080)"
        )
        command.add_argument(
            "--public-origin",
            help="External origin behind a reverse proxy, without a trailing slash",
        )
        command.add_argument(
            "--embed-origin",
            action="append",
            default=[],
            metavar="ORIGIN",
            help="Origin allowed to frame the viewer (repeatable; default: none)",
        )
        if name == "demo":
            continue
        command.add_argument(
            "--sc2",
            type=Path,
            default=os.environ.get("SC2PATH"),
            help="SC2 installation directory (default: SC2PATH)",
        )
        command.add_argument(
            "--data-dir",
            type=Path,
            default=Path("data"),
            help="Baked timelines, clips, logs and arena replay cache (default: data)",
        )
        command.add_argument(
            "--map", dest="map_path", type=Path, help="Optional local map override"
        )
        command.add_argument(
            "--player",
            type=int,
            default=0,
            help="0 = all-player observer; positive IDs restrict reported units (default: 0)",
        )
        command.add_argument(
            "--bake-step",
            type=int,
            default=DEFAULT_BAKE_STEP,
            help="Game loops between baked captures: 1, 2, 4, 8, or 16 (default: 8)",
        )
        command.add_argument(
            "--timeline-cache-mb",
            type=int,
            default=DEFAULT_TIMELINE_CACHE_MB,
            help="LRU disk cache threshold for baked timelines in decimal MB (default: 500)",
        )
        command.add_argument(
            "--bake-timeout-seconds",
            type=int,
            default=DEFAULT_BAKE_TIMEOUT,
            help="Wall-clock timeout for processing one replay (default: 900)",
        )
        if name == "arena":
            command.add_argument(
                "--replay-cache-mb",
                type=int,
                default=DEFAULT_CACHE_MB,
                help="Decimal-MB pruning threshold for raw .SC2Replay files (default: 200)",
            )
    return parser


_HOST_RE = re.compile(r"^[A-Za-z0-9]([A-Za-z0-9.-]*[A-Za-z0-9])?$")
_IPV6_RE = re.compile(r"^[0-9A-Fa-f:]+$")


def _valid_origin(value: str) -> bool:
    if not value or any(ch.isspace() or ch in ";,'\"\\" for ch in value):
        return False
    origin = urlsplit(value)
    try:
        origin_port = origin.port
    except ValueError:
        return False
    host = origin.hostname or ""
    if (
        origin.scheme not in {"http", "https"}
        or not host
        or not (_HOST_RE.fullmatch(host) or _IPV6_RE.fullmatch(host))
        or "@" in origin.netloc
        or origin.path
        or origin.query
        or origin.fragment
        or origin.username is not None
        or origin.password is not None
        or (origin_port is not None and not 1 <= origin_port <= 65535)
    ):
        return False
    return True


def _prune_logs(log_dir: Path, keep: int = MAX_ENGINE_LOGS) -> None:
    entries = []
    for path in log_dir.glob("*.log"):
        try:
            info = path.lstat()
        except FileNotFoundError:
            continue
        if stat.S_ISREG(info.st_mode):
            entries.append((info.st_mtime_ns, path.name, path))
    if len(entries) <= keep:
        return
    entries.sort()
    for _, _, old in entries[:-keep]:
        old.unlink(missing_ok=True)


def main(argv: Sequence[str] | None = None) -> None:
    load_dotenv(Path.cwd() / ".env")
    parser = build_parser()
    args = parser.parse_args(argv)
    if args.command is None:
        parser.print_help()
        return
    if not 1 <= args.port <= 65535:
        parser.error("--port must be 1..65535")
    if args.public_origin and not _valid_origin(args.public_origin):
        parser.error(
            "--public-origin must be an origin, e.g. https://replays.example.com"
        )
    for embed_origin in args.embed_origin:
        if not _valid_origin(embed_origin):
            parser.error("--embed-origin must be an origin, e.g. https://pi.example")
    catalog = None
    path = None
    secret = end_secret = ""
    if args.command != "demo":
        if args.bake_step not in BAKE_STEPS:
            parser.error("--bake-step must be one of 1, 2, 4, 8, 16")
        if not 0 <= args.player <= 16:
            parser.error("--player must be 0..16")
        if args.timeline_cache_mb <= 0:
            parser.error("--timeline-cache-mb must be positive")
        if args.bake_timeout_seconds <= 0:
            parser.error("--bake-timeout-seconds must be positive")
        if not args.sc2:
            parser.error(f"{args.command} requires --sc2 (or SC2PATH)")
    if args.command == "arena":
        if args.replay_cache_mb <= 0:
            parser.error("--replay-cache-mb must be positive")
        secret = os.environ.get("SECRET_WORD", "").strip()
        if not secret or secret.isdecimal() or len(secret) > 512:
            parser.error(
                "Set SECRET_WORD to a nonnumeric secret of 1..512 characters in .env or the environment"
            )
        end_secret = os.environ.get("END_MATCH_SECRET_WORD", "").strip()
        if end_secret and (
            end_secret.isdecimal() or len(end_secret) > 512 or end_secret == secret
        ):
            parser.error(
                "END_MATCH_SECRET_WORD must be nonnumeric, at most 512 characters, and different from SECRET_WORD"
            )
    elif args.command == "local":
        try:
            path = args.path.expanduser().resolve(strict=True)
            if path.is_dir():
                catalog = LocalReplays(path)
            elif not path.is_file():
                raise ValueError("Path must be a regular replay file or directory")
        except (OSError, ValueError, RuntimeError) as exc:
            parser.error(f"Cannot open local replay path: {exc}")

    logging.basicConfig(level=logging.INFO)
    if args.command != "demo":
        try:
            from loguru import logger
        except ImportError:
            pass
        else:
            logger.remove()
            logger.add(lambda message: print(message, end=""), level="WARNING")

    lobby = None
    runner = None
    default_timeline = None
    clip_dir = None
    if args.command == "demo":
        store = TimelineStore(None)
        populate_demo_timeline(store, "demo")
        default_timeline = "demo"
    else:
        directory = args.data_dir.expanduser().resolve()
        clip_dir = directory / "clips"
        log_dir = directory / "logs"
        log_dir.mkdir(parents=True, exist_ok=True)
        store = TimelineStore(
            directory / "timelines",
            cache_limit_bytes=args.timeline_cache_mb * 1_000_000,
        )

        def adapter_factory(replay_path: Path, replay_id: str) -> SC2Adapter:
            _prune_logs(log_dir)
            return SC2Adapter(
                args.sc2,
                replay_path,
                player=args.player,
                map_path=args.map_path,
                engine_log=log_dir / f"{replay_id}.log",
            )

        if args.command == "arena":
            lobby = Lobby(
                ArenaClient(
                    directory / "replays",
                    os.environ.get("AI_ARENA_TOKEN", ""),
                    cache_limit_bytes=args.replay_cache_mb * 1_000_000,
                ),
                adapter_factory,
                store,
                secret,
                end_match_secret_word=end_secret,
                step=args.bake_step,
                player=args.player,
                bake_timeout=args.bake_timeout_seconds,
            )
        elif catalog is not None:
            lobby = LocalLobby(
                catalog,
                adapter_factory,
                store,
                step=args.bake_step,
                player=args.player,
                bake_timeout=args.bake_timeout_seconds,
            )
        else:
            assert path is not None
            runner = SingleMatchRunner(
                path,
                adapter_factory,
                store,
                step=args.bake_step,
                player=args.player,
                bake_timeout=args.bake_timeout_seconds,
            )
    web.run_app(
        create_app(
            store=store,
            lobby=lobby,
            runner=runner,
            default_timeline=default_timeline,
            public_origin=args.public_origin,
            frame_ancestors=args.embed_origin,
            clip_dir=clip_dir,
        ),
        host=args.host,
        port=args.port,
        access_log_class=ReplayAccessLogger,
    )


if __name__ == "__main__":
    main()
