"""Protoss miniatures. Units are authored in radius units: a body about 2 wide."""

import math

from kit import (
    SIDES,
    around,
    ball,
    beam,
    box,
    cone,
    dome,
    gem,
    hull,
    lathe,
    plate,
    ring,
    tube,
    wing,
    wings,
)

HALF = math.pi / 2


def warrior(armor="gold", width=0.3, robe=None):
    """Digitigrade legs, narrow waist and the backswept Protoss head."""
    for s in SIDES:
        tube(
            [
                (0.05, s * width, 1.0),
                (0.25, s * width * 1.2, 0.62),
                (-0.12, s * width * 1.3, 0.32),
                (0.15, s * width * 1.3, 0.02),
            ],
            [0.17, 0.15, 0.1, 0.13],
            armor,
        )
    if robe:
        wing([(0.24, 0.24, 1.05), (0.24, -0.24, 1.05), (0.42, 0, 0.15)], 0.08, robe)
    box((0, 0, 1.25), (0.46, 0.5, 0.62), armor, top=(1.1, 1.5))
    tube([(0.3, 0, 1.76), (0, 0, 1.9), (-0.5, 0, 1.98)], [0.13, 0.21, 0.03], "navy", 6)
    for s in SIDES:
        gem((0.24, s * 0.1, 1.84), (0.07, 0.05, 0.05), "light")


def zealot():
    # Wide curved pauldrons and two forward psi blades.
    warrior("gold", 0.3, "team")
    for s in SIDES:
        ball((-0.05, s * 0.68, 1.55), (0.42, 0.34, 0.26), "goldlight", 8, 4)
        ball((-0.05, s * 0.78, 1.68), (0.3, 0.26, 0.2), "team", 6, 4)
        tube([(0, s * 0.68, 1.4), (0.45, s * 0.72, 1.12)], [0.13, 0.16], "gold")
        plate(
            [(0.4, s * 0.6), (0.4, s * 0.86), (1.65, s * 0.74)],
            1.05,
            0.09,
            "light",
        )


def adept():
    # Long back crest, glaive launcher on one arm, round shield on the other.
    warrior("purple", 0.24, "team")
    wing([(-0.15, 0.3, 1.6), (-0.15, -0.3, 1.6), (-1.15, 0, 1.75)], 0.12, "team")
    for s in SIDES:
        ball((0, s * 0.48, 1.52), (0.24, 0.2, 0.2), "goldlight", 6, 4)
        beam((0, s * 0.5, 1.45), (0.5, s * 0.72, 1.15), 0.09, "gold")
    ring((0.85, -0.78, 1.15), 0.42, 0.11, "light", n=10)
    beam((0.4, -0.72, 1.15), (0.95, -0.78, 1.15), 0.1, "gold")
    lathe((0.62, 0.8, 1.15), [(0.34, 0), (0.26, 0.12)], "goldlight", 6, (0, HALF, 0))


def high_templar():
    # Floating robe with a tall split collar and charged hands.
    lathe(
        (-0.05, 0, 0.12),
        [(0.3, 0), (0.72, 0.18), (0.42, 0.85), (0.34, 1.25)],
        "white",
        8,
    )
    box((0.42, 0, 0.75), (0.18, 0.3, 0.95), "team", (0, -0.25, 0))
    for s in SIDES:
        wing(
            [(-0.2, s * 0.1, 1.25), (-0.45, s * 0.7, 2.15), (0.05, s * 0.45, 1.35)],
            0.08,
            "goldlight",
        )
        beam((0, s * 0.38, 1.35), (0.55, s * 0.62, 1.3), 0.12, "white")
        gem((0.72, s * 0.65, 1.38), (0.22, 0.22, 0.26), "light", 6)
    tube([(0.25, 0, 1.6), (-0.05, 0, 1.72), (-0.5, 0, 1.8)], [0.12, 0.2, 0.03], "navy")


