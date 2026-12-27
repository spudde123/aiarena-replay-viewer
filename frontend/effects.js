import * as THREE from 'three';

// Base75689 reports zero radius for spell effects. These are illustrative
// visual guides in map cells, not measured vision or range boundaries.
// Kind 135 is the raw ForceField unit type.
const FALLBACK_RADIUS = new Map([
  [6, 13], // Scanner Sweep
  [8, 5], // Liberator Defender Mode (targeting)
  [9, 5], // Liberator Defender Mode (active)
  [135, 1.5], // Force Field
]);

const groundVertex = `
attribute vec3 sw, se, ne, nw, team;
attribute vec4 effect;
varying vec2 p;
varying float kind;
varying vec3 accent;
void main() {
  // Reuse the exact two top triangles of each terrain tile, not cliff walls.
  vec3 world = mix(mix(sw, se, position.x), mix(nw, ne, position.x), position.y);
  p = (vec2(world.x, -world.z) - effect.xy) / effect.z;
  kind = effect.w;
  accent = team;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(world, 1.0);
}`;

const groundFragment = `
uniform float time;
varying vec2 p;
varying float kind;
varying vec3 accent;
const float tau = 6.2831853;
float band(float distanceToLine, float width, float aa) {
  return 1.0 - smoothstep(width, width + aa, abs(distanceToLine));
}
void main() {
  float r = length(p);
  float aa = clamp(fwidth(r), 0.002, 0.14);
  if (r > 1.0) discard;
  float a = atan(p.y, p.x + 0.00001);
  float edge = smoothstep(0.97 - aa * 1.6, 0.99, r);
  float ink = edge;
  float fill = 0.1;
  vec3 color;
  if (kind < 6.5) {
    // Scanner Sweep: subtle cyan zone with rotating radar sweep.
    color = vec3(0.05, 0.72, 1.0);
    float sweep = fract((a - time * 2.35) / tau);
    fill = 0.045 + 0.28 * pow(1.0 - sweep, 14.0);
    ink = max(band(r - 0.987, 0.005, aa), step(sweep, 0.006)) * 0.72;
  } else if (kind < 9.5) {
    // Liberator Defender Mode: dashed yellow while morphing, solid orange active.
    bool targeting = kind < 8.5;
    color = targeting ? vec3(1.0, 0.77, 0.06) : vec3(1.0, 0.28, 0.02);
    if (targeting) {
      ink *= step(0.0, sin(19.0 * a - time * 6.0));
    } else {
      ink = max(ink, band(r - 0.9, 0.008, aa) * 0.45);
    }
  } else {
    // Force Field base ring under the 3D hexagonal dome.
    color = vec3(0.04, 0.82, 1.0);
    ink = band(r - 0.94, 0.04, aa);
  }
  if (accent.r >= 0.0 && p.y < -0.86 && abs(p.x) < 0.13) {
    float ownerArc = band(r - 0.965, 0.016, aa);
    color = mix(color, accent, ownerArc);
    ink = max(ink, ownerArc);
  }
  gl_FragColor = vec4(color, mix(fill, 0.95, ink));
  #include <colorspace_fragment>
}`;

const fieldVertex = `
varying vec3 localPos;
void main() {
  localPos = position;
  gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0);
}`;

const fieldFragment = `
uniform float time;
varying vec3 localPos;
void main() {
  // Hexagonal lattice projected onto a low faceted energy dome.
  vec2 q = localPos.xz * 4.0;
  vec2 cell = vec2(1.0, 1.73205);
  vec2 v = abs(mod(q, cell) - 0.5 * cell);
  vec2 w = abs(mod(q + 0.5 * cell, cell) - 0.5 * cell);
  if (dot(w, w) < dot(v, v)) v = w;
  float edge = max(v.x, dot(v, vec2(0.5, 0.866)));
  float grid = smoothstep(0.43, 0.5, edge);
  float wave = 0.06 * sin(localPos.y * 12.0 - time * 4.0);
  gl_FragColor = vec4(0.07, 0.79, 1.0, 0.28 + grid * 0.48 + wave);
  #include <colorspace_fragment>
}`;

function material(time, vertexShader, fragmentShader) {
  return new THREE.ShaderMaterial({
    uniforms: { time },
    vertexShader,
    fragmentShader,
    transparent: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -2,
  });
}

function tiles(capacity) {
  const g = new THREE.InstancedBufferGeometry();
  g.setAttribute(
    'position',
    new THREE.Float32BufferAttribute([0, 0, 0, 1, 0, 0, 1, 1, 0, 0, 1, 0], 3),
  );
  g.setIndex([0, 1, 2, 0, 2, 3]);
  for (const name of ['sw', 'se', 'ne', 'nw', 'team', 'effect']) {
    const size = name === 'effect' ? 4 : 3;
    g.setAttribute(
      name,
      new THREE.InstancedBufferAttribute(
        new Float32Array(capacity * size),
        size,
      ),
    );
  }
  g.instanceCount = 0;
  return g;
}

