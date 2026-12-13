"""Bounded capture history and versioned, compressed, unlisted clip files."""

import gzip
import json
import logging
import math
import os
import re
import secrets
import stat
import time
import zlib
from collections import deque
from pathlib import Path

from .snapshots import replay_snapshot
from .units import selection_snapshot

log = logging.getLogger(__name__)

CLIP_ID = re.compile(r"[A-Za-z0-9_-]{24}")


class ClipHistory:
    def __init__(self):
        self.frames = deque()

    def publish(self, sample, frame_id, replay):
        self.frames.append((frame_id, sample, replay))
        # Extra history accommodates the browser's presentation/network delay.
        cutoff = sample.game_loop - 40 * 22.4
        while self.frames and self.frames[0][1].game_loop < cutoff:
            self.frames.popleft()
        while len(self.frames) > 2400:
            self.frames.popleft()

    def select(self, target, frame_id, seconds, camera):
        validated_camera = validate_camera(camera)
        end = next((f for f in reversed(self.frames) if f[0] == frame_id), None)
        if end is None or target.terrain is None:
            raise ValueError("That capture is no longer available; try again")
        frames = [
            f
            for f in self.frames
            if end[1].game_loop - seconds * 22.4 <= f[1].game_loop <= end[1].game_loop
            and f[0] <= frame_id
            and f[1].scene is not None
        ]
        if not frames:
            raise ValueError("No tactical captures available")
        return target.session_id, target.terrain, frames, validated_camera

    @staticmethod
    def build_package(session_id, terrain, frames, camera):
        packets = []
        previous_maps = None
        for fid, sample, replay in frames:
            panels = replay_snapshot(replay, sample, fid)
            state = {
                **panels,
                "session_id": session_id,
                "frame_id": fid,
                "game_loop": sample.game_loop,
                "state": "paused",
                "paused": True,
                "speed": 1,
                "scene_available": True,
                "inspection": selection_snapshot(
                    sample.units, None, sample.game_loop, fid
                ),
            }
            details = sample.units
            packets.append(
                {
                    "type": "scene",
                    "session_id": session_id,
                    "frame_id": fid,
                    "game_loop": sample.game_loop,
                    **sample.scene.public(previous_maps),
                    "state": state,
                    "details": [u.public() for u in details.units]
                    if details and details.available
                    else [],
                }
            )
            previous_maps = (sample.scene.visibility, sample.scene.creep)
        return {
            "version": 1,
            "created_at": time.time(),
            "camera": camera,
            "terrain": {"session_id": session_id, **terrain.public()},
            "frames": packets,
            "duration": (packets[-1]["game_loop"] - packets[0]["game_loop"]) / 22.4,
        }

    def package(self, target, frame_id, seconds, camera):
        return self.build_package(*self.select(target, frame_id, seconds, camera))


def validate_camera(camera):
    if camera is None:
        return None
    if not isinstance(camera, dict) or set(camera) != {"position", "target", "zoom"}:
        raise ValueError("Invalid camera")
    for key in ("position", "target"):
        values = camera[key]
        if not isinstance(values, list) or len(values) != 3:
            raise ValueError("Invalid camera")
        if not all(
            type(v) in (int, float) and math.isfinite(v) and abs(v) <= 10000
            for v in values
        ):
            raise ValueError("Invalid camera")
    zoom = camera["zoom"]
    if (
        type(zoom) not in (int, float)
        or not math.isfinite(zoom)
        or not 0.01 <= zoom <= 100
    ):
        raise ValueError("Invalid camera zoom")
    return camera


