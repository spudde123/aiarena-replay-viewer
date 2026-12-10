import assert from 'node:assert/strict';
import test from 'node:test';
import {
  GROUND_TEXTURE_SIZE,
  groundBackdrop,
  groundSurface,
} from './ground-surface.js';

test('ground decoration is repeatable, bounded RGBA and independent of mutable external state', () => {
  const heights = new Uint8Array(32 * 24).fill(128);
  const before = heights.slice();
  const a = groundSurface(32, 24, heights, 64);
  const b = groundSurface(32, 24, heights, 64);
  assert.equal(a.width, 64);
  assert.equal(a.height, 64);
  assert.equal(a.data.length, 64 * 64 * 4);
  assert.deepEqual(a, b);
  assert.deepEqual(heights, before);
  for (let i = 3; i < a.data.length; i += 4) {
    assert.equal(a.data[i], 255);
  }
  for (const channel of [0, 1, 2]) {
    const values = Array.from(
      { length: 64 * 64 },
      (_, i) => a.data[4 * i + channel],
    );
    assert.ok(Math.max(...values) - Math.min(...values) > 30);
  }
});

test('map geometry changes the decorative seed without modifying its source grids', () => {
  const heights = new Uint8Array(32 * 24).fill(128);
  const original = groundSurface(32, 24, heights, 32);
  heights[13] = 129;
  assert.notDeepEqual(groundSurface(32, 24, heights, 32).data, original.data);
  assert.notDeepEqual(groundSurface(24, 32, heights, 32).data, original.data);
});

test('default ground image is one 512 square, one-MiB base texture', () => {
  assert.equal(GROUND_TEXTURE_SIZE, 512);
  const image = groundSurface(184, 184, new Uint8Array(184 * 184));
  assert.equal(image.width, 512);
  assert.equal(image.height, 512);
  assert.equal(image.data.byteLength, 1048576);
});

test('only outer-connected low blocked ground becomes backdrop, never internal pits or walkable tiles', () => {
  const w = 7;
  const h = 7;
  const heights = new Uint8Array(w * h);
  const paths = new Uint8Array(w * h);
  for (let y = 1; y < 6; y++) {
    for (let x = 1; x < 6; x++) {
      heights[y * w + x] = 160;
      paths[y * w + x] = 1;
    }
  }
  heights[3 * w + 3] = 0;
  paths[3 * w + 3] = 0; // isolated interior pit
  paths[0] = 1; // even anomalous low walkable edge tiles must stay foreground
  const before = heights.slice();
  const pathBefore = paths.slice();
  const mask = groundBackdrop(w, h, heights, paths);
  assert.equal(mask[1], 255);
  assert.equal(mask[0], 0);
  assert.equal(mask[3 * w + 3], 0);
  assert.equal(mask[2 * w + 2], 0);
  assert.deepEqual(heights, before);
  assert.deepEqual(paths, pathBefore);
});

test('same-height blocked map surfaces stay foreground; explicit outer bounds can frame flat maps', () => {
  const heights = new Uint8Array(25).fill(160);
  const paths = new Uint8Array(25);
  paths[12] = 1;
  assert.ok(groundBackdrop(5, 5, heights, paths).every((v) => v === 0));
  const mask = groundBackdrop(5, 5, heights, paths, [1, 1, 4, 4]);
  assert.equal(mask[0], 255);
  assert.equal(mask[12], 0);
  assert.equal(mask[6], 0);
});

test('backdrop uses the existing texture alpha channel, without changing RGB decoration', () => {
  const heights = new Uint8Array(16).fill(160);
  const mask = new Uint8Array(16);
  mask[0] = 255;
  const original = groundSurface(4, 4, heights, 4);
  const decorated = groundSurface(4, 4, heights, 4, mask);
  assert.equal(decorated.data[3], 0);
  assert.equal(decorated.data[7], 255);
  for (let i = 0; i < original.data.length; i++) {
    if (i % 4 !== 3) {
      assert.equal(original.data[i], decorated.data[i]);
    }
  }
  assert.throws(() => groundSurface(4, 4, heights, 4, new Uint8Array(2)));
});

test('invalid decorative grid and texture dimensions are rejected', () => {
  for (const args of [
    [0, 1, new Uint8Array(0)],
    [2, 2, new Uint8Array(3)],
    [1025, 1, new Uint8Array(1025)],
    [2, 2, new Uint8Array(4), 1],
    [2, 2, new Uint8Array(4), 1025],
  ]) {
    assert.throws(() => groundSurface(...args));
  }
  assert.throws(() =>
    groundBackdrop(0, 1, new Uint8Array(0), new Uint8Array(0)),
  );
  assert.throws(() =>
    groundBackdrop(2, 2, new Uint8Array(4), new Uint8Array(3)),
  );
  assert.throws(() =>
    groundBackdrop(2, 2, new Uint8Array(4), new Uint8Array(4), [0, NaN, 2, 2]),
  );
});
