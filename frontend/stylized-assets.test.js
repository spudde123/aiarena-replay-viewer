import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { unitVisualScale } from './scene-math.js';
import {
  assetKey,
  flattenModel,
  modelAllowed,
  modelPresentation,
  modelRotation,
  modelScale,
  modelStyle,
  obstacleAsset,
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
const file = readFileSync(
  new URL(
    '../src/sc2_remote_viewer/static/stylized-units.glb',
    import.meta.url,
  ),
);
const parsed = new GLTFLoader().parseAsync(
  file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength),
  '/',
);
const row = (tag = '9007199254740993') => [
  tag,
  48,
  1,
  5,
  8,
  14,
  0.5,
  0,
  1,
  1,
  0,
];

test('all model nodes load as bounded static geometry with team and fixed panels', async () => {
  const gltf = await parsed;
  gltf.scene.updateMatrixWorld(true);
  assert.equal(manifest.version, 1);
  assert.ok(manifest.models.length >= 100);
  assert.equal(gltf.animations.length, 0);
  const names = new Set();
  for (const record of manifest.models) {
    assert.ok(!names.has(record.name));
    names.add(record.name);
    const node = gltf.scene.getObjectByName(record.node);
    assert.ok(node, record.name);
    const geometry = flattenModel(node);
    const size = geometry.boundingBox.getSize(new THREE.Vector3());
    assert.ok(size.x > 0 && size.y > 0 && size.z > 0, record.name);
    assert.ok(geometry.boundingBox.min.y >= -0.0001, record.name);
    assert.ok(geometry.attributes.position.count / 3 < 2000, record.name);
    assert.equal(
      geometry.attributes.position.count / 3,
      record.triangles,
      `${record.name} manifest triangle count`,
    );
    if (record.race === 'Neutral') {
      assert.ok(
        geometry.attributes.teamWeight.array.every((n) => n === 0),
        `${record.name} must not inherit player colors`,
      );
    } else {
      assert.ok(
        geometry.attributes.teamWeight.array.some((n) => n === 1),
        `${record.name} needs team identification`,
      );
    }
    assert.ok(
      geometry.attributes.teamWeight.array.some((n) => n === 0),
      `${record.name} needs fixed palette`,
    );
    assert.ok([...geometry.attributes.position.array].every(Number.isFinite));
    geometry.dispose();
  }
  for (const race of ['Terran', 'Zerg', 'Protoss']) {
    assert.ok(manifest.models.filter((r) => r.race === race).length > 25);
  }
  for (const target of Object.values(manifest.aliases)) {
    assert.ok(names.has(target), target);
  }
  assert.equal(manifest.aliases.FactoryTechLab, 'TechLab');
});

test('stationary Observer mode reuses the existing Observer mesh', () => {
  assert.equal(manifest.aliases.ObserverSiegeMode, 'Observer');
  const library = new StylizedAssets(new THREE.Scene());
  library.ready = true;
  const observer = manifest.models.find((r) => r.name === 'Observer');
  library.records.set('Observer', observer);
  library.aliases.set(assetKey('Observer'), 'Observer');
  library.aliases.set(
    assetKey('ObserverSiegeMode'),
    manifest.aliases.ObserverSiegeMode,
  );
  assert.equal(
    library.record('ObserverSiegeMode', 1),
    library.record('Observer', 1),
  );
  library.material.dispose();
});
test('Overlord cocoon variants reuse the regular Overlord model', () => {
  const library = new StylizedAssets(new THREE.Scene());
  library.ready = true;
  const overlord = manifest.models.find((r) => r.name === 'Overlord');
  library.records.set('Overlord', overlord);
  library.aliases.set(assetKey('Overlord'), 'Overlord');
  for (const name of ['OverlordCocoon', 'TransportOverlordCocoon']) {
    assert.equal(manifest.aliases[name], 'Overlord');
    library.aliases.set(assetKey(name), manifest.aliases[name]);
    assert.equal(library.record(name, 1), library.record('Overlord', 1));
  }
  library.material.dispose();
  library.burrowedMaterial.dispose();
});

