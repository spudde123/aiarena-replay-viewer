"""One bounded public queue and one replay lifecycle, independent of browsers."""

import asyncio
import contextlib
import logging
import re
import secrets
from collections import deque

from .controls import Command

log = logging.getLogger(__name__)


def match_id(value):
    if not isinstance(value, str) or not re.fullmatch(r"[1-9][0-9]{0,9}", value):
        raise ValueError("Enter a positive numeric AI Arena match ID")
    if int(value) > 2147483647:
        raise ValueError("Match ID is out of range")
    return value


class Lobby:
    def __init__(
        self,
        arena,
        session_factory,
        secret_word,
        *,
        end_match_secret_word="",
        id_validator=match_id,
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
        self.arena, self.session_factory = arena, session_factory
        self.id_validator = id_validator
        self.secret_word = secret_word
        self.end_match_secret_word = end_match_secret_word
        self.ending_session = None
        self.queue = deque()
        self.active = None
        self.current = None
        self.phase = "idle"
        self.history = deque(maxlen=10)
        self.wake = asyncio.Event()
        self.task = None
        self.finished = None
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
            session = self.current
            if self.phase != "playing" or session is None:
                raise ValueError("No playing match to end")
            if self.ending_session is not session and not session.end_requested:
                session.submit(Command("admin-end", "end", {"reason": "admin"}))
                self.ending_session = session
            return {"status": "ending", "match_id": self.active}
        value = self.id_validator(value)
        if self.phase == "error":
            raise ValueError(
                "Replay engine cleanup failed; an operator must restart the service"
            )
        if value == self.active or value in self.queue:
            raise ValueError("That match is already queued or playing")
        if len(self.queue) >= 5:
            raise ValueError("The waiting queue is full (maximum 5)")
        # No await between validation and admission: atomic on the event loop.
        self.queue.append(value)
        self.wake.set()
        return {"status": "queued", "match_id": value}

    def public(self):
        return {
            "phase": self.phase,
            "active": self.active,
            "joinable": bool(self.current and self.phase == "playing"),
            "queue": list(self.queue),
            "capacity": 5,
            "history": list(self.history),
        }

    async def start(self):
        await self.arena.start()
        self.task = asyncio.create_task(self.run(), name="match-queue")

    async def close(self):
        self.stopping = True
        try:
            if self.task:
                self.task.cancel()
                with contextlib.suppress(asyncio.CancelledError):
                    await self.task
            if self.current:
                await self.current.close()
        finally:
            await self.arena.close()

    async def run(self):
        while not self.stopping:
            if not self.queue:
                self.wake.clear()
                await self.wake.wait()
                continue
            self.active = self.queue.popleft()
            self.phase = "loading"
            session = None
            outcome = {"match_id": self.active}
            try:
                async with asyncio.timeout(120):
                    path = await self.arena.resolve(self.active)
                session = self.session_factory(path, self.active)
                self.current = session
                async with asyncio.timeout(180):
                    await session.start()
                self.phase = "playing"
                while session.state not in {"ended", "error", "closed"}:
                    await asyncio.sleep(0.1)
                if session.state == "error":
                    raise RuntimeError("Replay engine failed")
                outcome["status"] = "stopped" if session.end_requested else "finished"
                if session.end_reason in {"admin", "duration_limit"}:
                    outcome["reason"] = session.end_reason
            except asyncio.CancelledError:
                raise
            except Exception as exc:
                log.warning("Match %s failed (%s)", self.active, type(exc).__name__)
                outcome.update(
                    status="error",
                    error=str(exc)
                    if isinstance(exc, ValueError)
                    else "Replay could not run. Check the server's SC2 build, map/data installation and engine log.",
                )
            finally:
                self.phase = "closing"
                self.ending_session = None
                cleanup_failed = False
                try:
                    if session:
                        await session.close()
                        if session.cleanup_failed:
                            raise RuntimeError("Owned engine cleanup failed")
                except Exception:
                    cleanup_failed = True
                    log.exception("Owned replay cleanup failed; stopping queue")
                    outcome.update(
                        status="error",
                        error="Engine cleanup failed; operator restart required.",
                    )
                finally:
                    if self.finished:
                        try:
                            await self.finished()
                        except Exception:
                            log.exception("Could not notify departing viewers")
                    if cleanup_failed:
                        self.phase = "error"
                    else:
                        self.current = None
                        self.active = None
                        self.phase = "idle"
            self.history.appendleft(outcome)
            if cleanup_failed:
                return  # Never launch a second engine if the first could still be alive.
