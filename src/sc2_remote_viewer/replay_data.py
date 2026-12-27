"""Immutable, protocol-matched replay timelines. Call load_replay off the event loop."""

import logging
import math
from dataclasses import dataclass, field
from itertools import groupby
from pathlib import Path

import mpyq
from s2protocol import versions

CATEGORIES = ("Army", "Economy", "Technology")
# Build-verified replay.game.events m_abilLink values (m_abilCmdIndex == 0).
# Only verified builds decode spell commands from game.events; other builds
# still keep Force Fields and live-observed LiberatorAG deployment orders.
GAME_EVENT_ABILITY_LINKS: dict[int, tuple[int, int]] = {
    75689: (139, 615),  # (ScannerSweep, LiberatorAGTarget)
}
log = logging.getLogger(__name__)


def text(value, limit=256):
    if isinstance(value, bytes):
        value = value.decode("utf-8", errors="replace")
    return str(value or "")[:limit]


@dataclass(frozen=True)
class Participant:
    id: int
    name: str
    race: str = "Unknown"
    color: str = "#72a9ff"

    def public(self):
        return {
            "id": self.id,
            "name": self.name,
            "race": self.race,
            "color": self.color,
        }


@dataclass(frozen=True)
class Resources:
    minerals: int
    vespene: int

    def public(self):
        return {"minerals": self.minerals, "vespene": self.vespene}


def resource_losses(stats, category):
    # Signed recorded losses PLUS friendly fire; never assume missing fields = 0.
    values = []
    for resource in ("Minerals", "Vespene"):
        lost = stats.get(f"m_scoreValue{resource}Lost{category}")
        friendly = stats.get(f"m_scoreValue{resource}FriendlyFire{category}")
        if lost is None or friendly is None:
            return None
        values.append(lost + friendly)
    return Resources(*values)


@dataclass(frozen=True)
class Economy:
    loop: int
    minerals: int | None
    vespene: int | None
    mineral_income: int | None
    vespene_income: int | None
    workers: int | None
    supply_used: float | None
    supply_cap: float | None
    losses: tuple[Resources | None, ...]

    @classmethod
    def read(cls, loop, stats):
        def field(name):
            return stats.get("m_scoreValue" + name)

        def supply(name):
            value = field(name)
            return value / 4096 if value is not None else None

        return cls(
            loop,
            field("MineralsCurrent"),
            field("VespeneCurrent"),
            field("MineralsCollectionRate"),
            field("VespeneCollectionRate"),
            field("WorkersActiveCount"),
            supply("FoodUsed"),
            supply("FoodMade"),
            tuple(resource_losses(stats, category) for category in CATEGORIES),
        )

    def raw_public(self):
        losses = {
            name.lower(): loss.public() if loss else None
            for name, loss in zip(CATEGORIES, self.losses)
        }
        total = None
        if all(loss is not None for loss in self.losses):
            total = Resources(
                sum(loss.minerals for loss in self.losses),
                sum(loss.vespene for loss in self.losses),
            ).public()
        return {
            "sample_loop": self.loop,
            "minerals": self.minerals,
            "vespene": self.vespene,
            "mineral_income": self.mineral_income,
            "vespene_income": self.vespene_income,
            "workers": self.workers,
            "supply_used": self.supply_used,
            "supply_cap": self.supply_cap,
            "losses": losses,
            "total_losses": total,
        }


@dataclass(frozen=True)
class PlayerTimeline:
    player_id: int
    samples: tuple[Economy, ...]


@dataclass(frozen=True)
class Death:
    loop: int
    owner: int
    name: str


@dataclass(frozen=True)
class Chat:
    loop: int
    player_id: int | None
    message: str
    channel: int
    truncated: bool = False

    def public(self):
        return {
            "game_loop": self.loop,
            "player_id": self.player_id,
            "message": self.message,
            "channel": self.channel,
            "truncated": self.truncated,
        }