class ClipStore:
    def __init__(self, root):
        self.root = Path(root)

    def path(self, clip_id):
        if not CLIP_ID.fullmatch(clip_id):
            raise FileNotFoundError("Invalid clip")
        return self.root / f"{clip_id}.json.gz"

    def metadata_path(self, clip_id):
        return self.path(clip_id).with_name(f"{clip_id}.metadata.json")

    def _write_metadata(self, clip_id, metadata):
        path = self.metadata_path(clip_id)
        temporary = path.with_name(f".{path.name}.{secrets.token_hex(6)}.tmp")
        try:
            temporary.write_text(
                json.dumps(metadata, ensure_ascii=False), encoding="utf-8"
            )
            os.replace(temporary, path)
        finally:
            temporary.unlink(missing_ok=True)

    def sharing_metadata(self, clip_id):
        path = self.path(clip_id)
        if not path.is_file():
            raise FileNotFoundError("Clip unavailable")
        try:
            loaded = json.loads(self.metadata_path(clip_id).read_text(encoding="utf-8"))
            if (
                isinstance(loaded, dict)
                and isinstance(loaded.get("title"), str)
                and isinstance(loaded.get("description"), str)
            ):
                return loaded
        except (FileNotFoundError, json.JSONDecodeError, ValueError, TypeError):
            pass
        # Also support old clips added after startup or damaged sidecars; expand once.
        try:
            with gzip.open(path, "rt", encoding="utf-8") as stream:
                metadata = self._sharing_metadata(json.load(stream))
        except (
            EOFError,
            zlib.error,
            ValueError,
            KeyError,
            IndexError,
            TypeError,
        ) as exc:
            raise ValueError("Clip metadata could not be read") from exc
        self._write_metadata(clip_id, metadata)
        return metadata

    def backfill_metadata(self):
        """Generate missing sidecars; one unreadable clip must not prevent startup."""
        generated = 0
        for path in self.root.glob("*.json.gz"):
            clip_id = path.name.removesuffix(".json.gz")
            if not CLIP_ID.fullmatch(clip_id) or self.metadata_path(clip_id).exists():
                continue
            try:
                self.sharing_metadata(clip_id)
            except (
                OSError,
                EOFError,
                zlib.error,
                ValueError,
                KeyError,
                IndexError,
                TypeError,
            ):
                log.exception("Could not generate clip metadata for %s", clip_id)
            else:
                generated += 1
        return generated

    @staticmethod
    def _sharing_metadata(package):
        frames = package["frames"]
        replay = frames[0]["state"].get("replay") or {}
        names = [
            p.get("name") or "Unknown player" for p in replay.get("participants", [])
        ]
        players = " vs ".join(names) or "SC2 Replay"
        seconds = round(package["duration"])

        def timestamp(loop):
            total = int(loop / 22.4)
            minutes, seconds = divmod(total, 60)
            return f"{minutes:02d}:{seconds:02d}"

        start, end = (timestamp(frames[i]["game_loop"]) for i in (0, -1))
        return {
            "title": f"{players} · {seconds}s clip",
            "description": f"Map: {replay.get('map_name') or 'Unknown map'} · Game time: {start}–{end}",
        }

    def save(self, package):
        self.root.mkdir(parents=True, exist_ok=True)
        clip_id = secrets.token_urlsafe(18)
        path = self.path(clip_id)
        temporary = path.with_suffix(".tmp")
        try:
            with gzip.open(
                temporary, "wt", encoding="utf-8", compresslevel=6
            ) as stream:
                json.dump(package, stream, separators=(",", ":"), allow_nan=False)
            self._write_metadata(clip_id, self._sharing_metadata(package))
            os.replace(temporary, path)
        except BaseException:
            self.metadata_path(clip_id).unlink(missing_ok=True)
            raise
        finally:
            temporary.unlink(missing_ok=True)
        files = []
        for candidate in self.root.glob("*.json.gz"):
            candidate_id = candidate.name.removesuffix(".json.gz")
            if not CLIP_ID.fullmatch(candidate_id):
                continue
            try:
                info = candidate.lstat()
            except FileNotFoundError:
                continue
            if stat.S_ISREG(info.st_mode):
                files.append(
                    (info.st_mtime_ns, candidate.name, candidate, candidate_id)
                )
        files.sort()
        for _, _, old, old_id in files[:-50]:
            old.unlink(missing_ok=True)
            self.metadata_path(old_id).unlink(missing_ok=True)
        return {
            "id": clip_id,
            "url": f"/clips/{clip_id}",
            "created_at": package["created_at"],
            "duration": package["duration"],
            "size": path.stat().st_size,
        }
