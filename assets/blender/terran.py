"""Terran miniatures. Units are authored in radius units: a body about 2 wide."""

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
    vault,
    wing,
    wings,
)

HALF = math.pi / 2


def wheel(x, y, z, r, width=0.24, mat="dark"):
    cone((x, y, z), r, width, mat, r, 8, (HALF, 0, 0))
    cone(
        (x, y + math.copysign(width * 0.3, y), z),
        r * 0.5,
        width * 0.6,
        "steel",
        r * 0.4,
        6,
        (HALF, 0, 0),
    )


def legs(spread, height, thick=0.3, mat="armor"):
    for s in SIDES:
        box((0.1, s * spread, 0.13), (0.72, thick * 1.2, 0.26), "dark", top=(0.8, 0.9))
        box((0, s * spread, height * 0.55), (0.36, thick, height * 0.8), mat)


def helmet(p, r, mat="armor", visor="glass"):
    ball(p, (r, r, r), mat, 8, 4)
    box((p[0] + r * 0.72, p[1], p[2] + r * 0.05), (r * 0.6, r * 1.2, r * 0.5), visor)


def marine():
    # Round shoulders, one rifle.
    legs(0.32, 0.8)
    box((0, 0, 1.12), (0.68, 0.9, 0.72), "armor", top=(0.9, 1.15))
    box((-0.46, 0, 1.2), (0.36, 0.78, 0.74), "iron", top=(0.7, 0.8))
    for s in SIDES:
        ball((-0.02, s * 0.74, 1.38), (0.44, 0.38, 0.4), "team", 8, 4)
        beam((0.05, s * 0.72, 1.1), (0.6, s * 0.3 - 0.12, 0.98), 0.15, "armor")
    helmet((0.1, 0, 1.68), 0.31, "steel")
    box((0.82, -0.18, 1.02), (1.0, 0.2, 0.28), "iron", top=(0.9, 0.7))
    beam((1.2, -0.18, 1.06), (1.6, -0.18, 1.06), 0.07, "dark")


def marauder():
    # Slab shoulders and two launcher fists wider than the body.
    legs(0.4, 0.75, 0.42)
    box((-0.05, 0, 1.12), (0.9, 1.15, 0.78), "armor", top=(0.8, 1.1))
    # Leave a channel between the pauldrons so the helmet reads from above.
    box((-0.55, 0, 1.2), (0.4, 0.8, 0.7), "iron")
    helmet((0.29, 0, 1.68), 0.31, "iron", "orange")
    for s in SIDES:
        box((-0.12, s * 0.76, 1.55), (1.03, 0.78, 0.64), "team", top=(0.63, 0.72))
        cone((-0.53, s * 0.34, 1.57), 0.2, 0.52, "iron", 0.17, 6)
        box((0.35, s * 0.88, 0.98), (1.05, 0.46, 0.52), "steel", top=(0.85, 0.85))
        cone((0.96, s * 0.88, 0.98), 0.23, 0.3, "dark", 0.23, 8, (0, HALF, 0))
        box((0.56, s * 0.88, 1.23), (0.18, 0.34, 0.09), "hazard")


def reaper():
    # Splayed jet boosters make an X from above.
    legs(0.26, 0.85, 0.24, "iron")
    box((0.05, 0, 1.12), (0.52, 0.66, 0.66), "team", top=(0.9, 1.1))
    helmet((0.2, 0, 1.62), 0.26, "steel", "orange")
    for s in SIDES:
        nozzle = (-0.84, s * 0.77, 1.28)
        beam((-0.12, s * 0.24, 1.53), nozzle, 0.32, "team", 0.24, 7)
        beam((-0.71, s * 0.67, 1.33), nozzle, 0.27, "iron", 0.26, 7)
        beam(nozzle, (-1.2, s * 1.03, 1.12), 0.19, "orange", 0, 6)
        ball((0.04, s * 0.4, 1.32), (0.23, 0.2, 0.2), "iron", 6, 4)
        beam((0.05, s * 0.4, 1.25), (0.52, s * 0.62, 1.12), 0.14, "armor")
        box((0.78, s * 0.62, 1.19), (0.7, 0.18, 0.21), "iron")


def ghost():
    # Pale suit, slim body, a rifle longer than the unit.
    legs(0.2, 0.9, 0.2, "white")
    box((0, 0, 1.18), (0.44, 0.58, 0.72), "white", top=(1, 1.15))
    wing([(-0.2, 0.42, 1.55), (-0.2, -0.42, 1.55), (-0.85, 0, 0.25)], 0.1, "team")
    for s in SIDES:
        ball((0, s * 0.42, 1.46), (0.21, 0.19, 0.18), "team", 6, 3)
        beam((0, s * 0.42, 1.35), (0.55, -0.1 + s * 0.1, 1.15), 0.09, "white")
    helmet((0.08, 0, 1.76), 0.24, "white", "light")
    beam((0.1, -0.2, 1.2), (2.1, -0.2, 1.2), 0.07, "dark")
    box((0.42, -0.2, 1.2), (0.75, 0.15, 0.24), "iron")
    beam((0.3, -0.2, 1.42), (0.75, -0.2, 1.42), 0.08, "light")


