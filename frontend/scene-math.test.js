import assert from 'node:assert/strict';
import test from 'node:test';
import * as THREE from 'three';
import { decalGeometry, decalMaterial } from './ground-decals.js';
import {
  blendRows,
  clippedFootprint,
  cloakHint,
  DECALS,
  decodeGrid,
  footprintSlope,
  glyphColor,
  glyphHeight,
  glyphKind,
  groundTilt,
  presentationRow,
  renderWorld,
  spanZoom,
  stateHint,
  terrainGeometry,
  world,
} from './scene-math.js';

const row = (tag, x = 1) => [tag, 48, 1, x, 2, 14, 0.5, 0, 1, 1, 0];
test('utility bots use fixed neutral colors without changing other team/resource colors', () => {
  assert.equal(glyphColor('LabBot', '#ff0000', 5), '#b9a16b');
  assert.equal(glyphColor('Lab_Bot', '#0000ff', 5), '#b9a16b');
  assert.equal(glyphColor('CleaningBot', '#ff0000', 5), '#c3c8cb');
  assert.equal(glyphColor('CleaningBot', null, 5), '#c3c8cb');
  assert.equal(glyphColor('Marine', '#ff0000', 0), '#ff0000');
  assert.equal(glyphColor('VespeneGeyser', null, 4), '#70b48d');
  assert.equal(glyphColor('MineralField', null, 3), '#65bcea');
  assert.equal(glyphColor('Unknown', null, 5), '#7a8790');
});
test('ground decals are flat, fill plates exactly and never block or shade', () => {
  assert.deepEqual([...DECALS.keys()], [7, 8, 10, 11, 12]);
  for (const pattern of new Set(DECALS.values())) {
    const geometry = decalGeometry(pattern);
    geometry.computeBoundingBox();
    const { min, max } = geometry.boundingBox;
    assert.ok(Math.abs(min.y) < 1e-6 && Math.abs(max.y) < 1e-6, pattern);
    if (/hatch|slab/.test(pattern)) {
      assert.deepEqual([min.x, max.x, min.z, max.z], [-1, 1, -1, 1]);
    }
    const material = decalMaterial(pattern);
    assert.equal(material.transparent, true);
    assert.equal(material.depthWrite, false);
    geometry.dispose();
    material.dispose();
  }
  assert.throws(() => decalMaterial('unknown'));
});
test('markers lie on ramps but treat cliff edges as flat', () => {
  const terrain = { heights: { width: 5, height: 5 }, height_scale: 0.125 };
  const at = [...row('1'), null];
  at[3] = at[4] = 2.75;
  const grid = (f) =>
    Uint8Array.from({ length: 25 }, (_, i) => f(i % 5, Math.floor(i / 5)));
  assert.deepEqual(
    groundTilt(
      at,
      terrain,
      grid((x) => 100 + 2 * x),
    ),
    [0.25, 0, 0.0625],
  );
  assert.deepEqual(
    groundTilt(
      at,
      terrain,
      grid((x) => (x > 2 ? 116 : 100)),
    ),
    [0, 0, 0],
  );
  at[3] = 0.5;
  assert.deepEqual(
    groundTilt(
      at,
      terrain,
      grid((x) => 100 + x),
    ),
    [0, 0, 0],
  );
});
test('grid dimensions, byte count and bottom-left layout', () => {
  assert.deepEqual(
    [
      ...decodeGrid({
        width: 2,
        height: 2,
        data: btoa('\x01\x02\x03\x04'),
        encoding: 'u8-base64',
        origin: 'bottom_left',
      }),
    ],
    [1, 2, 3, 4],
  );
  assert.throws(() => decodeGrid({ width: 2048, height: 1 }));
  assert.throws(() =>
    decodeGrid({
      width: 2,
      height: 2,
      data: 'AA==',
      encoding: 'u8-base64',
      origin: 'bottom_left',
    }),
  );
});
test('six-cell rock outline leaves four whole corner cells out', () => {
  const p = clippedFootprint();
  const area =
    Math.abs(
      p.reduce((sum, [x, y], i) => {
        const [nx, ny] = p[(i + 1) % p.length];
        return sum + x * ny - y * nx;
      }, 0),
    ) / 2;
  assert.ok(Math.abs(area * 36 - 32) < 1e-9);
  assert.equal(p.length, 12);
});
test('town hall mask leaves 21 cells and cuts entire corner cells', () => {
  const points = clippedFootprint(5);
  const area =
    Math.abs(
      points.reduce((sum, [x, y], i) => {
        const [nx, ny] = points[(i + 1) % points.length];
        return sum + x * ny - y * nx;
      }, 0),
    ) / 2;
  assert.ok(Math.abs(area * 25 - 21) < 1e-9);
  const shape = new THREE.Shape();
  points.forEach(([x, y], i) => {
    if (i) {
      shape.lineTo(x, y);
    } else {
      shape.moveTo(x, y);
    }
  });
  shape.closePath();
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: 1,
    bevelEnabled: false,
  });
  geometry.rotateX(-Math.PI / 2);
  const mesh = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial());
  mesh.scale.set(5, 1, 5);
  mesh.updateMatrixWorld();
  const ray = new THREE.Raycaster();
  for (const [x, z] of [
    [-2, -2],
    [-2, 2],
    [2, -2],
    [2, 2],
  ]) {
    ray.set(new THREE.Vector3(x, 10, z), new THREE.Vector3(0, -1, 0));
    assert.equal(ray.intersectObject(mesh).length, 0);
  }
  for (const [x, z] of [
    [0, 0],
    [-2, 0],
    [2, 0],
    [0, 2],
  ]) {
    ray.set(new THREE.Vector3(x, 10, z), new THREE.Vector3(0, -1, 0));
    assert.ok(ray.intersectObject(mesh).length > 0);
  }
  geometry.dispose();
  mesh.material.dispose();
});
test('ground-level modes use decals and keep unknown states distinguishable', () => {
  const pad = row('depot');
  pad[10] = 4 | 32;
  const tumor = row('tumor');
  tumor[10] = 4 | 32 | 256;
  const pending = row('pending');
  pending[10] = 4 | 2 | 256;
  pending[9] = 0.5;
  assert.equal(glyphKind(pad[10], true), 7);
  assert.equal(glyphHeight(pad, 7), 0.04);
  assert.equal(glyphKind(tumor[10], true), 11);
  assert.equal(glyphKind(pending[10], true), 11);
  assert.match(stateHint(tumor[10]), /pass-through state hint/);
  assert.match(stateHint(pending[10]), /not marked pass-through/);
  assert.equal(glyphKind(2, true), 8);
  assert.equal(glyphKind(4 | 1, true, [1, 'townhall']), 2);
  assert.equal(glyphKind(4 | 128, true), 0);
  const active = row('active');
  active[10] = 4 | 64;
  assert.equal(glyphKind(active[10], true), 12); // own look, not the open hatch
  assert.match(stateHint(active[10]), /not assumed/);
  assert.equal(glyphKind(4, true, [1, 'townhall']), 9);
});
test('unbuildable details are flat regardless of neutral/structure classification', () => {
  const detail = row('plate');
  detail[10] = 512 | 4;
  detail[5] = -2;
  detail[3] = detail[4] = 0.5;
  const terrain = {
    heights: { width: 1, height: 1 },
    height_scale: 1,
    height_offset: 0,
  };
  assert.equal(glyphKind(detail[10], false), 10);
  assert.equal(glyphHeight(detail, 10), 0.04);
  assert.equal(renderWorld(detail, terrain, new Uint8Array([14]))[1], 14.04);
  assert.equal(detail[5], -2);
  assert.match(stateHint(detail[10]), /placement, not walking/);
  assert.equal(glyphKind(4, false), 1); // ordinary structures are not flattened
});
test('ground markers sit on the block surface without altering raw positions', () => {
  const r = row('burrow');
  r[3] = r[4] = 0.5;
  r[5] = -2;
  r[10] = 2;
  const terrain = {
    heights: { width: 2, height: 2 },
    height_scale: 1,
    height_offset: 0,
  };
  assert.equal(
    renderWorld(r, terrain, new Uint8Array([14, 14, 14, 14]))[1],
    14.04,
  );
  assert.equal(r[5], -2);
  r[10] = 1 | 4;
  assert.equal(
    renderWorld(r, terrain, new Uint8Array([14, 14, 14, 14]))[1],
    15.5,
  );
  assert.equal(glyphHeight(r, 2), 1.2);
  r[10] = 128 | 4;
  r[9] = 1;
  assert.equal(glyphHeight(r, 0), 1);
});
test('resource structures, neutral IDs and owned refineries use distinct glyphs', () => {
  assert.equal(glyphKind(4 | 8, false), 3);
  assert.equal(glyphKind(4 | 16, false), 4);
  assert.equal(glyphKind(4 | 16, true), 1);
  assert.equal(glyphKind(0, false), 5);
  assert.equal(glyphKind(0, true), 0);
  assert.equal(glyphKind(1, true), 2);
  assert.equal(glyphKind(4, false, [1, 'clipped']), 6);
});
test('SC2 coordinates preserve vertical height and north orientation', () => {
  assert.deepEqual(world(row('9007199254740993')), [1, 14, -2]);
});
test('interpolation preserves exact tags, holds health and lifecycle to boundary', () => {
  const a = row('9007199254740993');
  const b = row('9007199254740993', 3);
  b[8] = 0.5;
  const newborn = row('new');
  const result = blendRows([a, row('dead')], [b, newborn], 0.5, true);
  assert.equal(result[0][0], '9007199254740993');
  assert.equal(result[0][3], 2);
  assert.equal(result[0][8], 1);
  assert.equal(result[1][0], 'dead');
  assert.equal(result.length, 2);
  assert.deepEqual(blendRows([a], [b, newborn], 1, true), [b, newborn]);
  assert.deepEqual(blendRows([a], [b], 0, false), [b]);
});
test('teleports and morphs do not make invented motion', () => {
  const a = row('a');
  const b = row('a', 50);
  assert.equal(blendRows([a], [b], 0.5, true)[0][3], 1);
  b[3] = 3;
  b[1] = 105;
  const morph = blendRows([a], [b], 0.5, true)[0];
  assert.equal(morph[1], 48);
  assert.equal(morph[3], a[3]);
});
test('flat cells and vertical cliff faces, normals wind upward', () => {
  const flat = terrainGeometry(new Uint8Array([1, 1]), 2, 1, 1, 0);
  assert.equal(flat.positions.length, 36);
  const cliff = terrainGeometry(new Uint8Array([1, 3]), 2, 1, 1, 0);
  assert.equal(cliff.positions.length, 54);
  assert.deepEqual(
    Array.from(cliff.positions.slice(0, 9), (v) => v || 0),
    [0, 1, 0, 1, 1, 0, 1, 1, -1],
  );
});