@dataclass(frozen=True)
class ScanCommand:
    loop: int
    owner: int
    x: float
    y: float
    selected: tuple[int, ...] = ()


@dataclass(frozen=True)
class ReplayEffectHints:
    # Low 32-bit unit tag -> creator player ID (from tracker SUnitBornEvent).
    force_field_owners: tuple[tuple[int, int], ...] = ()
    # Low 32-bit unit tag -> sorted morph loops into LiberatorAG.
    liberator_morphs: tuple[tuple[int, tuple[int, ...]], ...] = ()
    # Verified Scanner Sweep commands from replay.game.events.
    scan_commands: tuple[ScanCommand, ...] = ()
    # Low 32-bit unit tag -> sorted (loop, x, y) LiberatorAG target commands.
    liberator_commands: tuple[
        tuple[int, tuple[tuple[int, float, float], ...]], ...
    ] = ()


@dataclass(frozen=True)
class Tracker:
    players: tuple[PlayerTimeline, ...] = ()
    deaths: tuple[Death, ...] = ()
    # (protocol player ID, lobby slot ID, message user ID)
    setups: tuple[tuple[int, int, int | None], ...] = ()
    deaths_available: bool = True
    force_field_owners: tuple[tuple[int, int], ...] = ()
    liberator_morphs: tuple[tuple[int, tuple[int, ...]], ...] = ()


def _low_tag(index: int, recycle: int) -> int:
    return (index << 18) | recycle


def _apply_selection_delta(current: list[int], delta: dict) -> list[int]:
    rm = delta.get("m_removeMask") or {}
    if "ZeroIndices" in rm:
        keep = set(rm["ZeroIndices"])
        current = [tag for i, tag in enumerate(current) if i in keep]
    elif "OneIndices" in rm:
        drop = set(rm["OneIndices"])
        current = [tag for i, tag in enumerate(current) if i not in drop]
    elif "Mask" in rm:
        nbits, mask = rm["Mask"]
        if isinstance(mask, (bytes, bytearray)):
            mask = int.from_bytes(mask, "big")
        current = [
            tag
            for i, tag in enumerate(current)
            if i >= nbits or not ((mask >> (nbits - 1 - i)) & 1)
        ]
    return current + list(delta.get("m_addUnitTags") or ())


