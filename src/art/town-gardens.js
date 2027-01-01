// The trees, bushes, beds of flowers, jars and benches of a town that you walk into. Where they are is in src/map/town-gardens.js.
import { DoubleSide, InstancedMesh, Object3D } from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { clamp } from "../lib/maths.js";
import { HOUSE_SIZE } from "../map/city-plan.js";
import { unevenness } from "../map/land-spots.js";
import { ball, jar } from "./city-parts.js";
import { bush, domPalm, gardenTree, leafLook, lotuses, squaresOfFlowers, sycamore } from "./leafy.js";
import { papyrusClump, rushClump } from "./pool-plants.js";
import { box, builtMaterial, cylinder, material, paintedMaterial } from "./shapes.js";
import { world } from "./stage.js";
import { aged } from "./worn.js";

const count = (number, make) => Array.from({ length: number }, (_, i) => make(i)).flat();

const MUD = "#dcb682";
const EDGE = "#efe3c4";
const WATER_BLUE = "#23506e";
const RIPPLE = "#6d9db0";
const SQUARES = count(15, (i) => [[-0.27 + (i % 5) * 0.135, -0.125 + Math.floor(i / 5) * 0.125]]);
const LOTUSES = count(9, (i) => [
  [Math.cos(i * 2.4) * 0.26 * Math.sqrt((i + 1) / 9), Math.sin(i * 2.4) * 0.1 * Math.sqrt((i + 1) / 9)],
]);

// What has leaves is drawn by leafy.js.
const LEAFY = {
  sycamore: [
    () => sycamore(1),
    () => gardenTree(3),
    () => domPalm(2),
    () => sycamore(4),
    () => gardenTree(8),
  ],
  bush: [() => bush(2), () => bush(5)],
  bed: [() => squaresOfFlowers(SQUARES, 0.045), () => lotuses(LOTUSES, 0.047)],
};
const SHAPES = {
  bed: [
    // Black earth in little squares, with ridges of mud between them that hold the water.
    () => [
      box(0.68, 0.03, 0.38, "#4d3a28", 0, 0, 0),
      ...count(6, (i) => box(0.022, 0.055, 0.44, MUD, -0.3375 + i * 0.135, 0, 0)),
      ...count(4, (i) => box(0.697, 0.055, 0.022, MUD, 0, 0, -0.1875 + i * 0.125)),
    ],
    // A pool with a pale edge, and with its ripples drawn as the painters did.
    () => [
      ...[-1, 1].flatMap((side) => [
        box(0.8, 0.06, 0.055, EDGE, 0, 0, side * 0.225),
        box(0.055, 0.06, 0.4, EDGE, side * 0.3725, 0, 0),
      ]),
      box(0.7, 0.044, 0.4, WATER_BLUE, 0, 0, 0),
      ...count(5, (row) =>
        count(14, (i) =>
          box(
            0.056,
            0.0015,
            0.004,
            RIPPLE,
            -0.312 + i * 0.048,
            0.0445,
            -0.15 + row * 0.075,
            i % 2 ? 0.55 : -0.55,
          ),
        ),
      ),
    ],
  ],
  jars: [
    () => [jar(-0.05, 0, 0, 1.25), jar(0.05, 0, 0.02, 1), jar(0.01, 0, 0.07, 0.75)],
    () => [
      cylinder(0.055, 0.04, 0.07, "#b98a4e", -0.03, 0, 0, 9),
      ball(0.045, "#d9b45a", -0.03, 0.07, 0, 1, 0.5, 1),
      jar(0.065, 0, 0.01, 1.15),
    ],
  ],
  bench: [
    () => [
      box(0.24, 0.06, 0.09, "#cfa873", 0, 0, -0.02),
      box(0.16, 0.012, 0.08, "#e9ddc0", -0.02, 0.06, -0.02),
    ],
  ],
};
const IN_THE_WATER = { rushes: [() => rushClump()], papyrus: [() => papyrusClump(3)] };
const GROWS = new Set(["sycamore", "bush", ...Object.keys(IN_THE_WATER)]);
const GROWN_AFTER = 0.05; // of the city's growth

const WATER = -0.03;
const leafyMaterial = leafLook();
const bladesMaterial = material("#ffffff", { vertexColors: true, side: DoubleSide });

const place = new Object3D();
const all = []; // { city, copies, mine, grows }

export function buildGardens(cities, floor) {
  for (const city of cities) {
    for (const [kinds, look, isLeafy] of [
      [SHAPES, null, false],
      [LEAFY, leafyMaterial, true],
      [IN_THE_WATER, bladesMaterial, true],
    ]) {
      for (const [kind, shapes] of Object.entries(kinds)) {
        shapes.forEach((make, number) => {
          const mine = city.plan.gardens.filter(
            (one) => one.kind === kind && Math.floor(one.luck * shapes.length) === number,
          );
          if (!mine.length) {
            return;
          }
          const shape = isLeafy
            ? make()
            : aged(mergeGeometries(make().map((part) => (part.index ? part.toNonIndexed() : part))), {
                longest: 0.5,
                much: kind === "bed" ? 0 : undefined,
              });
          const copies = new InstancedMesh(
            shape,
            look ?? (kind === "bed" ? paintedMaterial : builtMaterial),
            mine.length,
          );
          copies.count = 0;
          copies.castShadow = copies.receiveShadow = true;
          copies.frustumCulled = false;
          world.add(copies);
          all.push({
            city,
            copies,
            mine,
            grows: GROWS.has(kind),
            floor: kind in IN_THE_WATER ? WATER : floor,
          });
        });
      }
    }
  }
}

/** Draws them for a city of this size. Whatever nobody could have grown or carried there in between isn't seen to appear:
 * plants come up slowly, and `unseen` says when jars and benches may be put out. */
export function showGardens(unseen) {
  for (const one of all) {
    const { city, copies, mine, grows, floor } = one;
    const { size } = city;
    if (!grows && !unseen(city) && one.shown) {
      continue;
    }
    one.shown = size > 0;
    copies.count = 0;
    for (const { x, z, size: big, turn, from, until, lift = 0 } of mine) {
      const up = grows ? clamp((size - from) / GROWN_AFTER, 0, 1) : size > from ? 1 : 0;
      if (up <= 0 || until <= size) {
        continue;
      }
      place.position.set(x, floor - 0.004 + lift, z);
      place.rotation.set(0, turn, 0);
      place.scale.setScalar(big * HOUSE_SIZE * (0.25 + 0.75 * up));
      place.updateMatrix();
      copies.setMatrixAt(copies.count++, place.matrix);
    }
    copies.instanceMatrix.needsUpdate = true;
    copies.visible = copies.count > 0;
  }
}
