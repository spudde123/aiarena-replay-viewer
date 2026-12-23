"""Palette and closed low-poly primitives for the stylized pack (runs in Blender).

Every primitive is written straight to mesh data, without bpy.ops, so a full
rebuild takes seconds and gives the same vertices every time. Blender axes:
+X is the model's front, +Y its left side, +Z up.
"""

import math
import random

import bpy
from mathutils import Euler, Vector

PREFIX = "SC2ART_"
# Linear RGB. Names starting with "team" are tinted per player in the browser.
PALETTE = {
    "team": (0.12, 0.44, 0.8),
    # Terran
    "iron": (0.13, 0.17, 0.21),
    "armor": (0.36, 0.43, 0.48),
    "steel": (0.58, 0.64, 0.68),
    "dark": (0.035, 0.045, 0.06),
    "white": (0.78, 0.84, 0.87),
    "hazard": (0.80, 0.42, 0.04),
    "glass": (0.04, 0.55, 0.78),
    # Protoss
    "gold": (0.60, 0.35, 0.09),
    "goldlight": (0.90, 0.64, 0.24),
    "bronze": (0.26, 0.13, 0.05),
    "navy": (0.035, 0.055, 0.13),
    "deck": (0.075, 0.062, 0.085),
    "purple": (0.17, 0.07, 0.27),
    "light": (0.18, 0.85, 1),
    # Zerg
    "mound": (0.17, 0.065, 0.10),
    "chitin": (0.12, 0.05, 0.10),
    "shell": (0.25, 0.11, 0.25),
    "flesh": (0.38, 0.13, 0.10),
    "skin": (0.52, 0.27, 0.20),
    "bone": (0.80, 0.65, 0.38),
    # Shared glows
    "green": (0.36, 0.85, 0.06),
    "orange": (1, 0.30, 0.03),
    "plasma": (0.50, 0.14, 1.0),
    # Neutral
    "mineral_bed": (0.012, 0.045, 0.11),
    "mineral": (0.025, 0.3, 0.8),
    "mineral_light": (0.12, 0.72, 1.0),
    "mineral_deep": (0.012, 0.11, 0.38),
    "rich_light": (1.0, 0.78, 0.12),
    "rock_dark": (0.075, 0.062, 0.05),
    "rock": (0.20, 0.17, 0.14),
    "rock_light": (0.36, 0.32, 0.26),
    "rubble": (0.24, 0.27, 0.30),
    "rubble_light": (0.44, 0.47, 0.49),
    "ice_dark": (0.05, 0.14, 0.21),
    "ice": (0.20, 0.45, 0.60),
    "ice_light": (0.50, 0.80, 0.90),
    "geyser_stone": (0.22, 0.24, 0.18),
    "geyser_ridge": (0.40, 0.43, 0.29),
    "geyser_shadow": (0.055, 0.075, 0.045),
    "vespene": (0.24, 0.85, 0.055),
    "vespene_light": (0.60, 1.0, 0.18),
    "rich_vespene": (0.40, 0.055, 0.95),
    "rich_vespene_light": (0.80, 0.24, 1.0),
}
# Exported as emissive, which the browser shader turns into self-lit surfaces.
GLOWING = {
    "glass",
    "light",
    "green",
    "orange",
    "plasma",
    "mineral_light",
    "rich_light",
    "vespene",
    "vespene_light",
    "rich_vespene",
    "rich_vespene_light",
}
MATERIALS = {}
SIDES = (-1, 1)


class Model:
    """The model currently being authored; set through begin()."""

    name = ""
    parts = []
    collection = None


def begin(name, collection):
    Model.name, Model.parts, Model.collection = name, [], collection


def make_materials():
    for name, color in PALETTE.items():
        material = bpy.data.materials.new(PREFIX + name)
        material["sc2_generated"] = True
        material.diffuse_color = (*color, 1)
        material.use_nodes = True
        shader = material.node_tree.nodes.get("Principled BSDF")
        shader.inputs["Base Color"].default_value = (*color, 1)
        shader.inputs["Roughness"].default_value = 0.65
        if name in GLOWING:
            shader.inputs["Emission Color"].default_value = (*color, 1)
            shader.inputs["Emission Strength"].default_value = 0.6
        MATERIALS[name] = material


