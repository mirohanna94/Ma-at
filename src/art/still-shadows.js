// The shadows of what stands still are drawn once and kept. In every picture they are copied, and only what moves (people,
// animals, boats, a house that is going up) is drawn over them. Nobody has to say what moves: whatever hasn't changed for a
// while counts as still, until it does change.
const QUIET = 45; // pictures without a change, before something counts as still
let picture = 0;
let mustDraw = true;
let stillOnes = [];

/** The light has moved, or it covers another part of the land. */
export function shadowsMoved() {
  mustDraw = true;
}

const PLACE = [0, 1, 2, 4, 5, 6, 8, 9, 10, 12, 13, 14];

/** Notices whether something looks different from the picture before. `known` is what is remembered about it. */
export function hasChanged(mesh, known) {
  const { geometry, matrixWorld, instanceMatrix } = mesh;
  const count = mesh.isInstancedMesh ? mesh.count : 1;
  const version = (instanceMatrix?.version ?? 0) + (geometry.attributes.position?.version ?? 0);
  const custom = !!mesh.customDepthMaterial;
  let changed =
    known.geometry !== geometry ||
    known.count !== count ||
    known.version !== version ||
    known.custom !== custom ||
    known.drawn !== geometry.drawRange.count;
  Object.assign(known, { geometry, count, version, custom, drawn: geometry.drawRange.count });
  known.place ??= new Float64Array(PLACE.length);
  for (let i = 0; i < PLACE.length; i++) {
    const value = matrixWorld.elements[PLACE[i]];
    if (known.place[i] !== value) {
      known.place[i] = value;
      changed = true;
    }
  }
  // A shape with a shadow of its own can move without any of this changing.
  return changed || custom;
}

const memory = new WeakMap();
const moving = [];
const quiet = [];

// Sorts everything that throws a shadow. Says whether the shadows that were kept are out of date.
function sortOut(scene) {
  picture++;
  moving.length = quiet.length = 0;
  let stillThere = 0;
  let outOfDate = false;
  scene.traverseVisible((mesh) => {
    if (!mesh.isMesh || !mesh.castShadow) {
      return;
    }
    let known = memory.get(mesh);
    if (!known) {
      known = { since: picture - QUIET, kept: false };
      memory.set(mesh, known);
      hasChanged(mesh, known);
      known.since = mesh.customDepthMaterial ? picture : picture - QUIET;
    } else if (hasChanged(mesh, known)) {
      known.since = picture;
    }
    const isQuiet = picture - known.since >= QUIET;
    if (known.kept) {
      stillThere++;
      outOfDate ||= !isQuiet;
    }
    (isQuiet ? quiet : moving).push(mesh);
    known.quiet = isQuiet;
  });
  return outOfDate || stillThere !== stillOnes.length;
}

function without(meshes, draw) {
  meshes.forEach((mesh) => (mesh.castShadow = false));
  try {
    draw();
  } finally {
    meshes.forEach((mesh) => (mesh.castShadow = true));
  }
}

/** Takes over the shadows of the map. Everything else that this renderer draws has its shadows as before. */
export function keepStillShadows(renderer, stage, light) {
  const gl = renderer.getContext();
  if (!gl.blitFramebuffer) {
    return;
  }
  const { shadowMap } = renderer;
  const { shadow } = light;
  const drawAll = shadowMap.render.bind(shadowMap);
  const clear = renderer.clear;
  const pages = { still: null, live: null };
  const drawOn = (name, lights, scene, camera) => {
    shadow.map = pages[name];
    shadowMap.needsUpdate = true;
    drawAll(lights, scene, camera);
    pages[name] = shadow.map;
  };
  const bufferOf = (page) => renderer.properties.get(page).__webglFramebuffer;
  function copyStill() {
    const { width, height } = pages.still;
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, bufferOf(pages.still));
    gl.blitFramebuffer(
      0,
      0,
      width,
      height,
      0,
      0,
      width,
      height,
      gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT,
      gl.NEAREST,
    );
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, bufferOf(shadow.map));
  }
  renderer.domElement.addEventListener("webglcontextrestored", () => (mustDraw = true));
  shadowMap.render = (lights, scene, camera) => {
    if (scene !== stage) {
      drawAll(lights, scene, camera);
      return;
    }
    if (!shadowMap.enabled || (!shadowMap.autoUpdate && !shadowMap.needsUpdate) || !lights.length) {
      return;
    }
    const outOfDate = sortOut(scene);
    if (mustDraw || outOfDate || !pages.still) {
      mustDraw = false;
      for (const mesh of stillOnes) {
        memory.get(mesh).kept = false;
      }
      stillOnes = quiet.slice();
      for (const mesh of stillOnes) {
        memory.get(mesh).kept = true;
      }
      without(moving, () => drawOn("still", lights, scene, camera));
      counts.still++;
    }
    renderer.clear = copyStill;
    try {
      without(stillOnes, () => drawOn("live", lights, scene, camera));
    } finally {
      renderer.clear = clear;
    }
    counts.live++;
  };
}
export const counts = { still: 0, live: 0 }; // how often each was drawn
