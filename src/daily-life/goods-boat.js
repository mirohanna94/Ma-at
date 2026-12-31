// A boat that brings goods to a city. Each month another one comes in beside the dock. Two of its crew carry everything
// ashore and put it down, the farthest place first, while a scribe counts. Two porters take it from there to the market
// (porters.js). Then the crew loads the boat with what the city sends away, and sits down to eat. What goes away is what the
// city's own trades have made, packed as they packed it (src/movement/packing.js).
import { cityCovers, STREET_LEVEL } from "../art/great-city.js";
import { cityModels } from "../art/city-models.js";
import { putInPlace, putThing } from "../art/river-life-models.js";
import { asHigh, COUNTRY, onTheLand, sceneSize } from "../art/small-scenes.js";
import { clamp, lerp } from "../lib/maths.js";
import { riverZ } from "../map/geography.js";
import { unevenness } from "../map/land-spots.js";
import { crewsOf } from "../rules/city-crews.js";
import { copperMakes } from "../rules/copper-goods.js";
import { manLook, workerLook } from "../movement/looks.js";
import { turnBetween } from "../movement/noticing.js";
import { workAt } from "../movement/river-clock.js";
import { mooredAt } from "../movement/moorings.js";
import { hullSize, passes } from "../movement/river-traffic.js";
import { measured, onPath } from "../movement/caravans.js";
import { PICKED_UP_AT, PUT_DOWN_AT } from "../movement/poses.js";
import { drawAtWork, drawWalking, peopleShow, standingHeight, waterTop } from "../movement/river-people.js";

const SIZE = 0.46;
const DECK = 0.36 * SIZE;
const BESIDE_THE_DOCK = 1.62;
const COMES_FROM = 6;
export const ARRIVES = 12; // seconds
const ALONGSIDE = 0.3; // the share of that in which a boat only moves towards the bank, or away from it
const SAILS_OUT = 2.4; // from the bank

const MEN = 2;
const PICKS = 1.5; // seconds for each part of the work
const WALKS = 2.7;
const PUTS = 1.5;
const TRIP = PICKS + WALKS + PUTS + WALKS;
const EACH = TRIP / MEN;
export const BROUGHT = 12;
const SENT = 9;
export const REACH = 0.27; // how far in front of somebody a thing is put down

// What comes, by the month, and what goes back.
export const CARGOES = [
  { thing: "carriedJar", load: "carriedJar", size: 1 },
  { thing: "grainBasket", load: "grainBasket", size: 1 },
  { thing: "fruitBasket", load: "fruitBasket", size: 1 },
];
const BREAD = { thing: "breadBasket", load: "breadBasket", size: 1 };
// Bundles are stacked: how many along the boat and across it, the distances between them, and how they are turned.
const bundles = (thing, along, across, apart, turn = 0) => ({
  thing,
  load: thing,
  size: 1,
  stack: { along, across, apart: apart.map((far) => far * 1.14), turn },
});
const POTS = bundles("potBasket", 3, 1, [0.25, 0.2, 0.17]);
const CLOTH = bundles("linenBale", 3, 1, [0.18, 0.2, 0.125]);
const ROLLS = bundles("papyrusRolls", 4, 1, [0.13, 0.2, 0.105], Math.PI / 2);
const SPEARS = bundles("spearBundle", 1, 3, [0.4, 0.08, 0.05]);
const GOLD = bundles("goldBag", 3, 2, [0.15, 0.14, 0.09]);
const FROM_COPPER = {
  homes: bundles("bowlStack", 3, 2, [0.16, 0.16, 0.1]),
  abroad: bundles("bowlStack", 3, 2, [0.16, 0.16, 0.1]),
  tools: bundles("adzeBundle", 1, 3, [0.36, 0.08, 0.055]),
};
export const ALL_BUNDLES = [POTS, CLOTH, ROLLS, SPEARS, GOLD, ...Object.values(FROM_COPPER), BREAD];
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

const FOOT = 0.24; // from the goods on the bank to the end of the plank
const PLANKS = Array.from({ length: 22 }, (_, i) => 0.6 + i * 0.1); // how far the goods may lie from the boat
const [LONG, WIDE] = hullSize("felucca", SIZE * COUNTRY);

