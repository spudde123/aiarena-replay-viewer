import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { FiringPulses } from './firing-pulses.js';
import { decalGeometry, decalMaterial } from './ground-decals.js';
import { groundBackdrop, groundSurface } from './ground-surface.js';
import { createHealthBars, setHealthBar } from './health-bars.js';
import { finishInstances } from './instance-updates.js';
import { outlineWidth } from './model-outline.js';
import {
  blendRows,
  CLOAK_FLAGS,
  clippedFootprint,
  cloakHint,
  coveredGeysers,
  DECALS,
  decodeGrid,
  footprintSlope,
  glyphKind,
  glyphPresentation,
  groundTilt,
  presentationRow,
  renderWorld,
  spanZoom,
  stateHint,
  terrainGeometry,
  unitSize,
  unitVisualScale,
} from './scene-math.js';
import {
  arrowOrders,
  clipSegment,
  inside,
  popupRect,
  surfaceHeight,
  targetPoint,
} from './selection-overlay.js';
import {
  burrowedModel,
  modelPresentation,
  StylizedAssets,
} from './stylized-assets.js';
import { createSun, fitSunShadow } from './sun-shadow.js';
import { TacticalInput } from './tactical-input.js';
import { terrainMaterial } from './terrain-material.js';
import { terrainShade } from './terrain-shade.js';

const $ = (id) => document.getElementById(id);

