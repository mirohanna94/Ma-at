import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { buildWorld } from "../../src/art/build-world.js";
import { newGame } from "../../src/rules/new-game.js";
import { drawFrame } from "../../src/movement/frame.js";
import { camera, renderer, stage, sunLight, world } from "../../src/art/stage.js";
import { cityModels } from "../../src/art/city-models.js";
import { riverZ } from "../../src/map/geography.js";
import { riverHalfWidth } from "../../src/map/river-shape.js";
import { addMesh, box, builtMaterial, cylinder, material, models, stamp } from "../../src/art/shapes.js";
import { aged } from "../../src/art/worn.js";
import {
  column,
  cornice,
  GOLD,
  jar,
  LIMEWASH,
  mast,
  obelisk,
  pylon,
  silo,
  sloping,
  townHouse,
  washing,
} from "../../src/art/city-parts.js";
import { godShapes, goldenLook } from "../../src/art/gods.js";
import { drawPerson, finishPeople, startPeople } from "../../src/movement/skeleton.js";
import { jobPose, walkPose } from "../../src/movement/poses.js";
import { hairOf } from "../../src/movement/people.js";
import { view } from "../../src/movement/camera.js";
import { chance, clouds, noise } from "../../src/cities/tools.js";
const X0 = 61.5,
  S = 0.38,
  K = 1 / S,
  TS = 0.76,
  Q = TS * K,
  R = chance(8);
buildWorld();
newGame();
drawFrame(0.05);
drawFrame(0.05);
const side = cityModels[4].z > riverZ(cityModels[4].x) ? 1 : -1;
const bank = (x) => riverZ(x) + side * (riverHalfWidth(x) + 0.25);
// u runs along the river, v away from it
const A = 46,
  B = 66;
const deepIn = (u, v) =>
  v < 0.35 ? -1 : 1 - Math.hypot(u / A, (v - 22) / 38) + (clouds(u * 0.09 + 5, v * 0.09) - 0.5) * 0.5;
const inside = (u, v) => deepIn(u, v) > 0;
const follow = (x, away) => {
  const w = Math.max(0, 1 - Math.max(0, away) / 11);
  return bank(x) * w + bank(X0) * (1 - w);
};
const toWorld = (u, v) => [X0 + u * S, follow(X0 + u * S, v * S) + side * v * S];
const toLocal = (x, z) => {
  let away = (z - bank(x)) * side;
  for (let i = 0; i < 9; i++) away = (z - follow(x, away)) * side;
  return [(x - X0) * K, away * K];
};
const SQUARES = [
  [13, 6, 4, 2.4, 62],
  [-14, 11, 3, 1.9, 34],
  [23, 17, 2.6, 1.7, 24],
  [-27, 24, 2.4, 1.7, 20],
  [5, 36, 3, 1.6, 24],
  [-24, 5, 2.4, 1.5, 20],
  [33, 8, 2.4, 1.5, 20],
  [-9, 44, 2, 1.4, 12],
  [27, 36, 2.2, 1.5, 14],
];
const SMALL = [
  [-24, 15],
  [22, 26],
  [36, 17],
  [-12, 34],
];
const open = (u, v) =>
  (Math.abs(u) < 3.75 * Q && v > 3.6 * Q && v < 13.2 * Q) ||
  (Math.abs(u) < 0.95 * Q && v < 4 * Q) ||
  SMALL.some(([a, b]) => Math.abs(u - a) < 2.5 && v > b - 1 && v < b + 6) ||
  SQUARES.some(([a, b, c, d]) => Math.hypot((u - a) / c, (v - b) / d) < 1) ||
  (Math.abs(v - 9.2) < 0.4 && Math.abs(u) > 3.7 * Q) ||
  Math.abs(u + 18 - v * 0.05) < 0.36 ||
  Math.abs(u - 17 - v * 0.04) < 0.36 ||
  (Math.abs(u) < 0.4 && v > 13 * Q);
