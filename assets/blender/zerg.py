"""Zerg miniatures. Units are authored in radius units: a body about 2 wide."""

import math

from kit import (
    SIDES,
    around,
    ball,
    beam,
    cone,
    dome,
    gem,
    hull,
    lathe,
    ring,
    stack,
    tube,
    wing,
    wings,
)

HALF = math.pi / 2


def limbs(xs, reach, knee, hip=0.4, mat="flesh", thick=0.1, inner=0.3):
    """Bent insect legs, mirrored; feet touch the ground."""
    for s in SIDES:
        for x in xs:
            tube(
                [
                    (x * 0.6, s * inner, hip),
                    (x * 1.05, s * reach * 0.75, knee),
                    (x * 1.35, s * reach, 0),
                ],
                [thick, thick * 1.1, thick * 0.35],
                mat,
                4,
            )


def plates(xs, z, width, mat="team", length=0.34, height=0.2):
    """Overlapping back plates, front to rear."""
    for x, w in zip(xs, width):
        ball((x, 0, z), (length, w, height), mat, 8, 4, (0, 0.18, 0))


def drone():
    # Wide crab back, two big inward pincers.
    ball((-0.2, 0, 0.5), (0.8, 0.72, 0.32), "flesh", 8, 4)
    ball((-0.3, 0, 0.64), (0.66, 0.6, 0.3), "team", 8, 4)
    ball((0.55, 0, 0.46), (0.3, 0.32, 0.24), "skin", 6, 4)
    for s in SIDES:
        tube(
            [
                (0.25, s * 0.45, 0.5),
                (0.75, s * 0.95, 0.55),
                (1.2, s * 0.75, 0.42),
                (1.4, s * 0.25, 0.32),
            ],
            [0.13, 0.17, 0.15, 0],
            "bone",
        )
        gem((0.8, s * 0.13, 0.55), (0.09, 0.09, 0.09), "green")
    limbs((-0.7, -0.1), 0.95, 0.5)
    tube([(-0.85, 0, 0.5), (-1.25, 0, 0.55), (-1.5, 0, 0.85)], [0.18, 0.1, 0], "skin")


def zergling():
    # Lean runner: raised scythes over a low spine, long tail.
    tube(
        [(-1.35, 0, 0.55), (-0.7, 0, 0.55), (0, 0, 0.7), (0.55, 0, 0.62)],
        [0.03, 0.24, 0.36, 0.22],
        "skin",
        6,
    )
    plates((-0.5, -0.12, 0.25), 0.85, (0.24, 0.3, 0.26), "team", 0.3, 0.16)
    ball((0.75, 0, 0.6), (0.36, 0.24, 0.22), "flesh", 6, 4)
    limbs((-0.5, 0.45), 0.75, 0.62, 0.5, "flesh", 0.12, 0.2)
    for s in SIDES:
        tube(
            [
                (0.2, s * 0.25, 0.85),
                (0.35, s * 0.62, 1.35),
                (0.95, s * 0.68, 1.15),
                (1.5, s * 0.42, 0.55),
            ],
            [0.09, 0.13, 0.12, 0],
            "bone",
            4,
        )
        wing(
            [(-0.05, s * 0.2, 0.95), (-0.95, s * 0.75, 1.15), (-0.7, s * 0.2, 0.85)],
            0.05,
            "shell",
        )


def baneling():
    # Swollen glowing acid ball on stubby legs.
    ball((-0.1, 0, 0.8), (0.86, 0.84, 0.76), "green", 10, 6)
    for x, y, r in ((-0.55, 0.45, 0.36), (-0.6, -0.4, 0.34), (0.15, 0.6, 0.3)):
        ball((x, y, 1.1), (r, r, r), "green", 6, 4)
    ball((0.72, 0, 0.45), (0.34, 0.36, 0.28), "flesh", 6, 4)
    tube([(0.65, 0, 1.0), (0, 0, 1.62), (-0.8, 0, 1.25)], [0.1, 0.17, 0.05], "team", 4)
    for s in SIDES:
        tube(
            [(0.45, s * 0.4, 1.05), (0, s * 0.35, 1.5), (-0.5, s * 0.35, 1.45)],
            [0.06, 0.1, 0],
            "team",
            4,
        )
    limbs((-0.5, 0.55), 0.85, 0.35, 0.4, "flesh", 0.14)


def roach():
    # Broad low beetle: overlapping shoulder plates and a glowing maw.
    ball((-0.15, 0, 0.55), (0.98, 0.82, 0.42), "chitin", 8, 4)
    plates((-0.72, -0.3, 0.15), 0.8, (0.55, 0.78, 0.72), "team", 0.4, 0.24)
    ball((0.72, 0, 0.6), (0.4, 0.46, 0.3), "shell", 8, 4)
    ball((0.98, 0, 0.45), (0.2, 0.26, 0.14), "orange", 6, 4)
    for s in SIDES:
        tube(
            [(0.75, s * 0.4, 0.45), (1.2, s * 0.5, 0.4), (1.42, s * 0.18, 0.3)],
            [0.12, 0.12, 0],
            "bone",
        )
        for x in (-0.55, 0.0):
            beam((x, s * 0.6, 0.8), (x - 0.3, s * 1.05, 1.05), 0.12, "bone", 0, 4)
    limbs((-0.65, 0, 0.6), 1.1, 0.5, 0.45, "flesh", 0.14)