def scv():
    # Yellow industrial cab, one drill and one open claw.
    for s in SIDES:
        box((-0.1, s * 0.52, 0.24), (1.05, 0.38, 0.48), "iron", top=(0.7, 1))
    box((-0.12, 0, 0.92), (1.0, 1.05, 0.95), "hazard", top=(0.72, 0.85), shift=-0.08)
    box((0.36, 0, 1.0), (0.3, 0.72, 0.42), "glass", (0, -0.2, 0))
    box((-0.22, 0, 1.44), (0.72, 0.86, 0.16), "team")
    box((-0.75, 0, 0.9), (0.32, 0.7, 0.6), "iron")
    for s in SIDES:
        tube([(-0.05, s * 0.6, 0.95), (0.5, s * 0.9, 0.85)], 0.17, "armor")
    beam((0.45, -0.9, 0.85), (0.7, -0.9, 0.82), 0.27, "iron", None, 6)
    beam((0.7, -0.9, 0.82), (1.35, -0.9, 0.75), 0.25, "steel", 0, 6)
    ball((0.55, 0.9, 0.84), (0.22, 0.22, 0.2), "iron", 6, 3)
    for s in SIDES:
        tube(
            [(0.6, 0.9, 0.84), (0.95, 0.9 + s * 0.3, 0.8), (1.3, 0.9 + s * 0.1, 0.76)],
            [0.1, 0.12, 0.04],
            "steel",
        )


def mule():
    # Tall drop robot: hunched grey frame, orange lamps, twin mining drills.
    for s in SIDES:
        tube(
            [(0, s * 0.4, 1.0), (-0.3, s * 0.62, 0.6), (0.15, s * 0.68, 0.06)],
            [0.16, 0.17, 0.2],
            "iron",
        )
        tube([(0, s * 0.55, 1.45), (0.5, s * 0.92, 1.25)], 0.17, "armor")
        beam((0.45, s * 0.92, 1.27), (1.35, s * 0.8, 0.6), 0.27, "orange", 0, 6)
    box((-0.1, 0, 1.4), (0.85, 1.05, 0.85), "steel", top=(0.65, 0.8))
    box((-0.15, 0, 1.88), (0.5, 0.95, 0.16), "team")
    box((0.35, 0, 1.45), (0.22, 0.62, 0.26), "orange")
    beam((-0.4, 0.3, 1.8), (-0.6, 0.35, 2.6), 0.05, "iron")


def hellion():
    # Narrow wedge buggy on four oversized wheels.
    for s in SIDES:
        wheel(0.85, s * 0.58, 0.32, 0.32)
        wheel(-0.75, s * 0.68, 0.4, 0.4, 0.32)
        beam((0.85, s * 0.2, 0.4), (0.85, s * 0.5, 0.32), 0.08, "iron")
    hull([(1.45, 0), (1.3, 0.16), (-0.4, 0.42), (-1.1, 0.34)], 0.3, 0.34, "armor", 0.2)
    hull([(0.95, 0), (0.2, 0.3), (-0.9, 0.36)], 0.6, 0.16, "team", 0.15)
    dome((-0.25, 0, 0.72), (0.42, 0.28, 0.26), "glass", 8, 2)
    box((-0.8, 0, 0.88), (0.36, 0.75, 0.12), "iron")
    beam((0.2, 0, 0.9), (1.25, 0, 0.86), 0.09, "dark")
    cone((1.3, 0, 0.86), 0.13, 0.2, "orange", 0.06, 6, (0, HALF, 0))


def hellbat():
    # Squat walker with two flame arms and glowing fuel drums.
    legs(0.42, 0.72, 0.4, "iron")
    box((-0.05, 0, 1.12), (0.85, 1.1, 0.75), "armor", top=(0.8, 1.05))
    box((0.02, 0, 1.55), (0.55, 0.7, 0.2), "team")
    helmet((0.36, 0, 1.5), 0.2, "dark", "orange")
    for s in SIDES:
        cone((-0.58, s * 0.32, 1.3), 0.25, 0.95, "hazard", 0.2, 7)
        box((0.0, s * 0.82, 1.32), (0.6, 0.5, 0.42), "team", top=(0.8, 0.8))
        beam((0.05, s * 0.85, 1.0), (0.95, s * 0.8, 0.9), 0.19, "iron", None, 6)
        beam((0.9, s * 0.8, 0.9), (1.45, s * 0.8, 0.88), 0.2, "orange", 0, 6)


def widow_mine():
    # Flat round mine, four bent legs, one upright missile.
    lathe((0, 0, 0.42), [(0.5, -0.18), (0.68, 0), (0.45, 0.24)], "armor", 8)
    ring((0, 0, 0.5), 0.58, 0.1, "team", n=8)
    for _, x, y in around(4, 1, math.pi / 4):
        tube(
            [
                (x * 0.5, y * 0.5, 0.42),
                (x * 0.95, y * 0.95, 0.75),
                (x * 1.2, y * 1.2, 0),
            ],
            [0.12, 0.13, 0.05],
            "iron",
        )
    lathe((0, 0, 0.6), [(0.16, 0), (0.18, 0.45), (0, 0.8)], "white", 6)
    box((0.52, 0, 0.52), (0.2, 0.26, 0.16), "orange")


