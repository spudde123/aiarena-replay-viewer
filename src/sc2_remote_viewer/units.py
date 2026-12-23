"""Owned, bounded raw unit inspection. Tags stay decimal strings on the wire.

This is latest-capture HTML inspection, not RGB picking or SC2 unit commands.
"""

import math
import re
from bisect import bisect_left
from dataclasses import dataclass

from s2clientprotocol import raw_pb2

from .production import Catalog, Product

MAX_UNITS = 2048
MAX_ORDERS = 16
MAX_PASSENGERS = 32
PAGE_SIZE = 40
MAX_TAG = (1 << 64) - 1
_SEP_RE = re.compile(r"[\s_-]+")
_TAG_RE = re.compile(r"[1-9][0-9]{0,19}")


def valid_tag(value):
    return (
        isinstance(value, str)
        and _TAG_RE.fullmatch(value) is not None
        and int(value) <= MAX_TAG
    )


def number(proto, name):
    if not proto.HasField(name):
        return None
    value = getattr(proto, name)
    return value if math.isfinite(value) and value >= 0 else None


def fraction(proto, name):
    value = number(proto, name)
    return value if value is not None and value <= 1 else None


def flag(proto, name):
    return bool(getattr(proto, name)) if proto.HasField(name) else None


def cloak(proto):
    """Reported (cloaked, detected); None where SC2 leaves the state unknown."""
    state = proto.cloak if proto.HasField("cloak") else raw_pb2.CloakedUnknown
    if state == raw_pb2.NotCloaked:
        return False, None
    if state == raw_pb2.CloakedAllied:
        return True, None  # says nothing about enemy detection
    if state in (raw_pb2.Cloaked, raw_pb2.CloakedDetected):
        return True, state == raw_pb2.CloakedDetected
    return None, None


@dataclass(frozen=True)
class Position:
    x: float
    y: float
    z: float | None = None

    def public(self):
        return {"x": self.x, "y": self.y, "z": self.z}


def position(proto):
    if (
        not proto.HasField("x")
        or not proto.HasField("y")
        or not math.isfinite(proto.x)
        or not math.isfinite(proto.y)
    ):
        return None
    z = (
        proto.z
        if "z" in proto.DESCRIPTOR.fields_by_name
        and proto.HasField("z")
        and math.isfinite(proto.z)
        else None
    )
    return Position(proto.x, proto.y, z)


@dataclass(frozen=True)
class Vitals:
    health: float | None
    health_max: float | None
    shield: float | None
    shield_max: float | None
    energy: float | None
    energy_max: float | None

    @classmethod
    def read(cls, proto):
        return cls(*(number(proto, name) for name in cls.__dataclass_fields__))


@dataclass(frozen=True)
class Order:
    ability_id: int
    name: str
    progress: float | None
    product: Product | None = None
    target_tag: int | None = None
    target_name: str | None = None
    target_position: Position | None = None

    def public(self):
        return {
            "ability_id": self.ability_id,
            "name": self.name,
            "progress": self.progress,
            "product": self.product.public() if self.product else None,
            "target_tag": str(self.target_tag) if self.target_tag else None,
            "target_name": self.target_name,
            "target_position": self.target_position.public()
            if self.target_position
            else None,
        }


@dataclass(frozen=True)
class Unit:
    tag: int
    player_id: int
    product: Product
    vitals: Vitals
    position: Position | None = None
    build_progress: float | None = None
    upgrades: tuple[int | None, ...] = (None, None, None)
    harvesters: tuple[int | None, int | None] = (None, None)
    cargo: tuple[int | None, int | None] = (None, None)
    flying: bool | None = None
    burrowed: bool | None = None
    hallucination: bool | None = None
    cloaked: bool | None = None
    detected: bool | None = None
    orders: tuple[Order, ...] | None = None
    omitted_orders: int = 0
    passengers: tuple[int, ...] = ()
    omitted_passengers: int = 0
    container_tag: int | None = None
    focus_position: Position | None = None

    def row(self):
        return {
            "tag": str(self.tag),
            "player_id": self.player_id,
            "type_id": self.product.id,
            "name": self.product.name,
            "is_structure": self.product.is_structure,
            "health": self.vitals.health,
            "health_max": self.vitals.health_max,
            "build_progress": self.build_progress,
            "loaded": self.container_tag is not None,
        }

    def public(self):
        return {
            **self.row(),
            "vitals": {
                "health": self.vitals.health,
                "health_max": self.vitals.health_max,
                "shield": self.vitals.shield,
                "shield_max": self.vitals.shield_max,
                "energy": self.vitals.energy,
                "energy_max": self.vitals.energy_max,
            },
            "position": self.position.public() if self.position else None,
            "upgrades": dict(zip(("attack", "armor", "shield"), self.upgrades)),
            "assigned_harvesters": self.harvesters[0],
            "ideal_harvesters": self.harvesters[1],
            "cargo_taken": self.cargo[0],
            "cargo_max": self.cargo[1],
            "flying": self.flying,
            "burrowed": self.burrowed,
            "hallucination": self.hallucination,
            "cloaked": self.cloaked,
            "detected": self.detected,
            "orders": [order.public() for order in self.orders]
            if self.orders is not None
            else None,
            "omitted_orders": self.omitted_orders,
            "passengers": [str(tag) for tag in self.passengers],
            "omitted_passengers": self.omitted_passengers,
            "container_tag": str(self.container_tag) if self.container_tag else None,
            "can_focus": self.focus_position is not None,
            "focus_source": ("transport" if self.container_tag else "unit")
            if self.focus_position
            else None,
        }


