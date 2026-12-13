"""Explicitly synthetic, raw-only demo; never presented as replay statistics."""

import math
import time

from .capture import Sample
from .production import Activity, InventoryGroup, Product, ProductionGroup
from .replay_data import Participant, ReplayData
from .scene import Grid, Scene, Terrain
from .timeline import CHUNK_LOOPS, ChunkBuilder, TimelineStore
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


def populate_demo_timeline(
    store: TimelineStore,
    timeline_id: str = "demo",
    *,
    duration_seconds: int = 60,
    step: int = 8,
) -> dict:
    """Build a multi-chunk synthetic VOD timeline for scrubbing and clip demos."""
    terrain = demo_terrain()
    total_loops = int(duration_seconds * 22.4)
    replay = ReplayData(
        DEMO_REPLAY.filename,
        DEMO_REPLAY.map_name,
        0,
        total_loops,
        DEMO_REPLAY.participants,
        error=DEMO_REPLAY.error,
    )
    store.begin_bake(
        timeline_id,
        match_id="demo",
        label="Synthetic demo",
        source="demo",
        step=step,
        player=0,
        terrain=terrain,
        replay_data=replay,
        duration_loops=total_loops,
    )
    marine_prod = Product(48, "Marine", is_structure=False)
    ling_prod = Product(105, "Zergling", is_structure=False)
    z = round(-16 + 32 * 128 / 255, 3)

    builder = ChunkBuilder(type_names={t[0]: t[1] for t in terrain.types})
    chunk_index = 0
    frame_id = 0
    loops = list(range(0, total_loops + 1, step))
    for i, loop in enumerate(loops):
        frame_id += 1
        x1 = round(20 + 4 * math.sin(loop / 120), 3)
        y1 = round(22 + 2 * math.cos(loop / 160), 3)
        x2 = round(28 - 2.5 * math.cos(loop / 140), 3)
        y2 = round(25 + 2.5 * math.sin(loop / 140), 3)
        p1, p2 = Position(x1, y1, z), Position(x2, y2, z)
        hp1 = max(15, 45 - (loop // 60) % 25)
        hp2 = max(10, 35 - (loop // 48) % 20)
        cd1 = round(10.0 - (loop % 32) * 0.3, 3) if (loop % 32) < 24 else 0.0
        units = (
            Unit(
                9007199254740993,
                1,
                marine_prod,
                Vitals(hp1, 45, 0, 0, 0, 0),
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
                ling_prod,
                Vitals(hp2, 35, 0, 0, 0, 0),
                p2,
                1,
                orders=(Order(16, "Move", None, target_position=p1),),
                focus_position=p2,
            ),
        )
        rows = (
            (
                str(units[0].tag),
                48,
                1,
                x1,
                y1,
                z,
                0.5,
                round(math.atan2(y2 - y1, x2 - x1), 4),
                round(hp1 / 45, 3),
                1,
                0,
                cd1,
            ),
            (
                str(units[1].tag),
                105,
                2,
                x2,
                y2,
                z,
                0.5,
                round(math.atan2(y1 - y2, x1 - x2), 4),
                round(hp2 / 35, 3),
                1,
                0,
                None,
            ),
        )
        # Expanding synthetic creep disk around Zerg side (updated every ~2 seconds)
        radius = 3 + min(6, loop // 160)
        creep_bytes = bytearray(48 * 48)
        for cy in range(max(0, 26 - radius), min(48, 26 + radius + 1)):
            for cx in range(max(0, 28 - radius), min(48, 28 + radius + 1)):
                if (cx - 28) ** 2 + (cy - 26) ** 2 <= radius * radius:
                    creep_bytes[cy * 48 + cx] = 1
        creep = Grid(48, 48, bytes(creep_bytes))
        prog = round(((loop % 160) + 8) / 168, 2)
        activity = Activity(
            available=True,
            production=(
                ProductionGroup(1, marine_prod, 1, (prog,), 0),
                ProductionGroup(2, ling_prod, 1, (prog,), 0),
            ),
            inventory=(
                InventoryGroup(1, marine_prod, 1, 1),
                InventoryGroup(2, ling_prod, 1, 1),
            ),
        )
        sample = Sample(
            loop,
            float(i),
            activity=activity,
            units=UnitScene(units, tuple(u.tag for u in units)),
            scene=Scene(rows, None, creep),
        )
        builder.add(frame_id, sample)
        is_last = i == len(loops) - 1
        if is_last or (
            builder.start_loop is not None
            and builder.end_loop is not None
            and builder.end_loop - builder.start_loop >= CHUNK_LOOPS
        ):
            store.append_chunk(timeline_id, builder.finish(chunk_index))
            chunk_index += 1
    return store.finish_bake(timeline_id)
