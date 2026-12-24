"""Compact chunk encoding (`compact-v1`), delta chunk builder, and clip slicing."""

from bisect import bisect_right

TIMELINE_VERSION = 1
CHUNK_LOOPS = 336  # ~15 game seconds per self-contained chunk


def _r3(value: float | None) -> float | None:
    if value is None:
        return None
    r = round(value, 3)
    return int(r) if r == int(r) else r


def _tri_encode(value: bool | None) -> int:
    return 0 if value is None else (2 if value else 1)


def _trim_trailing(values: list) -> list:
    while len(values) > 7 and values[-1] is None:
        values.pop()
    return values


def _encode_order(order) -> list:
    product = None
    if order.product is not None:
        p = order.product
        product = [p.id, p.name, p.kind, p.is_structure]
    tpos = None
    if order.target_position is not None:
        tp = order.target_position
        tpos = (
            [_r3(tp.x), _r3(tp.y)]
            if tp.z is None
            else [_r3(tp.x), _r3(tp.y), _r3(tp.z)]
        )
    row = [
        order.ability_id,
        order.name,
        _r3(order.progress),
        product,
        str(order.target_tag) if order.target_tag else None,
        order.target_name,
        tpos,
    ]
    while len(row) > 2 and row[-1] is None:
        row.pop()
    return row


def encode_compact_detail(
    unit, unit_row: tuple | list | None, type_names: dict[int, str] | None = None
) -> tuple:
    """Encode a Unit into a compact, position-deduplicated tuple for chunk storage."""
    tag = str(unit.tag)
    pid = unit.product.id
    name = (
        None
        if type_names is not None and type_names.get(pid) == unit.product.name
        else unit.product.name
    )
    v = unit.vitals
    vitals = (
        _r3(v.health),
        _r3(v.health_max),
        _r3(v.shield),
        _r3(v.shield_max),
        _r3(v.energy),
        _r3(v.energy_max),
    )
    bp = _r3(unit.build_progress)
    pos_val = None
    pos_is_none = unit.position is None
    if not pos_is_none:
        px = _r3(unit.position.x)
        py = _r3(unit.position.y)
        pz = _r3(unit.position.z)
        if unit_row is None or (
            unit_row[3] != px or unit_row[4] != py or unit_row[5] != pz
        ):
            pos_val = (px, py) if pz is None else (px, py, pz)
    loaded = unit.container_tag is not None
    can_focus = unit.focus_position is not None
    focus_transport = can_focus and loaded
    flags = (
        _tri_encode(unit.flying)
        | (_tri_encode(unit.burrowed) << 2)
        | (_tri_encode(unit.hallucination) << 4)
        | (64 if unit.product.is_structure else 0)
        | (128 if loaded else 0)
        | (256 if can_focus else 0)
        | (512 if focus_transport else 0)
        | (1024 if pos_is_none else 0)
        | (_tri_encode(unit.cloaked) << 11)
        | (_tri_encode(unit.detected) << 13)
    )
    upg = unit.upgrades
    upgrades = (
        0 if upg == (0, 0, 0) else (None if upg == (None, None, None) else tuple(upg))
    )
    harv = unit.harvesters
    harvesters = (
        0 if harv == (0, 0) else (None if harv == (None, None) else tuple(harv))
    )
    cargo = None if unit.cargo == (None, None) else tuple(unit.cargo)
    if unit.orders is None:
        orders = None
    elif not unit.orders:
        orders = 0
    else:
        orders = tuple(tuple(_encode_order(o)) for o in unit.orders)
    passengers = tuple(str(t) for t in unit.passengers) if unit.passengers else None
    row = [
        tag,
        unit.player_id,
        pid,
        name,
        vitals,
        bp,
        flags,
        upgrades,
        harvesters,
        cargo,
        orders,
        unit.omitted_orders or None,
        passengers,
        unit.omitted_passengers or None,
        str(unit.container_tag) if unit.container_tag else None,
        pos_val,
    ]
    return tuple(_trim_trailing(row))