def dark_templar():
    # Black cloak and one huge green warp scythe held out to the side.
    lathe((-0.1, 0, 0.05), [(0.62, 0), (0.5, 0.75), (0.32, 1.35)], "dark", 7)
    wing([(-0.2, 0.6, 1.45), (-0.2, -0.6, 1.45), (-1.25, 0, 0.35)], 0.12, "team")
    for s in SIDES:
        ball((-0.05, s * 0.42, 1.42), (0.28, 0.22, 0.2), "team", 6, 4)
    tube([(0.3, 0, 1.6), (0, 0, 1.74), (-0.45, 0, 1.78)], [0.12, 0.22, 0.04], "dark")
    for s in SIDES:
        gem((0.26, s * 0.1, 1.68), (0.08, 0.05, 0.05), "green")
    beam((0, -0.45, 1.3), (0.5, -0.8, 1.15), 0.1, "purple")
    plate(
        [(0.3, -0.62), (0.45, -1.2), (1.3, -1.15), (2.0, -0.2), (1.15, -0.72)],
        1.1,
        0.1,
        "green",
    )


def archon():
    # Blazing energy sphere crossed by team-coloured arcs.
    ball((0, 0, 1.15), (0.78, 0.78, 0.86), "light", 10, 6)
    for a, x, y in around(3, 0.2):
        ring(
            (0, 0, 1.15),
            1.05,
            0.17,
            "team",
            (1.15, 0, a),
            (0.3, 2.6),
            8,
        )
    lathe((0, 0, 0.0), [(0, 0), (0.45, 0.22), (0.3, 0.45)], "glass", 8)
    for s in SIDES:
        tube(
            [(0.2, s * 0.65, 1.35), (0.75, s * 0.95, 1.2), (1.15, s * 0.55, 1.35)],
            [0.2, 0.17, 0.05],
            "white",
        )
    tube([(0.45, 0, 1.85), (0.05, 0, 2.05), (-0.45, 0, 2.2)], [0.13, 0.22, 0], "white")


def probe():
    # Small hovering wedge with one eye and two forward tines.
    hull([(0.75, 0), (0.3, 0.42), (-0.6, 0.5), (-0.4, 0)], 0.5, 0.34, "goldlight", 0.25)
    gem((-0.12, 0, 0.92), (0.48, 0.32, 0.24), "team", 6)
    ball((0.62, 0, 0.62), (0.24, 0.24, 0.22), "light", 6, 4)
    for s in SIDES:
        tube(
            [(-0.35, s * 0.42, 0.62), (0.35, s * 0.85, 0.55), (1.15, s * 0.5, 0.45)],
            [0.15, 0.15, 0],
            "gold",
        )
        wing(
            [(-0.35, s * 0.25, 0.7), (-1.1, s * 0.6, 0.95), (-0.65, s * 0.1, 0.65)],
            0.1,
            "team",
        )


def stalker():
    # Dark egg-shaped body on four wide legs, one big eye.
    ball((-0.15, 0, 1.15), (0.68, 0.45, 0.42), "purple", 8, 5)
    ball((-0.3, 0, 1.4), (0.52, 0.36, 0.26), "team", 8, 4)
    ball((0.42, 0, 1.15), (0.24, 0.26, 0.24), "light", 6, 4)
    for s in SIDES:
        for x in (-0.62, 0.55):
            tube(
                [
                    (x * 0.4, s * 0.3, 1.1),
                    (x * 1.2, s * 0.85, 1.35),
                    (x * 1.75, s * 1.25, 0),
                ],
                [0.12, 0.15, 0.03],
                "goldlight",
                4,
            )
    for s in SIDES:
        beam((0.1, s * 0.4, 1.35), (1.0, s * 0.3, 1.25), 0.08, "light", 0.05)
        box((0.0, s * 0.42, 1.36), (0.5, 0.16, 0.2), "gold")


def immortal():
    # Heavy rounded chassis carrying two massive barrels.
    ball((-0.1, 0, 0.95), (0.72, 0.55, 0.42), "gold", 8, 5)
    ball((-0.3, 0, 1.22), (0.55, 0.42, 0.32), "team", 8, 4)
    ball((0.5, 0, 1.0), (0.2, 0.22, 0.16), "light", 6, 4)
    for s in SIDES:
        for x in (-0.6, 0.35):
            tube(
                [
                    (x, s * 0.4, 0.85),
                    (x * 1.35, s * 0.75, 0.7),
                    (x * 1.5, s * 0.85, 0),
                ],
                [0.2, 0.2, 0.17],
                "bronze",
            )
        ball((-0.05, s * 0.78, 1.28), (0.48, 0.32, 0.36), "goldlight", 8, 4)
        beam((0.2, s * 0.8, 1.28), (1.05, s * 0.8, 1.22), 0.24, "gold", 0.2, 8)
        beam((1.0, s * 0.8, 1.22), (1.2, s * 0.8, 1.21), 0.27, "navy", None, 8)
        beam((1.18, s * 0.8, 1.21), (1.3, s * 0.8, 1.2), 0.17, "light", None, 8)


