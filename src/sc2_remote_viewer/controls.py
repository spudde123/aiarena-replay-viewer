"""Strict replay/selection commands and a bounded FIFO. Camera stays local."""

import asyncio
import math
import re
import time
from collections import deque
from dataclasses import dataclass

from .playback import SPEEDS
from .units import valid_tag


@dataclass(frozen=True)
class Command:
    request_id: str
    kind: str
    values: dict


def error_request_id(data):
    value = data.get("id") if isinstance(data, dict) else None
    return (
        value
        if isinstance(value, str) and re.fullmatch(r"[A-Za-z0-9_-]{1,80}", value)
        else None
    )


def parse_command(data) -> Command:
    if not isinstance(data, dict):
        raise ValueError("Expected a command object")
    request_id, kind = data.get("id"), data.get("type")
    if not isinstance(request_id, str) or not re.fullmatch(
        r"[A-Za-z0-9_-]{1,80}", request_id
    ):
        raise ValueError("id must be 1..80 letters, digits, underscores or hyphens")
    fields = {
        "pause": {"paused"},
        "speed": {"speed"},
        "step": set(),
        "end": set(),
        "select": {"tag"},
    }
    if not isinstance(kind, str) or kind not in fields:
        raise ValueError("Unknown command")
    if set(data) != {"id", "type"} | fields[kind]:
        raise ValueError("Unexpected or missing command fields")
    if kind == "pause" and type(data["paused"]) is not bool:
        raise ValueError("paused must be boolean")
    if (
        kind == "select"
        and not (kind == "select" and data["tag"] is None)
        and not valid_tag(data["tag"])
    ):
        raise ValueError(
            "tag must be a canonical positive uint64 decimal string (or null to clear selection)"
        )
    for name in fields[kind] - {"paused", "tag"}:
        value = data[name]
        try:
            finite = type(value) in (int, float) and math.isfinite(value)
        except OverflowError:
            finite = False
        if not finite:
            raise ValueError(f"{name} must be a finite number")
    if kind == "speed" and data["speed"] not in SPEEDS:
        raise ValueError("speed must be one of 0.25, 0.5, 1, 2, 4, 8, 16")
    return Command(request_id, kind, {key: data[key] for key in fields[kind]})


class Mailbox:
    def __init__(self, capacity=64):
        self.capacity = capacity
        self.items = deque()

    def put(self, command: Command) -> asyncio.Future:
        if len(self.items) >= self.capacity:
            raise ValueError("Command queue full; try again")
        future = asyncio.get_running_loop().create_future()
        self.items.append((command, future))
        return future

    def pop(self):
        return self.items.popleft()

    def fail_all(self, message):
        while self.items:
            command, future = self.pop()
            if not future.done():
                future.set_result(
                    {
                        "type": "result",
                        "id": command.request_id,
                        "status": "error",
                        "error": message,
                    }
                )


class RateLimit:
    def __init__(self, rate=60, burst=90):
        self.rate, self.burst = rate, burst
        self.tokens, self.previous = float(burst), time.monotonic()

    def allow(self):
        now = time.monotonic()
        self.tokens = min(self.burst, self.tokens + (now - self.previous) * self.rate)
        self.previous = now
        if self.tokens < 1:
            return False
        self.tokens -= 1
        return True