def parse_game_effect_commands(
    events,
    users: dict[int, int],
    *,
    scan_link: int,
    liberator_link: int,
) -> tuple[
    tuple[ScanCommand, ...],
    tuple[tuple[int, tuple[tuple[int, float, float], ...]], ...],
]:
    groups: dict[int, dict[int, list[int]]] = {}
    last_abil: dict[int, tuple[int | None, int | None]] = {}
    scan_commands: list[ScanCommand] = []
    liberator_commands: dict[int, list[tuple[int, float, float]]] = {}

    for event in events:
        kind = event["_event"].rsplit(".", 1)[-1]
        uid = (event.get("_userid") or {}).get("m_userId")
        if uid is None:
            continue
        loop = event["_gameloop"]
        if kind == "SSelectionDeltaEvent":
            cg = event["m_controlGroupId"]
            user_groups = groups.setdefault(uid, {})
            user_groups[cg] = _apply_selection_delta(
                user_groups.get(cg, []), event["m_delta"]
            )
        elif kind == "SControlGroupUpdateEvent":
            idx = event["m_controlGroupIndex"]
            upd = event["m_controlGroupUpdate"]
            user_groups = groups.setdefault(uid, {})
            active = user_groups.get(10, [])
            if upd in (3, 4):  # SetAndSteal / AddAndSteal
                stolen = set(active)
                for k in range(10):
                    if k != idx and k in user_groups:
                        user_groups[k] = [t for t in user_groups[k] if t not in stolen]
            if upd in (0, 3):  # Set
                user_groups[idx] = list(active)
            elif upd in (1, 4):  # Append
                target_group = user_groups.setdefault(idx, [])
                existing = set(target_group)
                target_group.extend(t for t in active if t not in existing)
            elif upd == 2:  # Recall
                user_groups[10] = list(user_groups.get(idx, []))
            elif upd == 5:  # Clear
                user_groups[idx] = []
        elif kind in ("SCmdEvent", "SCmdUpdateTargetPointEvent"):
            if kind == "SCmdEvent":
                ab = event.get("m_abil") or {}
                link = ab.get("m_abilLink")
                cmd_index = ab.get("m_abilCmdIndex")
                last_abil[uid] = (link, cmd_index)
                point = (event.get("m_data") or {}).get("TargetPoint")
            else:
                point = event.get("m_target")
                link, cmd_index = last_abil.get(uid, (None, None))
            if not (point and cmd_index == 0 and link in (scan_link, liberator_link)):
                continue
            x, y = point["x"] / 4096, point["y"] / 4096
            if not (math.isfinite(x) and math.isfinite(y)):
                continue
            active = tuple(groups.get(uid, {}).get(10, ()))
            if link == scan_link:
                owner = users.get(uid)
                if owner:
                    scan_commands.append(
                        ScanCommand(loop, owner, round(x, 3), round(y, 3), active)
                    )
            else:
                for tag in active:
                    liberator_commands.setdefault(tag, []).append(
                        (loop, round(x, 3), round(y, 3))
                    )

    return (
        tuple(scan_commands),
        tuple((t, tuple(cmds)) for t, cmds in sorted(liberator_commands.items())),
    )


def parse_tracker(events) -> Tracker:
    samples, units, deaths, setups = {}, {}, [], []
    force_field_owners: dict[int, int] = {}
    liberator_morphs: dict[int, list[int]] = {}
    deaths_available = True
    priorities = {
        "SUnitBornEvent": 0,
        "SUnitInitEvent": 0,
        "SUnitOwnerChangeEvent": 1,
        "SUnitTypeChangeEvent": 1,
        "SUnitDiedEvent": 2,
    }
    # Preserve stream order within each priority; apply lifecycle changes before
    # deaths at the same loop. Index AND recycle counter define unit identity.
    for loop, batch in groupby(events, key=lambda event: event["_gameloop"]):
        items = [(e["_event"].rsplit(".", 1)[-1], e) for e in batch]
        if len(items) > 1:
            items.sort(key=lambda pair: priorities.get(pair[0], 0))
        for kind, event in items:
            if kind == "SPlayerSetupEvent":
                setups.append(
                    (event["m_playerId"], event["m_slotId"], event.get("m_userId"))
                )
            elif kind == "SPlayerStatsEvent":
                samples.setdefault(event["m_playerId"], []).append(
                    Economy.read(loop, event["m_stats"])
                )
            elif kind in priorities:
                key = (event["m_unitTagIndex"], event["m_unitTagRecycle"])
                if kind in {"SUnitBornEvent", "SUnitInitEvent"}:
                    name = text(event["m_unitTypeName"], 128)
                    units[key] = (event["m_upkeepPlayerId"], name)
                    if kind == "SUnitBornEvent" and name == "ForceField":
                        c_idx = event.get("m_creatorUnitTagIndex")
                        c_rec = event.get("m_creatorUnitTagRecycle")
                        if c_idx is not None and c_rec is not None:
                            creator = units.get((c_idx, c_rec))
                            if creator and creator[0] > 0:
                                force_field_owners[_low_tag(*key)] = creator[0]
                elif key not in units:
                    deaths_available = False  # incomplete lifecycle != known empty
                elif kind == "SUnitTypeChangeEvent":
                    new_name = text(event["m_unitTypeName"], 128)
                    units[key] = (units[key][0], new_name)
                    if new_name == "LiberatorAG":
                        liberator_morphs.setdefault(_low_tag(*key), []).append(loop)
                elif kind == "SUnitOwnerChangeEvent":
                    units[key] = (event["m_upkeepPlayerId"], units[key][1])
                elif kind == "SUnitDiedEvent":
                    owner, name = units.pop(key)
                    if owner > 0:
                        deaths.append(Death(loop, owner, name))
    timelines = tuple(
        PlayerTimeline(pid, tuple(values)) for pid, values in sorted(samples.items())
    )
    return Tracker(
        timelines,
        tuple(deaths),
        tuple(setups),
        deaths_available,
        tuple(sorted(force_field_owners.items())),
        tuple((tag, tuple(loops)) for tag, loops in sorted(liberator_morphs.items())),
    )