def colossus():
    # Towering stilts under a wide, flat head.
    for s in SIDES:
        for x in (-0.55, 0.45):
            tube(
                [
                    (x * 0.4, s * 0.25, 3.0),
                    (x * 1.3, s * 0.78, 2.3),
                    (x * 1.5, s * 0.85, 1.2),
                    (x * 2.0, s * 1.1, 0),
                ],
                [0.13, 0.17, 0.1, 0.04],
                "goldlight",
                5,
            )
            ball((x * 1.3, s * 0.78, 2.3), (0.2, 0.2, 0.2), "gold", 6, 3)
    ball((-0.15, 0, 3.1), (0.62, 0.45, 0.32), "gold", 8, 4)
    ball((-0.25, 0, 3.32), (0.5, 0.36, 0.22), "team", 8, 4)
    ball((0.42, 0, 3.12), (0.2, 0.28, 0.16), "light", 6, 4)
    for s in SIDES:
        wing(
            [
                (0.1, s * 0.3, 3.2),
                (0.25, s * 0.95, 3.35),
                (-0.45, s * 0.95, 3.35),
                (-0.45, s * 0.3, 3.2),
            ],
            0.14,
            "team",
        )
        beam((-0.35, s * 0.95, 3.35), (0.8, s * 0.95, 3.3), 0.15, "goldlight", 0.12, 6)
        gem((0.88, s * 0.95, 3.3), (0.24, 0.14, 0.14), "orange", 6)


def disruptor():
    # Violet energy ball rolling inside crossed gold hoops.
    ball((0, 0, 0.95), (0.6, 0.6, 0.6), "plasma", 10, 6)
    ring((0, 0, 0.95), 0.86, 0.13, "goldlight", (HALF, 0, math.pi / 4), n=12)
    ring((0, 0, 0.95), 0.86, 0.13, "goldlight", (HALF, 0, -math.pi / 4), n=12)
    lathe((0, 0, 1.72), [(0.34, 0), (0.22, 0.18)], "team", 6)
    for s in SIDES:
        ball((0, s * 0.86, 0.95), (0.26, 0.17, 0.26), "team", 6, 4)


def sentry():
    # Cradle the exposed orb in a pair of swept vanes, not a second Disruptor cage.
    ball((0, 0, 1.0), (0.58, 0.58, 0.6), "light", 10, 6)
    ring((0, 0, 0.94), 0.63, 0.13, "gold", n=12)
    for s in SIDES:
        tube(
            [
                (0.68, s * 0.13, 0.82),
                (0.28, s * 0.75, 0.93),
                (-0.46, s * 0.71, 1.15),
                (-1.09, s * 0.42, 1.42),
            ],
            [0.07, 0.21, 0.18, 0],
            "goldlight",
            6,
        )
        ball((0.05, s * 0.74, 1.12), (0.36, 0.2, 0.2), "team", 6, 4)
    lathe((0, 0, 0.35), [(0.02, 0), (0.24, 0.3), (0.3, 0.42)], "gold", 6)


def observer():
    # A hooded lens and two split, upward curling sensor horns.
    ball((0, 0, 0.8), (0.55, 0.4, 0.34), "gold", 8, 4)
    ball((0.42, 0, 0.8), (0.34, 0.34, 0.34), "light", 8, 5)
    ball((0.7, 0, 0.8), (0.1, 0.13, 0.13), "navy", 6, 3)
    ring((0.49, 0, 0.8), 0.35, 0.09, "bronze", (0, math.pi / 2, 0), n=10)
    dome((0, 0, 0.97), (0.5, 0.39, 0.29), "team", 8, 3)
    for s in SIDES:
        tube(
            [
                (0.24, s * 0.27, 0.8),
                (-0.28, s * 0.61, 0.89),
                (-0.76, s * 0.52, 1.26),
                (-0.97, s * 0.22, 1.47),
            ],
            [0.12, 0.18, 0.1, 0],
            "goldlight",
            6,
        )


