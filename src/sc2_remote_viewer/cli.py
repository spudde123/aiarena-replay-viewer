"""Shared StarCraft II replay viewer: AI Arena, local replays, or a synthetic demo."""

import argparse
import logging
import os
import stat
from collections.abc import Sequence
from pathlib import Path

from aiohttp import web
from dotenv import load_dotenv

from .arena import DEFAULT_CACHE_MB, ArenaClient
from .lobby import Lobby
from .local_replays import LocalLobby, LocalReplays
from .sc2_adapter import SC2Adapter
from .server import ReplayAccessLogger, create_app
from .session import Session


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(description=__doc__)
    commands = parser.add_subparsers(dest="command", title="commands")
    descriptions = {
        "arena": "Shared AI Arena lobby with replay cache and waiting queue",
        "local": "Play a local replay file, or choose files from a folder lobby",
        "demo": "Synthetic scene; no SC2 installation or replay required",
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
            "--port", type=int, default=8080, help="HTTP/WebSocket port (default: 8080)"
        )
        command.add_argument(
            "--public-origin",
            help="External origin behind a reverse proxy, without a trailing slash",
        )
        command.add_argument(
            "--max-viewers",
            type=int,
            default=100,
            help="Maximum simultaneous viewers, 1..1000 (default: 100)",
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
            help="Engine logs and, for arena, replay cache (default: data)",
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
            "--fps",
            type=int,
            default=25,
            help="Raw capture/control tick rate, 1..60 (default: 25)",
        )
        command.add_argument(
            "--pause-timeout-seconds",
            type=int,
            default=120,
            help="Resume at 1x after this continuous pause (default: 120)",
        )
        command.add_argument(
            "--max-match-seconds",
            type=int,
            default=3600,
            help="Wall-clock playback limit, including pauses (default: 3600)",
        )
        if name == "arena":
            command.add_argument(
                "--replay-cache-mb",
                type=int,
                default=DEFAULT_CACHE_MB,
                help="Decimal-MB pruning threshold, not a hard quota (default: 200)",
            )
    return parser


MAX_ENGINE_LOGS = 50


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
    if not 1 <= args.max_viewers <= 1000:
        parser.error("--max-viewers must be 1..1000")
    if args.public_origin:
        from urllib.parse import urlsplit

        origin = urlsplit(args.public_origin)
        try:
            origin_port = origin.port
        except ValueError:
            origin_port = -1
        if (
            origin.scheme not in {"http", "https"}
            or not origin.hostname
            or "@" in origin.netloc
            or origin.path
            or origin.query
            or origin.fragment
            or origin.username is not None
            or origin.password is not None
            or (origin_port is not None and not 1 <= origin_port <= 65535)
        ):
            parser.error(
                "--public-origin must be an origin, e.g. https://replays.example.com"
            )
    catalog = None
    path = None
    secret = end_secret = ""
    if args.command != "demo":
        if not 1 <= args.fps <= 60 or not 0 <= args.player <= 16:
            parser.error("fps must be 1..60 and player 0..16")
        if args.pause_timeout_seconds <= 0 or args.max_match_seconds <= 0:
            parser.error("Playback time limits must be positive seconds")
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
    session = None
    clip_dir = None
    if args.command == "demo":
        session = Session()
    else:
        directory = args.data_dir.expanduser().resolve()
        clip_dir = directory / "clips"
        log_dir = directory / "logs"
        log_dir.mkdir(parents=True, exist_ok=True)

        def factory(path: Path, replay_id: str) -> Session:
            _prune_logs(log_dir)
            return Session(
                fps=args.fps,
                pause_timeout=args.pause_timeout_seconds,
                max_duration=args.max_match_seconds,
                adapter=SC2Adapter(
                    args.sc2,
                    path,
                    player=args.player,
                    map_path=args.map_path,
                    engine_log=log_dir / f"{replay_id}.log",
                ),
            )

        if args.command == "arena":
            lobby = Lobby(
                ArenaClient(
                    directory / "replays",
                    os.environ.get("AI_ARENA_TOKEN", ""),
                    cache_limit_bytes=args.replay_cache_mb * 1_000_000,
                ),
                factory,
                secret,
                end_match_secret_word=end_secret,
            )
        elif catalog is not None:
            lobby = LocalLobby(catalog, factory)
        else:
            assert path is not None
            session = factory(path, "local")
    web.run_app(
        create_app(
            session,
            lobby=lobby,
            public_origin=args.public_origin,
            max_viewers=args.max_viewers,
            clip_dir=clip_dir,
        ),
        host=args.host,
        port=args.port,
        access_log_class=ReplayAccessLogger,
    )


if __name__ == "__main__":
    main()
