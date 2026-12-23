import assert from 'node:assert/strict';
import test from 'node:test';
import * as THREE from 'three';
import { createSun, fitSunShadow } from './sun-shadow.js';
import { terrainShade } from './terrain-shade.js';

const at = (shade, x, y, channel) =>
  shade.data[
    (Math.floor(y * (shade.height / 12)) * shade.width +
      Math.floor(x * (shade.width / 12))) *
      4 +
      channel
  ];

test('relief shading separates tiers, walkability and shaded cliff bases', () => {
  const heights = new Uint8Array(144);
  const paths = new Uint8Array(144).fill(1);
  for (let i = 0; i < 144; i++) {
    heights[i] = i % 12 < 6 ? 132 : 100; // high ground on the sunny west side
  }
  for (let y = 8; y < 12; y++) {
    paths.fill(0, y * 12 + 8, y * 12 + 12);
  }
  const before = heights.slice();
  const shade = terrainShade(12, 12, heights, paths, 0.125);
  assert.deepEqual(shade, terrainShade(12, 12, heights, paths, 0.125));
  assert.deepEqual(heights, before);
  assert.equal(at(shade, 2.5, 2.5, 2), 255);
  assert.equal(at(shade, 9.5, 2.5, 2), 0);
  assert.ok(at(shade, 6.5, 5.5, 0) < at(shade, 10.5, 5.5, 0)); // cliff shadow
  assert.ok(at(shade, 5.9, 5.5, 1) > 200 && at(shade, 2.5, 5.5, 1) === 0); // lip
  assert.equal(at(shade, 10.5, 10.5, 3), 0);
  assert.equal(at(shade, 2.5, 2.5, 3), 255);
  assert.throws(() => terrainShade(12, 12, heights, new Uint8Array(3), 0.125));
});

test('sun shadow covers the visible ground and holds still for tiny pans', () => {
  const sun = createSun(1024);
  const camera = new THREE.OrthographicCamera(-80, 80, 45, -45, 0.1, 2000);
  const target = new THREE.Vector3(50, 8, -50);
  camera.position.set(50, 160, 65);
  const radius = fitSunShadow(sun, camera, target);
  assert.ok(radius >= Math.hypot(80, 45));
  const placed = sun.position.clone();
  target.x += radius / 1024 / 8;
  camera.position.x += radius / 1024 / 8;
  fitSunShadow(sun, camera, target);
  assert.ok(sun.position.distanceTo(placed) < (radius * 2) / 1024);
  camera.zoom = 8;
  assert.ok(fitSunShadow(sun, camera, target) < radius / 3);
  sun.dispose();
});
