// What people make beyond the road, and what becomes of it through the year.
// - Bricks: moulded from the mud of the flood, built into a storeroom while the seed grows, filled in the harvest.
// - Stone: hauled down to the water on a sledge in the flood, when there is nothing to do in the fields.
// - Boats: a hull goes up plank by plank from one flood to the next.
// - Pots: made, fired, stood out to dry and fetched away each month, beside a small market.
import { groundHeight } from "../art/ground.js";
import { farmsLived } from "../art/living-land.js";
import { putThing } from "../art/river-life-models.js";
import { townStandsOn } from "../art/settlement-marks.js";
import { clamp } from "../lib/maths.js";
import { riverZ } from "../map/geography.js";
import { DITCH_SPOTS, unevenness } from "../map/land-spots.js";
import { fieldEdge } from "../map/river-shape.js";
import { canalRuns } from "../art/canals.js";
import { YARD_HALF_DEPTH, YARDS } from "../map/river-life-spots.js";
import { landMemory } from "../rules/land.js";
import { settlements } from "../rules/settlements.js";
import { workAt, workDone } from "./river-clock.js";
import { passes } from "./river-traffic.js";
import { drawAtWork, drawCarrier, drawWalking, peopleShow, waterTop } from "./river-people.js";

const BRICKS_A_MONTH = 20;

// A place in the yard: along the river, and away from it. The road is at -1.6.
const at = (yard, along, away) => [yard.x + along, yard.z + yard.side * away];
const facing = (yard, along, away) => Math.atan2(along, yard.side * away);

let stands = new Map();
let standsKey = "";

// Farms, towns and ditches may take the land. Asking is slow, so it is asked once, when the land has changed.
export function landIsFree(spot, halfWidth = 0.9, halfDepth = 1.4) {
  const land = landMemory();
  const farms = Object.values(land.farms).map(({ age }) => age.length);
  const towns = Object.values(settlements()).map(({ size }) => Math.round(size));
  const key = [land.ditches, ...farms, ...towns].join();
  if (key !== standsKey) {
    stands = new Map();
    standsKey = key;
  }
  if (!stands.has(spot)) {
    const { x, z, side } = spot;
    const across = [-halfWidth, 0, halfWidth];
    const town = across.some((dx) => [-halfDepth, 0, halfDepth].some((dz) => townStandsOn(x + dx, z + dz)));
    const ditch = DITCH_SPOTS.slice(0, Math.floor(land.ditches)).some(
      (dug) => dug.side === side && Math.abs(dug.x - x) < halfWidth + 0.8,
    );
    const farm = farmsLived.some(
      (lived) => Math.abs(lived.x - x) < halfWidth + 0.8 && Math.abs(lived.z - z) < halfDepth + 0.8,
    );
    stands.set(spot, !town && !ditch && !farm);
  }
  return stands.get(spot);
}

function put(name, yard, along, away, { turn = 0, size = 1, lift = 0.02, tilt = 0 } = {}) {
  const [x, z] = at(yard, along, away);
  putThing(name, x, groundHeight(x, z) + lift, z, turn, size, tilt);
}

function work(yard, along, away, [lookAlong, lookAway], job, number, beat) {
  const [x, z] = at(yard, along, away);
  drawAtWork(x, z, facing(yard, lookAlong, lookAway), job, number, beat);
}

function makeBricks(yard, number, time, now) {
  const made = Math.min(BRICKS_A_MONTH, now.age / 3.5 + 1);
  put("mudPit", yard, 0.55, -0.75);
  for (let i = 0; i < Math.floor(made); i++) {
    const along = -0.85 + (i % 5) * 0.2;
    put(i > made - 5 ? "wetBrick" : "brick", yard, along, -0.95 + Math.floor(i / 5) * 0.2, { turn: 0.04 });
  }
  for (let i = 0; i < (now.month - 1) * 2; i++) {
    put("brickStack", yard, -0.7 + (i % 3) * 0.56, 0.75 + Math.floor(i / 3) * 0.42);
  }
  const beat = time * 3 + number;
  work(yard, 0.55, -0.3, [0, -1], "hoe", number, beat);
  work(yard, 0.25, -0.75 + ((made / 5) % 1) * 0.3, [-1, 0], "mould", number + 1, beat + 1);
  drawCarrier(at(yard, 0.8, -0.2), at(yard, 0.05, 0.35), number + 2, time, "basket");
  drawCarrier(at(yard, 0.9, -1.55), at(yard, 0.85, -0.85), number + 3, time, "waterYoke");
}

