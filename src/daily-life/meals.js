// People who sit together on a mat with bread, onions and a jar of beer, and those who walk about, talk and laugh.
import { cityModels } from "../art/city-models.js";
import { putThing } from "../art/river-life-models.js";
import { clamp } from "../lib/maths.js";
import { unevenness } from "../map/land-spots.js";
import { state } from "../rules/state.js";
import { manLook, townLook, womanLook } from "../movement/looks.js";
import { turnBetween } from "../movement/noticing.js";
import { drawAtWork, drawWalking, standingHeight } from "../movement/river-people.js";
import { blockedAround, doorsNear, visitNow, wayBetween } from "../movement/town-ways.js";
import { mayLook, placeFor } from "./places.js";

const SIZE = { halfWide: 0.62, halfDeep: 0.55 };
const LOAVES = 5;
const A_LOAF = 13; // seconds
const FRESH = 3;

// Round the mat: where each of them sits, and whether they eat, drink or laugh the most.
const SEATS = [
  { x: -0.37, z: 0.02, job: "eat" },
  { x: 0.37, z: 0.0, job: "drink" },
  { x: -0.16, z: -0.32, job: "laughSitting" },
  { x: 0.18, z: -0.32, job: "eat" },
];

export function mealAt({ x, z }, number, time, people = SEATS.length) {
  const y = standingHeight(x, z) - 0.02;
  putThing("mealMat", x, y, z, 0.06);
  putThing("dishOfOnions", x + 0.02, y + 0.012, z + 0.09, number);
  putThing("bigJar", x + 0.36, y, z + 0.27, 0, 0.8);
  // They eat one loaf after the other, and then there are new ones.
  const eaten = ((time / A_LOAF + unevenness(number, 1) * 9) % (LOAVES + 1)) + 0;
  for (let i = 0; i < LOAVES; i++) {
    const left = clamp(LOAVES - i - eaten, 0, 1);
    const again = i === 0 ? 1 : clamp((eaten * A_LOAF) / FRESH, 0, 1);
    const size = Math.min(left > 0 ? 0.45 + left * 0.55 : 0, again);
    if (size > 0.02) {
      putThing("oneLoaf", x - 0.13 + (i % 3) * 0.08, y + 0.012, z - 0.06 + Math.floor(i / 3) * 0.08, i, size);
    }
  }
  SEATS.slice(0, people).forEach((seat, i) => {
    const turn = Math.atan2(-seat.x, 0.02 - seat.z + 0.1);
    const look = i % 2 ? womanLook(number + i) : manLook(number + i);
    drawAtWork(x + seat.x, z + seat.z, turn, seat.job, number + i, time * 3 + i * 6.1, { look });
  });
  if (people === SEATS.length) {
    drawAtWork(x + 0.5, z - 0.3, -Math.PI / 2 + 0.2, "pourBeer", number + 4, time * 3 + 5, {
      look: womanLook(number + 4),
    });
  }
}

export function animateMeals(index, time, number, keptClear, many) {
  const { x, z } = cityModels[index];
  const near = [
    { x: x - 2.4, z: z + 2.8 },
    { x: x + 3.2, z: z + 2.2 },
    { x: x - 3.4, z: z + 1 },
  ];
  for (let i = 0; i < many; i++) {
    const place = placeFor("meal" + i + ".", index, [SIZE], near[i], keptClear);
    if (place) {
      mealAt(place, number + i * 6, time + i * 11, state.hungryYear ? 2 : SEATS.length);
    }
  }
}

// ---- Out for a walk ----

const PACE = 0.3;
const TALKS = 11; // seconds that they stand still halfway
const HOME = 3;
const BESIDE = 0.15;
const MOST_TRIES = 3; // for each of them
const known = new Map();

function walksOf(index, many) {
  const key = index + "." + state.turn + "." + many;
  let mine = known.get(index);
  if (mine?.key !== key) {
    const middle = cityModels[index];
    const front = { x: middle.x, z: middle.z + 1.6 };
    const land = blockedAround(front);
    // There has to be room for two next to each other.
    const blocked = (x, z) => land(x, z) || land(x - 0.16, z) || land(x + 0.16, z);
    const doors = doorsNear(front).filter(({ x, z }) => !land(x, z));
    mine = { key, ways: [], doors, blocked, next: 0 };
    known.set(index, mine);
  }
  const { ways, doors, blocked } = mine;
  while (mine.next < Math.min(doors.length, many * MOST_TRIES) && ways.length < many && mayLook()) {
    const i = mine.next++;
    const from = doors[i];
    const to = doors
      .filter((door) => Math.hypot(door.x - from.x, door.z - from.z) > 2.2)
      .at(Math.floor(unevenness(index, i + 3) * 4));
    const way = to && wayBetween([from.x, from.z + 0.1], [to.x, to.z + 0.22], blocked);
    if (way && way.length > 1.8 && way.length < 9) {
      ways.push(way);
    }
  }
  return ways;
}

function together(way, number, time) {
  const people = unevenness(number, 2) > 0.6 ? 3 : 2;
  const now = visitNow(way, time, { pace: PACE, stay: TALKS, home: HOME, facing: 0.1 });
  if (now.doing === "home" || now.doing === "waiting") {
    return; // indoors
  }
  const walks = now.doing !== "there";
  const near = walks ? clamp(Math.min(now.walked, way.length - now.walked) / 0.4, 0, 1) : 1;
  for (let i = 0; i < people; i++) {
    const beside = (i - (people - 1) / 2) * 2 * BESIDE * (people === 3 ? 0.95 : 1);
    const spread = beside * (0.35 + near * 0.65);
    const x = now.x + Math.cos(now.turn) * spread;
    const z = now.z - Math.sin(now.turn) * spread;
    const look = i % 2 ? womanLook(number + i) : townLook(number + i);
    // One of them tells the story, and the others laugh at it. Then it's somebody else's turn.
    const tells = Math.floor(time / 9) % people === i;
    if (walks) {
      drawWalking(x, z, now.turn, now.walked, number + i, {
        look,
        load: tells ? "chatting" : "laughing",
        beat: time * 3 + i * 2,
      });
      continue;
    }
    const toTheOthers = beside ? -Math.sign(beside) * 1.1 : 0;
    const eased = clamp(Math.min(now.share, 1 - now.share) * 8, 0, 1);
    drawAtWork(
      x,
      z,
      turnBetween(now.turn, now.turn + toTheOthers, eased),
      tells ? "talk" : "laugh",
      number + i,
      time * 3 + i * 2,
      {
        look,
      },
    );
  }
}

export function animateWalks(index, time, number, many) {
  walksOf(index, many).forEach((way, i) => {
    const round = (way.length / PACE) * 2 + TALKS + HOME;
    together(way, number + i * 3, time + ((0.3 + i * 0.618) % 1) * round);
  });
}
