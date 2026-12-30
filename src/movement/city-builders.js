// The people who build the houses of the growing cities. A house takes about two seasons, so at the edge of a city that does
// well there are always a few going up. Only the ones near the middle of the view have their builders drawn.
import { nightOf } from "../art/city-harm.js";
import {
  grownCities,
  housesBeingBuilt,
  STREET_LEVEL,
  templeBeingBuilt,
  withBuilders,
} from "../art/great-city.js";
import { HEAPING, KINDS } from "../art/wall-rows.js";
import { CITIZEN_SIZE, HOUSE_SIZE } from "../map/city-plan.js";
import { riverZ } from "../map/geography.js";
import { drawBuilders } from "./builders-at-work.js";
import { view } from "./camera.js";
import { roomForMore } from "./skeleton.js";

const FROM = 26; // from closer than this
const MOST = 9; // houses with builders
const NUMBERS = 31000;
const DEEP = 0.42 * HOUSE_SIZE;
const NEIGHBOUR = 0.02; // so much sooner was the house built that they come from

const sites = new Map(); // where the heap goes, and which house they come from
let working = new Map(); // the houses that have builders now

// Seen from the middle of a house, with its door along +z.
const fromHouse = ({ x, z, turn }, atX, atZ) => {
  const [dx, dz] = [atX - x, atZ - z];
  return { x: dx * Math.cos(turn) - dz * Math.sin(turn), z: dx * Math.sin(turn) + dz * Math.cos(turn) };
};
const onTheMap = ({ x, z, turn }, atX, atZ) => [
  x + atX * Math.cos(turn) + atZ * Math.sin(turn),
  z - atX * Math.sin(turn) + atZ * Math.cos(turn),
];

// The heap lies in the street before the door, wherever there's most room for it and for those who fetch from it.
function siteOf({ plan, isFree }, plot, number) {
  const key = plan.index + "." + number;
  if (sites.has(key)) {
    return sites.get(key);
  }
  const size = CITIZEN_SIZE;
  let best = { free: -1 };
  for (const out of [0.95, 1.15, 0.8]) {
    for (const along of [0, 0.5, -0.5, 1, -1]) {
      const heap = { x: along * size, z: DEEP / 2 + out * size, towards: -1 };
      let free = 0;
      for (const dx of [-0.4, 0, 0.4]) {
        for (const dz of [-0.45, -0.2, 0.2]) {
          free += !isFree || isFree(...onTheMap(plot, heap.x + dx * size, heap.z + dz * size)) ? 1 : 0;
        }
      }
      if (free > best.free) {
        best = { free, heap };
      }
    }
  }
  let home;
  let nearest = Infinity;
  for (const other of plan.plots) {
    const far = Math.hypot(other.x - plot.x, other.z - plot.z);
    if (other !== plot && other.from < plot.from - NEIGHBOUR && far < nearest) {
      nearest = far;
      home = fromHouse(plot, ...onTheMap(other, 0, DEEP / 2));
    }
  }
  const site = { heapAt: best.heap, home };
  sites.set(key, site);
  return site;
}

// Two gangs at the gate of a temple, one before it and one behind it.
const atTemples = new Map();
function buildTemples(seconds, time) {
  for (const city of grownCities) {
    const { index } = city.plan;
    const gate = templeBeingBuilt(city) ?? atTemples.get(index);
    if (!gate || Math.hypot(gate.x - view.x, gate.z - riverZ(view.x) * 0.6 - view.z) > view.d * 0.8) {
      continue;
    }
    const isGoingOn = !!templeBeingBuilt(city);
    const { laid, rows, high } = gate;
    const built =
      !isGoingOn || laid >= rows ? 1 : laid < 1 ? laid * HEAPING : HEAPING + (laid / rows) * (1 - HEAPING);
    const site = {
      ...gate,
      y: STREET_LEVEL,
      size: CITIZEN_SIZE,
      of: "stone",
      gangs: 2,
      block: high / rows / (KINDS.stone.high * CITIZEN_SIZE),
      wallHasRow: true,
      number: NUMBERS + 9000 + index * 40,
      atOnce: laid > 2,
      time,
      seconds,
    };
    if (built === 1 && !atTemples.has(index)) {
      continue; // it was finished before anybody looked
    }
    atTemples.set(index, gate);
    if (drawBuilders("temple" + index, site, built)) {
      atTemples.delete(index);
    }
  }
}

export function animateCityBuilders(seconds, time) {
  if (view.d > FROM) {
    working = new Map();
    withBuilders.clear();
    return;
  }
  buildTemples(seconds, time);
  const lookZ = riverZ(view.x) * 0.6 + view.z;
  const reach = Math.min(9, view.d * 0.5);
  const now = new Map();
  const near = grownCities
    .filter(({ plan: { middle } }) => Math.abs(middle.x - view.x) < middle.reach + reach)
    .flatMap((city) =>
      housesBeingBuilt(city).map((one) => ({
        ...one,
        city,
        key: city.plan.index + "." + one.number,
        far: Math.hypot(one.plot.x - view.x, one.plot.z - lookZ),
      })),
    )
    // Nobody goes on building when there's somebody about with a torch.
    .filter(({ far, city, key }) => far < reach && (!nightOf(city) || working.has(key)))
    .sort((one, other) => one.far - other.far);
  // Those who are at work already stay, so that nobody comes and goes while you look round.
  const chosen = [
    ...near.filter(({ key }) => working.has(key)),
    ...near.filter(({ key }) => !working.has(key)),
  ].slice(0, MOST);
  for (const [key, one] of working) {
    if (one.built > 0.9 && !chosen.some((other) => other.key === key)) {
      chosen.push({ ...one, built: 1 }); // it's finished, and they go home
    }
  }
  for (const one of chosen) {
    const { city, plot, number, built, high, rows, key } = one;
    if (!roomForMore()) {
      break;
    }
    const gone = drawBuilders(
      "city" + key,
      {
        x: plot.x,
        y: STREET_LEVEL,
        z: plot.z,
        turn: plot.turn,
        wide: plot.wide * HOUSE_SIZE,
        deep: DEEP,
        high,
        rows,
        size: CITIZEN_SIZE,
        number: NUMBERS + city.plan.index * 900 + (number % 85) * 10,
        time,
        seconds,
        atOnce: built > 0.1,
        leaves: !!nightOf(city),
        ...siteOf(city, plot, number),
      },
      built,
    );
    if (!gone) {
      now.set(key, one);
    }
  }
  working = now;
  withBuilders.clear();
  now.forEach((one, key) => withBuilders.add(key));
}