def warp_prism(phasing=False):
    # Four-bladed star; phasing mode spreads around an energy field.
    gem((0, 0, 0.85), (0.42, 0.42, 0.6), "light" if phasing else "team", 6)
    for a, x, y in around(4, 1, math.pi / 4):
        c, s = math.cos(a), math.sin(a)
        reach = 1.45 if phasing else 1.3
        inner = 0.62 if phasing else 0.3
        wing(
            [
                (c * inner - s * 0.32, s * inner + c * 0.32, 0.75),
                (c * reach, s * reach, 0.95),
                (c * inner + s * 0.32, s * inner - c * 0.32, 0.75),
            ],
            0.2,
            "goldlight",
        )
        wing(
            [
                (c * inner - s * 0.14, s * inner + c * 0.14, 0.92),
                (c * reach * 0.8, s * reach * 0.8, 1.06),
                (c * inner + s * 0.14, s * inner - c * 0.14, 0.92),
            ],
            0.12,
            "team",
        )
    if phasing:
        ring((0, 0, 0.7), 1.12, 0.1, "light", n=16)


def phoenix():
    # Forward crescent wings around a slim hull.
    hull([(0.75, 0), (0.35, 0.24), (-0.75, 0.2)], 0.55, 0.36, "gold", 0.3)
    dome((0.25, 0, 0.85), (0.34, 0.16, 0.18), "light", 6, 2)
    wings(
        [
            (-0.1, 0.15, 0.72),
            (0.25, 0.8, 0.76),
            (1.25, 1.15, 0.7),
            (0.1, 1.3, 0.74),
            (-0.7, 0.6, 0.74),
            (-0.7, 0.15, 0.72),
        ],
        0.14,
        "goldlight",
    )
    wings([(-0.1, 0.3, 0.84), (0.15, 0.95, 0.86), (-0.55, 0.5, 0.84)], 0.1, "team")
    wing([(-0.35, 0, 0.8), (-1.15, 0, 1.25), (-0.8, 0, 0.7)], 0.1, "team")
    for s in SIDES:
        gem((-0.62, s * 0.62, 0.74), (0.24, 0.14, 0.14), "light", 6)


def void_ray():
    # Three long prongs aimed at one focus.
    gem((-0.35, 0, 0.9), (0.55, 0.36, 0.36), "light", 6)
    lathe(
        (-0.75, 0, 0.9), [(0.4, -0.25), (0.52, 0), (0.3, 0.25)], "gold", 8, (0, HALF, 0)
    )
    for s in SIDES:
        tube(
            [(-0.85, s * 0.35, 0.85), (-0.2, s * 0.72, 0.82), (1.45, s * 0.24, 0.85)],
            [0.17, 0.24, 0.03],
            "goldlight",
        )
        wing(
            [(-0.2, s * 0.66, 0.98), (-1.15, s * 1.05, 1.05), (-0.75, s * 0.35, 1.0)],
            0.12,
            "team",
        )
    tube([(-0.95, 0, 1.15), (-0.2, 0, 1.5), (1.3, 0, 1.08)], [0.15, 0.2, 0.03], "team")
    gem((1.35, 0, 0.92), (0.2, 0.13, 0.13), "light")


def oracle():
    # Closed oval frame around a teal eye, with a split tail.
    ring((0.2, 0, 0.85), 0.82, 0.2, "goldlight", n=12, tall=0.8)
    ball((0.2, 0, 0.88), (0.48, 0.48, 0.38), "green", 8, 5)
    ball((0.5, 0, 1.0), (0.17, 0.2, 0.2), "dark", 6, 4)
    for s in SIDES:
        wing(
            [(-0.3, s * 0.55, 0.92), (-1.5, s * 0.75, 1.1), (-0.65, s * 0.12, 0.9)],
            0.14,
            "team",
        )
        wing(
            [(0.5, s * 0.8, 0.95), (-0.25, s * 1.25, 1.05), (-0.3, s * 0.78, 0.95)],
            0.12,
            "team",
        )