def tank_body():
    for s in SIDES:
        plate(
            [(1.05, s * 0.5), (1.05, s * 0.98), (-1.05, s * 0.98), (-1.05, s * 0.5)],
            0,
            0.52,
            "dark",
            0.12,
        )
        box((0, s * 0.76, 0.54), (1.7, 0.4, 0.1), "iron")
    hull(
        [(1.12, 0), (0.95, 0.52), (-0.95, 0.55), (-1.05, 0.4)], 0.22, 0.42, "armor", 0.1
    )


def siege_tank():
    # Tracks and a low turret with twin barrels.
    tank_body()
    hull(
        [(0.52, 0), (0.42, 0.4), (-0.3, 0.62), (-0.75, 0.42)], 0.64, 0.42, "team", 0.22
    )
    box((-0.35, 0, 1.1), (0.4, 0.4, 0.12), "iron")
    for s in SIDES:
        beam((0.3, s * 0.17, 0.86), (1.55, s * 0.17, 0.9), 0.09, "steel", None, 6)
        box((1.5, s * 0.17, 0.9), (0.2, 0.22, 0.22), "dark")


def siege_tank_sieged():
    # One huge raised gun and four spread stabilizers.
    tank_body()
    for x in (-0.75, 0.75):
        for s in SIDES:
            tube(
                [
                    (x * 0.8, s * 0.7, 0.5),
                    (x * 1.35, s * 1.25, 0.6),
                    (x * 1.55, s * 1.5, 0.06),
                ],
                [0.14, 0.15, 0.13],
                "steel",
            )
            box((x * 1.57, s * 1.52, 0.06), (0.42, 0.42, 0.12), "hazard")
    hull([(0.6, 0), (0.45, 0.55), (-0.8, 0.62)], 0.64, 0.55, "team", 0.25)
    beam((-0.55, 0, 1.12), (0.55, 0, 1.3), 0.3, "iron", 0.24, 7)
    beam((0.45, 0, 1.28), (2.05, 0, 1.6), 0.17, "steel", 0.14, 7)
    beam((1.95, 0, 1.58), (2.3, 0, 1.65), 0.22, "dark", None, 7)


def cyclone():
    # Four-wheeled launcher with an asymmetric missile rack and gun.
    for s in SIDES:
        for x in (-0.68, 0.68):
            wheel(x, s * 0.76, 0.34, 0.34, 0.3)
    hull([(1.15, 0), (0.95, 0.5), (-1.0, 0.58)], 0.3, 0.36, "armor", 0.15)
    lathe((-0.1, 0, 0.66), [(0.5, 0), (0.42, 0.22)], "iron", 8)
    box((-0.15, 0, 1.08), (0.95, 0.62, 0.42), "team", top=(0.8, 0.8))
    box((0.05, 0.62, 1.2), (1.05, 0.55, 0.6), "steel")
    for y in (0.48, 0.76):
        for z in (1.06, 1.34):
            cone((0.64, y, z), 0.11, 0.22, "orange", 0.04, 6, (0, HALF, 0))
    beam((0, -0.55, 1.12), (1.35, -0.55, 1.12), 0.13, "dark", None, 6)
    box((0, -0.55, 1.12), (0.7, 0.36, 0.42), "steel")


def thor():
    # Walking fortress: four back cannons over a wide cockpit torso.
    for s in SIDES:
        box((0.12, s * 0.5, 0.16), (0.85, 0.5, 0.32), "dark", top=(0.75, 0.8))
        tube(
            [(0, s * 0.42, 1.1), (0.2, s * 0.52, 0.65), (0, s * 0.5, 0.25)],
            [0.24, 0.22, 0.24],
            "armor",
        )
    hull(
        [(0.62, 0), (0.45, 0.62), (-0.55, 0.75), (-0.7, 0.4)], 1.0, 0.85, "armor", 0.15
    )
    dome((0.38, 0, 1.6), (0.34, 0.28, 0.26), "glass", 8, 2)
    for s in SIDES:
        box((-0.05, s * 0.88, 1.6), (0.85, 0.5, 0.6), "team", top=(0.75, 0.75))
        box((0.35, s * 0.98, 1.1), (0.9, 0.42, 0.42), "iron")
        for y in (0.88, 1.08):
            beam((0.7, s * y, 1.1), (1.3, s * y, 1.1), 0.08, "dark")
        for y in (0.25, 0.55):
            beam((-0.6, s * y, 1.65), (0.35, s * y, 2.6), 0.14, "steel", 0.12, 6)
            cone((0.4, s * y, 2.65), 0.15, 0.16, "hazard", 0.15, 6, (0, math.pi / 4, 0))


def viking_fighter():
    # Slim nose between two forward-reaching engine pods; swept wings.
    hull([(1.35, 0), (0.6, 0.2), (-0.7, 0.26), (-0.9, 0.12)], 0.34, 0.36, "armor", 0.25)
    dome((0.55, 0, 0.62), (0.4, 0.17, 0.2), "glass", 6, 2)
    wings(
        [(0.35, 0.15, 0.5), (-0.1, 1.0, 0.5), (-0.85, 1.35, 0.55), (-0.6, 0.15, 0.5)],
        0.12,
        "team",
    )
    for s in SIDES:
        beam((-0.65, s * 0.82, 0.48), (0.75, s * 0.82, 0.48), 0.21, "steel", 0.16, 7)
        beam((0.7, s * 0.82, 0.48), (1.25, s * 0.82, 0.48), 0.07, "dark")
        cone((-0.72, s * 0.82, 0.48), 0.17, 0.16, "orange", 0.12, 6, (0, -HALF, 0))
    wing([(-0.4, 0, 0.6), (-1.05, 0, 1.15), (-0.95, 0, 0.5)], 0.08, "iron")


