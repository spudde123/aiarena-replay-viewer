import assert from 'node:assert/strict';
import test from 'node:test';
import * as THREE from 'three';
import {
  blendRows,
  coveredGeysers,
  DEFAULT_UNIT_SIZE,
  glyphPresentation,
  unitSize,
  unitVisualScale,
} from './scene-math.js';
import {
  modelPresentation,
  modelScale,
  StylizedAssets,
} from './stylized-assets.js';

const row = (tag = '9007199254740993', type = 48, owner = 1, flags = 0) => [
  tag,
  type,
  owner,
  35.5,
  49.5,
  15.982,
  0.5,
  0,
  1,
  1,
  flags,
];
const players = new Map([
  [1, {}],
  [2, {}],
]);
const types = new Map([
  [343, [343, 'SpacePlatformGeyser', true]],
  [20, [20, 'Refinery', true]],
]);
const gas = () => {
  const r = row('4327473153', 343, 16, 20);
  r[6] = 1.5;
  return r;
};
const refinery = () => {
  const r = row('4352901122', 20, 2, 20);
  r[6] = 1.688;
  return r;
};

test('visual size defaults to 1.5 and validates saved slider values', () => {
  assert.equal(DEFAULT_UNIT_SIZE, 1.5);
  for (const value of [
    null,
    undefined,
    '',
    false,
    0,
    -1,
    3.1,
    4,
    NaN,
    Infinity,
    'bad',
  ]) {
    assert.equal(unitSize(value), 1.5);
  }
  assert.equal(unitSize('1'), 1);
  assert.equal(unitSize('2'), 2);
  assert.equal(unitSize('1.6'), 1.6);
  assert.equal(unitSize('3'), 3);
  assert.equal(unitVisualScale(row(), true, 3), 3);
});

test('only non-building player units grow, not resources, neutrals or state markers', () => {
  const r = row();
  assert.equal(unitVisualScale(r, true), 1.5);
  assert.equal(unitVisualScale(r, false, 2), 1);
  for (const flags of [2, 4, 8, 16, 32, 64, 128, 256, 512, 1 | 4, 128 | 4]) {
    r[10] = flags;
    assert.equal(unitVisualScale(r, true, 2), 1, `flags ${flags}`);
  }
  r[10] = 1;
  assert.equal(unitVisualScale(r, true, 2), 2);
});

test('large units grow by the same width as small ones, keeping size order', () => {
  const width = (radius, size) => {
    const r = row();
    r[6] = radius;
    return 2 * radius * unitVisualScale(r, true, size);
  };
  assert.equal(width(0.375, 2), 1.5);
  assert.equal(width(0.875, 2), 2.75); // tank: 1.75 cells plus 1, not 3.5
  assert.equal(width(0.875, 1), 1.75);
  const widths = [0.375, 0.5, 0.625, 0.875, 1, 1.25].map((v) => width(v, 2));
  assert.deepEqual(
    widths,
    [...widths].sort((a, b) => a - b),
  );
});

test('mobile model scaling leaves building and neutral dimensions unchanged', () => {
  const r = row();
  const size = new THREE.Vector3(1, 1, 1);
  assert.deepEqual(
    modelScale({ role: 'unit' }, size, r, null, 1.4),
    [1.4, 1.4, 1.4],
  );
  assert.deepEqual(modelScale({ role: 'unit' }, size, r, null), [1, 1, 1]);
  r[10] = 4;
  assert.deepEqual(
    modelScale(
      { role: 'building', footprint: 3 },
      new THREE.Vector3(3, 2, 3),
      r,
      null,
      2,
    ),
    [1, 1, 1],
  );
  assert.deepEqual(
    modelScale({ role: 'resource', footprint: [2, 1] }, size, r, null, 2),
    [1, 1, 1],
  );
  r[10] = 2;
  assert.deepEqual(modelScale({ role: 'unit' }, size, r, null, 2), [2, 2, 2]);
  assert.equal(
    unitVisualScale(r, true, 2),
    1,
    'burrowed ground ring stays fixed',
  );
  assert.equal(
    unitVisualScale(r, true, 2, true),
    2,
    'burrowed model follows unit-size preference',
  );
  assert.equal(
    unitVisualScale(r, false, 2, true),
    1,
    'neutral bodies stay fixed',
  );
});

test('enlarged rendered instances have larger raycast hits and unchanged raw tags/poses', () => {
  const library = new StylizedAssets(new THREE.Scene());
  const geometry = new THREE.BoxGeometry(1, 1, 1);
  geometry.translate(0, 0.5, 0);
  geometry.computeBoundingBox();
  const record = {
    name: 'test',
    role: 'unit',
    geometry,
    size: new THREE.Vector3(1, 1, 1),
  };
  const r = Object.freeze(row());
  const before = JSON.stringify(r);
  const object = new THREE.Object3D();
  const hits = () =>
    new THREE.Raycaster(
      new THREE.Vector3(0.6, 5, 0),
      new THREE.Vector3(0, -1, 0),
    ).intersectObject(library.groups.get('test').mesh).length;
  library.begin();
  assert.equal(
    library.add(record, r, [0, 0, 0], null, new THREE.Color('blue'), object, 1)
      .top,
    1,
  );
  library.finish();
  assert.equal(hits(), 0);
  library.begin();
  assert.equal(
    library.add(
      record,
      r,
      [0, 0, 0],
      null,
      new THREE.Color('blue'),
      object,
      1.4,
    ).top,
    1.4,
  );
  library.finish();
  assert.ok(hits() > 0);
  assert.equal(library.groups.get('test').mesh.tags[0][0], r[0]);
  assert.equal(JSON.stringify(r), before);
  geometry.dispose();
  library.material.dispose();
  library.groups.get('test').mesh.dispose();
});

