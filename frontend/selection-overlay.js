// Screen-space UI geometry; never infer hidden targets or issue game commands.
export function arrowOrders(unit) {
  // Show the queue head only, even when it has no resolvable target.
  return unit?.container_tag ? [] : (unit?.orders || []).slice(0, 1);
}
export function targetPoint(order, rows) {
  if (order.target_tag) {
    const row = rows.get(order.target_tag);
    return row ? { x: row[3], y: row[4], z: row[5] } : null;
  }
  const point = order.target_position;
  return point && Number.isFinite(point.x) && Number.isFinite(point.y)
    ? point
    : null;
}
export function surfaceHeight(point, terrain, bytes) {
  if (Number.isFinite(point.z)) {
    return point.z;
  }
  const { width, height } = terrain.heights;
  const x = Math.floor(point.x);
  const y = Math.floor(point.y);
  if (x < 0 || y < 0 || x >= width || y >= height) {
    return null;
  }
  return terrain.height_offset + terrain.height_scale * bytes[y * width + x];
}
export function inside(point, width, height) {
  return (
    point &&
    point.z >= -1 &&
    point.z <= 1 &&
    point.x >= 0 &&
    point.y >= 0 &&
    point.x <= width &&
    point.y <= height
  );
}
export function clipSegment(a, b, width, height) {
  if (![a.x, a.y, b.x, b.y, width, height].every(Number.isFinite)) {
    return null;
  }
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  let lo = 0;
  let hi = 1;
  for (const [p, q] of [
    [-dx, a.x],
    [dx, width - a.x],
    [-dy, a.y],
    [dy, height - a.y],
  ]) {
    if (p === 0) {
      if (q < 0) {
        return null;
      }
      continue;
    }
    const t = q / p;
    if (p < 0) {
      lo = Math.max(lo, t);
    } else {
      hi = Math.min(hi, t);
    }
    if (lo > hi) {
      return null;
    }
  }
  return {
    a: { x: a.x + lo * dx, y: a.y + lo * dy },
    b: { x: a.x + hi * dx, y: a.y + hi * dy },
  };
}
const overlaps = (a, b) =>
  a.x < b.x + b.width &&
  a.x + a.width > b.x &&
  a.y < b.y + b.height &&
  a.y + a.height > b.y;
export function popupRect(
  anchor,
  width,
  height,
  viewWidth,
  viewHeight,
  obstacles = [],
  radii = { x: 10, y: 10 },
) {
  const pad = 8;
  const gx = Math.max(18, radii.x + 12);
  const gy = Math.max(18, radii.y + 12);
  if (!inside(anchor, viewWidth, viewHeight) || width > viewWidth - 2 * pad) {
    return null;
  }
  for (const h of [
    ...new Set([Math.min(height, viewHeight - 2 * pad), 220, 150]),
  ]) {
    if (h > height || h > viewHeight - 2 * pad || h < 120) {
      continue;
    }
    for (const [x, y] of [
      [anchor.x + gx, anchor.y - h / 2],
      [anchor.x - width - gx, anchor.y - h / 2],
      [anchor.x - width / 2, anchor.y - h - gy],
      [anchor.x - width / 2, anchor.y + gy],
    ]) {
      const box = {
        x: Math.max(pad, Math.min(viewWidth - width - pad, x)),
        y: Math.max(pad, Math.min(viewHeight - h - pad, y)),
        width,
        height: h,
      };
      const unit = {
        x: anchor.x - radii.x,
        y: anchor.y - radii.y,
        width: radii.x * 2,
        height: radii.y * 2,
      };
      if (!overlaps(box, unit) && !obstacles.some((o) => overlaps(box, o))) {
        return box;
      }
    }
  }
  return null;
}
