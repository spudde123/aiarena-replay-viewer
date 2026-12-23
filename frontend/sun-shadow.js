import * as THREE from 'three';
import { SUN_DIRECTION } from './terrain-shade.js';

const DISTANCE = 220;

export function createSun(mapSize = 2048) {
  const sun = new THREE.DirectionalLight(0xfff1dc, 2.9);
  sun.castShadow = true;
  sun.shadow.mapSize.set(mapSize, mapSize);
  sun.shadow.camera.near = 1;
  sun.shadow.camera.far = DISTANCE * 2;
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 0.04;
  sun.shadow.radius = 1.6;
  sun.shadow.intensity = 0.8;
  return sun;
}

const direction = new THREE.Vector3(...SUN_DIRECTION).normalize();
const right = new THREE.Vector3(0, 1, 0).cross(direction).normalize();
const up = direction.clone().cross(right);
const view = new THREE.Vector3();
const center = new THREE.Vector3();

/* Spend the whole shadow map on the visible ground. Radius steps and texel
   snapping stop shadow edges from crawling while the viewer pans or zooms. */
export function fitSunShadow(sun, camera, target) {
  const halfWidth = (camera.right - camera.left) / 2 / camera.zoom;
  const halfHeight = (camera.top - camera.bottom) / 2 / camera.zoom;
  view.subVectors(camera.position, target).normalize();
  const depth = halfHeight / Math.max(0.2, view.y);
  const radius =
    1.15 **
    Math.ceil(Math.log(Math.hypot(halfWidth, depth) + 6) / Math.log(1.15));
  const texel = (radius * 2) / sun.shadow.mapSize.x;
  center.copy(target);
  for (const axis of [right, up]) {
    const along = center.dot(axis);
    center.addScaledVector(axis, Math.round(along / texel) * texel - along);
  }
  sun.target.position.copy(center);
  sun.position.copy(center).addScaledVector(direction, DISTANCE);
  sun.target.updateMatrixWorld();
  sun.updateMatrixWorld();
  const shadow = sun.shadow.camera;
  if (shadow.right !== radius) {
    shadow.left = shadow.bottom = -radius;
    shadow.right = shadow.top = radius;
    shadow.updateProjectionMatrix();
  }
  return radius;
}
