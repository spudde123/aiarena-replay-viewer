"""Build the original low-poly SC2-inspired pack. Runs in Blender, not plain Python.

    blender --background assets/blender/sc2-stylized-library.blend \\
        --python assets/blender/build_pack.py

No game meshes, textures or downloaded reference images are embedded. Scenes that
this recipe did not generate are preserved. See assets/README.md.
"""

import json
import struct
import sys
from pathlib import Path

import bpy
from mathutils import Vector

sys.path.insert(0, str(Path(__file__).resolve().parent))
import kit  # noqa: E402
import neutral  # noqa: E402
import protoss  # noqa: E402
import terran  # noqa: E402
import zerg  # noqa: E402

RACES = {"Terran": terran, "Zerg": zerg, "Protoss": protoss}
STATIC = "src/sc2_remote_viewer/static"
LIBRARY = "assets/blender/sc2-stylized-library.blend"
# Units are drawn with a body of radius 1, so 2 design units span the reported
# diameter. Guns, wings and claws may reach past it without shrinking the body.
UNIT_FIT = 2
PROBLEMS = []
# Fixed buildings are always seen from the south, so their +X front is turned that
# way. These keep it: turrets and crawlers aim along +X; the rest read better side-on.
SIDE_ON = {
    "PlanetaryFortress",
    "Starport",
    "Armory",
    "MissileTurret",
    "AutoTurret",
    "HydraliskDen",
    "SpineCrawler",
    "SporeCrawler",
    "PhotonCannon",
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


def catalog():
    """Every model as (name, race, role, footprint, authoring function)."""
    for race, module in RACES.items():
        for name, draw in module.UNITS.items():
            yield name, race, "unit", None, draw
        for size, models in module.BUILDINGS.items():
            for name, draw in models.items():
                yield name, race, "building", size, draw
    for name in neutral.NAMES:
        role = "obstacle" if name in neutral.OBSTACLES else "resource"
        yield (
            name,
            "Neutral",
            role,
            neutral.footprint(name),
            lambda name=name: neutral.author(name),
        )


def generated(block):
    block["sc2_generated"] = True
    return block


def footprint_problems(name, size, vertices):
    """Static models must show their blocked cells: fill them and never overhang."""
    width, depth = size if isinstance(size, list) else (size, size)
    label, problems = f"{name} ({width}x{depth})", []
    for axis, span in (("x", width), ("y", depth)):
        half = span / 2
        values = [getattr(v, axis) for v in vertices]
        if min(values) < -half - 1e-6 or max(values) > half + 1e-6:
            problems.append(
                f"{label} overhangs in {axis}: {min(values):.2f}..{max(values):.2f}"
            )
        ground = [getattr(v, axis) for v in vertices if abs(v.z) < 0.02]
        if not ground or min(ground) > 0.06 - half or max(ground) < half - 0.06:
            problems.append(f"{label} leaves footprint cells empty in {axis}")
    if min(v.z for v in vertices) < -0.5:
        problems.append(f"{label} sinks below the ground")
    # Town halls and 6x6 clusters have four whole one-cell corners cut out.
    inner = width / 2 - 1 + 0.01
    if width >= 5 and any(abs(v.x) > inner and abs(v.y) > inner for v in vertices):
        problems.append(f"{label} covers a cut-out corner cell")
    return problems


def bake(name, role, size):
    """Join the authored parts into one ground-origin mesh."""
    vertices, faces, slots, indices = [], [], [], []
    bpy.context.view_layer.update()
    for obj in kit.Model.parts:
        offset = len(vertices)
        vertices += [obj.matrix_world @ v.co for v in obj.data.vertices]
        for polygon in obj.data.polygons:
            faces.append(tuple(offset + i for i in polygon.vertices))
            material = obj.data.materials[polygon.material_index]
            if material not in slots:
                slots.append(material)
            indices.append(slots.index(material))
    if role == "building" and name not in SIDE_ON:
        vertices = [Vector((v.y, -v.x, v.z)) for v in vertices]
    if role != "unit":
        PROBLEMS.extend(footprint_problems(name, size, vertices))
        # Round parts may dip under the base slab; nothing may show below ground.
        vertices = [Vector((v.x, v.y, max(v.z, 0))) for v in vertices]
    floor = min(v.z for v in vertices)
    vertices = [(v.x, v.y, v.z - floor) for v in vertices]
    mesh = bpy.data.meshes.new(f"{kit.PREFIX}{name}_Mesh")
    mesh.from_pydata(vertices, [], faces)
    for material in slots:
        mesh.materials.append(material)
    for polygon, slot in zip(mesh.polygons, indices):
        polygon.material_index = slot
    mesh.update()
    return mesh


def author(name, role, size, draw, collection):
    kit.begin(name, collection)
    draw()
    mesh = bake(name, role, size)
    root = bpy.data.objects.get(f"Editable_{name}")
    if root is None:
        root = generated(bpy.data.objects.new(f"Editable_{name}", None))
        collection.objects.link(root)
    for part in kit.Model.parts:
        part.parent = root
    return mesh, root


def triangle_count(mesh):
    mesh.calc_loop_triangles()
    return len(mesh.loop_triangles)


def write_glb(path, objects):
    """Minimal quantized glTF: shared int16 positions, no normals or UVs.

    The browser derives flat normals and vertex colors, so shipping them would
    only enlarge the download.
    """
    materials, material_index = [], {}
    nodes, meshes, accessors = [], [], []
    positions, triangles = bytearray(), bytearray()
    # A fixed power-of-two grid keeps cell footprints exact (and compresses well).
    scale = 1 / 1024
    for obj in objects:
        mesh = obj.data
        mesh.calc_loop_triangles()
        # Blender Z up -> glTF Y up.
        points = [
            (round(v.co.x / scale), round(v.co.z / scale), round(-v.co.y / scale))
            for v in mesh.vertices
        ]
        accessors.append(
            {
                "bufferView": 0,
                "byteOffset": len(positions),
                "componentType": 5122,
                "count": len(points),
                "type": "VEC3",
                "min": [min(p[i] for p in points) for i in range(3)],
                "max": [max(p[i] for p in points) for i in range(3)],
            }
        )
        shared = len(accessors) - 1
        for p in points:
            positions += struct.pack("<4h", *p, 0)
        by_slot = {}
        for triangle in mesh.loop_triangles:
            by_slot.setdefault(triangle.material_index, []).extend(triangle.vertices)
        primitives = []
        for slot, indices in sorted(by_slot.items()):
            name = mesh.materials[slot].name.split(".")[0]
            if name not in material_index:
                color = list(mesh.materials[slot].diffuse_color)[:3]
                material = {
                    "name": name,
                    "pbrMetallicRoughness": {
                        "baseColorFactor": [*(round(c, 4) for c in color), 1],
                        "metallicFactor": 0,
                    },
                }
                if name.removeprefix(kit.PREFIX) in kit.GLOWING:
                    material["emissiveFactor"] = [round(c, 4) for c in color]
                material_index[name] = len(materials)
                materials.append(material)
            accessors.append(
                {
                    "bufferView": 1,
                    "byteOffset": len(triangles),
                    "componentType": 5123,
                    "count": len(indices),
                    "type": "SCALAR",
                }
            )
            triangles += struct.pack(f"<{len(indices)}H", *indices)
            primitives.append(
                {
                    "attributes": {"POSITION": shared},
                    "indices": len(accessors) - 1,
                    "material": material_index[name],
                }
            )
        meshes.append({"primitives": primitives})
        nodes.append({"name": obj.name, "mesh": len(meshes) - 1, "scale": [scale] * 3})
    triangles += b"\0" * (-len(triangles) % 4)
    document = {
        "asset": {"version": "2.0", "generator": "sc2-remote-viewer build_pack"},
        "extensionsUsed": ["KHR_mesh_quantization"],
        "extensionsRequired": ["KHR_mesh_quantization"],
        "scene": 0,
        "scenes": [{"nodes": list(range(len(nodes)))}],
        "nodes": nodes,
        "meshes": meshes,
        "materials": materials,
        "accessors": accessors,
        "bufferViews": [
            {
                "buffer": 0,
                "byteLength": len(positions),
                "byteStride": 8,
                "target": 34962,
            },
            {
                "buffer": 0,
                "byteOffset": len(positions),
                "byteLength": len(triangles),
                "target": 34963,
            },
        ],
        "buffers": [{"byteLength": len(positions) + len(triangles)}],
    }
    text = json.dumps(document, separators=(",", ":")).encode()
    text += b" " * (-len(text) % 4)
    data = bytes(positions + triangles)
    total = 12 + 8 + len(text) + 8 + len(data)
    path.write_bytes(
        struct.pack("<4sII", b"glTF", 2, total)
        + struct.pack("<I4s", len(text), b"JSON")
        + text
        + struct.pack("<I4s", len(data), b"BIN\0")
        + data
    )


def write_manifest(path, records):
    """One model per line keeps diffs readable without padding the download."""
    models = ",\n".join("    " + json.dumps(r) for r in records)
    head = {
        "version": 1,
        "authoring": "Original procedural low-poly miniatures authored in Blender; no game assets",
        "front_axis": "+X",
    }
    lines = [f"  {json.dumps(k)}: {json.dumps(v)}" for k, v in head.items()]
    lines.append(f'  "models": [\n{models}\n  ]')
    lines.append(f'  "aliases": {json.dumps(ALIASES)}')
    path.write_text("{\n" + ",\n".join(lines) + "\n}\n")


def clear_generated():
    """Remove only what an earlier build created, plus data nothing else uses."""
    data = set()
    for obj in list(bpy.data.objects):
        if obj.get("sc2_generated"):
            if obj.data:
                data.add(obj.data)
            bpy.data.objects.remove(obj, do_unlink=True)
    for scene in [s for s in bpy.data.scenes if s.get("sc2_generated")]:
        bpy.data.scenes.remove(scene)
    for collection in [c for c in bpy.data.collections if c.get("sc2_generated")]:
        bpy.data.collections.remove(collection)
    bpy.data.batch_remove([block for block in data if block.users == 0])
    for group in (bpy.data.materials, bpy.data.worlds, bpy.data.meshes):
        for block in list(group):
            if block.name.startswith(kit.PREFIX) and block.users == 0:
                group.remove(block)


def build(root, replace_generated=False):
    root = Path(root)
    if bpy.context.mode != "OBJECT":
        raise RuntimeError("Switch to Object mode before generating assets")
    if any(s.get("sc2_generated") for s in bpy.data.scenes) and not replace_generated:
        raise RuntimeError(
            "Generated scenes already exist; use replace_generated=True to rebuild"
        )
    original = next((s for s in bpy.data.scenes if not s.get("sc2_generated")), None)
    if original is None:
        original = bpy.data.scenes.new("Scene")
    bpy.context.window.scene = original
    clear_generated()
    source = generated(bpy.data.scenes.new("SC2_Editable_Sources"))
    export = generated(bpy.data.scenes.new("SC2_Export"))
    gallery = generated(bpy.data.scenes.new("SC2_Gallery"))
    bpy.context.window.scene = source
    kit.make_materials()
    PROBLEMS.clear()
    records = []
    for i, (name, race, role, size, draw) in enumerate(catalog()):
        collection = generated(bpy.data.collections.new(f"Source_{name}"))
        source.collection.children.link(collection)
        mesh, slot = author(name, role, size, draw, collection)
        slot.location = ((i % 10) * 8, (i // 10) * 8, 0)
        obj = generated(bpy.data.objects.new(f"Asset_{name}", mesh))
        export.collection.objects.link(obj)
        record = {
            "name": name,
            "node": obj.name,
            "race": race,
            "role": role,
            "footprint": size,
            "triangles": triangle_count(mesh),
        }
        if role == "unit":
            record["fit"] = UNIT_FIT
        records.append(record)
    if PROBLEMS:
        raise RuntimeError("\n".join(PROBLEMS))
    write_manifest(root / STATIC / "stylized-units.json", records)
    build_gallery(gallery, records)
    result = reexport(root)
    result["preserved_scene"] = original.name
    return result


def refresh(root, names):
    """Regenerate selected models in place; every other mesh is left untouched."""
    entries = {entry[0]: entry for entry in catalog()}
    if not names or not set(names) <= set(entries):
        raise ValueError("Unknown model name")
    kit.MATERIALS.update(
        {key: bpy.data.materials[kit.PREFIX + key] for key in kit.PALETTE}
    )
    previous = bpy.context.window.scene
    bpy.context.window.scene = bpy.data.scenes["SC2_Editable_Sources"]
    try:
        for name in names:
            _, _, role, size, draw = entries[name]
            collection = bpy.data.collections[f"Source_{name}"]
            slot = bpy.data.objects[f"Editable_{name}"]
            place, slot.location = slot.location.copy(), (0, 0, 0)
            for obj in list(collection.objects):
                if obj is not slot:
                    bpy.data.objects.remove(obj, do_unlink=True)
            PROBLEMS.clear()
            mesh, _ = author(name, role, size, draw, collection)
            if PROBLEMS:
                raise RuntimeError("\n".join(PROBLEMS))
            slot.location = place
            old = bpy.data.objects[f"Asset_{name}"].data
            label = old.name
            old.user_remap(mesh)  # the export object and its gallery copy
            bpy.data.meshes.remove(old)
            mesh.name = label
    finally:
        bpy.context.window.scene = previous
    return reexport(root)


def reexport(root):
    """Write the GLB, manifest and library from SC2_Export, manual edits included."""
    root = Path(root)
    manifest = root / STATIC / "stylized-units.json"
    pack = root / STATIC / "stylized-units.glb"
    records = json.loads(manifest.read_text())["models"]
    objects = [bpy.data.objects[r["node"]] for r in records]
    for record, obj in zip(records, objects):
        record["triangles"] = triangle_count(obj.data)
    write_glb(pack, objects)
    write_manifest(manifest, records)
    bpy.ops.wm.save_as_mainfile(filepath=str(root / LIBRARY), compress=True)
    return {
        "models": len(records),
        "triangles": sum(r["triangles"] for r in records),
        "largest": max((r["triangles"], r["name"]) for r in records),
        "glb_bytes": pack.stat().st_size,
    }


def build_gallery(gallery, records):
    """Linked copies by race, with labels, studio lights and a camera."""
    link = gallery.collection.objects.link
    for column, race in enumerate([*RACES, "Neutral"]):
        for i, record in enumerate(r for r in records if r["race"] == race):
            x, y = (i % 6) * 7 + column * 52, (i // 6) * 7
            preview = generated(
                bpy.data.objects.new(
                    f"Preview_{record['name']}", bpy.data.objects[record["node"]].data
                )
            )
            link(preview)
            preview.location = (x, y, 0)
            font = bpy.data.curves.new(f"Label_{record['name']}", "FONT")
            font.body, font.size, font.align_x = record["name"], 0.42, "CENTER"
            font.materials.append(kit.MATERIALS["white"])
            label = generated(bpy.data.objects.new(font.name, font))
            link(label)
            label.location = (x, y - 3.3, 0.04)
    world = bpy.data.worlds.new("SC2ART_Studio")
    world.use_nodes = True
    background = world.node_tree.nodes["Background"].inputs
    background[0].default_value = (0.09, 0.12, 0.17, 1)
    background[1].default_value = 0.5
    gallery.world = world
    for column in range(4):
        data = bpy.data.lights.new(f"SC2ART_Area_{column}", "AREA")
        data.energy, data.shape, data.size = 14000, "DISK", 50
        light = generated(bpy.data.objects.new(data.name, data))
        link(light)
        light.location = (column * 52 + 17, 15, 35)
    camera_data = bpy.data.cameras.new("SC2ART_CatalogCamera")
    camera_data.type, camera_data.ortho_scale = "ORTHO", 56
    camera = generated(bpy.data.objects.new(camera_data.name, camera_data))
    link(camera)
    camera.location = (17, -28, 55)
    aim = Vector((17, 20, 0)) - camera.location
    camera.rotation_euler = aim.to_track_quat("-Z", "Y").to_euler()
    gallery.camera = camera
    gallery.render.resolution_x = gallery.render.resolution_y = 1800
    # A studio floor belongs only to the gallery, never to any exported model.
    kit.begin("Studio", gallery.collection)
    kit.box((95, 20, -0.16), (220, 66, 0.2), "dark")


if __name__ == "__main__":
    print(
        json.dumps(build(Path(__file__).resolve().parents[2], replace_generated=True))
    )
