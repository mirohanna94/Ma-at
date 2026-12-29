// Where people can walk in and around a city: not through its walls, its houses or its statues, and not in the river.
import { cityModels } from "../art/city-models.js";
import { HALF_DEPTH, HALF_WIDTH } from "../art/city-buildings.js";
import { standingMarks } from "../art/land-marks.js";
import { wildThings } from "../map/wild-things.js";
import { CITY_SPOTS, riverZ } from "../map/geography.js";
import { channelOffset, riverHalfWidth } from "../map/river-shape.js";
import { RIVERSIDE_CITIES } from "../map/sites.js";
import { isDry } from "../map/waters.js";
import { bankWorkCovers } from "./bank-work.js";
import { turnBetween } from "./noticing.js";
import { measured, onPath } from "./caravans.js";
import { standingHeight, waterTop } from "./river-people.js";
import { findWay } from "./find-way.js";

const PERSON = 0.13;
// Half as wide and as deep as each thing is. Anything else that stands on the ground is as big as a house.
const SIZES = {
  granary: [0.62, 0.55],
  school: [0.62, 0.55],
  library: [0.62, 0.55],
  masonsYard: [0.62, 0.55],
  cityBarracks: [0.62, 0.55],
  archeryRange: [0.62, 0.55],
  pool: [0.62, 0.55],
  statuePlinth: [0.32, 0.32],
  cityWallTower: [0.24, 0.24],
  cityWall: [0.36, 0.36],
  palmB: [0.06, 0.06],
  palm: [0.06, 0.06],
  acacia: [0.08, 0.08],
  stump: [0.08, 0.08],
  memorialStone: [0.42, 0.2],
};
const WILD = { palm: 0.07, rock: 0.5 };
const A_HOUSE = [0.34, 0.32];
const LIES_FLAT = [
  "yard",
  "green",
  "garden",
  "towerFire",
  "cityWallGate",
  "canoe",
  "feluccaTiedUp",
  "felucca",
];

const isHouse = ({ kind }) => /^house(?!Empty)/.test(kind);

let known = new Map();
let knownFor = null;

// What stands within `reach` of a place, worked out again whenever the land changes.
function around(x, z, reach) {
  const marks = standingMarks();
  if (knownFor !== marks) {
    knownFor = marks;
    known = new Map();
  }
  const key = [x.toFixed(1), z.toFixed(1), reach].join();
  if (!known.has(key)) {
    const near = marks.filter((mark) => Math.abs(mark.x - x) < reach && Math.abs(mark.z - z) < reach);
    known.set(key, {
      homes: near.filter(isHouse),
      things: [
        ...wildThings
          .filter((wild) => Math.abs(wild.x - x) < reach && Math.abs(wild.z - z) < reach)
          .map((wild) => ({
            x: wild.x,
            z: wild.z,
            wide: WILD[wild.kind] * wild.size + PERSON,
            deep: WILD[wild.kind] * wild.size + PERSON,
          })),
        ...near
          .filter(({ kind }) => !LIES_FLAT.includes(kind))
          .map((mark) => {
            const [wide, deep] = SIZES[mark.kind] ?? A_HOUSE;
            return { x: mark.x, z: mark.z, wide: wide + PERSON, deep: deep + PERSON };
          }),
      ],
    });
  }
  return known.get(key);
}

// The side channels of the cities. People cross them on the way down to the quay.
const CHANNEL = { long: 3.4, half: 0.5, crossing: 0.42 };
const inChannel = (x, z) =>
  RIVERSIDE_CITIES.some((index) => {
    const spot = CITY_SPOTS[index];
    const along = Math.abs(x - spot.x);
    return (
      along < CHANNEL.long &&
      along > CHANNEL.crossing &&
      Math.abs(z - riverZ(x) - spot.s * channelOffset(index, x)) < CHANNEL.half
    );
  });

const REACH = 7.5;

// Ground that people have taken for a market, a meal or a game (src/daily-life/places.js). Everybody else walks round it.
const taken = new Map();
export function alsoStands(name, place) {
  if (place) {
    taken.set(name, place);
  } else {
    taken.delete(name);
  }
}

