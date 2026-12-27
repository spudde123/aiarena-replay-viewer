import assert from 'node:assert/strict';
import test from 'node:test';
import * as THREE from 'three';
import { EffectLayer } from './effects.js';
import { terrainGeometry } from './scene-math.js';

function layer() {
  const terrain = terrainGeometry(
    new Uint8Array([5, 5, 50, 50, 5, 5, 50, 50]),
    4,
    2,
    1,
    0,
  );
  return new EffectLayer(new THREE.Group(), terrain, 4, 2);
}

test('terrain instances follow both cliff levels, not vertical walls; time follows replay loops', () => {
  const effects = layer();
  const players = new Map([[1, { color: '#3388ff' }]]);
  const scan = [[6, 1, 2, 1, 0]];
  effects.update(scan, 224, players);
  const g = effects.ground.geometry;
  assert.equal(g.instanceCount, 8);
  assert.equal(g.attributes.effect.getZ(0), 13);
  assert.equal(g.attributes.sw.getY(1), 5);
  assert.equal(g.attributes.sw.getY(2), 50);
  const version = g.attributes.effect.version;
  assert.equal(effects.time.value, 10);
  effects.update(scan, 112, players);
  assert.equal(effects.time.value, 5);
  assert.equal(g.attributes.effect.version, version);
  effects.update([], 0, players);
  assert.equal(g.instanceCount, 0);
});

test('liberator zones, force field domes, reported radii, invalid rows and toggling', () => {
  const effects = layer();
  const players = new Map([[1, { color: '#ff4444' }]]);
  const rows = [
    [8, 1, 1, 1, 0],
    [9, 1, 2, 1, 6.25],
    [135, 1, 1, 1, 1.5],
    [135, 16, 3, 1, 1.5],
    [1, 1, 1, 1, 0], // Unsupported effect ID is ignored.
    [6, 1, Number.NaN, 1, 0],
  ];
  effects.update(rows, 8, players);
  assert.equal(effects.ground.geometry.attributes.effect.getZ(0), 5);
  assert.equal(effects.fields.count, 2);
  const matrix = new THREE.Matrix4();
  effects.fields.getMatrixAt(1, matrix);
  assert.deepEqual(matrix.elements.slice(12, 15), [3, 50, -1]);
  effects.update(null, 8, players);
  assert.equal(effects.fields.visible, false);
  assert.equal(effects.ground.visible, false);
  effects.update(rows, 8, players);
  assert.equal(effects.fields.count, 2);
  effects.update([[999, 1, 0, 0, 0]], 8, players);
  assert.equal(effects.ground.geometry.instanceCount, 0);
});