window.shot = ({ at: [u, v, y], from: [a, b, h], fov = 28, w, h: H, wide, fog }) => {
  renderer.setPixelRatio(1);
  renderer.setSize(w, H, false);
  camera.fov = fov;
  camera.aspect = w / H;
  camera.near = 0.3;
  camera.updateProjectionMatrix();
  const [x, z] = toWorld(u * K, v * K),
    [x2, z2] = toWorld(a * K, b * K);
  camera.position.set(-x2, h, z2);
  camera.lookAt(-x, y, z);
  if (fog) {
    stage.fog.near = fog[0];
    stage.fog.far = fog[1];
  }
  sunLight.target.position.set(-x, 0, z);
  sunLight.position.set(-x + 23 * -side * 0.9, 40, z - side * 23);
  Object.assign(sunLight.shadow.camera, {
    left: -wide,
    right: wide,
    top: wide,
    bottom: -wide,
    near: 1,
    far: 140,
  });
  sunLight.shadow.camera.updateProjectionMatrix();
  sunLight.shadow.mapSize.set(4096, 4096);
  sunLight.shadow.map?.dispose();
  sunLight.shadow.map = null;
  sunLight.shadow.normalBias = 0.02;
  stage.updateMatrixWorld(true);
  renderer.render(stage, camera);
  return renderer.domElement.toDataURL("image/png");
};
window.before = shot({ at: [0, 4, 0], from: [-4, -26, 24], w: 1500, h: 900, wide: 18, fog: [70, 190] });
// ---- clear the ground
const M = new THREE.Matrix4(),
  P = new THREE.Vector3(),
  Z = new THREE.Matrix4().makeScale(0, 0, 0);
world.updateMatrixWorld(true);
const near = (x, z, more = 0) => {
  const [u, v] = toLocal(x, z);
  return v > -0.05 && inside(u * 0.985, Math.max(v, 0.4));
};
const flip = (x) => -x; // the world is mirrored
const hits = (x, z, r) =>
  near(flip(x), z) ||
  (r < 6 &&
    r > 0.8 &&
    [0, 1, 2, 3, 4, 5, 6, 7].some((k) =>
      near(flip(x + Math.cos(k * 0.785) * r), z + Math.sin(k * 0.785) * r),
    ));
