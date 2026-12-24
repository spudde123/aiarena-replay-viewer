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
from bisect import bisect_right
from pathlib import Path

log = logging.getLogger(__name__)

TIMELINE_VERSION = 1
DEFAULT_TIMELINE_CACHE_MB = 500
CHUNK_LOOPS = 336  # ~15 game seconds per self-contained chunk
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


def _r3(value: float | None) -> float | None:
    if value is None:
        return None
    r = round(value, 3)
    return int(r) if r == int(r) else r


def _tri_encode(value: bool | None) -> int:
    return 0 if value is None else (2 if value else 1)


def _trim_trailing(values: list) -> list:
    while len(values) > 7 and values[-1] is None:
        values.pop()
    return values


def _encode_order(order) -> list:
    product = None
    if order.product is not None:
        p = order.product
        product = [p.id, p.name, p.kind, p.is_structure]
    tpos = None
    if order.target_position is not None:
        tp = order.target_position
        tpos = (
            [_r3(tp.x), _r3(tp.y)]
            if tp.z is None
            else [_r3(tp.x), _r3(tp.y), _r3(tp.z)]
        )
    row = [
        order.ability_id,
        order.name,
        _r3(order.progress),
        product,
        str(order.target_tag) if order.target_tag else None,
        order.target_name,
        tpos,
    ]
    while len(row) > 2 and row[-1] is None:
        row.pop()
    return row


def encode_compact_detail(
    unit, unit_row: tuple | list | None, type_names: dict[int, str] | None = None
) -> tuple:
    """Encode a Unit into a compact, position-deduplicated tuple for chunk storage."""
    tag = str(unit.tag)
    pid = unit.product.id
    name = (
        None
        if type_names is not None and type_names.get(pid) == unit.product.name
        else unit.product.name
    )
    v = unit.vitals
    vitals = (
        _r3(v.health),
        _r3(v.health_max),
        _r3(v.shield),
        _r3(v.shield_max),
        _r3(v.energy),
        _r3(v.energy_max),
    )
    bp = _r3(unit.build_progress)
    pos_val = None
    pos_is_none = unit.position is None
    if not pos_is_none:
        px = _r3(unit.position.x)
        py = _r3(unit.position.y)
        pz = _r3(unit.position.z)
        if unit_row is None or (
            unit_row[3] != px or unit_row[4] != py or unit_row[5] != pz
        ):
            pos_val = (px, py) if pz is None else (px, py, pz)
    loaded = unit.container_tag is not None
    can_focus = unit.focus_position is not None
    focus_transport = can_focus and loaded
    flags = (
        _tri_encode(unit.flying)
        | (_tri_encode(unit.burrowed) << 2)
        | (_tri_encode(unit.hallucination) << 4)
        | (64 if unit.product.is_structure else 0)
        | (128 if loaded else 0)
        | (256 if can_focus else 0)
        | (512 if focus_transport else 0)
        | (1024 if pos_is_none else 0)
        | (_tri_encode(unit.cloaked) << 11)
        | (_tri_encode(unit.detected) << 13)
    )
    upg = unit.upgrades
    upgrades = (
        0 if upg == (0, 0, 0) else (None if upg == (None, None, None) else tuple(upg))
    )
    harv = unit.harvesters
    harvesters = (
        0 if harv == (0, 0) else (None if harv == (None, None) else tuple(harv))
    )
    cargo = None if unit.cargo == (None, None) else tuple(unit.cargo)
    if unit.orders is None:
        orders = None
    elif not unit.orders:
        orders = 0
    else:
        orders = tuple(tuple(_encode_order(o)) for o in unit.orders)
    passengers = tuple(str(t) for t in unit.passengers) if unit.passengers else None
    row = [
        tag,
        unit.player_id,
        pid,
        name,
        vitals,
        bp,
        flags,
        upgrades,
        harvesters,
        cargo,
        orders,
        unit.omitted_orders or None,
        passengers,
        unit.omitted_passengers or None,
        str(unit.container_tag) if unit.container_tag else None,
        pos_val,
    ]
    return tuple(_trim_trailing(row))


