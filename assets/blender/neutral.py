"""Resources, destructibles and map towers. Never team-coloured.

Footprints here are exact: the renderer stretches these meshes to the reported
cells, and players read blocked ground from them.
"""

import math
import random

from kit import (
    around,
    beam,
    box,
    circle,
    cone,
    gem,
    hull,
    lathe,
    part,
    ring,
    rock,
    stack,
    tube,
)

GEYSERS = ("VespeneGeyser", "RichVespeneGeyser")
OBSTACLES = (
    "RockPile",
    "RockPile6x6",
    "DebrisPile",
    "DebrisPile6x6",
    "IcePile",
    "IcePile6x6",
    "CollapsibleRockTower",
    "CollapsibleTerranTower",
    "XelNagaTower",
)
NAMES = ("MineralField", "RichMineralField", *GEYSERS, *OBSTACLES)


def footprint(name):
    if name in OBSTACLES:
        return [6, 6] if name.endswith("6x6") else [2, 2]
    return [3, 3] if name in GEYSERS else [2, 1]


def mineral_field(rich):
    """Exact 2x1 bed under a fan of chunky leaning crystals."""
    colors = (
        ("gold", "rich_light", "goldlight")
        if rich
        else ("mineral_deep", "mineral_light", "mineral")
    )
    part(
        [
            (x, y, z)
            for z in (0, 0.1)
            for x, y in ((-1, -0.5), (1, -0.5), (1, 0.5), (-1, 0.5))
        ],
        [
            (3, 2, 1, 0),
            (4, 5, 6, 7),
            (0, 1, 5, 4),
            (1, 2, 6, 5),
            (2, 3, 7, 6),
            (3, 0, 4, 7),
        ],
        "gold" if rich else "mineral_bed",
    )
    for x, y, r, h, lean, tilt in (
        (-0.62, 0.08, 0.2, 0.95, -0.12, 0.05),
        (-0.2, 0.12, 0.25, 1.45, -0.08, 0.05),
        (0.3, 0.1, 0.23, 1.2, 0.12, 0.04),
        (0.68, 0.0, 0.18, 0.8, 0.1, 0.0),
        (-0.42, -0.24, 0.15, 0.6, -0.08, -0.06),
        (0.08, -0.24, 0.17, 0.75, 0.03, -0.06),
        (0.48, -0.25, 0.14, 0.5, 0.1, -0.05),
    ):
        rings = []
        for k, z in ((0.85, 0.06), (1.0, h * 0.68)):
            t = z / h
            rings.append(
                [
                    (x + a * k + lean * t, y + b * k * 0.85 + tilt * t, z)
                    for a, b, _ in circle(r, 0, 6)
                ]
            )
        rings.append([(x + lean * 1.1, y + tilt, h)])
        # Alternate facets catch the light like cut gemstone.
        sides = [1 + i % 2 for i in range(6)]
        shard = stack(rings, list(colors))
        for polygon, slot in zip(shard.data.polygons, [*sides, *sides[::-1], 0]):
            polygon.material_index = slot


def vespene_geyser(rich):
    """Three hollow, flared rock vents; recessed gas is a static palette hint."""
    gas = "rich_vespene" if rich else "vespene"
    glow = "rich_vespene_light" if rich else "vespene_light"
    # The low rock shelf spans the full 3x3 placement footprint.
    h, c = 1.47, 0.42
    hull(
        [(h, h - c), (h - c, h), (c - h, h), (-h, h - c)],
        0,
        0.14,
        "geyser_shadow",
        0.04,
    )
    lathe((0, 0, 0.12), [(1.38, 0), (1.12, 0.12)], "geyser_stone", 10)
    for vent, (x, y, radius, mouth, height) in enumerate(
        (
            (0.36, 0.34, 0.94, 0.39, 1.66),
            (-0.65, 0.08, 0.70, 0.30, 1.10),
            (0.02, -0.65, 0.62, 0.27, 0.78),
        )
    ):
        n = 10
        phase = vent * 0.43
        vertices = []
        # The rim and descending inner wall make a real open cavity.
        for ring_index, (r, z) in enumerate(
            (
                (radius, 0.10),
                (radius * 0.69, height * 0.38),
                (mouth * 1.15, height * 0.78),
                (mouth, height),
                (mouth * 0.75, height - 0.035),
                (mouth * 0.60, height - 0.24),
            )
        ):
            for i in range(n):
                angle = math.tau * i / n + phase
                jag = 1 + 0.075 * math.sin(i * 2.4 + phase)
                rim = 0.045 * math.sin(i * 2.1 + phase) if ring_index >= 2 else 0
                vertices.append(
                    (
                        x + r * jag * math.cos(angle),
                        y + r * jag * math.sin(angle),
                        z + rim,
                    )
                )
        faces, slots = [], []
        for level in range(5):
            for i in range(n):
                j = (i + 1) % n
                a, b = level * n, (level + 1) * n
                faces.append((a + i, a + j, b + j, b + i))
                slots.append(2 if level == 4 else 1 if level == 3 or i % 4 == 0 else 0)
        # Recessed gas is static color, not an inferred smoke/depletion state.
        center = len(vertices)
        vertices.append((x, y, height - 0.25))
        for i in range(n):
            faces.append((center, 5 * n + i, 5 * n + (i + 1) % n))
            slots.append(3 + (i % 3 == 0))
        part(
            vertices,
            faces,
            ("geyser_stone", "geyser_ridge", "geyser_shadow", gas, glow),
            slots=slots,
        )
    for i, (_, x, y) in enumerate(around(8, 1.2, math.pi / 8)):
        rock(
            (x, y, 0.2),
            (0.24, 0.24, 0.18 + (i % 3) * 0.05),
            "geyser_ridge" if i % 3 == 0 else "geyser_stone",
            i,
            6,
        )


