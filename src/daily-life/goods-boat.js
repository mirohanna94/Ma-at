// A boat that brings goods to a city. Each month another one comes in beside the dock. Its crew carries everything ashore
// over a plank while a scribe counts, loads it with what the city sends away, and then sits down to eat. What goes away is
// what the city's own trades have made, packed as they packed it (src/movement/packing.js).
import { cityModels } from "../art/city-models.js";
import { putThing } from "../art/river-life-models.js";
import { clamp, lerp } from "../lib/maths.js";
import { riverZ } from "../map/geography.js";
import { unevenness } from "../map/land-spots.js";
import { fieldEdge, riverHalfWidth } from "../map/river-shape.js";
import { crewsOf } from "../rules/city-crews.js";
import { copperMakes } from "../rules/copper-goods.js";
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
const BREAD = { thing: "basketOfBread", load: "breadBasket", size: 0.9 };
// Bundles are stacked: how many along the boat and across it, the distances between them, and how they are turned.
const bundles = (thing, along, across, apart, turn = 0) => ({
  thing,
  load: thing,
  size: 0.85,
  stack: { along, across, apart, turn },
});
const POTS = bundles("potBasket", 3, 1, [0.25, 0.2, 0.17]);
const CLOTH = bundles("linenBale", 3, 1, [0.18, 0.2, 0.125]);
const ROLLS = bundles("papyrusRolls", 4, 1, [0.13, 0.2, 0.105], Math.PI / 2);
const SPEARS = bundles("spearBundle", 1, 3, [0.4, 0.08, 0.05]);
const GOLD = bundles("goldBag", 3, 2, [0.15, 0.14, 0.09]);
const FROM_COPPER = {
  homes: bundles("bowlStack", 3, 2, [0.16, 0.16, 0.1]),
  tools: bundles("adzeBundle", 1, 3, [0.36, 0.08, 0.055]),
};
const TRADES = [
  ["looms", () => CLOTH],
  ["scrolls", () => ROLLS],
  ["smithy", () => SPEARS],
  ["crafts", () => FROM_COPPER[copperMakes()] || POTS], // the doors of temples stay where they are
  ["refine", () => GOLD],
];

// A city without such a trade sends pots and bread.
function sentFrom(index, month) {
  const made = TRADES.filter(([trade]) => crewsOf(trade).some((crew) => crew.city === index)).map(
    ([, goods]) => goods(),
  );
  const all = made.length ? made : [POTS, BREAD];
  return all[(index + month) % all.length];
}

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

// Row after row, and then the next layer on top.
function inStack(i, { along, across, apart: [step, beside, high] }) {
  const layer = i % (along * across);
  return [
    ((layer % along) - (along - 1) / 2) * step,
    (Math.floor(layer / along) - (across - 1) / 2) * beside,
    Math.floor(i / (along * across)) * high,
  ];
}

function drawBoat({ x, z, turn, bob, size: far = 1 }, pieces, { thing, size, stack }) {
  const y = waterTop() + bob;
  putThing("goodsBoat", x, y, z, turn, SIZE * far);
  for (let i = 0; i < pieces; i++) {
    const [lengthwise, sideways, up] = stack
      ? inStack(i, stack)
      : [((i % 5) - 2) * 0.115, (Math.floor(i / 5) - 1) * 0.11, 0];
    const along = (lengthwise + 0.03) * far;
    const across = sideways * far;
    putThing(
      thing,
      x + Math.sin(turn) * along + Math.cos(turn) * across,
      y + (DECK + up) * far,
      z + Math.cos(turn) * along - Math.sin(turn) * across,
      stack ? turn + stack.turn : i,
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

function piles(quay, index, kind, goesBack, ashore, aboard, taken) {
  const pile = ({ thing, size, stack }, many, along) => {
    for (let i = 0; i < many; i++) {
      if (stack) {
        const [side, back, up] = inStack(i, stack);
        const [x, z] = [quay.pile.x + along + side, quay.pile.z + back];
        putThing(thing, x, standingHeight(x, z) - 0.02 + up, z, stack.turn + Math.PI / 2, size);
        continue;
      }
      const x = quay.pile.x + along + (i % 3) * 0.15 - 0.15;
      const z = quay.pile.z + (Math.floor(i / 3) % 3) * 0.14 - 0.12;
      const higher = Math.floor(i / 9);
      putThing(thing, x + higher * 0.05, standingHeight(x, z) - 0.02 + higher * 0.11, z, i * 1.7, size);
    }
  };
  pile(kind, Math.max(Math.min(ashore, 4), ashore - taken), 0);
  pile(goesBack, SENT - aboard, 0.56);
}

// Three men between the deck and the bank, one behind the other.
function carriers(index, quay, number, now, kind, goesBack, y) {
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
        load: at.back ? undefined : loadingShip ? goesBack.load : kind.load,
      });
    }
  }
}

export function animateGoodsBoat(index, time, number, taken) {
  const quay = quayOf(index);
  const { month, age } = workAt(quay.boat.x);
  const kind = kindOf(index, month);
  const goesBack = sentFrom(index, month);
  const now = { ...cargoProgress(age), time };
  const bob = Math.sin(time * 1.3 + index) * 0.012;
  const arriving = clamp(age / ARRIVES, 0, 1);
  const place = { ...pathOf(index, quay, arriving, false), bob };
  const y = waterTop() + bob;
  const pieces = now.loading > 0 ? now.aboard : BROUGHT - now.ashore;
  drawBoat(place, pieces, now.loading > 0 ? goesBack : kind);
  if (arriving < 1) {
    const gone = pathOf(index, quay, arriving, true);
    drawBoat({ ...gone, bob }, SENT, sentFrom(index, month - 1));
  }
  if (!quay.dry) {
    return;
  }
  piles(quay, index, kind, goesBack, now.ashore, now.aboard, taken);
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
    carriers(index, quay, number, now, kind, goesBack, y);
  }
  // He writes down every basket.
  const looksAt = Math.atan2(quay.boat.x - quay.pile.x, quay.boat.z - quay.pile.z);
  const job = now.done || arriving < 1 ? "watch" : "count";
  drawAtWork(quay.pile.x - 0.42, quay.pile.z, looksAt, job, number + 4, time * 3 + unevenness(index, 4) * 9, {
    look: manLook(number + 4),
    eases: true,
  });
}