world.traverse((o) => {
  if (!o.isMesh) return;
  if (o.isInstancedMesh) {
    for (let i = 0; i < o.count; i++) {
      o.getMatrixAt(i, M);
      P.setFromMatrixPosition(M).applyMatrix4(o.matrixWorld);
      const rad =
        (o.geometry.boundingSphere || (o.geometry.computeBoundingSphere(), o.geometry.boundingSphere))
          .radius *
        M.getMaxScaleOnAxis() *
        0.9;
      if (hits(P.x, P.z, rad)) o.setMatrixAt(i, Z);
    }
    o.instanceMatrix.needsUpdate = true;
    return;
  }
  if (!o.geometry.attributes.position) return;
  o.geometry.computeBoundingSphere();
  const s = o.geometry.boundingSphere;
  P.copy(s.center).applyMatrix4(o.matrixWorld);
  if (s.radius * o.getWorldScale(new THREE.Vector3()).z < 6 && hits(P.x, P.z, s.radius * 0.8))
    o.visible = false;
  else {
    const p = o.geometry.attributes.position;
    let touched = 0;
    for (let i = 0; i < p.count; i++) {
      P.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld);
      if (P.y > 0.06 && near(flip(P.x), P.z)) {
        P.y = 0.05;
        P.applyMatrix4(M.copy(o.matrixWorld).invert());
        p.setXYZ(i, P.x, P.y, P.z);
        touched++;
      }
    }
    if (touched) {
      p.needsUpdate = true;
    }
  }
});
cityModels[4].o.visible = false;
cityModels[4].dock.visible = false;
const place = (mesh) => {
  world.add(mesh);
  return mesh;
};
// ---- the ground of the town
{
  const p = [],
    c = [],
    n = 150,
    col = new THREE.Color();
  const quad = (u, v, d) => {
    for (const [a, b] of side > 0
      ? [
          [0, 0],
          [0, 1],
          [1, 1],
          [0, 0],
          [1, 1],
          [1, 0],
        ]
      : [
          [0, 0],
          [1, 1],
          [0, 1],
          [0, 0],
          [1, 0],
          [1, 1],
        ]) {
      const [x, z] = toWorld(u + a * d, v + b * d);
      p.push(x, 0.1, z);
      col.set("#dcb57c").offsetHSL(0, 0, (noise(u * 2, v * 2) - 0.5) * 0.02);
      c.push(col.r, col.g, col.b);
    }
  };
  for (let u = -54; u < 54; u += 0.4)
    for (let v = 0; v < 72; v += 0.4) if (inside(u, Math.max(v, 0.4))) quad(u, v, 0.4);
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3));
  g.setAttribute("color", new THREE.Float32BufferAttribute(c, 3));
  g.computeVertexNormals();
  const m = new THREE.Mesh(g, material("#ffffff", { vertexColors: true, side: THREE.DoubleSide }));
  m.receiveShadow = true;
  place(m);
}
// ---- houses
const HOUSES = [LIMEWASH, LIMEWASH, "#f0dfb8", "#f0dfb8", "#e8bd77", "#dcb57f", "#e6c48d", "#d98f74"];
const kinds = [];
for (let k = 0; k < 42; k++) {
  const q = chance(k * 31 + 5),
    nums = Array.from({ length: 30 }, q),
    rich = k % 3 === 0;
  kinds.push({ w: 0.36 + q() * 0.16, d: 0.42, spots: [], g: null, make: null });
  const it = kinds[k];
  it.g = aged(
    mergeGeometries(
      townHouse({
        x: 0,
        z: 0,
        width: it.w,
        depth: it.d,
        storeys: 1 + Math.floor(q() * (rich ? 3 : 2.5)),
        wall: HOUSES[Math.floor(q() * HOUSES.length)],
        fine: rich ? 0.7 + q() * 0.3 : q() * 0.55,
        luck: (s) => nums[s] ?? 0.5,
      }),
    ),
  );
}
const facingRiver = side > 0 ? Math.PI : 0;
let houses = 0;
const put = (u, v, turn, wide) => {
  const e = deepIn(u, v);
  if (e <= 0 || open(u, v)) return;
  if (e < 0.16 && R() > 0.25 + e * 4.7) {
    if (R() < 0.3) trees.push([u, v]);
    return;
  }
  const [x, z] = toWorld(u, v),
    it = kinds[Math.floor(R() * kinds.length)];
  it.spots.push([x, 0.09, z, turn, (wide / it.w) * S, (0.92 + R() * 0.25) * S]);
  houses++;
};
const split = (u0, v0, u1, v1, deep) => {
  const w = u1 - u0,
    d = v1 - v0;
  if (w < 0.35 || d < 0.35) return;
  if (Math.max(w, d) < 3.1 && Math.min(w, d) < 1.25) {
    const along = w > d,
      L = along ? w : d,
      S = along ? d : w,
      rows = S > 0.75 ? 2 : 1,
      n = Math.max(1, Math.round(L / 0.44));
    for (let q = 0; q < rows; q++)
      for (let k = 0; k < n; k++) {
        const s = ((k + 0.5) / n) * L,
          t = rows === 2 ? (q ? S - 0.22 : 0.22) : S / 2;
        const u = along ? u0 + s : u0 + t,
          v = along ? v0 + t : v0 + s;
        const face = along
          ? q === 0
            ? facingRiver
            : facingRiver + Math.PI
          : ((q === 0 ? -1 : 1) * Math.PI) / 2;
        if (R() < 0.03) {
          trees.push([u, v]);
          continue;
        }
        put(u, v, face, (L / n) * 0.97);
      }
    return;
  }
  const wide = deep < 3 ? 0.42 : deep < 5 ? 0.3 : 0.2,
    c = 0.38 + R() * 0.24;
  if (w > d) {
    const m = u0 + w * c;
    split(u0, v0, m - wide / 2, v1, deep + 1);
    split(m + wide / 2, v0, u1, v1, deep + 1);
  } else {
    const m = v0 + d * c;
    split(u0, v0, u1, m - wide / 2, deep + 1);
    split(u0, m + wide / 2, u1, v1, deep + 1);
  }
};
const trees = [];
for (const r of [
  [-A - 6, 0.3, -3.84 * Q, 9],
  [-A - 6, 9.4, -3.84 * Q, 26],
  [-A - 6, 26.4, -3.84 * Q, B + 3],
  [3.84 * Q, 0.3, A + 6, 9],
  [3.84 * Q, 9.4, A + 6, 26],
  [3.84 * Q, 26.4, A + 6, B + 3],
  [-3.7 * Q, 0.3, -Q, 3.45 * Q],
  [Q, 0.3, 3.7 * Q, 3.45 * Q],
  [-3.7 * Q, 13.35 * Q, 3.7 * Q, B + 3],
])
  split(...r, 0);