test('semantic state markers override models and unknown names keep fallback', () => {
  assert.equal(assetKey('Siege Tank_Sieged'), 'siegetanksieged');
  for (const flags of [32, 64, 256, 512, 1 | 2, 2 | 32, 2 | 256]) {
    assert.equal(modelAllowed(flags), false);
  }
  assert.equal(modelAllowed(2), true);
  assert.equal(modelAllowed(1 | 4), true);
  assert.equal(modelAllowed(128 | 4), true);
  const library = new StylizedAssets(new THREE.Scene());
  library.ready = true;
  assert.equal(library.record('NewUnknownUnit', 0), null);
  library.material.dispose();
});

test('scaling retains addon and parent footprints instead of radius envelopes', () => {
  const r = row();
  r[10] = 4;
  r[6] = 1.125;
  const record = { role: 'building', footprint: 2 };
  const size = new THREE.Vector3(2, 1, 2);
  assert.deepEqual(
    modelScale(record, size, r, [0, 'rectangle', 2, 2]),
    [1, 1, 1],
  );
  assert.deepEqual(
    modelScale(
      { role: 'building', footprint: 3 },
      new THREE.Vector3(3, 2, 3),
      r,
      [0, 'rectangle', 3, 3],
    ),
    [1, 1, 1],
  );
  r[9] = 0.5;
  assert.deepEqual(
    modelScale(record, size, r, [0, 'rectangle', 2, 2]),
    [1, 0.625, 1],
  );
  r[10] = 1 | 4;
  r[9] = 1;
  assert.deepEqual(modelScale(record, size, r, null), [1.125, 1.125, 1.125]);
});

test('destructible families and collapsible tower states choose conservative obstacle art', () => {
  for (const [family, style] of [
    ['Rock', 'RockPile'],
    ['RockEx1', 'RockPile'],
    ['CityDebris', 'DebrisPile'],
    ['Ice', 'IcePile'],
  ]) {
    for (const suffix of [
      '4x4',
      '2x4Horizontal',
      '2x4Vertical',
      '2x6Horizontal',
      '2x6Vertical',
    ]) {
      assert.equal(obstacleAsset(`Destructible${family}${suffix}`), style);
    }
    assert.equal(obstacleAsset(`Destructible${family}6x6`), `${style}6x6`);
    for (const suffix of ['DiagonalHugeBLUR', 'DiagonalHugeULBR']) {
      assert.equal(obstacleAsset(`Destructible${family}${suffix}`), style);
    }
  }
  for (const name of [
    'DestructibleRampDiagonalHugeBLUR',
    'DestructibleDebrisRampDiagonalHugeULBR',
    'Rocks2x2NonConjoined',
    'Debris2x2NonConjoined',
    'DestructibleExpeditionGate6x6',
    'DestructibleRockEx1HorizontalHuge',
    'DestructibleIceVerticalHuge',
  ]) {
    assert.ok(obstacleAsset(name), name);
  }
  assert.equal(
    obstacleAsset('CollapsibleTerranTowerDiagonal'),
    'CollapsibleTerranTower',
  ); // real Ultralove type
  assert.equal(
    obstacleAsset('CollapsiblePurifierTowerDiagonal'),
    'CollapsibleTerranTower',
  );
  assert.equal(
    obstacleAsset('CollapsibleRockTowerRampLeftGreen'),
    'CollapsibleRockTower',
  );
  assert.equal(obstacleAsset('CollapsibleTerranTowerDebris'), 'DebrisPile');
  assert.equal(
    obstacleAsset('CollapsibleRockTowerPushUnitRampRight'),
    'RockPile',
  );
  assert.equal(obstacleAsset('UnbuildablePlatesDestructible'), null);
  assert.equal(obstacleAsset('UnbuildableRocksDestructible'), null);
  assert.equal(obstacleAsset('Marine'), null);
  const library = new StylizedAssets(new THREE.Scene());
  library.ready = true;
  for (const record of manifest.models) {
    library.records.set(record.name, record);
    library.aliases.set(assetKey(record.name), record.name);
  }
  assert.equal(
    library.record('DestructibleCityDebris6x6', 4).name,
    'DebrisPile6x6',
  );
  assert.equal(
    library.record('CollapsibleTerranTowerDiagonal', 4).name,
    'CollapsibleTerranTower',
  );
  assert.equal(library.record('UnbuildablePlatesDestructible', 4 | 512), null);
  library.material.dispose();
});