test('flying model centers stay fixed at 1x through 3x while ground models stay bottom-anchored', () => {
  const geometry = new THREE.BoxGeometry(1, 2, 1);
  geometry.translate(0, 2, 0);
  geometry.computeBoundingBox();
  const record = { role: 'unit', geometry, size: new THREE.Vector3(1, 2, 1) };
  const r = row();
  r[10] = 1;
  for (const size of [1, 1.4, 2, 3]) {
    const body = modelPresentation(record, r, null, size);
    assert.ok(Math.abs(body.center - 2) < 1e-9);
    assert.ok(Math.abs(body.height - 2 * size) < 1e-9);
    assert.ok(Math.abs(body.bottom - (2 - size)) < 1e-9);
  }
  r[10] = 0;
  for (const size of [1, 2, 3]) {
    assert.equal(modelPresentation(record, r, null, size).offset, 0);
  }
  geometry.dispose();
});

test('flying fallback glyphs preserve their center and ground glyphs preserve their base', () => {
  const r = row();
  r[10] = 1;
  const baseline = glyphPresentation(r, 2, 1);
  for (const size of [1, 1.4, 2, 3]) {
    const body = glyphPresentation(r, 2, size);
    assert.ok(Math.abs(body.center - baseline.center) < 1e-9);
    assert.ok(Math.abs(body.height - baseline.height * size) < 1e-9);
  }
  r[10] = 0;
  assert.equal(glyphPresentation(r, 0, 3).bottom, 0);
});

test('flying instances, raycasts and overlay bounds share the same centered transform', () => {
  const library = new StylizedAssets(new THREE.Scene());
  const geometry = new THREE.BoxGeometry(1, 2, 1);
  geometry.translate(0, 1, 0);
  geometry.computeBoundingBox();
  const record = {
    name: 'flying',
    role: 'unit',
    geometry,
    size: new THREE.Vector3(1, 2, 1),
  };
  const r = Object.freeze(row('overlord', 106, 1, 1));
  const before = JSON.stringify(r);
  const object = new THREE.Object3D();
  const position = [5, 10, 8];
  for (const size of [1, 2, 3]) {
    library.begin();
    const body = library.add(
      record,
      r,
      position,
      null,
      new THREE.Color('blue'),
      object,
      size,
    );
    library.finish();
    const world = geometry.boundingBox.clone().applyMatrix4(object.matrix);
    const center = world.getCenter(new THREE.Vector3());
    assert.equal(center.y, 11);
    assert.equal(world.min.y, position[1] + body.bottom);
    assert.equal(world.max.y, position[1] + body.top);
    const ray = new THREE.Raycaster(
      new THREE.Vector3(5, 30, 8),
      new THREE.Vector3(0, -1, 0),
    );
    assert.ok(
      ray.intersectObject(library.groups.get('flying').mesh).length > 0,
    );
  }
  assert.equal(JSON.stringify(r), before);
  geometry.dispose();
  library.material.dispose();
  library.groups.get('flying').mesh.dispose();
});

test('all gas-building families hide only the neutral geyser at the same location', () => {
  const g = Object.freeze(gas());
  const b = refinery();
  for (const name of [
    'Refinery',
    'RefineryRich',
    'Extractor',
    'ExtractorRich',
    'Assimilator',
    'AssimilatorRich',
    'Assimilator_Rich',
  ]) {
    const names = new Map(types);
    names.set(20, [20, name, true]);
    b[9] = 0.01; // Construction already occupies the site; do not wait for completion.
    assert.deepEqual([...coveredGeysers([g, b], names, players)], [g[0]], name);
  }
  assert.equal(g[0], '4327473153');
});

test('matching is conservative about position, height, ownership, names and flight', () => {
  const g = gas();
  for (const change of [
    (r) => (r[3] += 1),
    (r) => (r[5] += 2),
    (r) => (r[2] = 16),
    (r) => (r[10] |= 1),
    (r) => (r[10] = 16),
    (r) => (r[1] = 999),
  ]) {
    const b = refinery();
    change(b);
    assert.equal(coveredGeysers([g, b], types, players).size, 0);
  }
  const unknown = gas();
  unknown[1] = 999;
  assert.equal(coveredGeysers([unknown, refinery()], types, players).size, 0);
  const distant = gas();
  distant[0] = 'other';
  distant[3] += 5;
  assert.deepEqual(
    [...coveredGeysers([g, distant, refinery()], types, players)],
    [g[0]],
  );
});

test('covered geysers remain in immutable raw rows and return when the building is unreported', () => {
  const rows = Object.freeze([Object.freeze(gas()), Object.freeze(refinery())]);
  const before = JSON.stringify(rows);
  assert.equal(coveredGeysers(rows, types, players).size, 1);
  assert.equal(JSON.stringify(rows), before);
  assert.equal(coveredGeysers([rows[0]], types, players).size, 0);
});

test('gas-building births do not hide geysers before the displayed capture boundary', () => {
  const g = gas();
  const previous = [g];
  const current = [g, refinery()];
  assert.equal(
    coveredGeysers(blendRows(previous, current, 0.5, true), types, players)
      .size,
    0,
  );
  assert.equal(
    coveredGeysers(blendRows(previous, current, 1, true), types, players).size,
    1,
  );
});
