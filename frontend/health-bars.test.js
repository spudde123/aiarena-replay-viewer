import assert from 'node:assert/strict';
import test from 'node:test';
import * as THREE from 'three';
import { createHealthBars, setHealthBar } from './health-bars.js';
import { finishInstances } from './instance-updates.js';

const row = (hp) => [
  '9007199254740993',
  48,
  1,
  0,
  0,
  0,
  0.5,
  0,
  hp,
  1,
  0,
  null,
];
function dispose(mesh) {
  mesh.geometry.dispose();
  mesh.material.dispose();
  mesh.dispose();
}

test('health track keeps full width at 0%, 25%, 60% and 100%; only the fraction changes', () => {
  const mesh = createHealthBars(4);
  const object = new THREE.Object3D();
  const camera = new THREE.Quaternion().setFromEuler(
    new THREE.Euler(0.6, 0.4, 0),
  );
  let previous = null;
  for (const [i, hp] of [0, 0.25, 0.6, 1].entries()) {
    assert.equal(
      setHealthBar(
        mesh,
        i,
        Object.freeze(row(hp)),
        [5, 10, 8],
        2,
        2,
        camera,
        object,
      ),
      true,
    );
    const matrix = new THREE.Matrix4();
    mesh.getMatrixAt(i, matrix);
    if (previous) {
      assert.deepEqual(matrix.elements, previous.elements);
    }
    previous = matrix;
    assert.ok(Math.abs(mesh.instanceColor.getX(i) - hp) < 1e-6);
    assert.equal(object.scale.x, 2);
    assert.equal(object.position.y, 12.7);
  }
  finishInstances(mesh, 4);
  assert.deepEqual(mesh.instanceMatrix.updateRanges, [
    { start: 0, count: 4 * 16 },
  ]);
  assert.deepEqual(mesh.instanceColor.updateRanges, [
    { start: 0, count: 4 * 3 },
  ]);
  assert.equal(mesh.material.depthTest, true);
  assert.equal(mesh.material.depthWrite, false);
  const version = mesh.instanceColor.version;
  setHealthBar(mesh, 0, row(0.3), [5, 10, 8], 2, 2, camera, object);
  finishInstances(mesh, 1);
  assert.ok(mesh.instanceColor.version > version);
  assert.ok(Math.abs(mesh.instanceColor.getX(0) - 0.3) < 1e-6);
  assert.deepEqual(mesh.instanceColor.updateRanges, [{ start: 0, count: 3 }]);
  finishInstances(mesh, 0);
  assert.equal(mesh.visible, false);
  assert.deepEqual(mesh.instanceColor.updateRanges, []);
  dispose(mesh);
});

test('unknown or invalid health does not fabricate an empty bar', () => {
  const mesh = createHealthBars(1);
  const object = new THREE.Object3D();
  for (const hp of [null, undefined, NaN, Infinity, -0.1, 1.1, true, '0.6']) {
    assert.equal(
      setHealthBar(
        mesh,
        0,
        row(hp),
        [0, 0, 0],
        1,
        2,
        new THREE.Quaternion(),
        object,
      ),
      false,
    );
  }
  finishInstances(mesh, 0);
  assert.equal(mesh.visible, false);
  assert.equal(mesh.instanceColor.version, 0);
  dispose(mesh);
});

test('actual basic shader uses reported fraction for left fill/dark remainder, not as an RGB tint', () => {
  const mesh = createHealthBars(1);
  const shader = {
    uniforms: {},
    vertexShader: THREE.ShaderLib.basic.vertexShader,
    fragmentShader: THREE.ShaderLib.basic.fragmentShader,
  };
  mesh.material.onBeforeCompile(shader);
  assert.match(shader.vertexShader, /healthX=position.x\+\.5/);
  assert.match(shader.vertexShader, /healthFraction=instanceColor.r/);
  assert.match(
    shader.fragmentShader,
    /mix\(healthEmpty,diffuseColor.rgb,step\(healthX,healthFraction\)\)/,
  );
  assert.ok(!shader.fragmentShader.includes('#include <color_fragment>'));
  assert.ok(shader.uniforms.healthEmpty.value.isColor);
  dispose(mesh);
});
