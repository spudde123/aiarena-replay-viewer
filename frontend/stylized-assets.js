import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { finishInstances } from './instance-updates.js';
import {
  createOutline,
  outlineMaterial,
  outlineNormals,
} from './model-outline.js';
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

const MAX_REACH = 1.3;
// Share of a burrowed unit's height hidden below the ground.
const BURIED = 0.42;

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
    // `fit` is the authored body diameter; weapons and wings may reach past it,
    // but only so far: wide stances and wings shrink to stay near their radius.
    const reach = Math.max(size.x, size.z);
    x = z =
      (2 * radius) /
      (record.fit ? Math.max(record.fit, reach / MAX_REACH) : reach);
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
  let offset = 0;
  if (row[10] & 1) {
    offset =
      ((min.y + max.y) / 2) *
      (modelScale(record, record.size, row, footprint, 1)[1] - scale[1]);
  } else if (burrowedModel(row[10])) {
    offset = -BURIED * (max.y - min.y) * scale[1];
  }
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
    // The pack stores quantized integers; transforming those in place truncates.
    const source = raw.attributes.position;
    const floats = new Float32Array(source.count * 3);
    for (let i = 0; i < source.count; i++) {
      floats.set([source.getX(i), source.getY(i), source.getZ(i)], i * 3);
    }
    raw.setAttribute('position', new THREE.BufferAttribute(floats, 3));
    raw.applyMatrix4(object.matrixWorld);
    // Non-indexed positions give the flat, faceted normals the pack omits.
    raw.computeVertexNormals();
    const colors = new Float32Array(raw.attributes.position.count * 3);
    const weights = new Float32Array(raw.attributes.position.count);
    const glows = new Float32Array(raw.attributes.position.count);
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
      const glow = !team && material.emissive?.getHex() > 0;
      for (let i = group.start; i < group.start + group.count; i++) {
        colors.set([color.r, color.g, color.b], i * 3);
        weights[i] = team ? 1 : 0;
        glows[i] = glow ? 1 : 0;
      }
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', raw.attributes.position.clone());
    geometry.setAttribute('normal', raw.attributes.normal.clone());
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geometry.setAttribute('teamWeight', new THREE.BufferAttribute(weights, 1));
    geometry.setAttribute('glowWeight', new THREE.BufferAttribute(glows, 1));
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
  groundShade(geometry);
  geometry.setAttribute(
    'outlineNormal',
    new THREE.BufferAttribute(
      outlineNormals(
        geometry.attributes.position.array,
        geometry.attributes.normal.array,
      ),
      3,
    ),
  );
  return geometry;
}

// Darken surfaces toward the ground: cheap contact shading that also lifts the
// roofs, shoulders and wings that identify a model from above.
function groundShade(geometry) {
  const { min, max } = geometry.boundingBox;
  const { position, color, glowWeight } = geometry.attributes;
  const height = Math.max(max.y - min.y, 1e-6);
  for (let i = 0; i < position.count; i++) {
    if (glowWeight.getX(i)) {
      continue;
    }
    const t = Math.min(1, (position.getY(i) - min.y) / height / 0.7);
    const shade = 0.55 + 0.45 * t * (2 - t);
    color.setXYZ(
      i,
      color.getX(i) * shade,
      color.getY(i) * shade,
      color.getZ(i) * shade,
    );
  }
}

function assetMaterial() {
  const material = new THREE.MeshLambertMaterial({ vertexColors: true });
  material.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
attribute float teamWeight;
attribute float glowWeight;
varying float assetTeamWeight;
varying float assetGlow;
varying vec3 assetTeamColor;`,
      )
      .replace(
        '#include <color_vertex>',
        `vColor = vec4(color,1.0);
assetTeamWeight=teamWeight;
assetGlow=glowWeight;
assetTeamColor=instanceColor;
// Very dark player colors would sink into the ground; lift only those.
float teamLuminance=dot(assetTeamColor,vec3(.2126,.7152,.0722));
assetTeamColor=mix(assetTeamColor,vec3(1.),clamp((.16-teamLuminance)*1.1,0.,.16));`,
      );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
varying float assetTeamWeight;
varying float assetGlow;
varying vec3 assetTeamColor;`,
      )
      .replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>
totalEmissiveRadiance += vColor.rgb*assetGlow*.5;`,
      )
      .replace(
        '#include <color_fragment>',
        `diffuseColor.rgb *= mix(vColor.rgb,vColor.rgb*assetTeamColor,assetTeamWeight);`,
      );
  };
  material.customProgramCacheKey = () => 'sc2-stylized-team-panels-v2';
  return material;
}

/* Cloaked units: a see-through body with a bright rim and slow shimmer, unlike the
   flat fade of burrowed ones. Detected units are more solid with an amber rim. */
function cloakMaterial(time, detected) {
  const material = assetMaterial();
  const base = material.onBeforeCompile;
  const tint = detected ? '1.,.62,.22' : '.45,.85,1.';
  material.transparent = true;
  material.opacity = detected ? 0.55 : 0.36;
  material.depthWrite = false;
  material.onBeforeCompile = (shader) => {
    base(shader);
    shader.uniforms.cloakTime = time;
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        '#include <common>\nvarying vec3 cloakPosition;',
      )
      .replace(
        '#include <project_vertex>',
        `#include <project_vertex>
cloakPosition=(instanceMatrix*vec4(position,1.)).xyz;`,
      );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
uniform float cloakTime; varying vec3 cloakPosition;`,
      )
      .replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>