function buildStoreroom(yard, number, time, now) {
  const done = workDone(now, 80);
  const height = Math.max(0.06, Math.min(1, done * 1.15));
  const beat = time * 3 + number;
  put("storeroom", yard, 0, 0.85, { size: [1.15, height, 1.15] });
  if (done > 0.87) {
    put("storeroomRoof", yard, 0, 0.85, { size: 1.15, lift: 0.52 * 1.15 });
  } else if (done > 0.3) {
    put("scaffold", yard, 0, 0.85, { turn: yard.side > 0 ? Math.PI : 0 });
  }
  const left = Math.ceil((1 - done) * 6);
  for (let i = 0; i < left; i++) {
    put("brickStack", yard, -0.7 + (i % 3) * 0.5, -0.95 + Math.floor(i / 3) * 0.36);
  }
  put("mudPit", yard, 0.75, -0.5, { size: 0.75 });
  work(yard, -0.35, 0.12, [0.1, 1], "mould", number, beat);
  work(yard, 0.62, 0.3, [-0.6, 1], "maul", number + 1, beat + 2);
  work(yard, 0.75, -0.1, [0, -1], "hoe", number + 2, beat + 4);
  drawCarrier(at(yard, -0.2, -0.7), at(yard, 0.1, 0.1), number + 3, time, "carriedStone", { rest: 2.2 });
}

function thresh(yard, number, time, now) {
  const done = workDone(now, 80);
  const beat = time * 3 + number;
  put("storeroom", yard, 0.1, 1.15, { size: [1, 1, 0.9] });
  put("storeroomRoof", yard, 0.1, 1.15, { size: [1, 1, 0.9], lift: 0.52 });
  put("threshingFloor", yard, -0.2, -0.35, { lift: 0 });
  const [middleX, middleZ] = at(yard, -0.2, -0.35);
  const top = groundHeight(middleX, middleZ) + 0.07;
  // The cows tread the ears, round and round.
  for (let i = 0; i < 3; i++) {
    const round = time * 0.55 - i * 0.72;
    putThing(
      "cow",
      middleX + Math.cos(round) * 0.5,
      top + Math.abs(Math.sin(time * 5 + i)) * 0.012,
      middleZ + Math.sin(round) * 0.5,
      -round - Math.PI / 2,
      0.92,
    );
  }
  const behind = time * 0.55 - 3 * 0.72;
  drawWalking(
    middleX + Math.cos(behind) * 0.5,
    middleZ + Math.sin(behind) * 0.5,
    Math.atan2(-Math.sin(behind), Math.cos(behind)),
    time * 0.275,
    number,
    { load: "stick", y: top },
  );
  put("grainHeap", yard, 0.78, -0.45, { size: 0.45 + done * 0.65 });
  work(yard, 0.75, -1.05, [0, 1], "winnow", number + 1, beat);
  const [heapX, heapZ] = at(yard, 0.78, -0.62);
  for (let i = 0; i < 9; i++) {
    const fall = (time * 0.45 + i / 9) % 1;
    putThing(
      "chaff",
      heapX + 0.1 + fall * (0.25 + unevenness(i, 1) * 0.35),
      top + 0.85 - fall * fall * 0.7 + unevenness(i, 2) * 0.1,
      heapZ + (unevenness(i, 3) - 0.5) * 0.4,
      i + time * 3,
    );
  }
  work(yard, 0.98, 0.12, [-0.4, -1], "write", number + 2, beat);
  for (let i = 0; i < Math.ceil(done * 8); i++) {
    put("sack", yard, -0.75 + (i % 4) * 0.15, 0.62 + Math.floor(i / 4) * 0.16);
  }
  drawCarrier(at(yard, 0.55, -0.15), at(yard, -0.45, 0.55), number + 3, time, "basket", { speed: 0.42 });
}

