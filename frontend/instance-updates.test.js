import assert from 'node:assert/strict';
import test from 'node:test';
import * as THREE from 'three';
import { WebGLAttributes } from 'three/src/renderers/webgl/WebGLAttributes.js';
import { finishInstances } from './instance-updates.js';

function batch(capacity = 8192, colored = true) {
  const mesh = new THREE.InstancedMesh(
    new THREE.BoxGeometry(),
    new THREE.MeshBasicMaterial(),
    capacity,
  );
  if (colored) {
    mesh.setColorAt(0, new THREE.Color('red'));
  }
  return mesh;
}
function dispose(mesh) {
  mesh.dispose();
  mesh.geometry.dispose();
  mesh.material.dispose();
}
function gpuSpy() {
  const calls = [];
  const gl = {
    ARRAY_BUFFER: 34962,
    FLOAT: 5126,
    createBuffer: () => ({}),
    bindBuffer() {},
    deleteBuffer() {},
    bufferData(_target, array) {
      calls.push({ kind: 'allocation', bytes: array.byteLength });
    },
    bufferSubData(_target, offset, array, start, length) {
      calls.push({
        kind: 'update',
        offset,
        start,
        length,
        bytes:
          length === undefined
            ? array.byteLength
            : length * array.BYTES_PER_ELEMENT,
      });
    },
  };
  const attributes = WebGLAttributes(gl);
  function render(mesh) {
    if (!mesh.visible) {
      return;
    }
    attributes.update(mesh.instanceMatrix, gl.ARRAY_BUFFER);
    if (mesh.instanceColor) {
      attributes.update(mesh.instanceColor, gl.ARRAY_BUFFER);
    }
  }
  return { calls, render };
}

test('occupied prefixes are measured in float elements, without changing transforms or colors', () => {
  const mesh = batch();
  const matrix = new THREE.Matrix4().makeTranslation(1, 2, 3);
  mesh.setMatrixAt(1, matrix);
  mesh.setColorAt(1, new THREE.Color('blue'));
  const matrices = mesh.instanceMatrix.array.slice();
  const colors = mesh.instanceColor.array.slice();
  finishInstances(mesh, 3);
  assert.equal(mesh.visible, true);
  assert.equal(mesh.count, 3);
  assert.deepEqual(mesh.instanceMatrix.updateRanges, [
    { start: 0, count: 3 * 16 },
  ]);
  assert.deepEqual(mesh.instanceColor.updateRanges, [
    { start: 0, count: 3 * 3 },
  ]);
  assert.deepEqual(mesh.instanceMatrix.array, matrices);
  assert.deepEqual(mesh.instanceColor.array, colors);
  assert.equal(mesh.instanceMatrix.count, 8192);
  dispose(mesh);
});

test('empty batches are hidden and never dirty their buffers', () => {
  const mesh = batch();
  finishInstances(mesh, 3);
  const matrixVersion = mesh.instanceMatrix.version;
  const colorVersion = mesh.instanceColor.version;
  for (let n = 0; n < 5; n++) {
    finishInstances(mesh, 0);
  }
  assert.equal(mesh.visible, false);
  assert.equal(mesh.count, 0);
  assert.equal(mesh.instanceMatrix.version, matrixVersion);
  assert.equal(mesh.instanceColor.version, colorVersion);
  assert.deepEqual(mesh.instanceMatrix.updateRanges, []);
  assert.deepEqual(mesh.instanceColor.updateRanges, []);
  dispose(mesh);
});

test('shrinking and reappearing batches replace stale pending ranges', () => {
  const mesh = batch();
  finishInstances(mesh, 70);
  finishInstances(mesh, 2);
  assert.deepEqual(mesh.instanceMatrix.updateRanges, [{ start: 0, count: 32 }]);
  assert.deepEqual(mesh.instanceColor.updateRanges, [{ start: 0, count: 6 }]);
  finishInstances(mesh, 0);
  finishInstances(mesh, 5);
  assert.equal(mesh.visible, true);
  assert.equal(mesh.count, 5);
  assert.deepEqual(mesh.instanceMatrix.updateRanges, [{ start: 0, count: 80 }]);
  assert.deepEqual(mesh.instanceColor.updateRanges, [{ start: 0, count: 15 }]);
  dispose(mesh);
});

test('matrix-only health/picking batches need no color buffer', () => {
  const mesh = batch(8192, false);
  finishInstances(mesh, 2);
  assert.equal(mesh.instanceColor, null);
  assert.deepEqual(mesh.instanceMatrix.updateRanges, [{ start: 0, count: 32 }]);
  finishInstances(mesh, 0);
  assert.equal(mesh.visible, false);
  finishInstances(mesh, 1);
  assert.equal(mesh.visible, true);
  dispose(mesh);
});

test('actual Three.js uploader allocates capacity once, then transfers only occupied prefixes', () => {
  const mesh = batch();
  const gpu = gpuSpy();
  finishInstances(mesh, 3);
  gpu.render(mesh);
  assert.deepEqual(
    gpu.calls.map((c) => c.kind),
    ['allocation', 'allocation'],
  );
  assert.equal(
    gpu.calls.reduce((n, c) => n + c.bytes, 0),
    8192 * 76,
  );
  gpu.calls.length = 0;
  finishInstances(mesh, 3);
  gpu.render(mesh);
  assert.deepEqual(gpu.calls, [
    { kind: 'update', offset: 0, start: 0, length: 48, bytes: 192 },
    { kind: 'update', offset: 0, start: 0, length: 9, bytes: 36 },
  ]);
  assert.deepEqual(mesh.instanceMatrix.updateRanges, []);
  assert.deepEqual(mesh.instanceColor.updateRanges, []);
  gpu.calls.length = 0;
  finishInstances(mesh, 0);
  gpu.render(mesh);
  assert.equal(gpu.calls.length, 0);
  finishInstances(mesh, 1);
  gpu.render(mesh);
  assert.equal(
    gpu.calls.reduce((n, c) => n + c.bytes, 0),
    76,
  );
  dispose(mesh);
});

test('hidden unused batches do not allocate GPU buffers', () => {
  const mesh = batch();
  const gpu = gpuSpy();
  finishInstances(mesh, 0);
  gpu.render(mesh);
  assert.deepEqual(gpu.calls, []);
  finishInstances(mesh, 1);
  gpu.render(mesh);
  assert.equal(gpu.calls.length, 2);
  dispose(mesh);
});
