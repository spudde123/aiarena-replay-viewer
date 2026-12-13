"""Single task owns startup, raw replay I/O, and engine cleanup."""

import asyncio
import contextlib
import logging
import math
import time
import uuid

from .capture import LatestFrame
from .clips import ClipHistory
from .controls import Mailbox
from .demo import DEMO_REPLAY, demo_sample, demo_terrain
from .playback import Playback
from .snapshots import replay_snapshot
from .units import UnitScene, selection_snapshot

log = logging.getLogger(__name__)


class Session:
    def __init__(self, fps=25, adapter=None, *, pause_timeout=120, max_duration=3600):
        if not all(
            type(value) in (int, float) and math.isfinite(value) and value > 0
            for value in (pause_timeout, max_duration)
        ):
            raise ValueError("Playback limits must be positive finite seconds")
        self.pause_timeout, self.max_duration = pause_timeout, max_duration
        self.started_at: float | None = None
        self.paused_at: float | None = None
        self.end_reason: str | None = None
        self.fps, self.adapter = fps, adapter
        self.terrain = None if adapter else demo_terrain()
        self.session_id = uuid.uuid4().hex
        self.slot = LatestFrame()
        self.clip_history = ClipHistory()
        self.mailbox = Mailbox()
        self.playback = Playback(time.monotonic())
        self.state, self.error, self.task = "starting", None, None
        self.ready = None
        self._demo_loop = 0
        self._cleaning = False
        self.end_requested = False
        self.cleanup_failed = False
        self._snapshot_cache_key = None
        self._snapshot_cache_value = None

    async def start(self):
        self.ready = asyncio.get_running_loop().create_future()
        self.task = asyncio.create_task(self.run(), name="replay-owner")
        try:
            await asyncio.shield(self.ready)
        except BaseException:
            await self.close()
            raise

    def submit(self, command):
        if (
            self.task is None
            or self.task.done()
            or self._cleaning
            or self.end_requested
            or self.state in {"starting", "error", "closed"}
        ):
            raise ValueError("Replay session is unavailable")
        return self.mailbox.put(command)

    def _replay_panels(self, sample, frame_id):
        replay = (
            getattr(self.adapter, "replay_data", None) if self.adapter else DEMO_REPLAY
        )
        key = (frame_id, id(sample), id(replay))
        if self._snapshot_cache_key != key:
            self._snapshot_cache_value = replay_snapshot(replay, sample, frame_id)
            self._snapshot_cache_key = key
        return self._snapshot_cache_value

    def snapshot(self, *, selected_tag: str | None = None):
        sample = self.slot.sample
        frame_id = self.slot.count

        return {
            "session_id": self.session_id,
            "state": self.state,
            "end_reason": self.end_reason,
            "error": self.error,
            "source": "sc2" if self.adapter else "demo",
            "scene_available": bool(sample and sample.scene and self.terrain),
            "scene_error": getattr(self.adapter, "scene_error", None),
            "paused": self.playback.paused,
            "speed": self.playback.speed,
            "frame_id": frame_id,
            "game_loop": sample.game_loop if sample else None,
            "inspection": selection_snapshot(
                sample.units if sample else None,
                selected_tag,
                sample.game_loop if sample else None,
                frame_id,
            ),
            **self._replay_panels(sample, frame_id),
        }

    def unit_roster(self, **filters):
        sample = self.slot.sample
        scene = (
            sample.units
            if sample and sample.units
            else UnitScene(available=False, error="No captured unit observation")
        )
        return {
            **scene.roster(**filters),
            "session_id": self.session_id,
            "frame_id": self.slot.count,
            "game_loop": sample.game_loop if sample else None,
            "timing": "capture_boundary",
        }

    async def _observe(self):
        if self.adapter:
            sample, ended = await self.adapter.observe()
        else:
            sample = demo_sample(self._demo_loop)
            ended = False
        if sample:
            self.slot.publish(sample)
            self.clip_history.publish(
                sample,
                self.slot.count,
                getattr(self.adapter, "replay_data", None)
                if self.adapter
                else DEMO_REPLAY,
            )

        if ended:
            self.state = "ended"
            self.playback.set_paused(True, time.monotonic())

    async def _step(self, count):
        if self.adapter:
            await self.adapter.step(count)
        else:
            self._demo_loop += count
        await self._observe()

    async def _apply(self, command):
        # Selection is per viewer and handled by the server, never queued here.
        values = command.values
        if command.kind == "pause":
            if self.state == "ended" and not values["paused"]:
                raise ValueError("Replay has ended; restart the server to replay it")
            now = time.monotonic()
            if values["paused"] and not self.playback.paused:
                self.paused_at = now
            elif not values["paused"]:
                self.paused_at = None
            self.playback.set_paused(values["paused"], now)
            if self.state != "ended":
                self.state = "paused" if self.playback.paused else "running"
        elif command.kind == "end":
            if self.state == "ended":
                raise ValueError("Replay has ended")
            self._end(values.get("reason", "controller"), time.monotonic())
        elif command.kind == "speed":
            self.playback.set_speed(values["speed"], time.monotonic())
        elif command.kind == "step":
            if self.state == "ended":
                raise ValueError("Replay has ended")
            if not self.playback.paused:
                raise ValueError("Pause before stepping")
            await self._step(1)
        else:
            raise ValueError(f"Unsupported playback command: {command.kind}")

    def _end(self, reason, now):
        self.end_requested = True
        self.end_reason = reason
        self.state = "ended"
        self.playback.set_paused(True, now)

    def _enforce_limits(self, now) -> bool:
        # Called only by the replay owner, including when no viewers remain.
        if self.state not in {"running", "paused"}:
            return self.end_requested
        if self.started_at is not None and now - self.started_at >= self.max_duration:
            log.info("Match reached its wall-clock limit")
            self._end("duration_limit", now)
        elif (
            self.playback.paused
            and self.paused_at is not None
            and now - self.paused_at >= self.pause_timeout
        ):
            self.playback.set_speed(1, now)
            self.playback.set_paused(False, now)
            self.paused_at = None
            self.state = "running"
            log.info("Pause limit reached; resumed playback at 1x")
        return self.end_requested

    async def run(self):
        active = None
        failure = None
        try:
            if self.adapter:
                await self.adapter.__aenter__()
                self.terrain = self.adapter.terrain
            self.state = "running"
            await self._observe()
            if self.slot.sample is None:
                raise RuntimeError("Replay ended without a raw capture")
            self.started_at = time.monotonic()
            self.playback.reset(self.started_at)
            self.ready.set_result(None)
            deadline = time.monotonic()
            while True:
                await asyncio.sleep(max(0, deadline - time.monotonic()))
                deadline = time.monotonic() + 1 / self.fps
                if self._enforce_limits(time.monotonic()):
                    return
                # Bound each batch so controls cannot starve simulation.
                for _ in range(min(8, len(self.mailbox.items))):
                    if self._enforce_limits(time.monotonic()):
                        return
                    command, future = active = self.mailbox.pop()
                    result = {
                        "type": "result",
                        "id": command.request_id,
                        "status": "applied",
                    }
                    try:
                        await self._apply(command)
                    except ValueError as exc:
                        result.update(status="error", error=str(exc))
                    result.update(
                        game_loop=self.slot.sample.game_loop, frame_id=self.slot.count
                    )
                    if not future.done():
                        future.set_result(result)
                    active = None
                    if self.end_requested:
                        return  # Cleanup stays in this replay owner's finally block.
                if self._enforce_limits(time.monotonic()):
                    return
                count = self.playback.due(time.monotonic())
                if count and self.state != "ended":
                    await self._step(count)
        except asyncio.CancelledError:
            raise
        except Exception as exc:
            self.state, self.error = "error", str(exc)
            log.exception("Replay owner failed; retaining the last frame")
            failure = exc
        finally:
            self._cleaning = True
            if active:
                command, future = active
                if not future.done():
                    future.set_result(
                        {
                            "type": "result",
                            "id": command.request_id,
                            "status": "error",
                            "error": self.error or "Session closed",
                        }
                    )
            self.mailbox.fail_all(self.error or "Session closed")
            try:
                if self.adapter:
                    await self.adapter.close()
            except Exception as exc:
                self.cleanup_failed = True
                failure = failure or exc
                self.state, self.error = "error", str(failure)
                log.exception("Engine cleanup failed")
            finally:
                # Signal startup failure only AFTER cleanup. Otherwise start()
                # could cancel its owner while it is still reaping the child.
                if not self.ready.done():
                    if failure:
                        self.ready.set_exception(failure)
                    else:
                        self.ready.cancel()

    async def close(self):
        # Transport shutdown only: unblock python-sc2's cancellation drain.
        # Protocol commands and process cleanup still belong to run().
        if self.adapter and self.adapter.ws:
            await self.adapter.ws.close()
        if self.task:
            if not self._cleaning and not self.task.cancelling():
                self.task.cancel()
            with contextlib.suppress(asyncio.CancelledError):
                await self.task
        if self.state not in {"ended", "error"}:
            self.state = "closed"