def viking_assault():
    # Fold the wings against upright twin engines in walker mode.
    for s in SIDES:
        tube(
            [(0, s * 0.35, 1.1), (-0.35, s * 0.5, 0.6), (0.1, s * 0.52, 0.08)],
            [0.18, 0.15, 0.17],
            "iron",
        )
        box((0.2, s * 0.52, 0.09), (0.7, 0.36, 0.18), "dark")
        wing(
            [(-0.15, s * 0.6, 1.48), (-0.72, s * 1.09, 1.98), (-0.85, s * 0.48, 1.36)],
            0.12,
            "team",
        )
        box((-0.32, s * 0.52, 1.67), (0.67, 0.57, 0.79), "team", top=(0.87, 0.9))
        cone((-0.34, s * 0.52, 2.08), 0.25, 0.18, "iron", 0.22, 8)
        cone((-0.34, s * 0.52, 2.17), 0.14, 0.04, "orange", 0.14, 8)
        # Hinge ties the folded wing and gun pod into the fuselage.
        beam((-0.14, s * 0.23, 1.38), (-0.14, s * 0.77, 1.38), 0.29, "iron", 0.24, 6)
        beam((-0.1, s * 0.72, 1.2), (0.7, s * 0.72, 1.1), 0.22, "steel", None, 7)
        beam((0.65, s * 0.72, 1.1), (1.25, s * 0.72, 1.05), 0.13, "dark", None, 6)
    hull([(0.75, 0), (0.3, 0.32), (-0.55, 0.38)], 1.05, 0.55, "armor", 0.2)
    dome((0.3, 0, 1.55), (0.34, 0.2, 0.2), "glass", 6, 2)


def medivac():
    # Fat white transport with a team cross and four corner thrusters.
    hull(
        [(1.15, 0), (1.0, 0.36), (0.3, 0.55), (-0.95, 0.55), (-1.1, 0.35)],
        0.2,
        0.72,
        "white",
        0.2,
    )
    hull([(1.2, 0), (1.05, 0.28), (0.62, 0.36)], 0.42, 0.34, "glass", 0.2)
    box((-0.3, 0, 0.96), (0.95, 0.3, 0.1), "team")
    box((-0.3, 0, 0.96), (0.3, 0.86, 0.1), "team")
    for s in SIDES:
        box((-0.3, s * 0.68, 0.55), (0.9, 0.3, 0.2), "armor")
        for x in (-0.85, 0.3):
            lathe(
                (x, s * 0.95, 0.5),
                [(0.24, -0.26), (0.32, 0), (0.26, 0.24)],
                "team",
                8,
            )
            cone((x, s * 0.95, 0.78), 0.2, 0.06, "dark", 0.2, 8)


def liberator():
    # Arrowhead between two huge open turbine rings.
    hull([(1.4, 0), (0.45, 0.34), (-0.8, 0.3)], 0.34, 0.4, "armor", 0.25)
    dome((0.5, 0, 0.68), (0.36, 0.18, 0.18), "glass", 6, 2)
    box((-0.45, 0, 0.8), (0.6, 0.34, 0.2), "team")
    for s in SIDES:
        ring((-0.15, s * 0.95, 0.52), 0.55, 0.16, "team", n=10, tall=0.9)
        box((-0.15, s * 0.95, 0.52), (1.0, 0.1, 0.12), "steel")
        ball((-0.15, s * 0.95, 0.54), (0.17, 0.17, 0.16), "iron", 6, 3)


def liberator_ag():
    # Deployed: rings folded upright, a long gun lowered below a glowing lens.
    hull([(1.1, 0), (0.45, 0.4), (-0.8, 0.34)], 0.9, 0.42, "armor", 0.2)
    for s in SIDES:
        ring((-0.2, s * 0.72, 1.15), 0.55, 0.15, "team", (HALF, 0, s * 0.35), n=10, m=4)
        wing(
            [(0.3, s * 0.3, 1.1), (0.9, s * 1.15, 1.1), (0.35, s * 1.0, 1.1)],
            0.1,
            "steel",
        )
    beam((0.1, 0, 1.0), (1.25, 0, 0.15), 0.17, "steel", 0.13, 6)
    gem((1.35, 0, 0.1), (0.2, 0.2, 0.2), "orange", 6)
    ball((0.35, 0, 1.32), (0.26, 0.26, 0.2), "light", 8, 4)


def raven():
    # Long swept sensor vanes flank a compact radar dish.
    hull(
        [
            (0.75, 0),
            (0.45, 0.35),
            (-0.92, 1.17),
            (-1.46, 1.2),
            (-0.52, 0.36),
            (-0.72, 0),
        ],
        0.38,
        0.2,
        "team",
        0.12,
    )
    hull([(0.95, 0), (0.55, 0.26), (-0.6, 0.24)], 0.3, 0.42, "armor", 0.2)
    lathe((-0.1, 0, 0.78), [(0.12, -0.1), (0.36, 0.08), (0.29, 0.16)], "steel", 10)
    gem((-0.1, 0, 1.02), (0.16, 0.16, 0.16), "light")
    for s in SIDES:
        beam((-0.65, s * 0.45, 0.55), (0.55, s * 0.4, 0.55), 0.18, "iron", 0.13, 6)
        beam((0.3, s * 0.42, 0.48), (1.35, s * 0.36, 0.44), 0.06, "steel")
        gem((1.38, s * 0.36, 0.44), (0.12, 0.1, 0.1), "light")