export class EffectLayer {
  constructor(root, terrain, width, height) {
    this.terrain = terrain;
    this.width = width;
    this.height = height;
    this.time = { value: 0 };
    this.ground = new THREE.Mesh(
      tiles(1),
      material(this.time, groundVertex, groundFragment),
    );
    this.ground.frustumCulled = false;
    this.fields = new THREE.InstancedMesh(
      new THREE.SphereGeometry(1, 12, 4, 0, Math.PI * 2, 0, Math.PI / 2),
      material(this.time, fieldVertex, fieldFragment),
      1,
    );
    this.fields.frustumCulled = false;
    this.fields.count = 0;
    this._color = new THREE.Color();
    this._matrix = new THREE.Matrix4();
    root.add(this.ground, this.fields);
  }

  update(rows, loop, players) {
    this.time.value = loop / 22.4;
    if (this.last === rows && this.players === players) {
      return;
    }
    this.last = rows;
    this.players = players;
    const { positions, topOffsets } = this.terrain;
    const zones = [];
    let count = 0;
    let fields = 0;
    for (const [kind, owner, x, y, reported] of rows ?? []) {
      if (
        !FALLBACK_RADIUS.has(kind) ||
        !(x >= 0 && x < this.width && y >= 0 && y < this.height)
      ) {
        continue;
      }
      const radius =
        reported > 0 && reported <= 32 ? reported : FALLBACK_RADIUS.get(kind);
      // Smoothed corners can extend 0.4 cells beyond the original tile.
      const left = Math.max(0, Math.floor(x - radius - 0.4));
      const right = Math.min(this.width, Math.ceil(x + radius + 0.4));
      const bottom = Math.max(0, Math.floor(y - radius - 0.4));
      const top = Math.min(this.height, Math.ceil(y + radius + 0.4));
      count += (right - left) * (top - bottom);
      if (kind === 135) {
        fields++;
      }
      zones.push({ kind, owner, x, y, radius, left, right, bottom, top });
    }
    if (count > this.ground.geometry.attributes.effect.count) {
      this.ground.geometry.dispose();
      this.ground.geometry = tiles(count * 2);
    }
    if (fields > this.fields.instanceMatrix.count) {
      const old = this.fields;
      this.fields = new THREE.InstancedMesh(
        old.geometry,
        old.material,
        fields * 2,
      );
      this.fields.frustumCulled = false;
      old.parent.add(this.fields);
      old.removeFromParent();
      old.dispose();
    }
    const attrs = this.ground.geometry.attributes;
    let i = 0;
    let field = 0;
    for (const {
      kind,
      owner,
      x,
      y,
      radius,
      left,
      right,
      bottom,
      top,
    } of zones) {
      const tint = players.get(owner)?.color;
      if (tint) {
        this._color.set(tint);
      } else {
        this._color.setRGB(-1, -1, -1);
      }
      for (let cy = bottom; cy < top; cy++) {
        for (let cx = left; cx < right; cx++) {
          const k = topOffsets[cy * this.width + cx];
          attrs.sw.setXYZ(i, positions[k], positions[k + 1], positions[k + 2]);
          attrs.se.setXYZ(
            i,
            positions[k + 3],
            positions[k + 4],
            positions[k + 5],
          );
          attrs.ne.setXYZ(
            i,
            positions[k + 6],
            positions[k + 7],
            positions[k + 8],
          );
          attrs.nw.setXYZ(
            i,
            positions[k + 15],
            positions[k + 16],
            positions[k + 17],
          );
          attrs.team.setXYZ(i, this._color.r, this._color.g, this._color.b);
          attrs.effect.setXYZW(i, x, y, radius, kind);
          i++;
        }
      }
      if (kind === 135) {
        const k = topOffsets[Math.floor(y) * this.width + Math.floor(x)];
        const z = (positions[k + 1] + positions[k + 7]) / 2;
        this._matrix
          .makeScale(radius, radius * 0.68, radius)
          .setPosition(x, z, -y);
        this.fields.setMatrixAt(field++, this._matrix);
      }
    }
    this.ground.geometry.instanceCount = i;
    this.ground.visible = i > 0;
    this.fields.count = field;
    this.fields.visible = field > 0;
    if (field) {
      this.fields.instanceMatrix.needsUpdate = true;
    }
    if (i) {
      for (const attr of Object.values(attrs)) {
        if (attr.isInstancedBufferAttribute) {
          attr.needsUpdate = true;
        }
      }
    }
  }
}