class ChunkBuilder:
    """Encodes a ~15s sequence of captures into a self-contained chunk.

    Frame 0 is a full keyframe; frames 1..N store exact row-level deltas
    against the previous frame in this chunk so static neutrals, idle buildings,
    unchanged creep, and unchanged activity are not repeated.
    """

    def __init__(self, type_names: dict[int, str] | None = None):
        self._frames: list[dict] = []
        self._prev_units: dict[str, tuple] | None = None
        self._prev_details: dict[str, tuple] | None = None
        self._prev_creep = None
        self._prev_activity = None
        self._type_names = type_names
        self.start_loop: int | None = None
        self.end_loop: int | None = None

    def __len__(self) -> int:
        return len(self._frames)

    def add(self, frame_id: int, sample) -> None:
        if sample.scene is None:
            return
        loop = sample.game_loop
        if self.start_loop is None:
            self.start_loop = loop
        self.end_loop = loop

        units_map = {row[0]: row for row in sample.scene.units}
        creep = sample.scene.creep
        details_scene = sample.units
        details_available = bool(details_scene and details_scene.available)
        details_error = (
            details_scene.error
            if details_scene and not details_scene.available
            else (None if details_available else "Unit inspection unavailable")
        )
        omitted_details = details_scene.omitted_units if details_scene else 0
        type_names = self._type_names
        details_map = (
            {
                str(u.tag): encode_compact_detail(
                    u, units_map.get(str(u.tag)), type_names
                )
                for u in details_scene.units
            }
            if details_available
            else {}
        )
        activity_pub = (
            sample.activity.public(loop, frame_id) if sample.activity else None
        )
        # Strip per-frame loop/frame_id when checking activity equality so unchanged
        # production/inventory is not re-serialized every capture.
        activity_key = sample.activity

        entry: dict = {
            "frame_id": frame_id,
            "game_loop": loop,
            "omitted_units": sample.scene.omitted,
            "creep_available": creep is not None,
            "details_available": details_available,
            "details_error": details_error,
            "omitted_details": omitted_details,
        }

        if not self._frames:
            entry["units"] = list(sample.scene.units)
            entry["creep"] = creep.public_bits() if creep is not None else None
            entry["activity"] = activity_pub
            entry["details"] = list(details_map.values())
        else:
            prev_u = self._prev_units or {}
            set_u = [row for tag, row in units_map.items() if prev_u.get(tag) != row]
            del_u = [tag for tag in prev_u if tag not in units_map]
            entry["units_delta"] = {"set": set_u, "del": del_u}

            entry["creep"] = (
                creep.public_bits()
                if creep is not None and creep != self._prev_creep
                else None
            )

            if activity_key == self._prev_activity:
                entry["activity_unchanged"] = True
            else:
                entry["activity"] = activity_pub

            prev_d = self._prev_details or {}
            set_d = [val for tag, val in details_map.items() if prev_d.get(tag) != val]
            del_d = [tag for tag in prev_d if tag not in details_map]
            entry["details_delta"] = {"set": set_d, "del": del_d}

        self._prev_units = units_map
        self._prev_details = details_map
        self._prev_creep = creep
        self._prev_activity = activity_key
        self._frames.append(entry)

    def finish(self, index: int) -> dict:
        if not self._frames:
            raise ValueError("Cannot finish an empty chunk")
        chunk = {
            "version": TIMELINE_VERSION,
            "details_format": "compact-v1",
            "index": index,
            "start_loop": self.start_loop,
            "end_loop": self.end_loop,
            "frames": self._frames,
        }
        self._frames = []
        self._prev_units = None
        self._prev_details = None
        self._prev_creep = None
        self._prev_activity = None
        self.start_loop = None
        self.end_loop = None
        return chunk


def _detail_tag(item) -> str:
    return item["tag"] if isinstance(item, dict) else item[0]


def _activity_body(activity: dict | None) -> dict | None:
    if activity is None:
        return None
    return {k: v for k, v in activity.items() if k not in ("game_loop", "frame_id")}


def trim_replay_export(
    replay_export: dict | None, start_loop: float, end_loop: int
) -> dict | None:
    """Keep only replay tracker/death/chat data relevant to [start_loop, end_loop]."""
    if replay_export is None:
        return None
    trimmed_timelines = {}
    for pid, samples in (replay_export.get("timelines") or {}).items():
        if not samples:
            trimmed_timelines[pid] = []
            continue
        loops = [s["sample_loop"] for s in samples]
        lo = max(0, bisect_right(loops, start_loop) - 1)
        hi = bisect_right(loops, end_loop)
        trimmed_timelines[pid] = samples[lo:hi]
    deaths = replay_export.get("deaths") or []
    if deaths:
        death_loops = [d[0] for d in deaths]
        d_lo = bisect_right(death_loops, start_loop - CHUNK_LOOPS)
        d_hi = bisect_right(death_loops, end_loop)
        trimmed_deaths = deaths[d_lo:d_hi]
    else:
        trimmed_deaths = []
    chat = replay_export.get("chat")
    if chat is not None:
        chat_loops = [c["game_loop"] for c in chat]
        c_hi = bisect_right(chat_loops, end_loop)
        trimmed_chat = chat[:c_hi]
    else:
        trimmed_chat = None
    return {
        **replay_export,
        "timelines": trimmed_timelines,
        "deaths": trimmed_deaths,
        "chat": trimmed_chat,
    }