def part(vertices, faces, mat, at=(0, 0, 0), rot=(0, 0, 0), slots=None):
    """Add one closed solid, turning its faces outward when they point inward."""
    vertices = [Vector(v) for v in vertices]
    volume = 0
    for face in faces:
        a = vertices[face[0]]
        for b, c in zip(face[1:], face[2:]):
            volume += a.dot(vertices[b].cross(vertices[c]))
    if volume < 0:
        faces = [tuple(reversed(face)) for face in faces]
    mesh = bpy.data.meshes.new(f"Part_{Model.name}")
    mesh.from_pydata(vertices, [], faces)
    obj = bpy.data.objects.new(f"Part_{Model.name}_{len(Model.parts):02d}", mesh)
    obj["sc2_generated"] = True
    obj.location, obj.rotation_euler = at, Euler(rot)
    for name in [mat] if isinstance(mat, str) else mat:
        mesh.materials.append(MATERIALS[name])
    if slots:
        for polygon, slot in zip(mesh.polygons, slots):
            polygon.material_index = slot
    Model.collection.objects.link(obj)
    Model.parts.append(obj)
    return obj


def stack(rings, mat, at=(0, 0, 0), rot=(0, 0, 0)):
    """Loft equal-length vertex rings; a one-vertex ring closes to a point."""
    vertices, faces, starts = [], [], []
    n = max(len(r) for r in rings)
    for ring_ in rings:
        starts.append(len(vertices))
        vertices += ring_
    for k in range(len(rings) - 1):
        a, b = starts[k], starts[k + 1]
        for i in range(n):
            j = (i + 1) % n
            if len(rings[k]) == 1:
                faces.append((a, b + j, b + i))
            elif len(rings[k + 1]) == 1:
                faces.append((a + i, a + j, b))
            else:
                faces.append((a + i, a + j, b + j, b + i))
    if len(rings[0]) > 1:
        faces.append(tuple(reversed(range(n))))
    if len(rings[-1]) > 1:
        faces.append(tuple(starts[-1] + i for i in range(n)))
    return part(vertices, faces, mat, at, rot)


def circle(radius, z, n, phase=0.0):
    if radius <= 1e-6:
        return [(0, 0, z)]
    return [
        (
            radius * math.cos(math.tau * i / n + phase),
            radius * math.sin(math.tau * i / n + phase),
            z,
        )
        for i in range(n)
    ]


def lathe(p, profile, mat, n=8, rot=(0, 0, 0), phase=None, stretch=1):
    """Revolve (radius, z) pairs; flats face the axes by default."""
    phase = math.pi / n if phase is None else phase
    rings = [
        [(x, y * stretch, z) for x, y, z in circle(r, z, n, phase)] for r, z in profile
    ]
    return stack(rings, mat, p, rot)


def cone(p, r, height, mat="bone", top=0, n=8, rot=(0, 0, 0)):
    return lathe(p, [(r, -height / 2), (top, height / 2)], mat, n, rot)


def ball(p, size, mat="shell", n=8, rings=4, rot=(0, 0, 0)):
    profile = [
        (math.sin(math.pi * i / rings), -math.cos(math.pi * i / rings))
        for i in range(rings + 1)
    ]
    loops = [
        [
            (x * size[0], y * size[1], z * size[2])
            for x, y, z in circle(r, z, n, math.pi / n)
        ]
        for r, z in profile
    ]
    return stack(loops, mat, p, rot)


def dome(p, size, mat="shell", n=8, rings=3, rot=(0, 0, 0)):
    """Upper half of a ball, sitting on p."""
    loops = []
    for i in range(rings + 1):
        a = math.pi / 2 * i / rings
        loops.append(
            [
                (x * size[0], y * size[1], z * size[2])
                for x, y, z in circle(math.cos(a), math.sin(a), n, math.pi / n)
            ]
        )
    return stack(loops, mat, p, rot)


def vault(p, length, radius, mat, n=8, height=1.0):
    """Half-pipe running along X with its flat side on p."""
    rings = []
    for x in (-length / 2, length / 2):
        rings.append(
            [
                (
                    x,
                    radius * math.cos(math.pi * i / n),
                    radius * height * math.sin(math.pi * i / n),
                )
                for i in range(n + 1)
            ]
        )
    return stack(rings, mat, p)


def box(p, size, mat="armor", rot=(0, 0, 0), top=(1, 1), shift=0):
    """Box centred on p; `top` narrows the upper face and `shift` slides it in X."""
    x, y, z = (v / 2 for v in size)
    rings = []
    for level, (sx, sy), dx in ((-z, (1, 1), 0), (z, top, shift)):
        rings.append(
            [
                (dx + a * x * sx, b * y * sy, level)
                for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))
            ]
        )
    return stack(rings, mat, p, rot)


def beam(a, b, r=0.08, mat="bone", tip=None, n=5):
    a, b = Vector(a), Vector(b)
    height = (b - a).length
    rot = (b - a).to_track_quat("Z", "Y").to_euler()
    return lathe(
        (a + b) / 2,
        [(r, -height / 2), (r if tip is None else tip, height / 2)],
        mat,
        n,
        rot,
    )