def banshee():
    # Two filled rotor discs ahead of a long tail boom.
    hull([(1.15, 0), (0.8, 0.24), (-0.35, 0.3), (-0.5, 0.16)], 0.3, 0.42, "iron", 0.2)
    dome((0.68, 0, 0.66), (0.34, 0.16, 0.2), "orange", 6, 2)
    beam((-0.4, 0, 0.5), (-1.5, 0, 0.62), 0.14, "armor", 0.06, 6)
    wings([(-1.2, 0.04, 0.6), (-1.6, 0.5, 0.75), (-1.45, 0.04, 0.6)], 0.07, "team")
    for s in SIDES:
        box((0.1, s * 0.5, 0.55), (0.4, 0.6, 0.12), "armor")
        lathe(
            (0.1, s * 0.88, 0.56),
            [(0.5, -0.1), (0.54, 0), (0.48, 0.08)],
            "team",
            10,
        )
        cone((0.1, s * 0.88, 0.66), 0.4, 0.05, "dark", 0.4, 10)
        for a in (0.4, 0.4 + HALF):
            box((0.1, s * 0.88, 0.71), (0.78, 0.09, 0.04), "steel", (0, 0, a))
        beam((0.4, s * 0.3, 0.28), (1.0, s * 0.3, 0.26), 0.09, "steel")


def battlecruiser():
    # Capital ship: hammerhead bow, stepped spine, four burning engines.
    hull(
        [(0.9, 0), (0.7, 0.34), (-0.7, 0.4), (-1.05, 0.3)],
        0.3,
        0.6,
        "armor",
        0.12,
    )
    hull(
        [(1.55, 0.18), (1.35, 0.78), (0.85, 0.82), (0.75, 0.3)],
        0.36,
        0.42,
        "steel",
        0.12,
    )
    hull([(1.3, 0), (1.15, 0.62), (0.95, 0.62)], 0.76, 0.12, "team", 0.1)
    box((-0.2, 0, 1.0), (1.2, 0.5, 0.28), "team", top=(0.85, 0.8))
    box((-0.55, 0, 1.25), (0.42, 0.36, 0.34), "iron", top=(0.7, 0.8))
    box((-0.35, 0, 1.28), (0.08, 0.26, 0.1), "glass")
    cone((1.62, 0, 0.55), 0.17, 0.4, "orange", 0.1, 8, (0, HALF, 0))
    for s in SIDES:
        plate(
            [(-0.1, s * 0.4), (-0.35, s * 0.85), (-1.05, s * 0.85), (-1.0, s * 0.35)],
            0.32,
            0.36,
            "armor",
            0.12,
        )
        box((-0.65, s * 0.66, 0.74), (0.5, 0.28, 0.1), "team")
        for y in (0.22, 0.64):
            cone((-1.18, s * y, 0.5), 0.2, 0.34, "iron", 0.16, 7, (0, HALF, 0))
            beam((-1.3, s * y, 0.5), (-1.6, s * y, 0.5), 0.15, "orange", 0.03, 6)
        for x in (0.15, 0.5):
            box((x, s * 0.22, 0.98), (0.26, 0.1, 0.1), "dark")


UNITS = {
    "SCV": scv,
    "MULE": mule,
    "Marine": marine,
    "Marauder": marauder,
    "Reaper": reaper,
    "Ghost": ghost,
    "Hellion": hellion,
    "Hellbat": hellbat,
    "WidowMine": widow_mine,
    "SiegeTank": siege_tank,
    "SiegeTankSieged": siege_tank_sieged,
    "Cyclone": cyclone,
    "Thor": thor,
    "VikingFighter": viking_fighter,
    "VikingAssault": viking_assault,
    "Medivac": medivac,
    "Liberator": liberator,
    "LiberatorAG": liberator_ag,
    "Raven": raven,
    "Banshee": banshee,
    "Battlecruiser": battlecruiser,
}


# Buildings: authored in map cells on their nominal footprint.
def foundation(size):
    """Metal pad filling the placement footprint, bar a hairline between neighbours."""
    h = size / 2 - 0.03
    if size == 5:
        # Whole one-cell corner cutouts, matching the placement footprint.
        half = [(h, 0), (h, 1.5), (1.5, 1.5), (1.5, h), (-1.5, h), (-1.5, 1.5)]
        hull([*half, (-h, 1.5)], 0, 0.24, "iron", 0.02)
        return
    c = 0.14
    hull([(h, h - c), (h - c, h), (c - h, h), (-h, h - c)], 0, 0.2, "iron", 0.03)