def slab(size, mat):
    """Exact ground outline; 6x6 clusters keep four whole one-cell corner holes."""
    if size != 6:
        hull([(1, 1), (-1, 1)], 0, 0.12, mat)
        return
    hull([(3, 0), (3, 2), (2, 2), (2, 3), (-2, 3), (-2, 2), (-3, 2)], 0, 0.12, mat)


def boulders(size, colors):
    if size == 6:
        stones = (
            (0.1, 0.1, 1.6, 1.6),
            (-1.85, 0.5, 1.14, 1.15),
            (1.85, -0.5, 1.14, 1.3),
            (0.45, -1.85, 1.14, 1.05),
            (-0.45, 1.85, 1.14, 1.25),
            (-1.3, -1.25, 0.72, 0.8),
            (1.3, 1.25, 0.72, 0.9),
            (-1.55, 1.55, 0.44, 0.5),
            (1.55, -1.55, 0.44, 0.55),
            (2.35, 1.2, 0.6, 0.6),
            (-2.35, -1.2, 0.6, 0.55),
            (-0.9, -2.4, 0.55, 0.5),
            (0.95, 2.4, 0.55, 0.55),
        )
    else:
        stones = (
            (-0.36, -0.34, 0.62, 0.65),
            (0.48, -0.48, 0.5, 0.5),
            (0.32, 0.36, 0.64, 0.9),
            (-0.55, 0.52, 0.44, 0.5),
        )
    for i, (x, y, r, h) in enumerate(stones):
        rock((x, y, h * 0.5), (r, r, h * 0.6), colors[i % 2], 11 + i * 3 + size, 7)


def scrap(size, colors):
    """Broken plating and girders, not boulders."""
    rng = random.Random(size)
    if size == 6:
        spots = [(0, 0), (1.9, 0.4), (-1.9, -0.4), (0.4, -1.95), (-0.4, 1.95)]
        spots += [(1.15, 1.2), (-1.15, -1.2), (1.2, -1.15), (-1.2, 1.15), (0.2, 0.3)]
        scale = 1.0
    else:
        spots = [(-0.42, -0.4), (0.42, 0.4), (0.4, -0.42), (-0.42, 0.4), (0, 0.05)]
        scale = 0.5
    for i, (x, y) in enumerate(spots):
        lift = 0.55 if i in (0, len(spots) - 1) else 0.3
        box(
            (x, y, lift * scale + 0.1),
            (1.5 * scale, 1.15 * scale, 0.42 * scale),
            "iron" if i % 4 == 3 else colors[i % 2],
            (rng.uniform(-0.35, 0.35), rng.uniform(-0.35, 0.35), rng.uniform(0, 3)),
            (0.75, 0.85),
        )
    reach = 1.9 if size == 6 else 0.6
    for i in range(3):
        c, s = math.cos(0.6 + i * 2.1) * reach, math.sin(0.6 + i * 2.1) * reach
        beam((-c * 0.6, -s * 0.6, 0.3), (c, s, 1.7 * scale), 0.11 * scale, "steel", n=4)
    for x, y, a in ((0.3, -0.7, 0.4), (-0.9, 0.8, 1.9)):
        box(
            (x * scale * 1.6, y * scale * 1.6, 1.0 * scale),
            (1.1 * scale, 0.3 * scale, 0.14),
            "hazard",
            (0.2, 0.2, a),
        )


