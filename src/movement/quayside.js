// A cedar boat is loaded where the goods are waiting. She comes from Memphis, ties up, and people carry everything on board on
// their heads. If the pharaoh changes what goes on her (src/rules/loading.js), they carry it off again, or bring something
// else. When the month is over she leaves (metal-boats.js).
import { putThing } from "../art/river-life-models.js";
import { underSail } from "../art/sails.js";
import { clamp, lerp } from "../lib/maths.js";
import { CITY_SPOTS, riverZ } from "../map/geography.js";
import { boatOf, sailIsTorn } from "../rules/boats.js";
import { CARGO, CEDAR, CEDAR_SIZE, lowWhenWorn, placeInHold, sizeAboard } from "./cargo.js";
import { beginLanding, land, TURNS_IN } from "./landing.js";
import { mooredAt } from "./moorings.js";
import { PERSON_SIZE } from "./people.js";
import { workAt } from "./river-clock.js";
import { drawAtWork, drawWalking, landShows, standingHeight, waterTop } from "./river-people.js";
import { berth, berthOf, headingOf, hullSize, passes, sail } from "./river-traffic.js";

const EAST = 1; // the mines are on this side
const HOME = CITY_SPOTS[1].x + 3.4; // where the cedar boats are tied up at Memphis (boatyard.js)
const SPEED = 4.5; // she's empty
const FAR = 4; // she may tie up this far from where the goods are
const EACH = 1.1; // seconds between one carrier and the next
const WALKS = 0.55;
const MOST_CARRIERS = 5;
const HEAD = 0.66 * PERSON_SIZE;
const SETTLES = 0.4; // seconds that something takes to be there once it has been brought

const sideAt = (x) => CITY_SPOTS.find((spot) => spot.x === x)?.s ?? EAST;
const [HALF, WIDE] = hullSize("cedarBoat", CEDAR_SIZE);

// `atOnce` when a game opens: she's there already, with everything on board.
export function startLoading(boat, id, atOnce) {
  const before = berthOf("moored " + id);
  boat.quay = {
    boat: id,
    from: boat.from,
    x: before?.x ?? boat.x,
    d: before?.d,
    aboard: [],
    ashore: [], // what was taken off her, and waits for somebody else to fetch it
    carriers: [],
    next: 0,
    atOnce,
  };
  if (!before && !atOnce) {
    boat.quay.x = HOME;
  }
}

export function moveQuay(quay, from) {
  Object.assign(quay, {
    from,
    tied: false,
    tying: undefined,
    lies: undefined,
    carriers: [],
    ashore: [],
    aboard: [],
  });
}

// She leaves with everything that belongs on her.
export const castOff = ({ x, d }) => ({ x, d, from: x });

const bankAt = (x, side) => mooredAt(x, side, WIDE, workAt(x).season);

function comes(quay, place, seconds) {
  const name = "quay of " + quay.boat;
  if (quay.tying !== undefined) {
    const ship = land(quay.tying, seconds);
    passes(name, ship.x, ship.d, HALF, WIDE, seconds);
    quay.tied = ship.done;
    quay.lies = ship.turn;
    return ship;
  }
  const left = place.x - quay.x;
  const ship = sail(name, {
    x: quay.x,
    d: quay.d,
    speed: (Math.sign(left) || 1) * SPEED,
    long: HALF,
    wide: WIDE,
    seconds,
  });
  quay.x = ship.x;
  quay.d = ship.d;
  quay.way = Math.sign(left) || quay.way || 1;
  if (Math.abs(place.x - ship.x) < TURNS_IN) {
    const from = { x: ship.x, d: ship.d, turn: headingOf(ship, quay.way) };
    quay.tying = beginLanding(from, place, ship.vx || SPEED / 2);
  }
  return ship;
}

const count = (things, thing) => things.filter((other) => other === thing).length;

// Sends the next person off with something, if there's still anything to change.
function sendCarrier(quay, wanted) {
  const { aboard, carriers } = quay;
  const coming = carriers.filter(({ out, done }) => !out && !done).map(({ thing }) => thing);
  const surplus = aboard.findLastIndex((thing) => count(aboard, thing) > count(wanted, thing));
  const missing = wanted.find((thing) => count(wanted, thing) > count(aboard, thing) + count(coming, thing));
  if (surplus >= 0) {
    const [thing] = aboard.splice(surplus, 1);
    carriers.push({ thing, out: true, seconds: 0, number: quay.next++ });
  } else if (missing) {
    const back = quay.ashore.indexOf(missing);
    if (back >= 0) {
      quay.ashore.splice(back, 1);
    }
    carriers.push({ thing: missing, seconds: 0, number: quay.next++ });
  }
}

const pilePlace = (index, side) => [
  ((index % 3) - 1) * 0.2,
  (Math.floor(index / 3) % 2) * 0.17 * side,
  Math.floor(index / 6) * 0.08,
];

function drawPile(things, x, z, side) {
  things.forEach((thing, index) => {
    const [along, away, up] = pilePlace(index, side);
    const [pileX, pileZ] = [x + along, z + away];
    putThing(CARGO[thing], pileX, standingHeight(pileX, pileZ) - 0.01 + up, pileZ, 0.1, sizeAboard(thing));
  });
}

