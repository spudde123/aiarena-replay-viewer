"""Immutable raw capture and a capacity-one slot; no game video buffers."""

from dataclasses import dataclass

from .production import Activity
from .scene import Scene
from .units import UnitScene


@dataclass(frozen=True)
class Sample:
    game_loop: int
    captured_at: float
    activity: Activity | None = None
    units: UnitScene | None = None
    scene: Scene | None = None


class LatestFrame:
    def __init__(self):
        self.sample: Sample | None = None
        self.count = 0

    def publish(self, sample: Sample):
        self.sample = sample
        self.count += 1
