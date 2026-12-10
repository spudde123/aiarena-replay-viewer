import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import {
  blendRows,
  glyphKind,
  groundMarker,
  presentationRow,
  renderWorld,
} from './scene-math.js';
import {
  burrowedModel,
  flattenModel,
  StylizedAssets,
} from './stylized-assets.js';

const manifest = JSON.parse(
  readFileSync(
    new URL(
      '../src/sc2_remote_viewer/static/stylized-units.json',
      import.meta.url,
    ),
  ),
);
const bytes = readFileSync(
  new URL(
    '../src/sc2_remote_viewer/static/stylized-units.glb',
    import.meta.url,
  ),
);
const parsed = new GLTFLoader().parseAsync(
  bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength),
  '/',
);
function library() {
  const lib = new StylizedAssets(new THREE.Scene());
  lib.ready = true;
  for (const r of manifest.models) {
    lib.records.set(r.name, r);
    lib.aliases.set(r.name.toLowerCase(), r.name);
  }
  for (const [name, target] of Object.entries(manifest.aliases)) {
    lib.aliases.set(name.toLowerCase(), target);
  }
  return lib;
}
function dispose(lib) {
  for (const { mesh } of lib.groups.values()) {
    mesh.dispose();
  }
  lib.material.dispose();
  lib.burrowedMaterial.dispose();
}
const row = (flags, tag = '9007199254740993') => [
  tag,
  498,
  1,
  5,
  8,
  -2,
  0.5,
  1.2,
  1,
  1,
  flags,
  null,
];

test('burrowed combat/worker variants reuse only their known regular unit model', () => {
  const lib = library();
  assert.equal(lib.record('SwarmHostMP', 0), lib.record('SwarmHost', 0));
  for (const [variant, base] of Object.entries({
    WidowMineBurrowed: 'WidowMine',
    ZerglingBurrowed: 'Zergling',
    RoachBurrowed: 'Roach',
    DroneBurrowed: 'Drone',
    BanelingBurrowed: 'Baneling',
    HydraliskBurrowed: 'Hydralisk',
    InfestorBurrowed: 'Infestor',
    QueenBurrowed: 'Queen',
    RavagerBurrowed: 'Ravager',
    UltraliskBurrowed: 'Ultralisk',
    LurkerMPBurrowed: 'Lurker',
    SwarmHostBurrowedMP: 'SwarmHost',
  })) {
    assert.equal(lib.record(variant, 2), lib.record(base, 0), variant);
    assert.equal(lib.record(base, 2), lib.record(base, 0), base);
    assert.equal(
      lib.record(variant, 0),
      null,
      'low-level lookup uses presentation flags; deployed mines normalize before lookup',
    );
    for (const flags of [
      2 | 32,
      2 | 64,
      2 | 256,
      2 | 512,
      2 | 1,
      2 | 8,
      2 | 16,
      2 | 128,
    ]) {
      assert.equal(lib.record(variant, flags), null);
    }
  }
  for (const name of [
    'NewUnknownBurrowed',
    'CreepTumorBurrowed',
    'SupplyDepotLowered',
    'MarineBurrowed',
  ]) {
    assert.equal(lib.record(name, 2), null);
  }
  assert.equal(lib.record('Barracks', 2), null);
  dispose(lib);
});

test('burrowed silhouettes use separate transparent batches sharing unchanged geometry and exact tags', async () => {
  const gltf = await parsed;
  gltf.scene.updateMatrixWorld(true);
  const lib = library();
  const geometry = flattenModel(gltf.scene.getObjectByName('Asset_WidowMine'));
  const record = {
    ...lib.records.get('WidowMine'),
    geometry,
    size: geometry.boundingBox.getSize(new THREE.Vector3()),
  };
  lib.records.set('WidowMine', record);
  const object = new THREE.Object3D();
  const color = new THREE.Color('blue');
  const r = Object.freeze(row(2));
  const original = JSON.stringify(r);
  lib.begin();
  lib.add(record, row(0, 'normal'), [0, 0, 0], null, color, object, 1);
  for (let i = 0; i < 70; i++) {
    lib.add(
      record,
      i === 0 ? r : row(2, String(9000 + i)),
      [0, 0, 0],
      null,
      color,
      object,
      1,
    );
  }
  lib.finish();
  const normal = lib.groups.get('WidowMine').mesh;
  const ghost = lib.groups.get('WidowMine:burrowed').mesh;
  assert.equal(normal.geometry, ghost.geometry);
  assert.equal(normal.count, 1);
  assert.equal(ghost.count, 70);
  assert.equal(normal.material.transparent, false);
  assert.equal(normal.material.opacity, 1);
  assert.equal(ghost.material.transparent, true);
  assert.ok(ghost.material.opacity > 0 && ghost.material.opacity < 1);
  assert.equal(ghost.material.depthWrite, false);
  assert.deepEqual(ghost.instanceMatrix.updateRanges, [
    { start: 0, count: 70 * 16 },
  ]);
  assert.equal(ghost.tags[0][0], r[0]);
  const hit = new THREE.Raycaster(
    new THREE.Vector3(0, 10, 0),
    new THREE.Vector3(0, -1, 0),
  ).intersectObject(ghost)[0];
  assert.ok(hit);
  assert.equal(ghost.tags[hit.instanceId][10], 2);
  assert.equal(JSON.stringify(r), original);
  lib.begin();
  lib.add(record, row(0, r[0]), [0, 0, 0], null, color, object, 1);
  lib.finish();
  assert.equal(ghost.visible, false);
  assert.equal(ghost.count, 0);
  assert.deepEqual(ghost.instanceMatrix.updateRanges, []);
  assert.equal(normal.tags[0][0], r[0]);
  dispose(lib);
  geometry.dispose();
});

