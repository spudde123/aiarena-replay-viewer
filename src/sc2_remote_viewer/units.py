"""Owned, bounded raw unit inspection. Tags stay decimal strings on the wire.

This is latest-capture inspection data, not RGB picking or SC2 unit commands.
"""

import math
from dataclasses import dataclass

from s2clientprotocol import raw_pb2

from .production import Catalog, Product

MAX_UNITS = 2048
MAX_ORDERS = 16
MAX_PASSENGERS = 32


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


@dataclass(frozen=True)
class UnitScene:
    units: tuple[Unit, ...] = ()
    available: bool = True
    omitted_units: int = 0
    error: str | None = None


def capture_units(
    raw_units,
    catalog: Catalog,
    participant_ids,
    max_units=MAX_UNITS,
    *,
    visible_map=None,
    ordered_visible=None,
):
    participants = frozenset(participant_ids)
    # Target names may include neutral resource nodes, but never a hidden or
    # remembered snapshot target. No protobuf references leave this function.
    visible = (
        visible_map
        if visible_map is not None
        else {
            u.tag: u
            for u in raw_units
            if u.tag and u.display_type == raw_pb2.Visible and not u.is_blip
        }
    )
    loaded_tags = {
        p.tag
        for u in visible.values()
        if u.owner in participants
        for p in u.passengers
        if p.tag and p.tag != u.tag
    }
    if ordered_visible is None:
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
    return UnitScene(units, omitted_units=omitted)
