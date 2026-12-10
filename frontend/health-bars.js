import * as THREE from 'three';

// One full-width quad per bar. instanceColor.r carries the reported HP fraction,
// not a tint; the shader draws a left-anchored fill over the remaining dark track.
// This keeps one instanced draw and the existing occupied-prefix upload path.
export function createHealthBars(capacity = 8192) {
  const material = new THREE.MeshBasicMaterial({
    color: 0x7ee2a5,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const empty = new THREE.Color('#283746');
  material.onBeforeCompile = (shader) => {
    shader.uniforms.healthEmpty = { value: empty };
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        '#include <common>\nvarying float healthX;\nvarying float healthFraction;',
      )
      .replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\nhealthX=position.x+.5;\nhealthFraction=instanceColor.r;',
      );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        '#include <common>\nuniform vec3 healthEmpty;\nvarying float healthX;\nvarying float healthFraction;',
      )
      .replace(
        '#include <color_fragment>',
        'diffuseColor.rgb=mix(healthEmpty,diffuseColor.rgb,step(healthX,healthFraction));',
      );
  };
  material.customProgramCacheKey = () => 'health-fill-and-track-v1';
  const mesh = new THREE.InstancedMesh(
    new THREE.PlaneGeometry(1, 0.14),
    material,
    capacity,
  );
  mesh.name = 'Health bars';
  mesh.frustumCulled = false;
  mesh.count = 0;
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  mesh.instanceColor = new THREE.InstancedBufferAttribute(
    new Float32Array(capacity * 3),
    3,
  ).setUsage(THREE.DynamicDrawUsage);
  return mesh;
}

export function setHealthBar(
  mesh,
  index,
  row,
  position,
  bodyTop,
  visual,
  cameraQuaternion,
  object,
) {
  const fraction = row[8];
  if (!Number.isFinite(fraction) || fraction < 0 || fraction > 1) {
    return false;
  }
  const width = Math.max(1, row[6] * 2) * visual;
  object.position.set(position[0], position[1] + bodyTop + 0.7, position[2]);
  object.quaternion.copy(cameraQuaternion);
  object.scale.set(width, 1, 1);
  object.updateMatrix();
  mesh.setMatrixAt(index, object.matrix);
  mesh.instanceColor.setXYZ(index, fraction, 0, 0);
  return true;
}
