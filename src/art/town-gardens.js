// The trees, bushes, beds of flowers, jars and benches of a town that you walk into. Where they are is in src/map/town-gardens.js.
import { DoubleSide, IcosahedronGeometry, InstancedMesh, Object3D } from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { clamp } from "../lib/maths.js";
import { HOUSE_SIZE } from "../map/city-plan.js";
import { unevenness } from "../map/land-spots.js";
import { isRich } from "./detail.js";
import { ball, jar } from "./city-parts.js";
import { papyrusClump, rushClump } from "./pool-plants.js";
import { BLUE, RED } from "./palette.js";
import { box, builtMaterial, cylinder, material, paint, paintedMaterial, placeShape } from "./shapes.js";
import { world } from "./stage.js";
import { aged } from "./worn.js";

const BARK = "#6f5136";
const LEAVES = ["#3f5a26", "#4d6b2d", "#5c7a35", "#6f8c40", "#86a04c"]; // from the shade below up to the sun
const count = (number, make) => Array.from({ length: number }, (_, i) => make(i)).flat();

// One bunch of leaves, a ragged little lump.
const tuft = (size, colour, x, y, z, seed) =>
  placeShape(
    paint(new IcosahedronGeometry(size, 0), colour).scale(1.15, 0.6, 1.15),
    x,
    y,
    z,
    unevenness(seed, 3) * 0.9 - 0.45,
    seed * 1.7,
    unevenness(seed, 5) * 0.9 - 0.45,
  );

// A heap of leaves, dark inside and light on top, with a ragged outline.
function leaves(number, reach, middle, tall, size, seed) {
  return count(number, (i) => {
    const turn = i * 2.4 + seed;
    const share = (i + 0.5) / number;
    const up = 1 - 2 * share;
    const out = Math.sqrt(1 - up * up) * (0.72 + unevenness(i, seed) * 0.4);
    const light = clamp(Math.round((up + 1) * 1.7 + unevenness(seed, i) * 1.4), 0, LEAVES.length - 1);
    return tuft(
      size * (0.75 + unevenness(i, seed + 3) * 0.55),
      LEAVES[light],
      Math.cos(turn) * out * reach,
      middle + up * tall,
      Math.sin(turn) * out * reach,
      i,
    );
  });
}

const limb = (x, y, z, long, thick, turnX, turnZ) =>
  placeShape(cylinder(thick * 0.6, thick, long, BARK, 0, 0, 0, 6), x, y, z, turnX, 0, turnZ);

// The sycamore fig, broad and low, that people sat under.
const sycamore = (seed) => () => [
  cylinder(0.045, 0.075, 0.42, BARK, 0, -0.02, 0, 7),
  limb(0, 0.34, 0, 0.36, 0.045, 0.7, 0.2),
  limb(0, 0.32, 0, 0.36, 0.045, -0.6, 0.5),
  limb(0, 0.33, 0, 0.36, 0.045, 0.1, -0.8),
  ...(isRich ? leaves(330, 0.52, 0.78, 0.22, 0.066, seed) : leaves(110, 0.5, 0.78, 0.21, 0.1, seed)),
];

const FLOWERS = [RED, "#f3ead6", BLUE, "#e0ab35"];
const SHAPES = {
  sycamore: [sycamore(1), sycamore(5)],
  bush: [
    () => leaves(isRich ? 50 : 24, 0.1, 0.07, 0.06, isRich ? 0.031 : 0.042, 2),
    () => [
      ...leaves(isRich ? 44 : 20, 0.09, 0.07, 0.055, isRich ? 0.03 : 0.04, 6),
      ...count(7, (i) =>
        ball(
          0.014,
          FLOWERS[i % 2 ? 0 : 1],
          Math.cos(i * 2.4) * 0.09,
          0.14 + (i % 3) * 0.012,
          Math.sin(i * 2.4) * 0.09,
        ),
      ),
    ],
  ],
  // A bed with a low mud wall round it, wet black earth, and rows of flowers and greens.
  bed: [0, 1].map((other) => () => [
    ...[-1, 1].flatMap((side) => [
      box(0.76, 0.07, 0.05, "#b98f5e", 0, 0, side * 0.22),
      box(0.05, 0.07, 0.44, "#b98f5e", side * 0.36, 0, 0),
    ]),
    box(0.68, 0.035, 0.4, "#4d3a28", 0, 0, 0),
    ...count(24, (i) => {
      const [x, z] = [-0.28 + (i % 8) * 0.08, -0.12 + Math.floor(i / 8) * 0.12];
      const high = 0.05 + unevenness(i, 4) * 0.05;
      return [
        ball(0.036, LEAVES[1 + ((i * 3) % 4)], x, 0.035 + high * 0.5, z, 1, 1.3, 1),
        ball(0.016, FLOWERS[(Math.floor(i / 8) + other * 2) % 4], x + 0.01, 0.045 + high, z),
      ];
    }),
  ]),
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
const IN_THE_WATER = { rushes: () => [rushClump()], papyrus: () => [papyrusClump(3)] };
const GROWS = new Set(["sycamore", "bush", ...Object.keys(IN_THE_WATER)]);
const GROWN_AFTER = 0.05; // of the city's growth

const WATER = -0.03;
const bladesMaterial = material("#ffffff", { vertexColors: true, side: DoubleSide });

const place = new Object3D();
const all = []; // { city, copies, mine, grows }

export function buildGardens(cities, floor) {
  for (const city of cities) {
    for (const [kind, shapes] of Object.entries({
      ...SHAPES,
      rushes: [IN_THE_WATER.rushes],
      papyrus: [IN_THE_WATER.papyrus],
    })) {
      shapes.forEach((make, number) => {
        const mine = city.plan.gardens.filter(
          (one) => one.kind === kind && Math.floor(one.luck * shapes.length) === number,
        );
        if (!mine.length) {
          return;
        }
        const parts = make().map((part) => (part.index ? part.toNonIndexed() : part));
        const grows = GROWS.has(kind);
        const copies = new InstancedMesh(
          kind in IN_THE_WATER ? parts[0] : aged(mergeGeometries(parts), { longest: 0.5 }),
          kind in IN_THE_WATER ? bladesMaterial : grows ? paintedMaterial : builtMaterial,
          mine.length,
        );
        copies.count = 0;
        copies.castShadow = copies.receiveShadow = true;
        copies.frustumCulled = false;
        world.add(copies);
        all.push({ city, copies, mine, grows, floor: kind in IN_THE_WATER ? WATER : floor });
      });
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
    for (const { x, z, size: big, turn, from, until } of mine) {
      const up = grows ? clamp((size - from) / GROWN_AFTER, 0, 1) : size > from ? 1 : 0;
      if (up <= 0 || until <= size) {
        continue;
      }
      place.position.set(x, floor - 0.004, z);
      place.rotation.set(0, turn, 0);
      place.scale.setScalar(big * HOUSE_SIZE * (0.25 + 0.75 * up));
      place.updateMatrix();
      copies.setMatrixAt(copies.count++, place.matrix);
    }
    copies.instanceMatrix.needsUpdate = true;
    copies.visible = copies.count > 0;
  }
}
