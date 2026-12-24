"""Read-only local replay catalog with explicit shared-lobby rescans."""

import asyncio
import hashlib
import os
from pathlib import Path
from stat import S_ISREG

from .baker import DEFAULT_BAKE_STEP, DEFAULT_BAKE_TIMEOUT
from .lobby import Lobby
from .timeline import TimelineStore, local_timeline_id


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
        with os.scandir(self.directory) as listing:
            for entry in listing:
                if not entry.name.lower().endswith(".sc2replay"):
                    continue
                try:
                    info = entry.stat(follow_symlinks=False)
                except FileNotFoundError:
                    continue  # A file may disappear during a scan.
                if S_ISREG(info.st_mode):
                    entries.append(
                        (-info.st_mtime_ns, entry.name.casefold(), entry.name)
                    )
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

    def _check_available(self, path: Path) -> bool:
        try:
            return (
                not path.is_symlink()
                and path.is_file()
                and path.resolve(strict=True).parent == self.directory
            )
        except OSError:
            return False

    async def resolve(self, value: object) -> Path:
        key = self.validate_id(value)
        path = self.directory / self.files[key]
        if not await asyncio.to_thread(self._check_available, path):
            raise ValueError("Replay is no longer available; refresh the file list")
        return path


class LocalLobby(Lobby):
    def __init__(
        self,
        catalog: LocalReplays,
        adapter_factory,
        store: TimelineStore,
        *,
        step: int = DEFAULT_BAKE_STEP,
        player: int = 0,
        bake_timeout: float = DEFAULT_BAKE_TIMEOUT,
    ):
        super().__init__(
            catalog,
            adapter_factory,
            store,
            "",
            id_validator=catalog.validate_id,
            step=step,
            player=player,
            bake_timeout=bake_timeout,
        )
        self.removed_names: dict[str, str] = {}

    def _timeline_id_for(self, match_key: str, path: Path) -> str:
        return local_timeline_id(path, self.step, self.player)

    def _label_for(self, match_key: str, path: Path) -> str:
        return path.name

    def _source_name(self) -> str:
        return "local"

    def _find_cached(self, match_key: str) -> dict | None:
        name = self.arena.files.get(match_key)
        if not name:
            return None
        path = self.arena.directory / name
        if not self.arena._check_available(path):
            return None
        try:
            tid = local_timeline_id(path, self.step, self.player)
        except OSError:
            return None
        existing = self.store.get(tid)
        if existing is not None and existing.get("status") in {"baking", "ready"}:
            return existing
        return None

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
