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
  const maxX = width - 1;
  const maxY = height - 1;
  const [low, high] = tierRange(heights, pathing);
  const tierSpan = high > low ? high - low : 0;
  const [sx, sy, sz] = SUN_DIRECTION;
  const flat = Math.hypot(sx, sz);
  const climb = sy / flat;
  const sunDx = sx / flat;
  const sunDy = -sz / flat;
  // Precomputed raymarch steps (SC2 Y runs opposite to Three.js Z).
  const rayX = new Float64Array(12);
  const rayY = new Float64Array(12);
  const rayClimb = new Float64Array(12);
  let rayCount = 0;
  for (let step = 0.35; step < 4.2; step += 0.35) {
    rayX[rayCount] = sunDx * step;
    rayY[rayCount] = sunDy * step;
    rayClimb[rayCount] = step * climb;
    rayCount++;
  }
  const ringDx = new Float64Array(8);
  const ringDy = new Float64Array(8);
  for (let i = 0; i < 8; i++) {
    const angle = (i * Math.PI) / 4;
    ringDx[i] = Math.cos(angle);
    ringDy[i] = Math.sin(angle);
  }
  const data = new Uint8Array(w * h * 4);
  const invDetail = 1 / detail;
  for (let py = 0; py < h; py++) {
    const y = (py + 0.5) * invDetail;
    const cy0 = y < 0 ? 0 : y > maxY ? maxY : y | 0;
    const rowOff = cy0 * width;
    const outRow = py * w;
    for (let px = 0; px < w; px++) {
      const x = (px + 0.5) * invDetail;
      const cx0 = x < 0 ? 0 : x > maxX ? maxX : x | 0;
      const ownIdx = rowOff + cx0;
      const own = heights[ownIdx];
      let shadow = 0;
      for (let s = 0; s < rayCount; s++) {
        const rx = x + rayX[s];
        const ry = y + rayY[s];
        const ix = rx < 0 ? 0 : rx >= width ? maxX : rx | 0;
        const iy = ry < 0 ? 0 : ry >= height ? maxY : ry | 0;
        const above =
          (heights[iy * width + ix] - own) * heightScale - rayClimb[s];
        if (above > 0) {
          const val = above >= 0.5 ? 1 : above * 2;
          if (val > shadow) {
            shadow = val;
            if (shadow >= 1) {
              break;
            }
          }
        }
      }
      let occlusion = 0;
      let drop = 0;
      let walkable = pathing[ownIdx] ? 2 : 0;
      for (let k = 0; k < 8; k++) {
        const dx = ringDx[k];
        const dy = ringDy[k];
        // radius 0.6
        let sx1 = x + dx * 0.6;
        let sy1 = y + dy * 0.6;
        let ix = sx1 < 0 ? 0 : sx1 >= width ? maxX : sx1 | 0;
        let iy = sy1 < 0 ? 0 : sy1 >= height ? maxY : sy1 | 0;
        let diff = (heights[iy * width + ix] - own) * heightScale;
        if (diff > 0.6) {
          occlusion += (diff >= 2.0 ? 1 : (diff - 0.6) / 1.4) * 0.0625;
        } else if (diff < -0.8) {
          const d = Math.min(-diff - 0.8, 1);
          if (d > drop) {
            drop = d;
          }
        }
        // radius 1.3
        sx1 = x + dx * 1.3;
        sy1 = y + dy * 1.3;
        ix = sx1 < 0 ? 0 : sx1 >= width ? maxX : sx1 | 0;
        iy = sy1 < 0 ? 0 : sy1 >= height ? maxY : sy1 | 0;
        diff = (heights[iy * width + ix] - own) * heightScale;
        if (diff > 0.6) {
          occlusion += (diff >= 2.0 ? 1 : (diff - 0.6) / 1.4) * 0.0625;
        }
        // walkable radii 0.5 and 1.0
        sx1 = x + dx * 0.5;
        sy1 = y + dy * 0.5;
        ix = sx1 < 0 ? 0 : sx1 >= width ? maxX : sx1 | 0;
        iy = sy1 < 0 ? 0 : sy1 >= height ? maxY : sy1 | 0;
        if (pathing[iy * width + ix]) {
          walkable++;
        }
        sx1 = x + dx;
        sy1 = y + dy;
        ix = sx1 < 0 ? 0 : sx1 >= width ? maxX : sx1 | 0;
        iy = sy1 < 0 ? 0 : sy1 >= height ? maxY : sy1 | 0;
        if (pathing[iy * width + ix]) {
          walkable++;
        }
      }
      const i = (outRow + px) * 4;
      const occ = Math.min(occlusion, 0.6);
      data[i] = Math.round(255 * (1 - 0.5 * shadow) * (1 - 0.9 * occ));
      data[i + 1] = Math.round(255 * drop);
      data[i + 2] = Math.round(
        255 * (tierSpan > 0 ? clamp((own - low) / tierSpan) : 0.5),
      );
      data[i + 3] = Math.round((255 * walkable) / 18);
    }
  }
  // `floor` is the lowest main walkable tier, as a raw height byte.
  return { data, width: w, height: h, floor: low };
}