def ravager():
    # Roach body bent under one glowing bile mortar.
    ball((-0.2, 0, 0.6), (0.9, 0.7, 0.45), "flesh", 8, 4)
    ball((0.62, 0, 0.55), (0.36, 0.36, 0.28), "chitin", 6, 4)
    lathe(
        (-0.25, 0, 0.85),
        [(0.6, -0.1), (0.62, 0.3), (0.42, 0.75), (0.5, 0.92), (0.34, 0.92)],
        "chitin",
        8,
        (0, 0.25, 0),
    )
    dome((-0.02, 0, 1.7), (0.4, 0.4, 0.35), "orange", 8, 2, (0, 0.25, 0))
    for s in SIDES:
        ball((-0.35, s * 0.52, 0.85), (0.6, 0.28, 0.32), "team", 8, 4)
        tube(
            [
                (0.4, s * 0.4, 0.6),
                (0.8, s * 0.95, 1.0),
                (1.3, s * 0.85, 0.02),
            ],
            [0.14, 0.2, 0.04],
            "bone",
        )
    limbs((-0.7, -0.1), 1.05, 0.55, 0.45, "flesh", 0.13)


def hydralisk():
    # Upright cobra: broad crest, sickle arms, trailing tail.
    tube(
        [
            (-1.5, 0.15, 0.1),
            (-0.9, -0.12, 0.16),
            (-0.3, 0, 0.28),
            (0.05, 0, 0.9),
            (0, 0, 1.5),
        ],
        [0.03, 0.2, 0.32, 0.32, 0.3],
        "skin",
        6,
    )
    stack(
        [
            [(0.42, 0.14, 1.75), (0.42, -0.14, 1.75), (0.3, 0, 1.95)],
            [(-0.1, 0.42, 1.72), (-0.1, -0.42, 1.72), (-0.2, 0, 2.12)],
            [(-0.85, 0.5, 2.05), (-0.85, -0.5, 2.05), (-0.95, 0, 2.35)],
        ],
        "team",
    )
    ball((0.4, 0, 1.68), (0.32, 0.2, 0.18), "flesh", 6, 4)
    for s in SIDES:
        gem((0.55, s * 0.12, 1.8), (0.07, 0.07, 0.07), "orange")
        ball((0, s * 0.36, 1.42), (0.24, 0.2, 0.22), "chitin", 6, 3)
        tube(
            [
                (0, s * 0.4, 1.4),
                (0.35, s * 0.9, 1.6),
                (0.9, s * 0.85, 1.3),
                (1.25, s * 0.45, 0.6),
            ],
            [0.1, 0.13, 0.12, 0],
            "bone",
            4,
        )
    plates((-0.35, -0.75), 0.42, (0.32, 0.24), "team", 0.28, 0.16)


def lurker():
    # Low spider ringed with long spines.
    ball((0, 0, 0.55), (0.72, 0.62, 0.36), "chitin", 8, 4)
    ball((-0.05, 0, 0.74), (0.55, 0.42, 0.28), "team", 8, 4)
    ball((0.68, 0, 0.5), (0.28, 0.26, 0.2), "flesh", 6, 4)
    for s in SIDES:
        gem((0.88, s * 0.1, 0.58), (0.08, 0.08, 0.08), "orange")
    for i, (_, x, y) in enumerate(around(8, 1, math.pi / 8)):
        tip = 1.55 if i % 2 else 1.35
        tube(
            [
                (x * 0.45, y * 0.45, 0.6),
                (x * 0.95, y * 0.95, 1.05),
                (x * tip, y * tip, 0),
            ],
            [0.12, 0.14, 0],
            "bone",
            4,
        )
    for x, h in ((-0.4, 1.4), (-0.05, 1.6), (0.3, 1.35)):
        beam((x, 0, 0.85), (x - 0.25, 0, h), 0.12, "bone", 0, 4)


def queen():
    # Tall torso over a fat abdomen, crowned with spread wing-spines.
    ball((-0.6, 0, 0.65), (0.75, 0.5, 0.46), "flesh", 8, 5)
    plates((-0.95, -0.55), 0.92, (0.36, 0.44), "team", 0.34, 0.2)
    tube(
        [(-0.05, 0, 0.7), (0.15, 0, 1.2), (0.1, 0, 1.75)],
        [0.36, 0.34, 0.24],
        "skin",
        6,
    )
    ball((0.12, 0, 1.45), (0.3, 0.36, 0.3), "team", 6, 4)
    ball((0.3, 0, 1.98), (0.3, 0.2, 0.2), "flesh", 6, 4)
    for s in SIDES:
        # Forked, raised back limbs frame the head even at steep camera angles.
        elbow = (-0.62, s * 0.92, 2.08)
        tube(
            [(0.1, s * 0.18, 1.54), elbow, (-0.24, s * 1.5, 2.39)],
            [0.19, 0.16, 0],
            "shell",
            6,
        )
        beam(elbow, (-1.18, s * 1.16, 2.68), 0.14, "bone", 0)
        beam((-0.15, s * 0.47, 1.76), (-0.92, s * 0.42, 2.65), 0.18, "team", 0)
        tube(
            [
                (0.15, s * 0.35, 1.5),
                (0.55, s * 0.75, 1.65),
                (1.15, s * 0.45, 1.05),
            ],
            [0.08, 0.11, 0],
            "bone",
            4,
        )
    limbs((-0.6, 0.15, 0.7), 1.25, 1.0, 0.7, "bone", 0.11)


