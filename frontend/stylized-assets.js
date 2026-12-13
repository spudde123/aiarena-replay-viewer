import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { finishInstances } from './instance-updates.js';
import { unitVisualScale } from './scene-math.js';

export const assetKey = (name) =>
  String(name)
    .toLowerCase()
    .replace(/[\s_-]/g, '');

export function burrowedModel(flags) {
  return (
    !!(flags & 2) && !(flags & (1 | 4 | 8 | 16 | 32 | 64 | 128 | 256 | 512))
  );
}

// Runtime MP type name; the authored pack uses the unsuffixed unit name.
const MODEL_BASES = new Map([['swarmhostmp', 'SwarmHost']]);
const BURROWED_BASES = new Map(
  Object.entries({
    widowmineburrowed: 'WidowMine',
    zerglingburrowed: 'Zergling',
    roachburrowed: 'Roach',
    droneburrowed: 'Drone',
    banelingburrowed: 'Baneling',
    hydraliskburrowed: 'Hydralisk',
    infestorburrowed: 'Infestor',
    queenburrowed: 'Queen',
    ravagerburrowed: 'Ravager',
    ultraliskburrowed: 'Ultralisk',
    lurkermpburrowed: 'Lurker',
    lurkerburrowed: 'Lurker',
    swarmhostburrowedmp: 'SwarmHost',
    swarmhostburrowed: 'SwarmHost',
  }),
);

export function modelAllowed(flags) {
  // Burrowed units may add a translucent type silhouette, never replace the ring.
  return (
    !(flags & (32 | 64 | 256 | 512)) &&
    (!(flags & 2) || !!(flags & 4) || burrowedModel(flags))
  );
}

export function obstacleAsset(name, footprint) {
  const key = assetKey(name);
  if (key.startsWith('unbuildable')) {
    return null; // pathable ground details, not boulders
  }
  if (key === 'xelnagatower' || key === 'xelnagahealingshrine') {
    return 'XelNagaTower';
  }
  if (key.startsWith('collapsible')) {
    if (/debris|pushunit/.test(key)) {
      return key.includes('rock') ? 'RockPile' : 'DebrisPile';
    }
    if (key.includes('rocktower')) {
      return 'CollapsibleRockTower';
    }
    if (/terran|purifier/.test(key) && key.includes('tower')) {
      return 'CollapsibleTerranTower';
    }
    return null;
  }
  if (!/^(destructible|rocks2x2|debris2x2)/.test(key)) {
    return null;
  }
  const shape = key.includes('ice')
    ? 'IcePile'
    : /debris|gate/.test(key)
      ? 'DebrisPile'
      : /rock|ramp/.test(key)
        ? 'RockPile'
        : null;
  if (!shape) {
    return null;
  }
  return (
    shape + (footprint?.[1] === 'clipped' || key.includes('6x6') ? '6x6' : '')
  );
}

export function modelRotation(record, row, footprint) {
  if (record.role === 'resource') {
    return 0;
  }
  if (record.role === 'obstacle') {
    return footprint?.[4] ?? row[7] ?? 0;
  }
  return !(row[10] & 4) || row[10] & (1 | 128) ? row[7] || 0 : 0;
}

export function modelScale(record, size, row, footprint, unitSize = 1) {
  const flags = row[10];
  const radius = row[6];
  const fixed = record.role === 'building' && !(flags & (1 | 128));
  let x;
  let z;
  if (record.role === 'resource' || (record.role === 'obstacle' && footprint)) {
    const [width, depth] = record.footprint;
    x = (footprint?.[2] || width) / width;
    z = (footprint?.[3] || depth) / depth;
  } else if (fixed) {
    const nominal = record.footprint;
    x = (footprint?.[2] || nominal) / nominal;
    z = (footprint?.[3] || nominal) / nominal;
  } else {
    x = z = (2 * radius) / Math.max(size.x, size.z);
  }
  const progress = row[9] == null ? 1 : 0.25 + 0.75 * row[9];
  const visual =
    record.role === 'unit' ? unitVisualScale(row, true, unitSize, true) : 1;
  return [x * visual, Math.min(x, z) * progress * visual, z * visual];
}

export function modelPresentation(record, row, footprint, unitSize = 1) {
  const scale = modelScale(record, record.size, row, footprint, unitSize);
  const { min, max } = record.geometry.boundingBox;
  // Preserve the 1x visual center for flyers; ground models keep their bottom anchor.
  const offset =
    row[10] & 1
      ? ((min.y + max.y) / 2) *
        (modelScale(record, record.size, row, footprint, 1)[1] - scale[1])
      : 0;
  const bottom = min.y * scale[1] + offset;
  const top = max.y * scale[1] + offset;
  return {
    scale,
    offset,
    bottom,
    top,
    height: top - bottom,
    center: (bottom + top) / 2,
  };
}