test('rock/debris/ice models stretch to footprint dimensions and preserve 6x6 corner holes', async () => {
  const gltf = await parsed;
  for (const family of ['RockPile', 'DebrisPile', 'IcePile']) {
    for (const clipped of [false, true]) {
      const record = manifest.models.find(
        (r) => r.name === family + (clipped ? '6x6' : ''),
      );
      assert.equal(record.role, 'obstacle');
      const geometry = flattenModel(gltf.scene.getObjectByName(record.node));
      const size = geometry.boundingBox.getSize(new THREE.Vector3());
      const nominal = clipped ? 6 : 2;
      assert.ok(
        Math.abs(size.x - nominal) < 1e-5 && Math.abs(size.z - nominal) < 1e-5,
      );
      assert.ok(geometry.attributes.teamWeight.array.every((n) => n === 0));
      if (clipped) {
        const material = new THREE.MeshBasicMaterial({
          side: THREE.DoubleSide,
        });
        const mesh = new THREE.Mesh(geometry, material);
        mesh.updateMatrixWorld(true);
        for (const x of [-2.5, 2.5]) {
          for (const z of [-2.5, 2.5]) {
            assert.equal(
              new THREE.Raycaster(
                new THREE.Vector3(x, 10, z),
                new THREE.Vector3(0, -1, 0),
              ).intersectObject(mesh).length,
              0,
              record.name,
            );
          }
        }
        assert.ok(
          new THREE.Raycaster(
            new THREE.Vector3(0, 10, 0),
            new THREE.Vector3(0, -1, 0),
          ).intersectObject(mesh).length > 0,
        );
        material.dispose();
      } else {
        const r = row();
        r[10] = 4;
        r[6] = 9;
        for (const [w, h] of [
          [2, 2],
          [4, 2],
          [2, 4],
          [6, 2],
          [2, 6],
          [4, 4],
          [12, 4],
          [4, 12],
        ]) {
          const scale = modelScale(record, size, r, [0, 'rectangle', w, h, 0]);
          assert.ok(
            Math.abs(size.x * scale[0] - w) < 1e-5 &&
              Math.abs(size.z * scale[2] - h) < 1e-5,
          );
        }
        assert.equal(
          modelRotation(record, r, [0, 'rectangle', 12, 4, -Math.PI / 4]),
          -Math.PI / 4,
        );
      }
      geometry.dispose();
    }
  }
});

test('XelNaga watchtower and healing shrine share neutral art without gameplay claims', async () => {
  const gltf = await parsed;
  const record = manifest.models.find((r) => r.name === 'XelNagaTower');
  assert.equal(record.role, 'obstacle');
  assert.equal(record.race, 'Neutral');
  assert.equal(obstacleAsset('XelNagaTower'), 'XelNagaTower');
  assert.equal(obstacleAsset('XelNagaHealingShrine'), 'XelNagaTower');
  assert.equal(manifest.aliases.XelNagaHealingShrine, 'XelNagaTower');
  const library = new StylizedAssets(new THREE.Scene());
  library.ready = true;
  library.records.set(record.name, record);
  assert.equal(library.record('XelNagaHealingShrine', 0), record);
  assert.equal(library.record('XelNagaHealingShrine', 512), null);
  library.material.dispose();
  const geometry = flattenModel(gltf.scene.getObjectByName(record.node));
  const size = geometry.boundingBox.getSize(new THREE.Vector3());
  assert.ok(size.y > 2.3);
  assert.ok(geometry.attributes.teamWeight.array.every((n) => n === 0));
  const r = row();
  r[6] = 1.5;
  r[10] = 4;
  const scale = modelScale(record, size, r, null);
  assert.ok(Math.abs(Math.max(size.x, size.z) * scale[0] - 3) < 1e-5);
  geometry.dispose();
});

