"""Single-task headless SC2 baker producing progressive chunked VOD timelines."""

import asyncio
import contextlib
import logging
import time

from .errors import ProcessingTimeoutError
from .timeline import CHUNK_LOOPS, ChunkBuilder, TimelineStore, local_timeline_id

log = logging.getLogger(__name__)

BAKE_STEPS = (1, 2, 4, 8, 16)
DEFAULT_BAKE_STEP = 8
DEFAULT_BAKE_TIMEOUT = 900


class BakeJob:
    """Single task owns SC2 startup, headless stepping, chunk commits, and cleanup."""

    def __init__(
        self,
        adapter,
        store: TimelineStore,
        timeline_id: str,
        *,
        match_id: str | None = None,
        label: str = "SC2 Replay",
        source: str = "local",
        step: int = DEFAULT_BAKE_STEP,
        player: int = 0,
        timeout: float = DEFAULT_BAKE_TIMEOUT,
    ):
        if isinstance(step, bool) or step not in BAKE_STEPS:
            raise ValueError("Bake step must be one of 1, 2, 4, 8, 16")
        if isinstance(timeout, bool) or timeout <= 0:
            raise ValueError("Bake timeout must be positive seconds")
        self.adapter = adapter
        self.store = store
        self.timeline_id = timeline_id
        self.match_id = match_id
        self.label = label
        self.source = source
        self.step = step
        self.player = player
        self.timeout = timeout
        self.task: asyncio.Task | None = None
        self.state = "starting"
        self.error: str | None = None
        self.cancelled = False
        self.cleanup_failed = False
        self._cleaning = False

    def start(self) -> asyncio.Task:
        self.task = asyncio.create_task(self.run(), name=f"baker-{self.timeline_id}")
        return self.task

    async def cancel(self) -> None:
        self.cancelled = True
        # Transport shutdown only: unblock python-sc2's cancellation drain.
        # Protocol I/O and process cleanup remain owned by run().
        if self.adapter and getattr(self.adapter, "ws", None):
            with contextlib.suppress(Exception):
                await self.adapter.ws.close()
        if self.task:
            if not self._cleaning and not self.task.cancelling():
                self.task.cancel()
            with contextlib.suppress(asyncio.CancelledError):
                await self.task

    async def run(self) -> None:
        started = time.monotonic()
        began = False
        succeeded = False
        try:
            async with asyncio.timeout(min(180, self.timeout)):
                await self.adapter.__aenter__()
            if self.adapter.terrain is None:
                raise RuntimeError(
                    getattr(self.adapter, "scene_error", None)
                    or "Tactical terrain unavailable"
                )
            replay_data = getattr(self.adapter, "replay_data", None)
            await asyncio.to_thread(
                self.store.begin_bake,
                self.timeline_id,
                match_id=self.match_id,
                label=self.label,
                source=self.source,
                step=self.step,
                player=self.player,
                terrain=self.adapter.terrain,
                replay_data=replay_data,
            )
            began = True
            self.state = "baking"

            type_names = {t[0]: t[1] for t in self.adapter.terrain.types}
            builder = ChunkBuilder(type_names=type_names)
            chunk_index = 0
            frame_id = 0
            pending_write: asyncio.Task | None = None
            try:
                while True:
                    if time.monotonic() - started >= self.timeout:
                        raise ProcessingTimeoutError(
                            f"Replay baking exceeded its {int(self.timeout)}s wall-clock limit",
                            user_message="This replay took too long to process and timed out.",
                            category="timeout",
                        )
                    sample, ended = await self.adapter.observe()
                    if sample is not None and sample.scene is not None:
                        frame_id += 1
                        await asyncio.to_thread(builder.add, frame_id, sample)
                    if len(builder) and (
                        ended
                        or (
                            builder.start_loop is not None
                            and builder.end_loop is not None
                            and builder.end_loop - builder.start_loop >= CHUNK_LOOPS
                        )
                    ):
                        chunk = await asyncio.to_thread(builder.finish, chunk_index)
                        chunk_index += 1
                        if pending_write is not None:
                            await pending_write
                        pending_write = asyncio.create_task(
                            asyncio.to_thread(
                                self.store.append_chunk, self.timeline_id, chunk
                            )
                        )
                    if ended:
                        break
                    await self.adapter.step(self.step)
                    # Yield cooperatively so HTTP chunk requests stay responsive.
                    await asyncio.sleep(0)

                if frame_id == 0:
                    raise RuntimeError("Replay ended without any tactical captures")
                if len(builder):
                    chunk = await asyncio.to_thread(builder.finish, chunk_index)
                    if pending_write is not None:
                        await pending_write
                    pending_write = asyncio.create_task(
                        asyncio.to_thread(
                            self.store.append_chunk, self.timeline_id, chunk
                        )
                    )
                if pending_write is not None:
                    await pending_write
                    pending_write = None
            finally:
                if pending_write is not None and not pending_write.done():
                    with contextlib.suppress(Exception):
                        await pending_write
            await asyncio.to_thread(self.store.finish_bake, self.timeline_id)
            succeeded = True
            self.state = "ready"
        except asyncio.CancelledError:
            self.cancelled = True
            self.state = "cancelled"
            raise
        except Exception as exc:
            self.state = "error"
            self.error = str(exc)
            log.exception("Replay baker failed for %s", self.timeline_id)
            raise
        finally:
            self._cleaning = True
            try:
                await self.adapter.close()
            except Exception as exc:
                self.cleanup_failed = True
                self.state = "error"
                self.error = self.error or str(exc)
                log.exception("Engine cleanup failed for %s", self.timeline_id)
            finally:
                if began and not succeeded:
                    with contextlib.suppress(Exception):
                        await asyncio.to_thread(self.store.abort_bake, self.timeline_id)


class SingleMatchRunner:
    """Bakes a single local replay file on startup (or reuses its cached timeline)."""

    def __init__(
        self,
        path,
        adapter_factory,
        store: TimelineStore,
        *,
        step: int = DEFAULT_BAKE_STEP,
        player: int = 0,
        bake_timeout: float = DEFAULT_BAKE_TIMEOUT,
    ):
        self.path = path
        self.adapter_factory = adapter_factory
        self.store = store
        self.step = step
        self.player = player
        self.bake_timeout = bake_timeout
        self.timeline_id: str | None = None
        self.job: BakeJob | None = None
        self.error: str | None = None

    async def start(self) -> None:
        await asyncio.to_thread(self.store.scan)
        self.timeline_id = await asyncio.to_thread(
            local_timeline_id, self.path, self.step, self.player
        )
        existing = self.store.get(self.timeline_id)
        if existing is not None and existing["status"] == "ready":
            self.store.touch(self.timeline_id)
            return
        adapter = self.adapter_factory(self.path, "local")
        self.job = BakeJob(
            adapter,
            self.store,
            self.timeline_id,
            match_id="local",
            label=self.path.name,
            source="local",
            step=self.step,
            player=self.player,
            timeout=self.bake_timeout,
        )
        task = self.job.start()
        task.add_done_callback(self._on_done)

    def _on_done(self, task: asyncio.Task) -> None:
        if task.cancelled():
            return
        exc = task.exception()
        if exc is not None:
            self.error = str(exc)

    async def close(self) -> None:
        if self.job is not None:
            await self.job.cancel()