class ChunkBuilder:
    """Encodes a ~15s sequence of captures into a self-contained chunk.

    Frame 0 is a full keyframe; frames 1..N store exact row-level deltas
    against the previous frame in this chunk so static neutrals, idle buildings,
    unchanged creep, and unchanged activity are not repeated.
    """

    def __init__(self, type_names: dict[int, str] | None = None):
        self._frames: list[dict] = []
        self._prev_units: dict[str, tuple] | None = None
        self._prev_details: dict[str, tuple] | None = None
        self._prev_creep = None
        self._prev_activity = None
        self._type_names = type_names
        self.start_loop: int | None = None
        self.end_loop: int | None = None

    def __len__(self) -> int:
        return len(self._frames)

    def add(self, frame_id: int, sample) -> None:
        if sample.scene is None:
            return
        loop = sample.game_loop
        if self.start_loop is None:
            self.start_loop = loop
        self.end_loop = loop

        units_map = {row[0]: row for row in sample.scene.units}
        creep = sample.scene.creep
        details_scene = sample.units
        details_available = bool(details_scene and details_scene.available)
        details_error = (
            details_scene.error
            if details_scene and not details_scene.available
            else (None if details_available else "Unit inspection unavailable")
        )
        omitted_details = details_scene.omitted_units if details_scene else 0
        type_names = self._type_names
        details_map = (
            {
                str(u.tag): encode_compact_detail(
                    u, units_map.get(str(u.tag)), type_names
                )
                for u in details_scene.units
            }
            if details_available
            else {}
        )
        activity_pub = (
            sample.activity.public(loop, frame_id) if sample.activity else None
        )
        # Strip per-frame loop/frame_id when checking activity equality so unchanged
        # production/inventory is not re-serialized every capture.
        activity_key = sample.activity

        entry: dict = {
            "frame_id": frame_id,
            "game_loop": loop,
            "omitted_units": sample.scene.omitted,
            "creep_available": creep is not None,
            "details_available": details_available,
            "details_error": details_error,
            "omitted_details": omitted_details,
        }

        if not self._frames:
            entry["units"] = list(sample.scene.units)
            entry["creep"] = creep.public_bits() if creep is not None else None
            entry["activity"] = activity_pub
            entry["details"] = list(details_map.values())
        else:
            prev_u = self._prev_units or {}
            set_u = [row for tag, row in units_map.items() if prev_u.get(tag) != row]
            del_u = [tag for tag in prev_u if tag not in units_map]
            entry["units_delta"] = {"set": set_u, "del": del_u}

            entry["creep"] = (
                creep.public_bits()
                if creep is not None and creep != self._prev_creep
                else None
            )

            if activity_key == self._prev_activity:
                entry["activity_unchanged"] = True
            else:
                entry["activity"] = activity_pub

            prev_d = self._prev_details or {}
            set_d = [val for tag, val in details_map.items() if prev_d.get(tag) != val]
            del_d = [tag for tag in prev_d if tag not in details_map]
            entry["details_delta"] = {"set": set_d, "del": del_d}

        self._prev_units = units_map
        self._prev_details = details_map
        self._prev_creep = creep
        self._prev_activity = activity_key
        self._frames.append(entry)

    def finish(self, index: int) -> dict:
        if not self._frames:
            raise ValueError("Cannot finish an empty chunk")
        chunk = {
            "version": TIMELINE_VERSION,
            "details_format": "compact-v1",
            "index": index,
            "start_loop": self.start_loop,
            "end_loop": self.end_loop,
            "frames": self._frames,
        }
        self._frames = []
        self._prev_units = None
        self._prev_details = None
        self._prev_creep = None
        self._prev_activity = None
        self.start_loop = None
        self.end_loop = None
        return chunk


def _detail_tag(item) -> str:
    return item["tag"] if isinstance(item, dict) else item[0]


def _activity_body(activity: dict | None) -> dict | None:
    if activity is None:
        return None
    return {k: v for k, v in activity.items() if k not in ("game_loop", "frame_id")}


def _trim_replay_export(
    replay_export: dict | None, start_loop: float, end_loop: int
) -> dict | None:
    """Keep only replay tracker/death/chat data relevant to [start_loop, end_loop]."""
    if replay_export is None:
        return None
    trimmed_timelines = {}
    for pid, samples in (replay_export.get("timelines") or {}).items():
        if not samples:
            trimmed_timelines[pid] = []
            continue
        loops = [s["sample_loop"] for s in samples]
        lo = max(0, bisect_right(loops, start_loop) - 1)
        hi = bisect_right(loops, end_loop)
        trimmed_timelines[pid] = samples[lo:hi]
    deaths = replay_export.get("deaths") or []
    if deaths:
        death_loops = [d[0] for d in deaths]
        d_lo = bisect_right(death_loops, start_loop - CHUNK_LOOPS)
        d_hi = bisect_right(death_loops, end_loop)
        trimmed_deaths = deaths[d_lo:d_hi]
    else:
        trimmed_deaths = []
    chat = replay_export.get("chat")
    if chat is not None:
        chat_loops = [c["game_loop"] for c in chat]
        c_hi = bisect_right(chat_loops, end_loop)
        trimmed_chat = chat[:c_hi]
    else:
        trimmed_chat = None
    return {
        **replay_export,
        "timelines": trimmed_timelines,
        "deaths": trimmed_deaths,
        "chat": trimmed_chat,
    }