def command_center(kind=None):
    foundation(5)
    for a, x, y in around(4, 1.55, math.pi / 4):
        box((x, y, 0.5), (0.95, 0.9, 0.7), "armor", (0, 0, a), (0.75, 0.75))
    lathe((0, 0, 0.24), [(2.05, 0), (2.1, 0.45), (1.6, 1.05)], "armor", 8)
    lathe((0, 0, 1.28), [(1.62, 0), (1.35, 0.42)], "team", 8)
    lathe((0, 0, 1.68), [(1.05, 0), (0.95, 0.3)], "steel", 8)
    # Raised landing struts break up the sloping hull without filling the corners.
    for a, x, y in around(4, 1.65, math.pi / 4):
        box((x, y, 0.92), (0.94, 0.65, 1.36), "iron", (0, 0, a), (0.8, 0.85))
        box((x, y, 1.64), (0.69, 0.48, 0.18), "team", (0, 0, a), (0.8, 0.85))
    box((2.05, 0, 0.6), (0.7, 1.1, 0.7), "dark", top=(0.6, 0.85))
    for y in (-0.42, 0.42):
        box((2.3, y, 0.95), (0.3, 0.14, 0.1), "hazard")
    if kind is None:
        dome((0, 0, 1.95), (0.55, 0.55, 0.35), "glass", 8, 2)
        for s in SIDES:
            box((-0.75, s * 0.6, 2.05), (0.5, 0.3, 0.24), "iron")
    elif kind == "orbital":
        # Large tilted dish on a mast.
        cone((-0.46, 0, 2.39), 0.34, 0.94, "iron", 0.22, 6)
        tilt = (0, 0.55, 0.85)
        lathe(
            (-0.38, 0, 2.8),
            [(0.18, -0.14), (0.88, 0.14), (1.1, 0.4), (0.95, 0.4), (0, 0.02)],
            "iron",
            12,
            tilt,
        )
        ring((-0.24, 0.16, 3.14), 1.03, 0.09, "steel", tilt)
        beam((-0.38, 0, 2.8), (-0.03, 0.4, 3.66), 0.08, "steel")
        gem((-0.03, 0.4, 3.66), (0.2, 0.2, 0.2), "light")
    else:
        # Armored collar and an oversized twin-gun turret.
        ring((0, 0, 1.55), 1.62, 0.22, "iron", n=8)
        hull(
            [(0.75, 0), (0.6, 0.65), (-0.5, 0.75), (-0.8, 0.4)],
            1.98,
            0.65,
            "team",
            0.2,
        )
        for s in SIDES:
            beam((0.4, s * 0.32, 2.3), (2.05, s * 0.32, 2.4), 0.17, "steel", None, 7)
            beam((2.0, s * 0.32, 2.4), (2.4, s * 0.32, 2.41), 0.23, "dark", None, 7)


def barracks():
    # Tall gate wall, tiled roof halves and a yellow door lintel.
    foundation(3)
    box((-0.15, 0, 0.85), (2.2, 2.5, 1.35), "armor", top=(0.82, 0.86))
    for s in SIDES:
        box((-0.2, s * 0.56, 1.62), (1.6, 0.78, 0.24), "team", (s * -0.22, 0, 0))
        box((0.85, s * 0.98, 0.8), (0.75, 0.5, 1.25), "steel", top=(0.7, 0.8))
    box((-0.2, 0, 1.78), (1.75, 0.2, 0.2), "iron")
    box((0.95, 0, 0.6), (0.6, 1.25, 0.85), "dark")
    box((1.18, 0, 1.12), (0.24, 1.4, 0.18), "hazard")


def factory():
    # Two smokestacks behind a crane gantry.
    foundation(3)
    box((0.1, 0, 0.75), (2.2, 2.4, 1.1), "armor", top=(0.88, 0.88))
    box((0.35, 0, 1.38), (1.25, 1.7, 0.22), "team")
    for s in SIDES:
        lathe(
            (-0.92, s * 0.72, 0.3),
            [(0.42, 0), (0.32, 1.1), (0.3, 2.1), (0.38, 2.2)],
            "iron",
            8,
        )
        cone((-0.92, s * 0.72, 2.52), 0.26, 0.06, "orange", 0.26, 8)
        beam((0.6, s * 0.95, 1.2), (0.6, s * 0.95, 2.0), 0.12, "steel")
    beam((0.6, -1.05, 2.0), (0.6, 1.05, 2.0), 0.15, "hazard", None, 4)
    box((0.6, 0.2, 1.75), (0.3, 0.3, 0.42), "dark")
    box((1.15, 0, 0.55), (0.4, 1.2, 0.7), "dark")


def starport():
    # Round landing deck with beacon lights and a control tower.
    foundation(3)
    box((0, 0, 0.6), (2.3, 2.3, 0.85), "armor", top=(0.9, 0.9))
    lathe((0, 0, 1.0), [(1.08, 0), (1.18, 0.21), (1.08, 0.34)], "team", 16)
    cone((0, 0, 1.36), 0.95, 0.08, "iron", 0.95, 16)
    ring((0, 0, 1.4), 0.85, 0.05, "hazard", n=16)
    # One continuous H: overlapping white boxes produced coplanar faces at the joins.
    hull(
        [
            (0.46, 0.49),
            (0.28, 0.49),
            (0.28, 0.09),
            (-0.28, 0.09),
            (-0.28, 0.49),
            (-0.46, 0.49),
        ],
        1.39,
        0.05,
        "white",
    )
    box((-1.07, 1.07, 1.18), (0.58, 0.58, 1.5), "iron", top=(0.8, 0.8))
    box((-1.07, 1.07, 1.93), (0.58, 0.58, 0.22), "glass")
    box((-1.07, 1.07, 2.07), (0.64, 0.64, 0.12), "steel", top=(0.8, 0.8))
    for a, x, y in around(4, 1.08, math.pi / 4):
        if not (x < 0 < y):
            box((x, y, 1.28), (0.54, 0.26, 0.26), "iron", (0, 0, a))
            gem((x, y, 1.44), (0.13, 0.13, 0.18), "orange")


