// Travellers on the road beside the fields, and those who live in the desert: herders, Medjay on patrol and gazelles.
import { groundHeight } from "../art/ground.js";
import { farmsLived } from "../art/living-land.js";
import { putThing } from "../art/river-life-models.js";
import { clamp, TAU } from "../lib/maths.js";
import { riverZ, workSpot } from "../map/geography.js";
import { unevenness } from "../map/land-spots.js";
import { fieldEdge } from "../map/river-shape.js";
import { CAMPS, PASTURES } from "../map/river-life-spots.js";
import { landIsFree } from "./river-yards.js";
import { desertShare } from "../rules/desert.js";
import {
  drawAtWork,
  drawCarrier,
  drawWalking,
  goBetween,
  peopleShow,
  standingHeight,
} from "./river-people.js";

const ROAD_START = -17;
const ROAD_END = 88;
const FEWEST_TRAVELLERS = 18;
const MOST_TRAVELLERS = 44;
// The palace stands across the road on the west bank.
const throughPalace = (x, side) => side < 0 && x > -13.5 && x < -0.5;

// The road runs between the river and the canal, so that nobody walks along in the water.
function awayFromCanal(x, side, away) {
  const canal = workSpot("canals");
  const canalAway = canal.z - riverZ(canal.x);
  const near = clamp(4.4 - Math.abs(x - canal.x), 0, 1);
  return side === Math.sign(canalAway)
    ? Math.min(away, away + near * (Math.abs(canalAway) - 0.95 - away))
    : away;
}

function roadSpot(x, side, across = 0) {
  return [x, riverZ(x) + side * (awayFromCanal(x, side, fieldEdge(x) + 1.02) + across)];
}

const COMPANIES = [
  // A donkey and its driver.
  (put) => {
    put(0, "donkey");
    put(-0.45, "person", { load: "stick" });
  },
  (put) => put(0, "person", { load: "basket" }),
  // A family on its way to see somebody.
  (put) => {
    put(0, "person", {});
    put(-0.34, "person", { load: "basket" }, 0.08);
    put(-0.2, "person", { child: true }, -0.14);
  },
  // A herder moving goats to the next grass.
  (put) => {
    put(-0.5, "person", { load: "stick" });
    [0, 0.2, 0.36, 0.55].forEach((ahead, i) => put(ahead, "goat", {}, i % 2 ? 0.1 : -0.08));
  },
  (put) => {
    put(0, "person", {});
    put(-0.1, "person", { load: "waterYoke" }, 0.2);
  },
  (put) => put(0, "person", { load: "breadBasket" }),
  // Two cows led to water.
  (put) => {
    put(0.4, "person", { load: "stick" });
    put(0, "cow");
    put(-0.42, "cow", {}, 0.07);
  },
];

export function animateRoad(time, busy) {
  const travellers = clamp(
    Math.round((FEWEST_TRAVELLERS + farmsLived.length / 5) * busy),
    0,
    MOST_TRAVELLERS,
  );
  const length = ROAD_END - ROAD_START;
  for (let i = 0; i < travellers; i++) {
    const side = i % 2 ? 1 : -1;
    const ahead = unevenness(i, 11) < 0.5 ? 1 : -1;
    const speed = 0.34 + unevenness(i, 12) * 0.2;
    const walked = time * speed + unevenness(i, 13) * length;
    const share = ((walked % length) + length) % length;
    const middle = ahead > 0 ? ROAD_START + share : ROAD_END - share;
    if (!peopleShow(middle) || throughPalace(middle, side)) {
      continue;
    }
    let member = 0;
    COMPANIES[i % COMPANIES.length]((along, kind, options = {}, across = 0) => {
      const [x, z] = roadSpot(middle + along * ahead, side, across + ahead * 0.06);
      const slope = riverZ(x + 0.5) - riverZ(x - 0.5) + side * (fieldEdge(x + 0.5) - fieldEdge(x - 0.5));
      if (kind === "person") {
        const turn = Math.atan2(ahead, slope * ahead);
        drawWalking(x, z, turn, walked + along, 2000 + i * 6 + member, options);
      } else {
        const step = Math.abs(Math.sin(walked * 11 + along * 5)) * 0.013;
        putThing(kind, x, standingHeight(x, z) + step, z, -Math.atan2(slope * ahead, ahead));
      }
      member++;
    });
  }
}

export const ground = (name, x, z, turn = 0, size = 1, lift = 0) =>
  putThing(name, x, groundHeight(x, z) + lift, z, turn, size);

