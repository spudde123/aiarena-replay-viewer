"""Binary columnar chunk encoding (`SC2C` v2), delta chunk builder, and clip slicing."""

import base64
from bisect import bisect_right
from dataclasses import dataclass
from typing import Any

import numpy as np

TIMELINE_VERSION = 2
CHUNK_LOOPS = 336  # ~15 game seconds per self-contained chunk
CHUNK_MAGIC = b"SC2C"
CHUNK_FORMAT_VERSION = 2
NUM_STREAMS = 26
MAX_GRID_DIM = 1024
MAX_GRID_CELLS = MAX_GRID_DIM * MAX_GRID_DIM

_SYNC = object()


@dataclass(frozen=True)
class EncodedChunk:
    """Self-contained binary columnar chunk produced by ChunkBuilder.finish()."""

    index: int
    start_loop: int
    end_loop: int
    frame_count: int
    first_frame_id: int
    last_frame_id: int
    payload: bytes


def _r3(value: float | None) -> float | int | None:
    if value is None:
        return None
    r = round(value, 3)
    return int(r) if r == int(r) else r


def _to_milli(value: float | None) -> int | None:
    if value is None:
        return None
    return round(value * 1000)


def _from_milli(n: int) -> int | float:
    return n // 1000 if n % 1000 == 0 else n / 1000


def _to_facing(value: float | None) -> int | None:
    if value is None:
        return None
    return round(value * 10000)


def _from_facing(n: int) -> int | float:
    return n // 10000 if n % 10000 == 0 else n / 10000


def _tri_encode(value: bool | None) -> int:
    return 0 if value is None else (2 if value else 1)


def _trim_trailing(values: list) -> list:
    while len(values) > 7 and values[-1] is None:
        values.pop()
    return values


def _encode_uvarint(buf: bytearray, n: int) -> None:
    if n < 0:
        raise ValueError(f"Expected non-negative varint, got {n}")
    while n >= 0x80:
        buf.append((n & 0x7F) | 0x80)
        n >>= 7
    buf.append(n)


def _encode_svarint(buf: bytearray, n: int) -> None:
    u = (n << 1) if n >= 0 else ((-n) << 1) - 1
    _encode_uvarint(buf, u)


class _Reader:
    __slots__ = ("data", "pos", "end")

    def __init__(self, data: bytes | memoryview, pos: int = 0, end: int | None = None):
        self.data = data
        self.pos = pos
        self.end = len(data) if end is None else end

    def read_u8(self) -> int:
        if self.pos >= self.end:
            raise ValueError("Truncated binary chunk")
        val = self.data[self.pos]
        self.pos += 1
        return val

    def read_bytes(self, n: int) -> bytes:
        if n < 0 or self.pos + n > self.end:
            raise ValueError("Truncated binary chunk")
        out = bytes(self.data[self.pos : self.pos + n])
        self.pos += n
        return out

    def read_uvarint(self) -> int:
        val = 0
        shift = 0
        data = self.data
        end = self.end
        pos = self.pos
        while True:
            if pos >= end or shift > 70:
                raise ValueError("Truncated or invalid varint in binary chunk")
            b = data[pos]
            pos += 1
            val |= (b & 0x7F) << shift
            if not (b & 0x80):
                self.pos = pos
                return val
            shift += 7

    def read_svarint(self) -> int:
        u = self.read_uvarint()
        return (u >> 1) if (u & 1) == 0 else -((u + 1) >> 1)


def _pack_grid_bits(grid) -> tuple[int, int, bytes]:
    bits = (np.frombuffer(grid.data, dtype=np.uint8) != 0).astype(np.uint8)
    packed = np.packbits(bits, bitorder="big").tobytes()
    return grid.width, grid.height, packed


def _write_opt_int_tuple(buf: bytearray, val: tuple | None, default_zero: tuple | None):
    if val is None:
        buf.append(0)
        return
    if default_zero is not None and val == default_zero:
        buf.append(1)
        return
    buf.append(2)
    for item in val:
        _encode_uvarint(buf, 0 if item is None else item + 1)


def _read_opt_int_tuple(
    reader: _Reader, length: int, default_zero: tuple | None
) -> tuple | None:
    tag = reader.read_u8()
    if tag == 0:
        return None
    if tag == 1:
        if default_zero is None:
            raise ValueError("Invalid optional tuple tag")
        return default_zero
    if tag != 2:
        raise ValueError("Invalid optional tuple tag")
    out = []
    for _ in range(length):
        v = reader.read_uvarint()
        out.append(None if v == 0 else v - 1)
    return tuple(out)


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


def _norm_unit_row(row) -> tuple:
    return (
        row[1],  # 0: type_id
        row[2],  # 1: owner_id
        _to_milli(row[3]),  # 2: x
        _to_milli(row[4]),  # 3: y
        _to_milli(row[5]),  # 4: z
        _to_milli(row[6]),  # 5: radius
        _to_facing(row[7]),  # 6: facing
        _to_milli(row[8]),  # 7: hp
        _to_milli(row[9]),  # 8: build
        row[10],  # 9: flags
        _to_milli(row[11]),  # 10: cd
    )


def _denorm_unit_row(tag: str, u: tuple | list) -> list:
    return [
        tag,
        u[0],
        u[1],
        _from_milli(u[2]),
        _from_milli(u[3]),
        _from_milli(u[4]),
        _from_milli(u[5]),
        None if u[6] is None else _from_facing(u[6]),
        None if u[7] is None else _from_milli(u[7]),
        None if u[8] is None else _from_milli(u[8]),
        u[9],
        None if u[10] is None else _from_milli(u[10]),
    ]


def _product_kind_flags(kind: str, is_structure: bool | None) -> int:
    kf = 1 if kind == "research" else 0
    if is_structure is False:
        kf |= 1 << 1
    elif is_structure is True:
        kf |= 2 << 1
    return kf


def _decode_product_kind_flags(kf: int) -> tuple[str, bool | None]:
    kind = "research" if (kf & 1) else "unit"
    sbits = (kf >> 1) & 3
    if sbits == 0:
        is_struct = None
    elif sbits == 1:
        is_struct = False
    elif sbits == 2:
        is_struct = True
    else:
        raise ValueError("Invalid product is_structure bits")
    return kind, is_struct


def _encode_vitals_code(vitals: tuple[int | None, ...], buf: bytearray) -> None:
    code = 0
    for k in range(6):
        v = vitals[k]
        if v is None:
            c = 0
        elif v == 0:
            c = 1
        else:
            c = 2
        code |= c << (2 * k)
    _encode_uvarint(buf, code)
    for k in range(6):
        v = vitals[k]
        if v is not None and v != 0:
            _encode_uvarint(buf, v)


def _decode_vitals_code(reader: _Reader) -> list[int | None]:
    code = reader.read_uvarint()
    out: list[int | None] = []
    for k in range(6):
        c = (code >> (2 * k)) & 3
        if c == 0:
            out.append(None)
        elif c == 1:
            out.append(0)
        elif c == 2:
            out.append(reader.read_uvarint())
        else:
            raise ValueError("Invalid vitals code")
    return out