def slice_compact_frames(
    source_chunks: list[dict], start_loop: float, end_loop: int, end_frame_id: int
) -> list[dict]:
    """Slice compact-v1 source chunks into one self-contained clip chunk."""
    clip_frames: list[dict] = []
    units_map: dict[str, list] = {}
    details_map: dict[str, object] = {}
    creep = None
    activity = None
    prev_creep = None
    prev_activity_body = None
    prev_units: dict[str, list] | None = None
    prev_details: dict[str, object] | None = None
    prev_was_contiguous = False

    for chunk in source_chunks:
        prev_units = units_map
        prev_details = details_map
        for raw in chunk["frames"]:
            is_chunk_keyframe = "units" in raw
            if is_chunk_keyframe:
                units_map = {row[0]: row for row in raw["units"]}
            else:
                delta = raw["units_delta"]
                for tag in delta["del"]:
                    units_map.pop(tag, None)
                for row in delta["set"]:
                    units_map[row[0]] = row

            if raw.get("creep") is not None:
                creep = raw["creep"]
            elif not raw.get("creep_available", False):
                creep = None

            if not raw.get("activity_unchanged"):
                activity = raw.get("activity")

            if "details" in raw:
                details_map = {_detail_tag(d): d for d in raw["details"]}
            else:
                delta = raw["details_delta"]
                for tag in delta["del"]:
                    details_map.pop(tag, None)
                for item in delta["set"]:
                    details_map[_detail_tag(item)] = item

            loop = raw["game_loop"]
            fid = raw["frame_id"]
            if not (start_loop <= loop <= end_loop and fid <= end_frame_id):
                prev_was_contiguous = False
                continue

            entry: dict = {
                "frame_id": fid,
                "game_loop": loop,
                "omitted_units": raw.get("omitted_units", 0),
                "creep_available": bool(raw.get("creep_available", False)),
                "details_available": bool(raw.get("details_available", False)),
                "details_error": raw.get("details_error"),
                "omitted_details": raw.get("omitted_details", 0),
            }

            if not clip_frames:
                entry["units"] = list(units_map.values())
                entry["creep"] = creep
                entry["activity"] = (
                    {**activity, "game_loop": loop, "frame_id": fid}
                    if activity is not None
                    else None
                )
                entry["details"] = list(details_map.values())
                prev_activity_body = _activity_body(activity)
            elif prev_was_contiguous and not is_chunk_keyframe:
                entry["units_delta"] = raw["units_delta"]
                entry["details_delta"] = raw["details_delta"]
                entry["creep"] = raw.get("creep")
                if raw.get("activity_unchanged"):
                    entry["activity_unchanged"] = True
                else:
                    entry["activity"] = raw.get("activity")
                    prev_activity_body = _activity_body(activity)
            else:
                base_u = prev_units or {}
                entry["units_delta"] = {
                    "set": [r for t, r in units_map.items() if base_u.get(t) != r],
                    "del": [t for t in base_u if t not in units_map],
                }
                base_d = prev_details or {}
                entry["details_delta"] = {
                    "set": [d for t, d in details_map.items() if base_d.get(t) != d],
                    "del": [t for t in base_d if t not in details_map],
                }
                entry["creep"] = (
                    creep if creep is not None and creep != prev_creep else None
                )
                cur_activity_body = _activity_body(activity)
                if cur_activity_body == prev_activity_body:
                    entry["activity_unchanged"] = True
                else:
                    entry["activity"] = (
                        {**activity, "game_loop": loop, "frame_id": fid}
                        if activity is not None
                        else None
                    )
                    prev_activity_body = cur_activity_body

            prev_creep = creep
            prev_was_contiguous = True
            clip_frames.append(entry)
    return clip_frames
