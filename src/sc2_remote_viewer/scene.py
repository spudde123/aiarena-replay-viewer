"""Immutable raw tactical scenes. Coordinates: SC2 x/east, y/north, z/up."""

import base64
import math
from dataclasses import dataclass, field
from types import EllipsisType

import numpy as np
from s2clientprotocol import raw_pb2

from .footprints import footprints, presentation_flags
from .units import cloak

MAX_CELLS = 1024 * 1024
MAX_UNITS = 8192


@dataclass(frozen=True)
class Grid:
    width: int
    height: int
    data: bytes
    _b64: str | None = field(default=None, init=False, repr=False, compare=False)
    _b64_bits: str | None = field(default=None, init=False, repr=False, compare=False)

    def public(self):
        encoded = self._b64
        if encoded is None:
            encoded = base64.b64encode(self.data).decode("ascii")
            object.__setattr__(self, "_b64", encoded)
        return {
            "width": self.width,
            "height": self.height,
            "data": encoded,
            "encoding": "u8-base64",
            "origin": "bottom_left",
        }

    def public_bits(self):
        encoded = self._b64_bits
        if encoded is None:
            bits = (np.frombuffer(self.data, dtype=np.uint8) != 0).astype(np.uint8)
            packed = np.packbits(bits, bitorder="big").tobytes()
            encoded = base64.b64encode(packed).decode("ascii")
            object.__setattr__(self, "_b64_bits", encoded)
        return {
            "width": self.width,
            "height": self.height,
            "data": encoded,
            "encoding": "u1-base64",
            "origin": "bottom_left",
        }


def grid(image):
    """Normalize byte/MSB-first bit maps to one unsigned byte per cell."""
    width, height = image.size.x, image.size.y
    cells = width * height
    if not (0 < width <= 1024 and 0 < height <= 1024 and cells <= MAX_CELLS):
        raise ValueError("Invalid tactical grid dimensions")
    bits = image.bits_per_pixel
    if bits not in (1, 8) or len(image.data) != (cells * bits + 7) // 8:
        raise ValueError("Invalid tactical grid encoding or byte count")
    data = bytes(image.data)
    if bits == 1:
        data = np.unpackbits(np.frombuffer(data, dtype=np.uint8))[:cells].tobytes()
    return Grid(width, height, data)


@dataclass(frozen=True)
class Terrain:
    heights: Grid
    pathing: Grid
    placement: Grid
    types: tuple  # (id, name, structure); never protobuf-backed
    playable: tuple
    perspective: int
    footprints: tuple = ()
    ranged_types: tuple = ()  # Runtime weapon range > 1; absent data means no inference.
    creep_source: str = "raw"

    def public(self):
        return {
            "heights": self.heights.public(),
            "pathing": self.pathing.public(),
            "placement": self.placement.public(),
            "types": self.types,
            "footprints": self.footprints,
            "ranged_types": self.ranged_types,
            "playable": self.playable,
            "perspective": self.perspective,
            "creep_source": self.creep_source,
            "height_scale": 32 / 255,
            "height_offset": -16,
            "coordinates": "x_east_y_north_z_up",
        }


def capture_terrain(info, catalog, perspective=0, data=None, creep_source="raw"):
    raw = info.start_raw
    heights, pathing, placement = (
        grid(getattr(raw, name))
        for name in ("terrain_height", "pathing_grid", "placement_grid")
    )
    if any(
        (g.width, g.height) != (heights.width, heights.height)
        for g in (pathing, placement)
    ):
        raise ValueError("Tactical terrain grids have different dimensions")
    r = raw.playable_area
    playable = (r.p0.x, r.p0.y, r.p1.x, r.p1.y)
    if not (
        0 <= r.p0.x < r.p1.x <= heights.width and 0 <= r.p0.y < r.p1.y <= heights.height
    ):
        playable = (0, 0, heights.width, heights.height)
    types = (
        tuple((p.id, p.name, p.is_structure) for p in catalog.types.values())
        if catalog
        else ()
    )
    return Terrain(
        heights,
        pathing,
        placement,
        types,
        playable,
        perspective,
        footprints(catalog, data),
        tuple(
            sorted(
                {
                    u.unit_id
                    for u in data.units
                    if any(
                        w.HasField("range") and math.isfinite(w.range) and w.range > 1
                        for w in u.weapons
                    )
                }
            )
        )
        if data is not None
        else (),
        creep_source,
    )


def feature_minimap_creep(image, width: int, height: int) -> Grid | None:
    """Sample an uncropped square feature minimap at raw-world cell centers.

    Feature rows run north-to-south, with the map top-left aligned in a square
    spanning its longest side. Do not stretch rectangular maps into that square.
    Missing/malformed optional surface data is unavailable, never invented empty.
    """
    if image is None or not image.HasField("data"):
        return None
    if not (0 < width <= 1024 and 0 < height <= 1024):
        return None
    try:
        source = grid(image)
    except ValueError:
        return None
    if source.width != source.height:
        return None
    values = np.frombuffer(source.data, dtype=np.uint8).reshape(
        source.height, source.width
    )
    if np.any(values > 1):
        return None
    extent = max(width, height)
    columns = ((2 * np.arange(width) + 1) * source.width) // (2 * extent)
    rows = ((2 * (height - np.arange(height)) - 1) * source.height) // (2 * extent)
    return Grid(width, height, values[rows[:, None], columns[None, :]].tobytes())