const O = new THREE.Object3D();
const copies = (g, look, spots) => {
  if (!spots.length) return;
  const m = new THREE.InstancedMesh(g, look, spots.length);
  spots.forEach(([x, y, z, t, sx, sy, sz], i) => {
    O.position.set(x, y, z);
    O.rotation.set(0, t, 0);
    O.scale.set(sx, sy ?? sx, sz ?? (sy === undefined ? sx : 1));
    O.updateMatrix();
    m.setMatrixAt(i, O.matrix);
  });
  m.castShadow = m.receiveShadow = true;
  m.frustumCulled = false;
  return place(m);
};
for (const k of kinds)
  copies(
    k.g,
    builtMaterial,
    k.spots.map(([x, y, z, t, sx, sy]) => [x, y, z, t, sx, sy, S]),
  );
// ---- the great temple. Its front is at +z, towards the river
const T = new THREE.Group();
{
  const [x, z] = toWorld(0, 4.2 * Q);
  T.position.set(x, 0.09, z);
  T.rotation.y = facingRiver;
  T.scale.setScalar(TS);
  world.add(T);
}
const STONE = "#f0d6a2",
  parts = [];
const wallAt = (x0, z0, x1, z1, h) => {
  const L = Math.hypot(x1 - x0, z1 - z0),
    across = z0 === z1,
    x = (x0 + x1) / 2,
    z = (z0 + z1) / 2;
  parts.push(
    across ? sloping(L, h, 0.24, 0.03, "#e6c48d", x, 0, z) : sloping(0.24, h, L, 0.03, "#e6c48d", x, 0, z),
  );
  const n = Math.round(L / 0.24);
  for (let i = 0; i < n; i++) {
    const p = ((i + 0.5) / n - 0.5) * L;
    parts.push(
      box(
        across ? 0.13 : 0.1,
        0.09,
        across ? 0.1 : 0.13,
        "#e6c48d",
        x + (across ? p : 0),
        h,
        z + (across ? 0 : p),
      ),
    );
  }
};
wallAt(-3.5, 0, -1.9, 0, 0.62);
wallAt(1.9, 0, 3.5, 0, 0.62);
wallAt(-3.5, -8.8, 3.5, -8.8, 0.62);
wallAt(-3.5, 0, -3.5, -8.8, 0.62);
wallAt(3.5, 0, 3.5, -8.8, 0.62);
parts.push(box(7, 0.02, 8.8, "#ecd5a6", 0, 0, -4.4));
parts.push(
  ...pylon({ z: 0, width: 4, height: 2.5, depth: 0.62, stone: STONE, fine: 1 }),
  ...pylon({ z: -2.9, width: 3.3, height: 1.9, depth: 0.5, stone: STONE, fine: 1 }),
);
for (const s of [-1, 1]) {
  for (const k of [0.5, 1.45]) parts.push(...mast(s * k, 0.42, 3.05, k > 1 ? "#b5482f" : "#2f5da0"));
  parts.push(...obelisk(s * 0.72, 0.95, 2.1));
  parts.push(
    box(0.06, 0.95, 2.3, STONE, s * 1.62, 0, -1.6),
    box(0.5, 0.07, 2.3, "#ead5a8", s * 1.4, 0.95, -1.6),
  );
  for (let i = 0; i < 7; i++) parts.push(...column(s * 1.2, 0.02, -0.6 - i * 0.32, 0.93, 0.055));
}
// the hall full of columns, with the middle raised
for (let i = 0; i < 6; i++)
  for (const c of [-1.25, -0.85, -0.45, 0.45, 0.85, 1.25])
    parts.push(
      ...column(c, 0.02, -3.45 - i * 0.34, Math.abs(c) < 0.5 ? 1.35 : 0.98, Math.abs(c) < 0.5 ? 0.085 : 0.06),
    );