test('ramps become continuous slopes while cliffs keep vertical separation', () => {
  // Four columns rising one quarter unit per cell: no walls, shared corners.
  const ramp = terrainGeometry(new Uint8Array([0, 1, 2, 3]), 4, 1, 0.25, 0);
  assert.equal(ramp.positions.length, 4 * 18);
  assert.equal(ramp.positions[3 * 1 + 1], 0.125); // averaged shared corner
  assert.equal(ramp.positions[18 + 1], 0.125);
  const cliff = terrainGeometry(new Uint8Array([0, 8, 8, 8]), 4, 1, 0.25, 0);
  assert.equal(cliff.positions.length, 4 * 18 + 18);
});

test('decorative cliff smoothing moves corners less than half a cell', () => {
  const size = 12;
  const heights = new Uint8Array(size * size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      heights[y * size + x] = x > y ? 16 : 0; // staircase diagonal
    }
  }
  const { positions, cells } = terrainGeometry(heights, size, size, 0.125, 0);
  let moved = 0;
  for (let i = 0; i < positions.length / 3; i++) {
    const dx = Math.abs(positions[i * 3] - cells[i * 2]);
    const dy = Math.abs(-positions[i * 3 + 2] - cells[i * 2 + 1]);
    assert.ok([0, 2].includes(positions[i * 3 + 1])); // heights stay exact
    assert.ok(dx < 0.85 && dy < 0.85);
    if (positions[i * 3 + 1] === 2) {
      assert.ok(dx <= 0.4 + 1e-6 && dy <= 0.4 + 1e-6); // buildable upper side
    }
    moved += dx + dy > 0.05 ? 1 : 0;
  }
  assert.ok(moved > 0);
});

