"""Versioned, compressed, unlisted clip files sliced from baked timelines."""

import gzip
import json
import logging
import math
import os
import re
import secrets
import stat
import zlib
from pathlib import Path

log = logging.getLogger(__name__)

CLIP_ID = re.compile(r"[A-Za-z0-9_-]{24}")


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
        if package.get("version") == 2:
            frames = package["chunk"]["frames"]
            replay = package.get("replay") or {}
        else:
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