def engineering_bay():
    # Workshop with one robot arm and a satellite dish.
    foundation(3)
    box((-0.2, 0, 0.75), (1.9, 2.3, 1.1), "armor", top=(0.8, 0.85))
    hull([(0.55, 0), (0.45, 0.85), (-0.85, 0.85)], 1.3, 0.18, "team", 0.1)
    lathe(
        (-0.5, -0.45, 1.65),
        [(0.1, -0.15), (0.55, 0.12), (0.5, 0.2)],
        "white",
        8,
        (0.5, 0.3, 0),
    )
    tube(
        [(-0.35, 0.6, 1.4), (-0.2, 0.7, 2.2), (0.75, 0.6, 2.1), (1.05, 0.5, 1.3)],
        [0.17, 0.15, 0.13, 0.08],
        "hazard",
    )
    lathe((1.0, 0, 0.2), [(0.45, 0), (0.4, 0.4)], "iron", 8)
    cone((1.0, 0, 0.62), 0.28, 0.06, "light", 0.28, 8)


def armory():
    # Half-pipe hall with ribs, flanked by missiles.
    foundation(3)
    for x, mat, r in (
        (-0.85, "steel", 1.0),
        (-0.3, "team", 0.92),
        (0.25, "steel", 1.0),
        (0.75, "team", 0.92),
    ):
        vault((x, 0, 0.2), 0.52, r, mat, 8, 1.15)
    box((1.02, 0, 0.55), (0.2, 1.0, 0.7), "dark")
    for s in SIDES:
        for x in (-0.7, 0.0, 0.7):
            lathe((x, s * 1.2, 0.2), [(0.15, 0), (0.15, 0.75), (0, 1.15)], "hazard", 6)


def fusion_core():
    # Four hot chambers around a central hub, taller at the rear.
    foundation(3)
    lathe((0, 0, 0.2), [(1.24, 0), (1.1, 0.5)], "armor", 8)
    cone((0, 0, 0.93), 0.46, 0.65, "iron", 0.38, 8)
    dome((0, 0, 1.24), (0.25, 0.25, 0.14), "glass", 8, 2)
    for _, x, y in around(4, 0.91, math.pi / 4):
        z = 1.36 if x < 0 else 1.02
        lathe((x, y, 0.2), [(0.59, 0), (0.53, z - 0.36), (0.58, z - 0.2)], "team", 8)
        cone((x, y, z + 0.22), 0.46, 0.48, "orange", 0.46, 8)
        cone((x, y, z + 0.54), 0.57, 0.2, "iron", 0.5, 8)
        ring((x, y, z + 0.64), 0.33, 0.07, "armor", n=8)


def ghost_academy():
    # Dark bunker, three needle antennae and a round scanner.
    foundation(3)
    hull([(1.2, 0.5), (0.7, 1.15), (-0.9, 1.15), (-1.25, 0.7)], 0.2, 0.9, "iron", 0.2)
    lathe((0.3, 0, 1.08), [(0.72, 0), (0.6, 0.22)], "team", 10)
    dome((0.3, 0, 1.3), (0.4, 0.4, 0.26), "light", 8, 2)
    for y, h in ((-0.75, 1.5), (0, 2.2), (0.75, 1.5)):
        box((-0.8, y, 1.1), (0.4, 0.4, 0.5), "armor", top=(0.6, 0.6))
        box(
            (-0.8, y, 1.28 + h / 2),
            (0.54, 0.46, h),
            "dark",
            top=(0.5, 0.62),
            shift=0.28,
        )
        beam((-0.54, y, 1.35), (-0.38, y, 1.2 + h), 0.07, "orange", 0.04)


def bunker():
    # Low armored drum with four gun slits.
    foundation(3)
    lathe((0, 0, 0.2), [(1.4, 0), (1.35, 0.45), (0.95, 0.85)], "armor", 8)
    lathe((0, 0, 1.03), [(0.95, 0), (0.7, 0.2)], "team", 8)
    cone((0, 0, 1.27), 0.35, 0.12, "iron", 0.3, 8)
    for a, x, y in around(4, 1.28, math.pi / 4):
        box((x, y, 0.62), (0.3, 0.75, 0.22), "dark", (0, 0, a))
        beam((x, y, 0.62), (x * 1.18, y * 1.18, 0.62), 0.07, "steel")


def refinery():
    # Twin gas tanks, a tall stack and exposed pipes.
    foundation(3)
    for s in SIDES:
        lathe(
            (0.35, s * 0.78, 0.2),
            [(0.55, 0), (0.58, 0.7), (0.4, 1.05), (0.2, 1.12)],
            "armor",
            8,
        )
        ring((0.35, s * 0.78, 0.68), 0.57, 0.09, "team", n=8)
        cone((0.35, s * 0.78, 1.36), 0.2, 0.12, "green", 0.16, 6)
        tube(
            [(-0.7, s * 0.35, 0.7), (-0.5, s * 0.85, 0.75), (0.0, s * 0.95, 0.6)],
            0.13,
            "steel",
        )
    lathe((-0.75, 0, 0.2), [(0.62, 0), (0.45, 0.8), (0.34, 1.7)], "iron", 8)
    cone((-0.75, 0, 1.94), 0.36, 0.14, "team", 0.36, 8)
    cone((-0.75, 0, 2.05), 0.25, 0.1, "green", 0.2, 8)
    box((1.15, 0, 0.45), (0.5, 0.6, 0.5), "hazard")