def infestor():
    # Segmented slug with a bulbous rear carapace and mouth feelers.
    tube(
        [(-1.45, 0, 0.2), (-0.8, 0, 0.42), (0, 0, 0.5), (0.75, 0, 0.4), (1.1, 0, 0.3)],
        [0.12, 0.46, 0.56, 0.42, 0.2],
        "skin",
        8,
        0.8,
    )
    ball((-0.85, 0, 0.68), (0.68, 0.62, 0.61), "chitin", 8, 5)
    ball((-0.99, 0, 0.92), (0.49, 0.52, 0.44), "team", 8, 4)
    for x, r in ((-0.46, 0.62), (-0.04, 0.55), (0.36, 0.44), (0.7, 0.32)):
        ball((x, 0, 0.44 + r * 0.54), (0.32, r, r * 0.72), "shell", 8, 4)
        for s in SIDES:
            beam(
                (x, s * r * 0.55, 0.45 + r), (x - 0.24, s * r, 0.55 + r), 0.1, "bone", 0
            )
            ball((x, s * r, 0.52), (0.15, 0.13, 0.14), "green", 6, 3)
    for s in SIDES:
        tube(
            [(0.95, s * 0.12, 0.35), (1.35, s * 0.32, 0.4), (1.65, s * 0.18, 0.12)],
            [0.1, 0.08, 0],
            "flesh",
            4,
        )
        beam((0.72, s * 0.22, 0.42), (1.19, s * 0.52, 0.16), 0.13, "bone", 0)


def swarm_host():
    # Walking nest: a cluster of bright egg pods on a dark bulk.
    ball((-0.1, 0, 0.68), (0.95, 0.8, 0.45), "chitin", 8, 4)
    ball((0.78, 0, 0.6), (0.34, 0.4, 0.28), "team", 6, 4)
    for x, y, r in (
        (-0.7, 0, 0.34),
        (-0.3, 0.42, 0.36),
        (-0.3, -0.42, 0.36),
        (0.25, 0.36, 0.32),
        (0.25, -0.36, 0.32),
        (0, 0, 0.36),
    ):
        lathe(
            (x, y, 0.95),
            [(r * 0.85, -0.1), (r, 0.12), (r * 0.6, 0.42)],
            "flesh",
            6,
        )
        ball((x, y, 1.38), (r * 0.55, r * 0.55, r * 0.5), "orange", 6, 4)
    for s in SIDES:
        ball((-0.2, s * 0.78, 0.72), (0.5, 0.2, 0.25), "team", 6, 4)
    limbs((-0.7, 0, 0.65), 1.2, 0.65, 0.5, "bone", 0.13)


def ultralisk():
    # Four crossing kaiser blades in front of a plated bulk.
    ball((-0.2, 0, 0.95), (1.0, 0.72, 0.6), "chitin", 8, 5)
    plates((-0.85, -0.4, 0.1, 0.5), 1.32, (0.45, 0.66, 0.7, 0.5), "team", 0.42, 0.28)
    ball((0.85, 0, 0.98), (0.42, 0.38, 0.32), "skin", 6, 4)
    for x in (-0.85, -0.35, 0.15):
        beam((x, 0, 1.5), (x - 0.28, 0, 1.95), 0.13, "bone", 0, 4)
    for s in SIDES:
        tube(
            [
                (0.5, s * 0.5, 1.15),
                (0.95, s * 1.15, 1.35),
                (1.6, s * 1.1, 1.2),
                (2.05, s * 0.45, 0.9),
            ],
            [0.18, 0.2, 0.17, 0],
            "bone",
        )
        tube(
            [
                (0.65, s * 0.35, 0.75),
                (1.15, s * 0.75, 0.7),
                (1.6, s * 0.6, 0.55),
                (1.85, s * 0.15, 0.4),
            ],
            [0.14, 0.15, 0.12, 0],
            "bone",
        )
        for x in (-0.7, 0.35):
            tube(
                [(x, s * 0.5, 0.9), (x, s * 0.92, 0.75), (x + 0.12, s * 0.9, 0)],
                [0.26, 0.24, 0.2],
                "flesh",
            )