def capture_observation_scene(observation, catalog, terrain: Terrain) -> "Scene":
    """Optional creep cannot prevent otherwise valid raw unit capture."""
    if terrain.creep_source != "feature_minimap":
        return capture_scene(observation.raw_data, catalog)
    creep = feature_minimap_creep(
        observation.feature_layer_data.minimap_renders.creep,
        terrain.heights.width,
        terrain.heights.height,
    )
    return capture_scene(observation.raw_data, catalog, creep_override=creep)


@dataclass(frozen=True)
class Scene:
    # Compact rows: tag, type, owner, x, y, z, radius, facing, health fraction,
    # build fraction, flags (1 flying, 2 burrowed, 4 structure, 8 mineral, 16 gas,
    # 32 pass-through structure state, 64 lowered transitional/unknown, 128 uprooted,
    # 256 tumor identity, 512 unbuildable/pathable ground detail,
    # 1024 reported cloaked, 2048 cloaked and detected;
    # these presentation hints are not collision masks), weapon cooldown or null
    # (reported remaining game loops, not inferred attack events).
    units: tuple
    visibility: Grid | None
    creep: Grid | None
    omitted: int = 0

    def public(self, previous_maps=None):
        maps = (self.visibility, self.creep)
        return {
            "units": self.units,
            "omitted_units": self.omitted,
            "visibility_available": self.visibility is not None,
            "creep_available": self.creep is not None,
            "visibility": self.visibility.public()
            if self.visibility
            and (previous_maps is None or maps[0] != previous_maps[0])
            else None,
            "creep": self.creep.public()
            if self.creep and (previous_maps is None or maps[1] != previous_maps[1])
            else None,
        }


def finite(value):
    return isinstance(value, (float, int)) and math.isfinite(value)


def capture_scene(
    raw,
    catalog,
    max_units=MAX_UNITS,
    *,
    creep_override: Grid | None | EllipsisType = ...,
) -> Scene:
    visible = {
        u.tag: u
        for u in raw.units
        if u.tag and u.display_type == raw_pb2.Visible and not u.is_blip
    }
    loaded = {p.tag for u in visible.values() for p in u.passengers}
    rows, omitted = [], 0
    for tag, u in sorted(visible.items()):
        if (
            tag in loaded
            or not u.HasField("pos")
            or not all(u.pos.HasField(axis) for axis in ("x", "y", "z"))
            or not all(finite(v) for v in (u.pos.x, u.pos.y, u.pos.z))
        ):
            continue
        if len(rows) >= max_units:
            omitted += 1
            continue
        product = catalog.unit(u.unit_type) if catalog else None
        name = product.name.casefold() if product else ""
        cloaked, detected = cloak(u)
        flags = (
            int(u.is_flying)
            | (int(u.is_burrowed) << 1)
            | (4 if product and product.is_structure else 0)
            | (8 if "mineralfield" in name or u.mineral_contents > 0 else 0)
            | (16 if "geyser" in name or u.vespene_contents > 0 else 0)
            | presentation_flags(u, product)
            | (1024 if cloaked else 0)
            | (2048 if detected else 0)
        )
        hp = None
        if (
            u.HasField("health")
            and u.HasField("health_max")
            and finite(u.health)
            and finite(u.health_max)
            and u.health_max > 0
            and u.health >= 0
        ):
            hp = round(min(1, u.health / u.health_max), 3)
        build = (
            round(u.build_progress, 3)
            if u.HasField("build_progress")
            and finite(u.build_progress)
            and 0 <= u.build_progress <= 1
            else None
        )
        radius = (
            min(8, max(0.15, u.radius)) if finite(u.radius) and u.radius > 0 else 0.5
        )
        facing = (
            round(u.facing, 4) if u.HasField("facing") and finite(u.facing) else None
        )
        rows.append(
            (
                str(tag),
                u.unit_type,
                u.owner,
                round(u.pos.x, 3),
                round(u.pos.y, 3),
                round(u.pos.z, 3),
                round(radius, 3),
                facing,
                hp,
                build,
                flags,
                round(u.weapon_cooldown, 3)
                if u.HasField("weapon_cooldown")
                and finite(u.weapon_cooldown)
                and u.weapon_cooldown >= 0
                else None,
            )
        )
    visibility = (
        grid(raw.map_state.visibility) if raw.map_state.HasField("visibility") else None
    )
    creep = (
        (grid(raw.map_state.creep) if raw.map_state.HasField("creep") else None)
        if creep_override is ...
        else creep_override
    )
    return Scene(tuple(rows), visibility, creep, omitted)
