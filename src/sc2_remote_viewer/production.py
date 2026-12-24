"""Game-data product lookup and owned current-observation production/inventory.

No tracker extrapolation, alliance-based ownership, or queued-job estimates.
"""

import math
from collections.abc import Mapping
from dataclasses import dataclass, field, replace
from types import MappingProxyType

from s2clientprotocol import data_pb2, raw_pb2

MAX_GROUPS = 128
MAX_BARS = 3


def finite(value):
    return math.isfinite(value)


def active(value):
    return finite(value) and 0 < value < 1


@dataclass(frozen=True)
class Product:
    id: int
    name: str
    kind: str = "unit"
    is_structure: bool | None = False
    replaces_construction: bool = False

    @property
    def key(self):
        return self.kind, self.id

    def public(self):
        return {
            "id": self.id,
            "name": self.name,
            "kind": self.kind,
            "is_structure": self.is_structure,
        }


def semantics(names):
    """Conservative ability-name hints, not a hardcoded list of product IDs."""
    name = " ".join(names).lower()
    if "cancel" in name:
        return False, False
    if "research" in name:
        return True, False
    morph = "morph" in name or "upgradeto" in name
    if any(
        part in name
        for part in (
            "build",
            "burrow",
            "siege",
            "unsiege",
            "lift",
            "land",
            "lower",
            "raise",
        )
    ):
        return False, False
    if morph and any(
        part in name
        for part in (
            "viking",
            "hellion",
            "hellbat",
            "supplydepot",
            "liberator",
            "oversight",
            "overseermode",
        )
    ):
        return False, False
    return morph or "train" in name, morph


@dataclass(frozen=True)
class Catalog:
    types: Mapping[int, Product]
    products: Mapping[int, Product]
    producing_abilities: frozenset[int]
    ability_labels: Mapping[int, str] = field(
        default_factory=lambda: MappingProxyType({})
    )

    @classmethod
    def from_data(cls, data, ability_names=None, training=()):
        """Use exact running-build game data; optional python-sc2 training aliases.

        training contains (ability ID, result unit type ID). These supplement
        missing creation abilities (notably Lurker and Warp Gate variants), but
        only for types/abilities actually present in this SC2 response.
        """
        ability_names = ability_names or {}
        abilities = {a.ability_id: a for a in data.abilities}
        types = {
            u.unit_id: Product(
                u.unit_id,
                str(u.name or f"Unit #{u.unit_id}")[:128],
                is_structure=data_pb2.Structure in u.attributes,
            )
            for u in data.units
            if u.unit_id
        }
        if not types:
            raise ValueError("SC2 returned no unit type data")
        candidates, producing = {}, set()
        aliases = {u.unit_id for u in data.units if u.unit_alias}
        mode_abilities = {
            u.ability_id for u in data.units if u.unit_alias and u.ability_id
        }

        def hints(ability_id):
            ability = abilities.get(ability_id)
            names = [ability_names.get(ability_id, "")]
            if ability:
                names.extend([ability.link_name, ability.friendly_name])
            return semantics(names)

        def add(ability_id, product):
            candidates.setdefault(ability_id, {})[product.key] = product
            producing.add(ability_id)

        def add_unit(ability_id, type_id):
            if (
                not ability_id
                or ability_id not in abilities
                or type_id not in types
                or type_id in aliases
            ):
                return
            allowed, morph = hints(ability_id)
            product = types[type_id]
            if not allowed or (product.is_structure and not morph):
                return
            add(ability_id, replace(product, replaces_construction=morph))

        for unit in data.units:
            # Alternate modes are not new production. Preserve their distinct
            # current types in inventory, but don't create jobs for the switch.
            if unit.unit_alias:
                continue
            add_unit(unit.ability_id, unit.unit_id)
        for ability_id, type_id in training:
            add_unit(ability_id, type_id)
        for upgrade in data.upgrades:
            if upgrade.upgrade_id and upgrade.ability_id:
                name = upgrade.name
                ability = abilities.get(upgrade.ability_id)
                # Some runtime upgrade IDs are all-lowercase internal strings;
                # use their linked game-data friendly name rather than a local
                # hardcoded upgrade-label table.
                if name.islower() and ability and ability.friendly_name:
                    name = ability.friendly_name.removeprefix("Research ").removeprefix(
                        "Evolve "
                    )
                add(
                    upgrade.ability_id,
                    Product(
                        upgrade.upgrade_id,
                        str(name or f"Upgrade #{upgrade.upgrade_id}")[:128],
                        "research",
                        None,
                    ),
                )
        for ability_id in abilities:
            if ability_id not in mode_abilities and hints(ability_id)[0]:
                producing.add(ability_id)

        # Resolve a remapped generic ability only if every known result agrees.
        # Generic upgrade abilities can represent several levels: do not choose
        # an arbitrary upgrade level or merge unrelated unit products.
        for ability_id, products in tuple(candidates.items()):
            remap = abilities.get(ability_id)
            if remap and remap.remaps_to_ability_id:
                target = candidates.setdefault(remap.remaps_to_ability_id, {})
                target.update(products)
                producing.add(remap.remaps_to_ability_id)
        products = {
            ability: next(iter(values.values()))
            for ability, values in candidates.items()
            if len(values) == 1
        }
        labels = {
            id: str(
                a.friendly_name
                or a.button_name
                or a.link_name
                or ability_names.get(id)
                or f"Ability #{id}"
            )[:128]
            for id, a in abilities.items()
        }
        return cls(
            MappingProxyType(types),
            MappingProxyType(products),
            frozenset(producing),
            MappingProxyType(labels),
        )

    def unit(self, type_id):
        return self.types.get(
            type_id, Product(type_id, f"Unit #{type_id}", is_structure=None)
        )