def encode_binary_chunk(
    index: int,
    start_loop: int,
    end_loop: int,
    frames: list[dict],
    *,
    type_names: dict[int, str] | None = None,
) -> bytes:
    """Encode a list of captured frame dicts into a self-contained SC2C v2 payload.

    Each frame dict contains:
      frame_id, game_loop, omitted_units, omitted_details,
      creep_available, creep_packed (None or (w, h, bytes)),
      details_available, details_error,
      units (dict[str, tuple]),
      details (dict[str, tuple] where tuples are compact-v1 16-element rows or trimmed),
      activity (None or Activity dataclass or public dict)
    """
    if not frames:
        raise ValueError("Cannot encode an empty chunk")

    str_table: list[str] = []
    str_to_idx: dict[str, int] = {}

    def intern_str(s: str) -> int:
        idx = str_to_idx.get(s)
        if idx is None:
            idx = len(str_table)
            str_table.append(s)
            str_to_idx[s] = idx
        return idx

    prod_table: list[tuple[int, int, int]] = []
    prod_to_idx: dict[tuple[int, int, int], int] = {}

    def intern_prod(pid: int, name: str, kind: str, is_structure: bool | None) -> int:
        key = (pid, intern_str(name), _product_kind_flags(kind, is_structure))
        idx = prod_to_idx.get(key)
        if idx is None:
            idx = len(prod_table)
            prod_table.append(key)
            prod_to_idx[key] = idx
        return idx

    ab_table: list[tuple[int, int, int]] = []
    ab_to_idx: dict[tuple[int, int, int], int] = {}

    def intern_ability(aid: int, name: str, prod_raw) -> int:
        if prod_raw is None:
            pidx_p1 = 0
        else:
            pidx_p1 = (
                intern_prod(prod_raw[0], prod_raw[1], prod_raw[2], prod_raw[3]) + 1
            )
        key = (aid, intern_str(name), pidx_p1)
        idx = ab_to_idx.get(key)
        if idx is None:
            idx = len(ab_table)
            ab_table.append(key)
            ab_to_idx[key] = idx
        return idx

    # Collect all unit tags referenced anywhere in the chunk.
    tag_set: set[str] = set()
    for fr in frames:
        tag_set.update(fr["units"].keys())
        for tag, d in fr["details"].items():
            tag_set.add(tag)
            n = len(d)
            if n > 10 and isinstance(d[10], (list, tuple)):
                for o in d[10]:
                    if len(o) > 4 and o[4]:
                        tag_set.add(o[4])
            if n > 12 and d[12]:
                for p in d[12]:
                    tag_set.add(p)
            if n > 14 and d[14]:
                tag_set.add(d[14])

    sorted_tags = sorted(tag_set, key=int)
    tag_to_id = {t: i for i, t in enumerate(sorted_tags)}

    # Allocate streams S0..S25
    s_strings = bytearray()
    s_products = bytearray()
    s_abilities = bytearray()
    s_tags = bytearray()
    s_frames_meta = bytearray()
    s_u_del = bytearray()
    s_u_add = bytearray()
    s_u_upd_id = bytearray()
    s_u_upd_mask = bytearray()
    s_u_dx = bytearray()
    s_u_dy = bytearray()
    s_u_dz = bytearray()
    s_u_df = bytearray()
    s_u_dhp = bytearray()
    s_u_dbp = bytearray()
    s_u_dcd = bytearray()
    s_u_other = bytearray()
    s_d_del = bytearray()
    s_d_add = bytearray()
    s_d_upd_id = bytearray()
    s_d_upd_mask = bytearray()
    s_d_vitals = bytearray()
    s_d_orders = bytearray()
    s_d_other = bytearray()
    s_activity = bytearray()
    s_creep = bytearray()

    # S3: tags (delta-encoded strictly ascending uint64)
    _encode_uvarint(s_tags, len(sorted_tags))
    prev_tag_int = 0
    for t in sorted_tags:
        ti = int(t)
        _encode_uvarint(s_tags, ti - prev_tag_int)
        prev_tag_int = ti

    def write_orders(orders_norm: tuple | None) -> None:
        if orders_norm is None:
            s_d_orders.append(255)
            return
        if len(orders_norm) > 254:
            raise ValueError("Too many orders for SC2C v2 encoding")
        s_d_orders.append(len(orders_norm))
        for ab_idx, prog_m, tid, tname_enc, tpos_enc in orders_norm:
            omask = 0
            if prog_m is not None:
                omask |= 1
            if tid is not None:
                omask |= 2
            if tname_enc is _SYNC:
                pass
            elif tname_enc is None:
                if tid is not None:
                    omask |= 64
            else:
                omask |= 4
            if tpos_enc is _SYNC:
                pass
            elif tpos_enc is None:
                if tid is not None:
                    omask |= 32
            else:
                omask |= 8
                if tpos_enc[2] is not None:
                    omask |= 16
            s_d_orders.append(omask)
            _encode_uvarint(s_d_orders, ab_idx)
            if prog_m is not None:
                _encode_uvarint(s_d_orders, prog_m)
            if tid is not None:
                _encode_uvarint(s_d_orders, tid)
            if isinstance(tname_enc, int):
                _encode_uvarint(s_d_orders, tname_enc)
            if isinstance(tpos_enc, tuple):
                _encode_svarint(s_d_orders, tpos_enc[0])
                _encode_svarint(s_d_orders, tpos_enc[1])
                if tpos_enc[2] is not None:
                    _encode_svarint(s_d_orders, tpos_enc[2])

    def normalize_detail(d: tuple, uid: int, cur_u: dict[int, tuple]) -> tuple:
        n = len(d)
        u = cur_u.get(uid)
        player_id = _SYNC if (u is not None and d[1] == u[1]) else d[1]
        type_id = _SYNC if (u is not None and d[2] == u[0]) else d[2]
        name_idx = None if d[3] is None else intern_str(d[3])
        vitals = tuple(_to_milli(x) for x in d[4])
        bp_m = _to_milli(d[5])
        bp = _SYNC if (u is not None and bp_m == u[8]) else bp_m
        flags = d[6]
        upg_raw = d[7] if n > 7 else None
        if upg_raw == 0:
            upgrades = (0, 0, 0)
        elif upg_raw is None:
            upgrades = None
        else:
            upgrades = tuple(upg_raw)
        harv_raw = d[8] if n > 8 else None
        if harv_raw == 0:
            harvesters = (0, 0)
        elif harv_raw is None:
            harvesters = None
        else:
            harvesters = tuple(harv_raw)
        cargo_raw = d[9] if n > 9 else None
        cargo = None if cargo_raw is None else tuple(cargo_raw)
        ord_raw = d[10] if n > 10 else None
        if ord_raw is None:
            orders = None
        elif ord_raw == 0:
            orders = ()
        else:
            norm_ords = []
            for o in ord_raw:
                on = len(o)
                ab_idx = intern_ability(o[0], o[1], o[3] if on > 3 else None)
                prog_m = _to_milli(o[2]) if on > 2 and o[2] is not None else None
                ttag = o[4] if on > 4 else None
                tid = tag_to_id[ttag] if ttag else None
                tname = o[5] if on > 5 else None
                tpos_raw = o[6] if on > 6 else None
                tpos_m = (
                    (
                        _to_milli(tpos_raw[0]),
                        _to_milli(tpos_raw[1]),
                        _to_milli(tpos_raw[2])
                        if len(tpos_raw) > 2 and tpos_raw[2] is not None
                        else None,
                    )
                    if tpos_raw is not None
                    else None
                )
                tu = cur_u.get(tid) if tid is not None else None
                if tid is not None and tu is not None and tpos_m is not None:
                    if tpos_m[0] == tu[2] and tpos_m[1] == tu[3] and tpos_m[2] == tu[4]:
                        tpos_enc: Any = _SYNC
                    else:
                        tpos_enc = tpos_m
                else:
                    tpos_enc = tpos_m
                if tid is not None and tu is not None and tname is not None:
                    if type_names is not None and type_names.get(tu[0]) == tname:
                        tname_enc: Any = _SYNC
                    else:
                        tname_enc = intern_str(tname)
                else:
                    tname_enc = None if tname is None else intern_str(tname)
                norm_ords.append((ab_idx, prog_m, tid, tname_enc, tpos_enc))
            orders = tuple(norm_ords)
        omitted_orders = (d[11] if n > 11 else None) or 0
        pass_raw = d[12] if n > 12 else None
        passengers = tuple(tag_to_id[p] for p in pass_raw) if pass_raw else ()
        omitted_passengers = (d[13] if n > 13 else None) or 0
        cont_raw = d[14] if n > 14 else None
        container_id = tag_to_id[cont_raw] if cont_raw else None
        pos_raw = d[15] if n > 15 else None
        explicit_pos = (
            (
                _to_milli(pos_raw[0]),
                _to_milli(pos_raw[1]),
                _to_milli(pos_raw[2])
                if len(pos_raw) > 2 and pos_raw[2] is not None
                else None,
            )
            if pos_raw is not None
            else None
        )
        return (
            player_id,  # 0
            type_id,  # 1
            name_idx,  # 2
            vitals,  # 3
            bp,  # 4
            flags,  # 5
            upgrades,  # 6
            harvesters,  # 7
            cargo,  # 8
            orders,  # 9
            omitted_orders,  # 10
            passengers,  # 11
            omitted_passengers,  # 12
            container_id,  # 13
            explicit_pos,  # 14
        )

    def normalize_activity(act) -> tuple | None:
        if act is None:
            return None
        if isinstance(act, dict):
            avail = bool(act.get("available"))
            err = act.get("error")
            err_idx = None if err is None else intern_str(err)
            if not avail:
                return (False, err_idx, (), (), 0, 0, 0)
            prod = {}
            for g in act.get("production") or ():
                pidx = intern_prod(g["id"], g["name"], g["kind"], g["is_structure"])
                bars = tuple(_to_milli(p) for p in g.get("progress") or ())
                prod[(g["player_id"], pidx)] = (
                    g["count"],
                    bars,
                    g.get("unknown_progress", 0),
                )
            inv = {}
            for g in act.get("inventory") or ():
                pidx = intern_prod(g["id"], g["name"], g["kind"], g["is_structure"])
                inv[(g["player_id"], pidx)] = (g["ready"], g["pending"])
            return (
                True,
                err_idx,
                tuple(sorted(prod.items())),
                tuple(sorted(inv.items())),
                act.get("omitted_production", 0),
                act.get("omitted_inventory", 0),
                act.get("unresolved_orders", 0),
            )
        # Activity dataclass
        err_idx = None if act.error is None else intern_str(act.error)
        if not act.available:
            return (False, err_idx, (), (), 0, 0, 0)
        prod = {}
        for g in act.production:
            p = g.product
            pidx = intern_prod(p.id, p.name, p.kind, p.is_structure)
            bars = tuple(_to_milli(x) for x in g.progress)
            prod[(g.player_id, pidx)] = (g.count, bars, g.unknown_progress)
        inv = {}
        for g in act.inventory:
            p = g.product
            pidx = intern_prod(p.id, p.name, p.kind, p.is_structure)
            inv[(g.player_id, pidx)] = (g.ready, g.pending)
        return (
            True,
            err_idx,
            tuple(sorted(prod.items())),
            tuple(sorted(inv.items())),
            act.omitted_production,
            act.omitted_inventory,
            act.unresolved_orders,
        )

    def write_activity(cur_act: tuple | None, prev_act: tuple | None) -> None:
        if cur_act is None:
            s_activity.append(0)
            return
        if not cur_act[0]:
            s_activity.append(1)
            _encode_uvarint(s_activity, 0 if cur_act[1] is None else cur_act[1] + 1)
            return
        is_delta = prev_act is not None and prev_act[0]
        s_activity.append(3 if is_delta else 2)
        mflags = (
            (1 if cur_act[1] is not None else 0)
            | (2 if cur_act[4] else 0)
            | (4 if cur_act[5] else 0)
            | (8 if cur_act[6] else 0)
        )
        s_activity.append(mflags)
        if cur_act[1] is not None:
            _encode_uvarint(s_activity, cur_act[1])
        if mflags & 2:
            _encode_uvarint(s_activity, cur_act[4])
        if mflags & 4:
            _encode_uvarint(s_activity, cur_act[5])
        if mflags & 8:
            _encode_uvarint(s_activity, cur_act[6])
        cur_p = dict(cur_act[2])
        cur_i = dict(cur_act[3])
        if prev_act is not None and prev_act[0]:
            prev_p = dict(prev_act[2])
            p_del = [k for k in prev_p if k not in cur_p]
            p_set = [(k, v) for k, v in cur_p.items() if prev_p.get(k) != v]
            _encode_uvarint(s_activity, len(p_del))
            for pid, pidx in p_del:
                _encode_uvarint(s_activity, pid)
                _encode_uvarint(s_activity, pidx)
        else:
            p_set = list(cur_p.items())
        _encode_uvarint(s_activity, len(p_set))
        for (pid, pidx), (count, bars, unknown) in p_set:
            _encode_uvarint(s_activity, pid)
            _encode_uvarint(s_activity, pidx)
            _encode_uvarint(s_activity, count)
            if len(bars) > 255:
                raise ValueError("Too many progress bars in activity")
            s_activity.append(len(bars))
            for pr in bars:
                _encode_uvarint(s_activity, pr)
            _encode_uvarint(s_activity, unknown)
        if prev_act is not None and prev_act[0]:
            prev_i = dict(prev_act[3])
            i_del = [k for k in prev_i if k not in cur_i]
            i_set = [(k, v) for k, v in cur_i.items() if prev_i.get(k) != v]
            _encode_uvarint(s_activity, len(i_del))
            for pid, pidx in i_del:
                _encode_uvarint(s_activity, pid)
                _encode_uvarint(s_activity, pidx)
        else:
            i_set = list(cur_i.items())
        _encode_uvarint(s_activity, len(i_set))
        for (pid, pidx), (ready, pending) in i_set:
            _encode_uvarint(s_activity, pid)
            _encode_uvarint(s_activity, pidx)
            _encode_uvarint(s_activity, ready)
            _encode_uvarint(s_activity, pending)

    prev_frame_id = 0
    prev_game_loop = start_loop
    prev_effects = ()
    has_effects = False
    prev_u: dict[int, tuple] = {}
    prev_vel: dict[int, tuple[int, int]] = {}
    prev_d: dict[int, tuple] = {}
    prev_act: tuple | None = None
    prev_creep: tuple[int, int, bytes] | None = None

    for fi, fr in enumerate(frames):
        fid = fr["frame_id"]
        loop = fr["game_loop"]
        _encode_svarint(s_frames_meta, fid - prev_frame_id)
        _encode_svarint(s_frames_meta, loop - prev_game_loop)
        prev_frame_id = fid
        prev_game_loop = loop

        creep_avail = bool(fr["creep_available"])
        creep_packed: tuple[int, int, bytes] | None = fr["creep_packed"]
        creep_changed = False
        if not creep_avail:
            prev_creep = None
        elif creep_packed is not None and creep_packed != prev_creep:
            creep_changed = True
            w, h, packed = creep_packed
            if prev_creep is not None and prev_creep[0] == w and prev_creep[1] == h:
                s_creep.append(1)
                xor = np.bitwise_xor(
                    np.frombuffer(packed, dtype=np.uint8),
                    np.frombuffer(prev_creep[2], dtype=np.uint8),
                )
                s_creep.extend(xor.tobytes())
            else:
                s_creep.append(0)
                _encode_uvarint(s_creep, w)
                _encode_uvarint(s_creep, h)
                s_creep.extend(packed)
            prev_creep = creep_packed

        details_avail = bool(fr["details_available"])
        details_error = fr["details_error"]
        omitted_units = fr["omitted_units"]
        omitted_details = fr["omitted_details"]
        has_err = details_error is not None
        has_omit = bool(omitted_units or omitted_details)

        cur_act = normalize_activity(fr["activity"])
        act_changed = fi == 0 or cur_act != prev_act
        if act_changed:
            write_activity(cur_act, prev_act if fi > 0 else None)
            prev_act = cur_act

        effects = fr.get("effects", ())
        mflags = (
            (64 if effects != prev_effects else 0)
            | (1 if creep_avail else 0)
            | (2 if creep_changed else 0)
            | (4 if details_avail else 0)
            | (8 if has_err else 0)
            | (16 if has_omit else 0)
            | (32 if act_changed else 0)
        )
        s_frames_meta.append(mflags)
        if effects != prev_effects:
            has_effects = True
            prev_effects = effects
            _encode_uvarint(s_frames_meta, len(effects))
            for kind, owner, x, y, radius in effects:
                _encode_uvarint(s_frames_meta, kind)
                _encode_svarint(s_frames_meta, owner)
                for value in (x, y, radius):
                    _encode_svarint(s_frames_meta, round(value * 1000))
        if has_err:
            _encode_uvarint(s_frames_meta, intern_str(details_error))
        if has_omit:
            _encode_uvarint(s_frames_meta, omitted_units)
            _encode_uvarint(s_frames_meta, omitted_details)

        # Units
        cur_u = {tag_to_id[t]: _norm_unit_row(r) for t, r in fr["units"].items()}
        if fi > 0:
            dels = sorted(i for i in prev_u if i not in cur_u)
            _encode_uvarint(s_u_del, len(dels))
            p = 0
            for i in dels:
                _encode_uvarint(s_u_del, i - p)
                p = i

        adds = []
        upds = []
        for i in sorted(cur_u):
            row = cur_u[i]
            old = prev_u.get(i)
            if old is None:
                adds.append((i, row))
            elif old != row:
                upds.append((i, old, row))

        _encode_uvarint(s_u_add, len(adds))
        p = 0
        for i, row in adds:
            _encode_uvarint(s_u_add, i - p)
            p = i
            _encode_uvarint(s_u_add, row[0])
            _encode_uvarint(s_u_add, row[1])
            _encode_svarint(s_u_add, row[2])
            _encode_svarint(s_u_add, row[3])
            _encode_svarint(s_u_add, row[4])
            _encode_uvarint(s_u_add, row[5])
            _encode_uvarint(s_u_add, row[9])
            null_mask = (
                (1 if row[6] is None else 0)
                | (2 if row[7] is None else 0)
                | (4 if row[8] is None else 0)
                | (8 if row[10] is None else 0)
            )
            s_u_add.append(null_mask)
            if row[6] is not None:
                _encode_svarint(s_u_add, row[6])
            if row[7] is not None:
                _encode_uvarint(s_u_add, row[7])
            if row[8] is not None:
                _encode_uvarint(s_u_add, row[8])
            if row[10] is not None:
                _encode_uvarint(s_u_add, row[10])

        cur_vel: dict[int, tuple[int, int]] = {}
        if fi > 0:
            _encode_uvarint(s_u_upd_id, len(upds))
            p = 0
            for i, old, row in upds:
                _encode_uvarint(s_u_upd_id, i - p)
                p = i
                dx = row[2] - old[2]
                dy = row[3] - old[3]
                dz = row[4] - old[4]
                fac_null_chg = (old[6] is None) != (row[6] is None)
                hp_null_chg = (old[7] is None) != (row[7] is None)
                bp_null_chg = (old[8] is None) != (row[8] is None)
                cd_null_chg = (old[10] is None) != (row[10] is None)
                fac_lin = (
                    (not fac_null_chg) and (old[6] is not None) and (row[6] != old[6])
                )
                hp_lin = (
                    (not hp_null_chg) and (old[7] is not None) and (row[7] != old[7])
                )
                bp_lin = (
                    (not bp_null_chg) and (old[8] is not None) and (row[8] != old[8])
                )
                cd_lin = (
                    (not cd_null_chg) and (old[10] is not None) and (row[10] != old[10])
                )
                submask = (
                    (1 if row[0] != old[0] else 0)
                    | (2 if row[1] != old[1] else 0)
                    | (4 if row[5] != old[5] else 0)
                    | (8 if row[9] != old[9] else 0)
                    | (16 if fac_null_chg else 0)
                    | (32 if hp_null_chg else 0)
                    | (64 if bp_null_chg else 0)
                    | (128 if cd_null_chg else 0)
                )
                mask = (
                    (1 if dx else 0)
                    | (2 if dy else 0)
                    | (4 if dz else 0)
                    | (8 if fac_lin else 0)
                    | (16 if hp_lin else 0)
                    | (32 if bp_lin else 0)
                    | (64 if cd_lin else 0)
                    | (128 if submask else 0)
                )
                s_u_upd_mask.append(mask)
                if mask & 3:
                    pvx, pvy = prev_vel.get(i, (0, 0))
                    if mask & 1:
                        _encode_svarint(s_u_dx, dx - pvx)
                    if mask & 2:
                        _encode_svarint(s_u_dy, dy - pvy)
                    cur_vel[i] = (dx, dy)
                if mask & 4:
                    _encode_svarint(s_u_dz, dz)
                if mask & 8:
                    _encode_svarint(s_u_df, row[6] - old[6])
                if mask & 16:
                    _encode_svarint(s_u_dhp, row[7] - old[7])
                if mask & 32:
                    _encode_svarint(s_u_dbp, row[8] - old[8])
                if mask & 64:
                    _encode_svarint(s_u_dcd, row[10] - old[10])
                if mask & 128:
                    s_u_other.append(submask)
                    if submask & 1:
                        _encode_uvarint(s_u_other, row[0])
                    if submask & 2:
                        _encode_uvarint(s_u_other, row[1])
                    if submask & 4:
                        _encode_uvarint(s_u_other, row[5])
                    if submask & 8:
                        _encode_uvarint(s_u_other, row[9])
                    if submask & 16:
                        if row[6] is None:
                            s_u_other.append(0)
                        else:
                            s_u_other.append(1)
                            _encode_svarint(s_u_other, row[6])
                    if submask & 32:
                        if row[7] is None:
                            s_u_other.append(0)
                        else:
                            s_u_other.append(1)
                            _encode_uvarint(s_u_other, row[7])
                    if submask & 64:
                        if row[8] is None:
                            s_u_other.append(0)
                        else:
                            s_u_other.append(1)
                            _encode_uvarint(s_u_other, row[8])
                    if submask & 128:
                        if row[10] is None:
                            s_u_other.append(0)
                        else:
                            s_u_other.append(1)
                            _encode_uvarint(s_u_other, row[10])
        prev_vel = cur_vel
        prev_u = cur_u

        # Details
        cur_d = {
            tag_to_id[t]: normalize_detail(d, tag_to_id[t], cur_u)
            for t, d in fr["details"].items()
        }
        if fi > 0:
            ddels = sorted(i for i in prev_d if i not in cur_d)
            _encode_uvarint(s_d_del, len(ddels))
            p = 0
            for i in ddels:
                _encode_uvarint(s_d_del, i - p)
                p = i

        dadds = []
        dupds = []
        for i in sorted(cur_d):
            row = cur_d[i]
            old = prev_d.get(i)
            if old is None:
                dadds.append((i, row))
            elif old != row:
                dupds.append((i, old, row))

        _encode_uvarint(s_d_add, len(dadds))
        p = 0
        for i, row in dadds:
            _encode_uvarint(s_d_add, i - p)
            p = i
            pmask = (
                (1 if row[0] is not _SYNC else 0)
                | (2 if row[1] is not _SYNC else 0)
                | (4 if row[2] is not None else 0)
                | (8 if row[4] is not _SYNC else 0)
                | (16 if row[6] != (0, 0, 0) else 0)
                | (32 if row[7] != (0, 0) else 0)
                | (64 if row[8] is not None else 0)
                | (128 if row[9] != () else 0)
                | (256 if row[10] != 0 else 0)
                | (512 if row[11] else 0)
                | (1024 if row[12] != 0 else 0)
                | (2048 if row[13] is not None else 0)
                | (4096 if row[14] is not None else 0)
            )
            _encode_uvarint(s_d_add, pmask)
            if pmask & 1:
                _encode_uvarint(s_d_add, row[0])
            if pmask & 2:
                _encode_uvarint(s_d_add, row[1])
            if pmask & 4:
                _encode_uvarint(s_d_add, row[2])
            if pmask & 8:
                _encode_uvarint(s_d_add, 0 if row[4] is None else row[4] + 1)
            if pmask & 16:
                _write_opt_int_tuple(s_d_add, row[6], None)
            if pmask & 32:
                _write_opt_int_tuple(s_d_add, row[7], None)
            if pmask & 64:
                for x in row[8]:
                    _encode_uvarint(s_d_add, 0 if x is None else x + 1)
            if pmask & 128:
                write_orders(row[9])
            if pmask & 256:
                _encode_uvarint(s_d_add, row[10])
            if pmask & 512:
                _encode_uvarint(s_d_add, len(row[11]))
                for pid_ in row[11]:
                    _encode_uvarint(s_d_add, pid_)
            if pmask & 1024:
                _encode_uvarint(s_d_add, row[12])
            if pmask & 2048:
                _encode_uvarint(s_d_add, row[13])
            if pmask & 4096:
                ep = row[14]
                s_d_add.append(1 if ep[2] is not None else 0)
                _encode_svarint(s_d_add, ep[0])
                _encode_svarint(s_d_add, ep[1])
                if ep[2] is not None:
                    _encode_svarint(s_d_add, ep[2])
            _encode_uvarint(s_d_add, row[5])
            _encode_vitals_code(row[3], s_d_add)

        if fi > 0:
            _encode_uvarint(s_d_upd_id, len(dupds))
            p = 0
            for i, old, row in dupds:
                _encode_uvarint(s_d_upd_id, i - p)
                p = i
                submask = (
                    (1 if row[0] != old[0] else 0)
                    | (2 if row[1] != old[1] else 0)
                    | (4 if row[2] != old[2] else 0)
                    | (8 if row[10] != old[10] else 0)
                    | (16 if row[11] != old[11] else 0)
                    | (32 if row[12] != old[12] else 0)
                    | (64 if row[13] != old[13] else 0)
                    | (128 if row[14] != old[14] else 0)
                )
                mask = (
                    (1 if row[3] != old[3] else 0)
                    | (2 if row[9] != old[9] else 0)
                    | (4 if row[4] != old[4] else 0)
                    | (8 if row[5] != old[5] else 0)
                    | (16 if row[7] != old[7] else 0)
                    | (32 if row[6] != old[6] else 0)
                    | (64 if row[8] != old[8] else 0)
                    | (128 if submask else 0)
                )
                s_d_upd_mask.append(mask)
                if mask & 1:
                    vm = 0
                    any_null = False
                    for vi in range(6):
                        if row[3][vi] != old[3][vi]:
                            vm |= 1 << vi
                            if (row[3][vi] is None) != (old[3][vi] is None):
                                any_null = True
                    if any_null:
                        vm |= 64
                    s_d_vitals.append(vm)
                    for vi in range(6):
                        if vm & (1 << vi):
                            if any_null:
                                _encode_uvarint(
                                    s_d_vitals,
                                    0 if row[3][vi] is None else row[3][vi] + 1,
                                )
                            else:
                                _encode_svarint(s_d_vitals, row[3][vi] - old[3][vi])
                if mask & 2:
                    write_orders(row[9])
                if mask & 4:
                    if row[4] is None:
                        _encode_uvarint(s_d_other, 0)
                    elif row[4] is _SYNC:
                        _encode_uvarint(s_d_other, 1)
                    else:
                        _encode_uvarint(s_d_other, row[4] + 2)
                if mask & 8:
                    _encode_uvarint(s_d_other, row[5])
                if mask & 16:
                    _write_opt_int_tuple(s_d_other, row[7], (0, 0))
                if mask & 32:
                    _write_opt_int_tuple(s_d_other, row[6], (0, 0, 0))
                if mask & 64:
                    _write_opt_int_tuple(s_d_other, row[8], None)
                if mask & 128:
                    s_d_other.append(submask)
                    if submask & 1:
                        _encode_uvarint(s_d_other, 0 if row[0] is _SYNC else row[0] + 1)
                    if submask & 2:
                        _encode_uvarint(s_d_other, 0 if row[1] is _SYNC else row[1] + 1)
                    if submask & 4:
                        _encode_uvarint(s_d_other, 0 if row[2] is None else row[2] + 1)
                    if submask & 8:
                        _encode_uvarint(s_d_other, row[10])
                    if submask & 16:
                        _encode_uvarint(s_d_other, len(row[11]))
                        for pid_ in row[11]:
                            _encode_uvarint(s_d_other, pid_)
                    if submask & 32:
                        _encode_uvarint(s_d_other, row[12])
                    if submask & 64:
                        _encode_uvarint(
                            s_d_other, 0 if row[13] is None else row[13] + 1
                        )
                    if submask & 128:
                        ep = row[14]
                        if ep is None:
                            s_d_other.append(0)
                        elif ep[2] is None:
                            s_d_other.append(1)
                            _encode_svarint(s_d_other, ep[0])
                            _encode_svarint(s_d_other, ep[1])
                        else:
                            s_d_other.append(2)
                            _encode_svarint(s_d_other, ep[0])
                            _encode_svarint(s_d_other, ep[1])
                            _encode_svarint(s_d_other, ep[2])
        prev_d = cur_d

    # Finalize table streams S0..S2 now that all strings/products/abilities are interned.
    _encode_uvarint(s_strings, len(str_table))
    for s in str_table:
        b = s.encode("utf-8")
        _encode_uvarint(s_strings, len(b))
        s_strings.extend(b)

    _encode_uvarint(s_products, len(prod_table))
    for pid, name_idx, kf in prod_table:
        _encode_uvarint(s_products, pid)
        _encode_uvarint(s_products, name_idx)
        s_products.append(kf)

    _encode_uvarint(s_abilities, len(ab_table))
    for aid, name_idx, pidx_p1 in ab_table:
        _encode_uvarint(s_abilities, aid)
        _encode_uvarint(s_abilities, name_idx)
        _encode_uvarint(s_abilities, pidx_p1)

    streams = (
        s_strings,
        s_products,
        s_abilities,
        s_tags,
        s_frames_meta,
        s_u_del,
        s_u_add,
        s_u_upd_id,
        s_u_upd_mask,
        s_u_dx,
        s_u_dy,
        s_u_dz,
        s_u_df,
        s_u_dhp,
        s_u_dbp,
        s_u_dcd,
        s_u_other,
        s_d_del,
        s_d_add,
        s_d_upd_id,
        s_d_upd_mask,
        s_d_vitals,
        s_d_orders,
        s_d_other,
        s_activity,
        s_creep,
    )
    out = bytearray(CHUNK_MAGIC)
    out.append(CHUNK_FORMAT_VERSION)
    out.append(int(has_effects))
    _encode_uvarint(out, index)
    _encode_svarint(out, start_loop)
    _encode_svarint(out, end_loop)
    _encode_uvarint(out, len(frames))
    _encode_uvarint(out, NUM_STREAMS)
    for st in streams:
        _encode_uvarint(out, len(st))
    for st in streams:
        out.extend(st)
    return bytes(out)


