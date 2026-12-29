// Hippos in their pool, crocodiles on the banks, and the animals that live in the desert.
import { groundHeight } from "../art/ground.js";
import { POOL_TOP } from "../art/hippo-pool.js";
import { putWild } from "../art/wild-models.js";
import { waterSurface } from "../art/water.js";
import { clamp, lerp, TAU } from "../lib/maths.js";
import { riverZ } from "../map/geography.js";
import { unevenness } from "../map/land-spots.js";
import { riverHalfWidth } from "../map/river-shape.js";
import { HIPPO_POOL } from "../map/waters.js";
import {
  BANK_ANIMALS,
  GAZELLES,
  HIPPO_HERD,
  hippoPlace,
  IBEXES,
  JACKALS,
  LAKE_CROCODILES,
  LIONS,
  OSTRICHES,
  RIVER_HIPPOS,
} from "../map/wild-spots.js";
import { state } from "../rules/state.js";
import { bankWorkStandsOn } from "./bank-work.js";
import { drawRing } from "./fish.js";
import { landShows, waterTop } from "./river-people.js";
import { bankZ } from "./wild-birds.js";
import { bargeIsNear, glide, stroll } from "./wild-steps.js";

// ---- Hippos ----

const FLOATS = 0.222; // how much of a hippo is under water while only its back, eyes and ears are out
const HIGHER = 0.075; // it comes up this much to open its mouth
const UNDER = 0.16; // and goes down this much, until nothing is left to see
const swell = (now, from, long) =>
  now > from && now < from + long ? Math.sin(((now - from) / long) * Math.PI) : 0;

// Each floats, yawns, goes under, and comes up again a little further on. `down` keeps it under, from 0 to 1.
function hippo(home, number, time, top, size, down) {
  const every = 24 + (number % 3) * 5;
  const start = unevenness(number, 3) * every;
  const now = (time + start) % every;
  const round = Math.floor((time + start) / every);
  const under = clamp(Math.min((now - (every - 7)) / 1.6, (every - now) / 1.4), 0, 1);
  const moved = clamp((now - (every - 5.4)) / 4, 0, 1);
  const from = hippoPlace(home, number, round);
  const to = hippoPlace(home, number, round + 1);
  const [x, z, turn] = from.map((value, i) => lerp(value, to[i], moved));
  const yawn = (round + number) % 2 ? swell(now, 4 + (number % 4), 3.4) ** 0.7 : 0;
  const gone = Math.max(under, down);
  const y =
    top -
    (FLOATS - yawn * HIGHER * (1 - gone) + gone * (UNDER + 0.03)) * size +
    Math.sin(time * 1.1 + number) * 0.006;
  if (gone < 1) {
    putWild("hippo", x, y, z, turn + Math.sin(time * 0.35 + number) * 0.1, size, {
      jaw: yawn * 0.62 * (1 - gone),
      tilt: yawn * 0.13,
    });
  }
  const headX = x + Math.cos(turn) * 0.3 * size;
  const headZ = z - Math.sin(turn) * 0.3 * size;
  if (down < 0.9) {
    // Where it went down, the air it lets out, and where it comes up.
    drawPoolRing(headX, headZ, top, (now - (every - 7)) / 2.4, 0.42 * size);
    drawPoolRing(headX, headZ, top, now / 2.4, 0.46 * size);
    if (under === 1) {
      drawPoolRing(headX, headZ, top, (time * 0.9 + number * 0.3) % 1, 0.14);
    }
  }
}
const drawPoolRing = (x, z, top, share, size) => drawRing(x, z, share, size, false, top + 0.012);

const hipposHere = () => state.hippos !== "gone";

function animatePool(time) {
  if (!landShows(HIPPO_POOL.x)) {
    return;
  }
  const down = glide("hippos", hipposHere() ? 0 : 1, 0.25);
  if (down < 1) {
    const top = Math.max(POOL_TOP, waterSurface());
    HIPPO_HERD.forEach(({ home, size }, i) => hippo(home, 40 + i, time, top, size, down));
  }
}

