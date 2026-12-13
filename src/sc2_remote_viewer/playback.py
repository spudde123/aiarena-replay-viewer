"""Monotonic replay pacing, independent of capture/control tick cadence."""

import math

SPEEDS = (0.25, 0.5, 1, 2, 4, 8, 16)


class Playback:
    def __init__(self, now: float):
        self.paused = False
        self.speed = 1.0
        self.budget = 0.0
        self.previous = now

    def reset(self, now: float):
        self.budget = 0.0
        self.previous = now

    def set_paused(self, paused: bool, now: float):
        self.paused = paused
        self.reset(now)

    def set_speed(self, speed: float, now: float):
        if isinstance(speed, bool) or speed not in SPEEDS:
            raise ValueError("Unsupported speed")
        self.speed = speed
        self.reset(now)

    def due(self, now: float) -> int:
        elapsed = min(0.25, max(0.0, now - self.previous))
        self.previous = now
        if self.paused:
            return 0
        self.budget = min(16.0, self.budget + elapsed * 22.4 * self.speed)
        count = math.floor(self.budget)
        self.budget -= count
        return count