parts.push(
  box(3.1, 0.09, 2.2, STONE, 0, 1.0, -4.3),
  box(1.15, 0.3, 2.2, STONE, 0, 1.09, -4.3),
  ...cornice(1.15, 2.2, "#2f5da0", 0, 1.39, -4.3),
  box(3.1, 0.98, 0.08, STONE, 0, 0, -5.4),
);
for (const s of [-1, 1]) parts.push(box(0.08, 0.98, 2.2, STONE, s * 1.52, 0, -4.3));
parts.push(
  sloping(2.3, 0.9, 2, 0.04, STONE, 0, 0, -6.45),
  ...cornice(2.3, 2, "#b5482f", 0, 0.9, -6.45),
  box(0.8, 0.22, 0.9, GOLD, 0, 1, -6.6),
  ...obelisk(-0.8, -5.5 + 0.0, 2.5),
  ...obelisk(0.8, -5.5, 2.5),
);
parts.push(
  box(1.35, 0.04, 1.9, "#e8d2a2", 2.5, 0.01, -6.3),
  box(1.15, 0.05, 1.7, "#3f9a97", 2.5, 0.012, -6.3),
);
for (let i = 0; i < 4; i++)
  for (let j = 0; j < 2; j++) parts.push(...silo(-2.95 + j * 0.45, -5.6 - i * 0.55, 1.35));
for (let i = 0; i < 3; i++)
  parts.push(
    box(0.55, 0.38, 0.9, LIMEWASH, -2.6, 0, -1.6 - i * 1.1),
    box(0.5, 0.02, 0.85, "#a87b48", -2.6, 0.38, -1.6 - i * 1.1),
  );
for (let i = 0; i < 9; i++)
  for (const s of [-1, 1])
    parts.push(
      box(0.13, 0.09, 0.32, "#e3cfa4", s * 0.42, 0, 1.35 + i * 0.29),
      box(0.09, 0.09, 0.22, "#f0dfb8", s * 0.42, 0.09, 1.33 + i * 0.29),
      box(0.08, 0.1, 0.08, "#e8bd77", s * 0.42, 0.16, 1.45 + i * 0.29),
    );
