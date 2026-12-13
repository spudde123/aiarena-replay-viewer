"""Immutable, protocol-matched replay timelines. Call load_replay off the event loop."""

from bisect import bisect_right
from collections import Counter
from dataclasses import dataclass, field
from itertools import groupby
from pathlib import Path
from types import MappingProxyType

import mpyq
from s2protocol import versions

WINDOW_LOOPS = 336
CATEGORIES = ("Army", "Economy", "Technology")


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

    def public(self, current_loop):
        return {
            **self.raw_public(),
            "age_loops": current_loop - self.loop,
        }


@dataclass(frozen=True)
class PlayerTimeline:
    player_id: int
    samples: tuple[Economy, ...]
    loops: tuple[int, ...]

    def at(self, loop):
        index = bisect_right(self.loops, loop) - 1
        return self.samples[index] if index >= 0 else None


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
class Tracker:
    players: tuple[PlayerTimeline, ...] = ()
    deaths: tuple[Death, ...] = ()
    # (protocol player ID, lobby slot ID, message user ID)
    setups: tuple[tuple[int, int, int | None], ...] = ()
    deaths_available: bool = True


def parse_tracker(events) -> Tracker:
    samples, units, deaths, setups = {}, {}, [], []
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
                    units[key] = (
                        event["m_upkeepPlayerId"],
                        text(event["m_unitTypeName"], 128),
                    )
                elif key not in units:
                    deaths_available = False  # incomplete lifecycle != known empty
                elif kind == "SUnitTypeChangeEvent":
                    units[key] = (units[key][0], text(event["m_unitTypeName"], 128))
                elif kind == "SUnitOwnerChangeEvent":
                    units[key] = (event["m_upkeepPlayerId"], units[key][1])
                elif kind == "SUnitDiedEvent":
                    owner, name = units.pop(key)
                    if owner > 0:
                        deaths.append(Death(loop, owner, name))
    timelines = tuple(
        PlayerTimeline(pid, tuple(values), tuple(v.loop for v in values))
        for pid, values in sorted(samples.items())
    )
    return Tracker(timelines, tuple(deaths), tuple(setups), deaths_available)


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
    death_loops: tuple[int, ...] = ()
    chat_loops: tuple[int, ...] = ()
    error: str | None = None
    _timelines: MappingProxyType = field(init=False, repr=False, compare=False)
    _participant_ids: frozenset[int] = field(init=False, repr=False, compare=False)

    def __post_init__(self):
        timelines = (
            {t.player_id: t for t in self.tracker.players} if self.tracker else {}
        )
        object.__setattr__(self, "_timelines", MappingProxyType(timelines))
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

    def at(self, loop):
        timelines = self._timelines
        players = []
        ids = self._participant_ids
        for player in self.participants:
            timeline = timelines.get(player.id)
            sample = timeline.at(loop) if timeline else None
            players.append(
                {**player.public(), "stats": sample.public(loop) if sample else None}
            )
        recent = None
        if self.tracker and self.tracker.deaths_available:
            lo, hi = (
                bisect_right(self.death_loops, loop - WINDOW_LOOPS),
                bisect_right(self.death_loops, loop),
            )
            counts = Counter(
                (d.owner, d.name) for d in self.tracker.deaths[lo:hi] if d.owner in ids
            )
            recent = [
                {"player_id": owner, "name": name, "count": count}
                for (owner, name), count in sorted(counts.items())
            ]
        chat, omitted = None, 0
        if self.chat is not None:
            hi = bisect_right(self.chat_loops, loop)
            omitted = max(0, hi - 128)
            chat = [c.public() for c in self.chat[max(0, hi - 128) : hi]]
        return {
            "game_loop": loop,
            "tracker_available": self.tracker is not None,
            "error": self.error,
            "players": players,
            "recent_deaths": recent,
            "chat": chat,
            "chat_omitted": omitted,
        }


def _read_mpq_file(archive, name: str, limit: int, label: str) -> bytes | None:
    if hasattr(archive, "get_hash_table_entry") and hasattr(archive, "block_table"):
        hash_entry = archive.get_hash_table_entry(name)
        if hash_entry is None:
            return None
        if 0 <= hash_entry.block_table_index < len(archive.block_table):
            block = archive.block_table[hash_entry.block_table_index]
            if block.size > limit:
                raise ValueError(
                    f"{label} exceeds local parsing limit ({limit // (1024 * 1024)} MiB)"
                )
    data = archive.read_file(name)
    if data is not None and len(data) > limit:
        raise ValueError(
            f"{label} exceeds local parsing limit ({limit // (1024 * 1024)} MiB)"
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
        details_bytes = _read_mpq_file(
            archive, "replay.details", 16 * 1024 * 1024, "Details"
        )
        if details_bytes is None:
            raise ValueError("Replay is missing replay.details")
        details = protocol.decode_replay_details(details_bytes)
        tracker_bytes = _read_mpq_file(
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
        messages = _read_mpq_file(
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
        return ReplayData(
            path.name,
            text(details.get("m_title")),
            build,
            header["m_elapsedGameLoops"],
            identities,
            tracker,
            chat,
            tuple(d.loop for d in tracker.deaths) if tracker else (),
            tuple(c.loop for c in chat) if chat is not None else (),
            "Tracker data is unavailable for this replay" if tracker is None else None,
        )
