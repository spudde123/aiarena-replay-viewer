export function decodeGrid(grid) {
  const { width, height, encoding } = grid;
  if (
    !Number.isInteger(width) ||
    !Number.isInteger(height) ||
    width < 1 ||
    height < 1 ||
    width > 1024 ||
    height > 1024 ||
    (encoding !== 'u8-base64' && encoding !== 'u1-base64') ||
    grid.origin !== 'bottom_left'
  ) {
    throw new Error('Invalid tactical grid');
  }
  const length = width * height;
  const packed = encoding === 'u1-base64';
  const expectedBytes = packed ? (length + 7) >> 3 : length;
  if (typeof grid.data !== 'string') {
    throw new Error('Invalid tactical grid data');
  }
  let raw;
  if (typeof Uint8Array.fromBase64 === 'function') {
    raw = Uint8Array.fromBase64(grid.data);
    if (raw.length !== expectedBytes) {
      throw new Error('Invalid tactical grid length');
    }
  } else {
    // Older browsers: avoid a string iterator and a callback for every byte.
    const binary = atob(grid.data);
    if (binary.length !== expectedBytes) {
      throw new Error('Invalid tactical grid length');
    }
    raw = new Uint8Array(expectedBytes);
    for (let i = 0; i < expectedBytes; i++) {
      raw[i] = binary.charCodeAt(i);
    }
  }
  if (!packed) {
    return raw;
  }
  const bytes = new Uint8Array(length);
  for (let i = 0; i < length; i++) {
    bytes[i] = (raw[i >> 3] >> (7 - (i & 7))) & 1;
  }
  return bytes;
}

export const DEFAULT_UNIT_SIZE = 2;

export function unitSize(value) {
  const number =
    typeof value === 'string' && value.trim() ? Number(value) : value;
  return typeof number === 'number' &&
    Number.isFinite(number) &&
    number >= 1 &&
    number <= 3
    ? Math.round(number * 10) / 10
    : DEFAULT_UNIT_SIZE;
}

export function unitVisualScale(
  row,
  isPlayer,
  requested = DEFAULT_UNIT_SIZE,
  model = false,
) {
  // Burrowed body silhouettes may grow; their independent ground rings stay fixed.
  const fixed = 4 | 8 | 16 | 32 | 64 | 128 | 256 | 512 | (model ? 0 : 2);
  return isPlayer && !(row[10] & fixed) ? unitSize(requested) : 1;
}

const GAS_BUILDINGS = new Set([
  'refinery',
  'refineryrich',
  'extractor',
  'extractorrich',
  'assimilator',
  'assimilatorrich',
]);
const typeKey = (types, id) =>
  String(types.get(id)?.[1] || '')
    .toLowerCase()
    .replace(/[\s_-]/g, '');

export function coveredGeysers(rows, types, players) {
  // Cosmetic suppression only: keep raw rows for reported targets and metadata.
  const buildings = rows.filter(
    (r) =>
      players.has(r[2]) &&
      r[10] & 4 &&
      !(r[10] & 1) &&
      GAS_BUILDINGS.has(typeKey(types, r[1])),
  );
  const covered = new Set();
  for (const row of rows) {
    if (
      players.has(row[2]) ||
      !(row[10] & 16) ||
      !typeKey(types, row[1]).endsWith('geyser')
    ) {
      continue;
    }
    if (
      buildings.some(
        (b) =>
          Math.hypot(b[3] - row[3], b[4] - row[4]) <= 0.25 &&
          Math.abs(b[5] - row[5]) <= 1,
      )
    ) {
      covered.add(row[0]);
    }
  }
  return covered;
}

export function glyphColor(name, playerColor, kind) {
  const key = String(name)
    .toLowerCase()
    .replace(/[\s_-]/g, '');
  // Map utility bots keep neutral industrial colors, never player ownership tint.
  if (key === 'labbot') {
    return '#b9a16b'; // muted brass
  }
  if (key === 'cleaningbot') {
    return '#c3c8cb'; // pale steel
  }
  return (
    playerColor || (kind === 3 ? '#65bcea' : kind === 4 ? '#70b48d' : '#7a8790')
  );
}

// Base75689 reports WidowMineBurrowed with is_burrowed=false. Its explicit
// deployed type still warrants a ring/type silhouette. Normalize graphics only:
// keep the captured row (and inspector's raw boolean) untouched.
export function presentationRow(row, name) {
  if (
    row[10] !== 0 ||
    String(name)
      .toLowerCase()
      .replace(/[\s_-]/g, '') !== 'widowmineburrowed'
  ) {
    return row;
  }
  const visual = [...row];
  visual[10] |= 2;
  return visual;
}

export function world(row) {
  return [row[3], row[5], -row[4]];
}

export function clippedFootprint(size = 6) {
  // Remove whole one-cell corner squares, not triangular bevels.
  const c = 0.5 - 1 / size;
  return [
    [-c, -0.5],
    [c, -0.5],
    [c, -c],
    [0.5, -c],
    [0.5, c],
    [c, c],
    [c, 0.5],
    [-c, 0.5],
    [-c, c],
    [-0.5, c],
    [-0.5, -c],
    [-c, -c],
  ];
}

export function padOutline(border = 0.04) {
  if (!Number.isFinite(border) || border <= 0 || border >= 1) {
    throw new Error('Invalid outline border');
  }
  const outer = [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ];
  const inner = outer.map((p) => p.map((v) => v * (1 - border)));
  const positions = [];
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    for (const [x, z] of [
      outer[i],
      inner[j],
      outer[j],
      outer[i],
      inner[i],
      inner[j],
    ]) {
      positions.push(x, 0, z);
    }
  }
  return positions;
}

