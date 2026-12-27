/* Decoder for self-contained SC2C v2 binary columnar timeline chunks. */

const MAGIC_0 = 0x53; // 'S'
const MAGIC_1 = 0x43; // 'C'
const MAGIC_2 = 0x32; // '2'
const MAGIC_3 = 0x43; // 'C'
const FORMAT_VERSION = 2;
const NUM_STREAMS = 26;
const MAX_GRID_DIM = 1024;
const MAX_GRID_CELLS = MAX_GRID_DIM * MAX_GRID_DIM;
const MAX_SAFE_MULT = 2 ** 49; // Next *=128 stays below 2^56; we also guard total.

let utf8Decoder = null;
function decodeUtf8(slice) {
  utf8Decoder ??= new TextDecoder('utf-8', { fatal: true });
  return utf8Decoder.decode(slice);
}

// Sentinel stored in order slot 5 (target_name) or 6 (target_position) when
// synced directly from the live target unit row in the same frame.
export const FROM_UNIT = true;

function cmpStr(a, b) {
  return a < b ? -1 : a > b ? 1 : 0;
}

class StreamReader {
  constructor(bytes, start = 0, end = bytes.length) {
    this.bytes = bytes;
    this.pos = start;
    this.end = end;
  }

  readU8() {
    if (this.pos >= this.end) {
      throw new Error('Truncated SC2C chunk');
    }
    return this.bytes[this.pos++];
  }

  readSlice(n) {
    if (n < 0 || this.pos + n > this.end) {
      throw new Error('Truncated SC2C chunk');
    }
    const out = this.bytes.subarray(this.pos, this.pos + n);
    this.pos += n;
    return out;
  }

  readCount(minBytesPerItem = 1) {
    const count = this.readUvarint();
    const maxItems = Math.floor((this.end - this.pos) / minBytesPerItem);
    if (count > maxItems) {
      throw new Error('Truncated SC2C chunk');
    }
    return count;
  }

  readUvarint() {
    let val = 0;
    let mult = 1;
    const bytes = this.bytes;
    const end = this.end;
    let pos = this.pos;
    while (true) {
      if (pos >= end || mult > MAX_SAFE_MULT) {
        throw new Error('Truncated or invalid varint in SC2C chunk');
      }
      const b = bytes[pos++];
      val += (b & 0x7f) * mult;
      if ((b & 0x80) === 0) {
        if (!Number.isSafeInteger(val)) {
          throw new Error('Varint exceeds safe integer range in SC2C chunk');
        }
        this.pos = pos;
        return val;
      }
      mult *= 128;
    }
  }

  readSvarint() {
    const u = this.readUvarint();
    return u % 2 === 0 ? u / 2 : -(u + 1) / 2;
  }

  readBigUvarint() {
    let val = 0n;
    let shift = 0n;
    const bytes = this.bytes;
    const end = this.end;
    let pos = this.pos;
    while (true) {
      if (pos >= end || shift > 70n) {
        throw new Error('Truncated or invalid uint64 varint in SC2C chunk');
      }
      const b = bytes[pos++];
      val |= BigInt(b & 0x7f) << shift;
      if ((b & 0x80) === 0) {
        this.pos = pos;
        return val;
      }
      shift += 7n;
    }
  }

  readOptIntTuple(length, defaultZero) {
    const tag = this.readU8();
    if (tag === 0) {
      return null;
    }
    if (tag === 1) {
      if (defaultZero === null) {
        throw new Error('Invalid optional tuple tag in SC2C chunk');
      }
      return defaultZero;
    }
    if (tag !== 2) {
      throw new Error('Invalid optional tuple tag in SC2C chunk');
    }
    const out = new Array(length);
    for (let i = 0; i < length; i++) {
      const v = this.readUvarint();
      out[i] = v === 0 ? null : v - 1;
    }
    return out;
  }
}

function decodeProductKindFlags(kf) {
  const kind = kf & 1 ? 'research' : 'unit';
  const sbits = (kf >> 1) & 3;
  let isStructure;
  if (sbits === 0) {
    isStructure = null;
  } else if (sbits === 1) {
    isStructure = false;
  } else if (sbits === 2) {
    isStructure = true;
  } else {
    throw new Error('Invalid product is_structure bits in SC2C chunk');
  }
  return { kind, is_structure: isStructure };
}

