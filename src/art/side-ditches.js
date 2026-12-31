// The side ditches of a canal: a trench with a bank of dug-up earth on each side, and the water that runs down it once the
// last of the earth at its mouth has been taken away. How far each has come is shown a little at a time.
import { BufferGeometry, DoubleSide, Float32BufferAttribute, Mesh, MeshStandardMaterial } from "three";
import { world } from "./stage.js";
import { waterMaterial } from "./water.js";
import { clamp, lerp } from "../lib/maths.js";
import { ditchesOf } from "../canals/side-ditches.js";
import { besideDitch, DITCH_LINES, nearDitch } from "../map/ditch-lines.js";
import { unevenness } from "../map/land-spots.js";

const DIGS = 0.034; // of a ditch, in a second
const RUNS = 0.13; // how fast the water comes down it
const SPREADS = 0.075;
const DRIES = 0.06;
export const DITCH_HALF = 0.17; // of the water
/** Seconds from the end of the digging until somebody has opened the mouth. */
export const OPENS_AFTER = 7.5;

const smooth = (value) => {
  const share = clamp(value, 0, 1);
  return share * share * (3 - 2 * share);
};

// What is shown now of each: how much is dug, how far the water has run, how far the green goes.
let shown = [];
let shownFor = null;
export const shownDitches = () => shown;

function show(road, seconds) {
  const wanted = ditchesOf(road);
  if (shownFor !== road || shown.length !== wanted.length) {
    // A game that has just been opened shows them as they are.
    shownFor = road;
    shown = wanted.map(({ done, green = 0 }) => ({
      dug: done,
      open: done >= 1 ? 1 : 0,
      water: done >= 1 ? 1 : 0,
      green,
    }));
  }
  wanted.forEach(({ done, green = 0 }, index) => {
    const one = shown[index];
    one.dug += clamp(done - one.dug, 0, DIGS * seconds);
    one.open = one.dug >= 1 ? Math.min(1, one.open + seconds / OPENS_AFTER) : 0;
    one.water = one.open >= 1 ? Math.min(1, one.water + RUNS * seconds) : 0;
    const goal = one.water >= 0.35 ? green : 0;
    one.green += clamp(goal - one.green, -DRIES * seconds, SPREADS * seconds);
  });
}

// Across the ditch: how far from its middle, how high, and how dark the earth is there.
const PROFILE = [
  [-0.52, 0, 0],
  [-0.43, 0.045, 0.1],
  [-0.34, 0.12, 0.18],
  [-0.27, 0.115, 0.3],
  [-0.2, 0.03, 0.9],
  [-0.13, 0.002, 1.1],
  [0, 0, 1.15],
  [0.13, 0.002, 1.1],
  [0.2, 0.03, 0.9],
  [0.27, 0.115, 0.3],
  [0.34, 0.12, 0.18],
  [0.43, 0.045, 0.1],
  [0.52, 0, 0],
];
const SOFT = 0.13; // of its length, over which a bank rises behind the diggers
const DRY = [0.6, 0.43, 0.245];
const WET = [0.15, 0.09, 0.05];

function layRows(line, points) {
  const order = [];
  for (let i = 1; i < line.length; i++) {
    for (let j = 1; j < points; j++) {
      const at = i * points + j;
      order.push(at - points - 1, at - 1, at - points, at - points, at - 1, at);
    }
  }
  return order;
}
const attribute = (shape, name, numbers, size) => {
  shape.setAttribute(name, new Float32BufferAttribute(numbers, size));
  return shape.attributes[name];
};

let made = null;
function make(over) {
  const earth = new MeshStandardMaterial({
    vertexColors: true,
    transparent: true,
    roughness: 0.95,
    side: DoubleSide,
  });
  return DITCH_LINES.map((line) => {
    const banks = new BufferGeometry();
    const count = line.length * PROFILE.length;
    attribute(banks, "position", new Array(count * 3).fill(0), 3);
    attribute(banks, "color", new Array(count * 4).fill(0), 4);
    banks.setIndex(layRows(line, PROFILE.length));
    const bank = new Mesh(banks, earth);
    bank.receiveShadow = bank.castShadow = true;
    bank.frustumCulled = false;

    const stream = new BufferGeometry();
    const across = [-1, -0.5, 0, 0.5, 1];
    const places = [];
    const shores = [];
    line.forEach(({ x, z, side }, i) => {
      const half = DITCH_HALF * (1 + 0.14 * Math.sin(i * 0.7) + (i < 4 ? (4 - i) * 0.12 : 0));
      // Its first piece reaches under the water of the canal.
      const back = i ? 0 : 0.12;
      for (const way of across) {
        places.push(x + side[0] * way * half - side[1] * back);
        places.push(over(x, z) + 0.024, z + side[1] * way * half + side[0] * back);
        shores.push(way * half, half, 0);
      }
    });
    attribute(stream, "position", places, 3);
    attribute(stream, "shore", shores, 3);
    attribute(
      stream,
      "normal",
      places.map((_, i) => (i % 3 === 1 ? 1 : 0)),
      3,
    );
    attribute(stream, "color", new Array((places.length / 3) * 4).fill(1), 4);
    stream.setIndex(layRows(line, across.length));
    const look = waterMaterial({ shores: true, shallows: 0.14, foam: 0.03, narrow: true });
    look.vertexColors = look.transparent = true;
    const water = new Mesh(stream, look);
    water.receiveShadow = true;
    water.frustumCulled = false;
    water.renderOrder = 0.5;
    world.add(bank, water);
    return { line, bank, water, across: across.length, heights: line.map(({ x, z }) => over(x, z)), was: "" };
  });
}