test('actual flying models preserve their visual center at all unit sizes', async () => {
  const gltf = await parsed;
  for (const name of ['Overlord', 'Medivac', 'Phoenix', 'Mutalisk']) {
    const info = manifest.models.find((r) => r.name === name);
    const geometry = flattenModel(gltf.scene.getObjectByName(info.node));
    const record = {
      ...info,
      geometry,
      size: geometry.boundingBox.getSize(new THREE.Vector3()),
    };
    const r = row();
    r[10] = 1;
    r[6] = 1;
    const baseline = modelPresentation(record, r, null, 1);
    for (const size of [1, 1.4, 2, 3]) {
      const body = modelPresentation(record, r, null, size);
      const grown = unitVisualScale(r, true, size, true);
      assert.ok(Math.abs(body.center - baseline.center) < 1e-6, name);
      assert.ok(Math.abs(body.height - baseline.height * grown) < 1e-6, name);
    }
    geometry.dispose();
  }
});

test('collapsible tower art uses reported radius/facing when no named footprint exists', async () => {
  const gltf = await parsed;
  for (const name of ['CollapsibleRockTower', 'CollapsibleTerranTower']) {
    const record = manifest.models.find((r) => r.name === name);
    const geometry = flattenModel(gltf.scene.getObjectByName(record.node));
    const size = geometry.boundingBox.getSize(new THREE.Vector3());
    assert.equal(record.role, 'obstacle');
    assert.ok(size.y > 3);
    const r = row();
    r[6] = 2.938;
    r[7] = 2.3564;
    r[10] = 4;
    const scale = modelScale(record, size, r, null);
    assert.ok(Math.abs(Math.max(size.x, size.z) * scale[0] - r[6] * 2) < 1e-5);
    assert.equal(modelRotation(record, r, null), r[7]);
    geometry.dispose();
  }
});

test('mineral clusters keep exact 2x1 bounds, fixed colors and grid orientation', async () => {
  const gltf = await parsed;
  const library = new StylizedAssets(new THREE.Scene());
  library.ready = true;
  for (const name of ['MineralField', 'RichMineralField']) {
    const info = manifest.models.find((r) => r.name === name);
    assert.equal(info.role, 'resource');
    assert.deepEqual(info.footprint, [2, 1]);
    const geometry = flattenModel(gltf.scene.getObjectByName(info.node));
    const size = geometry.boundingBox.getSize(new THREE.Vector3());
    assert.ok(Math.abs(size.x - 2) < 1e-5 && Math.abs(size.z - 1) < 1e-5);
    assert.ok(geometry.attributes.teamWeight.array.every((n) => n === 0));
    const record = { ...info, geometry, size };
    library.records.set(name, record);
    library.aliases.set(assetKey(name), name);
    const r = row();
    r[10] = 8;
    r[6] = 9;
    r[7] = Math.PI / 2;
    assert.deepEqual(modelScale(record, size, r, null), [1, 1, 1]); // radius must not enlarge resources
    assert.deepEqual(
      modelScale(record, size, r, [0, 'rectangle', 2, 1]),
      [1, 1, 1],
    );
    const object = new THREE.Object3D();
    library.begin();
    library.add(record, r, [0, 0, 0], null, new THREE.Color('red'), object);
    library.finish();
    const transformed = geometry.boundingBox
      .clone()
      .applyMatrix4(object.matrix)
      .getSize(new THREE.Vector3());
    assert.ok(
      Math.abs(transformed.x - 2) < 1e-5 && Math.abs(transformed.z - 1) < 1e-5,
    );
    assert.equal(library.groups.get(name).mesh.tags[0][0], r[0]);
  }
  for (const name of [
    'MineralField750',
    'LabMineralField',
    'PurifierMineralField450',
    'BattleStationMineralField',
  ]) {
    assert.equal(library.record(name, 8).name, 'MineralField');
  }
  for (const name of ['RichMineralField750', 'PurifierRichMineralField']) {
    assert.equal(library.record(name, 8).name, 'RichMineralField');
  }
  assert.equal(library.record('UnknownNeutralResource', 16), null);
  for (const group of library.groups.values()) {
    group.mesh.geometry.dispose();
    group.mesh.dispose();
  }
  library.material.dispose();
});