parts.push(
  box(0.62, 0.025, 3.9, "#ecd5a6", 0, 0, 2.2),
  box(1.7, 0.14, 1.0, "#e6cb95", 0, -0.03, 4.25),
  box(1.9, 0.09, 0.3, "#dcbb84", 0, -0.03, 4.8),
);
addMesh(aged(mergeGeometries(parts)), builtMaterial, 0, 0, 0, 0, T);
{
  const god = godShapes("wst");
  for (const s of [-1, 1]) {
    const g = new THREE.Group();
    g.position.set(s * 1.15, 0.02, 0.72);
    g.scale.setScalar(1.15);
    T.add(g);
    addMesh(box(0.5, 0.2, 0.5, "#e6cb95"), builtMaterial, 0, 0, 0, 0, g);
    addMesh(god.body, goldenLook, 0, 0, 0, 0, g);
    addMesh(god.head, goldenLook, 0, 0, 0, 0, g);
  }
}
for (const [a, b] of SMALL) {
  const g = new THREE.Group(),
    [x, z] = toWorld(a, b);
  g.position.set(x, 0.09, z);
  g.rotation.y = facingRiver;
  g.scale.setScalar(TS * 0.52);
  world.add(g);
  const p = [];
  p.push(
    box(4.6, 0.02, 6, "#ecd5a6", 0, 0, -2.2),
    ...pylon({
      z: 0,
      width: 3.2,
      height: 1.9,
      depth: 0.5,
      stone: R.pick([STONE, "#f1e6cc", "#e2a78f"]),
      fine: 0.9,
    }),
    box(2.6, 0.95, 1.7, STONE, 0, 0, -2.9),
    ...cornice(2.6, 1.7, "#2f5da0", 0, 0.95, -2.9),
    box(1.7, 0.7, 1.1, STONE, 0, 0, -4.2),
    ...obelisk(-0.8, 0.8, 1.6),
    ...obelisk(0.8, 0.8, 1.6),
  );
  for (const s of [-1, 1]) {
    p.push(
      ...mast(s * 0.8, 0.36, 2.4, s > 0 ? "#b5482f" : "#2f5da0"),
      sloping(0.18, 0.55, 6, 0.02, "#e6c48d", s * 2.25, 0, -2.2),
    );
    for (let i = 0; i < 5; i++) p.push(...column(s * 1, 0.02, -0.55 - i * 0.32, 0.85, 0.06));
  }
  p.push(sloping(4.6, 0.55, 0.18, 0.02, "#e6c48d", 0, 0, -5.2));
  addMesh(aged(mergeGeometries(p)), builtMaterial, 0, 0, 0, 0, g);
}
{
  // the big boats and palms of today's map make way for ones that fit
  world.traverse((o) => {
    if (!o.isInstancedMesh) return;
    if (o.geometry === models.palmA || o.geometry === models.palmB || o.geometry === models.palmC) {
      const D = new THREE.Vector3(),
        E = new THREE.Quaternion(),
        F = new THREE.Vector3();
      for (let i = 0; i < o.count; i++) {
        o.getMatrixAt(i, M);
        M.decompose(D, E, F);
        if (Math.abs(D.x - X0) < 45) {
          F.multiplyScalar(0.45);
          o.setMatrixAt(i, M.compose(D, E, F));
        }
      }
    }
  });
  for (const c of cityModels)
    if (c !== cityModels[4] && Math.abs(c.x - X0) < 20) {
      c.o.visible = false;
      c.dock.visible = false;
    }
  const spots = [[], [], []];
  for (let i = 0; i < 74; i++) {
    const x = X0 + (R() - 0.5) * 60,
      off = (R() * 2 - 1) * (riverHalfWidth(x) - 0.45),
      tied = Math.abs(off) > riverHalfWidth(x) - 0.75;
    spots[tied ? 2 : R() < 0.6 ? 0 : 1].push([
      x,
      0.02,
      riverZ(x) + off,
      ((R() < 0.5 ? 1 : -1) * Math.PI) / 2 + (R() - 0.5) * 0.4,
      0.3 + R() * 0.07,
    ]);
  }
  window.boatSpots = spots;
}
// ---- market, palms, washing
const things = [],
  stall = (u, v) => {
    const [x, z] = toWorld(u, v).map((q) => q * K),
      c = R.pick(["#b5482f", "#f3ead6", "#2f5da0", "#d9a441", "#f3ead6"]);
    things.push(box(0.36, 0.015, 0.28, c, x, 0.32, z));
    for (const a of [-1, 1])
      for (const b of [-1, 1])
        things.push(box(0.014, 0.24, 0.014, "#6d4629", x + a * 0.16, 0.09, z + b * 0.12));
    things.push(box(0.3, 0.07, 0.12, "#a87b48", x, 0.09, z));
    for (let i = 0; i < 3; i++) things.push(jar(x + (R() - 0.5) * 0.4, 0.09, z + 0.2 + R() * 0.05, 0.8));
  };
