// Hippos in their pool and crocodiles on the banks, and what they do in each season.
import { groundHeight } from "../art/ground.js";
import { POOL_TOP } from "../art/hippo-pool.js";
import { putWild } from "../art/wild-models.js";
import { waterSurface } from "../art/water.js";
import { clamp, lerp, TAU } from "../lib/maths.js";
import { riverZ } from "../map/geography.js";
import { unevenness } from "../map/land-spots.js";
import { riverHalfWidth } from "../map/river-shape.js";
import { HIPPO_POOL } from "../map/waters.js";
import { BANK_ANIMALS, HIPPO_HERD, hippoPlace, LAKE_CROCODILES, RIVER_HIPPOS } from "../map/wild-spots.js";
import { state } from "../rules/state.js";
import { roundBoats } from "./boats-afloat.js";
import { bankWorkStandsOn } from "./bank-work.js";
import { drawRing } from "./fish.js";
import { landShows, waterTop } from "./river-people.js";
import { bankZ } from "./wild-birds.js";
import { grazing, stand } from "./herd-steps.js";
import { workAt } from "./river-clock.js";
import { bargeIsNear, bySeason, glide, stroll } from "./wild-steps.js";

// ---- Hippos ----

const FLOATS = 0.222; // how much of a hippo is under water while only its back, eyes and ears are out
const HIGHER = 0.075; // it comes up this much to open its mouth
const UNDER = 0.16; // and goes down this much, until nothing is left to see
const swell = (now, from, long) =>
  now > from && now < from + long ? Math.sin(((now - from) / long) * Math.PI) : 0;

// How long each stays under, and how often it opens its mouth. The flood gives them room and cool water. In the harvest the
// water is low, they lie close together, and the males threaten each other.
const HABITS = [
  { stays: 13, yawns: 0.35 },
  { stays: 7, yawns: 0.5 },
  { stays: 4.5, yawns: 1 },
];

// It floats, yawns, goes under, and comes up again a little further on. `down` keeps it under, from 0 to 1.
function floating(home, number, time, top, size, down, { stays, yawns }) {
  const every = 24 + (number % 3) * 5;
  const start = unevenness(number, 3) * every;
  const now = (time + start) % every;
  const round = Math.floor((time + start) / every);
  const under = clamp(Math.min((now - (every - stays)) / 1.6, (every - now) / 1.4), 0, 1);
  const moved = clamp((now - (every - stays) - 1.6) / (stays - 3), 0, 1);
  const from = hippoPlace(home, number, round);
  const to = hippoPlace(home, number, round + 1);
  const [x, z, turn] = from.map((value, i) => lerp(value, to[i], moved));
  const willing = unevenness(round, number) < yawns;
  const yawn = willing ? swell(now, 4 + (number % 4), 3.4) ** 0.7 : 0;
  const gone = Math.max(under, down);
  const headX = x + Math.cos(turn) * 0.3 * size;
  const headZ = z - Math.sin(turn) * 0.3 * size;
  if (down < 0.9) {
    // Where it went down, the air it lets out, and where it comes up.
    drawPoolRing(headX, headZ, top, (now - (every - stays)) / 2.4, 0.42 * size);
    drawPoolRing(headX, headZ, top, now / 2.4, 0.46 * size);
    if (under === 1) {
      drawPoolRing(headX, headZ, top, (time * 0.9 + number * 0.3) % 1, 0.14);
    }
  }
  return {
    x,
    z,
    y:
      top -
      (FLOATS - yawn * HIGHER * (1 - gone) + gone * (UNDER + 0.03)) * size +
      Math.sin(time * 1.1 + number) * 0.006,
    turn: turn + Math.sin(time * 0.35 + number) * 0.1,
    size,
    legs: 0,
    jaw: yawn * 0.62 * (1 - gone),
    tilt: yawn * 0.13,
  };
}
const drawPoolRing = (x, z, top, share, size) => drawRing(x, z, share, size, false, top + 0.012);

// Out on the bank, with its nose in the new grass.
function onTheBank(home, number, time, size) {
  const walk = grazing(home, number, time, size, { deep: 0.5, reach: 0.16, every: 22, walk: 9, stride: 0.3 });
  return { ...walk, y: stand(walk.x, walk.z), jaw: 0.06 * Math.max(0, Math.sin(time * 5)) };
}