test('normal and rich geysers are fixed-footprint, untinted hollow three-vent resources', async () => {
  const gltf = await parsed;
  const library = new StylizedAssets(new THREE.Scene());
  library.ready = true;
  for (const record of manifest.models) {
    library.records.set(record.name, record);
  }
  for (const [name, target] of Object.entries(manifest.aliases)) {
    library.aliases.set(assetKey(name), target);
  }
  for (const name of ['VespeneGeyser', 'RichVespeneGeyser']) {
    library.aliases.set(assetKey(name), name);
    const info = library.records.get(name);
    const geometry = flattenModel(gltf.scene.getObjectByName(info.node));
    const size = geometry.boundingBox.getSize(new THREE.Vector3());
    assert.equal(info.role, 'resource');
    assert.deepEqual(info.footprint, [3, 3]);
    assert.ok(size.x <= 3 && size.z <= 3 && size.x > 2.5 && size.z > 2.5);
    assert.ok(size.y > 1.5 && size.y < 2);
    assert.ok(info.triangles < 800);
    assert.ok(geometry.attributes.teamWeight.array.every((n) => n === 0));
    const color = geometry.attributes.color;
    const gasVertices = Array.from({ length: color.count }, (_, i) => [
      color.getX(i),
      color.getY(i),
      color.getZ(i),
    ]);
    assert.ok(
      gasVertices.some(([r, g, b]) =>
        name === 'VespeneGeyser'
          ? g > r * 1.5 && g > b * 1.5
          : b > r * 1.2 && g < r * 0.3,
      ),
    );
    const r = row();
    r[10] = 16;
    r[6] = 9;
    r[7] = Math.PI / 2;
    for (const unitSize of [1, 2, 3]) {
      assert.deepEqual(modelScale(info, size, r, null, unitSize), [1, 1, 1]);
    }
    assert.equal(modelRotation(info, r, null), 0);
    const mesh = new THREE.Mesh(
      geometry,
      new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }),
    );
    // Vertical rays enter each opening and hit its gas below the stone rim.
    for (const [x, y, height] of [
      [0.36, 0.34, 1.66],
      [-0.65, 0.08, 1.1],
      [0.02, -0.65, 0.78],
    ]) {
      const ray = new THREE.Raycaster(
        new THREE.Vector3(x, 5, -y),
        new THREE.Vector3(0, -1, 0),
      );
      const hit = ray.intersectObject(mesh, false)[0];
      assert.ok(hit);
      assert.ok(
        hit.point.y < height - 0.12 && hit.point.y > height - 0.32,
        `${name}: recessed vent ${x},${y}`,
      );
    }
    geometry.dispose();
    mesh.material.dispose();
  }
  for (const name of [
    'SpacePlatformGeyser',
    'ProtossVespeneGeyser',
    'PurifierVespeneGeyser',
    'ShakurasVespeneGeyser',
  ]) {
    assert.equal(library.record(name, 16).name, 'VespeneGeyser', name);
  }
  assert.equal(
    library.record('RichVespeneGeyser', 16).name,
    'RichVespeneGeyser',
  );
  for (const flag of [2, 32, 64, 256, 512]) {
    assert.equal(library.record('VespeneGeyser', flag), null);
  }
  library.material.dispose();
});

test('Raven AutoTurret has a team-marked mechanical building model', async () => {
  const gltf = await parsed;
  const record = manifest.models.find((r) => r.name === 'AutoTurret');
  assert.equal(record.race, 'Terran');
  assert.equal(record.role, 'building');
  assert.equal(record.footprint, 2);
  const geometry = flattenModel(gltf.scene.getObjectByName(record.node));
  assert.ok(geometry.attributes.teamWeight.array.some((n) => n === 1));
  assert.ok(geometry.boundingBox.max.y > 1 && geometry.boundingBox.max.y < 2);
  assert.deepEqual(
    modelScale(
      record,
      geometry.boundingBox.getSize(new THREE.Vector3()),
      row(),
      null,
    ),
    [1, 1, 1],
  );
  geometry.dispose();
});

