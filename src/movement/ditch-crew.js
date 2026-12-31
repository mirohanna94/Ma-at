// The people of a side ditch (src/art/side-ditches.js). They dig it, and carry the earth up onto its banks. Then two of them open
// its mouth while the others and the children wait for the water, and afterwards the same people have their fields there.
import { groundHeight } from "../art/ground.js";
import { putInPlace } from "../art/river-life-models.js";
import { shownDitches } from "../art/side-ditches.js";
import { housesAlong } from "../art/canals.js";
import { PALMS } from "../art/green-land.js";
import { drawSmall } from "../art/small-scenes.js";
import { ditchesOf } from "../canals/side-ditches.js";
import { clamp } from "../lib/maths.js";
import { besideDitch, DITCH_CANAL, DITCH_LINES } from "../map/ditch-lines.js";
import { unevenness } from "../map/land-spots.js";
import { roadOf } from "../roads/roads.js";
import { circleAround, drawBird, flies } from "./bird-flight.js";
import { turnBetween } from "./noticing.js";
import { drawAtWork, drawWalking, peopleShow } from "./river-people.js";

const NUMBERS = 52000;
const PACE = 0.5;
const LANE = 0.6; // from the middle of a ditch, where people walk along its bank
const CHILDREN_RUN = 0.82;
const HANDS = 6;
const BIRDS = 5;
const crews = {}; // by ditch
let houses;

const longOf = (index) => (DITCH_LINES[index].length - 1) * 0.1;
const wayOf = (i) => (i % 2 ? 1 : -1); // everybody keeps to one bank

function newCrew(index, now) {
  const digs = now.dug < 1;
  const long = longOf(index);
  const person = (i, along, off, child) => ({
    number: NUMBERS + index * 40 + i,
    ...{ i, along, off, child },
    walked: 0,
    turn: 0,
    since: 0,
    round: Math.floor(unevenness(i, index + 3) * 9),
  });
  const people = [];
  for (let i = 0; i < HANDS; i++) {
    const others = people.map((one) => one.field);
    const field = digs ? undefined : fieldOf(index, i, 0, long, { others });
    const [along, off] = field ?? [now.dug * long - 0.3 - i * 0.15, wayOf(i) * LANE];
    people.push({ ...person(i, along, off), field });
  }
  const children = [0, 1].map((i) => person(HANDS + i, 0.75 + i * 0.35, wayOf(i) * CHILDREN_RUN, true));
  return { people, children, watered: now.water > 0 ? 99 : 0 };
}

// Where somebody works next in the fields, clear of the houses and the trees.
function fieldOf(index, i, round, long, { near = false, others = [] } = {}) {
  houses ??= housesAlong(DITCH_CANAL);
  for (let more = 0; more < 80; more++) {
    const along = (0.14 + 0.8 * unevenness(i * 3.1 + index, round * 1.7 + more)) * long;
    const off = wayOf(i) * (0.98 + 0.34 * unevenness(round + more * 2.3, i + index * 5));
    const { x, z } = besideDitch(index, along / long, off);
    const clear =
      others.every((other) => {
        const there = other && besideDitch(index, other[0] / long, other[1]);
        return !there || Math.hypot(there.x - x, there.z - z) > 0.35;
      }) &&
      PALMS.every(([share, away]) => away * off < 0 || Math.abs(share * long - along) > 0.3) &&
      houses.every(([houseX, houseZ]) => Math.hypot(houseX - x, houseZ - z) > 0.62);
    if (clear) {
      return [along, near ? wayOf(i) * LANE : off];
    }
  }
  return [(0.3 + i * 0.09) * long, wayOf(i) * LANE];
}

// Along the bank, and away from it or down into the trench only at either end of the way. Says whether they're there.
function moves(one, index, [along, off], seconds, pace = PACE) {
  const long = longOf(index);
  // On the outside of a bend there is further to go for the same piece of ditch.
  const [here, next] = [0, 0.1].map((more) => besideDitch(index, (one.along + more) / long, one.off));
  const stretch = Math.hypot(next.x - here.x, next.z - here.z) / 0.1;
  let left = (pace * seconds) / Math.max(1, stretch);
  const from = besideDitch(index, one.along / long, one.off);
  const lane = Math.sign(one.off || off) * (one.child ? CHILDREN_RUN : LANE);
  const go = (key, goal) => {
    const step = clamp(goal - one[key], -left, left);
    one[key] += step;
    left -= Math.abs(step);
  };
  if (Math.abs(along - one.along) > 0.12) {
    go("off", lane);
    go("along", along);
  } else {
    go("along", along);
    go("off", off);
  }
  const to = besideDitch(index, one.along / long, one.off);
  const far = Math.hypot(to.x - from.x, to.z - from.z);
  one.walks = far > seconds * pace * 0.05 && far > 0.0004;
  if (one.walks) {
    one.walked += far;
    one.heads = Math.atan2(to.x - from.x, to.z - from.z);
  }
  return !one.walks;
}