export function flattenModel(node) {
  const parts = [];
  node.updateWorldMatrix(true, true);
  node.traverse((object) => {
    if (!object.isMesh) {
      return;
    }
    const raw = object.geometry.index
      ? object.geometry.toNonIndexed()
      : object.geometry.clone();
    raw.applyMatrix4(object.matrixWorld);
    if (!raw.attributes.normal) {
      raw.computeVertexNormals();
    }
    const colors = new Float32Array(raw.attributes.position.count * 3);
    const weights = new Float32Array(raw.attributes.position.count);
    const mats = Array.isArray(object.material)
      ? object.material
      : [object.material];
    const groups = raw.groups.length
      ? raw.groups
      : [{ start: 0, count: raw.attributes.position.count, materialIndex: 0 }];
    for (const group of groups) {
      const material = mats[group.materialIndex] || mats[0];
      const team = material.name.toLowerCase().startsWith('sc2art_team');
      const color = team ? new THREE.Color(0.8, 0.8, 0.8) : material.color;
      for (let i = group.start; i < group.start + group.count; i++) {
        colors.set([color.r, color.g, color.b], i * 3);
        weights[i] = team ? 1 : 0;
      }
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', raw.attributes.position.clone());
    geometry.setAttribute('normal', raw.attributes.normal.clone());
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geometry.setAttribute('teamWeight', new THREE.BufferAttribute(weights, 1));
    raw.dispose();
    parts.push(geometry);
  });
  if (!parts.length) {
    throw new Error(`Asset node has no mesh: ${node.name}`);
  }
  const geometry = mergeGeometries(parts, false);
  for (const g of parts) {
    g.dispose();
  }
  geometry.computeBoundingBox();
  geometry.computeBoundingSphere();
  return geometry;
}

function assetMaterial() {
  const material = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.7,
    metalness: 0.1,
  });
  material.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
attribute float teamWeight;
varying float assetTeamWeight;
varying vec3 assetTeamColor;`,
      )
      .replace(
        '#include <color_vertex>',
        `vColor = vec4(color,1.0);
assetTeamWeight=teamWeight;
assetTeamColor=instanceColor;`,
      );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
varying float assetTeamWeight;
varying vec3 assetTeamColor;`,
      )
      .replace(
        '#include <color_fragment>',
        `diffuseColor.rgb *= mix(vColor.rgb,vColor.rgb*assetTeamColor,assetTeamWeight);`,
      );
  };
  material.customProgramCacheKey = () => 'sc2-stylized-team-panels-v1';
  return material;
}

