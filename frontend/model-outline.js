import * as THREE from 'three';

/* Screen-space ink outline: back faces pushed outward along smoothed normals.
   Faceted meshes split at every edge, so weld normals by position first. */
export function outlineNormals(positions, normals) {
  // Models span a few units, so 14 bits per axis pack exactly into one number.
  const snap = (value) => (Math.round(value * 1024) + 8192) & 16383;
  const welded = new Map();
  const groups = new Array(positions.length / 3);
  for (let v = 0; v < groups.length; v++) {
    const i = v * 3;
    const key =
      (snap(positions[i]) * 16384 + snap(positions[i + 1])) * 16384 +
      snap(positions[i + 2]);
    let facets = welded.get(key);
    if (!facets) {
      facets = [];
      welded.set(key, facets);
    }
    groups[v] = facets;
    const [x, y, z] = [normals[i], normals[i + 1], normals[i + 2]];
    // Count each facet direction once, however many triangles share it.
    if (!facets.some((n) => n[0] * x + n[1] * y + n[2] * z > 0.999)) {
      facets.push([x, y, z]);
    }
  }
  for (const facets of welded.values()) {
    let [x, y, z] = [0, 0, 0];
    for (const n of facets) {
      x += n[0];
      y += n[1];
      z += n[2];
    }
    const length = Math.hypot(x, y, z) || 1;
    facets.mean = [x / length, y / length, z / length];
  }
  const result = new Float32Array(positions.length);
  for (let v = 0; v < groups.length; v++) {
    result.set(groups[v].mean, v * 3);
  }
  return result;
}

export function outlineMaterial() {
  const material = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    uniforms: {
      viewport: { value: new THREE.Vector2(1, 1) },
      width: { value: 1 },
    },
    vertexShader: `attribute vec3 outlineNormal;
uniform vec2 viewport; uniform float width; varying vec3 ink;
void main(){
mat4 toClip=projectionMatrix*modelViewMatrix*instanceMatrix;
vec4 clip=toClip*vec4(position,1.);
vec2 push=(toClip*vec4(outlineNormal,0.)).xy*viewport;
clip.xy+=push/max(length(push),1e-5)*width*2./viewport*clip.w;
gl_Position=clip;
ink=mix(vec3(.012,.016,.024),instanceColor,.10); }`,
    fragmentShader: `varying vec3 ink;
void main(){ gl_FragColor=vec4(ink,1.);
#include <colorspace_fragment>
}`,
  });
  return material;
}

// Physical pixels: hairline on the full map, a clear contour when zoomed in.
export function outlineWidth(pixelsPerCell, pixelRatio = 1) {
  return (
    Math.max(0.5, Math.min(1.7, pixelsPerCell * 0.055)) *
    Math.max(1, pixelRatio)
  );
}

export function createOutline(mesh, material) {
  const outline = new THREE.InstancedMesh(
    mesh.geometry,
    material,
    mesh.instanceMatrix.count,
  );
  outline.name = `${mesh.name}_outline`;
  outline.instanceMatrix = mesh.instanceMatrix;
  outline.instanceColor = mesh.instanceColor;
  outline.frustumCulled = false;
  outline.count = 0;
  return outline;
}