def tempest():
    # Enormous open claw: two arms curling round a charged orb.
    ball((0.35, 0, 0.9), (0.36, 0.36, 0.36), "light", 8, 5)
    hull([(0.0, 0), (-0.3, 0.38), (-1.1, 0.26), (-1.3, 0)], 0.65, 0.5, "gold", 0.3)
    ball((-0.6, 0, 1.18), (0.42, 0.26, 0.2), "team", 8, 4)
    for s in SIDES:
        tube(
            [
                (-0.6, s * 0.25, 0.9),
                (-0.25, s * 1.0, 0.92),
                (0.55, s * 1.12, 0.92),
                (1.3, s * 0.55, 0.88),
            ],
            [0.24, 0.27, 0.22, 0],
            "goldlight",
            6,
            0.8,
        )
        wing(
            [(-0.35, s * 0.8, 1.1), (0.35, s * 1.25, 1.12), (-0.75, s * 1.5, 1.2)],
            0.14,
            "team",
        )


def carrier():
    # Long vaulted hull, twin prows and lit hangar slots.
    for s in SIDES:
        plate(
            [
                (1.55, s * 0.32),
                (0.9, s * 0.66),
                (-0.7, s * 0.7),
                (-1.25, s * 0.3),
                (0.5, s * 0.12),
            ],
            0.5,
            0.45,
            "gold",
            0.18,
        )
        for x in (-0.55, -0.05, 0.45):
            box((x, s * 0.68, 0.72), (0.34, 0.16, 0.2), "light")
        gem((1.3, s * 0.34, 0.82), (0.32, 0.14, 0.14), "light")
    ball((-0.25, 0, 0.92), (1.05, 0.42, 0.42), "goldlight", 10, 5)
    ball((-0.3, 0, 1.18), (0.8, 0.24, 0.3), "team", 8, 4)
    for s in SIDES:
        wing(
            [(-0.5, s * 0.6, 0.95), (-1.45, s * 0.95, 1.15), (-1.0, s * 0.35, 0.95)],
            0.14,
            "team",
        )


def mothership():
    # Broad disc, three team arcs and a hanging core.
    lathe(
        (0, 0, 0.85),
        [(0.35, -0.45), (0.95, -0.1), (1.2, 0.05), (0.7, 0.28), (0.4, 0.4)],
        "goldlight",
        14,
    )
    ring((0, 0, 1.19), 0.61, 0.19, "bronze", n=12)
    ring((0, 0, 1.32), 0.54, 0.07, "light", n=12)
    gem((0, 0, 1.39), (0.43, 0.43, 0.54), "light", 6)
    for a, x, y in around(3, 1, math.pi / 3):
        ring((0, 0, 1.05), 1.15, 0.25, "team", (0, 0, a - 0.89), (0, 1.78), 8, tall=0.7)
        plate(
            [(1.68, 0), (0.89, 0.39), (0.54, 0), (0.89, -0.39)],
            1.09,
            0.34,
            "gold",
            0.27,
            rot=(0, 0, a),
        )
        gem((x, y, 1.44), (0.24, 0.13, 0.13), "team", rot=(0, 0, a))
        wing(
            [
                (-x * 0.74 - y * 0.36, -y * 0.74 + x * 0.36, 1.02),
                (-x * 1.36, -y * 1.36, 1.24),
                (-x * 0.74 + y * 0.36, -y * 0.74 - x * 0.36, 1.02),
            ],
            0.16,
            "gold",
        )
    lathe((0, 0, 0.0), [(0, 0), (0.24, 0.35), (0.12, 0.5)], "light", 6)


UNITS = {
    "Probe": probe,
    "Zealot": zealot,
    "Stalker": stalker,
    "Sentry": sentry,
    "Adept": adept,
    "HighTemplar": high_templar,
    "DarkTemplar": dark_templar,
    "Archon": archon,
    "Immortal": immortal,
    "Colossus": colossus,
    "Disruptor": disruptor,
    "Observer": observer,
    "WarpPrism": warp_prism,
    "WarpPrismPhasing": lambda: warp_prism(True),
    "Phoenix": phoenix,
    "VoidRay": void_ray,
    "Oracle": oracle,
    "Tempest": tempest,
    "Carrier": carrier,
    "Mothership": mothership,
}