// From the yard to the water: how far the sledge has come, with its rope, its team and the man who wets the ground.
function haulStone(yard, number, time, now) {
  const far = YARD_HALF_DEPTH - 0.5;
  const waterAway = fieldEdge(yard.x) + 0.35 - Math.abs(yard.z - riverZ(yard.x));
  const share = clamp(now.age / 95, 0, 1);
  // One block a month, and the raft takes it away as the next is brought.
  const away = far + (waterAway + 0.55 - far) * share;
  const pulling = share < 1;
  const beat = time * 3 + number;
  const heave = pulling ? Math.max(0, Math.sin(time * 2.2)) : 0;
  const turn = yard.side > 0 ? Math.PI / 2 : -Math.PI / 2;
  const track = far - away;
  if (track > 0.05) {
    const [x, z] = at(yard, 0, away + track / 2);
    putThing("wetTrack", x, groundHeight(x, z) + 0.005, z, Math.PI / 2, [track, 1, 1]);
  }
  put("sledge", yard, 0, away, { turn, size: 1.15 });
  for (let i = 0; i < Math.max(0, 5 - now.month); i++) {
    put("carvedBlock", yard, -0.72 + (i % 2) * 0.05, 0.3 + i * 0.36);
  }
  const water = waterTop();
  const [raftX, raftZ] = at(yard, 0.1, waterAway - 0.55);
  passes("raft " + yard.x, raftX, raftZ - riverZ(raftX), 0.8, 0.34, 0);
  putThing("raft", raftX, water + 0.05 + Math.sin(time * 1.1) * 0.01, raftZ, Math.PI / 2);
  for (let i = 0; i < Math.min(3, now.month - 1); i++) {
    putThing("stoneOnRaft", raftX - 0.45 + i * 0.42, water + 0.12, raftZ, 0, [0.9, 1, 0.9]);
  }
  if (pulling) {
    const reach = Math.min(1.5, away - waterAway - 0.1);
    for (const side of [-0.13, 0.13]) {
      put("rope", yard, side, away - 0.3 - reach / 2, {
        turn: Math.PI / 2,
        size: [reach, 1, 1],
        lift: 0.4,
        tilt: 0,
      });
    }
    for (let i = 0; i < 8; i++) {
      const ahead = away - 0.72 - Math.floor(i / 2) * 0.3;
      if (ahead < waterAway - 0.1) {
        continue;
      }
      const [x, z] = at(yard, (i % 2 ? 0.17 : -0.17) + (i % 4 > 1 ? 0.03 : 0), ahead);
      const walked = share * 6 + Math.sin(time * 2.2 + i * 0.2) * 0.04 + i * 0.03;
      drawWalking(x, z, facing(yard, 0, -1), walked, number + i, {
        load: "haul",
        amount: 0.55 + heave * 0.3,
      });
    }
    work(yard, 0.36, away - 0.1, [-0.4, 1], "talk", number + 8, beat);
    drawCarrier(at(yard, 0.5, waterAway + 0.2), at(yard, 0.42, away - 0.5), number + 9, time, "waterYoke");
  } else {
    for (let i = 0; i < 5; i++) {
      work(
        yard,
        -0.6 + i * 0.3,
        waterAway + 1.3 + (i % 2) * 0.25,
        [Math.sin(i * 2), i % 2 ? 1 : -1],
        i % 3 ? "sit" : "talk",
        number + i,
        beat + i * 2,
      );
    }
    drawCarrier(at(yard, 0.6, waterAway + 0.3), at(yard, 0.1, waterAway + 1), number + 9, time, "waterYoke");
  }
}

// The rest of the year the masons dress the next year's blocks.
function dressStone(yard, number, time, now) {
  const beat = time * 3 + number;
  const done = 1 + Math.floor(workDone(now, 60) * 2) + (now.season === 2 ? 2 : 0);
  for (let i = 0; i < done; i++) {
    put("carvedBlock", yard, -0.72 + (i % 2) * 0.05, 0.3 + i * 0.36);
  }
  for (let i = 0; i < 2; i++) {
    work(yard, 0.05 + i * 0.05, -0.7 + i * 1.15, [1, 0], "chisel", number + i * 2, beat + i * 3);
    work(yard, 0.85, -0.7 + i * 1.15, [-1, 0], "maul", number + i * 2 + 1, beat + i * 3 + 2);
  }
  put("sledge", yard, -0.6, -0.8, { turn: 1.2, size: 0.9 });
  drawCarrier(at(yard, 0.4, 1.2), at(yard, -0.4, 0.1), number + 5, time, "basket");
}

const HULLS = ["keel", "ribs", "ribs", "hull"];

