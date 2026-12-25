"""Chunked, compressed, LRU-cached match timelines for progressive VOD playback."""

import gzip
import hashlib
import json
import logging
import os
import re
import secrets
import shutil
import stat
import time
import zlib
from pathlib import Path

from .codec import (
    CHUNK_LOOPS,
    TIMELINE_VERSION,
    ChunkBuilder,
    EncodedChunk,
    decode_binary_chunk,
    encode_compact_detail,
    slice_compact_frames,
    trim_replay_export,
)

__all__ = [
    "CHUNK_LOOPS",
    "DEFAULT_TIMELINE_CACHE_MB",
    "TIMELINE_ID_RE",
    "TIMELINE_VERSION",
    "ChunkBuilder",
    "EncodedChunk",
    "TimelineStore",
    "arena_timeline_id",
    "decode_binary_chunk",
    "encode_compact_detail",
    "local_timeline_id",
    "valid_timeline_id",
]

log = logging.getLogger(__name__)

DEFAULT_TIMELINE_CACHE_MB = 500
TIMELINE_ID_RE = re.compile(r"[A-Za-z0-9_-]{1,64}")


def valid_timeline_id(value: str) -> str:
    if not isinstance(value, str) or not TIMELINE_ID_RE.fullmatch(value):
        raise FileNotFoundError("Invalid timeline ID")
    return value


def arena_timeline_id(match_id: str, step: int, player: int) -> str:
    return f"a{match_id}_s{step}_p{player}"


def local_timeline_id(path: Path, step: int, player: int) -> str:
    info = path.stat()
    hasher = hashlib.sha256()
    hasher.update(path.name.encode("utf-8", errors="surrogateescape"))
    hasher.update(f":{info.st_size}:{info.st_mtime_ns}".encode())
    with path.open("rb") as stream:
        hasher.update(stream.read(65536))
    return f"l{hasher.hexdigest()[:20]}_s{step}_p{player}"


def _atomic_write_bytes(path: Path, payload: bytes) -> int:
    temporary = path.with_name(f".{path.name}.{secrets.token_hex(6)}.tmp")
    try:
        temporary.write_bytes(payload)
        os.replace(temporary, path)
    finally:
        temporary.unlink(missing_ok=True)
    return len(payload)


def _gzip_json(obj) -> bytes:
    raw = json.dumps(obj, separators=(",", ":"), allow_nan=False).encode("utf-8")
    return gzip.compress(raw, compresslevel=6)


def _dir_size(path: Path) -> int:
    total = 0
    for child in path.iterdir():
        try:
            info = child.lstat()
        except FileNotFoundError:
            continue
        if stat.S_ISREG(info.st_mode):
            total += info.st_size
    return total