# Buildings: authored in map cells on their nominal footprint.
def plinth(size, z=0.22):
    """Gold rim filling the placement footprint around a dark deck."""
    h = size / 2 - 0.03
    if size == 5:
        # Whole one-cell corner cutouts, matching the placement footprint.
        half = [(h, 0), (h, 1.5), (1.5, 1.5), (1.5, h), (-1.5, h), (-1.5, 1.5)]
        hull([*half, (-h, 1.5)], 0, z, "gold", 0.02)
        lathe((0, 0, z), [(2.2, 0), (2.15, 0.06)], "deck", 8)
        return
    c = 0.22
    hull([(h, h - c), (h - c, h), (c - h, h), (-h, h - c)], 0, z, "gold", 0.03)
    k, c = h * 0.88, 0.4
    hull([(k, k - c), (k - c, k), (c - k, k), (-k, k - c)], z, 0.06, "deck", 0.02)


def fang(a, radius, height, thick, mat="goldlight", tip=0.3, z=0.25, belly=1.12):
    """Curved pillar at angle a, leaning in to `tip` times its radius."""
    c, s = math.cos(a), math.sin(a)
    tube(
        [
            (c * radius, s * radius, z),
            (c * radius * belly, s * radius * belly, z + height * 0.45),
            (c * radius * tip, s * radius * tip, z + height),
        ],
        [thick, thick * 0.9, thick * 0.15],
        mat,
    )


def nexus():
    # Stepped pyramid, four team sails and a floating crystal.
    plinth(5)
    lathe((0, 0, 0.3), [(2.0, 0), (1.35, 0.85)], "gold", 4)
    lathe((0, 0, 1.15), [(1.25, 0), (0.7, 0.75)], "goldlight", 4)
    gem((0, 0, 2.75), (0.48, 0.48, 0.95), "light", 6)
    for a, x, y in around(4, 1):
        wing(
            [
                (x * 1.95, y * 1.95, 0.35),
                (x * 1.75, y * 1.75, 2.0),
                (x * 0.8, y * 0.8, 1.1),
            ],
            0.42,
            "team",
        )
    for a, x, y in around(4, 1.95, math.pi / 4):
        gem((x * 0.92, y * 0.92, 0.75), (0.28, 0.28, 0.6), "light")


def pylon():
    # One tall floating crystal in a gold cradle.
    plinth(2)
    gem((0, 0, 1.55), (0.55, 0.55, 1.15), "light", 6, belt=0.15)
    ring((0, 0, 1.0), 0.68, 0.12, "team", n=10)
    for a in (HALF, -HALF, 0, math.pi):
        fang(a, 0.72, 0.95, 0.15, tip=0.75)


def gateway(warp=False):
    # Freestanding arch; the warp gate is open and filled with light.
    plinth(3)
    for s in SIDES:
        tube(
            [
                (0, s * 1.05, 0.25),
                (-0.05, s * 1.14, 1.1),
                (0, s * 0.95, 2.0),
                (0.05, s * (0.42 if warp else 0.05), 2.45),
            ],
            [0.4, 0.34, 0.3, 0.12],
            "goldlight",
            6,
        )
        ball((-0.02, s * 1.18, 1.35), (0.42, 0.26, 0.5), "team", 6, 4)
    if warp:
        ball((0, 0, 1.35), (0.19, 0.86, 0.86), "navy", 12, 6)
        ring((0.08, 0, 1.35), 0.76, 0.14, "light", (0, HALF, 0), n=16)
        ring((0.17, 0, 1.35), 0.52, 0.06, "team", (0, HALF, 0), n=12)
        gem((0, 0, 2.6), (0.2, 0.2, 0.32), "light", 6)
    else:
        box((0, 0, 0.95), (0.3, 1.7, 1.4), "navy", top=(0.8, 0.7))
        gem((0.18, 0, 1.15), (0.14, 0.3, 0.45), "light")
    for x in (-0.95, 0.95):
        box((x, 0, 0.4), (0.7, 1.0, 0.24), "gold", top=(0.7, 0.8))


def cybernetics_core():
    # A compact hub surrounded by five smaller processor nodes.
    plinth(3)
    lathe((0, 0, 0.28), [(0.82, 0), (0.55, 0.68), (0.71, 0.94)], "gold", 10)
    ring((0, 0, 1.22), 0.53, 0.16, "team", n=12)
    dome((0, 0, 1.22), (0.34, 0.34, 0.3), "goldlight", 8, 3)
    for _, x, y in around(5, 1.01):
        lathe((x, y, 0.28), [(0.44, 0), (0.39, 0.48), (0.44, 0.6)], "bronze", 8)
        ring((x, y, 0.88), 0.34, 0.1, "goldlight", n=8)
        dome((x, y, 0.88), (0.23, 0.23, 0.15), "light", 6, 2)
    for s in SIDES:
        fang(math.pi + s * 0.32, 1.08, 1.73, 0.22, "goldlight", 0.76)