def decode_binary_chunk(
    payload: bytes | bytearray | memoryview,
    *,
    type_names: dict[int, str] | None = None,
) -> dict:
    """Decode an SC2C v2 binary chunk into a dict with materialized frames."""
    view = memoryview(payload)
    if len(view) < 6 or view[:4].tobytes() != CHUNK_MAGIC:
        raise ValueError("Invalid SC2C chunk magic")
    if view[4] != CHUNK_FORMAT_VERSION:
        raise ValueError(f"Unsupported SC2C chunk version: {view[4]}")
    if view[5] & ~1:
        raise ValueError(f"Unsupported SC2C chunk flags: {view[5]}")

    hdr = _Reader(view, 6)
    chunk_index = hdr.read_uvarint()
    start_loop = hdr.read_svarint()
    end_loop = hdr.read_svarint()
    num_frames = hdr.read_uvarint()
    if num_frames < 1:
        raise ValueError("SC2C chunk must contain at least one frame")
    num_streams = hdr.read_uvarint()
    if num_streams != NUM_STREAMS:
        raise ValueError(f"Unexpected SC2C stream count: {num_streams}")

    lengths = [hdr.read_uvarint() for _ in range(NUM_STREAMS)]
    pos = hdr.pos
    total = pos + sum(lengths)
    if total != len(view):
        raise ValueError("SC2C stream lengths do not match payload size")

    readers = []
    for length in lengths:
        readers.append(_Reader(view, pos, pos + length))
        pos += length

    (
        r_strings,
        r_products,
        r_abilities,
        r_tags,
        r_frames_meta,
        r_u_del,
        r_u_add,
        r_u_upd_id,
        r_u_upd_mask,
        r_u_dx,
        r_u_dy,
        r_u_dz,
        r_u_df,
        r_u_dhp,
        r_u_dbp,
        r_u_dcd,
        r_u_other,
        r_d_del,
        r_d_add,
        r_d_upd_id,
        r_d_upd_mask,
        r_d_vitals,
        r_d_orders,
        r_d_other,
        r_activity,
        r_creep,
    ) = readers

    # S0: strings
    str_count = r_strings.read_uvarint()
    strings = [
        r_strings.read_bytes(r_strings.read_uvarint()).decode("utf-8")
        for _ in range(str_count)
    ]

    def get_str(idx: int) -> str:
        if idx < 0 or idx >= len(strings):
            raise ValueError("Invalid string index in SC2C chunk")
        return strings[idx]

    # S1: products
    prod_count = r_products.read_uvarint()
    products: list[dict] = []
    for _ in range(prod_count):
        pid = r_products.read_uvarint()
        name = get_str(r_products.read_uvarint())
        kind, is_structure = _decode_product_kind_flags(r_products.read_u8())
        products.append(
            {
                "id": pid,
                "name": name,
                "kind": kind,
                "is_structure": is_structure,
            }
        )

    def get_prod(idx: int) -> dict:
        if idx < 0 or idx >= len(products):
            raise ValueError("Invalid product index in SC2C chunk")
        return products[idx]

    # S2: abilities
    ab_count = r_abilities.read_uvarint()
    abilities: list[tuple[int, str, dict | None]] = []
    for _ in range(ab_count):
        aid = r_abilities.read_uvarint()
        name = get_str(r_abilities.read_uvarint())
        pidx_p1 = r_abilities.read_uvarint()
        prod = None if pidx_p1 == 0 else get_prod(pidx_p1 - 1)
        abilities.append((aid, name, prod))

    def get_ab(idx: int) -> tuple[int, str, dict | None]:
        if idx < 0 or idx >= len(abilities):
            raise ValueError("Invalid ability index in SC2C chunk")
        return abilities[idx]

    # S3: tags
    tag_count = r_tags.read_uvarint()
    tags: list[str] = []
    acc = 0
    for i in range(tag_count):
        delta = r_tags.read_uvarint()
        if i > 0 and delta == 0:
            raise ValueError("Tags in SC2C chunk must be strictly ascending")
        acc += delta
        tags.append(str(acc))

    def get_tag(idx: int) -> str:
        if idx < 0 or idx >= len(tags):
            raise ValueError("Invalid tag index in SC2C chunk")
        return tags[idx]

    def read_orders() -> tuple | None:
        count = r_d_orders.read_u8()
        if count == 255:
            return None
        out = []
        for _ in range(count):
            omask = r_d_orders.read_u8()
            aid, name, prod = get_ab(r_d_orders.read_uvarint())
            prog_m = r_d_orders.read_uvarint() if (omask & 1) else None
            tid = r_d_orders.read_uvarint() if (omask & 2) else None
            if tid is not None:
                get_tag(tid)
            if omask & 4:
                tname_enc: Any = get_str(r_d_orders.read_uvarint())
            elif omask & 64:
                tname_enc = None
            elif tid is not None:
                tname_enc = _SYNC
            else:
                tname_enc = None
            if omask & 8:
                tx = r_d_orders.read_svarint()
                ty = r_d_orders.read_svarint()
                tz = r_d_orders.read_svarint() if (omask & 16) else None
                tpos_enc: Any = (tx, ty, tz)
            elif omask & 32:
                tpos_enc = None
            elif tid is not None:
                tpos_enc = _SYNC
            else:
                tpos_enc = None
            out.append((aid, name, prod, prog_m, tid, tname_enc, tpos_enc))
        return tuple(out)

    def materialize_detail(uid: int, d: tuple, cur_u: dict[int, list]) -> list:
        u = cur_u.get(uid)
        player_id = u[2] if (d[0] is _SYNC and u is not None) else d[0]
        if player_id is _SYNC:
            raise ValueError("Synced detail player_id missing unit")
        type_id = u[1] if (d[1] is _SYNC and u is not None) else d[1]
        if type_id is _SYNC:
            raise ValueError("Synced detail type_id missing unit")
        name = d[2]
        vitals = [None if x is None else _from_milli(x) for x in d[3]]
        if d[4] is _SYNC:
            if u is None:
                raise ValueError("Synced detail bp missing unit")
            bp = u[9]
        else:
            bp = None if d[4] is None else _from_milli(d[4])
        flags = d[5]
        upg = d[6]
        upgrades = 0 if upg == (0, 0, 0) else (None if upg is None else list(upg))
        harv = d[7]
        harvesters = 0 if harv == (0, 0) else (None if harv is None else list(harv))
        cargo = None if d[8] is None else list(d[8])
        ord_raw = d[9]
        if ord_raw is None:
            orders: Any = None
        elif not ord_raw:
            orders = 0
        else:
            olist = []
            for aid, aname, prod, prog_m, tid, tname_enc, tpos_enc in ord_raw:
                tu = cur_u.get(tid) if tid is not None else None
                if tname_enc is _SYNC:
                    tname = (
                        type_names.get(tu[1])
                        if (tu is not None and type_names is not None)
                        else None
                    )
                else:
                    tname = tname_enc
                if tpos_enc is _SYNC:
                    tpos = [tu[3], tu[4], tu[5]] if tu is not None else None
                elif tpos_enc is None:
                    tpos = None
                else:
                    tpos = (
                        [_from_milli(tpos_enc[0]), _from_milli(tpos_enc[1])]
                        if tpos_enc[2] is None
                        else [
                            _from_milli(tpos_enc[0]),
                            _from_milli(tpos_enc[1]),
                            _from_milli(tpos_enc[2]),
                        ]
                    )
                prod_list = (
                    [prod["id"], prod["name"], prod["kind"], prod["is_structure"]]
                    if prod is not None
                    else None
                )
                orow = [
                    aid,
                    aname,
                    None if prog_m is None else _from_milli(prog_m),
                    prod_list,
                    get_tag(tid) if tid is not None else None,
                    tname,
                    tpos,
                ]
                while len(orow) > 2 and orow[-1] is None:
                    orow.pop()
                olist.append(orow)
            orders = olist
        passengers = [get_tag(pid_) for pid_ in d[11]] if d[11] else None
        cont = get_tag(d[13]) if d[13] is not None else None
        ep = d[14]
        if ep is None:
            pos_val = None
        elif ep[2] is None:
            pos_val = [_from_milli(ep[0]), _from_milli(ep[1])]
        else:
            pos_val = [_from_milli(ep[0]), _from_milli(ep[1]), _from_milli(ep[2])]
        row = [
            get_tag(uid),
            player_id,
            type_id,
            name,
            vitals,
            bp,
            flags,
            upgrades,
            harvesters,
            cargo,
            orders,
            d[10] or None,
            passengers,
            d[12] or None,
            cont,
            pos_val,
        ]
        return _trim_trailing(row)

    prev_frame_id = 0
    prev_game_loop = start_loop
    u_state: dict[int, list] = {}
    prev_vel: dict[int, tuple[int, int]] = {}
    d_state: dict[int, list] = {}
    act_state: dict | None = None
    act_prod: dict[tuple[int, int], dict] = {}
    act_inv: dict[tuple[int, int], dict] = {}
    effects: list[list] = []
    prev_creep_packed: tuple[int, int, bytes] | None = None
    creep_pub: dict | None = None

    frames_out: list[dict] = []

    for fi in range(num_frames):
        fid = prev_frame_id + r_frames_meta.read_svarint()
        loop = prev_game_loop + r_frames_meta.read_svarint()
        prev_frame_id = fid
        prev_game_loop = loop
        mflags = r_frames_meta.read_u8()
        if mflags & 64:
            if not view[5] & 1:
                raise ValueError("Missing SC2C effects flag")
            effects = [
                [
                    r_frames_meta.read_uvarint(),
                    r_frames_meta.read_svarint(),
                    *(_from_milli(r_frames_meta.read_svarint()) for _ in range(3)),
                ]
                for _ in range(r_frames_meta.read_uvarint())
            ]
        creep_avail = bool(mflags & 1)
        creep_changed = bool(mflags & 2)
        details_avail = bool(mflags & 4)
        has_err = bool(mflags & 8)
        has_omit = bool(mflags & 16)
        act_changed = bool(mflags & 32)
        details_error = get_str(r_frames_meta.read_uvarint()) if has_err else None
        if has_omit:
            omitted_units = r_frames_meta.read_uvarint()
            omitted_details = r_frames_meta.read_uvarint()
        else:
            omitted_units = omitted_details = 0

        if not creep_avail:
            prev_creep_packed = None
            creep_pub = None
        elif creep_changed:
            mode = r_creep.read_u8()
            if mode == 0:
                w = r_creep.read_uvarint()
                h = r_creep.read_uvarint()
                cells = w * h
                if not (
                    0 < w <= MAX_GRID_DIM
                    and 0 < h <= MAX_GRID_DIM
                    and cells <= MAX_GRID_CELLS
                ):
                    raise ValueError("Invalid creep grid dimensions in SC2C chunk")
                nbytes = (cells + 7) // 8
                packed = r_creep.read_bytes(nbytes)
            elif mode == 1:
                if prev_creep_packed is None:
                    raise ValueError("Creep XOR diff without base grid")
                w, h, prev_bytes = prev_creep_packed
                xor_bytes = r_creep.read_bytes(len(prev_bytes))
                packed = np.bitwise_xor(
                    np.frombuffer(prev_bytes, dtype=np.uint8),
                    np.frombuffer(xor_bytes, dtype=np.uint8),
                ).tobytes()
            else:
                raise ValueError(f"Invalid creep mode: {mode}")
            prev_creep_packed = (w, h, packed)
            creep_pub = {
                "width": w,
                "height": h,
                "data": base64.b64encode(packed).decode("ascii"),
                "encoding": "u1-base64",
                "origin": "bottom_left",
            }

        if act_changed:
            op = r_activity.read_u8()
            if op == 0:
                act_state = None
                act_prod = {}
                act_inv = {}
            elif op == 1:
                eidx = r_activity.read_uvarint()
                act_prod = {}
                act_inv = {}
                act_state = {
                    "available": False,
                    "game_loop": loop,
                    "frame_id": fid,
                    "scope": "current_visible_observation",
                    "error": None if eidx == 0 else get_str(eidx - 1),
                    "production": [],
                    "inventory": [],
                    "omitted_production": 0,
                    "omitted_inventory": 0,
                    "unresolved_orders": 0,
                }
            elif op in (2, 3):
                if op == 2:
                    act_prod = {}
                    act_inv = {}
                af = r_activity.read_u8()
                a_err = get_str(r_activity.read_uvarint()) if (af & 1) else None
                a_omit_p = r_activity.read_uvarint() if (af & 2) else 0
                a_omit_i = r_activity.read_uvarint() if (af & 4) else 0
                a_unres = r_activity.read_uvarint() if (af & 8) else 0
                if op == 3:
                    p_del_n = r_activity.read_uvarint()
                    for _ in range(p_del_n):
                        pid = r_activity.read_uvarint()
                        pidx = r_activity.read_uvarint()
                        act_prod.pop((pid, pidx), None)
                p_set_n = r_activity.read_uvarint()
                for _ in range(p_set_n):
                    pid = r_activity.read_uvarint()
                    pidx = r_activity.read_uvarint()
                    prod = get_prod(pidx)
                    count = r_activity.read_uvarint()
                    bar_n = r_activity.read_u8()
                    bars = [
                        _from_milli(r_activity.read_uvarint()) for _ in range(bar_n)
                    ]
                    unknown = r_activity.read_uvarint()
                    act_prod[(pid, pidx)] = {
                        "player_id": pid,
                        **prod,
                        "count": count,
                        "progress": bars,
                        "unknown_progress": unknown,
                        "more": count - len(bars) - unknown,
                    }
                if op == 3:
                    i_del_n = r_activity.read_uvarint()
                    for _ in range(i_del_n):
                        pid = r_activity.read_uvarint()
                        pidx = r_activity.read_uvarint()
                        act_inv.pop((pid, pidx), None)
                i_set_n = r_activity.read_uvarint()
                for _ in range(i_set_n):
                    pid = r_activity.read_uvarint()
                    pidx = r_activity.read_uvarint()
                    prod = get_prod(pidx)
                    ready = r_activity.read_uvarint()
                    pending = r_activity.read_uvarint()
                    act_inv[(pid, pidx)] = {
                        "player_id": pid,
                        **prod,
                        "ready": ready,
                        "pending": pending,
                    }
                prod_list = sorted(
                    act_prod.values(),
                    key=lambda g: (
                        g["player_id"],
                        g["kind"] != "unit",
                        g["name"],
                        g["id"],
                    ),
                )
                inv_list = sorted(
                    act_inv.values(),
                    key=lambda g: (g["player_id"], g["name"], g["id"]),
                )
                act_state = {
                    "available": True,
                    "game_loop": loop,
                    "frame_id": fid,
                    "scope": "current_visible_observation",
                    "error": a_err,
                    "production": prod_list,
                    "inventory": inv_list,
                    "omitted_production": a_omit_p,
                    "omitted_inventory": a_omit_i,
                    "unresolved_orders": a_unres,
                }
            else:
                raise ValueError(f"Invalid activity op: {op}")
        elif act_state is not None:
            act_state = {**act_state, "game_loop": loop, "frame_id": fid}

        # Units
        if fi > 0:
            del_n = r_u_del.read_uvarint()
            acc_id = 0
            for _ in range(del_n):
                acc_id += r_u_del.read_uvarint()
                u_state.pop(acc_id, None)

        add_n = r_u_add.read_uvarint()
        acc_id = 0
        for _ in range(add_n):
            acc_id += r_u_add.read_uvarint()
            get_tag(acc_id)
            utype = r_u_add.read_uvarint()
            owner = r_u_add.read_uvarint()
            x = r_u_add.read_svarint()
            y = r_u_add.read_svarint()
            z = r_u_add.read_svarint()
            rad = r_u_add.read_uvarint()
            uflags = r_u_add.read_uvarint()
            nm = r_u_add.read_u8()
            fac = None if (nm & 1) else r_u_add.read_svarint()
            hp = None if (nm & 2) else r_u_add.read_uvarint()
            bp = None if (nm & 4) else r_u_add.read_uvarint()
            cd = None if (nm & 8) else r_u_add.read_uvarint()
            u_state[acc_id] = [utype, owner, x, y, z, rad, fac, hp, bp, uflags, cd]

        cur_vel: dict[int, tuple[int, int]] = {}
        if fi > 0:
            upd_n = r_u_upd_id.read_uvarint()
            acc_id = 0
            for _ in range(upd_n):
                acc_id += r_u_upd_id.read_uvarint()
                u = u_state.get(acc_id)
                if u is None:
                    raise ValueError("Unit update references missing unit")
                mask = r_u_upd_mask.read_u8()
                if mask & 3:
                    pvx, pvy = prev_vel.get(acc_id, (0, 0))
                    dx = pvx + r_u_dx.read_svarint() if (mask & 1) else 0
                    dy = pvy + r_u_dy.read_svarint() if (mask & 2) else 0
                    u[2] += dx
                    u[3] += dy
                    cur_vel[acc_id] = (dx, dy)
                if mask & 4:
                    u[4] += r_u_dz.read_svarint()
                if mask & 8:
                    if u[6] is None:
                        raise ValueError("Linear facing delta on null facing")
                    u[6] += r_u_df.read_svarint()
                if mask & 16:
                    if u[7] is None:
                        raise ValueError("Linear hp delta on null hp")
                    u[7] += r_u_dhp.read_svarint()
                if mask & 32:
                    if u[8] is None:
                        raise ValueError("Linear build delta on null build")
                    u[8] += r_u_dbp.read_svarint()
                if mask & 64:
                    if u[10] is None:
                        raise ValueError("Linear cd delta on null cd")
                    u[10] += r_u_dcd.read_svarint()
                if mask & 128:
                    sm = r_u_other.read_u8()
                    if sm & 1:
                        u[0] = r_u_other.read_uvarint()
                    if sm & 2:
                        u[1] = r_u_other.read_uvarint()
                    if sm & 4:
                        u[5] = r_u_other.read_uvarint()
                    if sm & 8:
                        u[9] = r_u_other.read_uvarint()
                    if sm & 16:
                        u[6] = (
                            None
                            if r_u_other.read_u8() == 0
                            else r_u_other.read_svarint()
                        )
                    if sm & 32:
                        u[7] = (
                            None
                            if r_u_other.read_u8() == 0
                            else r_u_other.read_uvarint()
                        )
                    if sm & 64:
                        u[8] = (
                            None
                            if r_u_other.read_u8() == 0
                            else r_u_other.read_uvarint()
                        )
                    if sm & 128:
                        u[10] = (
                            None
                            if r_u_other.read_u8() == 0
                            else r_u_other.read_uvarint()
                        )
        prev_vel = cur_vel

        # Details
        if fi > 0:
            ddel_n = r_d_del.read_uvarint()
            acc_id = 0
            for _ in range(ddel_n):
                acc_id += r_d_del.read_uvarint()
                d_state.pop(acc_id, None)

        dadd_n = r_d_add.read_uvarint()
        acc_id = 0
        for _ in range(dadd_n):
            acc_id += r_d_add.read_uvarint()
            get_tag(acc_id)
            pmask = r_d_add.read_uvarint()
            player_id: Any = r_d_add.read_uvarint() if (pmask & 1) else _SYNC
            type_id: Any = r_d_add.read_uvarint() if (pmask & 2) else _SYNC
            name = get_str(r_d_add.read_uvarint()) if (pmask & 4) else None
            if pmask & 8:
                bp_raw = r_d_add.read_uvarint()
                bp: Any = None if bp_raw == 0 else bp_raw - 1
            else:
                bp = _SYNC
            upgrades = (
                _read_opt_int_tuple(r_d_add, 3, None) if (pmask & 16) else (0, 0, 0)
            )
            harvesters = (
                _read_opt_int_tuple(r_d_add, 2, None) if (pmask & 32) else (0, 0)
            )
            if pmask & 64:
                c0 = r_d_add.read_uvarint()
                c1 = r_d_add.read_uvarint()
                cargo: tuple | None = (
                    None if c0 == 0 else c0 - 1,
                    None if c1 == 0 else c1 - 1,
                )
            else:
                cargo = None
            orders = read_orders() if (pmask & 128) else ()
            omitted_orders = r_d_add.read_uvarint() if (pmask & 256) else 0
            if pmask & 512:
                pn = r_d_add.read_uvarint()
                passengers = tuple(r_d_add.read_uvarint() for _ in range(pn))
            else:
                passengers = ()
            omitted_passengers = r_d_add.read_uvarint() if (pmask & 1024) else 0
            container_id = r_d_add.read_uvarint() if (pmask & 2048) else None
            if pmask & 4096:
                hz = r_d_add.read_u8()
                ex = r_d_add.read_svarint()
                ey = r_d_add.read_svarint()
                ez = r_d_add.read_svarint() if hz else None
                explicit_pos: tuple | None = (ex, ey, ez)
            else:
                explicit_pos = None
            dflags = r_d_add.read_uvarint()
            vitals = _decode_vitals_code(r_d_add)
            d_state[acc_id] = [
                player_id,
                type_id,
                name,
                vitals,
                bp,
                dflags,
                upgrades,
                harvesters,
                cargo,
                orders,
                omitted_orders,
                passengers,
                omitted_passengers,
                container_id,
                explicit_pos,
            ]

        if fi > 0:
            dupd_n = r_d_upd_id.read_uvarint()
            acc_id = 0
            for _ in range(dupd_n):
                acc_id += r_d_upd_id.read_uvarint()
                d = d_state.get(acc_id)
                if d is None:
                    raise ValueError("Detail update references missing detail")
                mask = r_d_upd_mask.read_u8()
                if mask & 1:
                    vm = r_d_vitals.read_u8()
                    any_null = bool(vm & 64)
                    for vi in range(6):
                        if vm & (1 << vi):
                            if any_null:
                                vraw = r_d_vitals.read_uvarint()
                                d[3][vi] = None if vraw == 0 else vraw - 1
                            else:
                                if d[3][vi] is None:
                                    raise ValueError("Linear vital delta on null vital")
                                d[3][vi] += r_d_vitals.read_svarint()
                if mask & 2:
                    d[9] = read_orders()
                if mask & 4:
                    braw = r_d_other.read_uvarint()
                    d[4] = None if braw == 0 else (_SYNC if braw == 1 else braw - 2)
                if mask & 8:
                    d[5] = r_d_other.read_uvarint()
                if mask & 16:
                    d[7] = _read_opt_int_tuple(r_d_other, 2, (0, 0))
                if mask & 32:
                    d[6] = _read_opt_int_tuple(r_d_other, 3, (0, 0, 0))
                if mask & 64:
                    d[8] = _read_opt_int_tuple(r_d_other, 2, None)
                if mask & 128:
                    sm = r_d_other.read_u8()
                    if sm & 1:
                        praw = r_d_other.read_uvarint()
                        d[0] = _SYNC if praw == 0 else praw - 1
                    if sm & 2:
                        traw = r_d_other.read_uvarint()
                        d[1] = _SYNC if traw == 0 else traw - 1
                    if sm & 4:
                        nraw = r_d_other.read_uvarint()
                        d[2] = None if nraw == 0 else get_str(nraw - 1)
                    if sm & 8:
                        d[10] = r_d_other.read_uvarint()
                    if sm & 16:
                        pn = r_d_other.read_uvarint()
                        d[11] = tuple(r_d_other.read_uvarint() for _ in range(pn))
                    if sm & 32:
                        d[12] = r_d_other.read_uvarint()
                    if sm & 64:
                        craw = r_d_other.read_uvarint()
                        d[13] = None if craw == 0 else craw - 1
                    if sm & 128:
                        pm = r_d_other.read_u8()
                        if pm == 0:
                            d[14] = None
                        elif pm == 1:
                            d[14] = (
                                r_d_other.read_svarint(),
                                r_d_other.read_svarint(),
                                None,
                            )
                        elif pm == 2:
                            d[14] = (
                                r_d_other.read_svarint(),
                                r_d_other.read_svarint(),
                                r_d_other.read_svarint(),
                            )
                        else:
                            raise ValueError("Invalid explicit_pos mode")

        cur_u_rows = {uid: _denorm_unit_row(tags[uid], u) for uid, u in u_state.items()}
        frames_out.append(
            {
                "frame_id": fid,
                "game_loop": loop,
                "omitted_units": omitted_units,
                "effects": effects,
                "creep_available": creep_avail,
                "creep": creep_pub,
                "activity": act_state,
                "details_available": details_avail,
                "details_error": details_error,
                "omitted_details": omitted_details,
                "units": list(cur_u_rows.values()),
                "details": [
                    materialize_detail(uid, tuple(d), cur_u_rows)
                    for uid, d in d_state.items()
                ],
            }
        )

    for i, reader in enumerate(readers):
        if reader.pos != reader.end:
            raise ValueError(f"Trailing bytes in SC2C stream {i}")

    return {
        "version": TIMELINE_VERSION,
        "details_format": "compact-v1",
        "index": chunk_index,
        "start_loop": start_loop,
        "end_loop": end_loop,
        "frames": frames_out,
    }