const JOB_BASKET = "putDown:basket:0";
function draw(one, index, { does = "watch", faces = 0, basket, beat = 1, of }, seconds, time) {
  const { x, z, ahead } = besideDitch(index, one.along / longOf(index), one.off);
  const { number, child } = one;
  const goal = one.walks ? one.heads : ahead + faces;
  one.turn = turnBetween(one.turn, goal, clamp(seconds * 8, 0, 1));
  if (one.walks) {
    drawWalking(x, z, one.turn, one.walked, number, {
      child,
      load: basket ? "basket" : undefined,
      amount: 0.9,
      group: number, // so that they step aside for each other
      beat: time * 3 + number,
    });
    return;
  }
  if (basket) {
    // They bend down with it and come up again, and it stays in their hands.
    one.since += seconds;
    const low = beat ? 0.5 - 0.5 * Math.cos(Math.min(1, one.since / 1.5) * Math.PI * 2) : 0;
    drawAtWork(x, z, one.turn, JOB_BASKET, number, low * 0.55, { still: true });
    return;
  }
  const more = child ? { child, still: true } : { eases: true, still: true, of };
  drawAtWork(x, z, one.turn, does, number, time * (child ? 3.4 : 3) + number * 1.7, more);
}

const TO_WATER = (one) => (one.off > 0 ? -1 : 1) * (Math.PI / 2);

function digs(crew, index, now, seconds, time) {
  const long = longOf(index);
  const front = now.dug * long;
  crew.people.forEach((one, i) => {
    const way = wayOf(i);
    if (i < 2) {
      const there = moves(one, index, [Math.max(0.3, front - 0.12 - i * 0.42), way * 0.06], seconds);
      draw(one, index, { does: there || !i ? "hoe" : "pick", of: "earth" }, seconds, time);
    } else if (i < 4) {
      moves(one, index, [Math.max(0.3, front - 0.8 - i * 0.12), way * 0.56], seconds);
      draw(one, index, { does: "maul", faces: TO_WATER(one), of: "earth" }, seconds, time);
    } else {
      // Down to where they dig, up onto the bank, and back.
      one.goal ??= [Math.max(0.3, front - 0.4), way * 0.24];
      if (moves(one, index, one.goal, seconds) && one.since > 1.5) {
        one.since = 0;
        one.low = !one.low;
        one.goal = one.low
          ? [Math.max(0.3, front - 0.62), way * 0.56]
          : [Math.max(0.3, front - 0.3), way * 0.24];
      }
      draw(one, index, { basket: true, faces: one.low ? TO_WATER(one) : 0 }, seconds, time);
    }
  });
  crew.children.forEach((one, i) => {
    moves(one, index, [0.75 + i * 0.35, wayOf(i) * CHILDREN_RUN], seconds);
    draw(one, index, { does: i ? "sit" : "watch", faces: 0.4 * wayOf(i) }, seconds, time);
  });
}

function waits(crew, index, now, seconds, time) {
  const long = longOf(index);
  const front = now.water * long;
  crew.people.forEach((one, i) => {
    const opens = i === 2 || i === 3;
    const along = opens ? 0.28 + (i - 2) * 0.12 : 0.95 + i * 0.42;
    moves(one, index, [along, wayOf(i) * (opens ? 0.4 : LANE)], seconds, PACE * 1.25);
    const passes = now.water > 0 && front > one.along - 0.5;
    const does = opens
      ? now.open < 1
        ? "hoe"
        : "wave"
      : passes
        ? ["waveBoth", "wave", "clap"][i % 3]
        : "watch";
    draw(one, index, { does, basket: i > 3, beat: 0, faces: TO_WATER(one), of: "earth" }, seconds, time);
  });
  // The children race the water down the ditch.
  crew.children.forEach((one, i) => {
    const goal = now.water > 0 ? Math.min(long * 0.94, front + 0.5 - i * 0.3) : 0.75 + i * 0.35;
    const there = moves(one, index, [Math.max(one.along, goal), wayOf(i) * CHILDREN_RUN], seconds, 0.82);
    const does = !there ? "watch" : now.water >= 1 ? (i ? "laugh" : "waveBoth") : "watch";
    draw(one, index, { does, faces: TO_WATER(one) }, seconds, time);
  });
}

