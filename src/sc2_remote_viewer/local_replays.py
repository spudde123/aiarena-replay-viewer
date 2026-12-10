"""Read-only local replay catalog with explicit shared-lobby rescans."""

import asyncio
import hashlib
from pathlib import Path
from stat import S_ISREG

from .lobby import Lobby


class LocalReplays:
    def __init__(self, directory: Path):
        self.directory = directory.expanduser().resolve(strict=True)
        if not self.directory.is_dir():
            raise ValueError("Replay folder must be a directory")
        self.files = self.scan()

    def scan(self) -> dict[str, str]:
        if (
            self.directory.resolve(strict=True) != self.directory
            or not self.directory.is_dir()
        ):
            raise ValueError("Configured replay folder is unavailable")
        files = {}
        entries = []
        for path in self.directory.iterdir():
            if path.suffix.lower() != ".sc2replay":
                continue
            try:
                info = path.lstat()
            except FileNotFoundError:
                continue  # A file may disappear during a scan.
            if S_ISREG(info.st_mode):
                entries.append((-info.st_mtime_ns, path.name.casefold(), path.name))
        for _, _, name in sorted(entries):
            key = hashlib.sha256(
                name.encode("utf-8", errors="surrogateescape")
            ).hexdigest()[:32]
            files[key] = name
        return files

    def validate_id(self, value: object) -> str:
        if not isinstance(value, str) or value not in self.files:
            raise ValueError("Choose a replay from the local file list")
        return value

    def public(self) -> list[dict[str, str]]:
        return [{"id": key, "name": name} for key, name in self.files.items()]

    async def start(self):
        pass

    async def close(self):
        pass

    async def resolve(self, value: object) -> Path:
        key = self.validate_id(value)
        path = self.directory / self.files[key]
        try:
            available = (
                not path.is_symlink()
                and path.is_file()
                and path.resolve(strict=True).parent == self.directory
            )
        except OSError:
            available = False
        if not available:
            raise ValueError("Replay is no longer available; refresh the file list")
        return path


class LocalLobby(Lobby):
    def __init__(self, catalog: LocalReplays, session_factory):
        super().__init__(catalog, session_factory, "", id_validator=catalog.validate_id)
        self.removed_names: dict[str, str] = {}

    async def refresh_catalog(self):
        # Only filesystem metadata is read in the thread; publish atomically on this loop.
        files = await asyncio.to_thread(self.arena.scan)
        names = {**self.removed_names, **self.arena.files}
        referenced = {
            self.active,
            *self.queue,
            *(entry["match_id"] for entry in self.history),
        }
        self.removed_names = {
            key: names[key]
            for key in referenced
            if key is not None and key in names and key not in files
        }
        self.arena.files = files

    def public(self):
        return {
            **super().public(),
            "source": "local",
            "replays": self.arena.public(),
            "replay_names": self.removed_names.copy(),
        }