// How high somebody stands here on the map, on the bank or on the quay of a city, and the same for a place in the scene.
const floorAt = (x, z) => (cityCovers(x, z) ? STREET_LEVEL : standingHeight(x, z));
const bankAt = (x, z) => asHigh(x, z, floorAt(...onTheLand([x, z])));

// Where the boat lies, and where its goods are put on the bank.
export function quayOf(index) {
  const { x, z } = cityModels[index];
  const side = z > riverZ(x) ? 1 : -1;
  const { season } = workAt(x);
  const boatX = x + BESIDE_THE_DOCK;
  const pileX = x + 1.12;
  const boat = { x: boatX, z: riverZ(boatX) + side * mooredAt(boatX, side, WIDE, season) };
  // The scene is drawn smaller around the boat, so what lies on its bank has to be further away for that. Whoever comes off
  // the plank steps onto dry land.
  const isDry = (away) => {
    const x = boatX + (pileX - boatX) * COUNTRY;
    return floorAt(x, boat.z + side * (away - FOOT) * COUNTRY) > waterTop() + 0.06;
  };
  const away = PLANKS.find(isDry);
  return { side, season, boat, pile: { x: pileX, z: boat.z + side * (away ?? PLANKS[0]) }, dry: !!away };
}

// What has been moved, this many seconds after the month began. Loading follows in the same rhythm as unloading.
export function cargoProgress(age) {
  const working = age - ARRIVES - 1;
  const moved = (after) => Math.floor((working - after) / EACH) + 1;
  const pickedUp = moved(PICKS * PICKED_UP_AT);
  const putDown = moved(PICKS + WALKS + PUTS * PUT_DOWN_AT);
  return {
    working,
    offTheBoat: clamp(pickedUp, 0, BROUGHT),
    ashore: clamp(putDown, 0, BROUGHT),
    offTheBank: clamp(pickedUp - BROUGHT, 0, SENT),
    aboard: clamp(putDown - BROUGHT, 0, SENT),
    done: working > (BROUGHT + SENT - 1) * EACH + TRIP + 1,
  };
}

export const kindOf = (index, month) => CARGOES[(index + month) % CARGOES.length];

// Row after row, and then the next layer on top.
function inStack(i, { along, across, apart: [step, beside, high] }) {
  const layer = i % (along * across);
  return [
    ((layer % along) - (along - 1) / 2) * step,
    (Math.floor(layer / along) - (across - 1) / 2) * beside,
    Math.floor(i / (along * across)) * high,
  ];
}

// ---- Where each piece lies: on the boat from its middle, and on the bank from the middle of the goods ----

const ROW = 3;
const FAR_END = 0.3; // of the deck, away from the plank
const GOES_AWAY = 0.9; // along the bank, from what came to what is sent
const rows = (many, place) =>
  Array.from({ length: many }, (_, i) => ({
    ...place(Math.floor(i / ROW), (i % ROW) - 1),
    up: 0,
    turn: i * 1.7,
  }));

// In the order in which they are taken: the ones nearest to the plank go first.
const CARGO_ABOARD = rows(BROUGHT, (row, across) => ({
  x: FAR_END - row * 0.115,
  z: across * 0.11,
})).reverse();
// The farthest from the plank come first, so that nobody has to climb over the others. `z` is away from the river.
const CARGO_ASHORE = rows(BROUGHT, (row, across) => ({ x: -0.38 + row * 0.145, z: 0.15 - across * 0.15 }));
export const cargoSpot = (quay, i) => ({
  x: quay.pile.x + CARGO_ASHORE[i].x,
  z: quay.pile.z + quay.side * CARGO_ASHORE[i].z,
});

// Which pieces of a stack to put down first: the far end, from the bottom to the top.
function loadedAboard({ stack }) {
  if (!stack) {
    return rows(SENT, (row, across) => ({ x: FAR_END - row * 0.115, z: across * 0.11 }));
  }
  return Array.from({ length: SENT }, (_, i) => inStack(i, stack))
    .map(([along, across, up]) => ({ x: 0.1 - along, z: across, up, turn: stack.turn - Math.PI / 2 }))
    .sort((one, other) => other.x - one.x || one.up - other.up || one.z - other.z);
}
// In the order in which they are taken: from the top, or from the side of the river.
function waitingAshore({ stack }) {
  if (!stack) {
    return rows(SENT, (row, across) => ({ x: GOES_AWAY + across * 0.15, z: row * 0.14 }));
  }
  return Array.from({ length: SENT }, (_, i) => inStack(i, stack))
    .map(([along, back, up]) => ({ x: GOES_AWAY + along, z: back, up, turn: stack.turn + Math.PI / 2 }))
    .reverse();
}