function animateRiverHippos(time) {
  RIVER_HIPPOS.forEach(({ x, side }, group) => {
    if (!landShows(x)) {
      return;
    }
    const down = glide("riverHippos" + group, bargeIsNear(x, 4) ? 1 : 0, 0.5);
    for (let i = 0; i < 4; i++) {
      const at = x + (i - 1.5) * 0.85;
      const z = riverZ(at) + side * (riverHalfWidth(at) - 0.42 - (i % 2) * 0.22);
      hippo([at, z, i % 2 ? 0.3 : 2.9], 60 + group * 7 + i, time, waterSurface(), i === 3 ? 0.36 : 0.7, down);
    }
  });
}

// ---- Crocodiles ----

// It lies in the sun with its mouth open, and slides into the water when the royal barge comes.
function crocodile(spot, number, time) {
  const slid = glide("crocodile" + number, bargeIsNear(spot.x, 5.5) ? 1 : 0, 0.22);
  const size = 0.78 + spot.chance * 0.3;
  const turn = (spot.chance < 0.5 ? 0.25 : Math.PI - 0.25) + spot.side * 0.3;
  const x = spot.x + Math.cos(turn) * slid * 0.5;
  const z = bankZ(spot, lerp(0.17, -0.62, slid), x);
  const onLand = Math.max(groundHeight(spot.x, bankZ(spot, 0.4)), 0.07);
  const y = lerp(onLand, waterTop() - 0.084 * size, clamp(slid * 2.2 - 0.3, 0, 1));
  const gape = clamp(Math.sin(time * 0.13 + number) * 3, 0, 1) * (1 - clamp(slid * 5, 0, 1));
  putWild("crocodile", x, y, z, turn, size, { jaw: gape * 0.5 });
  if (slid > 0.35 && slid < 1) {
    drawRing(x, z, (slid - 0.35) * 1.5, 0.5, false);
  }
}

function animateCrocodiles(time) {
  BANK_ANIMALS.forEach((spot, index) => {
    if (spot.kind === "crocodile" && landShows(spot.x) && !bankWorkStandsOn(spot.x, spot.side)) {
      crocodile(spot, index, time);
    }
  });
  LAKE_CROCODILES.forEach(({ x, z, turn }, i) => {
    if (landShows(x)) {
      const gape = clamp(Math.sin(time * 0.15 + i * 2) * 3, 0, 1);
      putWild("crocodile", x, groundHeight(x, z) + 0.01, z, 1.9 - turn, 0.95, { jaw: gape * 0.5 });
    }
  });
}

// ---- The desert ----

const stand = (x, z) => groundHeight(x, z) + 0.01;
// Nose up or down with the slope that it stands on.
function onSlope(x, z, turn) {
  const step = 0.12;
  const ahead = groundHeight(x + Math.cos(turn) * step, z - Math.sin(turn) * step);
  const behind = groundHeight(x - Math.cos(turn) * step, z + Math.sin(turn) * step);
  return Math.atan2(ahead - behind, step * 2) * 0.8;
}
function walking(kind, x, z, turn, size, pose) {
  putWild(kind, x, stand(x, z), z, turn, size, { ...pose, tilt: onSlope(x, z, turn) + (pose.tilt ?? 0) });
}

const lifts = (time, number, every = 9) =>
  clamp(Math.sin((time * TAU) / every + number * 2.3) * 4 - 1.5, 0, 1);

// They graze, look up, and all at once they are off over the next dune.
const RUNS_EVERY = 46;
const RUN = 6;
export function gazelles(spot, number, time, many = 6) {
  const clock = time + spot.chance * 50;
  const round = clock % RUNS_EVERY;
  const ahead = Math.floor(clock / RUNS_EVERY) % 2 ? -1 : 1;
  const running = clamp(round / RUN, 0, 1);
  const gone = running * running * (3 - 2 * running);
  const middle = spot.x + ahead * (gone - 0.5) * 5;
  const fast = Math.sin(running * Math.PI);
  for (let i = 0; i < many; i++) {
    const home = { x: (unevenness(i, 3) - 0.5) * 1.9, z: spot.z + (unevenness(3, i) - 0.5) * 1.4 };
    const graze = stroll(home, number + i, time, { reach: 0.28, every: 13 + i, walk: 4 });
    const beat = time * 13 + i * 1.7;
    const bound = Math.max(0, Math.sin(beat)) * 0.17 * fast;
    const calm = 1 - clamp(fast * 4, 0, 1);
    const running0 = ahead > 0 ? 0 : Math.PI;
    const turn = lerp(running0, graze.turn, calm);
    const x = middle + graze.x;
    const down = graze.moving ? 0.2 : 1 - lifts(time, i + number);
    putWild("gazelle", x, stand(x, graze.z) + bound, graze.z, turn, i === many - 1 ? 0.72 : 1.05, {
      legs: graze.legs * calm + Math.sin(beat) * 0.85 * (1 - calm),
      neck: -down * 1.75 * calm - 0.25 * (1 - calm),
      tail: Math.sin(time * 5 + i) * 0.3,
      tilt: Math.cos(beat) * 0.14 * fast,
    });
  }
}

