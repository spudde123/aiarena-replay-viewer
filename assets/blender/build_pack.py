"""Original faceted SC2-inspired miniatures; run inside Blender, not Python/SC2.

No game meshes, textures or downloaded reference images are embedded. Existing
non-generated scenes are preserved. The source scene retains editable primitives.
"""

import json
import math
from pathlib import Path

import bpy
from mathutils import Vector

PREFIX = "SC2ART_"
PALETTE = {
    "iron": (0.14, 0.19, 0.24),
    "armor": (0.38, 0.46, 0.52),
    "dark": (0.045, 0.065, 0.085),
    "team": (0.12, 0.44, 0.8),
    "glass": (0.04, 0.55, 0.78),
    "light": (0.18, 0.85, 1),
    "gold": (0.62, 0.38, 0.12),
    "goldlight": (0.92, 0.7, 0.28),
    "purple": (0.22, 0.09, 0.24),
    "flesh": (0.36, 0.18, 0.12),
    "shell": (0.25, 0.13, 0.29),
    "bone": (0.8, 0.65, 0.36),
    "green": (0.36, 0.78, 0.07),
    "orange": (1, 0.3, 0.04),
    "white": (0.75, 0.85, 0.9),
    "mineral": (0.025, 0.3, 0.8),
    "mineral_light": (0.08, 0.72, 1.0),
    "mineral_deep": (0.012, 0.11, 0.32),
    "rich_light": (1.0, 0.78, 0.12),
    "rock": (0.26, 0.23, 0.19),
    "rock_light": (0.44, 0.40, 0.33),
    "rubble": (0.32, 0.35, 0.38),
    "rubble_light": (0.52, 0.55, 0.57),
    "ice": (0.22, 0.48, 0.62),
    "ice_light": (0.48, 0.78, 0.86),
    "geyser_stone": (0.22, 0.24, 0.18),
    "geyser_ridge": (0.40, 0.43, 0.29),
    "geyser_shadow": (0.055, 0.075, 0.045),
    "vespene": (0.24, 0.85, 0.055),
    "vespene_light": (0.60, 1.0, 0.18),
    "rich_vespene": (0.40, 0.055, 0.95),
    "rich_vespene_light": (0.80, 0.24, 1.0),
}
MATERIALS = {}
PARTS = []
ASSET = ""
SOURCE = None


def keep(obj, material):
    obj.name = f"Part_{ASSET}_{len(PARTS):02d}"
    obj["sc2_generated"] = True
    for collection in list(obj.users_collection):
        collection.objects.unlink(obj)
    SOURCE.objects.link(obj)
    obj.data.materials.append(MATERIALS[material])
    PARTS.append(obj)
    return obj