// Changes when somebody takes ground there, so that ways can be looked for again.
export const takenNear = (middle) =>
  [...taken]
    .filter(([, place]) => Math.abs(place.x - middle.x) < REACH + 2)
    .map(([name, place]) => name + place.x.toFixed(1) + place.z.toFixed(1))
    .join();

// Says of any place near `middle` whether somebody can't stand there. `except` names the taken ground where they're going.
export function blockedAround(middle, except = []) {
  const { things } = around(middle.x, middle.z, REACH);
  const cities = cityModels.filter((city) => Math.abs(city.x - middle.x) < REACH + 4 && city.o.visible);
  const others = [...taken].filter(([name]) => !except.includes(name)).map(([, place]) => place);
  return (x, z) =>
    others.some(
      (place) => Math.abs(place.x - x) < place.halfWide && Math.abs(place.z - z) < place.halfDeep,
    ) ||
    Math.abs(z - riverZ(x)) < riverHalfWidth(x) + 0.12 ||
    !isDry(x, z, 0.1) ||
    inChannel(x, z) ||
    bankWorkCovers(x, z) ||
    standingHeight(x, z) < waterTop() + 0.04 ||
    things.some((thing) => Math.abs(thing.x - x) < thing.wide && Math.abs(thing.z - z) < thing.deep) ||
    cities.some(
      (city) =>
        (Math.abs(city.x - x) < HALF_WIDTH + 0.3 && Math.abs(city.z - z) < HALF_DEPTH + 0.3) ||
        // The golden god, with his plinth.
        (city.st0.visible && Math.abs(city.x + 1.25 - x) < 0.52 && z > city.z && z < city.z + 2.15),
    );
}

// Front doors near a place, the nearest first. They face south, like everybody's.
export function doorsNear(middle, reach = REACH) {
  return around(middle.x, middle.z, REACH)
    .homes.map(({ x, z }) => ({ x: x - 0.06, z: z + 0.5, far: Math.hypot(x - middle.x, z - middle.z) }))
    .filter(({ far }) => far < reach)
    .sort((one, other) => one.far - other.far);
}

// Takes the sharpness off the corners.
function rounded(points) {
  if (points.length < 3) {
    return points;
  }
  const result = [points[0]];
  for (let i = 1; i < points.length - 1; i++) {
    const [x, z] = points[i];
    for (const [toX, toZ] of [points[i - 1], points[i + 1]]) {
      const share = Math.min(0.5, 0.16 / Math.hypot(toX - x, toZ - z));
      result.push([x + (toX - x) * share, z + (toZ - z) * share]);
    }
  }
  result.push(points.at(-1));
  return result;
}

export function wayBetween(from, to, blocked) {
  const points = findWay(from, to, blocked);
  return points && measured(rounded(points));
}

const TURNS_IN = 0.5; // seconds

// Somebody who walks to a place, stays, walks home and stays there for a while. Says where they are now.
// `behind` is how far they walk behind the first of their family.
export function visitNow(way, time, { pace, stay, home, facing, behind = 0 }) {
  const walk = way.length / pace;
  const round = walk * 2 + stay + home;
  const now = ((time % round) + round) % round;
  const later = behind / pace;
  const along = (walked, back) => {
    const share = Math.max(0, Math.min(way.length, walked));
    const at = onPath(way, share);
    const way_ = back ? -1 : 1;
    return { x: at.x, z: at.z, turn: Math.atan2(at.dx * way_, at.dz * way_), walked: walked };
  };
  if (now < walk + later) {
    const at = along((now - later) * pace, false);
    return { ...at, doing: now < later ? "home" : "going", share: 0 };
  }
  if (now < walk + stay) {
    const at = along(way.length, false);
    const since = now - walk - later;
    const left = walk + stay - now;
    const back = along(way.length, true);
    const turn =
      left < TURNS_IN
        ? turnBetween(facing, back.turn, 1 - left / TURNS_IN)
        : turnBetween(at.turn, facing, Math.min(1, since / TURNS_IN));
    return { ...at, turn, doing: "there", share: since / (stay - later) };
  }
  if (now < walk * 2 + stay + later) {
    const walked = (now - walk - stay - later) * pace;
    const at = along(way.length - walked, true);
    return { ...at, walked, doing: walked < 0 ? "waiting" : "leaving", share: 1 };
  }
  return { ...along(0, true), turn: 0, doing: "home", share: 1 };
}