test('instancing grows without losing exact tags and follows SC2 +X facing', () => {
  const scene = new THREE.Scene();
  const library = new StylizedAssets(scene);
  const geometry = new THREE.BoxGeometry(2, 1, 2);
  geometry.translate(0, 0.5, 0);
  geometry.computeBoundingBox();
  const record = {
    name: 'test',
    role: 'unit',
    geometry,
    size: new THREE.Vector3(2, 1, 2),
  };
  const object = new THREE.Object3D();
  const color = new THREE.Color('red');
  library.begin();
  for (let n = 0; n < 70; n++) {
    const r = row(String(BigInt('9007199254740993') + BigInt(n)));
    r[7] = Math.PI / 2;
    library.add(record, r, [n, 14, 0], null, color, object);
  }
  library.finish();
  const mesh = library.groups.get('test').mesh;
  assert.equal(mesh.count, 70);
  assert.equal(mesh.tags[0][0], '9007199254740993');
  assert.equal(mesh.instanceMatrix.count, 128);
  assert.equal(mesh.visible, true);
  assert.deepEqual(mesh.instanceMatrix.updateRanges, [
    { start: 0, count: 70 * 16 },
  ]);
  assert.deepEqual(mesh.instanceColor.updateRanges, [
    { start: 0, count: 70 * 3 },
  ]);
  const matrix = new THREE.Matrix4();
  mesh.getMatrixAt(0, matrix);
  const direction = new THREE.Vector3(1, 0, 0).transformDirection(matrix);
  assert.ok(Math.abs(direction.x) < 1e-6 && direction.z < -0.99); // north is negative Three.js Z
  library.begin();
  library.finish();
  assert.equal(mesh.count, 0);
  assert.equal(mesh.visible, false);
  assert.deepEqual(mesh.instanceMatrix.updateRanges, []);
  library.begin();
  const r = row('9007199254740993');
  library.add(record, r, [3, 14, 0], null, color, object);
  library.finish();
  assert.equal(mesh.visible, true);
  assert.equal(mesh.count, 1);
  assert.deepEqual(mesh.instanceMatrix.updateRanges, [{ start: 0, count: 16 }]);
  const ray = new THREE.Raycaster(
    new THREE.Vector3(3, 20, 0),
    new THREE.Vector3(0, -1, 0),
  );
  mesh.updateMatrixWorld();
  const hit = ray.intersectObject(mesh, false)[0];
  assert.equal(mesh.tags[hit.instanceId][0], r[0]);
  for (const angle of [0, Math.PI / 2, Math.PI, -Math.PI / 2, null]) {
    const facing = row('facing');
    facing[7] = angle;
    library.begin();
    library.add(record, facing, [0, 0, 0], null, color, object);
    library.finish();
    mesh.getMatrixAt(0, matrix);
    const forward = new THREE.Vector3(1, 0, 0).transformDirection(matrix);
    assert.ok(Math.abs(forward.x - Math.cos(angle ?? 0)) < 1e-6);
    assert.ok(Math.abs(forward.z + Math.sin(angle ?? 0)) < 1e-6);
  }
  geometry.dispose();
  library.material.dispose();
  mesh.dispose();
});

test('asset download failure is nonfatal and preserves geometric fallback', async () => {
  const original = globalThis.fetch;
  globalThis.fetch = async () => new Response('missing', { status: 404 });
  const library = new StylizedAssets(new THREE.Scene());
  try {
    await library.load();
    assert.equal(library.ready, false);
    assert.match(library.error, /unavailable/);
    assert.equal(library.record('Marine', 0), null);
  } finally {
    globalThis.fetch = original;
    library.material.dispose();
  }
});

test('shader applies team colors only through the authored mask', () => {
  const library = new StylizedAssets(new THREE.Scene());
  const shader = {
    vertexShader: '#include <common>\n#include <color_vertex>',
    fragmentShader: '#include <common>\n#include <color_fragment>',
  };
  library.material.onBeforeCompile(shader);
  assert.match(
    shader.fragmentShader,
    /mix\(vColor.rgb,vColor.rgb\*assetTeamColor,assetTeamWeight\)/,
  );
  assert.match(shader.vertexShader, /assetTeamColor=instanceColor/);
  library.material.dispose();
});

