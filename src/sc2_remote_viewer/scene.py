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


def capture_observation_scene(
    observation,
    catalog,
    terrain: Terrain,
    *,
    visible_map=None,
    ordered_visible=None,
    force_field_owners=None,
) -> "Scene":
    """Optional creep cannot prevent otherwise valid raw unit capture."""
    if terrain.creep_source != "feature_minimap":
        return capture_scene(
            observation.raw_data,
            catalog,
            visible_map=visible_map,
            ordered_visible=ordered_visible,
            force_field_owners=force_field_owners,
        )
    creep = feature_minimap_creep(
        observation.feature_layer_data.minimap_renders.creep,
        terrain.heights.width,
        terrain.heights.height,
    )
    return capture_scene(
        observation.raw_data,
        catalog,
        creep_override=creep,
        visible_map=visible_map,
        ordered_visible=ordered_visible,
        force_field_owners=force_field_owners,
    )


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
    creep: Grid | None
    omitted: int = 0
    # (effect ID, owner, x, y, radius); zero means SC2 supplied no positive radius.
    effects: tuple[tuple[int, int, float, float, float], ...] = ()


FORCE_FIELD = 135  # Raw unit type, not a protocol EffectId.
SCANNER_SWEEP = 6
LIBERATOR_TARGETING = 8
LIBERATOR_ACTIVE = 9
SPELLS = {SCANNER_SWEEP, LIBERATOR_TARGETING, LIBERATOR_ACTIVE}

# Fallback SC2 stable IDs when runtime catalog metadata is absent.
ORBITAL_COMMAND_TYPE = 132
LIBERATOR_TYPE = 689
LIBERATOR_AG_TYPE = 734
LIBERATOR_MORPH_TO_AG_ABILITY = 2554
LIBERATOR_AG_TARGET_ABILITY = 2558

# Measured on Base75689 (step=1): scan at loop L appears on L+1..L+197.
SCAN_DURATION_LOOPS = 197
OC_ENERGY_PER_LOOP = 0.7875 / 22.4
MAX_LIBERATOR_TARGET_DISTANCE = 16.0


def spell_rows(raw):
    for effect in raw.effects:
        if effect.effect_id not in SPELLS:
            continue
        radius = effect.radius if finite(effect.radius) and effect.radius > 0 else 0
        for p in effect.pos:
            if p.HasField("x") and p.HasField("y") and finite(p.x) and finite(p.y):
                yield (
                    effect.effect_id,
                    effect.owner,
                    round(p.x, 3),
                    round(p.y, 3),
                    round(radius, 3),
                )


def finite(value):
    return isinstance(value, (float, int)) and math.isfinite(value)


def capture_scene(
    raw,
    catalog,
    max_units=MAX_UNITS,
    *,
    creep_override: Grid | None | EllipsisType = ...,
    visible_map=None,
    ordered_visible=None,
    force_field_owners=None,
) -> Scene:
    visible = (
        visible_map
        if visible_map is not None
        else {
            u.tag: u
            for u in raw.units
            if u.tag and u.display_type == raw_pb2.Visible and not u.is_blip
        }
    )
    loaded = {p.tag for u in visible.values() for p in u.passengers}
    if ordered_visible is None:
        ordered_visible = sorted(visible.items())
    effects = list(spell_rows(raw))
    rows, omitted = [], 0
    for tag, u in ordered_visible:
        if (
            tag in loaded
            or not u.HasField("pos")
            or not all(u.pos.HasField(axis) for axis in ("x", "y", "z"))
            or not all(finite(v) for v in (u.pos.x, u.pos.y, u.pos.z))
        ):
            continue
        if u.unit_type == FORCE_FIELD:
            radius = u.radius if finite(u.radius) and u.radius > 0 else 0
            owner = u.owner
            if force_field_owners and owner in (0, 16):
                owner = force_field_owners.get(tag & 0xFFFFFFFF, owner)
            effects.append(
                (
                    FORCE_FIELD,
                    owner,
                    round(u.pos.x, 3),
                    round(u.pos.y, 3),
                    round(radius, 3),
                )
            )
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
    creep = (
        (grid(raw.map_state.creep) if raw.map_state.HasField("creep") else None)
        if creep_override is ...
        else creep_override
    )
    return Scene(tuple(rows), creep, omitted, tuple(sorted(effects)))