test('type silhouettes do not remove ground rings or invent burrow state across capture boundaries', () => {
  const a = row(0);
  const b = row(2);
  b[3] += 2;
  assert.equal(burrowedModel(2), true);
  assert.equal(burrowedModel(2 | 256), false);
  assert.equal(glyphKind(2, true, null), 8);
  assert.equal(groundMarker(2), true);
  const terrain = {
    heights: { width: 10, height: 10 },
    height_offset: 10,
    height_scale: 1,
  };
  assert.equal(renderWorld(b, terrain, new Uint8Array(100))[1], 10.04);
  assert.equal(blendRows([a], [b], 0.99, true)[0][10], 0);
  assert.equal(
    blendRows([a], [b], 0.99, true)[0][3],
    a[3],
    'mode changes must not blend poses',
  );
  assert.equal(blendRows([a], [b], 1, true)[0][10], 2);
});

test('real deployed mines with false raw burrow flag use mine silhouettes without rewriting captured facts', async () => {
  const fixture = JSON.parse(
    readFileSync(
      new URL('./fixtures/deployed-mines-5063663.json', import.meta.url),
    ),
  );
  const gltf = await parsed;
  gltf.scene.updateMatrixWorld(true);
  const lib = library();
  const geometry = flattenModel(gltf.scene.getObjectByName('Asset_WidowMine'));
  const record = {
    ...lib.records.get('WidowMine'),
    geometry,
    size: geometry.boundingBox.getSize(new THREE.Vector3()),
  };
  lib.records.set('WidowMine', record);
  const object = new THREE.Object3D();
  const color = new THREE.Color('blue');
  lib.begin();
  for (const captured of fixture.rows) {
    const raw = Object.freeze(captured);
    const before = JSON.stringify(raw);
    const visual = presentationRow(raw, fixture.type_name);
    assert.equal(raw[1], 500);
    assert.equal(raw[10], 0);
    assert.equal(visual[10], 2);
    assert.equal(lib.record(fixture.type_name, visual[10]), record);
    assert.equal(glyphKind(visual[10], true, null), 8);
    assert.equal(groundMarker(visual[10]), true);
    lib.add(record, visual, [0, 16.04, 0], null, color, object, 2, raw);
    assert.equal(JSON.stringify(raw), before);
    assert.equal(presentationRow(raw, 'WidowMine'), raw);
    assert.equal(presentationRow(raw, 'UnknownBurrowed'), raw);
    for (const flags of [1, 2, 4, 32, 64, 128, 256, 512]) {
      const other = [...raw];
      other[10] = flags;
      assert.equal(presentationRow(other, fixture.type_name), other);
    }
    const standing = [...raw];
    standing[1] = 498;
    const visualAt = (fraction) => {
      const presented = blendRows([standing], [raw], fraction, true)[0];
      return presentationRow(
        presented,
        presented[1] === 500 ? fixture.type_name : 'WidowMine',
      );
    };
    assert.equal(visualAt(0.99)[10], 0);
    assert.equal(visualAt(1)[10], 2);
  }
  lib.finish();
  const ghost = lib.groups.get('WidowMine:burrowed').mesh;
  assert.equal(ghost.count, fixture.rows.length);
  assert.ok(ghost.material.opacity > 0 && ghost.material.opacity < 1);
  assert.equal(ghost.tags[0], fixture.rows[0]);
  assert.equal(ghost.tags[0][10], 0);
  dispose(lib);
  geometry.dispose();
});