def shards(size):
    """Upright ice needles over a cracked shelf."""
    rng = random.Random(5)
    spots = (
        [(0, 0, 0.95, 2.6), (-1.7, 0.4, 0.75, 1.8), (1.7, -0.5, 0.75, 2.0)]
        + [(0.4, -1.8, 0.7, 1.5), (-0.5, 1.8, 0.7, 1.8), (1.1, 1.0, 0.6, 1.6)]
        + [(-1.0, -1.1, 0.5, 1.3), (2.4, 0.9, 0.35, 0.9), (-2.4, -0.9, 0.35, 0.9)]
        if size == 6
        else [(0, 0.1, 0.4, 1.5), (-0.5, -0.35, 0.3, 0.95), (0.52, -0.3, 0.3, 1.05)]
        + [(0.35, 0.55, 0.26, 0.8), (-0.5, 0.5, 0.26, 0.7)]
    )
    for i, (x, y, r, h) in enumerate(spots):
        lean = (rng.uniform(-0.16, 0.16), rng.uniform(-0.16, 0.16), 0)
        lathe(
            (x, y, 0.05),
            [(r, 0), (r * 0.8, h * 0.6), (0, h)],
            "ice_light" if i % 2 == 0 else "ice",
            5,
            lean,
        )


def rock_tower():
    slab(2, "rock_dark")
    boulders(2, ("rock", "rock_light"))
    for i, (x, r) in enumerate(((0.05, 0.62), (-0.08, 0.56), (0.06, 0.6), (0, 0.72))):
        rock(
            (x, 0, 1.0 + i * 0.68),
            (r, r, 0.45),
            ("rock_light", "rock")[i % 2],
            40 + i,
            7,
        )


def terran_tower():
    slab(2, "iron")
    for x in (-0.62, 0.62):
        for y in (-0.62, 0.62):
            beam((x, y, 0.1), (x * 0.9, y * 0.9, 2.7), 0.12, "steel", None, 4)
        beam((x, -0.6, 0.4), (x, 0.6, 2.4), 0.07, "iron", None, 4)
        beam((x, 0.6, 0.4), (x, -0.6, 2.4), 0.07, "iron", None, 4)
    box((0, 0, 1.4), (0.7, 0.7, 2.4), "dark")
    box((0, 0, 2.85), (1.8, 1.8, 0.4), "rubble_light", top=(0.9, 0.9))
    box((0, 0, 3.15), (1.1, 1.1, 0.24), "iron")
    for y in (-0.88, 0.88):
        box((0, y, 2.82), (1.2, 0.1, 0.16), "hazard")


def xelnaga_tower():
    # Static alien watchtower: stone petals around a glowing core, no team paint.
    lathe((0, 0, 0), [(1.08, 0), (0.95, 0.24)], "rock_light", 8)
    lathe((0, 0, 0.24), [(0.66, 0), (0.4, 0.3), (0.2, 1.3)], "rock", 8)
    for _, x, y in around(4, 1):
        tube(
            [
                (x * 0.72, y * 0.72, 0.2),
                (x * 0.82, y * 0.82, 1.3),
                (x * 0.3, y * 0.3, 2.6),
            ],
            [0.2, 0.18, 0],
            "rock_light",
        )
    gem((0, 0, 1.8), (0.32, 0.32, 0.55), "light", 6)
    ring((0, 0, 1.2), 0.5, 0.06, "goldlight", n=10)


def author(name):
    size = footprint(name)[0]
    if name.endswith("MineralField"):
        mineral_field(name.startswith("Rich"))
    elif name in GEYSERS:
        vespene_geyser(name.startswith("Rich"))
    elif name == "XelNagaTower":
        xelnaga_tower()
    elif name == "CollapsibleRockTower":
        rock_tower()
    elif name == "CollapsibleTerranTower":
        terran_tower()
    elif name.startswith("Rock"):
        slab(size, "rock_dark")
        boulders(size, ("rock_light", "rock"))
    elif name.startswith("Debris"):
        slab(size, "dark")
        scrap(size, ("rubble_light", "rubble"))
    else:
        slab(size, "ice_dark")
        shards(size)
        cone((0, 0, 0.2), size * 0.42, 0.24, "ice", size * 0.3, 9)