def overlord():
    # Ridged gas bag, side lobes, short dangling feelers.
    ball((0, 0, 1.15), (1.0, 0.8, 0.72), "skin", 10, 6)
    for x, w in ((-0.55, 0.62), (0, 0.78), (0.55, 0.6)):
        ball((x, 0, 1.55), (0.22, w, 0.42), "shell", 8, 4)
    for s in SIDES:
        ball((0.05, s * 0.72, 1.0), (0.55, 0.32, 0.4), "team", 8, 4)
        for x in (-0.6, 0, 0.6):
            tube(
                [
                    (x * 0.8, s * 0.35, 0.65),
                    (x * 1.1, s * 0.5, 0.25),
                    (x * 0.9, s * 0.4, -0.25),
                ],
                [0.12, 0.09, 0],
                "flesh",
                4,
            )
    ball((0.95, 0, 0.92), (0.32, 0.28, 0.26), "flesh", 6, 4)


def overseer():
    # A smaller bag carrying one enormous glowing eye.
    ball((-0.35, 0, 1.15), (0.75, 0.62, 0.55), "skin", 8, 5)
    ball((-0.45, 0, 1.45), (0.55, 0.5, 0.34), "team", 8, 4)
    ball((0.55, 0, 1.05), (0.48, 0.5, 0.48), "chitin", 8, 4)
    ball((0.78, 0, 1.12), (0.36, 0.36, 0.36), "green", 8, 6)
    ball((1.08, 0, 1.14), (0.12, 0.14, 0.16), "dark", 6, 4)
    for s in SIDES:
        tube(
            [
                (-0.3, s * 0.5, 1.2),
                (-0.4, s * 1.15, 1.6),
                (-1.1, s * 1.3, 1.5),
            ],
            [0.12, 0.12, 0],
            "bone",
            4,
        )
        for x in (-0.6, 0.1):
            tube(
                [(x, s * 0.3, 0.75), (x * 1.2, s * 0.42, 0.3), (x, s * 0.3, -0.15)],
                [0.1, 0.08, 0],
                "flesh",
                4,
            )


def mutalisk():
    # Bat wings with a bent leading edge and a hooked tail.
    tube(
        [
            (0.75, 0, 0.85),
            (0.2, 0, 0.85),
            (-0.5, 0, 0.7),
            (-1.2, 0, 0.5),
            (-1.6, 0, 0.95),
        ],
        [0.17, 0.32, 0.24, 0.12, 0],
        "flesh",
        6,
    )
    ball((0.05, 0, 1.02), (0.5, 0.25, 0.24), "team", 6, 4)
    ball((0.85, 0, 0.88), (0.28, 0.22, 0.2), "skin", 6, 4)
    for s in SIDES:
        wing(
            [
                (0.35, s * 0.15, 0.95),
                (0.75, s * 0.95, 1.25),
                (-0.35, s * 0.85, 1.05),
                (-0.55, s * 0.15, 0.85),
            ],
            0.07,
            "team",
        )
        wing(
            [
                (0.75, s * 0.95, 1.25),
                (0.05, s * 1.95, 0.95),
                (-0.18, s * 1.42, 1.04),
                (-0.81, s * 1.32, 0.91),
                (-0.35, s * 0.85, 1.05),
            ],
            0.06,
            "shell",
        )
        wrist = (0.75, s * 0.95, 1.25)
        beam(wrist, (0.98, s * 1.13, 1.52), 0.11, "bone", 0)
        beam(wrist, (-0.81, s * 1.32, 0.91), 0.07, "flesh", 0)
        tube(
            [
                (0.3, s * 0.2, 0.98),
                (0.78, s * 0.95, 1.3),
                (0.05, s * 2.0, 0.95),
            ],
            [0.09, 0.09, 0],
            "bone",
            4,
        )


def corruptor():
    # Flying squid: hard dome trailing a skirt of tentacles.
    ball((0.2, 0, 1.0), (0.8, 0.72, 0.6), "chitin", 10, 5)
    ball((0.1, 0, 1.25), (0.66, 0.55, 0.44), "team", 8, 4)
    ball((0.85, 0, 0.9), (0.24, 0.42, 0.24), "plasma", 6, 4)
    for s in SIDES:
        for x in (-0.22, 0.26, 0.69):
            beam((x, s * 0.39, 1.19), (x - 0.32, s * 0.94, 1.65), 0.16, "bone", 0)
        tube(
            [(0.57, s * 0.39, 0.88), (1.04, s * 0.55, 0.76), (1.31, s * 0.28, 0.95)],
            [0.16, 0.11, 0],
            "skin",
        )
    for y, z, reach in (
        (-0.65, 0.95, 1.35),
        (-0.3, 0.7, 1.75),
        (0, 0.95, 1.95),
        (0.3, 0.7, 1.75),
        (0.65, 0.95, 1.35),
    ):
        tube(
            [
                (-0.2, y * 0.7, z),
                (-0.8, y * 1.35, z - 0.05),
                (-reach, y * 1.7, z + 0.15),
            ],
            [0.2, 0.15, 0],
            "skin",
        )