def forge():
    # Anvil block with a glowing trough.
    plinth(3)
    hull(
        [(1.15, 0.45), (0.6, 0.95), (-0.6, 0.95), (-1.15, 0.45)], 0.3, 0.65, "gold", 0.2
    )
    box((0, 0, 1.0), (1.35, 0.36, 0.14), "orange")
    for s in SIDES:
        tube(
            [(-0.75, s * 0.85, 0.4), (-0.35, s * 1.05, 1.35), (0.65, s * 0.6, 1.55)],
            [0.27, 0.24, 0.06],
            "team",
        )
    gem((-0.95, 0, 1.4), (0.24, 0.24, 0.55), "light", 6)


def twilight_council():
    # Three monoliths facing a dark pool of light.
    plinth(3)
    lathe((0, 0, 0.3), [(0.7, 0), (0.6, 0.12)], "navy", 6)
    gem((0, 0, 1.0), (0.3, 0.3, 0.5), "light", 6)
    for a, x, y in around(3, 0.98):
        box((x, y, 1.15), (0.34, 0.8, 1.75), "purple", (0, 0, a), (0.6, 0.6), -0.18)
        box(
            (x * 1.16, y * 1.16, 1.1),
            (0.16, 0.42, 1.35),
            "team",
            (0, 0, a),
            (0.8, 0.6),
            -0.14,
        )


def templar_archive():
    # Temple: roofed colonnade under a hovering crystal.
    plinth(3)
    for _, x, y in around(6, 0.98):
        beam((x, y, 0.3), (x, y, 1.45), 0.15, "white", 0.12, 6)
    lathe((0, 0, 0.3), [(0.55, 0), (0.45, 1.15)], "navy", 6)
    lathe((0, 0, 1.45), [(1.25, 0), (1.15, 0.2), (0.4, 0.62)], "team", 6)
    ring((0, 0, 1.56), 1.18, 0.09, "goldlight", n=6)
    gem((0, 0, 2.5), (0.26, 0.26, 0.5), "light", 6)


def dark_shrine():
    # Black obelisk splitting around a green flame.
    plinth(2)
    for s in SIDES:
        tube(
            [(0, s * 0.6, 0.2), (0, s * 0.72, 1.3), (0, s * 0.12, 2.75)],
            [0.34, 0.27, 0],
            "purple",
        )
        ball((0, s * 0.68, 0.75), (0.34, 0.24, 0.4), "team", 6, 4)
    gem((0, 0, 1.25), (0.26, 0.24, 0.8), "green", 6)


def robotics_facility():
    # Assembly cradle: two arms over an open dark bay.
    plinth(3)
    lathe((0.15, 0, 0.3), [(0.95, 0), (0.88, 0.3)], "gold", 8)
    cone((0.15, 0, 0.64), 0.66, 0.08, "navy", 0.6, 8)
    gem((0.15, 0, 0.95), (0.26, 0.26, 0.26), "orange", 6)
    for s in SIDES:
        tube(
            [
                (-0.95, s * 0.7, 0.3),
                (-0.9, s * 1.1, 1.3),
                (-0.1, s * 0.9, 2.0),
                (0.65, s * 0.35, 1.75),
            ],
            [0.32, 0.3, 0.24, 0.06],
            "goldlight",
            6,
        )
        ball((-0.75, s * 1.0, 1.35), (0.44, 0.27, 0.42), "team", 6, 4)


def robotics_bay():
    # A fan of upright sockets behind a recessed assembly well.
    plinth(3)
    lathe((0.28, 0, 0.28), [(1.02, 0), (0.89, 0.48), (0.58, 0.66)], "gold", 10)
    ring((0.28, 0, 0.92), 0.53, 0.12, "bronze", n=10)
    dome((0.28, 0, 0.93), (0.32, 0.32, 0.18), "light", 8, 2)
    for y in (-0.94, 0, 0.94):
        x = -0.97 + 0.55 * abs(y)
        h = 2.05 - 0.48 * abs(y)
        lathe(
            (x, y, 0.28), [(0.42, 0), (0.26, h - 0.72), (0.42, h - 0.28)], "bronze", 8
        )
        ring((x, y, h), 0.32, 0.11, "goldlight", n=8)
        cone((x, y, h), 0.22, 0.05, "navy", 0.22, 8)
    for s in SIDES:
        ball((0.8, s * 0.62, 0.69), (0.46, 0.27, 0.32), "team", 8, 4)