class ObserverEffectTracker:
    """Single-pass observer reconstruction for Scanner Sweeps and Liberator zones.

    Base75689 observer 0 reports Force Fields natively as units, but omits raw
    spell effects. This combines replay archive commands with live observer unit
    state (Orbital Command energy drops and LiberatorAG morph/order state), while
    preferring native raw.effects whenever SC2 reports them.
    """

    def __init__(self, hints=None, catalog=None):
        self.catalog = catalog
        self.lib_morphs: dict[int, tuple[int, ...]] = (
            dict(hints.liberator_morphs) if hints else {}
        )
        self.lib_cmds: dict[int, tuple[tuple[int, float, float], ...]] = (
            dict(hints.liberator_commands) if hints else {}
        )
        self.scan_cmds = hints.scan_commands if hints else ()
        self._scan_idx = 0
        self._active_scans: list[tuple[int, int, float, float]] = []
        self._prev_loop: int | None = None
        self._prev_oc_energy: dict[int, float] = {}
        self._live_lib_order: dict[int, tuple[float, float]] = {}
        self._active_lib_target: dict[int, tuple[float, float]] = {}
        self._cached_loop: int | None = None
        self._cached_effects: tuple[tuple[int, int, float, float, float], ...] = ()

    def _unit_name(self, unit_type: int) -> str:
        product = self.catalog.unit(unit_type) if self.catalog else None
        return product.name.casefold() if product else ""

    def update(
        self,
        loop: int,
        ordered_visible,
        native_effects: tuple[tuple[int, int, float, float, float], ...],
    ) -> tuple[tuple[int, int, float, float, float], ...]:
        if loop == self._cached_loop:
            return self._cached_effects

        cur_oc_energy: dict[int, float] = {}
        cur_oc_owner: dict[int, int] = {}
        live_ag_tags: set[int] = set()
        lib_effects: list[tuple[int, int, float, float, float]] = []

        for tag, u in ordered_visible:
            low = tag & 0xFFFFFFFF
            name = self._unit_name(u.unit_type)
            if u.unit_type == ORBITAL_COMMAND_TYPE or name == "orbitalcommand":
                if u.HasField("energy") and finite(u.energy):
                    cur_oc_energy[low] = u.energy
                    cur_oc_owner[low] = u.owner
            elif u.unit_type == LIBERATOR_TYPE or name == "liberator":
                self._active_lib_target.pop(low, None)
                for order in u.orders:
                    if (
                        order.ability_id == LIBERATOR_AG_TARGET_ABILITY
                        and order.HasField("target_world_space_pos")
                    ):
                        tp = order.target_world_space_pos
                        if finite(tp.x) and finite(tp.y):
                            self._live_lib_order[low] = (
                                round(tp.x, 3),
                                round(tp.y, 3),
                            )
            elif u.unit_type == LIBERATOR_AG_TYPE or name == "liberatorag":
                live_ag_tags.add(low)
                if low not in self._active_lib_target:
                    resolved = self._resolve_liberator_target(low, loop, u)
                    if resolved is not None:
                        self._active_lib_target[low] = resolved
                target = self._active_lib_target.get(low)
                if target is not None:
                    kind = (
                        LIBERATOR_TARGETING
                        if any(
                            o.ability_id == LIBERATOR_MORPH_TO_AG_ABILITY
                            for o in u.orders
                        )
                        else LIBERATOR_ACTIVE
                    )
                    lib_effects.append((kind, u.owner, target[0], target[1], 0))

        for stale in list(self._active_lib_target):
            if stale not in live_ag_tags:
                del self._active_lib_target[stale]

        scan_effects = self._update_scans(loop, cur_oc_energy, cur_oc_owner)

        has_native_scan = any(e[0] == SCANNER_SWEEP for e in native_effects)
        has_native_lib = any(
            e[0] in (LIBERATOR_TARGETING, LIBERATOR_ACTIVE) for e in native_effects
        )
        merged = list(native_effects)
        if not has_native_scan:
            merged.extend(scan_effects)
        if not has_native_lib:
            merged.extend(lib_effects)

        result = tuple(sorted(merged))
        self._prev_loop = loop
        self._prev_oc_energy = cur_oc_energy
        self._cached_loop = loop
        self._cached_effects = result
        return result

    def _resolve_liberator_target(
        self, low: int, loop: int, u
    ) -> tuple[float, float] | None:
        ux = u.pos.x if u.HasField("pos") and finite(u.pos.x) else None
        uy = u.pos.y if u.HasField("pos") and finite(u.pos.y) else None

        def plausible(tx: float, ty: float) -> bool:
            if ux is None or uy is None:
                return True
            return math.hypot(tx - ux, ty - uy) <= MAX_LIBERATOR_TARGET_DISTANCE

        morphs = [m for m in self.lib_morphs.get(low, ()) if m <= loop]
        cutoff = morphs[-1] if morphs else loop
        cmds = self.lib_cmds.get(low, ())
        for cloop, tx, ty in reversed(cmds):
            if cloop <= cutoff and plausible(tx, ty):
                return (tx, ty)
        live = self._live_lib_order.get(low)
        if live is not None and plausible(*live):
            return live
        return None

    def _update_scans(
        self,
        loop: int,
        cur_oc_energy: dict[int, float],
        cur_oc_owner: dict[int, int],
    ) -> list[tuple[int, int, float, float, float]]:
        dt = max(1, loop - self._prev_loop) if self._prev_loop is not None else 0
        budget: dict[int, int] = {}
        for low, ce in cur_oc_energy.items():
            pe = self._prev_oc_energy.get(low)
            if pe is not None:
                spent = pe + OC_ENERGY_PER_LOOP * dt - ce
                budget[low] = max(0, int((spent + 5.0) // 50))
            elif self._prev_loop is not None and ce < 10.0:
                # Newly morphed Orbital Command starts at 50 energy and spent it.
                budget[low] = 1
        for low, pe in self._prev_oc_energy.items():
            if low not in cur_oc_energy and pe >= 49.5:
                budget[low] = max(1, int(pe // 50))

        # A command at loop L executes on L+1, so energy drops on loops > L.
        while (
            self._scan_idx < len(self.scan_cmds)
            and self.scan_cmds[self._scan_idx].loop < loop
        ):
            cmd = self.scan_cmds[self._scan_idx]
            self._scan_idx += 1
            if cmd.loop + SCAN_DURATION_LOOPS < loop:
                continue
            candidates = [
                t
                for t in cmd.selected
                if budget.get(t, 0) > 0 and cur_oc_owner.get(t) in (None, cmd.owner)
            ]
            if not cmd.selected:
                candidates = [
                    t
                    for t, owner in cur_oc_owner.items()
                    if owner == cmd.owner and budget.get(t, 0) > 0
                ]
            if candidates:
                budget[candidates[0]] -= 1
                self._active_scans.append(
                    (cmd.loop + SCAN_DURATION_LOOPS, cmd.owner, cmd.x, cmd.y)
                )

        self._active_scans = [item for item in self._active_scans if item[0] >= loop]
        return [
            (SCANNER_SWEEP, owner, x, y, 0) for _, owner, x, y in self._active_scans
        ]