function buildBoat(yard, number, time, now) {
  const year = (now.season * 4 + now.month - 1) / 3;
  const stage = Math.min(3, Math.floor(year));
  const beat = time * 3 + number;
  const turn = Math.PI / 2;
  put(HULLS[stage], yard, 0, 0, { turn, size: 1.25 });
  if (stage === 1) {
    put("scaffold", yard, 0.1, 0.15, { size: 0.8 });
  }
  for (let i = 0; i < 3 - Math.floor(year % 3); i++) {
    put("planks", yard, -0.55, 0.95 + i * 0.05, { lift: 0.02 + i * 0.06, turn: 0.1 * i });
  }
  work(yard, -0.4, -0.42, [0, 1], "maul", number, beat);
  work(yard, 0.35, 0.45, [0, -1], "hoe", number + 1, beat + 2);
  work(yard, 0.45, -0.45, [-0.2, 1], stage === 3 ? "pick" : "maul", number + 2, beat + 4);
  drawCarrier(at(yard, -0.45, 0.8), at(yard, 0.75, 0.5), number + 3, time, "plank", {
    speed: 0.4,
    rest: 2.5,
  });
}

function potsAndMarket(yard, number, time, now) {
  const beat = time * 3 + number;
  put("kiln", yard, 0.7, 0.95, { turn: yard.side > 0 ? Math.PI : 0 });
  const [kilnX, kilnZ] = at(yard, 0.7, 0.95);
  for (let i = 0; i < 4; i++) {
    const rise = (time * 0.14 + i / 4 + yard.chance) % 1;
    const swell = (0.35 + rise * 1.3) * (rise > 0.7 ? (1 - rise) / 0.3 : 1);
    putThing(
      "smoke",
      kilnX + rise * 0.45,
      groundHeight(kilnX, kilnZ) + 0.5 + rise * 1.2,
      kilnZ,
      i,
      Math.max(0.01, swell),
    );
  }
  const made = Math.min(18, 2 + now.age / 4.5);
  for (let i = 0; i < Math.floor(made); i++) {
    put("pot", yard, -0.8 + (i % 6) * 0.17, 0.72 + Math.floor(i / 6) * 0.2, {
      size: 0.9 + unevenness(i, 4) * 0.25,
    });
  }
  work(yard, 0.32, 0.42, [-0.3, -1], "mould", number, beat);
  drawCarrier(at(yard, 0.35, 0.62), at(yard, -0.4, 0.5), number + 1, time, "basket", { speed: 0.36 });
  // Two people sell from mats at the roadside, and others come and go.
  put("marketMat", yard, -0.5, -0.75, { turn: 0.1 });
  put("marketMat", yard, 0.45, -0.7, { turn: -0.15 });
  work(yard, -0.5, -0.42, [0, -1], "sit", number + 2, beat);
  work(yard, 0.45, -0.38, [0, -1], "sit", number + 3, beat + 2);
  drawCarrier(at(yard, -1, -1.5), at(yard, -0.55, -1.1), number + 4, time, undefined, {
    speed: 0.4,
    rest: 6,
  });
  drawCarrier(at(yard, 1.1, -1.5), at(yard, 0.35, -1.08), number + 5, time, undefined, {
    speed: 0.4,
    rest: 7,
  });
  const round = time * 1.3 + number;
  const [childX, childZ] = at(yard, Math.cos(round) * 0.35, -0.1 + Math.sin(round) * 0.2);
  drawWalking(
    childX,
    childZ,
    Math.atan2(-Math.sin(round), yard.side * Math.cos(round) * 0.6),
    round * 0.35,
    number + 6,
    {
      child: true,
    },
  );
}

const SEASON_WORK = {
  bricks: [makeBricks, buildStoreroom, thresh],
  stone: [haulStone, dressStone, dressStone],
  masons: [dressStone, dressStone, dressStone],
  boats: [buildBoat, buildBoat, buildBoat],
  pots: [potsAndMarket, potsAndMarket, potsAndMarket],
};

export function animateYards(time, busy, builtNear) {
  YARDS.forEach((yard, index) => {
    if (
      !peopleShow(yard.x, 4) ||
      yard.chance > busy ||
      builtNear(yard) ||
      !landIsFree(yard) ||
      canalRuns(yard.x, yard.z, 1.8)
    ) {
      return;
    }
    const now = workAt(yard.x);
    SEASON_WORK[yard.trade][now.season](yard, 1500 + index * 12, time + yard.chance * 50, now);
  });
}
