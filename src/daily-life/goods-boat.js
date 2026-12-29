// A boat that brings goods to a city. Each month another one comes in beside the dock. Its crew carries everything ashore
// over a plank while a scribe counts, loads it with what the city sends away, and then sits down to eat.
import { cityModels } from "../art/city-models.js";
import { putThing } from "../art/river-life-models.js";
import { clamp, lerp } from "../lib/maths.js";
import { riverZ } from "../map/geography.js";
import { unevenness } from "../map/land-spots.js";
import { fieldEdge, riverHalfWidth } from "../map/river-shape.js";
import { manLook, workerLook } from "../movement/looks.js";
import { workAt } from "../movement/river-clock.js";
import {
  drawAtWork,
  drawWalking,
  goBetween,
  peopleShow,
  standingHeight,
  waterTop,
} from "../movement/river-people.js";

const SIZE = 0.46;
const DECK = 0.36 * SIZE;
const BESIDE_THE_DOCK = 1.62;
const COMES_FROM = 6;
const ARRIVES = 12; // seconds
const ALONGSIDE = 0.3; // the share of that in which a boat only moves towards the bank, or away from it
const LANE = 0.7; // from the middle of the river
const CARRIERS = 3;
const TRIP = 7.5; // seconds for a carrier, there and back
const BROUGHT = 15;
const SENT = 9;
const EACH = TRIP / CARRIERS;

// What comes, by the month, and what goes back.
const CARGOES = [
  { thing: "bigJar", load: "carriedJar", size: 0.72 },
  { thing: "basketOfGrain", load: "basket", size: 0.95 },
  { thing: "basketOfFigs", load: "fruitBasket", size: 0.95 },
];
const GOES_BACK = { thing: "basketOfBread", load: "breadBasket", size: 0.9 };

const inWater = (x, season) => (season === 0 ? fieldEdge(x) - 0.3 : riverHalfWidth(x) - 0.06);

// Where the boat lies, and where its goods are put on the bank.
export function quayOf(index) {
  const { x, z } = cityModels[index];
  const side = z > riverZ(x) ? 1 : -1;
  const { season } = workAt(x);
  const boatX = x + BESIDE_THE_DOCK;
  const pileX = x + 1.12;
  const onLand = season === 0 ? fieldEdge(pileX) + 0.42 : riverHalfWidth(pileX) + 0.5;
  return {
    side,
    season,
    boat: { x: boatX, z: riverZ(boatX) + side * inWater(boatX, season) },
    pile: { x: pileX, z: riverZ(pileX) + side * onLand },
    dry: standingHeight(pileX, riverZ(pileX) + side * onLand) > waterTop() + 0.03,
  };
}

// How many pieces have been carried off the boat, and how many onto it, after this many seconds.
export function cargoProgress(age) {
  const working = age - ARRIVES - 1;
  const ashore = clamp(Math.floor(working / EACH - 0.45), 0, BROUGHT);
  const loading = working - BROUGHT * EACH - TRIP;
  return {
    working,
    loading,
    ashore,
    aboard: clamp(Math.floor(loading / EACH - 0.45), 0, SENT),
    done: loading > SENT * EACH + TRIP,
  };
}

const kindOf = (index, month) => CARGOES[(index + month) % CARGOES.length];

function drawBoat({ x, z, turn, bob, size: far = 1 }, pieces, { thing, size }) {
  const y = waterTop() + bob;
  putThing("goodsBoat", x, y, z, turn, SIZE * far);
  for (let i = 0; i < pieces; i++) {
    const along = (((i % 5) - 2) * 0.115 + 0.03) * far;
    const across = (Math.floor(i / 5) - 1) * 0.11 * far;
    putThing(
      thing,
      x + Math.sin(turn) * along + Math.cos(turn) * across,
      y + DECK * far,
      z + Math.cos(turn) * along - Math.sin(turn) * across,
      i,
      size * 0.85 * far,
    );
  }
}

// The boat of the month before goes on up the river while the new one comes in.
function pathOf(index, quay, share, leaving) {
  const part = leaving ? share : 1 - share; // from 0 at the bank to 1 far away
  const smooth = (value) => value * value * (3 - 2 * value);
  const out = smooth(clamp(part / ALONGSIDE, 0, 1));
  const gone = clamp((part - ALONGSIDE * 0.7) / (1 - ALONGSIDE * 0.7), 0, 1);
  const eased = leaving ? gone * gone : smooth(gone);
  const x = quay.boat.x + eased * (leaving ? -COMES_FROM - 2 : COMES_FROM);
  const lane = quay.season === 0 ? fieldEdge(x) - 1.7 : LANE;
  const from = lerp(inWater(x, quay.season), lane, out);
  const z = riverZ(x) + quay.side * from;
  const slope = riverZ(x + 0.1) - riverZ(x - 0.1);
  // It is far enough away to grow small.
  const size = leaving ? 1 - clamp((share - 0.88) / 0.12, 0, 1) * 0.99 : 1;
  return { x, z, turn: -Math.PI / 2 - Math.atan(slope * 5), size };
}