// Walks between the pile and the boat, and back with empty hands.
function drawCarriers(quay, seconds, time, [pileX, pileZ], [deckX, deckZ], deckY, bankZ, id) {
  const far = Math.hypot(deckX - pileX, deckZ - pileZ);
  const walk = far / WALKS;
  for (const carrier of quay.carriers) {
    const { thing, out, number } = carrier;
    const before = carrier.seconds;
    carrier.seconds += seconds;
    // Out to the boat and back, or off the boat with something.
    const ending = out ? walk : walk * 2;
    if (!out && before < walk && carrier.seconds >= walk) {
      quay.aboard.push(thing);
      quay.settling = 0;
      carrier.done = true;
    }
    if (carrier.seconds >= ending) {
      if (out) {
        quay.ashore.push(thing);
      }
      carrier.gone = true;
      continue;
    }
    const towards = out
      ? 1 - carrier.seconds / walk
      : carrier.done
        ? 2 - carrier.seconds / walk
        : carrier.seconds / walk;
    const aside = ((number % 3) - 1) * 0.07 + (carrier.done ? 0.13 : 0);
    const x = lerp(pileX, deckX, towards) + aside;
    const z = lerp(pileZ, deckZ, towards);
    // Up the gangplank, from the bank to the deck.
    const up = clamp((z - bankZ) / (deckZ - bankZ), 0, 1);
    const y = lerp(standingHeight(x, up > 0 ? bankZ : z), deckY, up);
    const ahead = out || carrier.done ? -1 : 1;
    const turn = Math.atan2((deckX - pileX) * ahead, (deckZ - pileZ) * ahead);
    const holds = !carrier.done;
    drawWalking(x, z, turn, carrier.seconds * WALKS, 3900 + id * 40 + (number % 12), {
      y,
      load: holds ? "onHead" : undefined,
    });
    if (holds) {
      putThing(CARGO[thing], x, y + HEAD, z, turn, sizeAboard(thing) * 0.85);
    }
  }
  quay.carriers = quay.carriers.filter(({ gone }) => !gone);
  return time;
}

export function animateLoading(boat, seconds, time) {
  const { quay } = boat;
  const side = sideAt(quay.from);
  const d = bankAt(quay.from, side);
  const x =
    berth("quay " + quay.boat, { x: quay.from, side, half: HALF, wide: WIDE, d, far: FAR }) ?? quay.from;
  const place = { x, d: side * d };
  if (quay.atOnce) {
    Object.assign(quay, {
      ...place,
      tied: true,
      tying: beginLanding(place, place, SPEED),
      aboard: [...boat.pieces],
      atOnce: false,
    });
  }
  const ship = quay.tied ? { ...place, vx: 0, vd: 0 } : comes(quay, place, seconds);
  Object.assign(quay, { x: ship.x, d: ship.d });
  boat.x = ship.x;
  if (quay.tied) {
    quay.wait = (quay.wait ?? 0) - seconds;
    if (quay.wait <= 0 && quay.carriers.length < MOST_CARRIERS) {
      quay.wait = EACH;
      sendCarrier(quay, boat.pieces);
    }
  }
  if (!landShows(ship.x)) {
    return;
  }

  const id = quay.boat;
  const own = boatOf({ boat: id });
  const z = riverZ(ship.x) + ship.d;
  const y = waterTop() + Math.sin(time * 1.4 + id * 2) * 0.015 - lowWhenWorn(own);
  const turn = quay.lies ?? headingOf(ship, quay.way ?? 1);
  const comesAs = underSail(own && sailIsTorn(own) ? "cedarBoatTorn" : "cedarBoat", "quay of " + id);
  putThing(quay.tying === undefined ? comesAs : "cedarBoatTiedUp", ship.x, y, z, turn, CEDAR_SIZE);
  const [sin, cos] = [Math.sin(turn), Math.cos(turn)];
  quay.settling = Math.min(1, (quay.settling ?? 1) + seconds / SETTLES);
  quay.aboard.forEach((thing, index) => {
    const [across, forward, up] = placeInHold(index);
    const last = index === quay.aboard.length - 1 ? 0.6 + 0.4 * quay.settling : 1;
    putThing(
      CARGO[thing],
      ship.x + (across * cos + forward * sin) * CEDAR_SIZE,
      y + CEDAR.deck + up,
      z + (forward * cos - across * sin) * CEDAR_SIZE,
      turn + Math.PI / 2,
      sizeAboard(thing) * last,
    );
  });

  // What is waiting on the bank, and the people who carry it.
  const bankZ = riverZ(x) + side * (d + 0.5);
  const pile = [x - 0.55, riverZ(x) + side * (d + 1.25)];
  const waiting = boat.pieces.filter(
    (thing, index) =>
      count(boat.pieces.slice(0, index + 1), thing) >
      count(quay.aboard, thing) +
        quay.carriers.filter((carrier) => carrier.thing === thing && !carrier.out && !carrier.done).length,
  );
  drawPile(waiting, ...pile, side);
  drawPile(quay.ashore, pile[0] - 0.95, pile[1], side);
  drawAtWork(pile[0] - 0.45, pile[1] - side * 0.35, side > 0 ? 0.6 : 2.5, "write", 3890 + id, time * 3);
  if (!quay.tied) {
    return;
  }
  const deck = [x + 0.1, riverZ(x) + side * (d - WIDE * 0.6)];
  const deckY = y + CEDAR.deck;
  const shore = standingHeight(x, bankZ);
  const middle = (deck[1] + bankZ) / 2;
  const slope = Math.atan2((shore - deckY) * side, Math.abs(bankZ - deck[1]));
  const long = Math.hypot(bankZ - deck[1], shore - deckY);
  putThing("gangplank", x + 0.05, (shore + deckY) / 2 + 0.01, middle, 0, [1.6, 1, long / 0.72], -slope);
  drawCarriers(quay, seconds, time, pile, deck, deckY + 0.02, bankZ, id);
}