test('static models fill their exact map footprint and never overhang it', async () => {
  const gltf = await parsed;
  gltf.scene.updateMatrixWorld(true);
  for (const record of manifest.models.filter((r) => r.role !== 'unit')) {
    const [width, depth] = Array.isArray(record.footprint)
      ? record.footprint
      : [record.footprint, record.footprint];
    const geometry = flattenModel(gltf.scene.getObjectByName(record.node));
    const { position } = geometry.attributes;
    const ground = { x: 0, z: 0 };
    for (let i = 0; i < position.count; i++) {
      const x = Math.abs(position.getX(i));
      const z = Math.abs(position.getZ(i));
      assert.ok(x <= width / 2 + 1e-3 && z <= depth / 2 + 1e-3, record.name);
      if (position.getY(i) < 0.03) {
        ground.x = Math.max(ground.x, x);
        ground.z = Math.max(ground.z, z);
      }
      if (width >= 5) {
        // Town halls and 6x6 clusters leave whole one-cell corners free.
        assert.ok(
          x <= width / 2 - 1 + 0.02 || z <= depth / 2 - 1 + 0.02,
          `${record.name} corner`,
        );
      }
    }
    assert.ok(
      ground.x >= width / 2 - 0.07 && ground.z >= depth / 2 - 0.07,
      `${record.name} base must reach its footprint edges`,
    );
    geometry.dispose();
  }
});

test('unit bodies scale by their authored fit, not by protruding weapons', () => {
  const size = new THREE.Vector3(2.4, 2, 2);
  const r = row();
  assert.deepEqual(
    modelScale({ role: 'unit', fit: 2 }, size, r, null),
    [0.5, 0.5, 0.5],
  );
  // A sieged tank's legs may not make it much wider than its reported size.
  const wide = new THREE.Vector3(3.8, 2, 2);
  const [scale] = modelScale({ role: 'unit', fit: 2 }, wide, r, null);
  assert.ok(Math.abs(scale * 3.8 - 2 * r[6] * 1.3) < 1e-9);
  for (const record of manifest.models) {
    assert.equal(record.fit, record.role === 'unit' ? 2 : undefined);
  }
});

test('ramp obstacles shear vertically and keep their exact ground footprint', () => {
  const library = new StylizedAssets(new THREE.Scene());
  const geometry = new THREE.BoxGeometry(2, 1, 2);
  geometry.translate(0, 0.5, 0);
  geometry.computeBoundingBox();
  const record = {
    name: 'rock',
    role: 'obstacle',
    footprint: [2, 2],
    geometry,
    size: new THREE.Vector3(2, 1, 2),
  };
  const r = row();
  r[10] = 4;
  library.begin();
  library.add(
    record,
    r,
    [10, 5, -20],
    [0, 'rectangle', 6, 6, 0],
    new THREE.Color('red'),
    new THREE.Object3D(),
    1,
    r,
    [0.25, -0.5],
  );
  library.finish();
  const matrix = new THREE.Matrix4();
  library.groups.get('rock').mesh.getMatrixAt(0, matrix);
  // East edge rises by 3 * .25; north (negative Z) edge falls by 3 * .5.
  const corner = new THREE.Vector3(1, 0, -1).applyMatrix4(matrix);
  assert.ok(
    corner.distanceTo(new THREE.Vector3(13, 5 + 0.75 - 1.5, -23)) < 1e-6,
  );
  const center = new THREE.Vector3(0, 0, 0).applyMatrix4(matrix);
  assert.ok(center.distanceTo(new THREE.Vector3(10, 5, -20)) < 1e-6);
  geometry.dispose();
  library.material.dispose();
});