def brood_lord():
    # Vast manta with broodling pods hanging along both wings.
    ball((0.1, 0, 0.85), (0.95, 0.5, 0.36), "flesh", 8, 5)
    plates((-0.5, -0.05, 0.4), 1.08, (0.34, 0.42, 0.36), "team", 0.36, 0.2)
    for s in SIDES:
        wing(
            [
                (0.75, s * 0.3, 0.9),
                (0.45, s * 1.1, 1.05),
                (-0.25, s * 1.85, 0.8),
                (-0.75, s * 1.2, 0.85),
                (-0.85, s * 0.3, 0.85),
            ],
            0.2,
            "shell",
        )
        wing(
            [
                (0.35, s * 0.55, 1.08),
                (0.1, s * 1.15, 1.14),
                (-0.5, s * 1.05, 1.0),
                (-0.5, s * 0.55, 1.02),
            ],
            0.1,
            "team",
        )
        for x, y in ((-0.7, 0.65), (-0.6, 1.1), (-0.35, 1.5)):
            ball((x, s * y, 0.68), (0.3, 0.2, 0.22), "orange", 6, 4)
        tube(
            [(0.85, s * 0.25, 0.8), (1.35, s * 0.42, 0.7), (1.6, s * 0.15, 0.55)],
            [0.14, 0.12, 0],
            "bone",
            4,
        )
    tube([(-0.7, 0, 0.8), (-1.3, 0, 0.7), (-1.7, 0, 0.9)], [0.24, 0.14, 0], "flesh")


def viper():
    # Winged serpent, long S-tail and open grabbing pincers.
    tube(
        [
            (0.8, 0, 0.95),
            (0.25, 0, 1.0),
            (-0.5, 0.05, 0.85),
            (-1.1, 0.35, 0.7),
            (-1.65, 0.1, 0.75),
            (-2.0, -0.4, 1.0),
        ],
        [0.2, 0.34, 0.27, 0.2, 0.13, 0],
        "skin",
        6,
    )
    plates((0.35, -0.05, -0.45), 1.2, (0.26, 0.28, 0.22), "team", 0.3, 0.16)
    ball((0.85, 0, 1.0), (0.3, 0.28, 0.24), "green", 6, 4)
    for s in SIDES:
        wing(
            [
                (0.35, s * 0.2, 1.1),
                (-0.37, s * 0.95, 1.28),
                (-1.19, s * 1.21, 1.52),
                (-0.35, s * 0.2, 1.0),
            ],
            0.07,
            "team",
        )
        tube(
            [(0.35, s * 0.18, 1.05), (-0.37, s * 0.95, 1.28), (-1.19, s * 1.21, 1.52)],
            [0.13, 0.1, 0],
            "bone",
        )
        beam((-0.28, s * 0.26, 1.1), (-1.44, s * 0.68, 1.49), 0.15, "shell", 0)
        tube(
            [(0.9, s * 0.2, 0.95), (1.35, s * 0.6, 0.95), (1.85, s * 0.3, 0.8)],
            [0.1, 0.12, 0],
            "bone",
            4,
        )


def broodling():
    # Tiny two-clawed hopper.
    ball((0, 0, 0.55), (0.6, 0.42, 0.34), "team", 6, 4)
    ball((0.6, 0, 0.55), (0.28, 0.24, 0.2), "flesh", 6, 4)
    limbs((-0.6, 0.3), 0.85, 0.75, 0.5, "bone", 0.12)
    beam((-0.4, 0, 0.6), (-1.1, 0, 0.95), 0.2, "shell", 0, 5)


def locust():
    # Slim gliding bug with four glassy wings and a glowing tail.
    tube(
        [(0.8, 0, 0.7), (0.2, 0, 0.75), (-0.5, 0, 0.6), (-1.1, 0, 0.5)],
        [0.18, 0.28, 0.24, 0.05],
        "chitin",
        6,
    )
    ball((0.1, 0, 0.92), (0.42, 0.22, 0.18), "team", 6, 4)
    ball((-0.75, 0, 0.6), (0.3, 0.22, 0.22), "orange", 6, 4)
    for back, reach in ((0.35, 1.25), (-0.65, 1.1)):
        wings(
            [
                (0.25, 0.12, 0.95),
                (back + 0.15, reach, 1.15),
                (back - 0.3, reach * 0.85, 1.05),
                (-0.1, 0.12, 0.9),
            ],
            0.05,
            "team",
        )
    limbs((0.2, 0.6), 0.7, 0.5, 0.55, "bone", 0.08)


UNITS = {
    "Drone": drone,
    "Overlord": overlord,
    "Overseer": overseer,
    "Zergling": zergling,
    "Baneling": baneling,
    "Roach": roach,
    "Ravager": ravager,
    "Hydralisk": hydralisk,
    "Lurker": lurker,
    "Queen": queen,
    "Infestor": infestor,
    "SwarmHost": swarm_host,
    "Ultralisk": ultralisk,
    "Mutalisk": mutalisk,
    "Corruptor": corruptor,
    "BroodLord": brood_lord,
    "Viper": viper,
    "Broodling": broodling,
    "Locust": locust,
}


