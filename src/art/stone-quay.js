// The landing place of a town that you walk into: a stone platform in front of the way to the god, stairs down to the water on both
// sides of it, and posts to tie up boats. In houses of the city, with the river at +z and the ground of the town at 0.
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { HOUSE_SIZE } from "../map/city-plan.js";
import { BANK } from "../map/district-ground.js";
import { GOLD, sloping } from "./city-parts.js";
import { addMesh, box, builtMaterial, cylinder } from "./shapes.js";
import { aged } from "./worn.js";

const STONE = "#dcc79c";
const PALE = "#eadcb8";
const DEEP = 1.15; // how far down the stones go, to below the water
const OUT = 0.62; // how far it stands out into the river
const HALF = 1.05;
const STEPS = 9;
const STEP = { long: 0.15, down: 0.062 };

const stairs = (side) => [
  ...Array.from({ length: STEPS }, (_, i) => {
    const high = DEEP - (i + 1) * STEP.down;
    return box(
      STEP.long,
      high,
      0.36,
      i % 2 ? STONE : PALE,
      side * (HALF + (i + 0.5) * STEP.long),
      -DEEP,
      0.2,
    );
  }),
  // The low wall on the river side of them.
  box(STEPS * STEP.long, 0.05, 0.06, PALE, side * (HALF + (STEPS * STEP.long) / 2), -0.5, 0.4),
  box(STEPS * STEP.long, DEEP - 0.5, 0.06, STONE, side * (HALF + (STEPS * STEP.long) / 2), -DEEP, 0.4),
];

const smallObelisk = (x, z) => [
  box(0.2, 0.1, 0.2, "#c98a72", x, 0, z),
  sloping(0.12, 0.62, 0.12, 0.018, "#c98a72", x, 0.1, z),
  sloping(0.085, 0.07, 0.085, 0.04, GOLD, x, 0.72, z),
];
const post = (x) => [
  cylinder(0.035, 0.045, 0.2, "#6d4629", x, -0.02, -0.08, 7),
  cylinder(0.05, 0.05, 0.035, "#d9c08c", x, 0.06, -0.08, 8),
];

const landing = () => [
  box(HALF * 2, DEEP, OUT, STONE, 0, -DEEP - 0.012, OUT / 2),
  box(HALF * 2 + 0.06, 0.05, OUT + 0.03, PALE, 0, -0.045, OUT / 2),
  box(HALF * 2, 0.05, 0.06, PALE, 0, 0.02, OUT - 0.03),
  ...[-1, 1].flatMap((side) => smallObelisk(side * 0.86, OUT - 0.2)),
  ...[-1, 1].flatMap(stairs),
];

/** What is built at the river: [{ mesh, from }]. `floor` is how high the town lies. */
export function buildQuay({ toMap, facing, reachedAt }, floor) {
  const add = (parts, u, from, down = 0) => {
    const shape = aged(
      // It ages from its foot up, and the foot is under the water.
      mergeGeometries(parts.map((part) => (part.index ? part.toNonIndexed() : part))).translate(0, down, 0),
      { much: 0.003 },
    ).translate(0, -down, 0);
    const { x, z } = toMap(u, BANK);
    const [before, after] = [toMap(u - 0.5, BANK), toMap(u + 0.5, BANK)];
    const bend = Math.atan2(before.z - after.z, after.x - before.x); // the bank isn't quite straight
    const mesh = addMesh(shape, builtMaterial, x, floor, z, facing + bend);
    mesh.scale.setScalar(HOUSE_SIZE);
    return { mesh, from };
  };
  const posts = [-7.2, -5.4, -3.6, 3.7, 5.5, 7.3].map((u) =>
    add(post(0), u, Math.min(0.5, reachedAt(u, 0.6))),
  );
  return [add(landing(), 0, 0.02, DEEP), ...posts];
}