function hippo(home, bank, number, time, top, size, down) {
  const float = (habit) => () => floating(home, number, time, top, size, down, HABITS[habit]);
  const { x, y, z, turn, ...pose } = bySeason(
    "hippo" + number,
    home[0],
    [float(0), bank && !down ? () => onTheBank(bank, number, time, size) : float(1), float(2)],
    0.3,
  );
  if (down < 1) {
    putWild("hippo", x, y, z, turn, size, pose);
  }
}

const hipposHere = () => state.hippos !== "gone";

function animatePool(time) {
  if (!landShows(HIPPO_POOL.x)) {
    return;
  }
  const down = glide("hippos", hipposHere() ? 0 : 1, 0.25);
  if (down < 1) {
    const top = Math.max(POOL_TOP, waterSurface());
    HIPPO_HERD.forEach(({ home, size, bank }, i) => hippo(home, bank, 40 + i, time, top, size, down));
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
      hippo(
        [at, z, i % 2 ? 0.3 : 2.9],
        null,
        60 + group * 7 + i,
        time,
        waterSurface(),
        i === 3 ? 0.36 : 0.7,
        down,
      );
    }
  });
}

// ---- Crocodiles ----

// It lies in the sun with its mouth open, and slides into the water when the royal barge comes. In the flood it drifts along
// the edge with only its eyes out. In the harvest, the dry time, some guard a nest, and the hatchlings come out beside them.
function crocodile(spot, number, time) {
  const slid = glide("crocodile" + number, bargeIsNear(spot.x, 5.5) ? 1 : 0, 0.22);
  const size = 0.78 + spot.chance * 0.3;
  const turn = (spot.chance < 0.5 ? 0.25 : Math.PI - 0.25) + spot.side * 0.3;
  const afloat = waterTop() - 0.084 * size;
  const bask = () => {
    const x = spot.x + Math.cos(turn) * slid * 0.5;
    const onLand = Math.max(groundHeight(spot.x, bankZ(spot, 0.4)), 0.07);
    const gape = clamp(Math.sin(time * 0.13 + number) * 3, 0, 1) * (1 - clamp(slid * 5, 0, 1));
    return {
      x,
      z: bankZ(spot, lerp(0.17, -0.62, slid), x),
      y: lerp(onLand, afloat, clamp(slid * 2.2 - 0.3, 0, 1)),
      turn,
      legs: 0,
      jaw: gape * 0.5,
    };
  };
  const drift = () => {
    const swim = stroll({ x: spot.x, z: 0 }, number, time, { reach: [0.9, 0.05], every: 26, walk: 20 });
    return {
      x: swim.x,
      z: bankZ(spot, -0.95, swim.x) + swim.z,
      y: afloat,
      turn: swim.turn,
      legs: 0,
      swish: Math.sin(time * 1.6 + number) * 0.5 * swim.moving,
    };
  };
  const { turn: looks, y, ...pose } = bySeason("crocodile" + number, spot.x, [drift, bask, bask]);
  const [x, z] = roundBoats(pose.x, pose.z, size * 0.4);
  putWild("crocodile", x, y, z, looks, size, pose);
  if (slid > 0.35 && slid < 1) {
    drawRing(x, z, (slid - 0.35) * 1.5, 0.5, false);
  }
  const hatched = spot.chance > 0.45 && workAt(spot.x).season === 2 && slid < 0.1 ? 1 : 0;
  const young = glide("hatchlings" + number, hatched, 0.4);
  const nestX = spot.x + 0.1;
  const nestZ = bankZ(spot, 0.5, nestX);
  putWild("mudNest", nestX, groundHeight(nestX, nestZ), nestZ, 0, young * 1.3);
  for (let i = 0; i < 6; i++) {
    const home = { x: spot.x + (i - 2.5) * 0.12, z: nestZ - spot.side * 0.19 };
    const walk = stroll(home, number + i, time, { reach: [0.05, 0.04], every: 7 + i, walk: 2, stride: 0.05 });
    const top = groundHeight(walk.x, walk.z) + 0.01;
    putWild("crocodile", walk.x, top, walk.z, walk.turn, young * 0.17, { legs: walk.legs, lift: walk.lift });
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

export function animateWaterBeasts(time) {
  animatePool(time);
  animateRiverHippos(time);
  animateCrocodiles(time);
}