// Animals that take a few steps, stop, and take a few more.
export function wander(kind, spot, i, time, reach, size = 1) {
  const slow = time * 0.05 + i * 2.1;
  const x = spot.x + Math.sin(slow * 1.3 + i) * reach + (unevenness(i, spot.x) - 0.5) * reach;
  const z = spot.z + Math.cos(slow + i * 3) * reach * 0.6 + (unevenness(spot.x, i) - 0.5) * reach * 0.7;
  const grazing = Math.sin(time * 0.9 + i * 2) * 0.12;
  ground(kind, x, z, -Math.cos(slow * 1.3 + i) * 2 + grazing, size, 0.01);
}

function herders(spot, number, time) {
  const { x, z } = spot;
  const turn = spot.side > 0 ? Math.PI : 0;
  ground("camp", x, z, turn + (spot.chance - 0.5) * 0.6, 1.1, 0.01);
  ground("campFire", x + 0.75, z + 0.45, time, [1, 0.8 + Math.sin(time * 9) * 0.2, 1]);
  for (let i = 0; i < 3; i++) {
    const rise = (time * 0.16 + i / 3) % 1;
    const swell = (0.25 + rise * 0.9) * (rise > 0.7 ? (1 - rise) / 0.3 : 1);
    ground("smoke", x + 0.75 + rise * 0.4, z + 0.45, i, Math.max(0.01, swell), 0.2 + rise);
  }
  drawAtWork(x + 0.45, z + 0.62, 1.8, "sit", number, time * 2);
  drawAtWork(x + 1.1, z + 0.62, -1.9, "grind", number + 1, time * 3);
  for (let i = 0; i < 6; i++) {
    wander("goat", { ...spot, x: x - 1.2, z: z + 0.5 }, i, time, 0.85);
  }
  const herd = goBetween([x - 1.9, z + 1], [x - 0.5, z + 1.15], time, 0.3, 5);
  if (herd.resting) {
    drawAtWork(herd.x, herd.z, 0.3, "watch", number + 2, time * 3);
  } else {
    drawWalking(herd.x, herd.z, herd.turn, herd.walked, number + 2, { load: "stick" });
  }
}

// They graze, lift their heads, and are gone over the next dune and back.
function gazelles(spot, number, time) {
  const round = (time + spot.chance * 50) % 52;
  const running = clamp(round / 7, 0, 1) * (round < 7 ? 1 : 0);
  const ahead = Math.floor((time + spot.chance * 50) / 52) % 2 ? -1 : 1;
  const run = round < 7 ? running * running * (3 - 2 * running) : 1;
  const middle = spot.x + ahead * (run - 0.5) * 5;
  for (let i = 0; i < 6; i++) {
    if (round < 7) {
      const x = middle + (unevenness(i, 3) - 0.5) * 1.9;
      const z = spot.z + (unevenness(3, i) - 0.5) * 1.3;
      const bound = Math.max(0, Math.sin(time * 9 + i * 1.7)) * 0.2 * Math.sin(running * Math.PI);
      ground("gazelle", x, z, ahead > 0 ? 0 : Math.PI, 1.05, bound);
    } else {
      const x = middle + (unevenness(i, 3) - 0.5) * 1.9;
      const z = spot.z + (unevenness(3, i) - 0.5) * 1.3;
      ground(
        "gazelle",
        x,
        z,
        (ahead > 0 ? 0 : Math.PI) + Math.sin(time * 0.25 + i * 2) * 0.9 * clamp((round - 7) / 3, 0, 1),
        1.05,
      );
    }
  }
}

// Three Medjay and their dog walk the same track, and stop at each end to look out over the sand.
function patrol(spot, number, time) {
  const slant = (spot.chance - 0.5) * 1.6;
  const from = [spot.x - 3, spot.z - slant];
  const to = [spot.x + 3, spot.z + slant];
  ground("waterStore", to[0] + 0.55, to[1] - 0.3, spot.chance * 6);
  const way = goBetween(from, to, time, 0.5, 9, spot.chance);
  const heading = [Math.sin(way.turn), Math.cos(way.turn)];
  for (let i = 0; i < 3; i++) {
    const x = way.x - heading[0] * i * 0.42;
    const z = way.z - heading[1] * i * 0.42 + (i % 2) * 0.1;
    if (way.resting) {
      const job = i === 0 ? "shadeEyes" : i === 1 ? "talk" : "sit";
      drawAtWork(x, z, way.turn + (i - 1) * 0.8, job, number + i, time * 3 + i);
    } else {
      drawWalking(x, z, way.turn, way.walked, number + i, { load: "spear" });
    }
  }
  const dogX = way.x + heading[0] * 0.5 + Math.sin(time * 0.7) * 0.2;
  const dogZ = way.z + heading[1] * 0.5 + 0.25 + Math.cos(time * 0.9) * 0.12;
  const trot = way.resting ? 0 : Math.abs(Math.sin(time * 9)) * 0.025;
  ground("dog", dogX, dogZ, way.turn - Math.PI / 2 + Math.sin(time * 0.7) * 0.3, 1.1, trot);
}

