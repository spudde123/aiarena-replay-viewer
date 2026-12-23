/* Decorative relief baked once per map from its height and pathing grids.
   R: sun shadow and ambient occlusion, G: cliff-lip highlight,
   B: terrain tier (low to high), A: softened walkability. */

// Direction toward the sun in Three.js axes; SC2 north is negative Z.
export const SUN_DIRECTION = [-0.55, 0.8, 0.25];

const clamp = (value) => Math.max(0, Math.min(1, value));

// Walkable height range without letting a few odd cells stretch it.
function tierRange(heights, pathing) {
  const histogram = new Uint32Array(256);
  let total = 0;
  for (let i = 0; i < heights.length; i++) {
    if (pathing[i]) {
      histogram[heights[i]]++;
      total++;
    }
  }
  const quantile = (fraction) => {
    let sum = 0;
    for (let value = 0; value < 256; value++) {
      sum += histogram[value];
      if (sum > total * fraction) {
        return value;
      }
    }
    return 255;
  };
  return total ? [quantile(0.03), quantile(0.97)] : [0, 255];
}

export function terrainShade(width, height, heights, pathing, heightScale) {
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
    throw new Error('Invalid terrain shade grids');
  }
  const detail = Math.max(
    1,
    Math.min(3, Math.floor(768 / Math.max(width, height))),
  );
  const w = width * detail;
  const h = height * detail;
  const cell = (x, y) =>
    Math.max(0, Math.min(height - 1, Math.floor(y))) * width +
    Math.max(0, Math.min(width - 1, Math.floor(x)));
  const [low, high] = tierRange(heights, pathing);
  const [sx, sy, sz] = SUN_DIRECTION;
  const flat = Math.hypot(sx, sz);
  const climb = sy / flat;
  const ring = Array.from({ length: 8 }, (_, i) => {
    const angle = (i * Math.PI) / 4;
    return [Math.cos(angle), Math.sin(angle)];
  });
  const data = new Uint8Array(w * h * 4);
  for (let py = 0; py < h; py++) {
    for (let px = 0; px < w; px++) {
      const x = (px + 0.5) / detail;
      const y = (py + 0.5) / detail;
      const own = heights[cell(x, y)];
      let shadow = 0;
      for (let step = 0.35; step < 4.2; step += 0.35) {
        // SC2 Y runs opposite to Three.js Z.
        const other =
          heights[cell(x + (sx / flat) * step, y - (sz / flat) * step)];
        const above = (other - own) * heightScale - step * climb;
        shadow = Math.max(shadow, clamp(above / 0.5));
      }
      let occlusion = 0;
      let drop = 0;
      let walkable = 0;
      for (const [dx, dy] of ring) {
        for (const radius of [0.6, 1.3]) {
          const difference =
            (heights[cell(x + dx * radius, y + dy * radius)] - own) *
            heightScale;
          occlusion += clamp((difference - 0.6) / 1.4) / 16;
          if (radius < 1) {
            drop = Math.max(drop, clamp((-difference - 0.8) / 1));
          }
        }
        walkable += pathing[cell(x + dx * 0.5, y + dy * 0.5)] ? 1 : 0;
        walkable += pathing[cell(x + dx, y + dy)] ? 1 : 0;
      }
      walkable += pathing[cell(x, y)] ? 2 : 0;
      const i = (py * w + px) * 4;
      data[i] = Math.round(
        255 * (1 - 0.5 * shadow) * (1 - 0.9 * Math.min(0.6, occlusion)),
      );
      data[i + 1] = Math.round(255 * drop);
      data[i + 2] = Math.round(
        255 * (high > low ? clamp((own - low) / (high - low)) : 0.5),
      );
      data[i + 3] = Math.round((255 * walkable) / 18);
    }
  }
  // `floor` is the lowest main walkable tier, as a raw height byte.
  return { data, width: w, height: h, floor: low };
}
