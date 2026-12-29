// The island that Elephantine stands on, in the middle of the Nile. The river is wider there, so that boats can pass it on
// both sides. Places are x along the river and d, how far from its middle, as in src/movement/river-traffic.js.
// Whoever goes along the river asks here for the way around it.
import { clamp } from "../lib/maths.js";

// `x` is where Elephantine is (src/text/cities.js), `long` and `wide` are half of what the island is.
export const ISLAND = { x: 76.86, long: 6.5, wide: 2.3 };
const FROM = ISLAND.x - ISLAND.long;
const TO = ISLAND.x + ISLAND.long;
// How much further out each bank is beside the island than along the rest of the river.
const ROOM = 1.75;

const eased = (value) => {
  const share = clamp(value, 0, 1);
  return share * share * (3 - 2 * share);
};

export const islandRoom = (x) => ROOM * eased((x - FROM + 5) / 5) * eased((TO + 4.5 - x) / 4.5);

/** How far the island's shore is from the middle of the river, on one side. 0 where there's no island. */
export function islandShore(x, side) {
  const along = (x - ISLAND.x) / ISLAND.long;
  if (Math.abs(along) >= 1) {
    return 0;
  }
  // Blunt where the river comes against it, in the south, and drawn out to a point of sand behind.
  const round = along > 0 ? (1 - along ** 3.2) ** 0.6 : (1 - (-along) ** 2.3) ** 0.85;
  const uneven = Math.sin(x * 1.7 + side) * 0.07 + Math.sin(x * 3.9 + side * 2) * 0.035;
  return ISLAND.wide * round * (1 + uneven * (1 - along ** 2));
}
const besideIsland = (x) => x > FROM && x < TO;

/** How far a place is from the island's shore: more than 0 on the island, and less out on the water. */
export function onIsland(x, d) {
  if (besideIsland(x)) {
    const shore = islandShore(x, Math.sign(d) || 1) - Math.abs(d);
    return shore;
  }
  return -Math.hypot(x < FROM ? FROM - x : x - TO, d);
}

// The shore as a line all the way round, for whatever is built along it.
const corners = [];
const STEPS = 90;
for (const side of [1, -1]) {
  for (let i = 0; i < STEPS; i++) {
    // More of them at both ends, where it turns.
    const x = ISLAND.x - side * ISLAND.long * Math.cos((i / STEPS) * Math.PI);
    corners.push([x, side * islandShore(x, side)]);
  }
}
export const ISLAND_LINE = corners;

/** The same as onIsland, but measured straight to the nearest part of the shore, also around its ends. */
export function fromIslandShore(x, d) {
  let best = Infinity;
  for (let i = 0; i < corners.length; i++) {
    const [fromX, fromD] = corners[i];
    const [toX, toD] = corners[(i + 1) % corners.length];
    const dx = toX - fromX;
    const dd = toD - fromD;
    const share = clamp(((x - fromX) * dx + (d - fromD) * dd) / (dx * dx + dd * dd), 0, 1);
    best = Math.min(best, Math.hypot(x - fromX - dx * share, d - fromD - dd * share));
  }
  return onIsland(x, d) > 0 ? best : -best;
}

/** From 0 to 1: how far boats have to have made room for the island here. */
export const islandNear = (x) => eased((x - FROM + 4.6) / 4) * eased((TO + 4.4 - x) / 4);

/** The land that a boat has to keep off in the middle of the river. */
export const islandKeepsOff = (x) => (ISLAND.wide + 0.12) * islandNear(x);

// The city has its quay on the east side, so that's the way the pharaoh's barge goes.
const PAST_THE_QUAY = ISLAND.wide + 1.15;
/** Where the middle of the river is for whoever keeps to it: beside the island, the middle of the eastern arm. */
export const midStream = (x) => PAST_THE_QUAY * islandNear(x);

/**
 * Where the river makes room for the island, a boat's way bends. `lane` is how far she'd be from the middle elsewhere, `half`
 * how wide the river is to each side here, and `usual` how wide it would be without the island.
 */
