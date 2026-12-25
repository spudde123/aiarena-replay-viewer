"""Test-only Python decoders mirroring browser TimelineDecoder for round-trip assertions."""

from collections import Counter

from sc2_remote_viewer.codec import EncodedChunk, decode_binary_chunk


def _tri_decode(bits: int) -> bool | None:
    return None if bits == 0 else (bits == 2)


def _decode_order(row) -> dict:
    if isinstance(row, dict):
        return row
    n = len(row)
    prod_raw = row[3] if n > 3 else None
    product = (
        {
            "id": prod_raw[0],
            "name": prod_raw[1],
            "kind": prod_raw[2],
            "is_structure": prod_raw[3],
        }
        if prod_raw is not None
        else None
    )
    tpos_raw = row[6] if n > 6 else None
    tpos = (
        {
            "x": tpos_raw[0],
            "y": tpos_raw[1],
            "z": tpos_raw[2] if len(tpos_raw) > 2 else None,
        }
        if tpos_raw is not None
        else None
    )
    return {
        "ability_id": row[0],
        "name": row[1],
        "progress": row[2] if n > 2 else None,
        "product": product,
        "target_tag": row[4] if n > 4 else None,
        "target_name": row[5] if n > 5 else None,
        "target_position": tpos,
    }


def decode_compact_detail(
    item,
    unit_row: tuple | list | None = None,
    type_names: dict[int, str] | None = None,
) -> dict:
    if isinstance(item, dict):
        return item
    n = len(item)
    tag = item[0]
    player_id = item[1]
    type_id = item[2]
    name = (
        item[3]
        if item[3] is not None
        else (
            type_names.get(type_id, f"Type #{type_id}")
            if type_names
            else f"Type #{type_id}"
        )
    )
    v = item[4]
    bp = item[5]
    flags = item[6]
    flying = _tri_decode(flags & 3)
    burrowed = _tri_decode((flags >> 2) & 3)
    hallucination = _tri_decode((flags >> 4) & 3)
    is_structure = bool(flags & 64)
    loaded = bool(flags & 128)
    can_focus = bool(flags & 256)
    focus_transport = bool(flags & 512)
    pos_is_none = bool(flags & 1024)
    cloaked = _tri_decode((flags >> 11) & 3)
    detected = _tri_decode((flags >> 13) & 3)

    upg_raw = item[7] if n > 7 else None
    if upg_raw == 0:
        upg = (0, 0, 0)
    elif upg_raw is None:
        upg = (None, None, None)
    else:
        upg = (upg_raw[0], upg_raw[1], upg_raw[2])

    harv_raw = item[8] if n > 8 else None
    if harv_raw == 0:
        harv = (0, 0)
    elif harv_raw is None:
        harv = (None, None)
    else:
        harv = (harv_raw[0], harv_raw[1])

    cargo_raw = item[9] if n > 9 else None
    cargo = (None, None) if cargo_raw is None else (cargo_raw[0], cargo_raw[1])

    orders_raw = item[10] if n > 10 else None
    if orders_raw == 0:
        orders = []
    elif orders_raw is None:
        orders = None
    else:
        orders = [_decode_order(o) for o in orders_raw]

    omitted_orders = (item[11] if n > 11 else None) or 0
    passengers_raw = item[12] if n > 12 else None
    passengers = list(passengers_raw) if passengers_raw else []
    omitted_passengers = (item[13] if n > 13 else None) or 0
    container_tag = item[14] if n > 14 else None

    pos_raw = item[15] if n > 15 else None
    if pos_raw is not None:
        position = {
            "x": pos_raw[0],
            "y": pos_raw[1],
            "z": pos_raw[2] if len(pos_raw) > 2 else None,
        }
    elif pos_is_none or unit_row is None:
        position = None
    else:
        position = {"x": unit_row[3], "y": unit_row[4], "z": unit_row[5]}

    return {
        "tag": tag,
        "player_id": player_id,
        "type_id": type_id,
        "name": name,
        "is_structure": is_structure,
        "health": v[0],
        "health_max": v[1],
        "build_progress": bp,
        "loaded": loaded,
        "vitals": {
            "health": v[0],
            "health_max": v[1],
            "shield": v[2],
            "shield_max": v[3],
            "energy": v[4],
            "energy_max": v[5],
        },
        "position": position,
        "upgrades": {"attack": upg[0], "armor": upg[1], "shield": upg[2]},
        "assigned_harvesters": harv[0],
        "ideal_harvesters": harv[1],
        "cargo_taken": cargo[0],
        "cargo_max": cargo[1],
        "flying": flying,
        "burrowed": burrowed,
        "hallucination": hallucination,
        "cloaked": cloaked,
        "detected": detected,
        "orders": orders,
        "omitted_orders": omitted_orders,
        "passengers": passengers,
        "omitted_passengers": omitted_passengers,
        "container_tag": container_tag,
        "can_focus": can_focus,
        "focus_source": ("transport" if focus_transport else "unit")
        if can_focus
        else None,
    }