function decodeVitalsCode(reader) {
  const code = reader.readUvarint();
  const out = new Array(6);
  for (let k = 0; k < 6; k++) {
    const c = Math.floor(code / 4 ** k) & 3;
    if (c === 0) {
      out[k] = null;
    } else if (c === 1) {
      out[k] = 0;
    } else if (c === 2) {
      out[k] = reader.readUvarint() / 1000;
    } else {
      throw new Error('Invalid vitals code in SC2C chunk');
    }
  }
  return out;
}

function unpackBitsMsb(packed, length) {
  const bytes = new Uint8Array(length);
  for (let i = 0; i < length; i++) {
    bytes[i] = (packed[i >> 3] >> (7 - (i & 7))) & 1;
  }
  return bytes;
}

function cloneDetail(row, cloneVitals = false) {
  const copy = row.slice();
  if (cloneVitals) {
    copy[4] = row[4].slice();
  }
  return copy;
}

function ensureDetailLength(row) {
  while (row.length < 16) {
    row.push(null);
  }
  return row;
}

export function decodeBinaryChunk(buffer) {
  const bytes =
    buffer instanceof Uint8Array
      ? buffer
      : buffer instanceof ArrayBuffer
        ? new Uint8Array(buffer)
        : null;
  if (!bytes || bytes.length < 6) {
    throw new Error('Invalid SC2C chunk buffer');
  }
  if (
    bytes[0] !== MAGIC_0 ||
    bytes[1] !== MAGIC_1 ||
    bytes[2] !== MAGIC_2 ||
    bytes[3] !== MAGIC_3
  ) {
    throw new Error('Invalid SC2C chunk magic');
  }
  if (bytes[4] !== FORMAT_VERSION) {
    throw new Error(`Unsupported SC2C chunk version: ${bytes[4]}`);
  }
  if (bytes[5] & ~1) {
    throw new Error(`Unsupported SC2C chunk flags: ${bytes[5]}`);
  }

  const hdr = new StreamReader(bytes, 6);
  const chunkIndex = hdr.readUvarint();
  const startLoop = hdr.readSvarint();
  const endLoop = hdr.readSvarint();
  const numFrames = hdr.readUvarint();
  if (numFrames < 1) {
    throw new Error('SC2C chunk must contain at least one frame');
  }
  const numStreams = hdr.readUvarint();
  if (numStreams !== NUM_STREAMS) {
    throw new Error(`Unexpected SC2C stream count: ${numStreams}`);
  }

  const lengths = new Array(NUM_STREAMS);
  let total = 0;
  for (let i = 0; i < NUM_STREAMS; i++) {
    const len = hdr.readUvarint();
    if (len > bytes.length - hdr.pos - total) {
      throw new Error('SC2C stream lengths do not match payload size');
    }
    lengths[i] = len;
    total += len;
  }
  if (hdr.pos + total !== bytes.length) {
    throw new Error('SC2C stream lengths do not match payload size');
  }

  const readers = new Array(NUM_STREAMS);
  let offset = hdr.pos;
  for (let i = 0; i < NUM_STREAMS; i++) {
    readers[i] = new StreamReader(bytes, offset, offset + lengths[i]);
    offset += lengths[i];
  }

  const [
    rStrings,
    rProducts,
    rAbilities,
    rTags,
    rFramesMeta,
    rUDel,
    rUAdd,
    rUUpdId,
    rUUpdMask,
    rUDx,
    rUDy,
    rUDz,
    rUDf,
    rUDhp,
    rUDbp,
    rUDcd,
    rUOther,
    rDDel,
    rDAdd,
    rDUpdId,
    rDUpdMask,
    rDVitals,
    rDOrders,
    rDOther,
    rActivity,
    rCreep,
  ] = readers;

  // S0: strings
  const strCount = rStrings.readCount(1);
  const strings = new Array(strCount);
  for (let i = 0; i < strCount; i++) {
    strings[i] = decodeUtf8(rStrings.readSlice(rStrings.readUvarint()));
  }
  const getStr = (idx) => {
    if (idx < 0 || idx >= strings.length) {
      throw new Error('Invalid string index in SC2C chunk');
    }
    return strings[idx];
  };

  // S1: products
  const prodCount = rProducts.readCount(3);
  const products = new Array(prodCount);
  for (let i = 0; i < prodCount; i++) {
    const id = rProducts.readUvarint();
    const name = getStr(rProducts.readUvarint());
    const { kind, is_structure } = decodeProductKindFlags(rProducts.readU8());
    products[i] = { id, name, kind, is_structure };
  }
  const getProd = (idx) => {
    if (idx < 0 || idx >= products.length) {
      throw new Error('Invalid product index in SC2C chunk');
    }
    return products[idx];
  };

  // S2: abilities
  const abCount = rAbilities.readCount(3);
  const abilities = new Array(abCount);
  for (let i = 0; i < abCount; i++) {
    const aid = rAbilities.readUvarint();
    const name = getStr(rAbilities.readUvarint());
    const pidxP1 = rAbilities.readUvarint();
    const prod = pidxP1 === 0 ? null : getProd(pidxP1 - 1);
    abilities[i] = [aid, name, prod];
  }
  const getAb = (idx) => {
    if (idx < 0 || idx >= abilities.length) {
      throw new Error('Invalid ability index in SC2C chunk');
    }
    return abilities[idx];
  };

  // S3: tags (exact 64-bit decimal strings via BigInt)
  const tagCount = rTags.readCount(1);
  const tags = new Array(tagCount);
  let tagAcc = 0n;
  for (let i = 0; i < tagCount; i++) {
    const delta = rTags.readBigUvarint();
    if (i > 0 && delta === 0n) {
      throw new Error('Tags in SC2C chunk must be strictly ascending');
    }
    tagAcc += delta;
    tags[i] = tagAcc.toString();
  }
  const getTag = (idx) => {
    if (idx < 0 || idx >= tags.length) {
      throw new Error('Invalid tag index in SC2C chunk');
    }
    return tags[idx];
  };

  function readOrders() {
    const count = rDOrders.readU8();
    if (count === 255) {
      return null;
    }
    if (count === 0) {
      return 0;
    }
    const out = new Array(count);
    for (let i = 0; i < count; i++) {
      const omask = rDOrders.readU8();
      const [aid, name, prod] = getAb(rDOrders.readUvarint());
      const prog = omask & 1 ? rDOrders.readUvarint() / 1000 : null;
      const tid = omask & 2 ? rDOrders.readUvarint() : null;
      const targetTag = tid !== null ? getTag(tid) : null;
      let targetName;
      if (omask & 4) {
        targetName = getStr(rDOrders.readUvarint());
      } else if (omask & 64) {
        targetName = null;
      } else if (tid !== null) {
        targetName = FROM_UNIT;
      } else {
        targetName = null;
      }
      let targetPos;
      if (omask & 8) {
        const tx = rDOrders.readSvarint() / 1000;
        const ty = rDOrders.readSvarint() / 1000;
        targetPos =
          omask & 16 ? [tx, ty, rDOrders.readSvarint() / 1000] : [tx, ty];
      } else if (omask & 32) {
        targetPos = null;
      } else if (tid !== null) {
        targetPos = FROM_UNIT;
      } else {
        targetPos = null;
      }
      const prodRow = prod
        ? [prod.id, prod.name, prod.kind, prod.is_structure]
        : null;
      const row = [aid, name, prog, prodRow, targetTag, targetName, targetPos];
      while (row.length > 2 && row[row.length - 1] === null) {
        row.pop();
      }
      out[i] = row;
    }
    return out;
  }

  // Exact integer unit state (for lossless delta accumulation) and materialized rows.
  const uIntState = new Map();
  const uRowState = new Map();
  let prevVel = new Map();

  // Detail rows keyed by tag, plus per-id sync mask (bit0=player, bit1=type, bit2=bp).
  const dMap = new Map();
  const dSync = new Map();
  let detailsSnapshot = null;

  let actState = null;
  let actProd = new Map();
  let actInv = new Map();
  let prevCreepPacked = null;
  let creepW = 0;
  let creepH = 0;
  let creepObj = null;

  let prevFrameId = 0;
  let prevGameLoop = startLoop;
  if (numFrames > Math.floor((rFramesMeta.end - rFramesMeta.pos) / 3)) {
    throw new Error('Truncated SC2C chunk');
  }
  const frames = new Array(numFrames);
  let effects = [];

  for (let fi = 0; fi < numFrames; fi++) {
    const fid = prevFrameId + rFramesMeta.readSvarint();
    const loop = prevGameLoop + rFramesMeta.readSvarint();
    prevFrameId = fid;
    prevGameLoop = loop;
    const mflags = rFramesMeta.readU8();
    if (mflags & 64) {
      if (!(bytes[5] & 1)) {
        throw new Error('Missing SC2C effects flag');
      }
      effects = [];
      const count = rFramesMeta.readUvarint();
      for (let i = 0; i < count; i++) {
        effects.push([
          rFramesMeta.readUvarint(),
          rFramesMeta.readSvarint(),
          rFramesMeta.readSvarint() / 1000,
          rFramesMeta.readSvarint() / 1000,
          rFramesMeta.readSvarint() / 1000,
        ]);
      }
    }
    const creepAvail = Boolean(mflags & 1);
    const creepChanged = Boolean(mflags & 2);
    const detailsAvail = Boolean(mflags & 4);
    const hasErr = Boolean(mflags & 8);
    const hasOmit = Boolean(mflags & 16);
    const actChanged = Boolean(mflags & 32);
    const detailsError = hasErr ? getStr(rFramesMeta.readUvarint()) : null;
    const omittedUnits = hasOmit ? rFramesMeta.readUvarint() : 0;
    const omittedDetails = hasOmit ? rFramesMeta.readUvarint() : 0;

    if (!creepAvail) {
      prevCreepPacked = null;
      creepObj = null;
    } else if (creepChanged) {
      const mode = rCreep.readU8();
      let packed;
      if (mode === 0) {
        const w = rCreep.readUvarint();
        const h = rCreep.readUvarint();
        const cells = w * h;
        if (
          w < 1 ||
          h < 1 ||
          w > MAX_GRID_DIM ||
          h > MAX_GRID_DIM ||
          cells > MAX_GRID_CELLS
        ) {
          throw new Error('Invalid creep grid dimensions in SC2C chunk');
        }
        creepW = w;
        creepH = h;
        const nbytes = (cells + 7) >> 3;
        packed = new Uint8Array(rCreep.readSlice(nbytes));
      } else if (mode === 1) {
        if (!prevCreepPacked) {
          throw new Error('Creep XOR diff without base grid in SC2C chunk');
        }
        const xorBytes = rCreep.readSlice(prevCreepPacked.length);
        packed = new Uint8Array(prevCreepPacked.length);
        for (let b = 0; b < packed.length; b++) {
          packed[b] = prevCreepPacked[b] ^ xorBytes[b];
        }
      } else {
        throw new Error(`Invalid creep mode in SC2C chunk: ${mode}`);
      }
      prevCreepPacked = packed;
      creepObj = {
        width: creepW,
        height: creepH,
        encoding: 'u1-raw',
        origin: 'bottom_left',
        _decoded: unpackBitsMsb(packed, creepW * creepH),
      };
    }

    if (actChanged) {
      const op = rActivity.readU8();
      if (op === 0) {
        actState = null;
        actProd = new Map();
        actInv = new Map();
      } else if (op === 1) {
        const eidx = rActivity.readUvarint();
        actProd = new Map();
        actInv = new Map();
        actState = {
          available: false,
          game_loop: loop,
          frame_id: fid,
          scope: 'current_visible_observation',
          error: eidx === 0 ? null : getStr(eidx - 1),
          production: [],
          inventory: [],
          omitted_production: 0,
          omitted_inventory: 0,
          unresolved_orders: 0,
        };
      } else if (op === 2 || op === 3) {
        if (op === 2) {
          actProd = new Map();
          actInv = new Map();
        }
        const af = rActivity.readU8();
        const aErr = af & 1 ? getStr(rActivity.readUvarint()) : null;
        const aOmitP = af & 2 ? rActivity.readUvarint() : 0;
        const aOmitI = af & 4 ? rActivity.readUvarint() : 0;
        const aUnres = af & 8 ? rActivity.readUvarint() : 0;
        if (op === 3) {
          const pDelN = rActivity.readUvarint();
          for (let i = 0; i < pDelN; i++) {
            const pid = rActivity.readUvarint();
            const pidx = rActivity.readUvarint();
            actProd.delete(`${pid}:${pidx}`);
          }
        }
        const pSetN = rActivity.readUvarint();
        for (let i = 0; i < pSetN; i++) {
          const pid = rActivity.readUvarint();
          const pidx = rActivity.readUvarint();
          const prod = getProd(pidx);
          const count = rActivity.readUvarint();
          const barN = rActivity.readU8();
          const progress = new Array(barN);
          for (let b = 0; b < barN; b++) {
            progress[b] = rActivity.readUvarint() / 1000;
          }
          const unknown = rActivity.readUvarint();
          actProd.set(`${pid}:${pidx}`, {
            player_id: pid,
            id: prod.id,
            name: prod.name,
            kind: prod.kind,
            is_structure: prod.is_structure,
            count,
            progress,
            unknown_progress: unknown,
            more: count - barN - unknown,
          });
        }
        if (op === 3) {
          const iDelN = rActivity.readUvarint();
          for (let i = 0; i < iDelN; i++) {
            const pid = rActivity.readUvarint();
            const pidx = rActivity.readUvarint();
            actInv.delete(`${pid}:${pidx}`);
          }
        }
        const iSetN = rActivity.readUvarint();
        for (let i = 0; i < iSetN; i++) {
          const pid = rActivity.readUvarint();
          const pidx = rActivity.readUvarint();
          const prod = getProd(pidx);
          const ready = rActivity.readUvarint();
          const pending = rActivity.readUvarint();
          actInv.set(`${pid}:${pidx}`, {
            player_id: pid,
            id: prod.id,
            name: prod.name,
            kind: prod.kind,
            is_structure: prod.is_structure,
            ready,
            pending,
          });
        }
        const prodList = [...actProd.values()].sort(
          (a, b) =>
            a.player_id - b.player_id ||
            Number(a.kind !== 'unit') - Number(b.kind !== 'unit') ||
            cmpStr(a.name, b.name) ||
            a.id - b.id,
        );
        const invList = [...actInv.values()].sort(
          (a, b) =>
            a.player_id - b.player_id || cmpStr(a.name, b.name) || a.id - b.id,
        );
        actState = {
          available: true,
          game_loop: loop,
          frame_id: fid,
          scope: 'current_visible_observation',
          error: aErr,
          production: prodList,
          inventory: invList,
          omitted_production: aOmitP,
          omitted_inventory: aOmitI,
          unresolved_orders: aUnres,
        };
      } else {
        throw new Error(`Invalid activity op in SC2C chunk: ${op}`);
      }
    } else if (actState !== null) {
      actState = { ...actState, game_loop: loop, frame_id: fid };
    }

    // Units
    let detailsDirty = false;
    const clonedDetailsThisFrame = new Set();

    if (fi > 0) {
      const delN = rUDel.readUvarint();
      let accId = 0;
      for (let i = 0; i < delN; i++) {
        accId += rUDel.readUvarint();
        uIntState.delete(accId);
        uRowState.delete(accId);
      }
    }

    const addN = rUAdd.readUvarint();
    let addAcc = 0;
    for (let i = 0; i < addN; i++) {
      addAcc += rUAdd.readUvarint();
      const tag = getTag(addAcc);
      const utype = rUAdd.readUvarint();
      const owner = rUAdd.readUvarint();
      const x = rUAdd.readSvarint();
      const y = rUAdd.readSvarint();
      const z = rUAdd.readSvarint();
      const rad = rUAdd.readUvarint();
      const uflags = rUAdd.readUvarint();
      const nm = rUAdd.readU8();
      const fac = nm & 1 ? null : rUAdd.readSvarint();
      const hp = nm & 2 ? null : rUAdd.readUvarint();
      const bp = nm & 4 ? null : rUAdd.readUvarint();
      const cd = nm & 8 ? null : rUAdd.readUvarint();
      uIntState.set(addAcc, [
        utype,
        owner,
        x,
        y,
        z,
        rad,
        fac,
        hp,
        bp,
        uflags,
        cd,
      ]);
      uRowState.set(addAcc, [
        tag,
        utype,
        owner,
        x / 1000,
        y / 1000,
        z / 1000,
        rad / 1000,
        fac === null ? null : fac / 10000,
        hp === null ? null : hp / 1000,
        bp === null ? null : bp / 1000,
        uflags,
        cd === null ? null : cd / 1000,
      ]);
    }

    const curVel = new Map();
    if (fi > 0) {
      const updN = rUUpdId.readUvarint();
      let updAcc = 0;
      for (let i = 0; i < updN; i++) {
        updAcc += rUUpdId.readUvarint();
        const u = uIntState.get(updAcc);
        if (!u) {
          throw new Error('Unit update references missing unit in SC2C chunk');
        }
        const mask = rUUpdMask.readU8();
        let ownerChanged = false;
        let typeChanged = false;
        let bpChanged = false;
        if (mask & 3) {
          const pv = prevVel.get(updAcc);
          const pvx = pv ? pv[0] : 0;
          const pvy = pv ? pv[1] : 0;
          const dx = mask & 1 ? pvx + rUDx.readSvarint() : 0;
          const dy = mask & 2 ? pvy + rUDy.readSvarint() : 0;
          u[2] += dx;
          u[3] += dy;
          curVel.set(updAcc, [dx, dy]);
        }
        if (mask & 4) {
          u[4] += rUDz.readSvarint();
        }
        if (mask & 8) {
          if (u[6] === null) {
            throw new Error('Linear facing delta on null facing in SC2C chunk');
          }
          u[6] += rUDf.readSvarint();
        }
        if (mask & 16) {
          if (u[7] === null) {
            throw new Error('Linear hp delta on null hp in SC2C chunk');
          }
          u[7] += rUDhp.readSvarint();
        }
        if (mask & 32) {
          if (u[8] === null) {
            throw new Error('Linear build delta on null build in SC2C chunk');
          }
          u[8] += rUDbp.readSvarint();
          bpChanged = true;
        }
        if (mask & 64) {
          if (u[10] === null) {
            throw new Error('Linear cd delta on null cd in SC2C chunk');
          }
          u[10] += rUDcd.readSvarint();
        }
        if (mask & 128) {
          const sm = rUOther.readU8();
          if (sm & 1) {
            u[0] = rUOther.readUvarint();
            typeChanged = true;
          }
          if (sm & 2) {
            u[1] = rUOther.readUvarint();
            ownerChanged = true;
          }
          if (sm & 4) {
            u[5] = rUOther.readUvarint();
          }
          if (sm & 8) {
            u[9] = rUOther.readUvarint();
          }
          if (sm & 16) {
            u[6] = rUOther.readU8() === 0 ? null : rUOther.readSvarint();
          }
          if (sm & 32) {
            u[7] = rUOther.readU8() === 0 ? null : rUOther.readUvarint();
          }
          if (sm & 64) {
            u[8] = rUOther.readU8() === 0 ? null : rUOther.readUvarint();
            bpChanged = true;
          }
          if (sm & 128) {
            u[10] = rUOther.readU8() === 0 ? null : rUOther.readUvarint();
          }
        }
        const newRow = [
          tags[updAcc],
          u[0],
          u[1],
          u[2] / 1000,
          u[3] / 1000,
          u[4] / 1000,
          u[5] / 1000,
          u[6] === null ? null : u[6] / 10000,
          u[7] === null ? null : u[7] / 1000,
          u[8] === null ? null : u[8] / 1000,
          u[9],
          u[10] === null ? null : u[10] / 1000,
        ];
        uRowState.set(updAcc, newRow);
        // Propagate synced fields into any existing detail row for this unit.
        const smask = dSync.get(updAcc) || 0;
        if (
          smask &&
          ((ownerChanged && smask & 1) ||
            (typeChanged && smask & 2) ||
            (bpChanged && smask & 4))
        ) {
          const tag = tags[updAcc];
          const existing = dMap.get(tag);
          if (existing) {
            const dRow = cloneDetail(existing, false);
            if (smask & 1) {
              dRow[1] = newRow[2];
            }
            if (smask & 2) {
              dRow[2] = newRow[1];
            }
            if (smask & 4) {
              dRow[5] = newRow[9];
            }
            dMap.set(tag, dRow);
            clonedDetailsThisFrame.add(updAcc);
            detailsDirty = true;
          }
        }
      }
    }
    prevVel = curVel;

    // Details
    if (fi > 0) {
      const dDelN = rDDel.readUvarint();
      let dDelAcc = 0;
      for (let i = 0; i < dDelN; i++) {
        dDelAcc += rDDel.readUvarint();
        const tag = getTag(dDelAcc);
        dMap.delete(tag);
        dSync.delete(dDelAcc);
        detailsDirty = true;
      }
    }

    const dAddN = rDAdd.readUvarint();
    let dAddAcc = 0;
    for (let i = 0; i < dAddN; i++) {
      dAddAcc += rDAdd.readUvarint();
      const tag = getTag(dAddAcc);
      const uRow = uRowState.get(dAddAcc) || null;
      const pmask = rDAdd.readUvarint();
      let syncBits = 0;
      let playerId;
      if (pmask & 1) {
        playerId = rDAdd.readUvarint();
      } else {
        if (!uRow) {
          throw new Error('Synced detail player_id missing unit in SC2C chunk');
        }
        playerId = uRow[2];
        syncBits |= 1;
      }
      let typeId;
      if (pmask & 2) {
        typeId = rDAdd.readUvarint();
      } else {
        if (!uRow) {
          throw new Error('Synced detail type_id missing unit in SC2C chunk');
        }
        typeId = uRow[1];
        syncBits |= 2;
      }
      const name = pmask & 4 ? getStr(rDAdd.readUvarint()) : null;
      let bp;
      if (pmask & 8) {
        const bpRaw = rDAdd.readUvarint();
        bp = bpRaw === 0 ? null : (bpRaw - 1) / 1000;
      } else {
        if (!uRow) {
          throw new Error('Synced detail bp missing unit in SC2C chunk');
        }
        bp = uRow[9];
        syncBits |= 4;
      }
      const upgrades = pmask & 16 ? rDAdd.readOptIntTuple(3, null) : [0, 0, 0];
      const harvesters = pmask & 32 ? rDAdd.readOptIntTuple(2, null) : [0, 0];
      let cargo = null;
      if (pmask & 64) {
        const c0 = rDAdd.readUvarint();
        const c1 = rDAdd.readUvarint();
        cargo = [c0 === 0 ? null : c0 - 1, c1 === 0 ? null : c1 - 1];
      }
      const orders = pmask & 128 ? readOrders() : 0;
      const omittedOrders = pmask & 256 ? rDAdd.readUvarint() || null : null;
      let passengers = null;
      if (pmask & 512) {
        const pn = rDAdd.readCount(1);
        passengers = new Array(pn);
        for (let p = 0; p < pn; p++) {
          passengers[p] = getTag(rDAdd.readUvarint());
        }
      }
      const omittedPassengers =
        pmask & 1024 ? rDAdd.readUvarint() || null : null;
      const containerTag = pmask & 2048 ? getTag(rDAdd.readUvarint()) : null;
      let explicitPos = null;
      if (pmask & 4096) {
        const hz = rDAdd.readU8();
        const ex = rDAdd.readSvarint() / 1000;
        const ey = rDAdd.readSvarint() / 1000;
        explicitPos = hz ? [ex, ey, rDAdd.readSvarint() / 1000] : [ex, ey];
      }
      const dflags = rDAdd.readUvarint();
      const vitals = decodeVitalsCode(rDAdd);
      dSync.set(dAddAcc, syncBits);
      dMap.set(tag, [
        tag,
        playerId,
        typeId,
        name,
        vitals,
        bp,
        dflags,
        upgrades,
        harvesters,
        cargo,
        orders,
        omittedOrders,
        passengers,
        omittedPassengers,
        containerTag,
        explicitPos,
      ]);
      clonedDetailsThisFrame.add(dAddAcc);
      detailsDirty = true;
    }

    if (fi > 0) {
      const dUpdN = rDUpdId.readUvarint();
      let dUpdAcc = 0;
      for (let i = 0; i < dUpdN; i++) {
        dUpdAcc += rDUpdId.readUvarint();
        const tag = getTag(dUpdAcc);
        const existing = dMap.get(tag);
        if (!existing) {
          throw new Error(
            'Detail update references missing detail in SC2C chunk',
          );
        }
        const mask = rDUpdMask.readU8();
        const dRow = clonedDetailsThisFrame.has(dUpdAcc)
          ? ensureDetailLength(existing)
          : ensureDetailLength(cloneDetail(existing, false));
        if (!clonedDetailsThisFrame.has(dUpdAcc)) {
          dMap.set(tag, dRow);
          clonedDetailsThisFrame.add(dUpdAcc);
        }
        let syncBits = dSync.get(dUpdAcc) || 0;
        const uRow = uRowState.get(dUpdAcc) || null;
        if (mask & 1) {
          dRow[4] = dRow[4].slice();
          const vm = rDVitals.readU8();
          const anyNull = Boolean(vm & 64);
          for (let vi = 0; vi < 6; vi++) {
            if (vm & (1 << vi)) {
              if (anyNull) {
                const vraw = rDVitals.readUvarint();
                dRow[4][vi] = vraw === 0 ? null : (vraw - 1) / 1000;
              } else {
                if (dRow[4][vi] === null) {
                  throw new Error(
                    'Linear vital delta on null vital in SC2C chunk',
                  );
                }
                const prevM = Math.round(dRow[4][vi] * 1000);
                dRow[4][vi] = (prevM + rDVitals.readSvarint()) / 1000;
              }
            }
          }
        }
        if (mask & 2) {
          dRow[10] = readOrders();
        }
        if (mask & 4) {
          const braw = rDOther.readUvarint();
          if (braw === 0) {
            dRow[5] = null;
            syncBits &= ~4;
          } else if (braw === 1) {
            if (!uRow) {
              throw new Error('Synced detail bp missing unit in SC2C chunk');
            }
            dRow[5] = uRow[9];
            syncBits |= 4;
          } else {
            dRow[5] = (braw - 2) / 1000;
            syncBits &= ~4;
          }
        }
        if (mask & 8) {
          dRow[6] = rDOther.readUvarint();
        }
        if (mask & 16) {
          dRow[8] = rDOther.readOptIntTuple(2, [0, 0]);
        }
        if (mask & 32) {
          dRow[7] = rDOther.readOptIntTuple(3, [0, 0, 0]);
        }
        if (mask & 64) {
          dRow[9] = rDOther.readOptIntTuple(2, null);
        }
        if (mask & 128) {
          const sm = rDOther.readU8();
          if (sm & 1) {
            const praw = rDOther.readUvarint();
            if (praw === 0) {
              if (!uRow) {
                throw new Error(
                  'Synced detail player_id missing unit in SC2C chunk',
                );
              }
              dRow[1] = uRow[2];
              syncBits |= 1;
            } else {
              dRow[1] = praw - 1;
              syncBits &= ~1;
            }
          }
          if (sm & 2) {
            const traw = rDOther.readUvarint();
            if (traw === 0) {
              if (!uRow) {
                throw new Error(
                  'Synced detail type_id missing unit in SC2C chunk',
                );
              }
              dRow[2] = uRow[1];
              syncBits |= 2;
            } else {
              dRow[2] = traw - 1;
              syncBits &= ~2;
            }
          }
          if (sm & 4) {
            const nraw = rDOther.readUvarint();
            dRow[3] = nraw === 0 ? null : getStr(nraw - 1);
          }
          if (sm & 8) {
            dRow[11] = rDOther.readUvarint() || null;
          }
          if (sm & 16) {
            const pn = rDOther.readCount(1);
            if (pn === 0) {
              dRow[12] = null;
            } else {
              const pax = new Array(pn);
              for (let p = 0; p < pn; p++) {
                pax[p] = getTag(rDOther.readUvarint());
              }
              dRow[12] = pax;
            }
          }
          if (sm & 32) {
            dRow[13] = rDOther.readUvarint() || null;
          }
          if (sm & 64) {
            const craw = rDOther.readUvarint();
            dRow[14] = craw === 0 ? null : getTag(craw - 1);
          }
          if (sm & 128) {
            const pm = rDOther.readU8();
            if (pm === 0) {
              dRow[15] = null;
            } else if (pm === 1) {
              dRow[15] = [
                rDOther.readSvarint() / 1000,
                rDOther.readSvarint() / 1000,
              ];
            } else if (pm === 2) {
              dRow[15] = [
                rDOther.readSvarint() / 1000,
                rDOther.readSvarint() / 1000,
                rDOther.readSvarint() / 1000,
              ];
            } else {
              throw new Error('Invalid explicit_pos mode in SC2C chunk');
            }
          }
        }
        dSync.set(dUpdAcc, syncBits);
        detailsDirty = true;
      }
    }

    if (detailsDirty || !detailsSnapshot) {
      detailsSnapshot = new Map(dMap);
    }

    const units = [...uRowState.values()];
    frames[fi] = {
      frame_id: fid,
      game_loop: loop,
      units,
      _unitsByTag: null,
      get unitsByTag() {
        if (!this._unitsByTag) {
          this._unitsByTag = new Map(this.units.map((r) => [r[0], r]));
        }
        return this._unitsByTag;
      },
      omitted_units: omittedUnits,
      effects,
      creep_available: creepAvail,
      creep: creepObj,
      activity: actState,
      details_available: detailsAvail,
      details_error: detailsError,
      omitted_details: omittedDetails,
      detailsByTag: detailsSnapshot,
    };
  }

  for (let i = 0; i < NUM_STREAMS; i++) {
    if (readers[i].pos !== readers[i].end) {
      throw new Error(`Trailing bytes in SC2C stream ${i}`);
    }
  }

  return {
    index: chunkIndex,
    start_loop: startLoop,
    end_loop: endLoop,
    frames,
  };
}