export class StylizedAssets {
  constructor(scene) {
    this.root = new THREE.Group();
    this.root.name = 'Stylized units';
    scene.add(this.root);
    this.records = new Map();
    this.aliases = new Map();
    this.recordCache = new Map();
    this.groups = new Map();
    this.ready = false;
    this.error = null;
    this.material = assetMaterial();
    this.burrowedMaterial = assetMaterial();
    this.burrowedMaterial.transparent = true;
    this.burrowedMaterial.opacity = 0.35;
    this.burrowedMaterial.depthWrite = false;
    this.bound = new THREE.Sphere(new THREE.Vector3(), 1000);
  }
  async load() {
    if (this.promise) {
      return this.promise;
    }
    this.promise = (async () => {
      const response = await fetch('/stylized-units.json', {
        signal: AbortSignal.timeout(10000),
      });
      if (!response.ok) {
        throw new Error('Asset manifest unavailable');
      }
      const manifest = await response.json();
      if (
        manifest.version !== 1 ||
        !Array.isArray(manifest.models) ||
        manifest.models.length > 160
      ) {
        throw new Error('Invalid asset manifest');
      }
      for (const record of manifest.models) {
        const validSize = (n) => Number.isFinite(n) && n > 0 && n <= 16;
        if (
          !['unit', 'building', 'resource', 'obstacle'].includes(record.role) ||
          (record.role === 'building' && !validSize(record.footprint)) ||
          (['resource', 'obstacle'].includes(record.role) &&
            (!Array.isArray(record.footprint) ||
              record.footprint.length !== 2 ||
              !record.footprint.every(validSize)))
        ) {
          throw new Error('Invalid model role/footprint');
        }
      }
      const meshResponse = await fetch('/stylized-units.glb', {
        signal: AbortSignal.timeout(15000),
      });
      if (!meshResponse.ok) {
        throw new Error('Asset meshes unavailable');
      }
      const buffer = await meshResponse.arrayBuffer();
      if (buffer.byteLength > 16 * 1024 * 1024) {
        throw new Error('Asset pack exceeds size limit');
      }
      const gltf = await new GLTFLoader().parseAsync(buffer, '/');
      gltf.scene.updateMatrixWorld(true);
      for (const record of manifest.models) {
        const node = gltf.scene.getObjectByName(record.node);
        if (!node) {
          throw new Error(`Missing Blender asset: ${record.node}`);
        }
        const geometry = flattenModel(node);
        const size = geometry.boundingBox.getSize(new THREE.Vector3());
        if (
          ![size.x, size.y, size.z].every((n) => Number.isFinite(n) && n > 0)
        ) {
          throw new Error(`Invalid bounds: ${record.name}`);
        }
        this.records.set(record.name, { ...record, geometry, size });
        this.aliases.set(assetKey(record.name), record.name);
      }
      for (const [name, target] of Object.entries(manifest.aliases)) {
        if (!this.records.has(target)) {
          throw new Error(`Missing alias target: ${target}`);
        }
        this.aliases.set(assetKey(name), target);
      }
      gltf.scene.traverse((o) => {
        if (o.isMesh) {
          o.geometry.dispose();
          for (const m of Array.isArray(o.material)
            ? o.material
            : [o.material]) {
            m.dispose();
          }
        }
      });
      this.recordCache.clear();
      this.ready = true;
    })().catch((error) => {
      this.error = String(error);
      this.ready = false;
    });
    return this.promise;
  }
  setBounds(width, height) {
    this.bound = new THREE.Sphere(
      new THREE.Vector3(width / 2, 0, -height / 2),
      Math.hypot(width, height) + 128,
    );
    for (const group of this.groups.values()) {
      group.mesh.boundingSphere = this.bound.clone();
    }
  }
  record(name, flags, footprint = null) {
    if (!this.ready || !modelAllowed(flags)) {
      return null;
    }
    const cacheKey = `${name}|${flags & 1023}|${footprint?.[1] || ''}`;
    if (this.recordCache.has(cacheKey)) {
      return this.recordCache.get(cacheKey);
    }
    const key = assetKey(name);
    const target =
      this.aliases.get(key) ||
      MODEL_BASES.get(key) ||
      (burrowedModel(flags) ? BURROWED_BASES.get(key) : null) ||
      (flags & 8
        ? key.includes('rich')
          ? 'RichMineralField'
          : 'MineralField'
        : obstacleAsset(name, footprint));
    const record = this.records.get(target);
    const resolved =
      record && (!burrowedModel(flags) || record.role === 'unit')
        ? record
        : null;
    if (this.recordCache.size < 4096) {
      this.recordCache.set(cacheKey, resolved);
    }
    return resolved;
  }
  begin() {
    this.used = 0;
    for (const group of this.groups.values()) {
      group.used = 0;
    }
  }
  ensure(record, needed, burrowed = false) {
    const key = burrowed ? `${record.name}:burrowed` : record.name;
    let group = this.groups.get(key);
    if (group && needed <= group.capacity) {
      return group;
    }
    const capacity = Math.min(
      8192,
      2 ** Math.ceil(Math.log2(Math.max(32, needed))),
    );
    const mesh = new THREE.InstancedMesh(
      record.geometry,
      burrowed ? this.burrowedMaterial : this.material,
      capacity,
    );
    mesh.name = `Models_${key}`;
    mesh.frustumCulled = false;
    mesh.count = 0;
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    mesh.instanceColor = new THREE.InstancedBufferAttribute(
      new Float32Array(capacity * 3).fill(1),
      3,
    );
    mesh.boundingSphere = this.bound.clone();
    mesh.tags = group?.mesh.tags || [];
    if (group) {
      mesh.instanceMatrix.array.set(group.mesh.instanceMatrix.array);
      mesh.instanceColor.array.set(group.mesh.instanceColor.array);
      this.root.remove(group.mesh);
      group.mesh.dispose();
    }
    this.root.add(mesh);
    group = { mesh, capacity, used: group?.used || 0 };
    this.groups.set(key, group);
    return group;
  }
  // Keep picking tied to original capture facts when graphics flags are normalized.
  add(
    record,
    row,
    position,
    footprint,
    color,
    object,
    unitSize = 1,
    sourceRow = row,
  ) {
    const burrowed = burrowedModel(row[10]);
    const key = burrowed ? `${record.name}:burrowed` : record.name;
    const group = this.ensure(
      record,
      (this.groups.get(key)?.used || 0) + 1,
      burrowed,
    );
    const index = group.used++;
    const body = modelPresentation(record, row, footprint, unitSize);
    object.position.set(position[0], position[1] + body.offset, position[2]);
    // Blender models face +X. SC2 facing is counterclockwise from east.
    object.rotation.set(0, modelRotation(record, row, footprint), 0);
    object.scale.set(...body.scale);
    object.updateMatrix();
    group.mesh.setMatrixAt(index, object.matrix);
    group.mesh.setColorAt(index, color);
    group.mesh.tags[index] = sourceRow;
    this.used++;
    return body;
  }
  finish() {
    for (const group of this.groups.values()) {
      finishInstances(group.mesh, group.used);
    }
  }
  raycastObjects() {
    return [...this.groups.values()]
      .filter((g) => g.used > 0)
      .map((g) => g.mesh);
  }
}