float cloakRim=1.-abs(dot(normal,normalize(isOrthographic?vec3(0.,0.,1.):vViewPosition)));
cloakRim*=cloakRim;
float cloakWave=sin(dot(cloakPosition,vec3(2.1,4.3,-2.1))-cloakTime*2.4);
cloakWave=smoothstep(.55,1.,cloakWave);
vec3 cloakTint=mix(vec3(${tint}),assetTeamColor,.35);
totalEmissiveRadiance += cloakTint*(cloakRim*.5+cloakWave*.25);
diffuseColor.a=clamp(diffuseColor.a+cloakRim*.4+cloakWave*.16,0.,.9);`,
      );
  };
  material.customProgramCacheKey = () =>
    `sc2-stylized-cloak-${detected ? 'detected' : 'hidden'}-v1`;
  return material;
}

// How an instance is drawn. Burrowed wins: SC2 may also report those as cloaked.
export function modelStyle(flags) {
  if (burrowedModel(flags)) {
    return 'burrowed';
  }
  if (flags & 1024) {
    return flags & 2048 ? 'detected' : 'cloaked';
  }
  return 'solid';
}

const styleKey = (record, style) =>
  style === 'solid' ? record.name : `${record.name}:${style}`;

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
    this.burrowedMaterial.opacity = 0.5;
    this.burrowedMaterial.depthWrite = false;
    this.cloakTime = { value: 0 };
    this.materials = {
      solid: this.material,
      burrowed: this.burrowedMaterial,
      cloaked: cloakMaterial(this.cloakTime, false),
      detected: cloakMaterial(this.cloakTime, true),
    };
    this.outlineMaterial = outlineMaterial();
    // Depth-only pass: translucent bodies show their surface, not their insides.
    this.maskMaterial = new THREE.MeshBasicMaterial({
      colorWrite: false,
      transparent: true, // sorted after opaque bodies and ground decals
      polygonOffset: true,
      polygonOffsetFactor: 1,
      polygonOffsetUnits: 4,
    });
    this.bound = new THREE.Sphere(new THREE.Vector3(), 1000);
  }
  async load() {
    if (this.promise) {
      return this.promise;
    }
    this.promise = (async () => {
      const [response, meshResponse] = await Promise.all([
        fetch('/stylized-units.json', { signal: AbortSignal.timeout(10000) }),
        fetch('/stylized-units.glb', { signal: AbortSignal.timeout(15000) }),
      ]);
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
              !record.footprint.every(validSize))) ||
          (record.fit !== undefined && !validSize(record.fit))
        ) {
          throw new Error('Invalid model role/footprint');
        }
      }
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
    this.animatedCount = 0;
    for (const group of this.groups.values()) {
      group.used = 0;
    }
  }
  ensure(record, needed, style = 'solid') {
    const key = styleKey(record, style);
    const solid = style === 'solid';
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
      this.materials[style],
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
    mesh.castShadow = solid;
    mesh.receiveShadow = solid;
    mesh.renderOrder = solid ? 0 : 2;
    if (group) {
      mesh.instanceMatrix.array.set(group.mesh.instanceMatrix.array);
      mesh.instanceColor.array.set(group.mesh.instanceColor.array);
      this.root.remove(group.mesh);
      group.mesh.dispose();
      for (const twin of [group.outline, group.mask]) {
        if (twin) {
          this.root.remove(twin);
          twin.dispose();
        }
      }
    }
    this.root.add(mesh);
    const outline =
      solid && record.geometry.attributes.outlineNormal
        ? createOutline(mesh, this.outlineMaterial)
        : null;
    const mask = solid ? null : createOutline(mesh, this.maskMaterial);
    if (mask) {
      mask.name = `${mesh.name}_mask`;
      mask.renderOrder = 1;
    }
    for (const twin of [outline, mask]) {
      if (twin) {
        this.root.add(twin);
      }
    }
    group = { mesh, outline, mask, capacity, used: group?.used || 0 };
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
    slope = null,
  ) {
    const style = modelStyle(row[10]);
    const used = this.groups.get(styleKey(record, style))?.used || 0;
    const group = this.ensure(record, used + 1, style);
    const index = group.used++;
    const body = modelPresentation(record, row, footprint, unitSize);
    object.position.set(position[0], position[1] + body.offset, position[2]);
    // Blender models face +X. SC2 facing is counterclockwise from east.
    object.rotation.set(0, modelRotation(record, row, footprint), 0);
    object.scale.set(...body.scale);
    object.updateMatrix();
    if (slope) {
      // Vertical shear only: the base follows a ramp, its footprint stays exact.
      const m = object.matrix.elements;
      for (const column of [0, 4, 8]) {
        m[column + 1] += slope[0] * m[column] - slope[1] * m[column + 2];
      }
    }
    group.mesh.setMatrixAt(index, object.matrix);
    group.mesh.setColorAt(index, color);
    group.mesh.tags[index] = sourceRow;
    this.used++;
    if (style === 'cloaked' || style === 'detected') {
      this.animatedCount++;
    }
    return body;
  }
  hasAnimated() {
    return this.animatedCount > 0;
  }
  finish() {
    for (const group of this.groups.values()) {
      finishInstances(group.mesh, group.used);
      // Matrices and colors are shared with (and uploaded by) the body mesh.
      for (const twin of [group.outline, group.mask]) {
        if (twin) {
          twin.count = group.used;
          twin.visible = group.used > 0;
        }
      }
    }
  }
  animate(now) {
    // Wrapped at a whole number of waves so the shimmer never jumps.
    this.cloakTime.value = (now / 1000) % ((2 * Math.PI * 100) / 2.4);
  }
  raycastObjects() {
    return [...this.groups.values()]
      .filter((g) => g.used > 0)
      .map((g) => g.mesh);
  }
}