test('outlines share instance data with their model and are never pickable', async () => {
  const gltf = await parsed;
  const library = new StylizedAssets(new THREE.Scene());
  const info = manifest.models.find((r) => r.name === 'Marine');
  const geometry = flattenModel(gltf.scene.getObjectByName(info.node));
  const normals = geometry.attributes.outlineNormal;
  for (let i = 0; i < normals.count; i++) {
    const length = Math.hypot(
      normals.getX(i),
      normals.getY(i),
      normals.getZ(i),
    );
    assert.ok(Math.abs(length - 1) < 1e-5);
  }
  const record = {
    ...info,
    geometry,
    size: geometry.boundingBox.getSize(new THREE.Vector3()),
  };
  library.begin();
  for (let i = 0; i < 40; i++) {
    library.add(
      record,
      row(String(i)),
      [i, 0, 0],
      null,
      new THREE.Color('red'),
      new THREE.Object3D(),
    );
  }
  library.finish();
  const { mesh, outline } = library.groups.get('Marine');
  assert.equal(outline.instanceMatrix, mesh.instanceMatrix);
  assert.equal(outline.instanceColor, mesh.instanceColor);
  assert.equal(outline.count, 40);
  assert.deepEqual(library.raycastObjects(), [mesh]);
  library.begin();
  library.finish();
  assert.equal(outline.visible, false);
  geometry.dispose();
  library.material.dispose();
});

test('cloaked, detected and burrowed instances use separate shadowless looks', () => {
  assert.equal(modelStyle(1), 'solid');
  assert.equal(modelStyle(1 | 1024), 'cloaked');
  assert.equal(modelStyle(1024 | 2048), 'detected');
  assert.equal(modelStyle(2 | 1024), 'burrowed'); // burrow keeps its own look
  const library = new StylizedAssets(new THREE.Scene());
  const geometry = new THREE.BoxGeometry(2, 1, 2);
  geometry.computeBoundingBox();
  const record = {
    name: 'Banshee',
    role: 'unit',
    geometry,
    size: new THREE.Vector3(2, 1, 2),
  };
  library.begin();
  for (const flags of [1, 1 | 1024, 1 | 1024, 1 | 1024 | 2048]) {
    const r = row();
    r[10] = flags;
    library.add(
      record,
      r,
      [0, 0, 0],
      null,
      new THREE.Color('red'),
      new THREE.Object3D(),
    );
  }
  library.finish();
  const mesh = (key) => library.groups.get(key).mesh;
  assert.equal(mesh('Banshee').count, 1);
  assert.equal(mesh('Banshee').castShadow, true);
  assert.equal(mesh('Banshee:cloaked').count, 2);
  assert.equal(mesh('Banshee:detected').count, 1);
  for (const key of ['Banshee:cloaked', 'Banshee:detected']) {
    assert.equal(mesh(key).castShadow, false);
    assert.equal(mesh(key).material.transparent, true);
    assert.equal(library.groups.get(key).outline, null);
  }
  assert.equal(library.raycastObjects().length, 3); // still selectable
  geometry.dispose();
});

test('burrowed bodies sit partly below ground behind a depth-only mask', () => {
  const library = new StylizedAssets(new THREE.Scene());
  const geometry = new THREE.BoxGeometry(2, 1, 2);
  geometry.translate(0, 0.5, 0);
  geometry.computeBoundingBox();
  const size = new THREE.Vector3(2, 1, 2);
  const record = { name: 'Roach', role: 'unit', geometry, size };
  const r = row();
  assert.equal(modelPresentation(record, r, null).bottom, 0);
  r[10] = 2;
  const body = modelPresentation(record, r, null);
  assert.ok(body.bottom < 0 && body.top > body.height / 2);
  library.begin();
  library.add(
    record,
    r,
    [0, 0, 0],
    null,
    new THREE.Color('red'),
    new THREE.Object3D(),
  );
  library.finish();
  const { mesh, mask } = library.groups.get('Roach:burrowed');
  assert.equal(mask.instanceMatrix, mesh.instanceMatrix);
  assert.equal(mask.material.colorWrite, false);
  assert.ok(mask.renderOrder < mesh.renderOrder);
  assert.equal(mask.count, 1);
  assert.deepEqual(library.raycastObjects(), [mesh]);
  geometry.dispose();
});