// Each of a herd keeps to its own side of the middle, so that no two walk through each other.
const ownPlace = (spot, i, many, out) => ({
  x: spot.x + Math.cos((i / many) * TAU + spot.chance * 6) * out,
  z: spot.z + Math.sin((i / many) * TAU + spot.chance * 6) * out,
});

function ostriches(spot, number, time) {
  for (let i = 0; i < 5; i++) {
    const quick = i % 2 === 0;
    const walk = stroll(ownPlace(spot, i, 5, 1.5), number + i, time, {
      reach: 0.55,
      every: quick ? 12 : 17,
      walk: quick ? 4 : 8,
      stride: 0.42,
    });
    const peck = walk.moving ? 0 : 1 - lifts(time, i * 1.3 + number, 7);
    walking("ostrich", walk.x, walk.z, walk.turn, i === 4 ? 0.62 : 0.95, {
      legs: walk.legs * 1.3,
      neck: -peck * 2.35 + walk.moving * Math.sin(time * 9 + i) * 0.04,
    });
  }
}

function ibexes(spot, number, time) {
  for (let i = 0; i < 5; i++) {
    const walk = stroll(ownPlace(spot, i, 5, 1.05), number + i, time, {
      reach: 0.36,
      every: 19 + i * 2,
      walk: 6,
      stride: 0.2,
    });
    walking("ibex", walk.x, walk.z, walk.turn, [1.08, 0.86, 0.9, 0.6, 0.82][i], {
      legs: walk.legs,
      neck: walk.moving || i === 0 ? 0 : -(1 - lifts(time, i + number)) * 1.3,
    });
  }
}

// One or two of them, always on the move, with their noses down.
function jackals(spot, number, time) {
  for (let i = 0; i < 2; i++) {
    const trot = stroll(ownPlace(spot, i, 2, 1.1), number + i * 3, time, {
      reach: 0.8,
      every: 11 + i * 4,
      walk: 7,
      stride: 0.17,
    });
    const nose = trot.moving ? 0.35 : 0;
    walking("jackal", trot.x, trot.z, trot.turn, 1.05, {
      legs: trot.legs,
      neck: -nose + (trot.moving ? 0 : 0.15 + Math.sin(time * 0.8 + i) * 0.1),
      tail: Math.sin(time * 2 + i) * 0.15,
    });
  }
}

function lions(spot, number, time) {
  ["lion", "lioness", "lioness"].forEach((kind, i) => {
    const walk = stroll(ownPlace(spot, i, 3, 0.75), number + i, time, {
      reach: 0.35,
      every: 34 + i * 7,
      walk: 8,
      stride: 0.26,
    });
    walking(kind, walk.x, walk.z, walk.turn, i ? 1.02 : 1.15, {
      legs: walk.legs * 0.8,
      neck: Math.sin(time * 0.4 + i * 2) * 0.12 - walk.moving * 0.15,
      tail: Math.sin(time * 1.3 + i * 2) * 0.35,
    });
  });
}

const HERDS = [
  [GAZELLES, gazelles],
  [OSTRICHES, ostriches],
  [IBEXES, ibexes],
  [JACKALS, jackals],
  [LIONS, lions],
];

export function animateBeasts(time, keptClear) {
  animatePool(time);
  animateRiverHippos(time);
  animateCrocodiles(time);
  HERDS.forEach(([spots, draw], kind) =>
    spots.forEach((spot, index) => {
      if (landShows(spot.x) && !keptClear({ ...spot, side: Math.sign(spot.z - riverZ(spot.x)) })) {
        draw(spot, 300 + kind * 100 + index * 9, time);
      }
    }),
  );
}