@dataclass(frozen=True)
class UnitScene:
    units: tuple[Unit, ...] = ()
    tags: tuple[int, ...] = ()
    available: bool = True
    omitted_units: int = 0
    error: str | None = None

    def find(self, tag):
        if not self.available:
            return None
        index = bisect_left(self.tags, tag)
        return (
            self.units[index]
            if index < len(self.tags) and self.tags[index] == tag
            else None
        )

    def roster(self, page=0, player=None, type_id=None, search=""):
        needle = _SEP_RE.sub("", search.casefold())
        exact_tag = None
        if needle.startswith("#") and needle[1:].isdigit():
            exact_tag = needle[1:]
        norm_names: dict[int, str] = {}

        def matches(u):
            if exact_tag is not None:
                return str(u.tag) == exact_tag
            if not needle:
                return True
            pid = u.product.id
            name = norm_names.get(pid)
            if name is None:
                name = _SEP_RE.sub("", u.product.name.casefold())
                norm_names[pid] = name
            return needle in name or needle in str(u.tag)

        values = [
            u
            for u in (self.units if self.available else ())
            if (player is None or u.player_id == player)
            and (type_id is None or u.product.id == type_id)
            and matches(u)
        ]
        values.sort(key=lambda u: (u.player_id, u.product.name.casefold(), u.tag))
        pages = max(1, (len(values) + PAGE_SIZE - 1) // PAGE_SIZE)
        page = max(0, min(page, pages - 1))
        return {
            "available": self.available,
            "error": self.error,
            "omitted_units": self.omitted_units,
            "page": page,
            "page_size": PAGE_SIZE,
            "pages": pages,
            "total": len(values),
            "items": [
                u.row() for u in values[page * PAGE_SIZE : (page + 1) * PAGE_SIZE]
            ],
        }


def parse_roster_query(query):
    pairs = list(query.items())
    if len(pairs) != len({key for key, _ in pairs}) or set(query) - {
        "page",
        "player",
        "type",
        "search",
    }:
        raise ValueError("Unexpected or duplicate unit query fields")
    result = {
        "page": 0,
        "player": None,
        "type_id": None,
        "search": query.get("search", "").strip(),
    }
    if len(result["search"]) > 80 or any(ord(c) < 32 for c in result["search"]):
        raise ValueError("Search must be at most 80 printable characters")
    for key, output, maximum in [
        ("page", "page", 100000),
        ("player", "player", (1 << 32) - 1),
        ("type", "type_id", (1 << 32) - 1),
    ]:
        if key not in query:
            continue
        value = query[key]
        if (
            not re.fullmatch(r"0|[1-9][0-9]{0,9}", value)
            or int(value) > maximum
            or (key != "page" and int(value) == 0)
        ):
            raise ValueError(f"Invalid {key} filter")
        result[output] = int(value)
    return result


def capture_units(raw_units, catalog: Catalog, participant_ids, max_units=MAX_UNITS):
    participants = frozenset(participant_ids)
    # Target names may include neutral resource nodes, but never a hidden or
    # remembered snapshot target. No protobuf references leave this function.
    visible = {
        u.tag: u
        for u in raw_units
        if u.tag and u.display_type == raw_pb2.Visible and not u.is_blip
    }
    loaded_tags = {
        p.tag
        for u in visible.values()
        if u.owner in participants
        for p in u.passengers
        if p.tag and p.tag != u.tag
    }
    ordered_visible = sorted(visible.items())
    records = {}
    omitted = 0
    for tag, proto in ordered_visible:
        if proto.owner not in participants:
            continue
        if len(records) >= max_units:
            omitted += 1
            continue
        point = position(proto.pos) if proto.HasField("pos") else None
        orders = []
        for order in proto.orders[:MAX_ORDERS]:
            target_tag, target_name, target_point = None, None, None
            if order.HasField("target_unit_tag") and order.target_unit_tag:
                target_tag = order.target_unit_tag
                target = visible.get(target_tag)
                if target:
                    target_name = catalog.unit(target.unit_type).name
                    target_point = (
                        position(target.pos)
                        if target_tag not in loaded_tags and target.HasField("pos")
                        else None
                    )
            elif order.HasField("target_world_space_pos"):
                target_point = position(order.target_world_space_pos)
            orders.append(
                Order(
                    order.ability_id,
                    catalog.ability_labels.get(
                        order.ability_id, f"Ability #{order.ability_id}"
                    ),
                    fraction(order, "progress"),
                    catalog.products.get(order.ability_id),
                    target_tag,
                    target_name,
                    target_point,
                )
            )
        passengers = tuple(
            dict.fromkeys(p.tag for p in proto.passengers if p.tag and p.tag != tag)
        )
        cloaked, detected = cloak(proto)
        records[tag] = Unit(
            tag=tag,
            player_id=proto.owner,
            product=catalog.unit(proto.unit_type),
            vitals=Vitals.read(proto),
            position=point,
            build_progress=fraction(proto, "build_progress"),
            upgrades=tuple(
                number(proto, name)
                for name in (
                    "attack_upgrade_level",
                    "armor_upgrade_level",
                    "shield_upgrade_level",
                )
            ),
            harvesters=(
                number(proto, "assigned_harvesters"),
                number(proto, "ideal_harvesters"),
            ),
            cargo=(
                number(proto, "cargo_space_taken"),
                number(proto, "cargo_space_max"),
            ),
            flying=flag(proto, "is_flying"),
            burrowed=flag(proto, "is_burrowed"),
            hallucination=flag(proto, "is_hallucination"),
            cloaked=cloaked,
            detected=detected,
            orders=tuple(orders),
            omitted_orders=max(0, len(proto.orders) - MAX_ORDERS),
            passengers=passengers[:MAX_PASSENGERS],
            omitted_passengers=max(0, len(passengers) - MAX_PASSENGERS),
            focus_position=point,
        )
    # Current top-level type/owner/vitals win over duplicate passenger records,
    # but reported cargo membership still wins over a possibly stale own pose.
    # Never turn a transport position into the passenger's own position/orders.
    seen = set()
    for _, transport in ordered_visible:
        if transport.owner not in participants or not transport.passengers:
            continue
        point = position(transport.pos) if transport.HasField("pos") else None
        for passenger in transport.passengers:
            if (
                not passenger.tag
                or passenger.tag == transport.tag
                or passenger.tag in seen
            ):
                continue
            seen.add(passenger.tag)
            current = records.get(passenger.tag)
            if current:
                records[passenger.tag] = Unit(
                    current.tag,
                    current.player_id,
                    current.product,
                    current.vitals,
                    container_tag=transport.tag,
                    focus_position=point,
                )
                continue
            if passenger.tag in visible:
                continue  # nonparticipant or capped top-level record; don't duplicate its omission
            if len(records) >= max_units:
                omitted += 1
                continue
            records[passenger.tag] = Unit(
                passenger.tag,
                transport.owner,
                catalog.unit(passenger.unit_type),
                Vitals.read(passenger),
                container_tag=transport.tag,
                focus_position=point,
            )
    units = tuple(records[tag] for tag in sorted(records))
    return UnitScene(units, tuple(u.tag for u in units), omitted_units=omitted)


def selection_snapshot(scene, tag, loop, frame_id):
    base = {
        "selected_tag": tag,
        "game_loop": loop,
        "frame_id": frame_id,
        "timing": "capture_boundary",
        "omitted_units": scene.omitted_units if scene else 0,
    }
    if scene is None or not scene.available:
        return {
            **base,
            "status": "unavailable",
            "unit": None,
            "error": (scene.error or "Unit inspection data unavailable")
            if scene
            else "Unit inspection requires a raw SC2 observation",
        }
    if tag is None:
        return {**base, "status": "none", "unit": None, "error": None}
    unit = scene.find(int(tag))
    return {
        **base,
        "status": "reported" if unit else "not_reported",
        "unit": unit.public() if unit else None,
        "error": None
        if unit
        else "Not in this bounded observation; hidden, carried, removed or omitted does not imply dead",
    }