test('footprint slopes describe true ramps only', () => {
  const terrain = { heights: { width: 12, height: 12 }, height_scale: 0.125 };
  const grid = (f) =>
    Uint8Array.from({ length: 144 }, (_, i) => f(i % 12, Math.floor(i / 12)));
  const at = [...row('1'), null];
  at[3] = at[4] = 6;
  const footprint = [0, 'clipped', 6, 6, 0];
  const slope = footprintSlope(
    at,
    footprint,
    terrain,
    grid((x, y) => 100 + 2 * x - 2 * y),
  );
  assert.ok(Math.abs(slope[0] - 0.25) < 1e-9);
  assert.ok(Math.abs(slope[1] + 0.25) < 1e-9);
  // Center lies between cells 5 and 6: 100 raw height units, scaled.
  assert.ok(Math.abs(slope[2] - 100 * 0.125) < 1e-9);
  assert.equal(
    footprintSlope(
      at,
      footprint,
      terrain,
      grid(() => 100),
    ),
    null,
  );
  assert.equal(
    footprintSlope(
      at,
      footprint,
      terrain,
      grid((x) => (x > 5 ? 116 : 100)),
    ),
    null,
  );
});

test('cloak bits change only the look, never motion or type handling', () => {
  const a = [...row('1'), null];
  const b = [...a];
  a[10] = 0;
  b[10] = 1024 | 2048;
  b[3] = a[3] + 2;
  assert.equal(blendRows([a], [b], 0.5, true)[0][3], a[3] + 1);
  b[10] |= 2;
  assert.equal(blendRows([a], [b], 0.5, true)[0], a);
  a[10] = 1024;
  assert.equal(presentationRow(a, 'WidowMineBurrowed')[10], 1024 | 2);
  assert.equal(glyphKind(1 | 1024, true, null), glyphKind(1, true, null));
  assert.equal(cloakHint(0), '');
  assert.equal(cloakHint(1024), 'cloaked');
  assert.equal(cloakHint(1024 | 2048), 'cloaked, detected');
});

test('spanZoom fits the span in both directions of any frame', () => {
  const tilt = 0.8;
  for (const [w, h] of [
    [240, 120],
    [120, 240],
    [120, 120],
  ]) {
    for (const span of [15, 30, 60]) {
      const zoom = spanZoom(span, w, h, tilt);
      assert.ok(w / zoom > span * 1.2, `width ${w}x${h} span ${span}`);
      assert.ok(h / zoom / tilt > span * 1.2, `height ${w}x${h} span ${span}`);
    }
  }
  // A single event has no size; keep its surroundings in view.
  assert.equal(spanZoom(0, 120, 120, tilt), spanZoom(12, 120, 120, tilt));
  assert.equal(spanZoom(256, 60, 60, 1), 0.35);
});