# Buildings: grown on an irregular mound inside the nominal footprint.
def mound(size, height=0.4, mat="mound"):
    """Organic rounded square that still fills the placement footprint."""
    h = size / 2 - 0.03
    if size == 5:
        # Fleshy version of the town-hall outline: whole one-cell corners cut out.
        half = [(h, 0), (h, 1.45), (1.5, 1.5), (1.45, h), (-1.45, h), (-1.5, 1.5)]
        half.append((-h, 1.45))
        hull(half, 0, height * 0.5, mat, 0.05)
        return
    n, rings = 20, []
    for k, z in ((1.0, 0), (0.93, height * 0.55), (0.72, height)):
        loop = []
        for i in range(n):
            a = math.tau * (i + 0.5) / n
            c, s = math.cos(a), math.sin(a)
            # Superellipse: flat sides reach the grid lines, corners stay soft.
            r = (abs(c) ** 7 + abs(s) ** 7) ** (-1 / 7) * h * k
            r *= 0.95 if z and i % 2 else 1
            loop.append((r * c, r * s, z))
        rings.append(loop)
    stack(rings, mat)


def horns(count, radius, height, lean=0.25, thick=0.2, phase=0.0, z=0.3, mat="bone"):
    """Inward- (positive lean) or outward-curving claws around the centre."""
    for _, x, y in around(count, 1, phase):
        bulge, tip = radius * (1 + abs(lean) * 0.4), radius * (1 - lean)
        tube(
            [
                (x * radius, y * radius, z),
                (x * bulge, y * bulge, z + height * 0.5),
                (x * tip, y * tip, z + height),
            ],
            [thick, thick * 0.8, 0],
            mat,
        )


def sacs(points, mat="green"):
    for x, y, z, r in points:
        ball((x, y, z), (r, r, r * 1.1), mat, 8, 4)


def hatchery(level=0):
    mound(5, 0.55)
    ball((0, 0, 0.75), (1.75, 1.75, 0.95), "chitin", 12, 5)
    for _, x, y in around(4, 1.05, math.pi / 4):
        ball((x, y, 1.15), (0.68, 0.68, 0.55), "team", 8, 4)
    if level == 0:
        # Open breathing maw, ringed by claws.
        ring((0, 0, 1.68), 0.68, 0.21, "skin", n=10)
        cone((0, 0, 1.71), 0.56, 0.12, "chitin", 0.52, 10)
        for _, x, y in around(6, 0.63):
            beam((x, y, 1.77), (x * 0.48, y * 0.48, 2.03), 0.12, "bone", 0)
        horns(6, 2.0, 1.4, 0.2, 0.24)
        return
    horns(8, 2.0, 1.8, 0.2, 0.26, math.pi / 8)
    # Lair: one spire. Hive: a crown of five.
    lathe(
        (0, 0, 1.3),
        [(0.95, 0), (0.6, 0.7), (0.5, 1.3), (0.62, 1.55), (0.2, 1.8)],
        "shell",
        8,
    )
    dome((0, 0, 3.0), (0.36, 0.36, 0.35), "orange", 8, 2)
    if level == 2:
        for _, x, y in around(4, 1.3):
            tube(
                [
                    (x * 0.8, y * 0.8, 1.2),
                    (x * 1.1, y * 1.1, 2.6),
                    (x * 0.75, y * 0.75, 3.7),
                ],
                [0.42, 0.28, 0],
                "shell",
                6,
            )
            gem((x * 1.05, y * 1.05, 2.0), (0.3, 0.3, 0.35), "orange", 6)


def spawning_pool():
    # Open pool of bright slime.
    mound(3, 0.35)
    ring((0, 0, 0.45), 1.02, 0.26, "skin", n=12)
    cone((0, 0, 0.42), 0.95, 0.2, "green", 0.9, 12)
    sacs(((0.35, 0.3, 0.52, 0.22), (-0.4, -0.15, 0.52, 0.26)))
    horns(6, 1.15, 0.95, 0.3, 0.15)
    for s in SIDES:
        ball((-0.2, s * 1.08, 0.55), (0.42, 0.24, 0.3), "team", 6, 4)


def evolution_chamber():
    # Low, ridged carapace with one exposed row of growth sacs.
    mound(3, 0.4)
    ball((0, 0, 0.68), (1.14, 1.14, 0.58), "chitin", 10, 4)
    for y in (-0.78, -0.26, 0.26, 0.78):
        h = 1.58 - 0.55 * abs(y)
        tube(
            [(-1.13, y, 0.47), (-0.63, y, h - 0.18), (0.05, y, h), (0.7, y, 0.7)],
            [0.12, 0.27, 0.32, 0.18],
            "shell",
            6,
        )
        ball((-0.15, y, h + 0.16), (0.5, 0.24, 0.25), "team", 8, 4)
        ball((0.82, y, 0.8), (0.34, 0.27, 0.35), "plasma", 6, 4)