function farms(crew, index, now, wanted, seconds, time) {
  const long = longOf(index);
  const poor = wanted.green < now.green - 0.02 || now.green < 0.35;
  crew.people.forEach((one, i) => {
    one.field ??= fieldOf(index, i, one.round, long, {
      near: poor,
      others: crew.people.filter((other) => other !== one).map((other) => other.field),
    });
    if (moves(one, index, one.field, seconds)) {
      one.stays = (one.stays ?? 7 + unevenness(one.number, one.round) * 9) - seconds;
      if (one.stays < 0) {
        one.round++;
        one.stays = one.field = undefined;
        one.since = 0;
      }
    }
    if (one.since > 2.2) {
      one.since = 0; // the next handful of seed
    }
    const does = i === 3 && one.round % 2 ? "sickle" : "hoe";
    const faces = (unevenness(i, one.round) - 0.5) * 4;
    draw(one, index, { does, basket: i > 3, faces, of: "earth" }, seconds, time);
  });
  crew.children.forEach((one, i) => {
    one.goes = (one.goes ?? 4 + i * 5) - seconds;
    if (one.goes < 0) {
      one.goes = 9 + unevenness(one.number, ++one.round) * 12;
    }
    const goal = (0.2 + 0.7 * unevenness(one.round + 0.4, 3 + index)) * long + i * 0.3;
    moves(one, index, [Math.min(long, goal), wayOf(i) * CHILDREN_RUN], seconds, 0.8 + i * 0.1);
    draw(
      one,
      index,
      { does: ["laugh", "sit", "clap"][(one.round + i) % 3], faces: TO_WATER(one) },
      seconds,
      time,
    );
  });
}

// White ibises stand by the canal, and fly over to the new mud when the water comes.
function ibises(index, now, watered, time) {
  const long = longOf(index);
  for (let i = 0; i < BIRDS; i++) {
    const [one, two] = [unevenness(i, index + 21), unevenness(index + 21, i)];
    const moved = watered > 7 + i * 0.35;
    const spot = moved
      ? besideDitch(index, 0.42 + i * 0.11, (i % 2 ? 1 : -1) * (0.36 + one * 0.1))
      : besideDitch(index, 0.02 + one * 0.05, (i % 2 ? 1 : -1) * (0.42 + two * 0.5));
    const y = groundHeight(spot.x, spot.z) + 0.04;
    const inTheAir = watered > 3 + i * 0.45 && watered < 9.5 + i * 0.6;
    const middle = besideDitch(index, 0.5, 0);
    const pecks = Math.max(0, Math.sin(time * (0.8 + one * 0.4) + i * 2.1)) ** 6;
    const bird = flies(
      `ditch${index}.${i}`,
      { ...spot, y, turn: one * 6 + Math.sin(time * 0.11 + i) * 0.5 },
      inTheAir,
      circleAround([middle.x, middle.z], y, i * 4, { reach: long * 0.45, high: 1.1 }),
      time,
    );
    drawBird("ibis", bird, 0.62, time + i * 0.7, {
      legs: 0,
      lift: 0,
      neck: -pecks * 1.25,
      tilt: -pecks * 0.3,
    });
  }
}

// Somebody lifts water out of a ditch that has been there for years.
const LIFT = 0.44;
function shaduf(index, time) {
  const at = (off, aside) => {
    const { x, z, ahead } = besideDitch(index, 0.62, off);
    return [x + Math.sin(ahead) * aside, z + Math.cos(ahead) * aside, ahead];
  };
  const number = NUMBERS + index * 40 + 30;
  const down = (1 + Math.sin((time * 3 + number) * 0.5)) / 2;
  const [postX, postZ, ahead] = at(-0.4, 0);
  const toWater = ahead - Math.PI / 2 + Math.PI; // from its bank
  const y = groundHeight(postX, postZ) + 0.05;
  putInPlace("shadufPost", postX, y, postZ, toWater, LIFT);
  putInPlace("shadufPole", postX, y + 0.63 * LIFT, postZ, toWater, LIFT, (down - 0.45) * 0.75);
  const [bucketX, bucketZ] = at(-0.4 + 0.74 * LIFT, 0);
  putInPlace("shadufBucket", bucketX, y + (0.13 - (down - 0.45) * 0.55) * LIFT, bucketZ, 0, LIFT);
  const [x, z] = at(-0.4 + 0.5 * LIFT, 0.13 * LIFT);
  drawAtWork(x, z, toWater, "shaduf", number, time * 3 + number, {
    y: groundHeight(x, z) + 0.07,
    still: true,
  });
}

export function animateDitchCrews(seconds, time) {
  const road = roadOf(DITCH_CANAL);
  const wanted = ditchesOf(road);
  shownDitches().forEach((now, index) => {
    if (!wanted[index] || (now.dug <= 0 && wanted[index].done <= 0)) {
      return;
    }
    if (crews[index]?.road !== road) {
      crews[index] = { road, ...newCrew(index, now), old: now.green >= 1 };
    }
    const crew = crews[index];
    crew.watered += now.water > 0 ? seconds : 0;
    const { x, z } = besideDitch(index, 0.5, 0);
    if (!peopleShow(x, 4, z)) {
      return;
    }
    drawSmall(() => {
      if (now.dug < 1) {
        digs(crew, index, now, seconds, time);
      } else if (now.water < 1 || crew.watered < 13) {
        waits(crew, index, now, seconds, time);
      } else {
        farms(crew, index, now, wanted[index], seconds, time);
      }
      if (crew.old) {
        shaduf(index, time);
      }
    }, LIFT);
    ibises(index, now, crew.watered, time);
  });
}
