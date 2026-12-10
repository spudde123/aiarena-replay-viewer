/* Decorative only: deterministic stone grain, never SC2 terrain/biome data. */
export const GROUND_TEXTURE_SIZE = 512;

function hash(x, y, seed) {
  let n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ seed;
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}
function noise(x, y, seed) {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const sx = fx * fx * (3 - 2 * fx);
  const sy = fy * fy * (3 - 2 * fy);
  const a = hash(ix, iy, seed);
  const b = hash(ix + 1, iy, seed);
  const c = hash(ix, iy + 1, seed);
  const d = hash(ix + 1, iy + 1, seed);
  return (a + (b - a) * sx) * (1 - sy) + (c + (d - c) * sx) * sy;
}
const byte = (value) => Math.round(Math.max(0, Math.min(1, value)) * 255);

export function groundBackdrop(
  width,
  height,
  heights,
  pathing,
  playable = [0, 0, width, height],
) {
  if (
    !Number.isInteger(width) ||
    !Number.isInteger(height) ||
    width < 1 ||
    height < 1 ||
    width > 1024 ||
    height > 1024 ||
    heights.length !== width * height ||
    pathing.length !== width * height
  ) {
    throw new Error('Invalid backdrop grids');
  }
  if (
    !Array.isArray(playable) ||
    playable.length !== 4 ||
    !playable.every(Number.isFinite)
  ) {
    throw new Error('Invalid playable bounds');
  }
  const histogram = new Uint32Array(256);
  let walkable = 0;
  for (let i = 0; i < heights.length; i++) {
    if (pathing[i]) {
      histogram[heights[i]]++;
      walkable++;
    }
  }
  // Ignore a handful of anomalously low walkable edge cells, not whole lower
  // playable tiers. Walkable cells themselves are never marked as background.
  const target = Math.max(1, Math.ceil(walkable * 0.05));
  let accumulated = 0;
  let floor = 0;
  for (; floor < 255; floor++) {
    accumulated += histogram[floor];
    if (accumulated >= target) {
      break;
    }
  }
  if (!walkable) {
    floor = 0;
  }
  const [x0, y0, x1, y1] = playable;
  const mask = new Uint8Array(width * height);
  const queue = new Uint32Array(width * height);
  let head = 0;
  let tail = 0;
  const outside = (x, y) => x < x0 || y < y0 || x >= x1 || y >= y1;
  function visit(x, y) {
    const i = y * width + x;
    if (!mask[i] && !pathing[i] && (outside(x, y) || heights[i] < floor - 8)) {
      mask[i] = 255;
      queue[tail++] = i;
    }
  }
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (
        x === 0 ||
        y === 0 ||
        x === width - 1 ||
        y === height - 1 ||
        outside(x, y)
      ) {
        visit(x, y);
      }
    }
  }
  while (head < tail) {
    const i = queue[head++];
    const x = i % width;
    const y = Math.floor(i / width);
    if (x > 0) {
      visit(x - 1, y);
    }
    if (x + 1 < width) {
      visit(x + 1, y);
    }
    if (y > 0) {
      visit(x, y - 1);
    }
    if (y + 1 < height) {
      visit(x, y + 1);
    }
  }
  return mask;
}

export function groundSurface(
  width,
  height,
  heights,
  size = GROUND_TEXTURE_SIZE,
  backdrop = null,
) {
  if (
    !Number.isInteger(width) ||
    !Number.isInteger(height) ||
    width < 1 ||
    height < 1 ||
    width > 1024 ||
    height > 1024 ||
    heights.length !== width * height
  ) {
    throw new Error('Invalid ground grid');
  }
  if (!Number.isInteger(size) || size < 2 || size > 1024) {
    throw new Error('Invalid ground texture size');
  }
  if (backdrop && backdrop.length !== width * height) {
    throw new Error('Invalid backdrop mask');
  }
  // No session IDs, clocks or camera state: reconnects give the same ground.
  let seed = Math.imul(width, 73856093) ^ Math.imul(height, 19349663);
  for (const value of heights) {
    seed = Math.imul(seed ^ value, 16777619);
  }
  const data = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const wx = ((x + 0.5) * width) / size;
      const wy = ((y + 0.5) * height) / size;
      const broad = noise(wx * 0.075, wy * 0.075, seed);
      const middle = noise(wx * 0.29, wy * 0.29, seed ^ 0x58ac);
      const small = noise(wx * 0.9, wy * 0.9, seed ^ 0x17fe);
      const grain = hash(x, y, seed ^ 0x37ca);
      const fleck = hash(x, y, seed ^ 0x72b1);
      const i = (y * size + x) * 4;
      // R: mottling; G: subdued grain and sparse light/dark specks; B: warm/cool.
      data[i] = byte(
        0.5 +
          (broad - 0.5) * 0.95 +
          (middle - 0.5) * 0.55 +
          (small - 0.5) * 0.2,
      );
      data[i + 1] = byte(
        0.5 +
          (grain - 0.5) * 0.65 +
          (fleck > 0.994 ? 0.28 : fleck < 0.008 ? -0.3 : 0),
      );
      data[i + 2] = byte(noise(wx * 0.11 + 31, wy * 0.11 + 7, seed ^ 0x3f24));
      const cell =
        Math.min(height - 1, Math.floor(wy)) * width +
        Math.min(width - 1, Math.floor(wx));
      data[i + 3] = backdrop ? 255 - backdrop[cell] : 255;
    }
  }
  return { data, width: size, height: size };
}