for (const [a, b, c, d, n] of SQUARES)
  for (let i = 0; i < n; i++) {
    const w = R() * 6.28,
      q = Math.sqrt(R()) * 0.85;
    stall(a + Math.cos(w) * c * q, b + Math.sin(w) * d * q);
  }
addMesh(aged(mergeGeometries(things)), builtMaterial).scale.setScalar(S);
const palms = { palmA: [], palmB: [], palmC: [] },
  plant = (u, v, s) => {
    const [x, z] = toWorld(u, v);
    R.pick(Object.values(palms)).push([x, 0.08, z, R() * 6, s * S * 1.15]);
  };
trees.forEach(([u, v]) => {
  if (inside(u, v) && !open(u, v))
    for (let i = 0; i < 2; i++) plant(u + (R() - 0.5) * 0.25, v + (R() - 0.5) * 0.25, 0.3 + R() * 0.12);
});
for (let i = 0; i < 8; i++) for (const s of [-1, 1]) plant(s * 0.75 * Q, (0.6 + i * 0.36) * Q, 0.55);
for (let i = 0; i < 22; i++)
  plant((2.5 + R.pick([-1, 1]) * (0.75 + R() * 0.12)) * Q, (4.2 + 6.3 + (R() - 0.5) * 2) * Q, 0.6);
for (let i = 0; i < 420; i++) {
  const u = (R() - 0.5) * 112;
  if (Math.abs(u) > 2) plant(u, 0.02 + R() * 0.25, 0.3 + R() * 0.15);
}
for (const k in palms) copies(models[k], material("#ffffff", { vertexColors: true }), palms[k]);
copies(models.felucca, material("#ffffff", { vertexColors: true }), window.boatSpots[0]);
copies(models.cedarBoat, material("#ffffff", { vertexColors: true }), window.boatSpots[1]);
copies(models.feluccaTiedUp, material("#ffffff", { vertexColors: true }), window.boatSpots[2]);
// ---- people, at the size the houses ask for
function people(d) {
  view.d = 30;
  startPeople();
  const q = chance(4);
  let n = 0;
  const one = (u, v, turn, pose, s = 0.31) => {
    const [x, z] = toWorld(u, v);
    stamp.position.set(x, 0.1, z);
    stamp.rotation.set(0, turn, 0);
    stamp.scale.setScalar(s * S * (0.94 + q() * 0.12));
    stamp.updateMatrix();
    drawPerson(stamp.matrix, pose, hairOf(n++));
  };
  const pose = () => {
    const r = q();
    return r < 0.6
      ? walkPose(q() * 6, 1, r < 0.25 ? "basket" : undefined, q() * 9)
      : jobPose("stand", q() * 9);
  };
  for (const [a, b, c, d, n] of SQUARES)
    for (let i = 0; i < n * 5; i++) {
      const w = q() * 6.28,
        r = Math.sqrt(q());
      one(a + Math.cos(w) * c * r, b + Math.sin(w) * d * r, q() * 6.3, pose());
    }
  for (let i = 0; i < 420; i++)
    one(
      (q() - 0.5) * 1.55 * Q,
      (0.55 + q() * 2.75) * Q,
      q() < 0.5 ? facingRiver : facingRiver + Math.PI,
      pose(),
    );
  for (let i = 0; i < 90; i++)
    one((q() < 0.5 ? -1 : 1) * (2 + q() * 1.3) * Q, (4.6 + q() * 4.4) * Q, q() * 6.3, pose());
  for (let i = 0; i < 2600; i++) {
    const u = (q() - 0.5) * 96,
      v = q() * 62;
    if (deepIn(u, v) > 0.03 && !(Math.abs(u) < 3.6 * Q && v > 3.4 * Q && v < 13.2 * Q))
      one(u, v, q() * 6.3, pose());
  }
  finishPeople();
}
people();
window.houses = houses;
window.side = side;
// smaller boats and the people already on the map
window.ready = true;