def supply_depot():
    # Two sliding hatch halves with a glowing seam.
    foundation(2)
    box((0, 0, 0.55), (1.7, 1.7, 0.75), "armor", top=(0.88, 0.88))
    for s in SIDES:
        box((0, s * 0.42, 1.0), (1.35, 0.6, 0.2), "team", top=(0.9, 0.85))
        for x in (-0.72, 0.72):
            box((x, s * 0.74, 0.6), (0.28, 0.28, 0.85), "steel", top=(0.8, 0.8))
    box((0, 0, 0.96), (1.2, 0.1, 0.1), "light")


def tech_lab():
    # Glass research dome and one antenna.
    foundation(2)
    box((0, 0, 0.45), (1.55, 1.55, 0.55), "armor", top=(0.85, 0.85))
    lathe((0.12, 0, 0.72), [(0.62, 0), (0.55, 0.16)], "team", 8)
    dome((0.12, 0, 0.88), (0.45, 0.45, 0.36), "glass", 8, 2)
    beam((-0.6, 0.5, 0.7), (-0.6, 0.5, 1.75), 0.06, "steel")
    gem((-0.6, 0.5, 1.8), (0.13, 0.13, 0.15), "orange")


def reactor():
    # Two paired cooling cylinders with glowing caps.
    foundation(2)
    box((0, 0, 0.4), (1.55, 1.5, 0.45), "iron", top=(0.9, 0.9))
    for s in SIDES:
        lathe(
            (0, s * 0.42, 0.55),
            [(0.4, 0), (0.42, 0.55), (0.3, 0.8)],
            "steel",
            8,
        )
        ring((0, s * 0.42, 0.95), 0.4, 0.09, "team", n=8)
        cone((0, s * 0.42, 1.4), 0.25, 0.1, "orange", 0.2, 8)
    box((0.62, 0, 0.7), (0.3, 1.1, 0.25), "armor")


def missile_turret():
    # Raised twin missile pods.
    foundation(2)
    lathe((0, 0, 0.2), [(0.75, 0), (0.45, 0.45), (0.35, 0.7)], "armor", 8)
    box((0, 0, 1.05), (0.5, 0.5, 0.45), "iron")
    for s in SIDES:
        box((0.1, s * 0.52, 1.25), (1.1, 0.48, 0.5), "team", (0, -0.35, 0))
        for y in (0.4, 0.64):
            beam((0.55, s * y, 1.42), (0.95, s * y, 1.57), 0.1, "white", 0.02)
    lathe((-0.35, 0, 1.45), [(0.05, 0), (0.28, 0.18), (0.2, 0.2)], "steel", 8)


def auto_turret():
    # Raven-deployed gun: four clamps on a small pad, one barrel.
    foundation(2)
    lathe((0, 0, 0.2), [(0.6, 0), (0.45, 0.3), (0.25, 0.55)], "armor", 8)
    for _, x, y in around(4, 0.98, math.pi / 4):
        tube([(x * 0.4, y * 0.4, 0.5), (x, y, 0.25)], [0.14, 0.12], "steel")
        box((x, y, 0.24), (0.36, 0.36, 0.14), "hazard")
    hull([(0.45, 0), (0.35, 0.4), (-0.5, 0.42)], 0.75, 0.5, "team", 0.2)
    beam((0.3, 0, 1.0), (0.85, 0, 1.03), 0.13, "steel", None, 6)
    box((0.84, 0, 1.03), (0.2, 0.3, 0.3), "dark")
    box((0.3, 0.22, 1.17), (0.1, 0.16, 0.12), "light")


def sensor_tower():
    # Thin lattice mast with a big ring antenna.
    foundation(2)
    lathe((0, 0, 0.2), [(0.62, 0), (0.4, 0.35)], "armor", 6)
    for _, x, y in around(3, 0.38):
        beam((x, y, 0.4), (x * 0.3, y * 0.3, 2.2), 0.07, "steel")
    ring((0, 0, 2.45), 0.62, 0.1, "team", (HALF, 0, HALF), n=10)
    ring((0, 0, 1.2), 0.3, 0.05, "iron", n=6)
    ball((0, 0, 2.45), (0.22, 0.22, 0.22), "light", 6, 4)


BUILDINGS = {
    5: {
        "CommandCenter": command_center,
        "OrbitalCommand": lambda: command_center("orbital"),
        "PlanetaryFortress": lambda: command_center("fortress"),
    },
    3: {
        "Barracks": barracks,
        "Factory": factory,
        "Starport": starport,
        "EngineeringBay": engineering_bay,
        "Armory": armory,
        "FusionCore": fusion_core,
        "GhostAcademy": ghost_academy,
        "Bunker": bunker,
        "Refinery": refinery,
    },
    2: {
        "SupplyDepot": supply_depot,
        "TechLab": tech_lab,
        "Reactor": reactor,
        "MissileTurret": missile_turret,
        "SensorTower": sensor_tower,
        "AutoTurret": auto_turret,
    },
}