export function bendAround(x, lane, half, usual) {
  const inner = islandKeepsOff(x);
  return Math.sign(lane) * (inner + (Math.abs(lane) * (half - inner)) / usual);
}

// ---- Granite ----

/** The same uneven number from 0 to 1 every time. */
export const sure = (number) => {
  const value = Math.sin(number * 127.1 + 311.7) * 43758.5453;
  return value - Math.floor(value);
};

// Great round boulders: { x, d, size }. Around the island they lie at its foot, with the most and the biggest in the south,
// where the river comes down on it. Behind that begins the First Cataract. No boat has to go through any of them: they keep
// clear of both ways past the island, and of the quay.
export const BOULDERS = [];
const atTheQuay = (x, d) => d > 0 && Math.abs(x - ISLAND.x) < 3.4;
for (let i = 0; i < ISLAND_LINE.length; i++) {
  const [x, d] = ISLAND_LINE[i];
  const south = clamp((x - ISLAND.x - 1.5) / 4.5, 0, 1);
  if (atTheQuay(x, d) || sure(i) > 0.14 + south * 0.6) {
    continue;
  }
  const size = 0.13 + sure(i + 200) * (0.13 + south * 0.3);
  const inwards = 1 - (0.05 + sure(i + 400) * 0.1);
  BOULDERS.push({ x: ISLAND.x + (x - ISLAND.x) * (0.985 + south * 0.02), d: d * inwards, size });
}
// A trail of rocks in the slack water behind the island's southern end, and then the cataract itself.
BOULDERS.push(
  { x: TO + 0.55, d: 0.34, size: 0.4 },
  { x: TO + 0.8, d: -0.4, size: 0.25 },
  { x: TO + 1.5, d: -0.1, size: 0.3 },
  { x: TO + 1.75, d: 0.42, size: 0.16 },
  { x: TO + 2.5, d: -0.45, size: 0.19 },
);
/** South of this the river is all rocks and white water, and nobody sails it. */
export const CATARACT_FROM = 90;
for (let i = 0; i < 74; i++) {
  const x = CATARACT_FROM + sure(i + 700) ** 0.8 * 7;
  const d = (sure(i + 800) - 0.5) * 2 * 3.3;
  const size = 0.14 + sure(i + 900) ** 2 * 0.5;
  if (BOULDERS.every((other) => Math.hypot(other.x - x, other.d - d) > (other.size + size) * 0.8)) {
    BOULDERS.push({ x, d, size });
  }
}
/** How far a place is from the nearest boulder's edge. */
export const fromBoulders = (x, d) =>
  BOULDERS.reduce((least, rock) => Math.min(least, Math.hypot(rock.x - x, rock.d - d) - rock.size), Infinity);

// ---- The northern end ----

// Palms stand there, and the stone for the city's dead. The town stays south of it.
export const TOWN_FROM = ISLAND.x - 3.9;
export const STONE_FOR_THE_DEAD = { x: ISLAND.x - 4.6, d: -0.45 };
const hidesTheStone = (x, d) => Math.abs(x - STONE_FOR_THE_DEAD.x) < 1.05 && d > STONE_FOR_THE_DEAD.d - 0.5;

/** The palms of the island: { x, d, size }. Mostly in the north, where the river leaves its mud. */
export const ISLAND_PALMS = [];
for (let i = 0; i < 260 && ISLAND_PALMS.length < 46; i++) {
  const x = ISLAND.x - ISLAND.long + sure(i) * ISLAND.long * 2;
  const d = (sure(i + 300) - 0.5) * 2 * ISLAND.wide;
  const north = clamp((ISLAND.x - x - 2.6) / 2, 0, 1);
  if (sure(i + 600) < 0.12 + north * 0.6 && !hidesTheStone(x, d) && fromIslandShore(x, d) > 0.45) {
    ISLAND_PALMS.push({ x, d, size: 0.36 + sure(i + 900) * 0.2 });
  }
}