@dataclass(frozen=True)
class ProductionGroup:
    player_id: int
    product: Product
    count: int
    progress: tuple[float, ...]
    unknown_progress: int

    def public(self):
        return {
            "player_id": self.player_id,
            **self.product.public(),
            "count": self.count,
            "progress": list(self.progress),
            "unknown_progress": self.unknown_progress,
            "more": self.count - len(self.progress) - self.unknown_progress,
        }


@dataclass(frozen=True)
class InventoryGroup:
    player_id: int
    product: Product
    ready: int
    pending: int

    def public(self):
        return {
            "player_id": self.player_id,
            **self.product.public(),
            "ready": self.ready,
            "pending": self.pending,
        }


@dataclass(frozen=True)
class Activity:
    available: bool = True
    production: tuple[ProductionGroup, ...] = ()
    inventory: tuple[InventoryGroup, ...] = ()
    omitted_production: int = 0
    omitted_inventory: int = 0
    unresolved_orders: int = 0
    error: str | None = None

    def public(self, loop, frame_id):
        return {
            "available": self.available,
            "game_loop": loop,
            "frame_id": frame_id,
            "scope": "current_visible_observation",
            "error": self.error,
            "production": [g.public() for g in self.production],
            "inventory": [g.public() for g in self.inventory],
            "omitted_production": self.omitted_production,
            "omitted_inventory": self.omitted_inventory,
            "unresolved_orders": self.unresolved_orders,
        }