export function groundMarker(flags) {
  return (
    !(flags & 1) &&
    !!(flags & (32 | 64 | 512) || (flags & 2 && !(flags & (4 | 256))))
  );
}

export function glyphHeight(row, kind) {
  if (row[10] & 1) {
    return 1.2;
  }
  if (kind === 7 || kind === 8 || kind === 10) {
    return 0.04;
  }
  if (row[10] & 64) {
    return 0.3; // active/unknown lowered state is not declared passable
  }
  const height =
    row[10] & 128
      ? 1
      : row[10] & 4
        ? Math.max(0.5, row[6] * 1.15)
        : kind >= 3
          ? row[6] * 1.5
          : 1;
  return height * (row[9] == null ? 1 : 0.25 + 0.75 * row[9]);
}

export function glyphPresentation(row, kind, visual = 1) {
  const base = glyphHeight(row, kind);
  const height = base * visual;
  const bottom = row[10] & 1 ? (base - height) / 2 : 0;
  return { height, bottom, top: bottom + height, center: bottom + height / 2 };
}

export function renderWorld(row, terrain, heights) {
  const p = world(row);
  if ((groundMarker(row[10]) || row[10] & 1) && terrain && heights) {
    const x = Math.floor(row[3]);
    const y = Math.floor(row[4]);
    const { width, height } = terrain.heights;
    if (x >= 0 && y >= 0 && x < width && y < height) {
      const surface =
        terrain.height_offset + heights[y * width + x] * terrain.height_scale;
      p[1] = row[10] & 1 ? Math.max(p[1], surface + 1.5) : surface + 0.04;
    }
  }
  return p;
}

export function stateHint(flags) {
  if (flags & 1) {
    return 'airborne glyph · no ground placement footprint';
  }
  if (flags & 512) {
    return 'unbuildable ground detail · blocks placement, not walking';
  }
  if (flags & 64) {
    return 'lowered depot active/unknown · passability not assumed';
  }
  if (flags & 32) {
    return flags & 256
      ? 'completed tumor · ground ring, pass-through state hint'
      : 'inactive lowered depot · ground pad, pass-through state hint';
  }
  if (flags & 256) {
    return 'tumor construction/readiness unknown · not marked pass-through';
  }
  if (flags & 128) {
    return 'uprooted crawler · mobile glyph, not a fixed building footprint';
  }
  if (flags & 2 && !(flags & 4)) {
    return 'burrowed ground ring · translucent type silhouette when available · not a collision guarantee';
  }
  return '';
}

export function glyphKind(flags, isPlayer, footprint) {
  if (flags & 1) {
    return 2;
  }
  if (flags & 512) {
    return 10;
  }
  if (flags & 32) {
    return flags & 256 ? 8 : 7;
  }
  if (flags & 2 && !(flags & (4 | 256))) {
    return 8;
  }
  if (flags & 128) {
    return 0;
  }
  if (footprint?.[1] === 'townhall') {
    return 9;
  }
  if (footprint?.[1] === 'clipped') {
    return 6;
  }
  if (flags & 8) {
    return 3; // Mineral fields can also carry the Structure attribute.
  }
  if (flags & 16 && !isPlayer) {
    return 4;
  }
  if (flags & 4) {
    return 1;
  }
  if (!isPlayer) {
    return 5; // Neutral owner IDs aren't necessarily zero.
  }
  return flags & 1 ? 2 : 0;
}

export function blendRows(previous, current, fraction, allow) {
  if (!allow || fraction >= 1) {
    return current;
  }
  const next = new Map(current.map((u) => [u[0], u]));
  return previous.map((p) => {
    const u = next.get(p[0]);
    // Hold births/deaths, vitals, morphs and teleports to the snapshot boundary.
    if (
      !u ||
      p[1] !== u[1] ||
      p[2] !== u[2] ||
      p[10] !== u[10] ||
      Math.hypot(p[3] - u[3], p[4] - u[4], p[5] - u[5]) > 8
    ) {
      return p;
    }
    const r = [...p];
    for (const i of [3, 4, 5]) {
      r[i] = p[i] + (u[i] - p[i]) * fraction;
    }
    return r;
  });
}

export function terrainGeometry(bytes, width, height, scale, offset) {
  const positions = [];
  const uvs = [];
  function quad(a, b, c, d, x, y) {
    for (const p of [a, b, c, a, c, d]) {
      positions.push(...p);
      uvs.push((x + 0.5) / width, (y + 0.5) / height);
    }
  }
  const at = (x, y) => offset + bytes[y * width + x] * scale;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const z = at(x, y);
      quad(
        [x, z, -y],
        [x + 1, z, -y],
        [x + 1, z, -y - 1],
        [x, z, -y - 1],
        x,
        y,
      );
      if (x + 1 < width) {
        const h = at(x + 1, y);
        if (Math.abs(h - z) > 0.01) {
          quad(
            [x + 1, z, -y],
            [x + 1, h, -y],
            [x + 1, h, -y - 1],
            [x + 1, z, -y - 1],
            x,
            y,
          );
        }
      }
      if (y + 1 < height) {
        const h = at(x, y + 1);
        if (Math.abs(h - z) > 0.01) {
          quad(
            [x, z, -y - 1],
            [x + 1, z, -y - 1],
            [x + 1, h, -y - 1],
            [x, h, -y - 1],
            x,
            y,
          );
        }
      }
    }
  }
  return { positions, uvs };
}