class TacticalView {
  constructor() {
    this.canvas = $('tactical-canvas');
    this.active = false;
    this.epoch = 0;
    this.blendFraction = 1;
    this.allowBlend = false;
    this.firing = new FiringPulses();
    this.types = new Map();
    this.typeKeys = new Map();
    this.players = new Map();
    this.rows = [];
    this.lastStateFrame = -1;
    this.lastStatusText = null;
    this.lastHoverText = '';
    this.pendingHover = null;
    this.arrowsVisible = false;
    this.canvas.addEventListener('webglcontextlost', (event) => {
      event.preventDefault();
      this.stop();
      this.fail(
        'WebGL context lost; reload the page to restore Tactical view.',
      );
    });
    $('scene-reset').onclick = () => this.reset();
    // The usage hint has done its job after the first pan, zoom or click.
    this.usageHint = $('scene-hover').textContent;
    const dismiss = () => {
      if (this.usageHint) {
        this.usageHint = '';
        $('scene-hover').textContent = '';
      }
    };
    this.canvas.addEventListener('pointerdown', dismiss, { passive: true });
    this.canvas.addEventListener('wheel', dismiss, { passive: true });
    let saved = null;
    try {
      saved = localStorage.getItem('sc2-unit-size');
    } catch (_) {
      /* Storage may be disabled. */
    }
    this.setUnitSize(saved);
    $('unit-size').oninput = () => {
      this.setUnitSize($('unit-size').value);
      try {
        localStorage.setItem('sc2-unit-size', String(this.unitSize));
      } catch (_) {
        /* Keep the in-memory preference. */
      }
    };
  }
  setUnitSize(value) {
    this.unitSize = unitSize(value);
    $('unit-size').value = String(this.unitSize);
    $('unit-size').setAttribute(
      'aria-valuetext',
      `${this.unitSize.toFixed(1)}× (visual only)`,
    );
    $('unit-size-value').textContent = `${this.unitSize.toFixed(1)}×`;
  }
  presentationRow(row) {
    return row[10] & ~CLOAK_FLAGS
      ? row
      : presentationRow(row, this.types.get(row[1])?.[1]);
  }
  rowScale(row, model = false) {
    return unitVisualScale(row, this.players.has(row[2]), this.unitSize, model);
  }
  fail(text) {
    this.problem = text;
    this.lastStatusText = text;
    $('scene-status').textContent = text;
  }
  initialize() {
    if (this.renderer) {
      return;
    }
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      alpha: false,
    });
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    this.renderer.setClearColor(0x080e16);
    this.scene = new THREE.Scene();
    this.assets = new StylizedAssets(this.scene);
    this.camera = new THREE.OrthographicCamera(-60, 60, 45, -45, 0.1, 2000);
    this.controls = new OrbitControls(this.camera, this.canvas);
    this.controls.enableRotate = false;
    this.controls.screenSpacePanning = false;
    this.controls.mouseButtons.LEFT = THREE.MOUSE.PAN;
    this.controls.mouseButtons.RIGHT = THREE.MOUSE.PAN;
    this.controls.minZoom = 0.35;
    this.controls.maxZoom = 20;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.scene.add(new THREE.HemisphereLight(0xdce9ff, 0x4a4d5c, 2.1));
    this.sun = createSun();
    this.scene.add(this.sun, this.sun.target);
    this.ray = new THREE.Raycaster();
    this.matrix = new THREE.Object3D();
    this._color = new THREE.Color();
    this._pulseColor = new THREE.Color();
    this._projVec = new THREE.Vector3();
    this._hitVec = new THREE.Vector2();
    this.resizeObserver = new ResizeObserver(() => this.resize());
    this.resizeObserver.observe(this.canvas.parentElement);
    this.input = new TacticalInput(this.canvas, this.controls, {
      popup: $('unit-popup'),
      onTap: (e) => {
        const row = this.hit(e);
        if (row && this.players.has(row[2])) {
          document.dispatchEvent(
            new CustomEvent('inspect-command', {
              detail: { type: 'select', tag: row[0] },
            }),
          );
        } else if (!row) {
          document.dispatchEvent(
            new CustomEvent('inspect-command', {
              detail: { type: 'select', tag: null },
            }),
          );
        }
      },
      onHover: (e) => {
        this.pendingHover = { clientX: e.clientX, clientY: e.clientY };
      },
    });
    this.arrowNodes = Array.from({ length: 1 }, () => {
      const group = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      const line = document.createElementNS(group.namespaceURI, 'line');
      const dot = document.createElementNS(group.namespaceURI, 'circle');
      dot.setAttribute('r', '4');
      group.append(line, dot);
      group.style.display = 'none'; // until a selected unit has a target
      $('order-arrows').append(group);
      return { group, line, dot };
    });
    this.renderer.setAnimationLoop(() => this.draw());
  }
  resize() {
    if (!this.renderer) {
      return;
    }
    const { width, height } = this.canvas.parentElement.getBoundingClientRect();
    if (!width || !height) {
      return;
    }
    this.renderer.setSize(width, height, false);
    const aspect = width / height;
    // Narrow screens need more height to keep the full map width in view.
    const extent = Math.max(this.extent || 55, (this.halfWidth || 0) / aspect);
    this.camera.left = -extent * aspect;
    this.camera.right = extent * aspect;
    this.camera.top = extent;
    this.camera.bottom = -extent;
    this.camera.updateProjectionMatrix();
  }
  decodeMapGrid(value) {
    const w = this.terrain.heights.width;
    const h = this.terrain.heights.height;
    if (value instanceof Uint8Array) {
      if (value.length !== w * h) {
        throw new Error('Scene grid dimensions changed');
      }
      return value;
    }
    if (value.width !== w || value.height !== h) {
      throw new Error('Scene grid dimensions changed');
    }
    if (!value._decoded) {
      value._decoded = decodeGrid(value);
    }
    return value._decoded;
  }
  texture(bytes, fallback) {
    const w = this.terrain.heights.width;
    const h = this.terrain.heights.height;
    const data = bytes
      ? new Uint8Array(bytes)
      : new Uint8Array(w * h).fill(fallback);
    const texture = new THREE.DataTexture(
      data,
      w,
      h,
      THREE.RedFormat,
      THREE.UnsignedByteType,
    );
    texture.minFilter = texture.magFilter = THREE.NearestFilter;
    texture.unpackAlignment = 1;
    texture.needsUpdate = true;
    return texture;
  }
  updateTexture(field, value, fallback) {
    const texture = this.textures[field];
    const target = texture.image.data;
    if (value) {
      target.set(this.decodeMapGrid(value));
      if (field === 'creep') {
        // Full-range mask, so linear filtering can round its cell corners.
        for (let i = 0; i < target.length; i++) {
          target[i] = target[i] ? 255 : 0;
        }
      }
    } else {
      target.fill(fallback);
    }
    texture.needsUpdate = true;
  }
  reliefTexture(pathBytes) {
    const { width, height } = this.terrain.heights;
    const shade = terrainShade(
      width,
      height,
      this.heightBytes,
      pathBytes,
      this.terrain.height_scale,
    );
    const texture = new THREE.DataTexture(
      shade.data,
      shade.width,
      shade.height,
      THREE.RGBAFormat,
      THREE.UnsignedByteType,
    );
    texture.magFilter = THREE.LinearFilter;
    texture.minFilter = THREE.LinearFilter;
    texture.needsUpdate = true;
    return { texture, floor: shade.floor };
  }
  build(terrain) {
    if (this.root) {
      this.root.traverse((obj) => {
        if (obj.isInstancedMesh) {
          obj.dispose();
        }
        obj.geometry?.dispose();
        obj.material?.dispose();
      });
      this.scene.remove(this.root);
      for (const t of Object.values(this.textures)) {
        t.dispose();
      }
    }
    this.terrain = terrain;
    this.slopes = new Map();
    this.types = new Map(terrain.types.map((t) => [t[0], t]));
    this.typeKeys = new Map(
      terrain.types.map((t) => [
        t[0],
        String(t[1] || '')
          .toLowerCase()
          .replace(/[\s_-]/g, ''),
      ]),
    );
    this.footprints = new Map((terrain.footprints || []).map((f) => [f[0], f]));
    this.rangedTypes = new Set(terrain.ranged_types || []);
    const w = terrain.heights.width;
    const h = terrain.heights.height;
    this.assets.setBounds(w, h);
    this.heightBytes = decodeGrid(terrain.heights);
    const data = terrainGeometry(
      this.heightBytes,
      w,
      h,
      terrain.height_scale,
      terrain.height_offset,
    );
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute(
      'position',
      new THREE.Float32BufferAttribute(data.positions, 3),
    );
    geometry.setAttribute(
      'gridCell',
      new THREE.Float32BufferAttribute(data.cells, 2),
    );
    geometry.computeVertexNormals();
    const pathBytes = terrain.pathing
      ? decodeGrid(terrain.pathing)
      : new Uint8Array(w * h).fill(1);
    const backdrop = groundBackdrop(
      w,
      h,
      this.heightBytes,
      pathBytes,
      terrain.playable,
    );
    const surface = groundSurface(w, h, this.heightBytes, undefined, backdrop);
    const ground = new THREE.DataTexture(
      surface.data,
      surface.width,
      surface.height,
      THREE.RGBAFormat,
      THREE.UnsignedByteType,
    );
    ground.magFilter = THREE.LinearFilter;
    ground.minFilter = THREE.LinearMipmapLinearFilter;
    ground.generateMipmaps = true;
    ground.wrapS = ground.wrapT = THREE.MirroredRepeatWrapping;
    ground.needsUpdate = true;
    const relief = this.reliefTexture(pathBytes);
    this.textures = {
      creep: this.texture(null, 0),
      visibility: this.texture(null, 2),
      ground,
      shade: relief.texture,
    };
    this.textures.creep.minFilter = THREE.LinearFilter;
    this.textures.creep.magFilter = THREE.LinearFilter;
    this.material = terrainMaterial(
      this.textures,
      w,
      h,
      terrain.height_offset + relief.floor * terrain.height_scale,
    );
    this.root = new THREE.Group();
    this.scene.add(this.root);
    this.terrainMesh = new THREE.Mesh(geometry, this.material);
    this.terrainMesh.receiveShadow = true;
    this.root.add(this.terrainMesh);
    const cutoutShape = (size) => {
      const outline = new THREE.Shape();
      clippedFootprint(size).forEach(([x, y], i) => {
        if (i) {
          outline.lineTo(x, y);
        } else {
          outline.moveTo(x, y);
        }
      });
      outline.closePath();
      const geometry = new THREE.ExtrudeGeometry(outline, {
        depth: 1,
        bevelEnabled: false,
      });
      geometry.rotateX(-Math.PI / 2);
      geometry.translate(0, -0.5, 0);
      return geometry;
    };
    const decal = (kind) => decalGeometry(DECALS.get(kind));
    const shapes = [
      new THREE.CylinderGeometry(0.7, 1, 1, 5),
      new THREE.BoxGeometry(2, 1, 2),
      new THREE.OctahedronGeometry(1).scale(1, 0.5, 1),
      new THREE.OctahedronGeometry(1).scale(1, 0.5, 1),
      new THREE.CylinderGeometry(1, 1, 1, 8),
      new THREE.BoxGeometry(2, 1, 2),
      cutoutShape(6),
      decal(7),
      decal(8),
      cutoutShape(5),
      decal(10),
      decal(11),
      decal(12),
    ];
    this.meshes = shapes.map((shape, kind) => {
      const marker = DECALS.has(kind);
      const material = marker
        ? decalMaterial(DECALS.get(kind))
        : new THREE.MeshLambertMaterial();
      const mesh = new THREE.InstancedMesh(shape, material, 8192);
      mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      mesh.frustumCulled = false;
      mesh.boundingSphere = new THREE.Sphere(
        new THREE.Vector3(w / 2, 0, -h / 2),
        Math.hypot(w, h) + 128,
      );
      mesh.castShadow = !marker;
      mesh.receiveShadow = true;
      if (marker) {
        mesh.renderOrder = -1; // under every other translucent body
        mesh.setColorAt(0, this._color);
      }
      if (kind === 8 || kind === 11) {
        mesh.raycast = () => {}; // exact-radius picking uses markerPick
      }
      mesh.count = 0;
      mesh.tags = [];
      this.root.add(mesh);
      return mesh;
    });
    const pickDisc = new THREE.CircleGeometry(1, 24);
    pickDisc.rotateX(-Math.PI / 2);
    this.markerPick = new THREE.InstancedMesh(
      pickDisc,
      new THREE.MeshBasicMaterial({
        side: THREE.DoubleSide,
        colorWrite: false,
        depthWrite: false,
      }),
      8192,
    );
    this.markerPick.frustumCulled = false;
    this.markerPick.count = 0;
    this.markerPick.tags = [];
    this.markerPick.boundingSphere = this.meshes[0].boundingSphere.clone();
    this.root.add(this.markerPick);
    this.bars = createHealthBars();
    this.root.add(this.bars);
    this.ring = new THREE.Mesh(
      new THREE.RingGeometry(0.97, 1, 48),
      new THREE.MeshBasicMaterial({
        color: 0xffdd88,
        side: THREE.DoubleSide,
        depthTest: false,
      }),
    );
    this.ring.rotation.x = -Math.PI / 2;
    this.ring.renderOrder = 5;
    this.root.add(this.ring);
    // A bounded, non-pickable amber billboard ring; depth testing avoids seeing through terrain.
    this.firingMesh = new THREE.InstancedMesh(
      new THREE.RingGeometry(0.84, 1, 24),
      new THREE.MeshBasicMaterial({
        color: 0xffbb44,
        transparent: true,
        opacity: 0.85,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
        toneMapped: false,
      }),
      8192,
    );
    this.firingMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.firingMesh.frustumCulled = false;
    this.firingMesh.count = 0;
    this.firingMesh.renderOrder = 3;
    this.root.add(this.firingMesh);
    this.reset();
  }
  reset() {
    if (!this.terrain) {
      return;
    }
    this.input?.reset();
    const [x0, y0, x1, y1] = this.terrain.playable;
    const x = (x0 + x1) / 2;
    const y = (y0 + y1) / 2;
    this.extent = Math.max(x1 - x0, y1 - y0) * 0.48;
    this.halfWidth = (x1 - x0) / 2 + 3;
    this.camera.zoom = 1;
    this.camera.position.set(x, 160, -y + 115);
    this.controls.target.set(x, 8, -y);
    this.controls.update();
    this.resize();
  }
  focus(tag, { silent = false } = {}) {
    let row = this.rows.find((r) => r[0] === tag);
    if (!row) {
      const unit = this.presented?.state.inspection?.unit;
      if (unit?.tag === tag && unit.container_tag) {
        row = this.rows.find((r) => r[0] === unit.container_tag);
      }
    }
    if (!row) {
      if (!silent) {
        this.fail('Selected unit has no reported scene position.');
      }
      return false;
    }
    row = this.presentationRow(row);
    const point = new THREE.Vector3(
      ...renderWorld(row, this.terrain, this.heightBytes),
    );
    const fp = !(row[10] & (1 | 128)) ? this.footprints.get(row[1]) : null;
    const model = this.assets.record(this.types.get(row[1])?.[1], row[10], fp);
    const size = this.rowScale(row, !!model);
    const body = model
      ? modelPresentation(model, row, fp, size)
      : glyphPresentation(
          row,
          glyphKind(row[10], this.players.has(row[2]), fp),
          size,
        );
    point.y +=
      model?.name === 'Colossus'
        ? body.bottom + body.height * 0.85
        : body.center;
    this.camera.zoom = Math.min(
      12,
      Math.max(5, 4 / Math.max(0.25, row[6] * size)),
    );
    this.camera.updateProjectionMatrix();
    const delta = point.clone().sub(this.controls.target);
    this.camera.position.add(delta);
    this.controls.target.copy(point);
    this.controls.update();
    $('scene-hover').textContent =
      `Focused ${this.types.get(row[1])?.[1] || 'unit'} · #${row[0]}`;
    return true;
  }
  focusPoint(x, y, zoom = null, span = null) {
    if (!this.active || !this.terrain || !this.camera || !this.controls) {
      return { ok: false, error: 'unavailable' };
    }
    const { width, height } = this.terrain.heights;
    if (
      !Number.isFinite(x) ||
      !Number.isFinite(y) ||
      x < 0 ||
      y < 0 ||
      x > width ||
      y > height
    ) {
      return { ok: false, error: 'invalid_point' };
    }
    if (zoom !== null && (!Number.isFinite(zoom) || zoom < 0.35 || zoom > 20)) {
      return { ok: false, error: 'invalid_arg' };
    }
    const cx = Math.min(width - 1, Math.max(0, Math.floor(x)));
    const cy = Math.min(height - 1, Math.max(0, Math.floor(y)));
    const surface = this.heightBytes
      ? this.terrain.height_offset +
        this.heightBytes[cy * width + cx] * this.terrain.height_scale
      : 0;
    const point = new THREE.Vector3(x, surface, -y);
    if (zoom !== null || span !== null) {
      this.camera.zoom =
        zoom ??
        spanZoom(
          span,
          this.camera.right - this.camera.left,
          this.camera.top - this.camera.bottom,
          this.camera.position.clone().sub(this.controls.target).normalize().y,
        );
      this.camera.updateProjectionMatrix();
    }
    const delta = point.clone().sub(this.controls.target);
    this.camera.position.add(delta);
    this.controls.target.copy(point);
    this.controls.update();
    $('scene-hover').textContent =
      `Focused map (${x.toFixed(1)}, ${y.toFixed(1)})`;
    return { ok: true };
  }
  hit(event, occlusion = true) {
    if (!this.active || !this.meshes) {
      return null;
    }
    const r = this.canvas.getBoundingClientRect();
    if (!r.width || !r.height) {
      return null;
    }
    this._hitVec.set(
      ((event.clientX - r.left) / r.width) * 2 - 1,
      1 - ((event.clientY - r.top) / r.height) * 2,
    );
    this.ray.setFromCamera(this._hitVec, this.camera);
    // Walkable neutral decals are hoverable, but never intercept unit clicks.
    const hit = this.ray
      .intersectObjects(
        [...this.meshes, this.markerPick, ...this.assets.raycastObjects()],
        false,
      )
      .find((h) => !occlusion || h.object !== this.meshes[10]);
    if (hit && occlusion) {
      const ground = this.ray.intersectObject(this.terrainMesh, false)[0];
      // Drawn ramps are smoothed, so ground rings may sit slightly under them.
      if (ground && ground.distance + 0.35 < hit.distance) {
        return null;
      }
    }
    return hit ? hit.object.tags[hit.instanceId] : null;
  }
  cameraView() {
    return this.camera
      ? {
          position: this.camera.position.toArray(),
          target: this.controls.target.toArray(),
          zoom: this.camera.zoom,
        }
      : null;
  }
  async startTimeline(terrain, camera = null) {
    this.stop();
    const epoch = this.epoch;
    this.active = true;
    this.initialize();
    this.input.setBlocked(false);
    this.input.setActive(true);
    this.resize();
    if (this.terrain?.session_id !== terrain.session_id) {
      this.build(terrain);
    }
    await this.assets.load();
    if (!this.active || epoch !== this.epoch) {
      return;
    }
    this.previous = this.next = null;
    this.blendFraction = 1;
    this.allowBlend = false;
    this.problem = null;
    this.maps = { visibility: null, creep: null };
    this.appliedMaps = null;
    this.mapFrame = -1;
    this.coveredFrame = -1;
    this.lastStateFrame = -1;
    this.lastStatusText = null;
    this.firing.reset();
    $('order-overlay').hidden = false;
    if (camera) {
      this.camera.position.fromArray(camera.position);
      this.controls.target.fromArray(camera.target);
      this.camera.zoom = camera.zoom;
      this.camera.updateProjectionMatrix();
      this.controls.update();
    }
  }
  async startClip(terrain, camera) {
    return this.startTimeline(terrain, camera);
  }
  presentTimeline(packet, nextPacket = null, fraction = 1, allowBlend = false) {
    const now = performance.now();
    this.previous = {
      ...packet,
      received: packet.received ?? now,
      maps: {
        visibility: packet.visibility ?? null,
        creep: packet.creep ?? null,
      },
    };
    this.next = nextPacket
      ? {
          ...nextPacket,
          received: nextPacket.received ?? now,
          maps: {
            visibility: nextPacket.visibility ?? null,
            creep: nextPacket.creep ?? null,
          },
        }
      : this.previous;
    this.blendFraction = fraction;
    this.allowBlend = Boolean(allowBlend && nextPacket);
    this.players = new Map(
      (packet.state.replay?.participants || []).map((p) => [p.id, p]),
    );
  }
  presentClip(packet, nextPacket = null, fraction = 1, allowBlend = false) {
    this.presentTimeline(packet, nextPacket, fraction, allowBlend);
  }
  setInputBlocked(value) {
    this.input?.setBlocked(value);
  }
  stop() {
    this.input?.setActive(false);
    this.firing.reset();
    if (this.firingMesh) {
      this.firingMesh.count = 0;
    }
    this.active = false;
    this.epoch++;
    this.pendingHover = null;
    $('unit-popup').hidden = true;
    $('order-overlay').hidden = true;
  }
  project(point, width, height) {
    const p = this._projVec
      .set(point[0], point[1], point[2])
      .project(this.camera);
    return { x: ((p.x + 1) * width) / 2, y: ((1 - p.y) * height) / 2, z: p.z };
  }
  selectionOverlay(packet) {
    const popup = $('unit-popup');
    const inspection = packet.state.inspection;
    const unit = inspection?.unit;
    if (this.arrowsVisible) {
      for (const n of this.arrowNodes) {
        n.group.style.display = 'none';
      }
      this.arrowsVisible = false;
    }
    if (!unit) {
      if (!popup.hidden) {
        popup.hidden = true;
      }
      return;
    }
    const rows = new Map(this.rows.map((r) => [r[0], r]));
    const raw =
      rows.get(inspection?.selected_tag) ||
      (unit?.container_tag ? rows.get(unit.container_tag) : null);
    if (!raw) {
      if (!popup.hidden) {
        popup.hidden = true;
      }
      return;
    }
    const row = this.presentationRow(raw);
    const width = this.canvas.clientWidth;
    const height = this.canvas.clientHeight;
    const pos = renderWorld(row, this.terrain, this.heightBytes);
    const footprint = !(row[10] & (1 | 128))
      ? this.footprints.get(row[1])
      : null;
    const model = this.assets.record(
      this.types.get(row[1])?.[1],
      row[10],
      footprint,
    );
    const size = this.rowScale(row, !!model);
    const body = model
      ? modelPresentation(model, row, footprint, size)
      : glyphPresentation(
          row,
          glyphKind(row[10], this.players.has(row[2]), footprint),
          size,
        );
    const anchor = this.project(
      [pos[0], pos[1] + body.center, pos[2]],
      width,
      height,
    );
    const side = this.project(
      [
        pos[0] + Math.max(row[6] * size, footprint ? footprint[2] / 2 : 0),
        pos[1] + body.center,
        pos[2],
      ],
      width,
      height,
    );
    const top = this.project(
      [pos[0], pos[1] + body.top + 0.7, pos[2]],
      width,
      height,
    );
    const bottom = this.project(
      [pos[0], pos[1] + body.bottom, pos[2]],
      width,
      height,
    );
    const radii = {
      x: Math.max(10, Math.abs(side.x - anchor.x)),
      y: Math.max(
        10,
        Math.abs(top.y - anchor.y),
        Math.abs(bottom.y - anchor.y),
      ),
    };
    if (!inside(anchor, width, height)) {
      popup.hidden = true;
      return;
    }
    const key = JSON.stringify([
      packet.session_id,
      inspection.selected_tag,
      raw[0],
    ]);
    const held =
      !popup.hidden && this.popupPlacementKey === key && this.input.popupHeld;
    popup.hidden = false;
    if (!held) {
      const detail = $('unit-detail');
      const desired = Math.min(
        340,
        popup.offsetHeight - detail.clientHeight + detail.scrollHeight,
      );
      const c = this.canvas.getBoundingClientRect();
      const obstacle = (id) => {
        const r = $(id).getBoundingClientRect();
        return {
          x: r.left - c.left - 4,
          y: r.top - c.top - 4,
          width: r.width + 8,
          height: r.height + 8,
        };
      };
      const hud = obstacle('scene-hud');
      // Measure without repeatedly expanding the scroll viewport; hold placement during touch/scroll.
      const place = (obstacles) =>
        popupRect(
          anchor,
          popup.offsetWidth,
          desired,
          width,
          height,
          obstacles,
          radii,
        );
      // Prefer clear map; cover the side panels only when nothing else fits.
      const box =
        place([hud, obstacle('players'), obstacle('match-dock')]) ||
        place([hud]);
      if (box) {
        for (const [name, value] of Object.entries({
          left: `${box.x}px`,
          top: `${box.y}px`,
          maxHeight: `${box.height}px`,
        })) {
          if (popup.style[name] !== value) {
            popup.style[name] = value;
          }
        }
        this.popupPlacementKey = key;
      } else {
        popup.hidden = true;
      }
    }
    if (unit.container_tag) {
      return; // passengers have no own orders/pose
    }
    const start = this.project([pos[0], pos[1] + 0.18, pos[2]], width, height);
    for (const [index, order] of arrowOrders(unit).entries()) {
      const point = targetPoint(order, rows);
      if (!point) {
        continue;
      }
      const z = surfaceHeight(point, this.terrain, this.heightBytes);
      if (z === null) {
        continue;
      }
      const targetRow = order.target_tag ? rows.get(order.target_tag) : null;
      const endpoint = targetRow
        ? renderWorld(targetRow, this.terrain, this.heightBytes)
        : [point.x, z, -point.y];
      const end = this.project(
        [endpoint[0], endpoint[1] + 0.18, endpoint[2]],
        width,
        height,
      );
      if (end.z < -1 || end.z > 1) {
        continue;
      }
      const segment = clipSegment(start, end, width, height);
      if (!segment || Math.hypot(end.x - start.x, end.y - start.y) < 3) {
        continue;
      }
      const { group, line, dot } = this.arrowNodes[index];
      group.style.display = '';
      this.arrowsVisible = true;
      for (const [key, value] of Object.entries({
        x1: segment.a.x,
        y1: segment.a.y,
        x2: segment.b.x,
        y2: segment.b.y,
      })) {
        line.setAttribute(key, value);
      }
      dot.style.display = inside(end, width, height) ? '' : 'none';
      dot.setAttribute('cx', end.x);
      dot.setAttribute('cy', end.y);
    }
  }
  slope(row, footprint) {
    // Obstacles never move, so one fit per tag lasts for the whole map.
    if (!this.slopes.has(row[0])) {
      this.slopes.set(
        row[0],
        footprintSlope(row, footprint, this.terrain, this.heightBytes),
      );
    }
    return this.slopes.get(row[0]);
  }
  updateView() {
    fitSunShadow(this.sun, this.camera, this.controls.target);
    const { viewport, width } = this.assets.outlineMaterial.uniforms;
    this.renderer.getDrawingBufferSize(viewport.value);
    const ratio = this.renderer.getPixelRatio();
    const cells =
      (this.camera.top - this.camera.bottom) / this.camera.zoom || 1;
    width.value = outlineWidth(viewport.value.y / ratio / cells, ratio);
  }
  draw() {
    if (!this.active || !this.next || !this.meshes) {
      return;
    }
    const a = this.previous;
    const b = this.next;
    const allow =
      this.allowBlend &&
      a &&
      b &&
      a !== b &&
      !a.state.paused &&
      !b.state.paused &&
      b.game_loop > a.game_loop &&
      b.game_loop - a.game_loop <= 64;
    const fraction = allow ? Math.max(0, Math.min(1, this.blendFraction)) : 1;
    this.presented = allow && fraction < 1 ? a : b;
    this.rows = blendRows(a?.units || [], b.units, fraction, allow);
    const packet = this.presented;
    const now = performance.now();
    this.firing.update(packet, now, this.rangedTypes, this.players);
    if (this.mapFrame !== packet.frame_id) {
      this.mapFrame = packet.frame_id;
      const fields = this.material.uniforms.showFog.value
        ? ['visibility', 'creep']
        : ['creep'];
      for (const field of fields) {
        const data = packet.maps[field];
        if (this.appliedMaps?.[field] === data) {
          continue;
        }
        this.updateTexture(field, data, field === 'visibility' ? 2 : 0);
      }
      this.appliedMaps = { ...packet.maps };
    }
    if (this.coveredFrame !== packet.frame_id) {
      this.coveredFrame = packet.frame_id;
      this.coveredGeysers = coveredGeysers(
        packet.units,
        this.types,
        this.players,
      );
    }
    const counts = this.meshes.map(() => 0);
    let bars = 0;
    let markers = 0;
    let pulses = 0;
    this.ring.visible = false;
    this.assets.begin();
    const color = this._color;
    const pulseColor = this._pulseColor;
    const o = this.matrix;
    for (const raw of this.rows) {
      const row = this.presentationRow(raw);
      const [tag, , owner, , , , radius, facing, , build, flags] = row;
      if (this.coveredGeysers.has(tag)) {
        continue;
      }
      const isPlayer = this.players.has(owner);
      const footprint = !(flags & (1 | 128))
        ? this.footprints.get(row[1])
        : null;
      const kind = glyphKind(flags, isPlayer, footprint);
      const pos = renderWorld(row, this.terrain, this.heightBytes);
      const typeName = this.types.get(row[1])?.[1];
      const model = this.assets.record(typeName, flags, footprint);
      const size = this.rowScale(row, !!model);
      const typeKey = this.typeKeys.get(row[1]);
      color.set(
        typeKey === 'labbot'
          ? '#b9a16b'
          : typeKey === 'cleaningbot'
            ? '#c3c8cb'
            : this.players.get(owner)?.color ||
              (kind === 3 ? '#65bcea' : kind === 4 ? '#70b48d' : '#7a8790'),
      );
      if (build != null && build < 1) {
        color.multiplyScalar(0.65);
      }
      let body;
      if (model) {
        const slope =
          model.role === 'obstacle' && footprint
            ? this.slope(row, footprint)
            : null;
        if (slope) {
          // Reported centers can sit inside the ramp and bury part of the base.
          pos[1] = this.terrain.height_offset + slope[2] + 0.06;
        }
        body = this.assets.add(
          model,
          row,
          pos,
          footprint,
          color,
          o,
          size,
          raw,
          slope,
        );
      }
      if (!model || burrowedModel(flags)) {
        const mesh = this.meshes[kind];
        const index = counts[kind]++;
        const glyphSize = this.rowScale(row);
        const glyphBody = glyphPresentation(row, kind, glyphSize);
        if (!model) {
          body = glyphBody;
        }
        o.position.set(pos[0], pos[1] + glyphBody.center, pos[2]);
        o.rotation.set(0, footprint ? footprint[4] : -facing, 0);
        const divisor = kind === 6 || kind === 9 ? 1 : 2;
        const grown = kind === 11 ? 0.45 + 0.55 * (build ?? 1) : 1;
        o.scale.set(
          (footprint ? footprint[2] / divisor : radius) * glyphSize * grown,
          glyphBody.height,
          (footprint ? footprint[3] / divisor : radius) * glyphSize * grown,
        );
        o.updateMatrix();
        if (DECALS.has(kind)) {
          const [east, north, lift] = groundTilt(
            row,
            this.terrain,
            this.heightBytes,
          );
          const m = o.matrix.elements;
          for (const column of [0, 4, 8]) {
            m[column + 1] += east * m[column] - north * m[column + 2];
          }
          m[13] += lift;
        }
        mesh.setMatrixAt(index, o.matrix);
        mesh.tags[index] = raw;
        if (kind === 8 || kind === 11) {
          this.markerPick.setMatrixAt(markers, o.matrix);
          this.markerPick.tags[markers++] = raw;
        }
        mesh.setColorAt(index, color);
      }
      const pulse = this.firing.strength(tag, now);
      if (pulse > 0) {
        const extent =
          Math.max(0.55, radius * size * 1.15) * (1 + 0.45 * (1 - pulse));
        o.position.set(pos[0], pos[1] + body.center, pos[2]);
        o.quaternion.copy(this.camera.quaternion);
        o.scale.setScalar(extent);
        o.updateMatrix();
        this.firingMesh.setMatrixAt(pulses, o.matrix);
        this.firingMesh.setColorAt(
          pulses++,
          pulseColor.setRGB(pulse, pulse, pulse),
        );
      }
      if (
        isPlayer &&
        setHealthBar(
          this.bars,
          bars,
          row,
          pos,
          body.top,
          size,
          this.camera.quaternion,
          o,
        )
      ) {
        bars++;
      }
      if (tag === packet.state.inspection?.selected_tag) {
        this.ring.visible = true;
        this.ring.position.set(
          pos[0],
          pos[1] + (flags & 1 ? body.bottom : 0) + 0.08,
          pos[2],
        );
        this.ring.scale.setScalar(radius * 1.5 * size);
      }
    }
    this.meshes.forEach((m, i) => {
      finishInstances(m, counts[i]);
    });
    this.assets.finish();
    this.assets.animate(now);
    finishInstances(this.markerPick, markers);
    finishInstances(this.bars, bars);
    finishInstances(this.firingMesh, pulses);
    this.controls.update();
    this.updateView();
    this.renderer.render(this.scene, this.camera);
    if (this.pendingHover) {
      const hoverEvent = this.pendingHover;
      this.pendingHover = null;
      const raw = this.hit(hoverEvent, false);
      const row = raw ? this.presentationRow(raw) : null;
      const hint = row
        ? [cloakHint(row[10]), stateHint(row[10])].filter(Boolean).join(' · ')
        : null;
      const hoverText = row
        ? `${this.types.get(row[1])?.[1] || `Type #${row[1]}`} · ${this.players.get(row[2])?.name || 'Neutral'} · #${row[0]}${hint ? ` · ${hint}` : ''}`
        : this.usageHint;
      if (hoverText !== this.lastHoverText) {
        this.lastHoverText = hoverText;
        $('scene-hover').textContent = hoverText;
      }
    }
    const statusText = this.problem || '';
    if (statusText !== this.lastStatusText) {
      this.lastStatusText = statusText;
      $('scene-status').textContent = statusText;
    }
    if (this.lastStateFrame !== packet.sequence) {
      this.lastStateFrame = packet.sequence;
      document.dispatchEvent(
        new CustomEvent('scene-presented', { detail: packet.state }),
      );
    }
    this.selectionOverlay(packet);
  }
}
window.TacticalView = new TacticalView();