function well(spot, number, time) {
  const { x, z } = spot;
  ground("well", x, z, 0, 1.15);
  drawAtWork(x - 0.42, z, Math.PI / 2, "shaduf", number, time * 3);
  drawCarrier([x + 0.45, z + 0.2], [x + 2.4, z - spot.side * 1.1], number + 1, time, "waterYoke");
  for (let i = 0; i < 2; i++) {
    ground(
      "donkey",
      x + 0.2 + i * 0.32,
      z + 0.75 + i * 0.12,
      -1.9 + i * 0.4 + Math.sin(time * 0.3 + i) * 0.1,
    );
  }
  drawAtWork(x - 0.3, z + 0.7, 0.9, "sit", number + 2, time * 2);
}

const DESERT_LIFE = [herders, gazelles, patrol, well, gazelles];

// Gazelles are always there. How many people live out here depends on how far the desert has come to life.
export function animateDesert(time, keptClear) {
  CAMPS.forEach((spot, index) => {
    const wild = DESERT_LIFE[index % DESERT_LIFE.length] === gazelles;
    if (peopleShow(spot.x, 3) && (wild || (spot.chance < 0.3 + desertShare() * 0.8 && !keptClear(spot)))) {
      DESERT_LIFE[index % DESERT_LIFE.length](spot, 2600 + index * 6, time + spot.chance * TAU);
    }
  });
}

function cowsAtGrass(spot, number, time) {
  for (let i = 0; i < 5; i++) {
    wander("cow", spot, i, time, 0.9);
  }
  drawAtWork(spot.x - 1.1, spot.z + 0.5, 1.2, spot.chance < 0.5 ? "watch" : "sit", number, time * 3);
  drawCarrier([spot.x - 0.8, spot.z + 0.85], [spot.x + 1, spot.z + 0.8], number + 1, time, "stick", {
    rest: 6,
  });
}

function goatsAndChildren(spot, number, time) {
  for (let i = 0; i < 7; i++) {
    wander("goat", spot, i, time, 0.95);
  }
  drawCarrier([spot.x - 1, spot.z + 0.6], [spot.x + 0.9, spot.z + 0.75], number, time, undefined, {
    child: true,
    speed: 0.8,
    rest: 3,
  });
  drawAtWork(spot.x + 0.95, spot.z - 0.3, -1.2, "sit", number + 1, time * 3);
}

// Dry brush and dung for the ovens, piled on a donkey.
function firewood(spot, number, time) {
  ground("donkey", spot.x + 0.2, spot.z, 0.4 + Math.sin(time * 0.3) * 0.1);
  drawAtWork(spot.x + 0.95, spot.z + 0.35, 1, "sickle", number, time * 2);
  drawAtWork(spot.x - 0.85, spot.z - 0.35, -1.2, "sickle", number + 1, time * 2 + 2);
  drawCarrier([spot.x - 0.8, spot.z + 0.35], [spot.x - 0.1, spot.z + 0.2], number + 2, time, "sheaf", {
    speed: 0.4,
  });
}

// People who have come a long way sit down together and hear the news.
function restingTravellers(spot, number, time) {
  for (let i = 0; i < 2; i++) {
    ground(
      "donkey",
      spot.x + 0.75 + i * 0.12,
      spot.z - 0.2 + i * 0.36,
      2.6 + Math.sin(time * 0.3 + i) * 0.12,
    );
  }
  for (let i = 0; i < 4; i++) {
    const angle = 0.6 + i * 1.45;
    drawAtWork(
      spot.x - 0.45 + Math.cos(angle) * 0.42,
      spot.z + Math.sin(angle) * 0.42,
      Math.atan2(-Math.cos(angle), -Math.sin(angle)),
      i === 1 ? "talk" : "sit",
      number + i,
      time * 3 + i * 2,
    );
  }
  ground("campFire", spot.x - 0.45, spot.z, time, [1, 0.8 + Math.sin(time * 9) * 0.2, 1]);
}

const OPEN_GROUND = [cowsAtGrass, firewood, goatsAndChildren, restingTravellers];

export function animatePastures(time, busy, builtNear) {
  PASTURES.forEach((spot, index) => {
    if (spot.chance > busy + 0.1 || !peopleShow(spot.x, 3) || builtNear(spot) || !landIsFree(spot, 1, 0.8)) {
      return;
    }
    OPEN_GROUND[index % OPEN_GROUND.length](spot, 4000 + index * 5, time + spot.chance * 40);
  });
}