def tube(points, radii, mat="bone", n=5, flat=1.0):
    """One bent, tapering limb. `flat` squashes it vertically."""
    points = [Vector(p) for p in points]
    if not hasattr(radii, "__len__"):
        radii = [radii] * len(points)
    rings = []
    for i, (p, r) in enumerate(zip(points, radii)):
        ahead = points[min(i + 1, len(points) - 1)] - points[max(i - 1, 0)]
        ahead.normalize()
        side = ahead.cross(Vector((0, 0, 1)))
        if side.length < 0.05:
            side = Vector((0, 1, 0))
        side.normalize()
        up = side.cross(ahead)
        if r <= 1e-6:
            rings.append([p])
            continue
        rings.append(
            [
                p
                + side * (r * math.cos(math.tau * k / n))
                + up * (r * flat * math.sin(math.tau * k / n))
                for k in range(n)
            ]
        )
    return stack(rings, mat)


def ring(
    p, radius, thick=0.08, mat="gold", rot=(0, 0, 0), arc=None, n=12, m=4, tall=1.0
):
    """Torus, or with arc=(start, end) in radians a capped, tapering crescent."""
    if arc is None:
        vertices, faces = [], []
        for i in range(n):
            a = math.tau * i / n
            for k in range(m):
                b = math.tau * k / m
                r = radius + thick * math.cos(b)
                vertices.append(
                    (r * math.cos(a), r * math.sin(a), thick * tall * math.sin(b))
                )
        for i in range(n):
            for k in range(m):
                i2, k2 = (i + 1) % n, (k + 1) % m
                faces.append((i * m + k, i2 * m + k, i2 * m + k2, i * m + k2))
        return part(vertices, faces, mat, p, rot)
    rings = []
    for i in range(n + 1):
        a = arc[0] + (arc[1] - arc[0]) * i / n
        t = thick * (0.25 + 0.75 * math.sin(math.pi * i / n))
        rings.append(
            [
                (
                    (radius + t * math.cos(math.tau * k / m)) * math.cos(a),
                    (radius + t * math.cos(math.tau * k / m)) * math.sin(a),
                    t * tall * math.sin(math.tau * k / m),
                )
                for k in range(m)
            ]
        )
    return stack(rings, mat, p, rot)


def plate(outline, z, thick, mat, inset=0.0, at=(0, 0, 0), rot=(0, 0, 0), lift=0):
    """Extruded polygon in XY from z to z+thick; inset bevels its upper edge."""
    cx = sum(x for x, _ in outline) / len(outline)
    cy = sum(y for _, y in outline) / len(outline)
    k = 1 - inset
    lower = [(x, y, z) for x, y in outline]
    upper = [
        (cx + (x - cx) * k, cy + (y - cy) * k, z + thick + lift * abs(y))
        for x, y in outline
    ]
    return stack([lower, upper], mat, at, rot)


def hull(half, z, thick, mat, inset=0.0, **options):
    """plate() mirrored over the X axis; list points with y >= 0, front to rear."""
    other = [(x, -y) for x, y in reversed(half) if y > 1e-6]
    return plate([*half, *other], z, thick, mat, inset, **options)


def wing(points, thick, mat):
    """Flat 3D polygon thickened along its normal."""
    points = [Vector(p) for p in points]
    normal = (points[1] - points[0]).cross(points[2] - points[0]).normalized()
    offset = normal * (thick / 2)
    return stack([[p - offset for p in points], [p + offset for p in points]], mat)


def wings(points, thick, mat):
    for side in SIDES:
        wing([(x, y * side, z) for x, y, z in points], thick, mat)


def gem(p, size, mat="light", n=4, rot=(0, 0, 0), belt=0.0):
    """Faceted crystal with its widest point `belt` above the centre."""
    loop = [
        (x * size[0], y * size[1], belt * size[2]) for x, y, _ in circle(1, 0, n, 0)
    ]
    return stack([[(0, 0, -size[2])], loop, [(0, 0, size[2])]], mat, p, rot)


def rock(p, size, mat, seed, n=7):
    """Irregular boulder with a flat-ish crown, deterministic from its seed."""
    rng = random.Random(seed)
    phase = rng.random() * math.tau
    rings = []
    for radius, z in ((0.92, -1), (1.0, -0.25), (0.78, 0.55), (0.38, 1.0)):
        rings.append(
            [
                (
                    x * size[0] * rng.uniform(0.82, 1.0),
                    y * size[1] * rng.uniform(0.82, 1.0),
                    size[2] * (z + (rng.uniform(-0.14, 0.14) if z > -1 else 0)),
                )
                for x, y, _ in circle(radius, 0, n, phase)
            ]
        )
    return stack(rings, mat, p)


def around(count, radius, phase=0.0):
    """(angle, x, y) positions evenly spaced on a circle."""
    for i in range(count):
        a = phase + math.tau * i / count
        yield a, radius * math.cos(a), radius * math.sin(a)
