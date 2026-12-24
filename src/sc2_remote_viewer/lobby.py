"""One bounded public bake queue and single SC2 engine, backed by an LRU timeline library."""

import asyncio
import contextlib
import logging
import re
import secrets
from collections import deque
from pathlib import Path

from .baker import DEFAULT_BAKE_STEP, DEFAULT_BAKE_TIMEOUT, BakeJob
from .errors import classify_error
from .timeline import TimelineStore, arena_timeline_id

log = logging.getLogger(__name__)


def match_id(value):
    if not isinstance(value, str) or not re.fullmatch(r"[1-9][0-9]{0,9}", value):
        raise ValueError("Enter a positive numeric aiarena.net match ID")
    if int(value) > 2147483647:
        raise ValueError("Match ID is out of range")
    return value


class Lobby:
    def __init__(
        self,
        arena,
        adapter_factory,
        store: TimelineStore,
        secret_word: str,
        *,
        end_match_secret_word: str = "",
        id_validator=match_id,
        step: int = DEFAULT_BAKE_STEP,
        player: int = 0,
        bake_timeout: float = DEFAULT_BAKE_TIMEOUT,
    ):
        end_match_secret_word = end_match_secret_word.strip()
        if end_match_secret_word and (
            end_match_secret_word.isdecimal()
            or len(end_match_secret_word) > 512
            or end_match_secret_word == secret_word
        ):
            raise ValueError(
                "End-match secret must be nonnumeric and distinct, at most 512 characters"
            )
        self.arena = arena
        self.adapter_factory = adapter_factory
        self.store = store
        self.id_validator = id_validator
        self.secret_word = secret_word
        self.end_match_secret_word = end_match_secret_word
        self.step = step
        self.player = player
        self.bake_timeout = bake_timeout
        self.queue: deque[str] = deque()
        self.active: str | None = None
        self.active_timeline_id: str | None = None
        self.current_job: BakeJob | None = None
        self.phase = "idle"
        self.history: deque[dict] = deque(maxlen=10)
        self.wake = asyncio.Event()
        self.task: asyncio.Task | None = None
        self.stopping = False

    @staticmethod
    def _matches_word(value, word):
        return (
            isinstance(value, str)
            and len(value) <= 512
            and bool(word)
            and secrets.compare_digest(value.strip().encode(), word.encode())
        )

    def is_clear_request(self, value):
        return self._matches_word(value, self.secret_word)

    def is_end_request(self, value):
        return self._matches_word(value, self.end_match_secret_word)

    def is_admin_request(self, value):
        return self.is_clear_request(value) or self.is_end_request(value)

    def _timeline_id_for(self, match_key: str, path: Path) -> str:
        return arena_timeline_id(match_key, self.step, self.player)

    def _label_for(self, match_key: str, path: Path) -> str:
        return f"Match #{match_key}"

    def _source_name(self) -> str:
        return "arena"

    def _find_cached(self, match_key: str) -> dict | None:
        return self.store.find_by_match(match_key, step=self.step, player=self.player)

    def request(self, value):
        if self.stopping:
            raise ValueError("Server is stopping")
        if not isinstance(value, str) or len(value) > 512:
            raise ValueError("Enter a match ID")
        value = value.strip()
        if self.is_clear_request(value):
            count = len(self.queue)
            self.queue.clear()
            return {"status": "cleared", "count": count}
        if self.is_end_request(value):
            job = self.current_job
            if self.phase != "baking" or job is None:
                raise ValueError("No active replay processing to cancel")
            if not job.cancelled:
                job.cancelled = True
                asyncio.create_task(job.cancel())
            return {"status": "ending", "match_id": self.active}
        value = self.id_validator(value)
        if self.phase == "error":
            raise ValueError(
                "Replay engine cleanup failed; an operator must restart the service"
            )
        existing = self._find_cached(value)
        if existing is not None:
            self.store.touch(existing["timeline_id"])
            return {
                "status": existing["status"],
                "match_id": value,
                "timeline_id": existing["timeline_id"],
                "url": f"/watch/{existing['timeline_id']}",
            }
        if value == self.active or value in self.queue:
            raise ValueError("That match is already queued or processing")
        if len(self.queue) >= 5:
            raise ValueError("The waiting queue is full (maximum 5)")
        # No await between validation and admission: atomic on the event loop.
        self.queue.append(value)
        self.wake.set()
        return {"status": "queued", "match_id": value}

    def public(self):
        active_meta = (
            self.store.get(self.active_timeline_id) if self.active_timeline_id else None
        )
        progress = None
        if active_meta is not None:
            progress = {
                "buffered_loops": active_meta["buffered_loops"],
                "duration_loops": active_meta["duration_loops"],
                "chunks": len(active_meta["chunks"]),
            }
        return {
            "phase": self.phase,
            "active": self.active,
            "active_timeline_id": self.active_timeline_id,
            "active_url": (
                f"/watch/{self.active_timeline_id}"
                if active_meta and len(active_meta["chunks"]) > 0
                else None
            ),
            "progress": progress,
            "queue": list(self.queue),
            "capacity": 5,
            "history": list(self.history),
            "timelines": self.store.list_public(),
        }

    async def start(self):
        await asyncio.to_thread(self.store.scan)
        await self.arena.start()
        self.task = asyncio.create_task(self.run(), name="bake-queue")

    async def close(self):
        self.stopping = True
        try:
            if self.current_job:
                await self.current_job.cancel()
            if self.task:
                self.task.cancel()
                with contextlib.suppress(asyncio.CancelledError):
                    await self.task
        finally:
            await self.arena.close()

    async def run(self):
        while not self.stopping:
            if not self.queue:
                self.wake.clear()
                await self.wake.wait()
                continue
            self.active = self.queue.popleft()
            self.active_timeline_id = None
            self.phase = "loading"
            job: BakeJob | None = None
            outcome: dict = {"match_id": self.active}
            cleanup_failed = False
            stage = "fetch"
            try:
                async with asyncio.timeout(120):
                    path = await self.arena.resolve(self.active)
                stage = "bake"
                tid = await asyncio.to_thread(self._timeline_id_for, self.active, path)
                existing = self.store.get(tid)
                if existing is not None and existing["status"] == "ready":
                    self.store.touch(tid)
                    outcome.update(
                        status="finished",
                        timeline_id=tid,
                        url=f"/watch/{tid}",
                    )
                else:
                    self.active_timeline_id = tid
                    adapter = self.adapter_factory(path, self.active)
                    job = BakeJob(
                        adapter,
                        self.store,
                        tid,
                        match_id=self.active,
                        label=self._label_for(self.active, path),
                        source=self._source_name(),
                        step=self.step,
                        player=self.player,
                        timeout=self.bake_timeout,
                    )
                    self.current_job = job
                    self.phase = "baking"
                    await job.start()
                    outcome.update(
                        status="finished",
                        timeline_id=tid,
                        url=f"/watch/{tid}",
                    )
            except asyncio.CancelledError:
                if self.stopping:
                    raise
                outcome.update(status="stopped", reason="admin")
            except Exception as exc:
                category, user_message = classify_error(exc, stage=stage)
                log.warning(
                    "Bake %s failed at %s [%s] (%s: %s)",
                    self.active,
                    stage,
                    category,
                    type(exc).__name__,
                    exc,
                )
                outcome.update(
                    status="error",
                    error=user_message,
                    error_category=category,
                )
            finally:
                self.phase = "closing"
                if job is not None and job.task is not None and not job.task.done():
                    with contextlib.suppress(Exception):
                        await job.cancel()
                if job is not None and job.cleanup_failed:
                    cleanup_failed = True
                    log.error("Owned replay cleanup failed; halting bake queue")
                    outcome.update(
                        status="error",
                        error="The replay engine got stuck; the queue is paused until the site owner restarts the server.",
                        error_category="engine_halted",
                    )
                self.current_job = None
                if cleanup_failed:
                    self.phase = "error"
                else:
                    self.active = None
                    self.active_timeline_id = None
                    self.phase = "idle"
            self.history.appendleft(outcome)
            if cleanup_failed:
                return  # Never launch a second engine if the first could still be alive.
