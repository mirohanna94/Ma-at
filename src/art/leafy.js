// Trees and bushes with leaves: the same sycamore figs and bushes as in the gardens of Memphis.
import { DoubleSide, IcosahedronGeometry } from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { clamp } from "../lib/maths.js";
import { unevenness } from "../map/land-spots.js";
import { cylinder, material, paint, placeShape } from "./shapes.js";
import { aged } from "./worn.js";

const BARK = "#6f5136";
const LEAVES = ["#3f5a26", "#4d6b2d", "#5c7a35", "#6f8c40", "#86a04c"]; // from the shade below up to the sun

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
const leaves = (number, reach, middle, tall, size, seed) =>
  Array.from({ length: number }, (_, i) => {
    const turn = i * 2.4 + seed;
    const up = 1 - (2 * (i + 0.5)) / number;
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

const limb = (x, y, z, long, thick, turnX, turnZ) =>
  placeShape(cylinder(thick * 0.6, thick, long, BARK, 0, 0, 0, 6), x, y, z, turnX, 0, turnZ);

const whole = (parts) =>
  aged(mergeGeometries(parts.map((part) => (part.index ? part.toNonIndexed() : part))), { longest: 0.5 });

/** The sycamore fig, broad and low, that people sat under. */
export const sycamore = (seed) =>
  whole([
    cylinder(0.045, 0.075, 0.42, BARK, 0, -0.02, 0, 7),
    limb(0, 0.34, 0, 0.36, 0.045, 0.7, 0.2),
    limb(0, 0.32, 0, 0.36, 0.045, -0.6, 0.5),
    limb(0, 0.33, 0, 0.36, 0.045, 0.1, -0.8),
    ...leaves(330, 0.52, 0.78, 0.22, 0.066, seed),
  ]);
export const bush = () => whole(leaves(50, 0.1, 0.07, 0.06, 0.031, 2));
export const leafLook = () => material("#ffffff", { vertexColors: true, side: DoubleSide });