function shape(ditch, now, index, wet) {
  const { line, bank, water, heights, across } = ditch;
  const { position, color } = bank.geometry.attributes;
  const last = line.length - 1;
  line.forEach(({ x, z, side }, i) => {
    const share = i / last;
    const dug = smooth((now.dug * (1 + SOFT) - share) / SOFT);
    // It closes round at its far end.
    const ends = Math.sqrt(1 - clamp((i - last + 6) / 6, 0, 1) ** 2);
    // A plug of earth keeps the canal out until the rest is done.
    const plug = i > 1 && i < 6 ? 1 - smooth((now.open - 0.72) / 0.28) : 0;
    const damp = smooth((now.water * 1.1 - share) / 0.08) * wet;
    PROFILE.forEach(([off, high, dark], j) => {
      const chance = lerp(
        unevenness(Math.floor(i / 2) + index * 7, j * 2.3),
        unevenness(Math.ceil(i / 2) + index * 7, j * 2.3),
        (i % 2) / 2,
      );
      const clods = high * (0.6 + chance * 0.7);
      const at = i * PROFILE.length + j;
      const out = off * (1 + (unevenness(Math.floor(i / 3), j + index) - 0.5) * 0.16) * ends;
      const inPlug = Math.abs(off) < 0.2 ? plug * dug * 0.075 : 0;
      position.setXYZ(
        at,
        x + side[0] * out,
        heights[i] - 0.006 + Math.max(clods, inPlug) * dug,
        z + side[1] * out,
      );
      // Freshly dug earth is dark, and dries in the sun behind the diggers.
      const fresh = dug * (1 - smooth((now.dug * (1 + SOFT) - share - SOFT) / 0.5)) * 0.5;
      const wetness = clamp(Math.max(dark * (0.8 + damp * 0.2), fresh, damp * (dark + 0.35)), 0, 1);
      const shade = 0.88 + chance * 0.24;
      color.setXYZW(
        at,
        lerp(DRY[0], WET[0], wetness) * shade,
        lerp(DRY[1], WET[1], wetness) * shade,
        lerp(DRY[2], WET[2], wetness) * shade,
        dug * (Math.abs(off) > 0.45 || i === last ? 0 : 1),
      );
    });
    const flows = smooth((now.water * 1.12 - share) / 0.1) * clamp(wet * 1.6, 0, 1);
    for (let j = 0; j < across; j++) {
      water.geometry.attributes.color.setW(
        i * across + j,
        flows * (i > last - 5 ? smooth((last - 1 - i) / 3) : 1),
      );
    }
  });
  position.needsUpdate = color.needsUpdate = true;
  water.geometry.attributes.color.needsUpdate = true;
  bank.geometry.computeVertexNormals();
  bank.visible = now.dug > 0.001;
  water.visible = now.water > 0 && wet > 0.02;
}

export function animateSideDitches(road, seconds, { over }) {
  show(road, seconds);
  if (shown.length) {
    made ??= make(over);
  }
  made?.forEach((ditch, index) => {
    const now = shown[index] ?? { dug: 0, open: 0, water: 0, green: 0 };
    const wet = 1 - (road?.sand ?? 0);
    const looks = [now.dug, now.open, now.water, wet].join();
    if (looks !== ditch.was) {
      ditch.was = looks;
      shape(ditch, now, index, wet);
    }
  });
}

/** Whether a ditch has been dug here already. */
export const ditchRuns = (x, z, margin) =>
  shown.some(({ dug }, index) => {
    const { far, share } = nearDitch(index, x, z);
    return dug > 0 && far < margin && share <= dug;
  });

// Where people who got a field there build: how far along, how far to one side, and how green it has to be first.
const HOUSES = [
  [0, 0.38, 1.35, "houseLow", 0.5],
  [0, 0.6, -1.35, "houseAwning", 0.7],
  [1, 0.55, 1.35, "houseAwning", 0.5],
  [2, 0.36, -1.35, "houseLow", 0.5],
  [2, 0.66, 1.35, "houseAwning", 0.7],
];
export const ditchHouses = () =>
  HOUSES.map(([index, share, off, kind, needs]) => {
    const { x, z, ahead } = besideDitch(index, share, off);
    return { index, share, off, kind, needs, x, z, turn: ahead * 0.2 };
  });