def participants_from_details(details, tracker, authoritative=()):
    entries = details.get("m_playerList") or []
    by_id = {}
    # Explicit working-set slots are preferred. Contiguous, complete AI slots
    # are a safe fallback for replays where these optional fields are absent.
    slots = {slot for _, slot, _ in tracker.setups}
    contiguous = slots == set(range(len(entries))) and len(tracker.setups) == len(
        entries
    )
    for pid, slot, _ in tracker.setups:
        matches = [p for p in entries if p.get("m_workingSetSlotId") == slot]
        if not matches and contiguous:
            matches = [entries[slot]]
        if len(matches) == 1:
            by_id[pid] = matches[0]
    identities = authoritative or tuple(
        Participant(pid, text(by_id.get(pid, {}).get("m_name")) or f"Player {pid}")
        for pid, _, _ in tracker.setups
    )
    if not identities:
        identities = tuple(
            Participant(t.player_id, f"Player {t.player_id}") for t in tracker.players
        )
    result = []
    for player in identities:
        entry = by_id.get(player.id)
        if entry is None:
            named = [p for p in entries if text(p.get("m_name")) == player.name]
            entry = named[0] if len(named) == 1 else {}
        color = entry.get("m_color") or {}
        rgb = tuple(color.get("m_" + c) for c in "rgb")
        accent = (
            "#%02x%02x%02x" % rgb
            if all(type(c) is int and 0 <= c <= 255 for c in rgb)
            else player.color
        )
        result.append(
            Participant(
                player.id, player.name, text(entry.get("m_race")) or player.race, accent
            )
        )
    return tuple(result)


@dataclass(frozen=True)
class ReplayData:
    filename: str
    map_name: str
    build: int
    duration_loops: int
    participants: tuple[Participant, ...]
    tracker: Tracker | None = None
    chat: tuple[Chat, ...] | None = None
    error: str | None = None
    effect_hints: ReplayEffectHints | None = None
    _participant_ids: frozenset[int] = field(init=False, repr=False, compare=False)

    def __post_init__(self):
        object.__setattr__(
            self, "_participant_ids", frozenset(p.id for p in self.participants)
        )

    def metadata(self):
        return {
            "filename": self.filename,
            "map_name": self.map_name,
            "build": self.build,
            "duration_loops": self.duration_loops,
            "participants": [p.public() for p in self.participants],
        }

    def export_timeline(self):
        return {
            **self.metadata(),
            "tracker_available": self.tracker is not None,
            "deaths_available": bool(self.tracker and self.tracker.deaths_available),
            "error": self.error,
            "timelines": {
                str(t.player_id): [e.raw_public() for e in t.samples]
                for t in (self.tracker.players if self.tracker else ())
            },
            "deaths": [
                [d.loop, d.owner, d.name]
                for d in (
                    self.tracker.deaths
                    if self.tracker and self.tracker.deaths_available
                    else ()
                )
                if d.owner in self._participant_ids
            ],
            "chat": [c.public() for c in self.chat] if self.chat is not None else None,
        }