def capture_activity(
    raw_units,
    catalog: Catalog,
    participant_ids,
    max_groups=MAX_GROUPS,
    *,
    ordered_visible=None,
):
    """Copy only owned bounded summaries; never retain protobuf objects.

    Ready = completed raw type currently reported. Pending = active jobs (not
    output quantities: a Zergling pair, for example, is one training job).
    """
    participants = frozenset(participant_ids)
    production, inventory = {}, {}
    omitted_production = omitted_inventory = unresolved = 0

    def produce(owner, product, progress):
        nonlocal omitted_production
        key = owner, product.key
        if key not in production:
            if len(production) >= max_groups:
                omitted_production += 1
                return
            production[key] = [product, 0, [], 0]
        group = production[key]
        group[1] += 1
        if progress is None:
            group[3] += 1
        else:
            bars = group[2]
            if len(bars) < MAX_BARS or progress > bars[-1]:
                bars.append(progress)
                bars.sort(reverse=True)
                del bars[MAX_BARS:]

    def inventory_add(owner, product, ready, pending):
        nonlocal omitted_inventory
        key = owner, product.key
        if key not in inventory:
            if len(inventory) >= max_groups:
                omitted_inventory += ready + pending
                return
            inventory[key] = [product, 0, 0]
        group = inventory[key]
        group[1] += ready
        group[2] += pending

    if ordered_visible is not None:
        visible = [u for _, u in ordered_visible if u.owner in participants]
    else:
        visible = [
            u
            for u in raw_units
            if u.owner in participants
            and u.tag
            and u.display_type == raw_pb2.Visible
            and not u.is_blip
        ]
    # Prefer authoritative top-level completed records over passenger duplicates,
    # even if a unit is also listed in one or more visible transports.
    ready_tags = set()
    seen_units = set()
    for unit in visible:
        if unit.tag in seen_units:
            continue
        seen_units.add(unit.tag)
        current = catalog.unit(unit.unit_type)
        ready = finite(unit.build_progress) and unit.build_progress >= 1
        if ready:
            inventory_add(unit.owner, current, 1, 0)
            ready_tags.add(unit.tag)
        incomplete = active(unit.build_progress)
        shell = "egg" in current.name.lower() or "cocoon" in current.name.lower()
        replaced = False
        for index, order in enumerate(unit.orders):
            product = catalog.products.get(order.ability_id)
            ongoing = active(order.progress)
            if product is None:
                if ongoing and order.ability_id in catalog.producing_abilities:
                    unresolved += 1
                continue
            same_type = product.kind == "unit" and product.id == unit.unit_type
            if (
                incomplete
                and product.kind == "unit"
                and (shell or same_type or product.replaces_construction)
                and (ongoing or shell or same_type)
            ):
                if not replaced:
                    produce(
                        unit.owner,
                        product,
                        order.progress if ongoing else unit.build_progress,
                    )
                replaced = True
            elif ongoing:
                produce(unit.owner, product, order.progress)
            elif (
                index == 0
                and current.is_structure
                and ready
                and product.kind == "unit"
                and product.is_structure
                and product.replaces_construction
                and order.progress == 0
            ):
                produce(unit.owner, product, None)
        if incomplete and not replaced:
            produce(unit.owner, current, unit.build_progress)

    seen_passengers = set(ready_tags)
    for transport in visible:
        for passenger in transport.passengers:
            if not passenger.tag or passenger.tag in seen_passengers:
                continue
            seen_passengers.add(passenger.tag)
            product = catalog.unit(passenger.unit_type)
            inventory_add(transport.owner, product, 1, 0)

    for (owner, _), (product, count, _, _) in production.items():
        if product.kind == "unit":
            inventory_add(owner, product, 0, count)

    jobs = tuple(
        sorted(
            (
                ProductionGroup(owner, product, count, tuple(bars), unknown)
                for (owner, _), (product, count, bars, unknown) in production.items()
            ),
            key=lambda g: (
                g.player_id,
                g.product.kind != "unit",
                g.product.name,
                g.product.id,
            ),
        )
    )
    counts = tuple(
        sorted(
            (
                InventoryGroup(owner, product, ready, pending)
                for (owner, _), (product, ready, pending) in inventory.items()
            ),
            key=lambda g: (g.player_id, g.product.name, g.product.id),
        )
    )
    return Activity(
        True, jobs, counts, omitted_production, omitted_inventory, unresolved
    )