def roach_warren():
    # Wide den mouth between two plated shoulders.
    mound(3, 0.4)
    ball((-0.3, 0, 0.75), (1.05, 1.1, 0.7), "chitin", 8, 4)
    ball((0.62, 0, 0.62), (0.45, 0.62, 0.4), "orange", 8, 4)
    ring((0.55, 0, 0.62), 0.62, 0.2, "skin", (0, HALF, 0), n=10)
    for x, w in ((-0.75, 0.62), (-0.25, 0.8)):
        ball((x, 0, 1.18), (0.34, w, 0.32), "team", 8, 4)
    for y in (-0.55, 0, 0.55):
        beam((0.75, y, 1.05), (1.15, y * 0.8, 0.7), 0.12, "bone", 0, 4)


def baneling_nest():
    # A clutch of glowing spheres.
    mound(3, 0.4)
    sacs([(x, y, 0.8, 0.44) for _, x, y in around(5, 0.82, 0.3)] + [(0, 0, 1.15, 0.5)])
    horns(5, 1.2, 0.9, 0.35, 0.15, 0.93)
    for _, x, y in around(5, 1.15, 0.93):
        ball((x, y, 0.45), (0.3, 0.3, 0.26), "team", 6, 4)


def hydralisk_den():
    # Rib cage over a spine.
    mound(3, 0.4)
    tube([(-1.15, 0, 0.55), (0, 0, 0.8), (1.15, 0, 0.55)], [0.2, 0.42, 0.2], "team", 6)
    for x, h in ((-0.75, 1.25), (-0.25, 1.65), (0.25, 1.65), (0.75, 1.25)):
        for s in SIDES:
            tube(
                [
                    (x, s * 0.75, 0.3),
                    (x, s * 1.0, h * 0.65),
                    (x + 0.1, s * 0.62, h),
                    (x + 0.15, s * 0.1, h + 0.1),
                ],
                [0.14, 0.14, 0.11, 0],
                "bone",
                4,
            )


def lurker_den():
    # Spine burst: long needles leaning outward.
    mound(3, 0.4)
    ball((0, 0, 0.7), (0.85, 0.85, 0.6), "chitin", 8, 4)
    ball((0, 0, 1.0), (0.55, 0.55, 0.42), "team", 8, 4)
    for i, (_, x, y) in enumerate(around(8, 1)):
        height = 1.9 if i % 2 == 0 else 1.35
        beam((x * 0.5, y * 0.5, 0.7), (x * 1.3, y * 1.3, height), 0.17, "bone", 0, 4)
    dome((0, 0, 1.35), (0.24, 0.24, 0.24), "orange", 6, 2)


def infestation_pit():
    # Dark sinkhole with one leaning stalk.
    mound(3, 0.4)
    ring((0.15, 0, 0.55), 0.85, 0.34, "skin", n=10)
    cone((0.15, 0, 0.5), 0.72, 0.1, "plasma", 0.6, 10)
    tube(
        [(-1.0, 0, 0.4), (-1.05, 0, 1.4), (-0.6, 0, 2.05), (0.05, 0, 1.95)],
        [0.36, 0.26, 0.22, 0.1],
        "shell",
        6,
    )
    ball((0.1, 0, 1.85), (0.28, 0.28, 0.3), "green", 6, 4)
    for s in SIDES:
        ball((-0.3, s * 1.0, 0.65), (0.5, 0.3, 0.35), "team", 8, 4)
        horns(1, 1.2, 0.8, 0.3, 0.16, s * 0.6)


def ultralisk_cavern():
    # Two giant tusks closing over a dark cave.
    mound(3, 0.4)
    ball((-0.35, 0, 0.85), (1.0, 1.05, 0.8), "chitin", 8, 5)
    ball((0.4, 0, 0.6), (0.42, 0.55, 0.42), "dark", 6, 4)
    for x, w in ((-0.85, 0.5), (-0.4, 0.75)):
        ball((x, 0, 1.4), (0.32, w, 0.34), "team", 8, 4)
    for s in SIDES:
        tube(
            [
                (-0.1, s * 1.05, 0.5),
                (0.55, s * 1.2, 1.3),
                (1.15, s * 0.95, 1.7),
                (1.45, s * 0.25, 1.4),
            ],
            [0.3, 0.27, 0.2, 0],
            "bone",
            6,
        )


def nydus(canal=False):
    # Low, coiled network entrance versus a taller, forward-leaning worm.
    mound(3, 0.4)
    lean = 0.35 if canal else 0
    height = 1.65 if canal else 0.95
    base = -0.22 if canal else 0
    rot = (0, lean, 0)

    def local(x, y, z):
        # Tilt the teeth and throat with the mouth, including the near lip.
        c, s = math.cos(lean), math.sin(lean)
        return (base + x * c + z * s, y, 0.25 + z * c - x * s)

    body = [
        (1.0, 0),
        (0.72, height * 0.65),
        (0.95, height),
        (0.62, height + 0.05),
        (0.4, height - 0.35),
    ]
    lathe(local(0, 0, 0), body, "flesh", 10, rot)
    cone(
        local(0, 0, height - 0.12),
        0.6,
        0.12,
        "green" if canal else "plasma",
        0.55,
        10,
        rot,
    )
    if not canal:
        ring((0, 0, 0.78), 1.03, 0.29, "team", n=12)
    for _, dx, dy in around(8, 0.8, math.pi / 8):
        beam(
            local(dx, dy, height),
            local(dx * 0.56, dy * 0.56, height + 0.46),
            0.13,
            "bone",
            0,
            4,
        )
    for _, dx, dy in around(4, 1.05, math.pi / 4):
        ball((dx, dy, 0.55), (0.36, 0.36, 0.36), "team", 6, 4)


