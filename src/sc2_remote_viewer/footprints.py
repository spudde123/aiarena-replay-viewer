"""Symbolic footprints, not SC2 model geometry or authoritative collision masks.

Use runtime creation-ability footprint radii with explicit known exceptions:
Terran add-on abilities report oversized radii, not their 2x2 unit footprints.
Naming conventions
for neutral rocks were cross-checked against SC2MapAnalysis destructibles.py and
utils.py; no code or dependency from that GPL project is incorporated here.
"""

import math
import re

# Names identify semantic modes without relying on patch-specific numeric IDs.
TOWNHALLS = frozenset(
    {
        "nexus",
        "hatchery",
        "lair",
        "hive",
        "commandcenter",
        "orbitalcommand",
        "planetaryfortress",
    }
)
TUMORS = frozenset({"creeptumor", "creeptumorqueen", "creeptumorburrowed"})
ADDONS = frozenset(
    {
        "techlab",
        "reactor",
        "barrackstechlab",
        "factorytechlab",
        "starporttechlab",
        "barracksreactor",
        "factoryreactor",
        "starportreactor",
    }
)


UNBUILDABLE_GROUND = frozenset(
    {
        "unbuildablerocksdestructible",
        "unbuildablebricksdestructible",
        "unbuildableplatesdestructible",
        "unbuildablebrickssmallunit",
        "unbuildableplatessmallunit",
        "unbuildableplatesunit",
        "unbuildablerockssmallunit",
        "unbuildablebricksunit",
        "unbuildablerocksunit",
    }
)


def presentation_flags(unit, product):
    """State hints for glyphs, not a general SC2 collision/passability solver.

    Mirrors the exclusions checked in SC2MapAnalysis Pather._add_non_pathables_ground:
    inactive lowered depots and ready tumors. Unbuildable map details are excluded
    in its _set_default_grids. Missing active/readiness stays unknown.
    """
    name = product.name.casefold() if product else ""
    if name in UNBUILDABLE_GROUND:
        return 512  # placement blocker, not a raised movement obstacle
    if name == "supplydepotlowered":
        return 32 if unit.HasField("is_active") and not unit.is_active else 64
    if name in TUMORS:
        return 256 | (
            32 if unit.HasField("build_progress") and unit.build_progress == 1 else 0
        )
    if name in {"spinecrawleruprooted", "sporecrawleruprooted"}:
        return 128
    return 0


def footprints(catalog, data=None):
    if catalog is None:
        return ()
    sizes = {}
    units = {u.unit_id: u for u in data.units} if data else {}
    abilities = {a.ability_id: a for a in data.abilities} if data else {}
    for id, unit in units.items():
        a = abilities.get(unit.ability_id)
        if (
            a
            and a.HasField("footprint_radius")
            and math.isfinite(a.footprint_radius)
            and 0 < a.footprint_radius <= 8
        ):
            sizes[id] = a.footprint_radius * 2
    # Morph/mode types may reference their original structure rather than having
    # a build ability. Use explicit runtime aliases, never guessed numeric IDs.
    for _ in range(4):
        for id, unit in units.items():
            if id not in sizes:
                for alias in (unit.unit_alias, *unit.tech_alias):
                    if alias in sizes:
                        sizes[id] = sizes[alias]
                        break
    rows = []
    for id, product in catalog.types.items():
        name = product.name.casefold().replace("rockex1", "rock")
        if product.is_structure and name in ADDONS:
            # These are separate units at their own raw positions, not composite
            # parent+addon models. Base75689's attached-addon ability radii imply
            # 7x7 here; the actual add-on footprint is 2x2 (also when detached).
            rows.append((id, "rectangle", 2, 2, 0, "known_addon_2x2_rule"))
        elif product.is_structure and id in sizes:
            townhall = name in TOWNHALLS and sizes[id] == 5
            rows.append(
                (
                    id,
                    "townhall" if townhall else "rectangle",
                    sizes[id],
                    sizes[id],
                    0,
                    "runtime_placement_ability+townhall_corner_rule"
                    if townhall
                    else "runtime_placement_ability",
                )
            )
        elif "mineralfield" in name:
            rows.append((id, "rectangle", 2, 1, 0, "resource_name_hint"))
        elif "geyser" in name:
            rows.append((id, "rectangle", 3, 3, 0, "resource_name_hint"))
        elif any(word in name for word in ("destructible", "rocks2x2", "debris2x2")):
            if "diagonal" in name and "huge" in name:
                # A rotated symbolic rectangle, not the precise stepped ramp mask.
                angle = math.pi / 4 if name.endswith("blur") else -math.pi / 4
                rows.append(
                    (id, "rectangle", 12, 4, angle, "diagonal_name_approximation")
                )
                continue
            match = re.search(r"(\d+)x(\d+)", name)
            if match:
                w, h = map(int, match.groups())
            elif "horizontalhuge" in name:
                w, h = 12, 4
            elif "verticalhuge" in name:
                w, h = 4, 12
            else:
                continue
            if "horizontal" in name:
                w, h = max(w, h), min(w, h)
            elif "vertical" in name:
                w, h = min(w, h), max(w, h)
            if not (0 < w <= 16 and 0 < h <= 16):
                continue
            # Six-cell rocks commonly have clipped corners; exact cell alignment
            # varies between maps. Do not advertise these glyphs as path blockers.
            shape = "clipped" if (w, h) == (6, 6) else "rectangle"
            rows.append((id, shape, w, h, 0, "destructible_name_approximation"))
    return tuple(rows)
