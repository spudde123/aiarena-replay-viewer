/* Bound dynamic uploads to occupied slots, not reserved instance capacity. */
function uploadPrefix(attribute, count) {
  if (!attribute) {
    return;
  }
  // Replace pending ranges as well: a batch may have been hidden/not rendered.
  attribute.clearUpdateRanges();
  if (count > 0) {
    attribute.addUpdateRange(0, count * attribute.itemSize);
    attribute.needsUpdate = true;
  }
}

export function finishInstances(mesh, count) {
  mesh.count = count;
  // count=0 alone skips drawing, but Three.js still updates visible buffers.
  mesh.visible = count > 0;
  uploadPrefix(mesh.instanceMatrix, count);
  uploadPrefix(mesh.instanceColor, count);
}