def extractor():
    # Three green gas bladders around a chimney.
    mound(3, 0.4)
    lathe((0, 0, 0.3), [(0.65, 0), (0.42, 0.8), (0.52, 1.35), (0.3, 1.35)], "shell", 8)
    dome((0, 0, 1.6), (0.3, 0.3, 0.3), "green", 8, 2)
    for _, x, y in around(3, 0.95, HALF):
        ball((x, y, 0.75), (0.46, 0.46, 0.55), "green", 8, 4)
    for _, x, y in around(3, 0.98, -HALF):
        ball((x, y, 0.65), (0.4, 0.4, 0.42), "team", 8, 4)


def spire(greater=False):
    # Narrow stem, flared cap and a horned crown on the Greater Spire.
    mound(2, 0.35)
    tube(
        [(0, 0, 0.2), (0.18, 0, 1.0), (-0.1, 0, 1.65), (0, 0, 2.2)],
        [0.62, 0.42, 0.29, 0.64],
        "shell",
        8,
    )
    for _, x, y in around(3, 0.55, HALF):
        ball((x * 0.75, y * 0.75, 0.7), (0.3, 0.3, 0.5), "team", 6, 4)
    lathe(
        (0, 0, 2.12), [(0.54, 0), (0.88, 0.21), (0.62, 0.54), (0.23, 0.56)], "shell", 10
    )
    ring((0, 0, 2.65), 0.32, 0.12, "chitin", n=8)
    for _, x, y in around(5, 0.61):
        ball((x, y, 2.36), (0.24, 0.24, 0.28), "team", 6, 4)
    if greater:
        for _, x, y in around(4, 0.85, math.pi / 4):
            tube(
                [
                    (x * 0.48, y * 0.48, 1.65),
                    (x * 1.25, y * 1.25, 2.48),
                    (x * 1.15, y * 1.15, 3.04),
                    (x * 0.6, y * 0.6, 3.55),
                ],
                [0.2, 0.22, 0.14, 0],
                "bone",
                4,
            )
        gem((0, 0, 2.82), (0.33, 0.33, 0.48), "orange", 6)


def spine_crawler():
    # One tall striking tentacle with a bone blade.
    mound(2, 0.3)
    limbs((-0.55, 0.55), 0.92, 0.5, 0.4, "bone", 0.13)
    ball((0, 0, 0.45), (0.55, 0.55, 0.38), "team", 8, 4)
    tube(
        [(0, 0, 0.5), (-0.5, 0, 1.2), (-0.25, 0, 2.0), (0.35, 0, 2.05)],
        [0.32, 0.25, 0.2, 0.17],
        "flesh",
        6,
    )
    tube([(0.3, 0, 2.05), (0.8, 0, 1.9), (0.97, 0, 1.2)], [0.24, 0.2, 0], "bone", 4)


def spore_crawler():
    # Upright bulb with an open green spore mouth.
    mound(2, 0.3)
    limbs((-0.55, 0.55), 0.92, 0.5, 0.4, "bone", 0.13)
    lathe((0, 0, 0.3), [(0.42, 0), (0.7, 0.55), (0.55, 1.1), (0.4, 1.1)], "shell", 8)
    dome((0, 0, 1.35), (0.44, 0.44, 0.4), "green", 8, 3)
    for _, x, y in around(4, 0.56, math.pi / 4):
        ball((x, y, 0.85), (0.25, 0.25, 0.4), "team", 6, 4)
    horns(4, 0.55, 0.75, -0.55, 0.12, 0, 1.15)


BUILDINGS = {
    5: {
        "Hatchery": hatchery,
        "Lair": lambda: hatchery(1),
        "Hive": lambda: hatchery(2),
    },
    3: {
        "SpawningPool": spawning_pool,
        "EvolutionChamber": evolution_chamber,
        "RoachWarren": roach_warren,
        "BanelingNest": baneling_nest,
        "HydraliskDen": hydralisk_den,
        "LurkerDen": lurker_den,
        "InfestationPit": infestation_pit,
        "UltraliskCavern": ultralisk_cavern,
        "NydusNetwork": nydus,
        "NydusCanal": lambda: nydus(True),
        "Extractor": extractor,
    },
    2: {
        "Spire": spire,
        "GreaterSpire": lambda: spire(True),
        "SpineCrawler": spine_crawler,
        "SporeCrawler": spore_crawler,
    },
}