function piles(quay, index, kind, ashore, aboard, taken) {
  const stack = (thing, many, along, size) => {
    for (let i = 0; i < many; i++) {
      const x = quay.pile.x + along + (i % 3) * 0.15 - 0.15;
      const z = quay.pile.z + (Math.floor(i / 3) % 3) * 0.14 - 0.12;
      const higher = Math.floor(i / 9);
      putThing(thing, x + higher * 0.05, standingHeight(x, z) - 0.02 + higher * 0.11, z, i * 1.7, size);
    }
  };
  stack(kind.thing, Math.max(Math.min(ashore, 4), ashore - taken), 0, kind.size);
  stack(GOES_BACK.thing, SENT - aboard, 0.52, GOES_BACK.size);
}

// Three men between the deck and the bank, one behind the other.
function carriers(index, quay, number, now, kind, y) {
  const plankAt = quay.boat.x - 0.28;
  const { side } = quay;
  const deck = [plankAt, quay.boat.z + side * 0.02];
  const land = [plankAt - 0.08, quay.pile.z - side * 0.06];
  const edge = Math.abs(quay.pile.z - quay.boat.z);
  const loadingShip = now.loading > 0;
  const start = loadingShip ? now.loading : now.working;
  const lots = loadingShip ? SENT : BROUGHT;
  const speed = (edge * 2) / (TRIP - 2.2);
  const ground = standingHeight(...land);
  for (let i = 0; i < CARRIERS; i++) {
    const mine = start - i * EACH;
    const trip = Math.floor(mine / TRIP);
    const busy = mine >= 0 && trip * CARRIERS + i < lots;
    const look = workerLook(number + i);
    if (!busy) {
      const waitX = quay.pile.x - 0.35 + i * 0.3;
      const waitZ = quay.pile.z + side * 0.32;
      const job = now.done ? ["eat", "drink", "laughSitting"][i] : "talk";
      drawAtWork(waitX, waitZ, i === 0 ? 1 : i === 1 ? 0.1 : -1, job, number + i, now.time * 3 + i * 5, {
        look,
        eases: true,
      });
      continue;
    }
    const [from, to] = loadingShip ? [land, deck] : [deck, land];
    const at = goBetween(from, to, mine, speed, 1.1);
    const share = clamp(Math.abs(at.z - quay.boat.z) / edge, 0, 1);
    const height = lerp(y + DECK, ground, clamp((share - 0.12) / 0.5, 0, 1));
    if (at.resting) {
      drawAtWork(at.x, at.z, at.turn, "handOver", number + i, now.time * 3, { look, y: height, still: true });
    } else {
      drawWalking(at.x, at.z, at.turn, at.walked, number + i, {
        look,
        y: height,
        load: at.back ? undefined : loadingShip ? GOES_BACK.load : kind.load,
      });
    }
  }
}

export function animateGoodsBoat(index, time, number, taken) {
  const quay = quayOf(index);
  const { month, age } = workAt(quay.boat.x);
  const kind = kindOf(index, month);
  const now = { ...cargoProgress(age), time };
  const bob = Math.sin(time * 1.3 + index) * 0.012;
  const arriving = clamp(age / ARRIVES, 0, 1);
  const place = { ...pathOf(index, quay, arriving, false), bob };
  const y = waterTop() + bob;
  const pieces = now.loading > 0 ? now.aboard : BROUGHT - now.ashore;
  drawBoat(place, pieces, now.loading > 0 ? GOES_BACK : kind);
  if (arriving < 1) {
    const gone = pathOf(index, quay, arriving, true);
    drawBoat({ ...gone, bob }, SENT, GOES_BACK);
  }
  if (!quay.dry) {
    return;
  }
  piles(quay, index, kind, now.ashore, now.aboard, taken);
  if (arriving === 1) {
    const edge = Math.abs(quay.pile.z - quay.boat.z);
    const middle = quay.boat.z + quay.side * edge * 0.42;
    putThing("gangplank", quay.boat.x - 0.3, y + DECK - 0.03, middle, 0, [1.1, 1, 0.75], quay.side * 0.08);
  }
  if (!peopleShow(quay.boat.x, 3)) {
    return;
  }
  if (arriving < 1) {
    for (let i = 0; i < CARRIERS; i++) {
      const along = -0.5 + i * 0.52;
      const job = i ? "watch" : "punt";
      drawAtWork(place.x - along, place.z, place.turn, job, number + i, time * 3 + i, {
        look: workerLook(number + i),
        y: y + DECK,
        still: true,
      });
    }
  } else {
    carriers(index, quay, number, now, kind, y);
  }
  // He writes down every basket.
  const looksAt = Math.atan2(quay.boat.x - quay.pile.x, quay.boat.z - quay.pile.z);
  const job = now.done || arriving < 1 ? "watch" : "count";
  drawAtWork(quay.pile.x - 0.42, quay.pile.z, looksAt, job, number + 4, time * 3 + unevenness(index, 4) * 9, {
    look: manLook(number + 4),
    eases: true,
  });
}
