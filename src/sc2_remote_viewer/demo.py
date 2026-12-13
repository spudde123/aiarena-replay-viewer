"""Explicitly synthetic, raw-only demo; never presented as replay statistics."""

import math
import time

from .capture import Sample
from .production import Product
from .replay_data import Participant, ReplayData
from .scene import Grid, Scene, Terrain
from .units import Order, Position, Unit, UnitScene, Vitals

DEMO_REPLAY = ReplayData(
    "Synthetic demonstration",
    "Demo field · synthetic",
    0,
    0,
    (Participant(1, "Demo Terran", "Terran"), Participant(2, "Demo Zerg", "Zerg")),
    error="Synthetic scene, not a replay. No tracker statistics.",
)


def demo_terrain():
    flat = Grid(48, 48, bytes([128]) * (48 * 48))
    surface = Grid(48, 48, bytes([1]) * (48 * 48))
    return Terrain(
        flat,
        surface,
        surface,
        ((48, "Marine", False), (105, "Zergling", False)),
        (14, 14, 34, 34),
        0,
        creep_source="synthetic",
    )


def demo_sample(tick):
    z = round(-16 + 32 * 128 / 255, 3)
    x = round(20 + 3 * math.sin(tick / 120), 3)
    p1, p2 = Position(x, 22, z), Position(27, 26, z)
    units = (
        Unit(
            9007199254740993,
            1,
            Product(48, "Marine", is_structure=False),
            Vitals(37, 45, 0, 0, 0, 0),
            p1,
            1,
            orders=(
                Order(
                    23,
                    "Attack",
                    None,
                    target_tag=9007199254740995,
                    target_name="Zergling",
                    target_position=p2,
                ),
            ),
            focus_position=p1,
        ),
        Unit(
            9007199254740995,
            2,
            Product(105, "Zergling", is_structure=False),
            Vitals(35, 35, 0, 0, 0, 0),
            p2,
            1,
            orders=(Order(16, "Move", None, target_position=Position(30, 30)),),
            focus_position=p2,
        ),
    )
    rows = tuple(
        (
            str(u.tag),
            u.product.id,
            u.player_id,
            round(u.position.x, 3),
            round(u.position.y, 3),
            round(z, 3),
            0.5,
            0,
            round(u.vitals.health / u.vitals.health_max, 3),
            1,
            0,
            None,
        )
        for u in units
    )
    return Sample(
        tick,
        time.monotonic(),
        units=UnitScene(units, tuple(u.tag for u in units)),
        scene=Scene(rows, None, None),
    )