class ChunkBuilder:
    """Encodes a ~15s sequence of captures into a self-contained SC2C v2 chunk."""

    def __init__(self, type_names: dict[int, str] | None = None):
        self._frames: list[dict] = []
        self._type_names = type_names
        self._last_creep_grid = None
        self._last_creep_packed: tuple[int, int, bytes] | None = None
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
        if creep is None:
            creep_packed = None
            self._last_creep_grid = None
            self._last_creep_packed = None
        elif self._last_creep_packed is not None and (
            creep is self._last_creep_grid or creep == self._last_creep_grid
        ):
            creep_packed = self._last_creep_packed
        else:
            creep_packed = _pack_grid_bits(creep)
            self._last_creep_grid = creep
            self._last_creep_packed = creep_packed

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
        self._frames.append(
            {
                "frame_id": frame_id,
                "game_loop": loop,
                "omitted_units": sample.scene.omitted,
                "effects": sample.scene.effects,
                "creep_available": creep is not None,
                "creep_packed": creep_packed,
                "details_available": details_available,
                "details_error": details_error,
                "omitted_details": omitted_details,
                "units": units_map,
                "details": details_map,
                "activity": sample.activity,
            }
        )

    def finish(self, index: int) -> EncodedChunk:
        if not self._frames:
            raise ValueError("Cannot finish an empty chunk")
        assert self.start_loop is not None and self.end_loop is not None
        payload = encode_binary_chunk(
            index,
            self.start_loop,
            self.end_loop,
            self._frames,
            type_names=self._type_names,
        )
        encoded = EncodedChunk(
            index=index,
            start_loop=self.start_loop,
            end_loop=self.end_loop,
            frame_count=len(self._frames),
            first_frame_id=self._frames[0]["frame_id"],
            last_frame_id=self._frames[-1]["frame_id"],
            payload=payload,
        )
        self._frames = []
        self._last_creep_grid = None
        self._last_creep_packed = None
        self.start_loop = None
        self.end_loop = None
        return encoded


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
    """Slice decoded or compact-v1 source chunks into one self-contained clip chunk."""
    clip_frames: list[dict] = []
    units_map: dict[str, list] = {}
    details_map: dict[str, object] = {}
    creep = None
    activity = None
    prev_creep = None
    prev_activity_body = None
    prev_units: dict[str, list] = {}
    prev_details: dict[str, object] = {}
    prev_was_contiguous = False

    for chunk in source_chunks:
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
                prev_units = dict(units_map)
                prev_details = dict(details_map)
                prev_creep = creep
                prev_activity_body = _activity_body(activity)
                prev_was_contiguous = False
                continue

            entry: dict = {
                "frame_id": fid,
                "game_loop": loop,
                "omitted_units": raw.get("omitted_units", 0),
                "effects": raw.get("effects", []),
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
                entry["units_delta"] = {
                    "set": [r for t, r in units_map.items() if prev_units.get(t) != r],
                    "del": [t for t in prev_units if t not in units_map],
                }
                entry["details_delta"] = {
                    "set": [
                        d for t, d in details_map.items() if prev_details.get(t) != d
                    ],
                    "del": [t for t in prev_details if t not in details_map],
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

            prev_units = dict(units_map)
            prev_details = dict(details_map)
            prev_creep = creep
            prev_was_contiguous = True
            clip_frames.append(entry)
    return clip_frames