def read_mpq_file(
    archive, name: str, limit: int, label: str | None = None
) -> bytes | None:
    subject = label or name
    if hasattr(archive, "get_hash_table_entry") and hasattr(archive, "block_table"):
        hash_entry = archive.get_hash_table_entry(name)
        if hash_entry is None:
            return None
        if 0 <= hash_entry.block_table_index < len(archive.block_table):
            block = archive.block_table[hash_entry.block_table_index]
            if block.size > limit:
                raise ValueError(
                    f"{subject} exceeds local parsing limit ({limit // (1024 * 1024)} MiB)"
                )
    data = archive.read_file(name)
    if data is not None and len(data) > limit:
        raise ValueError(
            f"{subject} exceeds local parsing limit ({limit // (1024 * 1024)} MiB)"
        )
    return data


def load_replay(path: Path, participants=()) -> ReplayData:
    if path.stat().st_size > 128 * 1024 * 1024:
        raise ValueError("Replay exceeds local parsing limit (128 MiB)")
    with path.open("rb") as file:
        archive = mpyq.MPQArchive(file, listfile=False)
        header = versions.latest().decode_replay_header(
            archive.header["user_data_header"]["content"]
        )
        build = header["m_version"]["m_baseBuild"]
        protocol = versions.build(
            build
        )  # Never silently decode with the latest schema.
        details_bytes = read_mpq_file(
            archive, "replay.details", 16 * 1024 * 1024, "Details"
        )
        if details_bytes is None:
            raise ValueError("Replay is missing replay.details")
        details = protocol.decode_replay_details(details_bytes)
        tracker_bytes = read_mpq_file(
            archive, "replay.tracker.events", 64 * 1024 * 1024, "Tracker"
        )
        if tracker_bytes is None:
            tracker = None
        else:
            tracker = parse_tracker(
                protocol.decode_replay_tracker_events(tracker_bytes)
            )
        identities = participants_from_details(
            details, tracker or Tracker(), participants
        )
        chat = None
        messages = read_mpq_file(
            archive, "replay.message.events", 16 * 1024 * 1024, "Message stream"
        )
        if messages is not None and tracker is not None:
            users = {user: pid for pid, _, user in tracker.setups if user is not None}
            chat_items = []
            for e in protocol.decode_replay_message_events(messages):
                if not e["_event"].endswith(".SChatMessage"):
                    continue
                body = text(e["m_string"], 513)
                chat_items.append(
                    Chat(
                        e["_gameloop"],
                        users.get(e["_userid"]["m_userId"]),
                        body[:512],
                        e["m_recipient"],
                        len(body) > 512,
                    )
                )
            chat = tuple(chat_items)
        effect_hints = None
        if tracker is not None:
            users = {user: pid for pid, _, user in tracker.setups if user is not None}
            scan_commands: tuple[ScanCommand, ...] = ()
            liberator_commands: tuple[
                tuple[int, tuple[tuple[int, float, float], ...]], ...
            ] = ()
            links = GAME_EVENT_ABILITY_LINKS.get(build)
            if links is not None:
                try:
                    game_bytes = read_mpq_file(
                        archive, "replay.game.events", 64 * 1024 * 1024, "Game events"
                    )
                    if game_bytes is not None:
                        scan_commands, liberator_commands = parse_game_effect_commands(
                            protocol.decode_replay_game_events(game_bytes),
                            users,
                            scan_link=links[0],
                            liberator_link=links[1],
                        )
                except Exception:
                    log.warning(
                        "Could not decode replay.game.events for effect hints",
                        exc_info=True,
                    )
            effect_hints = ReplayEffectHints(
                tracker.force_field_owners,
                tracker.liberator_morphs,
                scan_commands,
                liberator_commands,
            )
        return ReplayData(
            path.name,
            text(details.get("m_title")),
            build,
            header["m_elapsedGameLoops"],
            identities,
            tracker,
            chat,
            "Tracker data is unavailable for this replay" if tracker is None else None,
            effect_hints,
        )