def _slice_compact_frames(
    source_chunks: list[dict], start_loop: float, end_loop: int, end_frame_id: int
) -> list[dict]:
    """Slice compact-v1 source chunks into one self-contained clip chunk."""
    clip_frames: list[dict] = []
    units_map: dict[str, list] = {}
    details_map: dict[str, object] = {}
    creep = None
    activity = None
    prev_creep = None
    prev_activity_body = None
    prev_units: dict[str, list] | None = None
    prev_details: dict[str, object] | None = None
    prev_was_contiguous = False

    for chunk in source_chunks:
        prev_units = units_map
        prev_details = details_map
        for raw in chunk["frames"]:
            is_chunk_keyframe = "units" in raw
            if is_chunk_keyframe:
                units_map = {row[0]: row for row in raw["units"]}
            else:
                delta = raw["units_delta"]
                for tag in delta["del"]:
                    units_map.pop(tag, None)
                for row in delta["set"]:
                    units_map[row[0]] = row

            if raw.get("creep") is not None:
                creep = raw["creep"]
            elif not raw.get("creep_available", False):
                creep = None

            if not raw.get("activity_unchanged"):
                activity = raw.get("activity")

            if "details" in raw:
                details_map = {_detail_tag(d): d for d in raw["details"]}
            else:
                delta = raw["details_delta"]
                for tag in delta["del"]:
                    details_map.pop(tag, None)
                for item in delta["set"]:
                    details_map[_detail_tag(item)] = item

            loop = raw["game_loop"]
            fid = raw["frame_id"]
            if not (start_loop <= loop <= end_loop and fid <= end_frame_id):
                prev_was_contiguous = False
                continue

            entry: dict = {
                "frame_id": fid,
                "game_loop": loop,
                "omitted_units": raw.get("omitted_units", 0),
                "creep_available": bool(raw.get("creep_available", False)),
                "details_available": bool(raw.get("details_available", False)),
                "details_error": raw.get("details_error"),
                "omitted_details": raw.get("omitted_details", 0),
            }

            if not clip_frames:
                entry["units"] = list(units_map.values())
                entry["creep"] = creep
                entry["activity"] = (
                    {**activity, "game_loop": loop, "frame_id": fid}
                    if activity is not None
                    else None
                )
                entry["details"] = list(details_map.values())
                prev_activity_body = _activity_body(activity)
            elif prev_was_contiguous and not is_chunk_keyframe:
                entry["units_delta"] = raw["units_delta"]
                entry["details_delta"] = raw["details_delta"]
                entry["creep"] = raw.get("creep")
                if raw.get("activity_unchanged"):
                    entry["activity_unchanged"] = True
                else:
                    entry["activity"] = raw.get("activity")
                    prev_activity_body = _activity_body(activity)
            else:
                base_u = prev_units or {}
                entry["units_delta"] = {
                    "set": [r for t, r in units_map.items() if base_u.get(t) != r],
                    "del": [t for t in base_u if t not in units_map],
                }
                base_d = prev_details or {}
                entry["details_delta"] = {
                    "set": [d for t, d in details_map.items() if base_d.get(t) != d],
                    "del": [t for t in base_d if t not in details_map],
                }
                entry["creep"] = (
                    creep if creep is not None and creep != prev_creep else None
                )
                cur_activity_body = _activity_body(activity)
                if cur_activity_body == prev_activity_body:
                    entry["activity_unchanged"] = True
                else:
                    entry["activity"] = (
                        {**activity, "game_loop": loop, "frame_id": fid}
                        if activity is not None
                        else None
                    )
                    prev_activity_body = cur_activity_body

            prev_creep = creep
            prev_was_contiguous = True
            clip_frames.append(entry)
    return clip_frames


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
                    (child / f"chunk-{c['index']:04d}.json.gz").is_file()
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

    def append_chunk(self, timeline_id: str, chunk: dict) -> dict:
        meta = self.entries[timeline_id]
        index = chunk["index"]
        payload = _gzip_json(chunk)
        chunk_summary = {
            "index": index,
            "start_loop": chunk["start_loop"],
            "end_loop": chunk["end_loop"],
            "frames": len(chunk["frames"]),
            "first_frame_id": chunk["frames"][0]["frame_id"],
            "last_frame_id": chunk["frames"][-1]["frame_id"],
        }
        if self.root is None:
            self._mem_chunks[timeline_id][index] = payload
        else:
            directory = self._dir(timeline_id)
            _atomic_write_bytes(directory / f"chunk-{index:04d}.json.gz", payload)
        meta["chunks"].append(chunk_summary)
        meta["buffered_loops"] = max(meta["buffered_loops"], chunk["end_loop"])
        meta["duration_loops"] = max(meta["duration_loops"], chunk["end_loop"])
        meta["frame_count"] += len(chunk["frames"])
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
        path = self._dir(timeline_id) / f"chunk-{index:04d}.json.gz"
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

    def read_chunk(self, timeline_id: str, index: int) -> dict:
        source = self.chunk_bytes(timeline_id, index)
        raw = source.read_bytes() if isinstance(source, Path) else source
        try:
            return json.loads(gzip.decompress(raw))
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
        end_chunk = self.read_chunk(timeline_id, end_chunk_idx)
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
                else self.read_chunk(timeline_id, c["index"])
            )
        clip_frames = _slice_compact_frames(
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
            "replay": _trim_replay_export(
                bootstrap.get("replay"), start_loop, end_loop
            ),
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