def box(p, size, mat="armor", rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(size=1, location=p, rotation=rot)
    obj = bpy.context.object
    obj.scale = size
    return keep(obj, mat)


def ball(p, size, mat="shell", segments=8):
    bpy.ops.mesh.primitive_uv_sphere_add(
        segments=segments, ring_count=4, radius=1, location=p
    )
    obj = bpy.context.object
    obj.scale = size
    return keep(obj, mat)


def cone(p, r, height, mat="bone", top=0, vertices=8):
    bpy.ops.mesh.primitive_cone_add(
        vertices=vertices, radius1=r, radius2=top, depth=height, location=p
    )
    return keep(bpy.context.object, mat)


def beam(a, b, r=0.08, mat="bone", tip=None):
    a, b = Vector(a), Vector(b)
    obj = cone((a + b) / 2, r, (b - a).length, mat, r if tip is None else tip, 6)
    obj.rotation_euler = (b - a).to_track_quat("Z", "Y").to_euler()
    return obj


def chain(points, r=0.09, mat="bone"):
    for a, b in zip(points, points[1:]):
        beam(a, b, r, mat)


def ring(p, radius, tube=0.08, mat="gold", rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_torus_add(
        major_segments=12,
        minor_segments=4,
        location=p,
        rotation=rot,
        major_radius=radius,
        minor_radius=tube,
    )
    return keep(bpy.context.object, mat)


def fin(points, mat="gold", thickness=0.06):
    # A closed triangular prism, not a one-sided plane.
    vertices = [
        (x, y, z + dz) for dz in (-thickness / 2, thickness / 2) for x, y, z in points
    ]
    mesh = bpy.data.meshes.new(f"Fin_{ASSET}")
    mesh.from_pydata(
        vertices, [], [(0, 2, 1), (3, 4, 5), (0, 1, 4, 3), (1, 2, 5, 4), (2, 0, 3, 5)]
    )
    obj = bpy.data.objects.new("fin", mesh)
    SOURCE.objects.link(obj)
    return keep(obj, mat)


def crystal(p, size=(0.2, 0.2, 0.5), mat="light"):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=1, location=p)
    obj = bpy.context.object
    obj.scale = size
    return keep(obj, mat)


def base(size, race):
    if size == 5:
        c = size / 2 - 1
        points = [
            (-c, -2.5),
            (c, -2.5),
            (c, -c),
            (2.5, -c),
            (2.5, c),
            (c, c),
            (c, 2.5),
            (-c, 2.5),
            (-c, c),
            (-2.5, c),
            (-2.5, -c),
            (-c, -c),
        ]
        vertices = [(x, y, z) for z in (0, 0.22) for x, y in points]
        n = len(points)
        faces = [tuple(reversed(range(n))), tuple(range(n, 2 * n))]
        faces += [(i, (i + 1) % n, (i + 1) % n + n, i + n) for i in range(n)]
        mesh = bpy.data.meshes.new(f"Base_{ASSET}")
        mesh.from_pydata(vertices, [], faces)
        obj = bpy.data.objects.new("base", mesh)
        SOURCE.objects.link(obj)
        keep(obj, "iron" if race == "Terran" else "shell" if race == "Zerg" else "gold")
    elif race == "Zerg":
        ball((0, 0, 0.2), (size * 0.48, size * 0.48, 0.25), "flesh")
    else:
        box(
            (0, 0, 0.12),
            (size * 0.96, size * 0.96, 0.24),
            "iron" if race == "Terran" else "gold",
        )


def legs(count=3, spread=1, z=0.55, mat="bone", front=0):
    for side in (-1, 1):
        for i in range(count):
            x = (i - (count - 1) / 2) * 0.65 + front
            chain(
                [
                    (x, side * 0.2, z),
                    (x + 0.1, side * spread, z * 0.7),
                    (x + 0.35, side * (spread + 0.18), 0.07),
                ],
                0.075,
                mat,
            )


def spikes(count=4, length=0.6, mat="bone", radius=0.65, z=1):
    for i in range(count):
        a = math.tau * i / count
        p = (radius * math.cos(a), radius * math.sin(a), z)
        beam(p, (p[0] * 1.3, p[1] * 1.3, z + length), 0.13, mat, 0)


def humanoid(name, race):
    protoss = race == "Protoss"
    armor = "gold" if protoss else "armor"
    heavy = name in {"Marauder", "Thor", "Hellbat"}
    h = 1.5 if name != "Thor" else 2.6
    w = 0.42 if heavy else 0.28
    for side in (-1, 1):
        box((-0.04, side * w, 0.17), (0.55, 0.3, 0.3), "dark")
        beam((0, side * w, 0.3), (0, side * w, h * 0.48), 0.17, armor)
        ball((0, side * w, h * 0.46), (0.2, 0.2, 0.2), "team")
    box((0, 0, h * 0.65), (0.65, w * 2 + 0.22, h * 0.48), armor)
    ball((0, 0, h * 0.97), (0.24, 0.24, 0.25), armor)
    box((0.22, 0, h * 0.99), (0.08, 0.32, 0.12), "glass")
    for side in (-1, 1):
        ball((0, side * (w + 0.19), h * 0.78), (0.23, 0.24, 0.22), "team")
        beam(
            (0, side * (w + 0.2), h * 0.7),
            (0.22, side * (w + 0.35), h * 0.5),
            0.13,
            armor,
        )
    if name in {"Marine", "Ghost", "Adept"}:
        beam((0.12, -w - 0.33, h * 0.55), (1.15, -w - 0.33, h * 0.55), 0.075, "dark")
        box((0.5, -w - 0.33, h * 0.55), (0.6, 0.15, 0.2), armor)
        if name == "Ghost":
            beam((0.8, -w - 0.33, h * 0.55), (1.55, -w - 0.33, h * 0.55), 0.04, "dark")
            box((-0.32, 0, h * 0.6), (0.15, 0.65, 0.8), "dark")
        if name == "Adept":
            ring((0.85, -w - 0.33, h * 0.55), 0.3, 0.06, "light", (math.pi / 2, 0, 0))
    elif name in {"Marauder", "Thor", "Hellbat"}:
        for side in (-1, 1):
            beam(
                (0.05, side * (w + 0.4), h * 0.55),
                (1, side * (w + 0.4), h * 0.55),
                0.18,
                "iron",
            )
            if name == "Thor":
                for x in (-0.25, 0.1):
                    beam(
                        (x, side * 0.3, h * 0.95),
                        (x + 0.5, side * 0.3, h * 1.4),
                        0.12,
                        "dark",
                    )
            if name == "Hellbat":
                box((-0.4, side * 0.25, h * 0.6), (0.2, 0.3, 0.7), "orange")
    elif name == "Reaper":
        for side in (-1, 1):
            beam((0.2, side * 0.55, h * 0.5), (0.7, side * 0.55, h * 0.5), 0.07, "iron")
            cone((-0.45, side * 0.2, h * 0.7), 0.15, 0.7, "iron", 0.15)
            crystal((-0.45, side * 0.2, h * 0.37), (0.1, 0.1, 0.16), "orange")
    elif name in {"HighTemplar", "DarkTemplar"}:
        cone(
            (-0.05, 0, 0.6),
            0.6,
            1.1,
            "purple" if name == "DarkTemplar" else "goldlight",
            0.25,
        )
        cone(
            (0, 0, h * 1.12), 0.23, 0.5, "dark" if name == "DarkTemplar" else "gold", 0
        )
        if name == "DarkTemplar":
            beam((0.3, -0.6, 0.7), (0.9, -0.6, 1.5), 0.055, "green")
    else:
        for side in (-1, 1):
            beam((0.25, side * 0.5, h * 0.5), (1, side * 0.5, h * 0.55), 0.075, "light")
    if protoss:
        cone((-0.12, 0, h * 1.1), 0.2, 0.55, "gold", 0)


# Deliberately exaggerated large features, not extra micro-detail. Keep the
# original +X front and horizontal normalization used by the renderer.
READABLE_UNITS = {
    "Terran": "SCV Marine Marauder Reaper Ghost Hellbat Thor Cyclone Medivac Banshee Raven VikingFighter VikingAssault Liberator LiberatorAG".split(),
    "Zerg": "Drone Zergling Baneling Roach Ravager Hydralisk Queen Lurker Infestor SwarmHost Mutalisk BroodLord Viper".split(),
    "Protoss": "Zealot Adept HighTemplar DarkTemplar Stalker Immortal Probe Observer Sentry Phoenix WarpPrism WarpPrismPhasing Oracle Tempest VoidRay".split(),
}


def infantry_frame(width=0.32, height=1.65, armor="armor", chest="team"):
    for side in (-1, 1):
        box((0.10, side * width, 0.13), (0.60, 0.32, 0.26), "dark")
        box((-0.04, side * width, height * 0.36), (0.32, 0.30, height * 0.48), armor)
    box((-0.10, 0, height * 0.65), (0.62, width * 2 + 0.24, height * 0.40), chest)


def readable_terran(name):
    if name == "SCV":
        # Squat yellow industrial cab; one drill, one open claw, no rifle.
        box((-0.17, 0, 0.65), (0.85, 0.90, 0.83), "goldlight")
        box((0.27, 0, 0.83), (0.10, 0.72, 0.40), "glass")
        box((-0.19, 0, 1.10), (0.78, 0.80, 0.12), "team")
        for side in (-1, 1):
            box((-0.12, side * 0.53, 0.14), (0.80, 0.36, 0.28), "iron")
            beam((-0.1, side * 0.56, 0.58), (0.45, side * 0.82, 0.48), 0.14, "armor")
        beam((0.45, -0.82, 0.48), (1.12, -0.82, 0.48), 0.20, "iron", 0)
        for side in (-1, 1):
            chain(
                [
                    (0.42, 0.82, 0.48),
                    (0.83, 0.82 + side * 0.24, 0.48),
                    (1.07, 0.82 + side * 0.13, 0.48),
                ],
                0.10,
                "iron",
            )
        box((-0.65, 0, 0.65), (0.20, 0.65, 0.64), "iron")
    elif name in {"Marine", "Marauder", "Reaper", "Ghost", "Hellbat", "Thor"}:
        width = {
            "Marine": 0.25,
            "Marauder": 0.48,
            "Reaper": 0.26,
            "Ghost": 0.20,
            "Hellbat": 0.52,
            "Thor": 0.57,
        }[name]
        height = 2.0 if name == "Thor" else 1.65
        infantry_frame(width, height, "dark" if name == "Ghost" else "armor")
        if name == "Marine":
            ball((0, 0, 1.57), (0.29, 0.29, 0.28), "armor")
            box((0.26, 0, 1.60), (0.06, 0.42, 0.13), "glass")
            for side in (-1, 1):
                ball((-0.02, side * 0.46, 1.29), (0.27, 0.24, 0.22), "team")
            # One broad, unmistakably asymmetric rifle, braced across the body.
            box((0.53, -0.43, 1.05), (0.94, 0.23, 0.22), "iron")
            beam((0.84, -0.43, 1.05), (1.22, -0.43, 1.05), 0.07, "dark")
            beam((0, 0.42, 1.17), (0.60, -0.24, 1.06), 0.10, "armor")
            box((-0.48, 0, 1.20), (0.21, 0.53, 0.53), "iron")
        elif name == "Marauder":
            box((-0.10, 0, 1.32), (0.72, 1.30, 0.48), "armor")
            ball((0.15, 0, 1.65), (0.25, 0.26, 0.25), "dark")
            box((0.37, 0, 1.66), (0.08, 0.34, 0.12), "glass")
            for side in (-1, 1):
                box((-0.06, side * 0.78, 1.38), (0.72, 0.58, 0.48), "team")
                beam((0.04, side * 0.80, 0.97), (0.91, side * 0.80, 0.97), 0.25, "iron")
                beam((0.84, side * 0.80, 0.97), (1.01, side * 0.80, 0.97), 0.16, "dark")
        elif name == "Reaper":
            ball((0.14, 0, 1.64), (0.23, 0.23, 0.26), "white")
            for side in (-1, 1):
                cone((-0.59, side * 0.41, 1.37), 0.23, 0.94, "iron", 0.23, 6)
                cone((-0.59, side * 0.41, 1.87), 0.18, 0.12, "orange", 0.18, 6)
                beam((0, side * 0.40, 1.22), (0.35, side * 0.77, 1.04), 0.09, "armor")
                box((0.65, side * 0.77, 1.08), (0.61, 0.14, 0.16), "iron")
        elif name == "Ghost":
            # Narrow hooded cloak, and a long single sniper profile.
            cone((-0.24, 0, 0.89), 0.48, 1.30, "dark", 0.22, 6)
            ball((0.04, 0, 1.68), (0.25, 0.24, 0.30), "white")
            box((-0.36, 0, 1.20), (0.14, 0.55, 0.48), "team")
            beam((0.12, -0.40, 1.02), (1.55, -0.40, 1.02), 0.075, "iron")
            box((0.42, -0.40, 1.13), (0.25, 0.15, 0.12), "glass")
        elif name == "Hellbat":
            box((-0.20, 0, 1.15), (0.78, 1.0, 0.71), "armor")
            ball((0.12, 0, 1.68), (0.27, 0.27, 0.24), "dark")
            for side in (-1, 1):
                box((-0.48, side * 0.40, 1.20), (0.40, 0.32, 0.94), "orange")
                box((0.34, side * 0.88, 0.90), (1.10, 0.50, 0.32), "team")
                box((0.93, side * 0.88, 0.90), (0.20, 0.62, 0.17), "dark")
        else:  # Thor: broad siege walker with four very large shoulder tubes.
            box((-0.1, 0, 1.45), (1.05, 1.50, 0.87), "armor")
            box((0.45, 0, 1.62), (0.10, 0.58, 0.33), "glass")
            for side in (-1, 1):
                box((0.12, side * 1.02, 0.96), (1.10, 0.56, 0.43), "team")
                for y in (side * 0.38, side * 0.78):
                    beam((-0.42, y, 1.87), (0.44, y, 2.78), 0.20, "iron")
    elif name == "Cyclone":
        box((-0.10, 0, 0.42), (1.8, 0.78, 0.47), "armor")
        for side in (-1, 1):
            for x in (-0.65, 0, 0.65):
                wheel = cone((x, side * 0.58, 0.24), 0.27, 0.20, "dark", 0.27, 8)
                wheel.rotation_euler.x = math.pi / 2
        box((-0.18, 0, 0.94), (1.12, 1.10, 0.55), "team")
        for side in (-1, 1):
            for z in (0.83, 1.12):
                beam((0.1, side * 0.31, z), (0.88, side * 0.31, z), 0.13, "iron")
                beam((0.89, side * 0.31, z), (0.94, side * 0.31, z), 0.09, "orange")
    elif name in {"Medivac", "Banshee", "Raven"}:
        box((0, 0, 0.48), (1.74, 0.58, 0.46), "armor")
        ball((0.79, 0, 0.48), (0.29, 0.30, 0.23), "glass")
        if name == "Medivac":
            # Boxy white transport with large side lift fans and a roof cross.
            box((-0.13, 0, 0.66), (1.15, 0.78, 0.40), "white")
            box((-0.14, 0, 0.91), (0.64, 0.16, 0.06), "team")
            box((-0.14, 0, 0.91), (0.16, 0.62, 0.06), "team")
            for side in (-1, 1):
                ring((-0.25, side * 0.92, 0.55), 0.40, 0.10, "iron")
                box((-0.25, side * 0.92, 0.55), (0.66, 0.10, 0.10), "white")
        elif name == "Banshee":
            # Slender gunship, swept rear lift pods and a long tail, versus
            # Medivac's broad white transport cabin. Both retain twin side fans.
            box((-0.15, 0, 0.64), (1.25, 0.40, 0.18), "team")
            fin([(-0.65, -0.16, 0.5), (-1.35, 0, 0.63), (-0.65, 0.16, 0.5)], "iron")
            for side in (-1, 1):
                fin(
                    [
                        (0.15, side * 0.21, 0.5),
                        (-0.72, side * 0.90, 0.55),
                        (-0.67, side * 0.23, 0.5),
                    ],
                    "team",
                )
                ring((-0.49, side * 0.85, 0.65), 0.37, 0.075, "iron")
                box((-0.49, side * 0.85, 0.65), (0.62, 0.08, 0.07), "armor")
                beam((0.25, side * 0.32, 0.25), (1.02, side * 0.32, 0.25), 0.08, "dark")
        else:
            for side in (-1, 1):
                fin(
                    [
                        (0.35, side * 0.25, 0.5),
                        (-0.80, side * 1.16, 0.5),
                        (-0.72, side * 0.20, 0.5),
                    ],
                    "team",
                )
            cone((-0.22, 0, 0.90), 0.43, 0.15, "white", 0.43, 8)
            beam((-0.22, 0, 0.99), (-0.22, 0, 1.28), 0.04, "iron")
    else:  # Viking / Liberator: pointed fighter vs broad circular lift engines.
        box((0, 0, 0.48), (1.5, 0.42, 0.35), "armor")
        crystal((0.70, 0, 0.56), (0.36, 0.24, 0.18), "glass")
        for side in (-1, 1):
            if name.startswith("Viking"):
                fin(
                    [
                        (0.70, side * 0.20, 0.50),
                        (-0.90, side * 1.25, 0.48),
                        (-0.52, side * 0.23, 0.50),
                    ],
                    "team",
                )
                beam(
                    (-0.65, side * 0.72, 0.40), (1.05, side * 0.72, 0.40), 0.11, "dark"
                )
                if name == "VikingAssault":
                    chain(
                        [
                            (-0.10, side * 0.6, 0.4),
                            (-0.10, side * 0.85, -0.45),
                            (0.45, side * 0.85, -0.65),
                        ],
                        0.16,
                        "armor",
                    )
            else:
                box((-0.15, side * 0.60, 0.49), (0.55, 0.75, 0.16), "team")
                ring((-0.15, side * 0.98, 0.52), 0.47, 0.13, "iron")
                if name == "LiberatorAG":
                    beam(
                        (0.50, side * 0.40, 0.42),
                        (0.86, side * 0.85, -0.35),
                        0.11,
                        "armor",
                    )
        if name == "LiberatorAG":
            ring((0, 0, 0.6), 0.63, 0.07, "team")


def readable_zerg(name):
    if name in {"Mutalisk", "BroodLord", "Viper"}:
        if name == "Viper":
            ball((0.25, 0, 0.70), (0.63, 0.28, 0.31), "flesh")
            ball((0.68, 0, 0.72), (0.27, 0.33, 0.30), "green")
            chain(
                [
                    (-0.1, 0, 0.62),
                    (-1.05, 0, 0.43),
                    (-1.85, 0.3, 0.58),
                    (-2.0, 0.68, 0.84),
                ],
                0.14,
                "team",
            )
            for side in (-1, 1):
                fin(
                    [
                        (0.25, side * 0.13, 0.8),
                        (-0.70, side * 0.85, 0.7),
                        (-0.36, side * 0.15, 0.4),
                    ],
                    "purple",
                )
                beam((0.85, side * 0.16, 0.66), (1.30, side * 0.25, 0.52), 0.09, "bone")
        elif name == "Mutalisk":
            ball((0, 0, 0.65), (0.65, 0.28, 0.34), "team")
            ball((0.59, 0, 0.65), (0.28, 0.24, 0.28), "flesh")
            beam((0.78, 0, 0.61), (1.07, 0, 0.41), 0.14, "bone", 0)
            chain([(-0.45, 0, 0.55), (-1.12, 0, 0.25), (-1.48, 0, 0.42)], 0.09, "flesh")
            for side in (-1, 1):
                fin(
                    [
                        (0.32, side * 0.18, 0.75),
                        (0.12, side * 1.62, 0.95),
                        (-0.66, side * 0.85, 0.48),
                    ],
                    "purple",
                )
                fin(
                    [
                        (-0.3, side * 0.3, 0.6),
                        (-0.66, side * 0.85, 0.48),
                        (-1.05, side * 0.55, 0.42),
                    ],
                    "flesh",
                )
                beam((0.32, side * 0.18, 0.75), (0.12, side * 1.62, 0.95), 0.07, "bone")
        else:
            # Broad plated manta, short tail; not another narrow bat-wing body.
            ball((0, 0, 0.55), (0.90, 0.80, 0.30), "flesh")
            for side in (-1, 1):
                fin(
                    [
                        (0.66, side * 0.3, 0.6),
                        (0.12, side * 1.85, 0.45),
                        (-1.05, side * 1.1, 0.40),
                    ],
                    "shell",
                    0.22,
                )
                ball((-0.35, side * 0.75, 0.60), (0.60, 0.65, 0.26), "team")
                beam(
                    (0.65, side * 0.35, 0.45),
                    (1.10, side * 0.58, 0.20),
                    0.16,
                    "bone",
                    0,
                )
            chain([(-0.6, 0, 0.5), (-1.15, 0, 0.4)], 0.17, "flesh")
        return
    if name == "Drone":
        ball((-0.30, 0, 0.38), (0.67, 0.62, 0.26), "team")
        legs(3, 0.85, 0.34, "flesh")
        for side in (-1, 1):
            chain(
                [
                    (0.10, side * 0.38, 0.37),
                    (0.62, side * 0.90, 0.40),
                    (1.12, side * 0.55, 0.32),
                ],
                0.17,
                "bone",
            )
            beam((0.65, side * 0.67, 0.34), (0.95, side * 0.34, 0.30), 0.11, "bone", 0)
    elif name == "Zergling":
        ball((-0.2, 0, 0.42), (0.71, 0.30, 0.30), "shell")
        ball((0.49, 0, 0.42), (0.31, 0.29, 0.25), "flesh")
        legs(2, 0.66, 0.38, "flesh")
        for side in (-1, 1):
            chain(
                [
                    (0.25, side * 0.26, 0.55),
                    (0.57, side * 0.49, 1.04),
                    (1.05, side * 0.42, 0.51),
                ],
                0.12,
                "bone",
            )
        beam((-0.58, 0, 0.49), (-1.03, 0, 0.61), 0.15, "team", 0)
    elif name == "Baneling":
        ball((-0.08, 0, 0.62), (0.72, 0.68, 0.65), "green")
        for side in (-1, 1):
            for x in (-0.37, 0.39):
                beam(
                    (x, side * 0.35, 0.31), (x + 0.20, side * 0.68, 0.05), 0.08, "flesh"
                )
        ball((0.55, 0, 0.46), (0.25, 0.30, 0.25), "flesh")
        for side in (-1, 1):
            ball((-0.27, side * 0.25, 1.03), (0.22, 0.22, 0.26), "green")
        crystal((0.07, 0, 1.20), (0.18, 0.20, 0.10), "team")
    elif name in {"Roach", "Ravager", "Lurker", "Infestor", "SwarmHost"}:
        if name == "Infestor":
            for x, radius in [(-0.65, 0.60), (-0.10, 0.65), (0.45, 0.42)]:
                ball((x, 0, 0.39), (radius, 0.49, 0.32), "flesh")
                ball((x, 0, 0.66), (radius * 0.74, 0.40, 0.28), "green")
            legs(3, 0.64, 0.25, "flesh")
            ball((0.85, 0, 0.35), (0.25, 0.28, 0.20), "dark")
            box((-0.36, 0, 0.93), (0.50, 0.35, 0.09), "team")
        elif name == "SwarmHost":
            legs(3, 0.87, 0.38, "bone")
            ball((-0.12, 0, 0.69), (0.84, 0.67, 0.55), "shell")
            for side in (-1, 1):
                cone((-0.18, side * 0.33, 1.12), 0.31, 0.37, "bone", 0.28, 8)
                cone((-0.18, side * 0.33, 1.315), 0.21, 0.03, "dark", 0.21, 8)
                crystal((-0.18, side * 0.33, 1.34), (0.13, 0.13, 0.05), "green")
            ball((0.60, 0, 0.57), (0.33, 0.44, 0.27), "team")
        else:
            legs(3, 0.91 if name == "Lurker" else 0.77, 0.46, "flesh")
            ball((-0.16, 0, 0.66), (0.85, 0.65, 0.48), "shell")
            ball((0.62, 0, 0.48), (0.34, 0.39, 0.27), "flesh")
            if name == "Roach":
                # Broad dark beetle back, short forward jaw; no ling scythes.
                for x in (-0.48, -0.05, 0.35):
                    ball((x, 0, 0.89), (0.34, 0.56, 0.23), "team")
                for side in (-1, 1):
                    beam(
                        (0.69, side * 0.24, 0.48),
                        (1.10, side * 0.40, 0.48),
                        0.12,
                        "bone",
                        0,
                    )
            elif name == "Ravager":
                for x, z in [(-0.58, 1.45), (0, 1.72), (0.45, 1.47)]:
                    beam((x, 0, 0.84), (x - 0.16, 0, z), 0.23, "orange", 0.14)
                for side in (-1, 1):
                    ball((-0.10, side * 0.48, 0.89), (0.50, 0.24, 0.22), "team")
            else:
                for i in range(6):
                    a = math.tau * i / 6
                    beam(
                        (0.45 * math.cos(a), 0.45 * math.sin(a), 0.79),
                        (1.08 * math.cos(a), 1.08 * math.sin(a), 1.15),
                        0.15,
                        "bone",
                        0,
                    )
                ball((-0.1, 0, 0.97), (0.49, 0.39, 0.20), "team")
    else:  # Tall serpent Hydralisk versus wide, multi-legged Queen.
        if name == "Hydralisk":
            chain(
                [(-1.02, 0, 0.09), (-0.42, 0, 0.20), (0, 0, 0.70), (0, 0, 1.50)],
                0.23,
                "flesh",
            )
            ball((-0.12, 0, 1.55), (0.47, 0.37, 0.67), "team")
            ball((0.39, 0, 1.73), (0.36, 0.25, 0.25), "flesh")
            for side in (-1, 1):
                chain(
                    [
                        (0, side * 0.28, 1.2),
                        (0.46, side * 0.70, 1.55),
                        (0.88, side * 0.54, 0.83),
                    ],
                    0.10,
                    "bone",
                )
        else:
            ball((-0.25, 0, 0.64), (0.72, 0.50, 0.45), "shell")
            legs(3, 1.0, 0.68, "bone")
            ball((0.13, 0, 1.25), (0.36, 0.40, 0.60), "team")
            ball((0.45, 0, 1.65), (0.30, 0.27, 0.30), "flesh")
            for side in (-1, 1):
                fin(
                    [
                        (-0.34, side * 0.32, 1.15),
                        (-0.65, side * 1.10, 1.95),
                        (0.0, side * 0.53, 1.18),
                    ],
                    "bone",
                )
                beam(
                    (0.2, side * 0.32, 1.2), (0.85, side * 0.78, 0.95), 0.10, "bone", 0
                )


def readable_protoss(name):
    if name in {"Zealot", "Adept", "HighTemplar", "DarkTemplar"}:
        infantry_frame(
            0.28, 1.70, "gold", "purple" if name == "DarkTemplar" else "goldlight"
        )
        crystal((0, 0, 1.70), (0.22, 0.23, 0.35), "team")
        if name == "Zealot":
            for side in (-1, 1):
                box((0, side * 0.51, 1.30), (0.38, 0.37, 0.30), "gold")
                beam(
                    (0.22, side * 0.55, 1.02),
                    (1.05, side * 0.80, 1.10),
                    0.13,
                    "light",
                    0,
                )
        elif name == "Adept":
            fin(
                [(-0.35, -0.40, 0.4), (-0.60, 0.40, 0.45), (-0.35, 0, 1.5)],
                "purple",
                0.12,
            )
            ring((0.72, -0.55, 1.06), 0.40, 0.11, "light")
            beam((0, -0.40, 1.15), (0.52, -0.55, 1.06), 0.12, "gold")
        elif name == "HighTemplar":
            cone((-0.13, 0, 0.65), 0.72, 1.2, "goldlight", 0.29, 6)
            for side in (-1, 1):
                beam(
                    (-0.13, side * 0.24, 1.7),
                    (-0.31, side * 0.43, 2.08),
                    0.09,
                    "gold",
                    0,
                )
            ball((0.37, 0, 1.24), (0.24, 0.31, 0.26), "light")
        else:
            fin(
                [(-0.62, -0.62, 0.18), (-0.62, 0.62, 0.18), (-0.27, 0, 1.65)],
                "dark",
                0.15,
            )
            beam((0.02, -0.54, 0.9), (0.68, -0.86, 1.60), 0.16, "green", 0)
            crystal((0, 0, 1.78), (0.25, 0.22, 0.33), "dark")
    elif name in {"Stalker", "Immortal"}:
        heavy = name == "Immortal"
        h = 0.91
        ball(
            (-0.12, 0, h),
            (0.72, 0.65 if heavy else 0.40, 0.38),
            "gold" if heavy else "purple",
        )
        for side in (-1, 1):
            for x in (-0.54, 0.43):
                chain(
                    [
                        (x * 0.6, side * 0.31, h),
                        (x, side * (0.72 if heavy else 0.87), 0.55),
                        (x + 0.22, side * (0.93 if heavy else 1.13), 0.04),
                    ],
                    0.16 if heavy else 0.085,
                    "gold",
                )
            if heavy:
                beam(
                    (-0.05, side * 0.71, 0.91),
                    (0.95, side * 0.71, 0.91),
                    0.24,
                    "goldlight",
                )
                beam((0.93, side * 0.71, 0.91), (1.06, side * 0.71, 0.91), 0.17, "dark")
        if heavy:
            ring((-0.25, 0, 1.12), 0.59, 0.13, "gold", (math.pi / 2, 0, 0))
            crystal((-0.14, 0, 1.20), (0.27, 0.41, 0.20), "team")
        else:
            beam((0.25, 0, 1.02), (1.13, 0, 1.02), 0.12, "light")
            crystal((0.02, 0, 1.21), (0.44, 0.30, 0.31), "team")
    elif name in {"Probe", "Observer", "Sentry"}:
        if name == "Probe":
            crystal((-0.1, 0, 0.48), (0.52, 0.34, 0.22), "team")
            for side in (-1, 1):
                fin(
                    [
                        (-0.67, side * 0.18, 0.43),
                        (0.70, side * 0.63, 0.35),
                        (0.30, side * 0.11, 0.43),
                    ],
                    "gold",
                    0.12,
                )
                beam(
                    (0.45, side * 0.43, 0.35),
                    (0.90, side * 0.38, 0.28),
                    0.07,
                    "light",
                    0,
                )
        elif name == "Observer":
            ball((0, 0, 0.46), (0.46, 0.22, 0.23), "gold")
            crystal((0.39, 0, 0.47), (0.24, 0.27, 0.23), "light")
            fin(
                [(-0.35, 0, 0.49), (-0.85, -0.48, 0.51), (-0.60, 0.48, 0.51)],
                "team",
                0.07,
            )
            beam((-0.45, 0, 0.49), (-1.10, 0, 0.56), 0.055, "gold")
        else:
            ball((0, 0, 0.56), (0.47, 0.47, 0.44), "glass")
            ring((0, 0, 0.62), 0.71, 0.12, "gold")
            for i in range(4):
                a = math.tau * i / 4
                crystal(
                    (0.69 * math.cos(a), 0.69 * math.sin(a), 0.60),
                    (0.16, 0.16, 0.15),
                    "team",
                )
    else:
        if name in {"WarpPrism", "WarpPrismPhasing"}:
            crystal((0, 0, 0.58), (0.39, 0.35, 0.49), "team")
            for side in (-1, 1):
                for x in (-1, 1):
                    fin(
                        [
                            (x * 0.18, side * 0.18, 0.48),
                            (x * 0.95, side * 0.90, 0.44),
                            (x * 0.67, side * 0.19, 0.73),
                        ],
                        "goldlight",
                        0.12,
                    )
            if name == "WarpPrismPhasing":
                ring((0, 0, 0.58), 0.75, 0.11, "light")
        elif name == "Phoenix":
            ball((-0.12, 0, 0.5), (0.54, 0.25, 0.20), "gold")
            crystal((0.49, 0, 0.49), (0.34, 0.20, 0.18), "team")
            for side in (-1, 1):
                fin(
                    [
                        (-0.59, side * 0.16, 0.45),
                        (0.86, side * 1.05, 0.53),
                        (0.29, side * 0.36, 0.67),
                    ],
                    "goldlight",
                    0.13,
                )
                beam(
                    (0.62, side * 0.88, 0.50), (1.04, side * 0.92, 0.50), 0.075, "light"
                )
        elif name in {"Tempest", "Oracle"}:
            ball((-0.45, 0, 0.52), (0.66, 0.35, 0.26), "gold")
            ring(
                (0.32, 0, 0.58), 0.93 if name == "Tempest" else 0.69, 0.16, "goldlight"
            )
            if name == "Oracle":
                ball((0.32, 0, 0.58), (0.36, 0.36, 0.32), "green")
                crystal((-0.59, 0, 0.80), (0.25, 0.25, 0.18), "team")
                for side in (-1, 1):
                    fin(
                        [
                            (-0.31, side * 0.18, 0.5),
                            (-1.0, side * 0.70, 0.5),
                            (-0.8, 0, 0.6),
                        ],
                        "gold",
                    )
            else:
                crystal((0.32, 0, 0.6), (0.43, 0.43, 0.38), "team")
                for side in (-1, 1):
                    fin(
                        [
                            (-0.35, side * 0.22, 0.5),
                            (-0.25, side * 1.36, 0.55),
                            (0.51, side * 0.83, 0.5),
                        ],
                        "gold",
                    )
        else:  # Void Ray's long parallel prongs contrast with Phoenix's crescent.
            box((-0.10, 0, 0.52), (1.72, 0.32, 0.32), "gold")
            for side in (-1, 1):
                beam(
                    (-0.75, side * 0.36, 0.50),
                    (1.25, side * 0.48, 0.50),
                    0.14,
                    "goldlight",
                )
                crystal((1.1, side * 0.47, 0.52), (0.26, 0.16, 0.16), "light")
            crystal((-0.12, 0, 0.81), (0.57, 0.23, 0.22), "team")


def terran_unit(name):
    if name in READABLE_UNITS["Terran"]:
        readable_terran(name)
        return
    if name in {"Marine", "Marauder", "Reaper", "Ghost", "Thor", "Hellbat"}:
        humanoid(name, "Terran")
    elif name in {"SCV", "MULE"}:
        box((0, 0, 0.85), (0.75, 0.7, 0.9), "armor")
        box((0.4, 0, 1.08), (0.12, 0.52, 0.34), "glass")
        legs(2, 0.65, 0.55, "iron")
        for side in (-1, 1):
            beam((0, side * 0.45, 1), (0.65, side * 0.65, 0.6), 0.12, "team")
        if name == "SCV":
            beam((0.6, -0.65, 0.6), (1.1, -0.65, 0.5), 0.2, "iron", 0)
            for side in (-1, 1):
                beam((0.65, 0.65, 0.6), (1, 0.65 + side * 0.17, 0.4), 0.065, "iron")
        else:
            for side in (-1, 1):
                beam((0.65, side * 0.65, 0.6), (1.25, side * 0.8, 0.35), 0.09, "orange")
        box((-0.48, 0, 1), (0.3, 0.5, 0.7), "team")
    elif name == "Hellion":
        box((0, 0, 0.38), (2.2, 0.65, 0.3), "armor")
        for side in (-1, 1):
            for x in (-0.75, 0.75):
                wheel = cone((x, side * 0.5, 0.27), 0.27, 0.2, "dark", 0.27)
                wheel.rotation_euler[0] = math.pi / 2
        ball((-0.25, 0, 0.7), (0.55, 0.32, 0.3), "glass")
        box((0.6, 0, 0.58), (0.7, 0.6, 0.15), "team")
        beam((0.9, 0, 0.52), (1.35, 0, 0.52), 0.08, "iron")
    elif name in {"SiegeTank", "SiegeTankSieged", "Cyclone"}:
        long = name == "Hellion"
        box((0, 0, 0.45), (2 if long else 1.8, 0.8, 0.4), "armor")
        for side in (-1, 1):
            box((0, side * 0.65, 0.3), (1.8, 0.35, 0.45), "dark")
            for x in (-0.6, 0, 0.6):
                obj = cone((x, side * 0.8, 0.3), 0.22, 0.12, "iron", 0.22)
                obj.rotation_euler[0] = math.pi / 2
        box((0, 0, 0.78), (0.9, 0.8, 0.35), "team")
        length = (
            2.1 if name == "SiegeTankSieged" else 1.5 if name == "SiegeTank" else 0.9
        )
        beam((0.2, 0, 0.9), (length, 0, 0.95), 0.1, "iron")
        if name == "SiegeTankSieged":
            for x in (-0.7, 0.7):
                for side in (-1, 1):
                    chain(
                        [
                            (x, side * 0.65, 0.4),
                            (x, side * 1.15, 0.4),
                            (x + 0.1, side * 1.4, 0.03),
                        ],
                        0.11,
                        "armor",
                    )
        if name == "Cyclone":
            box((-0.15, 0, 1.1), (0.9, 0.7, 0.6), "iron")
            for y in (-0.22, 0, 0.22):
                beam((0.2, y, 1.2), (0.7, y, 1.2), 0.08, "orange")
    elif name == "WidowMine":
        ball((0, 0, 0.35), (0.65, 0.6, 0.35), "iron")
        legs(3, 0.8, 0.35, "armor")
        crystal((0.45, 0, 0.5), (0.12, 0.2, 0.12), "orange")
        cone((-0.15, 0, 0.7), 0.2, 0.4, "team", 0.1)
    else:
        terran_air(name)


def terran_air(name):
    box((0, 0, 0.35), (1.6, 0.65, 0.45), "armor")
    ball((0.8, 0, 0.4), (0.35, 0.35, 0.24), "glass")
    if name == "Battlecruiser":
        box((0.9, 0, 0.45), (0.8, 2.7, 0.6), "iron")
        box((-0.3, 0, 0.6), (2.1, 0.8, 0.65), "team")
        box((-0.7, 0, 1), (0.6, 0.5, 0.35), "armor")
        for side in (-1, 1):
            for x in (-1.2, -0.7):
                beam((x, side * 0.55, 0.4), (x - 0.35, side * 0.55, 0.4), 0.2, "orange")
            for x in (0.5, 1.1):
                beam((x, side * 1.25, 0.5), (x + 0.5, side * 1.25, 0.5), 0.055, "dark")
    elif name in {"VikingFighter", "VikingAssault", "Liberator", "LiberatorAG"}:
        for side in (-1, 1):
            fin(
                [
                    (0.7, side * 0.25, 0.5),
                    (-0.9, side * 0.3, 0.4),
                    (-0.65, side * 1.3, 0.4),
                ],
                "team",
            )
            beam((-0.8, side * 0.65, 0.35), (0.85, side * 0.65, 0.35), 0.17, "iron")
            if name.startswith("Viking"):
                beam((0.2, side * 0.65, 0.35), (1.35, side * 0.65, 0.25), 0.075, "dark")
            if name == "VikingAssault":
                chain(
                    [
                        (0, side * 0.5, 0.35),
                        (0, side * 0.9, -0.2),
                        (0.4, side * 0.9, -0.8),
                    ],
                    0.13,
                    "armor",
                )
        if name == "LiberatorAG":
            ring((0, 0, 0.45), 0.9, 0.07, "team")
            beam((0.2, 0, 0.3), (0.65, 0, -0.5), 0.12, "iron")
        fin([(-0.8, 0, 0.4), (-1, 0, 0.9), (-0.2, 0, 0.4)], "iron")
    else:
        for side in (-1, 1):
            box((-0.2, side * 0.7, 0.35), (0.45, 0.8, 0.17), "team")
            if name in {"Medivac", "Banshee"}:
                ring((-0.2, side * 1.1, 0.45), 0.35, 0.06, "iron")
                beam((-0.5, side * 1.1, 0.45), (0.1, side * 1.1, 0.45), 0.04, "armor")
            else:
                fin(
                    [
                        (0.5, side * 0.25, 0.4),
                        (-0.9, side * 1.2, 0.35),
                        (-0.7, side * 0.3, 0.7),
                    ],
                    "iron",
                )
            crystal((-1, side * 0.45, 0.35), (0.13, 0.13, 0.15), "orange")
        if name == "Raven":
            cone((-0.1, 0, 0.9), 0.3, 0.25, "iron", 0.3)
            crystal((0.95, 0, 0.35), (0.15, 0.2, 0.18), "light")


def zerg_unit(name):
    if name in READABLE_UNITS["Zerg"]:
        readable_zerg(name)
        return
    if name in {"Overlord", "Overseer"}:
        ball((0, 0, 1), (0.9, 0.7, 0.85), "flesh")
        for i in range(6):
            a = math.tau * i / 6
            chain(
                [
                    (0.5 * math.cos(a), 0.5 * math.sin(a), 0.6),
                    (0.8 * math.cos(a), 0.8 * math.sin(a), 0.2),
                    (0.55 * math.cos(a), 0.55 * math.sin(a), -0.6),
                ],
                0.065,
                "flesh",
            )
        spikes(5, 0.4, "bone", 0.6, 1.4)
        for side in (-1, 1):
            ball((0.3, side * 0.55, 1.1), (0.35, 0.2, 0.4), "team")
        if name == "Overseer":
            ball((0.8, 0, 1.2), (0.25, 0.4, 0.4), "green")
    elif name in {"Mutalisk", "BroodLord", "Viper", "Corruptor"}:
        ball((0, 0, 0.6), (0.75, 0.35, 0.4), "shell")
        ball((0.7, 0, 0.7), (0.3, 0.27, 0.28), "flesh")
        chain([(-0.5, 0, 0.5), (-1.1, 0, 0.2), (-1.5, 0, 0.4)], 0.09, "flesh")
        for side in (-1, 1):
            if name != "Corruptor":
                span = 1.6 if name == "BroodLord" else 1.2
                fin(
                    [
                        (0.4, side * 0.2, 0.7),
                        (-0.5, side * span, 0.8),
                        (-1, side * 0.4, 0.4),
                    ],
                    "purple",
                )
                beam((0.4, side * 0.2, 0.7), (-0.5, side * span, 0.8), 0.06, "bone")
            else:
                chain(
                    [
                        (-0.1, side * 0.3, 0.5),
                        (0.4, side * 0.7, 0.1),
                        (0.9, side * 0.7, 0.5),
                    ],
                    0.11,
                    "bone",
                )
        if name == "Viper":
            beam((0.7, 0, 0.7), (1.45, 0, 0.35), 0.09, "bone")
        if name == "BroodLord":
            spikes(4, 0.4, "shell", 0.6, 0.8)
        if name == "Corruptor":
            ball((-0.35, 0, 0.8), (0.65, 0.6, 0.6), "flesh")
    elif name in {"Hydralisk", "Queen"}:
        if name == "Hydralisk":
            chain(
                [(-0.8, 0, 0.1), (-0.35, 0, 0.2), (0, 0, 0.7), (0, 0, 1.4)],
                0.22,
                "flesh",
            )
            ball((0, 0, 0.3), (0.65, 0.4, 0.25), "shell")
        else:
            ball((-0.3, 0, 0.6), (0.75, 0.5, 0.5), "shell")
            legs(2, 1.1, 0.65, "bone")
        ball((0.1, 0, 1.25), (0.35, 0.4, 0.6), "shell")
        ball((0.45, 0, 1.65), (0.3, 0.28, 0.3), "flesh")
        for side in (-1, 1):
            chain(
                [
                    (0.1, side * 0.3, 1.25),
                    (0.1, side * 0.8, 1.6),
                    (0.8, side * 0.6, 1.1),
                ],
                0.09,
                "bone",
            )
        for x in (-0.3, 0, 0.3):
            beam((x, 0, 1.4), (x - 0.4, 0, 2), 0.1, "team", 0)
    else:
        green = name in {"Baneling", "Infestor", "SwarmHost"}
        large = name == "Ultralisk"
        ball(
            (-0.15, 0, 0.55),
            (1.05 if large else 0.7, 0.75 if large else 0.48, 0.55 if large else 0.36),
            "green" if name == "Baneling" else "shell",
        )
        legs(
            2 if name in {"Zergling", "Ultralisk", "Broodling"} else 3,
            1 if large else 0.7,
            0.6,
            "bone",
        )
        ball((0.6, 0, 0.5), (0.35, 0.32, 0.3), "flesh")
        if name == "Ultralisk":
            for side in (-1, 1):
                chain(
                    [
                        (0.3, side * 0.55, 0.4),
                        (0.9, side * 1.2, 0.4),
                        (1.7, side * 0.8, 0.9),
                    ],
                    0.21,
                    "bone",
                )
            for x in (-0.5, 0, 0.5):
                ball((x, 0, 0.95), (0.5, 0.7, 0.3), "team")
        elif name in {"Drone", "Zergling", "Broodling", "Locust"}:
            for side in (-1, 1):
                chain(
                    [
                        (0.35, side * 0.35, 0.6),
                        (0.75, side * 0.75, 0.8),
                        (1.15, side * 0.5, 0.45),
                    ],
                    0.085,
                    "bone",
                )
            beam((-0.6, 0, 0.5), (-1.2, 0, 0.55), 0.13, "shell", 0)
            if name != "Drone":
                spikes(3, 0.35, "team", 0.4, 0.8)
        elif name == "Lurker":
            spikes(8, 0.65, "bone", 0.65, 0.65)
        elif green:
            for x in (-0.5, 0, 0.45):
                for side in (-1, 1):
                    ball((x, side * 0.25, 0.8), (0.26, 0.23, 0.3), "green")
            if name == "SwarmHost":
                for x in (-0.4, 0.2):
                    ring((x, 0, 0.95), 0.18, 0.05, "bone")
        elif name == "Ravager":
            for y in (-0.3, 0, 0.3):
                beam((-0.2, y, 0.7), (-0.4, y, 1.5), 0.18, "orange", 0.12)
                cone((-0.4, y, 1.6), 0.15, 0.25, "shell", 0)
        else:
            spikes(4, 0.35, "team", 0.45, 0.8)


def protoss_unit(name):
    if name in READABLE_UNITS["Protoss"]:
        readable_protoss(name)
        return
    if name in {"Zealot", "Adept", "HighTemplar", "DarkTemplar"}:
        humanoid(name, "Protoss")
    elif name in {"Stalker", "Immortal", "Colossus"}:
        h = 2.8 if name == "Colossus" else 0.9
        ball((0, 0, h), (0.65, 0.5, 0.4), "purple" if name == "Stalker" else "gold")
        crystal((0.45, 0, h), (0.28, 0.35, 0.3), "team")
        for side in (-1, 1):
            for x in (-0.5, 0.5):
                chain(
                    [
                        (x * 0.6, side * 0.35, h),
                        (x, side * 0.9, h * 0.6),
                        (x + 0.25, side * 1.2, 0.04),
                    ],
                    0.1,
                    "gold",
                )
            beam(
                (0.15, side * 0.55, h),
                (0.95, side * 0.55, h),
                0.11,
                "light" if name == "Colossus" else "goldlight",
            )
        if name == "Immortal":
            for side in (-1, 1):
                beam((0, side * 0.55, h), (0.8, side * 0.55, h), 0.2, "gold")
    elif name == "Archon":
        ball((0, 0, 0.9), (0.55, 0.55, 0.85), "glass")
        crystal((0, 0, 1.55), (0.22, 0.22, 0.3), "light")
        for side in (-1, 1):
            chain(
                [
                    (0, side * 0.4, 1.2),
                    (0.25, side * 0.8, 0.95),
                    (0.5, side * 0.65, 1.2),
                ],
                0.16,
                "light",
            )
        cone((0, 0, 0.2), 0.35, 0.6, "team", 0.1)
    elif name == "Disruptor":
        ball((0, 0, 0.5), (0.48, 0.48, 0.48), "dark")
        ring((0, 0, 0.5), 0.6, 0.12, "gold", (math.pi / 2, 0, 0))
        ring((0, 0, 0.5), 0.6, 0.1, "gold", (0, math.pi / 2, 0))
        crystal((0.48, 0, 0.5), (0.15, 0.2, 0.2), "orange")
    elif name in {"Probe", "Observer", "Sentry"}:
        ball((0, 0, 0.5), (0.38, 0.38, 0.4), "light")
        for i in range(3):
            a = math.tau * i / 3
            x, y = math.cos(a), math.sin(a)
            fin(
                [
                    (0.2 * x, 0.2 * y, 0.5),
                    (0.9 * x, 0.9 * y, 0.7),
                    (0.6 * x, 0.6 * y, 0.1),
                ],
                "gold",
            )
        if name == "Sentry":
            ring((0, 0, 0.55), 0.53, 0.09, "gold", (math.pi / 2, 0, 0))
        if name == "Observer":
            crystal((0.4, 0, 0.5), (0.2, 0.25, 0.25), "team")
    else:
        protoss_air(name)


def protoss_air(name):
    if name == "Mothership":
        cone((0, 0, 0.4), 1.2, 0.4, "gold", 0.7)
        crystal((0, 0, 0.8), (0.4, 0.4, 0.6), "light")
        for i in range(3):
            a = i * math.tau / 3
            fin(
                [
                    (0.4 * math.cos(a), 0.4 * math.sin(a), 0.5),
                    (1.8 * math.cos(a), 1.8 * math.sin(a), 0.2),
                    (math.cos(a + 0.4), math.sin(a + 0.4), 0.6),
                ],
                "team",
            )
        return
    ball((0, 0, 0.4), (1, 0.35, 0.3), "gold")
    crystal((0.65, 0, 0.45), (0.35, 0.2, 0.2), "light")
    if name in {"Tempest", "Oracle"}:
        ring((0.2, 0, 0.5), 0.85, 0.14, "gold", (math.pi / 2, 0, 0))
        if name == "Oracle":
            ball((0.2, 0, 0.5), (0.5, 0.2, 0.5), "green")
    elif name == "Carrier":
        ball((-0.2, 0, 0.55), (1.3, 0.6, 0.5), "gold")
        for side in (-1, 1):
            for x in (-0.6, 0.2, 0.8):
                box((x, side * 0.5, 0.5), (0.4, 0.2, 0.2), "dark")
        crystal((-0.1, 0, 1), (0.4, 0.2, 0.3), "team")
    for side in (-1, 1):
        span = (
            1.1
            if name in {"WarpPrism", "WarpPrismPhasing", "Phoenix", "Tempest"}
            else 0.7
        )
        fin(
            [
                (0.8, side * 0.2, 0.45),
                (-0.8, side * span, 0.5),
                (-1.1, side * 0.45, 0.8),
            ],
            "goldlight",
        )
        if name == "VoidRay":
            beam((-0.6, side * 0.45, 0.5), (1.2, side * 0.5, 0.55), 0.09, "gold")
        if name.startswith("WarpPrism"):
            crystal((-0.3, side * span, 0.55), (0.3, 0.15, 0.2), "team")
    if name.startswith("WarpPrism"):
        crystal((0, 0, 0.65), (0.45, 0.35, 0.5), "light")


def terran_building(name, size):
    base(size, "Terran")
    if name in {"CommandCenter", "OrbitalCommand", "PlanetaryFortress"}:
        cone((0, 0, 0.85), 2.1, 1.3, "armor", 1.5, 8)
        cone((0, 0, 1.65), 1.5, 0.6, "team", 1.2, 8)
        for side in (-1, 1):
            for x in (-1.7, 1.7):
                box((x, side * 1.7, 0.45), (0.65, 0.7, 0.5), "iron")
        box((0.3, 0, 2.1), (1.5, 1.1, 0.45), "iron")
        if name == "OrbitalCommand":
            ring((-0.6, 0, 2.7), 0.65, 0.12, "armor", (0, math.pi / 3, 0))
        if name == "PlanetaryFortress":
            for y in (-0.4, 0.4):
                beam((0.3, y, 2.5), (2.3, y, 2.5), 0.18, "dark")
    elif name in {"Barracks", "Factory", "Starport"}:
        box((0, 0, 0.8), (2.4, 2.4, 1.3), "armor")
        box((0.85, 0, 0.7), (0.8, 1.35, 1), "dark")
        box((0, 0, 1.55), (2.1, 2, 0.25), "team")
        for side in (-1, 1):
            box((0.1, side * 1.25, 0.4), (2.4, 0.25, 0.4), "iron")
        if name == "Factory":
            for y in (-0.7, 0.7):
                cone((-0.85, y, 1.9), 0.28, 1.3, "iron", 0.28)
            beam((0, -1.1, 1.7), (0, 1.1, 1.7), 0.17, "armor")
        elif name == "Starport":
            ring((0, 0, 1.8), 0.85, 0.12, "iron")
            box((-0.95, -0.9, 2), (0.5, 0.5, 0.8), "team")
        else:
            for y in (-0.5, 0.5):
                box((-0.6, y, 1.8), (0.8, 0.45, 0.35), "iron")
    elif name in {"TechLab", "Reactor"}:
        box((0, 0, 0.55), (1.65, 1.65, 0.65), "armor")
        if name == "Reactor":
            for y in (-0.45, 0.45):
                cone((0, y, 1), 0.35, 1, "team", 0.35)
        else:
            box((0, 0, 1), (0.9, 1.2, 0.4), "team")
            beam((-0.5, 0.5, 1.1), (-0.5, 0.5, 1.9), 0.045, "iron")
            ball((-0.5, 0.5, 1.9), (0.14, 0.14, 0.14), "light")
    elif name == "SupplyDepot":
        box((0, 0, 0.5), (1.8, 1.8, 0.7), "armor")
        for y in (-0.55, 0.55):
            box((0, y, 0.95), (1.4, 0.3, 0.25), "team")
    elif name == "MissileTurret":
        cone((0, 0, 0.5), 0.7, 0.6, "iron", 0.5)
        for y in (-0.3, 0.3):
            beam((-0.3, y, 1), (0.9, y, 1.3), 0.2, "team")
    elif name == "AutoTurret":
        # Raven-deployed gun: compact pedestal, stabilizers, armored head/barrel.
        cone((0, 0, 0.36), 0.67, 0.45, "iron", 0.53)
        for x in (-0.65, 0.65):
            for y in (-0.65, 0.65):
                beam((0, 0, 0.38), (x, y, 0.16), 0.13, "armor")
                box((x, y, 0.12), (0.4, 0.4, 0.2), "iron")
        cone((0, 0, 0.72), 0.24, 0.5, "dark", 0.24)
        box((0, 0, 1.02), (0.85, 0.8, 0.48), "armor")
        box((-0.12, 0, 1.28), (0.65, 0.68, 0.12), "team")
        beam((0.25, 0, 1.04), (0.94, 0, 1.04), 0.105, "dark")
        box((0.87, 0, 1.04), (0.18, 0.28, 0.24), "iron")
        box((0.43, -0.26, 1.15), (0.05, 0.18, 0.1), "glass")
    elif name == "SensorTower":
        cone((0, 0, 0.9), 0.55, 1.5, "iron", 0.3)
        ring((0, 0, 1.9), 0.7, 0.12, "armor", (math.pi / 2, 0, 0))
    elif name == "Bunker":
        ball((0, 0, 0.7), (1.3, 1.25, 0.65), "armor")
        for side in (-1, 1):
            box((0.75, side * 0.7, 0.6), (0.5, 0.3, 0.2), "dark")
        box((0, 0, 1.3), (1.2, 1.1, 0.2), "team")
    elif name == "Refinery":
        for i in range(3):
            a = i * math.tau / 3
            cone(
                (0.75 * math.cos(a), 0.75 * math.sin(a), 0.85), 0.45, 1.3, "armor", 0.45
            )
            crystal(
                (0.75 * math.cos(a), 0.75 * math.sin(a), 1.65),
                (0.25, 0.25, 0.3),
                "green",
            )
    elif name == "FusionCore":
        for side in (-1, 1):
            beam((-1, side * 0.65, 0.9), (1, side * 0.65, 0.9), 0.45, "armor")
            ring((1, side * 0.65, 0.9), 0.35, 0.06, "light", (0, math.pi / 2, 0))
        cone((0, 0, 0.8), 0.55, 1, "team", 0.4)
    elif name == "GhostAcademy":
        box((0, 0, 0.8), (1.7, 1.7, 1.3), "iron")
        for x, y in [(-0.6, -0.6), (-0.6, 0.6), (0.6, 0)]:
            cone((x, y, 1.7), 0.2, 2.4, "team", 0.04)
    else:
        box((0, 0, 0.6), (2.4, 2.4, 0.8), "armor")
        for side in (-1, 1):
            cone((-0.6, side * 0.65, 1.2), 0.35, 1.2, "team", 0.25)
        if name == "Armory":
            ring((0.35, 0, 1.5), 0.7, 0.15, "iron", (math.pi / 2, 0, 0))
        else:
            box((0.55, 0, 1.15), (1.2, 1.5, 0.35), "iron")
            ring((-0.5, 0, 1.75), 0.45, 0.1, "armor", (0, math.pi / 3, 0))


def zerg_building(name, size):
    base(size, "Zerg")
    if name in {"Hatchery", "Lair", "Hive"}:
        ball((-0.2, 0, 0.9), (1.9, 1.7, 0.85), "flesh")
        for x in (-1.2, -0.4, 0.4, 1.2):
            ball((x, 0, 1.3), (0.5, 1.25, 0.65), "shell")
        for i in range(6):
            a = math.tau * i / 6
            beam(
                (1.5 * math.cos(a), 1.5 * math.sin(a), 0.6),
                (2.05 * math.cos(a), 2.05 * math.sin(a), 1.8),
                0.24,
                "bone",
                0,
            )
        for side in (-1, 1):
            ball((0.7, side * 1.2, 1.1), (0.5, 0.5, 0.65), "team")
        if name != "Hatchery":
            cone((-0.5, 0, 2.2), 0.7, 2, "shell", 0.2)
            spikes(4, 0.65, "bone", 1, 1.6)
        if name == "Hive":
            for side in (-1, 1):
                cone((-0.3, side * 0.9, 2.6), 0.5, 2.5, "shell", 0.1)
    elif name == "SpawningPool":
        ball((0, 0, 0.35), (1.3, 1.15, 0.25), "green")
        ring((0, 0, 0.35), 1.1, 0.2, "flesh")
        spikes(8, 0.5, "bone", 1.1, 0.45)
    elif name in {"Spire", "GreaterSpire"}:
        cone((0, 0, 1.25), 0.6, 2.4, "flesh", 0.3)
        ball((0, 0, 2.3), (0.7, 0.7, 0.6), "shell")
        spikes(4, 0.8, "bone", 0.5, 2.4)
        for side in (-1, 1):
            ball((0.25, side * 0.5, 1.85), (0.2, 0.25, 0.5), "team")
        if name == "GreaterSpire":
            for side in (-1, 1):
                fin(
                    [
                        (0, side * 0.4, 2),
                        (-0.6, side * 1.2, 2.8),
                        (0.6, side * 0.8, 2.2),
                    ],
                    "bone",
                )
    elif name in {"SpineCrawler", "SporeCrawler"}:
        legs(2, 0.85, 0.4, "bone")
        if name == "SpineCrawler":
            chain(
                [(0, 0, 0.3), (-0.3, 0, 1.1), (0.25, 0, 1.9), (1, 0, 2.2)], 0.2, "flesh"
            )
            beam((1, 0, 2.2), (1.35, 0, 2.6), 0.2, "bone", 0)
        else:
            ball((0, 0, 1.3), (0.65, 0.65, 0.85), "shell")
            ball((0, 0, 1.75), (0.4, 0.4, 0.5), "green")
            spikes(5, 0.4, "bone", 0.55, 1.5)
    elif name in {"NydusNetwork", "NydusCanal"}:
        ring((0, 0, 0.65), 0.8, 0.3, "flesh")
        for i in range(8):
            a = i * math.tau / 8
            beam(
                (0.65 * math.cos(a), 0.65 * math.sin(a), 0.6),
                (0.4 * math.cos(a), 0.4 * math.sin(a), 1.2),
                0.13,
                "bone",
                0,
            )
        if name == "NydusCanal":
            for z in (0.4, 0.8, 1.2, 1.6):
                ring((-0.2, 0, z), 0.65, 0.16, "shell")
    else:
        ball((0, 0, 0.75), (size * 0.4, size * 0.4, 0.65), "shell")
        if name in {"BanelingNest", "InfestationPit", "Extractor"}:
            for i in range(5):
                a = i * math.tau / 5
                ball(
                    (0.7 * math.cos(a), 0.7 * math.sin(a), 1),
                    (0.45, 0.45, 0.55),
                    "green",
                )
            if name == "InfestationPit":
                ball((0.65, 0, 0.6), (0.55, 0.7, 0.45), "dark")
                cone((-0.65, 0, 1.65), 0.35, 1.4, "shell", 0.2)
            if name == "Extractor":
                for side in (-1, 1):
                    cone((0, side * 0.6, 1.65), 0.35, 1, "flesh", 0.1)
        elif name == "UltraliskCavern":
            ball((-0.2, 0, 1), (1, 0.9, 0.7), "flesh")
            for side in (-1, 1):
                chain(
                    [
                        (0.2, side * 0.7, 0.7),
                        (1, side * 1.3, 1.3),
                        (0.6, side * 0.9, 2),
                    ],
                    0.25,
                    "bone",
                )
        elif name == "LurkerDen":
            for x in (-0.7, 0, 0.7):
                ball((x, 0, 1), (0.5, 1.15, 0.45), "shell")
            spikes(6, 0.65, "bone", 1.05, 1)
        elif name == "HydraliskDen":
            for y in (-0.7, 0, 0.7):
                chain([(-0.6, y, 0.7), (-0.5, y, 1.65), (0.6, y, 2)], 0.22, "bone")
        elif name == "RoachWarren":
            ball((0.8, 0, 0.5), (0.55, 0.75, 0.5), "dark")
            spikes(4, 0.75, "bone", 0.8, 0.9)
        else:
            for x in (-0.7, 0, 0.7):
                ball((x, 0, 1), (0.5, 0.9, 0.45), "team")
            spikes(5, 0.4, "bone", 1, 0.8)


def protoss_building(name, size):
    base(size, "Protoss")
    if name == "Nexus":
        cone((0, 0, 0.9), 2.25, 1.5, "gold", 1.1, 4)
        cone((0, 0, 1.9), 1.2, 1.4, "goldlight", 0.2, 4)
        crystal((0, 0, 2.7), (0.35, 0.35, 0.75), "light")
        for i in range(4):
            a = math.pi / 4 + i * math.pi / 2
            x, y = 1.4 * math.cos(a), 1.4 * math.sin(a)
            cone((x, y, 1.3), 0.4, 1.9, "team", 0.08, 4)
    elif name == "Pylon":
        crystal((0, 0, 1.3), (0.6, 0.6, 1), "light")
        for side in (-1, 1):
            chain(
                [(0, side * 0.65, 0.2), (-0.25, side * 0.85, 1.1), (0, side * 0.5, 2)],
                0.15,
                "gold",
            )
    elif name in {"Gateway", "WarpGate", "Stargate"}:
        for side in (-1, 1):
            chain(
                [
                    (0, side * 1.1, 0.2),
                    (-0.2, side * 1.2, 1.3),
                    (0.1, side * 0.65, 2.2),
                ],
                0.3,
                "gold",
            )
            crystal((0, side * 0.8, 1.8), (0.2, 0.2, 0.5), "team")
        ring((-0.1, 0, 1.2), 0.85, 0.14, "goldlight", (math.pi / 2, 0, 0))
        if name != "Gateway":
            ball((-0.1, 0, 1.2), (0.6, 0.08, 0.7), "glass")
        if name == "Stargate":
            box((0.3, 0, 0.4), (1.4, 1.8, 0.5), "gold")
    elif name == "DarkShrine":
        crystal((0, 0, 1.5), (0.5, 0.55, 1.45), "purple")
        for side in (-1, 1):
            beam((0, side * 0.8, 0.2), (0, side * 0.35, 2.3), 0.14, "gold")
    elif name in {"PhotonCannon", "ShieldBattery"}:
        cone((0, 0, 0.65), 0.85, 0.8, "gold", 0.6)
        ball((0, 0, 1.2), (0.5, 0.5, 0.5), "light")
        for side in (-1, 1):
            beam((0, side * 0.8, 0.3), (0, side * 0.7, 1.2), 0.15, "team")
        if name == "PhotonCannon":
            beam((0, 0, 1.3), (1.1, 0, 1.3), 0.15, "gold")
        else:
            for side in (-1, 1):
                ring((0, side * 0.7, 1.2), 0.3, 0.08, "gold", (math.pi / 2, 0, 0))
    elif name == "Assimilator":
        for i in range(3):
            a = i * math.tau / 3
            x, y = 0.85 * math.cos(a), 0.85 * math.sin(a)
            ball((x, y, 0.85), (0.4, 0.4, 0.7), "gold")
            crystal((x, y, 1.4), (0.2, 0.2, 0.4), "green")
    else:
        cone((0, 0, 0.55), 1.15, 0.8, "gold", 0.8, 8)
        if name in {"CyberneticsCore", "FleetBeacon", "RoboticsBay"}:
            ring(
                (0, 0, 1.2),
                1 if name == "FleetBeacon" else 0.8,
                0.12,
                "goldlight",
                (0, 0, 0) if name == "FleetBeacon" else (math.pi / 2, 0, 0),
            )
            if name == "RoboticsBay":
                for side in (-1, 1):
                    ball((0.5, side * 0.9, 1), (0.4, 0.3, 0.6), "gold")
            ball((0, 0, 1.2), (0.5, 0.5, 0.5), "light")
            for a in (0, math.tau / 3, math.tau * 2 / 3):
                cone(
                    (0.85 * math.cos(a), 0.85 * math.sin(a), 0.9),
                    0.25,
                    1.2,
                    "team",
                    0.05,
                )
        elif name in {"RoboticsFacility", "Forge"}:
            for side in (-1, 1):
                chain(
                    [
                        (0.6, side * 0.7, 0.4),
                        (-0.5, side * 1.1, 1.1),
                        (-0.9, side * 0.6, 1.5),
                    ],
                    0.25,
                    "gold",
                )
            ball((-0.2, 0, 1.2), (0.45, 0.45, 0.45), "team")
            if name == "Forge":
                box((0.35, 0, 0.6), (1.8, 1.3, 0.55), "goldlight")
                for side in (-1, 1):
                    crystal((0.65, side * 0.6, 1), (0.35, 0.15, 0.25), "light")
        else:
            for i in range(3 if name == "TwilightCouncil" else 4):
                a = i * math.tau / (3 if name == "TwilightCouncil" else 4)
                cone(
                    (0.8 * math.cos(a), 0.8 * math.sin(a), 1.2),
                    0.22,
                    2,
                    "goldlight",
                    0.05,
                )
            crystal((0, 0, 1.5), (0.3, 0.3, 0.8), "team")


def mineral_field(name):
    """Fixed 2x1 base with fanned hexagonal crystal shards; no team paint."""
    rich = name == "RichMineralField"
    colors = (
        ["gold", "rich_light", "goldlight"]
        if rich
        else ["mineral_deep", "mineral", "mineral_light"]
    )
    box((0, 0, 0.07), (2, 1, 0.14), "dark")
    for x, y, h, lean in [
        (-0.7, 0.05, 0.7, -0.12),
        (-0.38, 0.15, 1, -0.1),
        (0, -0.08, 1.2, 0.04),
        (0.4, 0.12, 0.95, 0.13),
        (0.72, -0.02, 0.65, 0.08),
        (-0.3, -0.26, 0.55, -0.05),
        (0.27, -0.25, 0.6, 0.07),
    ]:
        outline = [
            (-0.16, -0.07),
            (-0.09, -0.16),
            (0.09, -0.16),
            (0.16, -0.07),
            (0.16, 0.1),
            (-0.16, 0.1),
        ]
        vertices = [
            (x + a + lean * t, y + b, 0.12 + h * t)
            for t in (0, 0.72)
            for a, b in outline
        ]
        vertices.append((x + lean + 0.04, y, 0.12 + h))
        faces = [tuple(reversed(range(6)))]
        faces += [(i, (i + 1) % 6, (i + 1) % 6 + 6, i + 6) for i in range(6)]
        faces += [(i + 6, (i + 1) % 6 + 6, 12) for i in range(6)]
        mesh = bpy.data.meshes.new(f"Shard_{name}")
        mesh.from_pydata(vertices, [], faces)
        obj = bpy.data.objects.new("crystal_shard", mesh)
        keep(obj, colors[0])
        for color in colors[1:]:
            mesh.materials.append(MATERIALS[color])
        for i, face in enumerate(mesh.polygons):
            face.material_index = i % 3


GEYSER_MODELS = ("VespeneGeyser", "RichVespeneGeyser")


def vespene_geyser(name):
    """Three hollow, flared rock vents; recessed gas is a static palette hint."""
    rich = name == "RichVespeneGeyser"
    gas = "rich_vespene" if rich else "vespene"
    glow = "rich_vespene_light" if rich else "vespene_light"
    cone((0, 0, 0.09), 1.43, 0.18, "geyser_stone", 1.20, 12)
    for vent, (x, y, radius, mouth, height) in enumerate(
        [
            (0.36, 0.34, 0.94, 0.39, 1.66),
            (-0.65, 0.08, 0.70, 0.30, 1.10),
            (0.02, -0.65, 0.62, 0.27, 0.78),
        ]
    ):
        n = 10
        phase = vent * 0.43
        vertices = []
        # The rim and descending inner wall make a real open cavity.
        for ring_index, (r, z) in enumerate(
            [
                (radius, 0.10),
                (radius * 0.69, height * 0.38),
                (mouth * 1.15, height * 0.78),
                (mouth, height),
                (mouth * 0.75, height - 0.035),
                (mouth * 0.60, height - 0.24),
            ]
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
                faces.append(
                    (
                        level * n + i,
                        level * n + j,
                        (level + 1) * n + j,
                        (level + 1) * n + i,
                    )
                )
                slots.append(2 if level == 4 else 1 if level == 3 or i % 4 == 0 else 0)
        # Recessed gas is static color, not an inferred smoke/depletion state.
        center = len(vertices)
        vertices.append((x, y, height - 0.25))
        for i in range(n):
            faces.append((center, 5 * n + i, 5 * n + (i + 1) % n))
            slots.append(3 + (i % 3 == 0))
        mesh = bpy.data.meshes.new(f"Vent_{name}_{vent}")
        mesh.from_pydata(vertices, [], faces)
        obj = bpy.data.objects.new("hollow_vent", mesh)
        keep(obj, "geyser_stone")
        for material in ("geyser_ridge", "geyser_shadow", gas, glow):
            mesh.materials.append(MATERIALS[material])
        for face, slot in zip(mesh.polygons, slots):
            face.material_index = slot
    for i in range(7):
        angle = i * math.tau / 7 + 0.2
        height = 0.16 + (i % 3) * 0.035
        rock = crystal(
            (1.21 * math.cos(angle), 1.21 * math.sin(angle), height),
            (0.21, 0.17, height),
            "geyser_ridge" if i % 3 == 0 else "geyser_stone",
        )
        rock.rotation_euler.z = angle


def neutral_model(name):
    if name in OBSTACLE_MODELS:
        obstacle_model(name)
    elif name in GEYSER_MODELS:
        vespene_geyser(name)
    else:
        mineral_field(name)


def resource_footprint(name):
    return [3, 3] if name in GEYSER_MODELS else [2, 1]


OBSTACLE_MODELS = (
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


def obstacle_dimensions(name):
    return [6, 6] if name.endswith("6x6") else [2, 2]


def obstacle_position(name):
    if name == "XelNagaTower":
        return 166, 6  # spare space between the two obstacle rows
    i = OBSTACLE_MODELS.index(name)
    return 160 + (i % 4) * 12, (i // 4) * 12


def obstacle_plate(size):
    if size != 6:
        box((0, 0, 0.06), (2, 2, 0.12), "dark")
        return
    # Cross-shaped foundation: four whole one-cell corner holes.
    outline = [
        (-2, -3),
        (2, -3),
        (2, -2),
        (3, -2),
        (3, 2),
        (2, 2),
        (2, 3),
        (-2, 3),
        (-2, 2),
        (-3, 2),
        (-3, -2),
        (-2, -2),
    ]
    vertices = [(x, y, z) for z in (0, 0.12) for x, y in outline]
    faces = [tuple(reversed(range(12))), tuple(range(12, 24))]
    faces += [(i, (i + 1) % 12, (i + 1) % 12 + 12, i + 12) for i in range(12)]
    mesh = bpy.data.meshes.new("ClippedObstacleFoundation")
    mesh.from_pydata(vertices, [], faces)
    keep(bpy.data.objects.new("foundation", mesh), "dark")


def obstacle_model(name):
    """Original generic rubble/towers, scaled by metadata rather than game IDs."""
    size = obstacle_dimensions(name)[0]
    if name == "XelNagaTower":
        # Static alien watchtower: stone petals around a cyan core, no team paint.
        cone((0, 0, 0.12), 1, 0.24, "rock_light", 0.85, 8)
        cone((0, 0, 0.38), 0.7, 0.32, "rock", 0.5, 8)
        cone((0, 0, 0.95), 0.24, 1.2, "rock_light", 0.16, 8)
        for angle in (0, math.pi / 2, math.pi, math.pi * 1.5):
            c, s = math.cos(angle), math.sin(angle)
            chain(
                [
                    (0.72 * c, 0.72 * s, 0.4),
                    (0.68 * c, 0.68 * s, 1.35),
                    (0.4 * c, 0.4 * s, 2.1),
                ],
                0.12,
                "rock_light",
            )
            cone((0.4 * c, 0.4 * s, 2.3), 0.13, 0.65, "bone", 0, 6)
        crystal((0, 0, 1.65), (0.25, 0.25, 0.45), "light")
        ring((0, 0, 1.8), 0.38, 0.045, "glass")
        return
    obstacle_plate(size)
    ice = name.startswith("Ice")
    debris = name.startswith("Debris") or name == "CollapsibleTerranTower"
    colors = (
        ("ice", "ice_light")
        if ice
        else ("rubble", "rubble_light")
        if debris
        else ("rock", "rock_light")
    )
    if size == 6:
        # Decorative pieces also stay out of the foundation's corner holes.
        stones = [
            (0, 0, 1.3, 1.4),
            (-1.6, 0, 1.25, 1.05),
            (1.6, 0, 1.25, 0.9),
            (0, -1.6, 1.25, 1),
            (0, 1.6, 1.25, 1.1),
            (-1.3, -1.3, 0.65, 0.7),
            (1.3, -1.3, 0.65, 0.8),
            (-1.3, 1.3, 0.65, 0.75),
            (1.3, 1.3, 0.65, 0.65),
        ]
    else:
        stones = [
            (-0.45, -0.2, 0.4, 0.5),
            (0.4, -0.35, 0.5, 0.6),
            (-0.15, 0.35, 0.65, 0.65),
            (0.4, 0.35, 0.35, 0.5),
        ]
    for i, (x, y, r, h) in enumerate(stones):
        ball((x, y, 0.12 + h / 2), (r, r, h / 2), colors[i % 2])
    if debris:
        for i, (x, y) in enumerate([(-0.4, 0), (0.35, 0.25), (0, -0.4)]):
            box(
                (x, y, 0.6 + i * 0.1), (0.85, 0.34, 0.14), "armor", (0.1, -0.2, i * 0.6)
            )
        beam((-0.6, 0, 0.7), (0.7, 0.25, 1.1), 0.055, "iron")
    elif ice:
        cone((0.1, 0, 0.85), 0.35, 1.25, "ice_light", 0.07, 5)
    if name == "CollapsibleRockTower":
        for i in range(3):
            ball(
                ((-1) ** i * 0.1, 0, 1.05 + i * 0.75),
                (0.65 - i * 0.05, 0.58, 0.65),
                colors[i % 2],
            )
        box((0.12, 0, 3), (0.95, 0.8, 0.25), "rock_light", (0.1, 0.15, 0.1))
    elif name == "CollapsibleTerranTower":
        for side in (-1, 1):
            for y in (-0.6, 0.6):
                beam((side * 0.65, y, 0.15), (side * 0.65, y, 2.7), 0.11, "iron")
            beam((side * 0.65, -0.6, 0.45), (side * 0.65, 0.6, 2.45), 0.065, "armor")
            beam((side * 0.65, 0.6, 0.45), (side * 0.65, -0.6, 2.45), 0.065, "armor")
        box((0, 0, 1.4), (0.65, 0.6, 1.7), "dark")
        box((0, 0, 2.85), (1.85, 1.6, 0.4), "rubble_light")
        box((0, 0, 3.15), (1.15, 1, 0.2), "iron")
        for x in (-0.6, 0.6):
            box((x, -0.81, 2.85), (0.18, 0.04, 0.25), "orange")


def obstacle_studio(gallery):
    """Extend only our generated gallery, leaving existing art/lighting alone."""
    global SOURCE, PARTS, ASSET
    if bpy.data.objects.get("SC2ART_ObstacleFloor"):
        return
    SOURCE, PARTS, ASSET = gallery.collection, [], "ObstacleStudio"
    obj = box((178, 6, -0.16), (52, 30, 0.2), "dark")
    obj.name = "SC2ART_ObstacleFloor"
    data = bpy.data.lights.new("SC2ART_ObstacleArea", "AREA")
    data.energy, data.shape, data.size = 8000, "DISK", 30
    light = generated(bpy.data.objects.new(data.name, data))
    gallery.collection.objects.link(light)
    light.location = (178, 6, 25)


UNIT_NAMES = {
    "Terran": "SCV MULE Marine Marauder Reaper Ghost Hellion Hellbat WidowMine SiegeTank SiegeTankSieged Cyclone Thor VikingFighter VikingAssault Medivac Liberator LiberatorAG Raven Banshee Battlecruiser".split(),
    "Zerg": "Drone Overlord Overseer Zergling Baneling Roach Ravager Hydralisk Lurker Queen Infestor SwarmHost Ultralisk Mutalisk Corruptor BroodLord Viper Broodling Locust".split(),
    "Protoss": "Probe Zealot Stalker Sentry Adept HighTemplar DarkTemplar Archon Immortal Colossus Disruptor Observer WarpPrism WarpPrismPhasing Phoenix VoidRay Oracle Tempest Carrier Mothership".split(),
    "Neutral": ["MineralField", "RichMineralField", *GEYSER_MODELS, *OBSTACLE_MODELS],
}
BUILDINGS = {
    "Neutral": {},
    "Terran": {
        5: "CommandCenter OrbitalCommand PlanetaryFortress",
        3: "Barracks Factory Starport EngineeringBay Armory FusionCore GhostAcademy Bunker Refinery",
        2: "SupplyDepot TechLab Reactor MissileTurret SensorTower AutoTurret",
    },
    "Zerg": {
        5: "Hatchery Lair Hive",
        3: "SpawningPool EvolutionChamber RoachWarren BanelingNest HydraliskDen LurkerDen InfestationPit UltraliskCavern NydusNetwork NydusCanal Extractor",
        2: "Spire GreaterSpire SpineCrawler SporeCrawler",
    },
    "Protoss": {
        5: "Nexus",
        3: "Gateway WarpGate CyberneticsCore Forge TwilightCouncil TemplarArchive RoboticsFacility RoboticsBay Stargate FleetBeacon Assimilator",
        2: "Pylon DarkShrine PhotonCannon ShieldBattery",
    },
}
ALIASES = {
    "SpacePlatformGeyser": "VespeneGeyser",
    "ProtossVespeneGeyser": "VespeneGeyser",
    "PurifierVespeneGeyser": "VespeneGeyser",
    "ShakurasVespeneGeyser": "VespeneGeyser",
    "ObserverSiegeMode": "Observer",
    "XelNagaHealingShrine": "XelNagaTower",
    "HellionTank": "Hellbat",
    "ThorAP": "Thor",
    "LurkerMP": "Lurker",
    "LurkerDenMP": "LurkerDen",
    "LocustMP": "Locust",
    "LocustMPFlying": "Locust",
    "OverlordTransport": "Overlord",
    "OverlordCocoon": "Overlord",
    "TransportOverlordCocoon": "Overlord",
    "OverseerOversightMode": "Overseer",
    "BarracksTechLab": "TechLab",
    "FactoryTechLab": "TechLab",
    "StarportTechLab": "TechLab",
    "BarracksReactor": "Reactor",
    "FactoryReactor": "Reactor",
    "StarportReactor": "Reactor",
    "SpineCrawlerUprooted": "SpineCrawler",
    "SporeCrawlerUprooted": "SporeCrawler",
    "CommandCenterFlying": "CommandCenter",
    "OrbitalCommandFlying": "OrbitalCommand",
    "BarracksFlying": "Barracks",
    "FactoryFlying": "Factory",
    "StarportFlying": "Starport",
    "RefineryRich": "Refinery",
    "ExtractorRich": "Extractor",
    "AssimilatorRich": "Assimilator",
}


def generated(obj):
    obj["sc2_generated"] = True
    return obj


def bake(name, parts, export_scene, unit):
    vertices, faces, slots, indices = [], [], [], []
    bpy.context.view_layer.update()
    for obj in parts:
        offset = len(vertices)
        vertices += [tuple(obj.matrix_world @ v.co) for v in obj.data.vertices]
        for p in obj.data.polygons:
            faces.append(tuple(offset + i for i in p.vertices))
            material = obj.data.materials[p.material_index]
            if material not in slots:
                slots.append(material)
            indices.append(slots.index(material))
    minimum = min(v[2] for v in vertices)
    extent = max(max(abs(v[0]), abs(v[1])) for v in vertices)
    scale = 1 / extent if unit else 1
    vertices = [(x * scale, y * scale, (z - minimum) * scale) for x, y, z in vertices]
    mesh = bpy.data.meshes.new(f"{PREFIX}{name}_Mesh")
    mesh.from_pydata(vertices, [], faces)
    for mat in slots:
        mesh.materials.append(mat)
    for p, i in zip(mesh.polygons, indices):
        p.material_index = i
        p.use_smooth = False
    mesh.update()
    mesh.calc_loop_triangles()
    obj = generated(bpy.data.objects.new(f"Asset_{name}", mesh))
    export_scene.collection.objects.link(obj)
    return obj, len(mesh.loop_triangles)


def build(root, replace_generated=False):
    global MATERIALS, SOURCE, PARTS, ASSET
    root = Path(root)
    old = [s for s in bpy.data.scenes if s.get("sc2_generated")]
    if old and not replace_generated:
        raise RuntimeError(
            "Generated scenes already exist; use replace_generated=True only to rebuild this pack"
        )
    if bpy.context.mode != "OBJECT":
        raise RuntimeError("Switch to Object mode before generating assets")
    original = next((s for s in bpy.data.scenes if not s.get("sc2_generated")), None)
    if original:
        bpy.context.window.scene = original
    if replace_generated:
        for obj in list(bpy.data.objects):
            if obj.get("sc2_generated"):
                bpy.data.objects.remove(obj, do_unlink=True)
        for s in old:
            bpy.data.scenes.remove(s)
        for c in list(bpy.data.collections):
            if c.get("sc2_generated"):
                bpy.data.collections.remove(c)
    source = generated(bpy.data.scenes.new("SC2_Editable_Sources"))
    export = generated(bpy.data.scenes.new("SC2_Export"))
    gallery = generated(bpy.data.scenes.new("SC2_Gallery"))
    bpy.context.window.scene = source
    MATERIALS = {}
    for name, color in PALETTE.items():
        mat = bpy.data.materials.new(f"{PREFIX}{name}")
        mat.diffuse_color = (*color, 1)
        mat.use_nodes = True
        bsdf = mat.node_tree.nodes.get("Principled BSDF")
        bsdf.inputs["Base Color"].default_value = (*color, 1)
        bsdf.inputs["Roughness"].default_value = 0.65
        if name in {"glass", "light", "green", "orange"}:
            bsdf.inputs["Emission Color"].default_value = (*color, 1)
            bsdf.inputs["Emission Strength"].default_value = 0.25
        MATERIALS[name] = mat
    records = []
    for race in UNIT_NAMES:
        entries = [(n, 0) for n in UNIT_NAMES[race]] + [
            (n, size) for size, names in BUILDINGS[race].items() for n in names.split()
        ]
        for name, size in entries:
            ASSET = name
            PARTS = []
            SOURCE = generated(bpy.data.collections.new(f"Source_{name}"))
            source.collection.children.link(SOURCE)
            if race == "Neutral":
                neutral_model(name)
            elif size:
                {
                    "Terran": terran_building,
                    "Zerg": zerg_building,
                    "Protoss": protoss_building,
                }[race](name, size)
            else:
                {"Terran": terran_unit, "Zerg": zerg_unit, "Protoss": protoss_unit}[
                    race
                ](name)
            if race != "Neutral" and not any(
                MATERIALS["team"] in p.data.materials.values() for p in PARTS
            ):
                bpy.context.view_layer.update()
                top = max(
                    (p.matrix_world @ v.co).z for p in PARTS for v in p.data.vertices
                )
                crystal((0, 0, top + 0.1), (0.15, 0.15, 0.15), "team")
            obj, triangles = bake(name, PARTS, export, not size and race != "Neutral")
            record = {
                "name": name,
                "node": obj.name,
                "race": race,
                "role": "obstacle"
                if name in OBSTACLE_MODELS
                else "resource"
                if race == "Neutral"
                else "building"
                if size
                else "unit",
                "footprint": obstacle_dimensions(name)
                if name in OBSTACLE_MODELS
                else resource_footprint(name)
                if race == "Neutral"
                else size or None,
                "triangles": triangles,
            }
            obj["asset_name"] = name
            obj["asset_race"] = race
            obj["asset_role"] = record["role"]
            records.append(record)
            # Move editable primitives into their own spatially separated slots.
            i = len(records) - 1
            root_obj = generated(bpy.data.objects.new(f"Editable_{name}", None))
            SOURCE.objects.link(root_obj)
            for part in PARTS:
                part.parent = root_obj
            root_obj.location = ((i % 10) * 8, (i // 10) * 8, 0)
    bpy.context.window.scene = export
    out = root / "src/sc2_remote_viewer/static/stylized-units.glb"
    bpy.ops.export_scene.gltf(
        filepath=str(out),
        export_format="GLB",
        use_active_scene=True,
        export_animations=False,
        export_cameras=False,
        export_lights=False,
        export_extras=True,
        export_yup=True,
    )
    manifest = {
        "version": 1,
        "authoring": "Original procedural low-poly miniatures authored in Blender; no game assets",
        "front_axis": "+X",
        "models": records,
        "aliases": ALIASES,
    }
    (root / "src/sc2_remote_viewer/static/stylized-units.json").write_text(
        json.dumps(manifest, indent=2) + "\n"
    )
    bpy.context.window.scene = gallery
    for ri, race in enumerate(UNIT_NAMES):
        group = [r for r in records if r["race"] == race]
        for i, r in enumerate(group):
            x = (i % 6) * 7 + ri * 52
            y = (i // 6) * 7
            if race == "Neutral":
                x, y = (
                    obstacle_position(r["name"])
                    if r["name"] in OBSTACLE_MODELS
                    else (21 + i * 7, 42)
                )
            original_obj = bpy.data.objects[r["node"]]
            obj = generated(
                bpy.data.objects.new(f"Preview_{r['name']}", original_obj.data)
            )
            gallery.collection.objects.link(obj)
            obj.location = (x, y, 0)
            font = bpy.data.curves.new(f"Label_{r['name']}", "FONT")
            font.body = r["name"]
            font.size = 0.42
            font.align_x = "CENTER"
            font.materials.append(MATERIALS["white"])
            label = generated(bpy.data.objects.new(f"Label_{r['name']}", font))
            gallery.collection.objects.link(label)
            label.location = (
                x,
                y - (4 if r["name"] in OBSTACLE_MODELS else 3.05),
                0.04,
            )
    world = bpy.data.worlds.new("SC2ART_Studio")
    world.use_nodes = True
    world.node_tree.nodes["Background"].inputs[0].default_value = (0.09, 0.12, 0.17, 1)
    world.node_tree.nodes["Background"].inputs[1].default_value = 0.5
    gallery.world = world
    for x, power, size in [(20, 12000, 50), (100, 16000, 70), (155, 12000, 50)]:
        data = bpy.data.lights.new(f"SC2ART_Area_{x}", "AREA")
        data.energy = power
        data.shape = "DISK"
        data.size = size
        obj = generated(bpy.data.objects.new(data.name, data))
        gallery.collection.objects.link(obj)
        obj.location = (x, 15, 35)
    camera_data = bpy.data.cameras.new("SC2ART_CatalogCamera")
    camera_data.type = "ORTHO"
    camera_data.ortho_scale = 56
    camera = generated(bpy.data.objects.new("SC2ART_CatalogCamera", camera_data))
    gallery.collection.objects.link(camera)
    camera.location = (17, -28, 55)
    target = Vector((17, 20, 0))
    camera.rotation_euler = (
        (target - camera.location).to_track_quat("-Z", "Y").to_euler()
    )
    gallery.camera = camera
    gallery.render.engine = "CYCLES"
    gallery.cycles.samples = 16
    gallery.render.resolution_x = 1800
    gallery.render.resolution_y = 1800
    gallery.render.resolution_percentage = 100
    gallery.render.image_settings.file_format = "PNG"
    gallery.view_settings.view_transform = "AgX"
    gallery.view_settings.look = "AgX - Medium High Contrast"
    gallery.view_settings.exposure = 0.6
    # A studio floor belongs only to the gallery, never to any exported model.
    SOURCE = gallery.collection
    PARTS = []
    ASSET = "Studio"
    box((70, 20, -0.16), (170, 58, 0.2), "dark")
    obstacle_studio(gallery)
    gallery["catalog_race"] = "Terran"
    bpy.ops.wm.save_as_mainfile(
        filepath=str(root / "assets/blender/sc2-stylized-library.blend"), compress=True
    )
    return {
        "models": len(records),
        "triangles": sum(r["triangles"] for r in records),
        "max_model_triangles": max(r["triangles"] for r in records),
        "glb_bytes": out.stat().st_size,
        "blend": str(root / "assets/blender/sc2-stylized-library.blend"),
        "preserved_scene": original.name if original else None,
    }


def add_resources_and_turret(root):
    return append_models(
        root,
        [
            ("AutoTurret", "Terran", 2),
            ("MineralField", "Neutral", 0),
            ("RichMineralField", "Neutral", 0),
        ],
    )


def add_geysers(root):
    return append_models(root, [(name, "Neutral", 0) for name in GEYSER_MODELS])


def add_obstacles(root):
    return append_models(root, [(name, "Neutral", 0) for name in OBSTACLE_MODELS])


def append_models(root, entries):
    """Add only missing meshes to the library; preserve existing/manual art."""
    global MATERIALS, SOURCE, PARTS, ASSET
    root = Path(root)
    if bpy.context.mode != "OBJECT":
        raise RuntimeError("Switch to Object mode before adding assets")
    source = bpy.data.scenes["SC2_Editable_Sources"]
    export = bpy.data.scenes["SC2_Export"]
    gallery = bpy.data.scenes["SC2_Gallery"]
    manifest_path = root / "src/sc2_remote_viewer/static/stylized-units.json"
    manifest = json.loads(manifest_path.read_text())
    existing = {r["name"] for r in manifest["models"]}
    MATERIALS = {}
    for name, color in PALETTE.items():
        mat = next(
            (m for m in bpy.data.materials if m.name.split(".")[0] == PREFIX + name),
            None,
        )
        if mat is None:
            mat = bpy.data.materials.new(PREFIX + name)
            mat.diffuse_color = (*color, 1)
            mat.use_nodes = True
            bsdf = mat.node_tree.nodes.get("Principled BSDF")
            bsdf.inputs["Base Color"].default_value = (*color, 1)
            bsdf.inputs["Roughness"].default_value = 0.65
        MATERIALS[name] = mat
    previous = bpy.context.window.scene
    added = []
    try:
        bpy.context.window.scene = source
        for name, race, size in entries:
            if name in existing:
                continue
            if bpy.data.objects.get("Asset_" + name):
                raise RuntimeError(f"Unregistered existing object: Asset_{name}")
            ASSET, PARTS = name, []
            SOURCE = generated(bpy.data.collections.new("Source_" + name))
            source.collection.children.link(SOURCE)
            if race == "Neutral":
                neutral_model(name)
            else:
                terran_building(name, size)
            obj, triangles = bake(name, PARTS, export, False)
            role = (
                "obstacle"
                if name in OBSTACLE_MODELS
                else "resource"
                if race == "Neutral"
                else "building"
            )
            obj["asset_name"], obj["asset_race"], obj["asset_role"] = name, race, role
            i = len(manifest["models"])
            root_obj = generated(bpy.data.objects.new("Editable_" + name, None))
            SOURCE.objects.link(root_obj)
            for part in PARTS:
                part.parent = root_obj
            root_obj.location = ((i % 10) * 8, (i // 10) * 8, 0)
            manifest["models"].append(
                {
                    "name": name,
                    "node": obj.name,
                    "race": race,
                    "role": role,
                    "footprint": obstacle_dimensions(name)
                    if name in OBSTACLE_MODELS
                    else resource_footprint(name)
                    if race == "Neutral"
                    else size,
                    "triangles": triangles,
                }
            )
            # Fill the gallery's unused final Terran row, without editing old art.
            x, y = (
                obstacle_position(name)
                if name in OBSTACLE_MODELS
                else (
                    {
                        "AutoTurret": 14,
                        "MineralField": 21,
                        "RichMineralField": 28,
                        "VespeneGeyser": 35,
                        "RichVespeneGeyser": 42,
                    }[name],
                    42,
                )
            )
            preview = generated(bpy.data.objects.new("Preview_" + name, obj.data))
            gallery.collection.objects.link(preview)
            preview.location = (x, y, 0)
            font = bpy.data.curves.new("Label_" + name, "FONT")
            font.body, font.size, font.align_x = name, 0.42, "CENTER"
            font.materials.append(MATERIALS["white"])
            label = generated(bpy.data.objects.new("Label_" + name, font))
            gallery.collection.objects.link(label)
            label.location = (x, y - (4 if name in OBSTACLE_MODELS else 3.05), 0.04)
            added.append(name)
        if any(name in OBSTACLE_MODELS for name in added):
            obstacle_studio(gallery)
    finally:
        bpy.context.window.scene = previous
    registered = {record["name"] for record in manifest["models"]}
    for alias, target in ALIASES.items():
        if target in registered:
            manifest["aliases"].setdefault(alias, target)
    manifest_path.write_text(json.dumps(manifest, indent=2) + "\n")
    reexport(root)
    return {"added": added, "models": len(manifest["models"])}


def refresh_readable_units(root, names=None):
    """Replace only this pass's selected unit meshes and their editable parts.

    Export objects, gallery links, aliases, source slot transforms and every
    untargeted model/scene are retained. Back up the library before refreshing
    manually modified target art. Never run a full build to apply this pass.
    """
    global MATERIALS, SOURCE, PARTS, ASSET
    root = Path(root)
    if bpy.context.mode != "OBJECT":
        raise RuntimeError("Switch to Object mode before refreshing units")
    allowed = {name for entries in READABLE_UNITS.values() for name in entries}
    targets = allowed if names is None else set(names)
    if not targets or not targets <= allowed:
        raise ValueError("Refresh only known readability-pass units")
    source = bpy.data.scenes["SC2_Editable_Sources"]
    export = bpy.data.scenes["SC2_Export"]
    manifest_path = root / "src/sc2_remote_viewer/static/stylized-units.json"
    manifest = json.loads(manifest_path.read_text())
    records = [r for r in manifest["models"] if r["name"] in targets]
    if len(records) != len(targets):
        raise RuntimeError("Readability targets must already exist in the library")
    # Preflight everything before touching target objects. Unmarked/manual source
    # additions and source objects shared outside their collection require review.
    for record in records:
        name = record["name"]
        collection = bpy.data.collections.get("Source_" + name)
        obj = bpy.data.objects.get(record["node"])
        editable = bpy.data.objects.get("Editable_" + name)
        if (
            record["role"] != "unit"
            or collection is None
            or obj is None
            or editable is None
        ):
            raise RuntimeError(f"Incomplete unit source: {name}")
        if any(
            not part.get("sc2_generated") or len(part.users_collection) != 1
            for part in collection.objects
        ):
            raise RuntimeError(
                f"Review manual/shared source objects before refreshing {name}"
            )
    MATERIALS = {
        key: next(m for m in bpy.data.materials if m.name.split(".")[0] == PREFIX + key)
        for key in PALETTE
    }
    unrelated = [
        obj
        for scene in bpy.data.scenes
        if scene.name not in {"SC2_Export", "SC2_Gallery"}
        for obj in scene.objects
        if obj.type == "MESH"
    ]
    for record in records:
        mesh = bpy.data.objects[record["node"]].data
        if any(obj.data == mesh for obj in unrelated):
            raise RuntimeError(
                f"Target mesh shared with an unrelated scene: {record['name']}"
            )
    previous = bpy.context.window.scene
    triangle_delta = 0
    try:
        bpy.context.window.scene = source
        for record in records:
            name = record["name"]
            SOURCE = bpy.data.collections["Source_" + name]
            editable = bpy.data.objects["Editable_" + name]
            for part in list(SOURCE.objects):
                if part is editable:
                    continue
                data = part.data
                bpy.data.objects.remove(part, do_unlink=True)
                if isinstance(data, bpy.types.Mesh) and data.users == 0:
                    bpy.data.meshes.remove(data)
            ASSET, PARTS = name, []
            {"Terran": terran_unit, "Zerg": zerg_unit, "Protoss": protoss_unit}[
                record["race"]
            ](name)
            if not any(
                MATERIALS["team"] in part.data.materials.values() for part in PARTS
            ):
                raise RuntimeError(f"Missing owner-color panels: {name}")
            temporary, triangles = bake("Readability_" + name, PARTS, export, True)
            obj = bpy.data.objects[record["node"]]
            old_mesh, mesh_name = obj.data, obj.data.name
            # Change data, not object identity: every linked gallery copy follows.
            for linked in list(bpy.data.objects):
                if linked.type == "MESH" and linked.data == old_mesh:
                    linked.data = temporary.data
            bpy.data.objects.remove(temporary, do_unlink=True)
            if old_mesh.users == 0:
                bpy.data.meshes.remove(old_mesh)
            obj.data.name = mesh_name
            for part in PARTS:
                part.parent = editable
            triangle_delta += triangles - record["triangles"]
            record["triangles"] = triangles
    finally:
        bpy.context.window.scene = previous
    manifest_path.write_text(json.dumps(manifest, indent=2) + "\n")
    reexport(root)
    return {"updated": [r["name"] for r in records], "triangle_delta": triangle_delta}


def reexport(root):
    """Export manual edits in SC2_Export without regenerating/overwriting meshes."""
    root = Path(root)
    previous = bpy.context.window.scene
    manifest_path = root / "src/sc2_remote_viewer/static/stylized-units.json"
    manifest = json.loads(manifest_path.read_text())
    for record in manifest["models"]:
        obj = bpy.data.objects.get(record["node"])
        if obj is None or obj.type != "MESH":
            raise RuntimeError(f"Missing export mesh: {record['node']}")
        obj.data.calc_loop_triangles()
        record["triangles"] = len(obj.data.loop_triangles)
    try:
        bpy.context.window.scene = bpy.data.scenes["SC2_Export"]
        bpy.ops.export_scene.gltf(
            filepath=str(root / "src/sc2_remote_viewer/static/stylized-units.glb"),
            export_format="GLB",
            use_active_scene=True,
            export_animations=False,
            export_cameras=False,
            export_lights=False,
            export_extras=True,
            export_yup=True,
        )
    finally:
        bpy.context.window.scene = previous
    manifest_path.write_text(json.dumps(manifest, indent=2) + "\n")
    bpy.ops.wm.save_as_mainfile(
        filepath=str(root / "assets/blender/sc2-stylized-library.blend"), compress=True
    )


if __name__ == "__main__":
    print(build(Path(__file__).resolve().parents[2]))