def decode_chunk_frames(
    chunk: EncodedChunk | bytes | bytearray | memoryview | dict,
    *,
    type_names: dict[int, str] | None = None,
) -> list[dict]:
    if isinstance(chunk, EncodedChunk):
        chunk = decode_binary_chunk(chunk.payload, type_names=type_names)
    elif isinstance(chunk, (bytes, bytearray, memoryview)):
        chunk = decode_binary_chunk(chunk, type_names=type_names)
    units_map: dict[str, list] = {}
    details_map: dict[str, object] = {}
    creep = None
    activity = None
    out = []
    for raw in chunk["frames"]:
        if "units" in raw:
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
        elif activity is not None:
            activity = {
                **activity,
                "game_loop": raw["game_loop"],
                "frame_id": raw["frame_id"],
            }

        if "details" in raw:
            details_map = {
                (d["tag"] if isinstance(d, dict) else d[0]): d for d in raw["details"]
            }
        else:
            delta = raw["details_delta"]
            for tag in delta["del"]:
                details_map.pop(tag, None)
            for item in delta["set"]:
                details_map[item["tag"] if isinstance(item, dict) else item[0]] = item

        out.append(
            {
                "frame_id": raw["frame_id"],
                "game_loop": raw["game_loop"],
                "units": list(units_map.values()),
                "omitted_units": raw.get("omitted_units", 0),
                "creep_available": bool(raw.get("creep_available", False)),
                "creep": creep,
                "activity": activity,
                "details_available": bool(raw.get("details_available", False)),
                "details_error": raw.get("details_error"),
                "omitted_details": raw.get("omitted_details", 0),
                "details": [
                    decode_compact_detail(item, units_map.get(tag), type_names)
                    for tag, item in details_map.items()
                ],
            }
        )
    return out


def replay_panels_at(replay_export: dict | None, loop: int, frame_id: int, activity):
    if replay_export is None:
        return None
    participants = replay_export.get("participants") or []
    timelines = replay_export.get("timelines") or {}
    players = []
    for p in participants:
        samples = timelines.get(str(p["id"])) or []
        chosen = None
        lo, hi = 0, len(samples)
        while lo < hi:
            mid = (lo + hi) // 2
            if samples[mid]["sample_loop"] <= loop:
                lo = mid + 1
            else:
                hi = mid
        if lo > 0:
            chosen = {
                **samples[lo - 1],
                "age_loops": loop - samples[lo - 1]["sample_loop"],
            }
        players.append({**p, "stats": chosen})
    recent = None
    if replay_export.get("deaths_available"):
        deaths = replay_export.get("deaths") or []
        counts = Counter(
            (owner, name)
            for d_loop, owner, name in deaths
            if loop - 336 < d_loop <= loop
        )
        recent = [
            {"player_id": owner, "name": name, "count": count}
            for (owner, name), count in sorted(counts.items())
        ]
    chat_all = replay_export.get("chat")
    chat, omitted = None, 0
    if chat_all is not None:
        up_to = [c for c in chat_all if c["game_loop"] <= loop]
        omitted = max(0, len(up_to) - 128)
        chat = up_to[-128:]
    return {
        "game_loop": loop,
        "tracker_available": bool(replay_export.get("tracker_available")),
        "error": replay_export.get("error"),
        "players": players,
        "recent_deaths": recent,
        "chat": chat,
        "chat_omitted": omitted,
        "frame_id": frame_id,
        "activity": activity,
        "timing": "capture_boundary",
    }
