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

export const DEFAULT_UNIT_SIZE = 1.5;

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

// Units up to this radius (Marine, Zergling, Roach-sized bodies) get the full slider
// size; larger ones gain the same absolute width, since they already read well.
const FULL_SCALE_RADIUS = 0.5;

export function unitVisualScale(
  row,
  isPlayer,
  requested = DEFAULT_UNIT_SIZE,
  model = false,
) {
  // Burrowed body silhouettes may grow; their independent ground rings stay fixed.
  const fixed = 4 | 8 | 16 | 32 | 64 | 128 | 256 | 512 | (model ? 0 : 2);
  if (!isPlayer || row[10] & fixed) {
    return 1;
  }
  const share = Math.min(1, FULL_SCALE_RADIUS / row[6]);
  return 1 + (unitSize(requested) - 1) * share;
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

// Reported cloak state: 1024 cloaked, 2048 also detected. Purely visual, so a
// change must not interrupt movement blending, firing hints or type fallbacks.
export const CLOAK_FLAGS = 1024 | 2048;
export const sameFlags = (a, b) => ((a ^ b) & ~CLOAK_FLAGS) === 0;

// Base75689 reports WidowMineBurrowed with is_burrowed=false. Its explicit
// deployed type still warrants a ring/type silhouette. Normalize graphics only:
// keep the captured row (and inspector's raw boolean) untouched.
export function presentationRow(row, name) {
  if (
    (row[10] & ~CLOAK_FLAGS) !== 0 ||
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

// World units. SC2 ramps climb 0.25 per cell; cliff tiers are 2 apart.
const CLIFF_STEP = 1;

export function groundMarker(flags) {
  return (
    !(flags & 1) &&
    !!(flags & (32 | 64 | 256 | 512) || (flags & 2 && !(flags & 4)))
  );
}

// Glyph kinds painted flat on the ground, with their decal pattern.
export const DECALS = new Map([
  [7, 'hatch'],
  [8, 'burrow'],
  [10, 'slab'],
  [11, 'tumor'],
  [12, 'hatchActive'],
]);

/* Drawn ground [east, north] slope and height correction under a marker, so flat
   art lies on ramps instead of cutting through them. Cliff edges count as flat. */
export function groundTilt(row, terrain, heights) {
  const { width, height } = terrain.heights;
  const [x, y] = [Math.floor(row[3]), Math.floor(row[4])];
  if (x < 1 || y < 1 || x >= width - 1 || y >= height - 1) {
    return [0, 0, 0];
  }
  const at = (dx, dy) =>
    heights[(y + dy) * width + x + dx] * terrain.height_scale;
  const slope = (before, after) =>
    Math.abs(after - at(0, 0)) < CLIFF_STEP &&
    Math.abs(at(0, 0) - before) < CLIFF_STEP
      ? (after - before) / 2
      : 0;
  const east = slope(at(-1, 0), at(1, 0));
  const north = slope(at(0, -1), at(0, 1));
  return [east, north, east * (row[3] - x - 0.5) + north * (row[4] - y - 0.5)];
}

export function glyphHeight(row, kind) {
  if (row[10] & 1) {
    return 1.2;
  }
  if (DECALS.has(kind)) {
    return 0.04;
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

export function cloakHint(flags) {
  if (!(flags & 1024)) {
    return '';
  }
  return flags & 2048 ? 'cloaked, detected' : 'cloaked';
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
      ? 'completed tumor · ground growth, pass-through state hint'
      : 'inactive lowered depot · ground hatch, pass-through state hint';
  }
  if (flags & 256) {
    return 'tumor construction/readiness unknown · not marked pass-through';
  }
  if (flags & 128) {
    return 'uprooted crawler · mobile glyph, not a fixed building footprint';
  }
  if (flags & 2 && !(flags & 4)) {
    return 'burrowed ground patch · translucent type silhouette when available · not a collision guarantee';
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
  if (flags & 256) {
    return 11; // finished or growing; only the hint tells whether it is ready
  }
  if (flags & (32 | 64)) {
    return flags & 32 ? 7 : 12;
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

export function prepareBlend(previous, current) {
  const next = new Map(current.map((u) => [u[0], u]));
  const pairs = previous.map((p) => {
    const u = next.get(p[0]);
    // Hold births/deaths, vitals, morphs and teleports to the snapshot boundary.
    if (
      !u ||
      p[1] !== u[1] ||
      p[2] !== u[2] ||
      !sameFlags(p[10], u[10]) ||
      Math.hypot(p[3] - u[3], p[4] - u[4], p[5] - u[5]) > 8
    ) {
      return [p, null];
    }
    return [p, u];
  });
  return {
    pairs,
    out: pairs.map(([p, u]) => (u ? [...p] : p)),
  };
}

export function applyBlend(plan, fraction) {
  const { pairs, out } = plan;
  for (let i = 0; i < pairs.length; i++) {
    const [p, u] = pairs[i];
    if (u) {
      const r = out[i];
      r[3] = p[3] + (u[3] - p[3]) * fraction;
      r[4] = p[4] + (u[4] - p[4]) * fraction;
      r[5] = p[5] + (u[5] - p[5]) * fraction;
    }
  }
  return out;
}

export function blendRows(previous, current, fraction, allow) {
  if (!allow || fraction >= 1) {
    return current;
  }
  return applyBlend(prepareBlend(previous, current), fraction);
}

/* Slope [east, north] of the ground under a static footprint, plus the center height
   (above height_offset) at which a 0.12-thick base shows over every cell. Null when
   the ground is flat or not one plane (a cliff edge), where tilting would mislead. */
export function footprintSlope(row, footprint, terrain, heights) {
  const { width, height } = terrain.heights;
  const [halfWidth, halfDepth] = [footprint[2] / 2, footprint[3] / 2];
  const cells = [];
  for (let y = Math.round(row[4] - halfDepth); y < row[4] + halfDepth; y++) {
    for (let x = Math.round(row[3] - halfWidth); x < row[3] + halfWidth; x++) {
      const dx = x + 0.5 - row[3];
      const dy = y + 0.5 - row[4];
      const corner =
        footprint[1] === 'clipped' &&
        Math.abs(dx) > halfWidth - 1 &&
        Math.abs(dy) > halfDepth - 1;
      if (!corner && x >= 0 && y >= 0 && x < width && y < height) {
        cells.push([dx, dy, heights[y * width + x] * terrain.height_scale]);
      }
    }
  }
  if (footprint[4] || cells.length < 4) {
    return null;
  }
  // Cells are symmetric about the center, so both axes fit independently.
  const mean = cells.reduce((sum, c) => sum + c[2], 0) / cells.length;
  const fit = (k) =>
    cells.reduce((sum, c) => sum + c[k] * (c[2] - mean), 0) /
    Math.max(
      1e-6,
      cells.reduce((sum, c) => sum + c[k] ** 2, 0),
    );
  const slope = [fit(0), fit(1)];
  const bumps = cells.map(
    ([dx, dy, h]) => h - mean - dx * slope[0] - dy * slope[1],
  );
  const planar = bumps.every((bump) => Math.abs(bump) < CLIFF_STEP / 2);
  const lift = Math.max(0, Math.max(...bumps) - 0.1);
  return planar && Math.hypot(...slope) > 0.03 ? [...slope, mean + lift] : null;
}

/* Decorative mesh over exact cell heights. Ramp corners are averaged into slopes.
   Along cliffs, corners slide less than half a cell so stair-stepped outlines read
   as smooth edges, and the lower side steps outward so faces are visible from above. */
export function terrainGeometry(bytes, width, height, scale, offset) {
  const at = (x, y) => offset + bytes[y * width + x] * scale;
  const inside = (x, y) => x >= 0 && y >= 0 && x < width && y < height;
  const stride = width + 1;
  const grid = new Float32Array(stride * (height + 1) * 2);
  const cliffLinks = new Map();
  // Cliff edges leaving a grid corner: [neighbor dx, dy, cell a, cell b].
  const edges = [
    [0, 1, -1, 0, 0, 0],
    [0, -1, -1, -1, 0, -1],
    [1, 0, 0, -1, 0, 0],
    [-1, 0, -1, -1, -1, 0],
  ];
  for (let cy = 0; cy <= height; cy++) {
    for (let cx = 0; cx <= width; cx++) {
      const i = cy * stride + cx;
      grid[i * 2] = cx;
      grid[i * 2 + 1] = cy;
      if (cx === 0 || cy === 0 || cx === width || cy === height) {
        continue;
      }
      const links = [];
      for (const [dx, dy, ax, ay, bx, by] of edges) {
        if (
          Math.abs(at(cx + ax, cy + ay) - at(cx + bx, cy + by)) > CLIFF_STEP
        ) {
          links.push((cy + dy) * stride + cx + dx);
        }
      }
      if (links.length === 2) {
        cliffLinks.set(i, links);
      }
    }
  }
  for (let pass = 0; pass < 3; pass++) {
    const moved = [];
    for (const [i, [a, b]] of cliffLinks) {
      for (const k of [0, 1]) {
        const origin = k ? Math.floor(i / stride) : i % stride;
        const value =
          grid[i * 2 + k] * 0.4 + (grid[a * 2 + k] + grid[b * 2 + k]) * 0.3;
        moved.push(Math.max(origin - 0.4, Math.min(origin + 0.4, value)));
      }
    }
    let m = 0;
    for (const i of cliffLinks.keys()) {
      grid[i * 2] = moved[m++];
      grid[i * 2 + 1] = moved[m++];
    }
  }
  // Per cell: x, y, height for its SW, SE, NE and NW corners.
  const corners = new Float32Array(width * height * 12);
  const around = [
    [0, 0, 0],
    [-1, 0, 1],
    [-1, -1, 2],
    [0, -1, 3],
  ];
  for (let cy = 0; cy <= height; cy++) {
    for (let cx = 0; cx <= width; cx++) {
      const cells = [];
      for (const [dx, dy, corner] of around) {
        if (inside(cx + dx, cy + dy)) {
          const cell = (cy + dy) * width + cx + dx;
          cells.push({
            dx,
            dy,
            h: at(cx + dx, cy + dy),
            at: cell * 4 + corner,
          });
        }
      }
      cells.sort((p, q) => q.h - p.h);
      const groups = [];
      for (const cell of cells) {
        const last = groups.at(-1);
        if (last && last.at(-1).h - cell.h <= CLIFF_STEP) {
          last.push(cell);
        } else {
          groups.push([cell]);
        }
      }
      const i = cy * stride + cx;
      const middle = (group, k) =>
        group.reduce((sum, c) => sum + c[k] + 0.5, 0) / group.length;
      const top = groups[0].reduce((sum, c) => sum + c.h, 0) / groups[0].length;
      for (const group of groups) {
        const h = group.reduce((sum, c) => sum + c.h, 0) / group.length;
        let x = grid[i * 2];
        let y = grid[i * 2 + 1];
        if (group !== groups[0] && cells.length === 4) {
          let nx = middle(group, 'dx') - middle(groups[0], 'dx');
          let ny = middle(group, 'dy') - middle(groups[0], 'dy');
          const links = cliffLinks.get(i);
          if (links) {
            // Perpendicular to the smoothed cliff line, toward the low side.
            const tx = grid[links[1] * 2] - grid[links[0] * 2];
            const ty = grid[links[1] * 2 + 1] - grid[links[0] * 2 + 1];
            const sign = -ty * nx + tx * ny < 0 ? -1 : 1;
            nx = -ty * sign;
            ny = tx * sign;
          }
          const length = Math.hypot(nx, ny);
          const skirt = Math.min(0.45, (top - h) * 0.17);
          if (length > 1e-6) {
            x += (nx / length) * skirt;
            y += (ny / length) * skirt;
          }
        }
        for (const cell of group) {
          corners[cell.at * 3] = x;
          corners[cell.at * 3 + 1] = y;
          corners[cell.at * 3 + 2] = h;
        }
      }
    }
  }
  const hasWall = (cell, other, a, b, c, d) =>
    Math.abs(
      corners[(cell * 4 + a) * 3 + 2] - corners[(other * 4 + b) * 3 + 2],
    ) > 0.01 ||
    Math.abs(
      corners[(cell * 4 + d) * 3 + 2] - corners[(other * 4 + c) * 3 + 2],
    ) > 0.01;
  let quadCount = width * height;
  for (let y = 0; y < height; y++) {
    const rowBase = y * width;
    for (let x = 0; x < width; x++) {
      const cell = rowBase + x;
      if (x + 1 < width && hasWall(cell, cell + 1, 1, 0, 3, 2)) {
        quadCount++;
      }
      if (y + 1 < height && hasWall(cell, cell + width, 2, 1, 0, 3)) {
        quadCount++;
      }
    }
  }
  const topOffsets = new Uint32Array(width * height);
  const positions = new Float32Array(quadCount * 18);
  // Undisplaced grid coordinates keep per-cell shading glued to its own cell.
  const cells = new Float32Array(quadCount * 12);
  let pOff = 0;
  let cOff = 0;
  const push = (cell, corner) => {
    const k = (cell * 4 + corner) * 3;
    positions[pOff++] = corners[k];
    positions[pOff++] = corners[k + 2];
    positions[pOff++] = -corners[k + 1];
    const cx = cell % width;
    const cy = (cell - cx) / width;
    cells[cOff++] = cx + (corner === 1 || corner === 2 ? 1 : 0);
    cells[cOff++] = cy + (corner > 1 ? 1 : 0);
  };
  const quad = (c0, k0, c1, k1, c2, k2, c3, k3) => {
    push(c0, k0);
    push(c1, k1);
    push(c2, k2);
    push(c0, k0);
    push(c2, k2);
    push(c3, k3);
  };
  // Joins one cell's edge (a, d) to its neighbor's (b, c) where heights differ.
  // This order makes the normal face the lower cell whichever side is higher.
  for (let y = 0; y < height; y++) {
    const rowBase = y * width;
    for (let x = 0; x < width; x++) {
      const cell = rowBase + x;
      topOffsets[cell] = pOff;
      quad(cell, 0, cell, 1, cell, 2, cell, 3);
      if (x + 1 < width && hasWall(cell, cell + 1, 1, 0, 3, 2)) {
        quad(cell, 1, cell + 1, 0, cell + 1, 3, cell, 2);
      }
      if (y + 1 < height && hasWall(cell, cell + width, 2, 1, 0, 3)) {
        quad(cell, 2, cell + width, 1, cell + width, 0, cell, 3);
      }
    }
  }
  return { positions, cells, topOffsets };
}

// Zoom that shows a square of `span` map cells in the current frame, with some
// surroundings. `tilt` is the sine of the camera's height above the horizon:
// looking down at an angle fits more ground vertically.
export function spanZoom(span, viewWidth, viewHeight, tilt) {
  const cells = Math.max(12, span) * 1.3;
  const fit = Math.min(viewWidth, viewHeight / Math.max(0.2, tilt)) / cells;
  return Math.min(20, Math.max(0.35, fit));
}