def stargate():
    # Two great horizontal crescents around a launch portal.
    plinth(3)
    ball((0, 0, 1.0), (0.6, 0.6, 0.34), "light", 10, 5)
    for s in SIDES:
        ring(
            (0, 0, 1.05),
            1.08,
            0.32,
            "goldlight",
            (0, 0, s * HALF),
            (-1.2, 1.2),
            9,
        )
        ring((0, 0, 1.4), 1.08, 0.18, "team", (0, 0, s * HALF), (-0.9, 0.9), 7)
        box((0, s * 1.0, 0.55), (0.6, 0.4, 0.6), "gold", top=(0.7, 0.7))


def fleet_beacon():
    # A suspended globe inside crossing meridians.
    plinth(3)
    lathe((0, 0, 0.3), [(0.8, 0), (0.35, 0.5), (0.2, 1.4), (0.3, 1.9)], "gold", 8)
    ring((0, 0, 0.95), 1.05, 0.15, "goldlight", n=14)
    ball((0, 0, 2.12), (0.72, 0.72, 0.72), "light", 12, 6)
    for tilt in (-0.92, 0.92):
        ring((0, 0, 2.12), 0.82, 0.07, "team", (tilt, 0, 0.48), n=16)
    for a, x, y in around(4, 0.95, math.pi / 4):
        beam((x, y, 0.3), (x, y, 0.95), 0.12, "team")


def assimilator():
    # Domed shell with four glowing green ports.
    plinth(3)
    dome((0, 0, 0.3), (1.05, 1.05, 0.95), "gold", 8, 3)
    for a, x, y in around(4, 0.92, math.pi / 4):
        ball((x, y, 0.72), (0.34, 0.34, 0.34), "green", 6, 4)
    for a, x, y in around(4, 1):
        fang(a, 1.15, 1.35, 0.24, "team", 0.35)
    cone((0, 0, 1.35), 0.3, 0.25, "green", 0.2, 8)


def photon_cannon():
    # Orb between two horns, reaching forward.
    plinth(2)
    lathe((0, 0, 0.28), [(0.7, 0), (0.38, 0.5)], "gold", 8)
    ball((0.05, 0, 1.2), (0.42, 0.42, 0.42), "light", 8, 6)
    for s in SIDES:
        tube(
            [(-0.45, s * 0.35, 0.65), (-0.1, s * 0.72, 1.35), (0.85, s * 0.35, 1.45)],
            [0.2, 0.22, 0],
            "goldlight",
        )
        ball((-0.2, s * 0.62, 1.2), (0.32, 0.2, 0.28), "team", 6, 4)


def shield_battery():
    # Floating charge above a shallow three-lobed bowl.
    plinth(2)
    lathe(
        (0, 0, 0.28), [(0.4, 0), (0.75, 0.45), (0.8, 0.6), (0.55, 0.5)], "goldlight", 10
    )
    cone((0, 0, 0.81), 0.55, 0.09, "navy", 0.53, 10)
    ring((0, 0, 0.88), 0.43, 0.07, "light", n=10)
    ball((0, 0, 1.36), (0.38, 0.38, 0.38), "light", 10, 5)
    for a, x, y in around(3, 0.72, math.pi):
        ball((x, y, 0.75), (0.24, 0.24, 0.4), "team", 6, 4)


BUILDINGS = {
    5: {"Nexus": nexus},
    3: {
        "Gateway": gateway,
        "WarpGate": lambda: gateway(True),
        "CyberneticsCore": cybernetics_core,
        "Forge": forge,
        "TwilightCouncil": twilight_council,
        "TemplarArchive": templar_archive,
        "RoboticsFacility": robotics_facility,
        "RoboticsBay": robotics_bay,
        "Stargate": stargate,
        "FleetBeacon": fleet_beacon,
        "Assimilator": assimilator,
    },
    2: {
        "Pylon": pylon,
        "DarkShrine": dark_shrine,
        "PhotonCannon": photon_cannon,
        "ShieldBattery": shield_battery,
    },
}