// How high something on board is on the map, this high above her keel in the scene.
const onBoard = (bob, up) => waterTop() + bob + up * sceneSize();

function drawBoat({ x, z, turn, bob, size: far = 1 }, pieces, { thing, size }) {
  putThing("goodsBoat", x, asHigh(x, z, onBoard(bob, 0)), z, turn, SIZE * far);
  const heading = turn + Math.PI / 2; // 0 when it lies along the bank
  const [cos, sin] = [Math.cos(heading) * far, Math.sin(heading) * far];
  for (const piece of pieces) {
    const atX = x + piece.x * cos + piece.z * sin;
    const atZ = z + piece.z * cos - piece.x * sin;
    putThing(
      thing,
      atX,
      asHigh(atX, atZ, onBoard(bob, (DECK + piece.up) * far)),
      atZ,
      piece.turn + heading,
      size * 0.85 * far,
    );
  }
}

function drawAshore(quay, pieces, { thing, size }, share = 1) {
  if (share < 0.02) {
    return;
  }
  for (const piece of pieces) {
    const [x, z] = [quay.pile.x + piece.x, quay.pile.z + quay.side * piece.z];
    putThing(thing, x, bankAt(x, z) - 0.02 + piece.up, z, piece.turn, size * share);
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
  const from = mooredAt(quay.boat.x, quay.side, WIDE, quay.season) - out * SAILS_OUT;
  const z = riverZ(x) + quay.side * from;
  const slope = riverZ(x + 0.1) - riverZ(x - 0.1);
  // It is far enough away to grow small.
  const size = leaving ? 1 - clamp((share - 0.88) / 0.12, 0, 1) * 0.99 : 1;
  return { x, z, turn: -Math.PI / 2 - Math.atan(slope * 5), size };
}

// ---- The two who carry ----

const plankOf = (quay) => quay.boat.x - 0.24;
const LANE = 0.18; // from the middle: they pass each other on the plank

// Where somebody stands to pick up piece `n` or put it down: all that came, and then all that is sent away.
function standsAt(quay, n, puts, goesBack) {
  const { side, boat, pile } = quay;
  const comes = n < BROUGHT;
  const onDeck = comes !== puts;
  const piece = comes
    ? (puts ? CARGO_ASHORE : CARGO_ABOARD)[n]
    : (puts ? loadedAboard(goesBack) : waitingAshore(goesBack))[n - BROUGHT];
  if (onDeck) {
    return { onDeck, x: boat.x + piece.x - REACH, z: boat.z + piece.z, turn: Math.PI / 2, up: piece.up };
  }
  const [x, z] = [pile.x + piece.x, pile.z + side * piece.z];
  return comes
    ? { onDeck, x: x + REACH, z, turn: -Math.PI / 2, up: 0 }
    : { onDeck, x, z: z - side * REACH, turn: side > 0 ? 0 : Math.PI, up: piece.up };
}

const ABOARD = [-0.31, -0.6]; // where they are while the boat moves
const waitsAboard = (quay, man) => ({
  onDeck: true,
  x: quay.boat.x + ABOARD[man],
  z: quay.boat.z,
  turn: Math.PI / 2,
});
const restsAt = (quay, man) => ({
  onDeck: false,
  x: quay.pile.x + 0.02 + man * 0.36,
  z: quay.pile.z + quay.side * 0.78,
  turn: man ? -0.9 : 0.9,
});

// `share` of the way between two of those places, over the plank if one is on the boat and the other isn't.
function walks(quay, from, to, share, deckHigh) {
  const points = [[from.x, from.z]];
  const lane = plankOf(quay) + (to.onDeck ? LANE : -LANE);
  const deckEnd = [lane, quay.boat.z + quay.side * 0.06];
  const foot = [lane, quay.pile.z - quay.side * FOOT];
  const crosses = from.onDeck !== to.onDeck;
  if (crosses) {
    points.push(...(from.onDeck ? [deckEnd, foot] : [foot, deckEnd]));
  }
  points.push([to.x, to.z]);
  const way = measured(points);
  const walked = way.length * share;
  const at = onPath(way, walked);
  const [ahead, behind] = [onPath(way, walked + 0.07), onPath(way, walked - 0.07)];
  const ground = bankAt(at.x, at.z);
  const ashore = clamp((at.z - deckEnd[1]) / (foot[1] - deckEnd[1]), 0, 1);
  const y = !crosses
    ? from.onDeck
      ? asHigh(at.x, at.z, deckHigh)
      : ground
    : ashore === 1
      ? ground
      : asHigh(at.x, at.z, lerp(deckHigh, floorAt(...onTheLand(foot)), ashore));
  return { x: at.x, z: at.z, y, walked, turn: Math.atan2(ahead.x - behind.x, ahead.z - behind.z) };
}

// What one of them is doing: { doing, piece, share, from, to }.
export function crewAt(quay, man, working, goesBack) {
  const all = BROUGHT + SENT;
  const mine = working - man * EACH;
  const n = Math.floor(mine / TRIP) * MEN + man;
  const place = (piece, puts) => standsAt(quay, piece, puts, goesBack);
  if (mine < 0) {
    // He comes from the front of the boat when the first man has gone.
    const share = clamp(1 + mine / 1.6, 0, 1);
    return { doing: share ? "walk" : "wait", from: waitsAboard(quay, man), to: place(man, false), share };
  }
  if (n >= all) {
    const last = n - MEN * (Math.floor((n - all) / MEN) + 1);
    const since = working - (last * EACH + PICKS + WALKS + PUTS);
    const share = clamp(since / (WALKS * 1.4), 0, 1);
    return { doing: share < 1 ? "walk" : "rest", from: place(last, true), to: restsAt(quay, man), share };
  }
  const into = mine - Math.floor(mine / TRIP) * TRIP;
  const [from, to] = [place(n, false), place(n, true)];
  if (into < PICKS) {
    return { doing: "pickUp", piece: n, from, share: into / PICKS };
  }
  if (into < PICKS + WALKS) {
    return { doing: "walk", piece: n, from, to, share: (into - PICKS) / WALKS };
  }
  if (into < PICKS + WALKS + PUTS) {
    return { doing: "putDown", piece: n, from: to, share: (into - PICKS - WALKS) / PUTS };
  }
  const next = n + MEN < all ? place(n + MEN, false) : restsAt(quay, man);
  const seconds = n + MEN < all ? WALKS : WALKS * 1.4;
  return { doing: "walk", from: to, to: next, share: (into - PICKS - WALKS - PUTS) / seconds };
}

const turns = new Map(); // number → { turn, time }
export function turnsSlowly(number, turn, time) {
  const last = turns.get(number);
  const passed = last ? clamp(time - last.time, 0, 1) : 1;
  const now = last ? turnBetween(last.turn, turn, 1 - Math.exp(-passed * 9)) : turn;
  turns.set(number, { turn: now, time });
  return now;
}

function drawCrew(quay, number, now, kind, goesBack, deckHigh) {
  for (let man = 0; man < MEN; man++) {
    const at = crewAt(quay, man, now.working, goesBack);
    const who = number + man;
    const look = workerLook(who);
    const load = at.piece === undefined ? undefined : (at.piece < BROUGHT ? kind : goesBack).load;
    if (at.doing === "walk") {
      const place = walks(quay, at.from, at.to, at.share, deckHigh);
      const turn = turnsSlowly(who, place.turn, now.time);
      drawWalking(place.x, place.z, turn, place.walked, who, { look, y: place.y, load });
      continue;
    }
    const { x, z, turn, onDeck, up } = at.from;
    const facing = turnsSlowly(who, at.doing === "rest" ? at.to.turn : turn, now.time);
    if (at.doing === "rest") {
      const job = (Math.floor(now.time / 9) + man) % 3 ? "eat" : man ? "drink" : "laughSitting";
      drawAtWork(at.to.x, at.to.z, facing, job, who, now.time * 3 + man * 5, {
        look,
        y: bankAt(at.to.x, at.to.z),
        eases: true,
      });
      continue;
    }
    const works = at.doing !== "wait";
    const job = works ? `${at.doing}:${load}:${up.toFixed(2)}` : "watch";
    drawAtWork(x, z, facing, job, who, works ? at.share : now.time * 3, {
      look,
      y: onDeck ? asHigh(x, z, deckHigh) : bankAt(x, z),
      still: true,
      eases: !works,
    });
  }
}

// Whoever else sails there keeps off.
function makesWay(name, { x, z }) {
  const [atX, atZ] = onTheLand([x, z]);
  passes(name, atX, atZ - riverZ(atX), LONG, WIDE, 0);
}

// They steer the boat in, or away.
function drawSailing(place, number, time, deckHigh) {
  const heading = place.turn + Math.PI / 2;
  for (let man = 0; man < MEN; man++) {
    const x = place.x + ABOARD[man] * Math.cos(heading) * place.size;
    const z = place.z - ABOARD[man] * Math.sin(heading) * place.size;
    drawAtWork(x, z, place.turn, man ? "watch" : "punt", number + man, time * 3 + man, {
      look: workerLook(number + man),
      y: asHigh(x, z, deckHigh),
      still: true,
    });
  }
}

// From the deck to the bank, however high that is above it.
const PLANK_LONG = 0.72;
function drawPlank(quay, deckHigh) {
  const x = plankOf(quay);
  const [atX, deckZ] = onTheLand([x, quay.boat.z + quay.side * 0.02]);
  const [, footZ] = onTheLand([x, quay.pile.z - quay.side * (FOOT - 0.06)]);
  const footHigh = floorAt(atX, footZ) - 0.02;
  const rise = Math.atan2(footHigh - deckHigh, Math.abs(footZ - deckZ));
  const long = Math.hypot(footHigh - deckHigh, footZ - deckZ) / PLANK_LONG;
  const size = sceneSize();
  const middle = (footHigh + deckHigh) / 2 - 0.03 * size;
  putInPlace("gangplank", atX, middle, (deckZ + footZ) / 2, 0, [2.6 * size, size, long], -quay.side * rise);
}

// `porters` says how many pieces of this month have been taken to the market, and how many were left from the last one.
export function animateGoodsBoat(index, time, number, porters) {
  const quay = quayOf(index);
  const { month, age } = workAt(quay.boat.x);
  const kind = kindOf(index, month);
  const goesBack = sentFrom(index, month);
  const now = { ...cargoProgress(age), time };
  const bob = Math.sin(time * 1.3 + index) * 0.012;
  const arriving = clamp(age / ARRIVES, 0, 1);
  const place = { ...pathOf(index, quay, arriving, false), bob };
  const deckHigh = onBoard(bob, DECK);
  const brings = now.offTheBoat < BROUGHT;
  if (arriving < 1) {
    makesWay("goods boat " + index, place);
  }
  drawBoat(
    place,
    brings ? CARGO_ABOARD.slice(now.offTheBoat) : loadedAboard(goesBack).slice(0, now.aboard),
    brings ? kind : goesBack,
  );
  if (arriving < 1) {
    const gone = pathOf(index, quay, arriving, true);
    const took = sentFrom(index, month - 1);
    makesWay("last goods boat " + index, gone);
    drawBoat({ ...gone, bob }, loadedAboard(took), took);
  }
  if (!quay.dry) {
    return;
  }
  drawAshore(quay, CARGO_ASHORE.slice(porters.taken, now.ashore), kind);
  // What nobody came for last month is cleared away while the next boat comes in.
  drawAshore(
    quay,
    CARGO_ASHORE.slice(porters.before, porters.ashoreBefore),
    kindOf(index, month - 1),
    1 - age / 4,
  );
  drawAshore(quay, waitingAshore(goesBack).slice(now.offTheBank), goesBack, clamp(age / 4, 0, 1));
  if (arriving === 1) {
    drawPlank(quay, deckHigh);
  }
  if (!peopleShow(quay.boat.x, 3)) {
    return;
  }
  if (arriving < 1) {
    drawSailing(place, number, time, deckHigh);
  } else {
    drawCrew(quay, number, now, kind, goesBack, deckHigh);
  }
  // He writes down every basket.
  const [scribeX, scribeZ] = [quay.pile.x + 0.52, quay.pile.z + quay.side * 0.52];
  const looksAt = Math.atan2(quay.boat.x - 0.5 - scribeX, quay.boat.z - scribeZ);
  const job = now.done || arriving < 1 ? "foldedArms" : "count";
  drawAtWork(scribeX, scribeZ, looksAt, job, number + 4, time * 3 + unevenness(index, 4) * 9, {
    look: manLook(number + 4),
    y: bankAt(scribeX, scribeZ),
    eases: true,
  });
}