class TimelineStore:
    """Manages baked chunked timelines on disk (with LRU eviction) or in memory."""

    def __init__(
        self,
        root: Path | None,
        *,
        cache_limit_bytes: int = DEFAULT_TIMELINE_CACHE_MB * 1_000_000,
    ):
        if type(cache_limit_bytes) is not int or cache_limit_bytes <= 0:
            raise ValueError("Timeline cache threshold must be a positive byte count")
        self.root = Path(root) if root is not None else None
        self.cache_limit_bytes = cache_limit_bytes
        self.entries: dict[str, dict] = {}
        self._dirty_access: set[str] = set()
        self._mem_bootstrap: dict[str, bytes] = {}
        self._mem_chunks: dict[str, dict[int, bytes]] = {}

    def scan(self) -> int:
        """Load ready cached timelines from disk and delete incomplete leftovers."""
        if self.root is None:
            return len(self.entries)
        self.root.mkdir(parents=True, exist_ok=True)
        loaded = 0
        for child in list(self.root.iterdir()):
            if child.is_symlink() or not child.is_dir():
                continue
            tid = child.name
            if not TIMELINE_ID_RE.fullmatch(tid):
                continue
            meta_file = child / "meta.json"
            bootstrap_file = child / "bootstrap.json.gz"
            try:
                meta = json.loads(meta_file.read_text(encoding="utf-8"))
                if (
                    not isinstance(meta, dict)
                    or meta.get("version") != TIMELINE_VERSION
                    or meta.get("timeline_id") != tid
                    or meta.get("status") != "ready"
                    or not bootstrap_file.is_file()
                    or not isinstance(meta.get("chunks"), list)
                    or not meta["chunks"]
                ):
                    shutil.rmtree(child, ignore_errors=True)
                    continue
                if not all(
                    (child / f"chunk-{c['index']:04d}.bin.gz").is_file()
                    for c in meta["chunks"]
                ):
                    shutil.rmtree(child, ignore_errors=True)
                    continue
                meta["size_bytes"] = _dir_size(child)
                self.entries[tid] = meta
                loaded += 1
            except (OSError, ValueError, KeyError, TypeError):
                shutil.rmtree(child, ignore_errors=True)
        self._prune_lru()
        return loaded

    def _dir(self, timeline_id: str) -> Path:
        assert self.root is not None
        valid_timeline_id(timeline_id)
        return self.root / timeline_id

    def begin_bake(
        self,
        timeline_id: str,
        *,
        match_id: str | None,
        label: str,
        source: str,
        step: int,
        player: int,
        terrain,
        replay_data,
        duration_loops: int = 0,
    ) -> dict:
        valid_timeline_id(timeline_id)
        now = time.time()
        replay_meta = replay_data.metadata() if replay_data else None
        replay_export = replay_data.export_timeline() if replay_data else None
        effective_duration = max(
            duration_loops,
            replay_data.duration_loops if replay_data else 0,
        )
        bootstrap = {
            "version": TIMELINE_VERSION,
            "timeline_id": timeline_id,
            "source": "demo" if source == "demo" else "sc2",
            "step": step,
            "terrain": {"session_id": timeline_id, **terrain.public()},
            "replay": replay_export,
        }
        bootstrap_gz = _gzip_json(bootstrap)
        meta = {
            "version": TIMELINE_VERSION,
            "timeline_id": timeline_id,
            "match_id": match_id,
            "label": label,
            "source": source,
            "status": "baking",
            "error": None,
            "step": step,
            "player": player,
            "created_at": now,
            "last_accessed": now,
            "duration_loops": effective_duration,
            "buffered_loops": 0,
            "frame_count": 0,
            "size_bytes": len(bootstrap_gz),
            "replay": replay_meta,
            "chunks": [],
        }
        if self.root is None:
            self._mem_bootstrap[timeline_id] = bootstrap_gz
            self._mem_chunks[timeline_id] = {}
        else:
            directory = self._dir(timeline_id)
            shutil.rmtree(directory, ignore_errors=True)
            directory.mkdir(parents=True, exist_ok=True)
            _atomic_write_bytes(directory / "bootstrap.json.gz", bootstrap_gz)
            _atomic_write_bytes(
                directory / "meta.json",
                json.dumps(meta, ensure_ascii=False).encode("utf-8"),
            )
            meta["size_bytes"] = _dir_size(directory)
        self.entries[timeline_id] = meta
        return meta

    def append_chunk(self, timeline_id: str, chunk: EncodedChunk) -> dict:
        meta = self.entries[timeline_id]
        index = chunk.index
        payload = gzip.compress(chunk.payload, compresslevel=6)
        chunk_summary = {
            "index": index,
            "start_loop": chunk.start_loop,
            "end_loop": chunk.end_loop,
            "frames": chunk.frame_count,
            "first_frame_id": chunk.first_frame_id,
            "last_frame_id": chunk.last_frame_id,
        }
        if self.root is None:
            self._mem_chunks[timeline_id][index] = payload
        else:
            directory = self._dir(timeline_id)
            _atomic_write_bytes(directory / f"chunk-{index:04d}.bin.gz", payload)
        meta["chunks"].append(chunk_summary)
        meta["buffered_loops"] = max(meta["buffered_loops"], chunk.end_loop)
        meta["duration_loops"] = max(meta["duration_loops"], chunk.end_loop)
        meta["frame_count"] += chunk.frame_count
        meta["size_bytes"] += len(payload)
        return meta

    def finish_bake(self, timeline_id: str) -> dict:
        meta = self.entries[timeline_id]
        meta["status"] = "ready"
        meta["duration_loops"] = max(meta["duration_loops"], meta["buffered_loops"])
        meta["last_accessed"] = time.time()
        self._dirty_access.discard(timeline_id)
        if self.root is not None:
            directory = self._dir(timeline_id)
            _atomic_write_bytes(
                directory / "meta.json",
                json.dumps(meta, ensure_ascii=False).encode("utf-8"),
            )
            meta["size_bytes"] = _dir_size(directory)
            self._prune_lru(protect={timeline_id})
        return meta

    def abort_bake(self, timeline_id: str) -> None:
        self.entries.pop(timeline_id, None)
        self._dirty_access.discard(timeline_id)
        self._mem_bootstrap.pop(timeline_id, None)
        self._mem_chunks.pop(timeline_id, None)
        if self.root is not None:
            with_dir = self._dir(timeline_id)
            shutil.rmtree(with_dir, ignore_errors=True)

    def _prune_lru(self, protect: set[str] | None = None) -> int:
        if self.root is None:
            return 0
        protect = protect or set()
        ready = [
            meta for tid, meta in self.entries.items() if meta["status"] == "ready"
        ]
        total = sum(m["size_bytes"] for m in ready)
        if total <= self.cache_limit_bytes:
            return 0
        candidates = sorted(
            (m for m in ready if m["timeline_id"] not in protect),
            key=lambda m: (m.get("last_accessed", 0), m["timeline_id"]),
        )
        removed = 0
        for meta in candidates:
            if total <= self.cache_limit_bytes:
                break
            tid = meta["timeline_id"]
            shutil.rmtree(self._dir(tid), ignore_errors=True)
            self.entries.pop(tid, None)
            total -= meta["size_bytes"]
            removed += 1
        if removed:
            log.info(
                "Timeline cache above %s bytes; evicted %s least-recently-used matches",
                self.cache_limit_bytes,
                removed,
            )
        return removed

    def get(self, timeline_id: str) -> dict | None:
        try:
            valid_timeline_id(timeline_id)
        except FileNotFoundError:
            return None
        return self.entries.get(timeline_id)

    def find_by_match(self, match_id: str, *, step: int, player: int) -> dict | None:
        for meta in self.entries.values():
            if (
                meta.get("match_id") == match_id
                and meta.get("step") == step
                and meta.get("player") == player
                and meta.get("status") in {"baking", "ready"}
            ):
                return meta
        return None

    def touch(self, timeline_id: str) -> None:
        meta = self.entries.get(timeline_id)
        if meta is not None:
            meta["last_accessed"] = time.time()
            if self.root is not None and meta.get("status") == "ready":
                self._dirty_access.add(timeline_id)

    def flush_access(self) -> None:
        if self.root is None or not self._dirty_access:
            return
        pending = list(self._dirty_access)
        self._dirty_access.clear()
        for tid in pending:
            meta = self.entries.get(tid)
            if meta is None or meta.get("status") != "ready":
                continue
            directory = self._dir(tid)
            if not directory.is_dir():
                continue
            try:
                _atomic_write_bytes(
                    directory / "meta.json",
                    json.dumps(meta, ensure_ascii=False).encode("utf-8"),
                )
            except OSError:
                log.debug("Could not persist last_accessed for %s", tid, exc_info=True)

    def list_public(self) -> list[dict]:
        items = sorted(
            self.entries.values(),
            key=lambda m: (m["status"] != "baking", -m.get("created_at", 0)),
        )
        result = []
        for meta in items:
            replay = meta.get("replay") or {}
            result.append(
                {
                    "timeline_id": meta["timeline_id"],
                    "match_id": meta.get("match_id"),
                    "label": meta.get("label"),
                    "source": meta.get("source"),
                    "status": meta["status"],
                    "step": meta["step"],
                    "duration_loops": meta["duration_loops"],
                    "buffered_loops": meta["buffered_loops"],
                    "chunks": len(meta["chunks"]),
                    "size_bytes": meta["size_bytes"],
                    "created_at": meta["created_at"],
                    "map_name": replay.get("map_name"),
                    "participants": replay.get("participants") or [],
                    "url": f"/watch/{meta['timeline_id']}",
                }
            )
        return result

    def bootstrap_bytes(self, timeline_id: str) -> bytes | Path:
        valid_timeline_id(timeline_id)
        if timeline_id not in self.entries:
            raise FileNotFoundError("Timeline not found")
        if self.root is None:
            return self._mem_bootstrap[timeline_id]
        path = self._dir(timeline_id) / "bootstrap.json.gz"
        if not path.is_file():
            raise FileNotFoundError("Timeline bootstrap missing")
        return path

    def chunk_bytes(self, timeline_id: str, index: int) -> bytes | Path:
        valid_timeline_id(timeline_id)
        meta = self.entries.get(timeline_id)
        if meta is None or index < 0 or index >= len(meta["chunks"]):
            raise FileNotFoundError("Chunk not found")
        if self.root is None:
            return self._mem_chunks[timeline_id][index]
        path = self._dir(timeline_id) / f"chunk-{index:04d}.bin.gz"
        if not path.is_file():
            raise FileNotFoundError("Chunk file missing")
        return path

    def read_bootstrap(self, timeline_id: str) -> dict:
        source = self.bootstrap_bytes(timeline_id)
        raw = source.read_bytes() if isinstance(source, Path) else source
        try:
            return json.loads(gzip.decompress(raw))
        except (OSError, EOFError, zlib.error, ValueError) as exc:
            raise ValueError("Corrupt timeline bootstrap") from exc

    def read_chunk(
        self,
        timeline_id: str,
        index: int,
        *,
        type_names: dict[int, str] | None = None,
    ) -> dict:
        source = self.chunk_bytes(timeline_id, index)
        raw = source.read_bytes() if isinstance(source, Path) else source
        try:
            return decode_binary_chunk(gzip.decompress(raw), type_names=type_names)
        except (OSError, EOFError, zlib.error, ValueError) as exc:
            raise ValueError("Corrupt timeline chunk") from exc

    def slice_clip(self, timeline_id: str, frame_id: int, seconds: int, camera) -> dict:
        from .clips import validate_camera

        validated_camera = validate_camera(camera)
        meta = self.get(timeline_id)
        if meta is None or not meta["chunks"]:
            raise ValueError("Timeline is unavailable")
        # Locate chunk containing frame_id
        end_chunk_idx = None
        for c in meta["chunks"]:
            if c["first_frame_id"] <= frame_id <= c["last_frame_id"]:
                end_chunk_idx = c["index"]
                break
        if end_chunk_idx is None:
            raise ValueError("That capture is no longer available; try again")
        bootstrap = self.read_bootstrap(timeline_id)
        type_names = {
            t[0]: t[1] for t in (bootstrap.get("terrain") or {}).get("types", ())
        }
        end_chunk = self.read_chunk(timeline_id, end_chunk_idx, type_names=type_names)
        end_raw = next(
            (f for f in end_chunk["frames"] if f["frame_id"] == frame_id), None
        )
        if end_raw is None:
            raise ValueError("That capture is no longer available; try again")
        end_loop = end_raw["game_loop"]
        start_loop = end_loop - seconds * 22.4

        source_chunks: list[dict] = []
        for c in meta["chunks"]:
            if c["index"] > end_chunk_idx:
                break
            if c["end_loop"] < start_loop:
                continue
            source_chunks.append(
                end_chunk
                if c["index"] == end_chunk_idx
                else self.read_chunk(timeline_id, c["index"], type_names=type_names)
            )
        clip_frames = slice_compact_frames(
            source_chunks, start_loop, end_loop, frame_id
        )
        if not clip_frames:
            raise ValueError("No tactical captures available")

        return {
            "version": 2,
            "created_at": time.time(),
            "timeline_id": timeline_id,
            "source": bootstrap.get("source") or meta.get("source") or "sc2",
            "camera": validated_camera,
            "terrain": bootstrap["terrain"],
            "replay": trim_replay_export(bootstrap.get("replay"), start_loop, end_loop),
            "chunk": {
                "version": TIMELINE_VERSION,
                "details_format": "compact-v1",
                "index": 0,
                "start_loop": clip_frames[0]["game_loop"],
                "end_loop": clip_frames[-1]["game_loop"],
                "frames": clip_frames,
            },
            "duration": (clip_frames[-1]["game_loop"] - clip_frames[0]["game_loop"])
            / 22.4,
        }
