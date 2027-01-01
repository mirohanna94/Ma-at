// The merchants' yard on the bank: what the thriving guilds have left over comes in by boat, is bargained for, and goes out again to
// be sold abroad. Every load is carried by hand, from the boat to the stack and from the stack to the boat, so nothing comes or
// goes by itself. If no other guild has anything to sell, they only have their own linen, and there's less of it.
import { groundHeight } from "../art/ground.js";
import { MERCHANT_DECK } from "../art/merchant-boat.js";
import { putThing } from "../art/river-life-models.js";
import { asHigh, COUNTRY, inTheScene, onTheLand } from "../art/small-scenes.js";
import { BANK_TOP } from "../art/water.js";
import { hasExtra, makers } from "../guilds/sold-abroad.js";
import { clamp, lerp } from "../lib/maths.js";
import { riverZ } from "../map/geography.js";
import { riverHalfWidth } from "../map/river-shape.js";
import { at, put, work } from "./bank-work.js";
import { boatman } from "./boatman.js";
import { carryOneByOne, tripsOf } from "./one-by-one.js";
import { drawAtWork, standingHeight, waterTop } from "./river-people.js";
import { goodsBoat } from "./river-traffic.js";

const WARES = {
  weavers: "linenBale",
  winemakers: "pot",
  papyrusmakers: "papyrusRolls",
  smiths: "bowlStack",
};
const FROM_ABROAD = ["planks", "pot", "goldBar"];
const SIZES = { planks: 0.55, goldBar: 1.2, bowlStack: 1.3 };
const RESTS = ["talk", "talk", "sit", "sit", "talk", "watch", "sit", "sit"];
// Where they rest when they have carried it all, in the yard, and beside the water, along the bank and away from it. The first
// to be done goes furthest, and the first to begin waits nearest, so that nobody has to walk through anybody else.
const IN_THE_YARD = [
  [2.65, -1],
  [2.3, -1.05],
  [2.9, -0.55],
  [2.55, -0.45],
  [2.05, -0.75],
  [1.75, -0.8],
  [2.2, -0.25],
  [1.85, -0.2],
];
const BY_THE_WATER = [
  [2.9, 1.7],
  [2.55, 1.75],
  [2.6, 1],
  [2.25, 1.1],
  [1.55, 1.75],
  [1.2, 1.85],
  [1.7, 1],
  [1.35, 1.1],
];
const waitsFirst = (spots) => (person) => spots(IN_THE_YARD.length - 1 - person);
const LOADS = 8;
const OWN_LOADS = 4;
const IN_A_ROW = 4;
const BOATMANS = 9; // his number, after the eight who carry and the one who writes
const BOAT = 0.55; // along the bank
const ASHORE = 0.12; // from the water, where there's no boat
const AFLOAT = 0.44; // from the bank to the middle of the boat
const BOARDS = { from: 0.3, to: -0.24 }; // the landing, seen from where the bank begins
// In the boat, from her middle towards the landing: where somebody stands, where the goods are, and where he rests under the awning.
const BOATMAN = 0.17;
const CARGO = -0.17;
const IN_THE_SHADE = [-0.84, -0.02];
const STEP = 0.14; // how far the step in front of the landing reaches, where the land is lower than the rim of the bank
const WAY_BACK = 0.8; // along the bank, beside those who load
const LANE = 0.27; // between two people who load side by side
const LAYER = 0.13;
const WALKS = 0.55; // as in one-by-one.js
const BENDING = 2; // seconds, to pick something up and put it down
const DONE_BY = 44;
const EACH = 2.1; // seconds between two of them, so that whoever is in the boat keeps up

const sizeOf = (name) => SIZES[name] ?? 1;

function waresNow() {
  const names = makers()
    .filter(hasExtra)
    .map(({ trade }) => WARES[trade]);
  return names.length
    ? Array.from({ length: LOADS }, (_, n) => names[n % names.length])
    : Array(OWN_LOADS).fill("linenBale");
}

// They begin on the side where they come from, and with the row behind, so that nobody steps over what's already there.
const placeInRow = (n) => n % IN_A_ROW;
const stacked = (place) => (n) =>
  at(place, 0.85 - placeInRow(n) * 0.3, 1.12 - Math.floor(n / IN_A_ROW) * 0.27);
// What they fetch they begin with at the other end, so that whoever comes doesn't cross the way of whoever goes.
const otherEnd = (n) => n + IN_A_ROW - 1 - 2 * placeInRow(n);
// And the row in front is the first to go.
const frontFirst = (count) => (n) => otherEnd((n + count - IN_A_ROW) % count);

// The place where they load and unload. The yard is drawn small, around its own middle, and the river isn't: so everything here is
// worked out on the land, and turned into the yard's own. A landing of boards goes from the bank to the boat, because the bank falls
// straight down to the water. Where there's no room for a boat, everything is stacked on the bank.
const isLand = (x, z) => groundHeight(x, z) > waterTop() - 0.1;
function quayOf(place, time) {
  const berth = goodsBoat("guild", place, BOAT * COUNTRY);
  const x = berth ?? place.x + BOAT * COUNTRY;
  const edge = (where, out = 0) => riverZ(where) + place.side * (riverHalfWidth(where) + out);
  const begins = (where) => {
    let out = 0;
    while (out < 0.6 && !isLand(where, edge(where, out))) {
      out += 0.02;
    }
    return out;
  };
  const shore = Math.max(...[-0.6, 0, 0.6].map((aside) => begins(x + aside)));
  const bends = Math.atan(edge(x + 0.5) - edge(x - 0.5));
  const [cos, sin] = [Math.cos(bends), Math.sin(bends)];
  const start = edge(x, shore);
  // `along` the bank in the yard's own measure, and `away` from the water on the land.
  const spot = (along, away) => [
    x + along * COUNTRY * cos - place.side * away * sin,
    start + along * COUNTRY * sin + place.side * away * cos,
  ];
  const at = (along, away) => inTheScene(spot(along, away));
  const ground = groundHeight(...spot(0, BOARDS.from + STEP));
  const top = Math.max(ground, BANK_TOP) + 0.02;
  const heightAt = (sceneX, sceneZ) => {
    const [landX, landZ] = onTheLand([sceneX, sceneZ]);
    const away = place.side * ((landZ - start) * cos - (landX - x) * sin);
    const onTheGround = asHigh(sceneX, sceneZ, standingHeight(landX, landZ));
    const up = berth === null ? 0 : clamp((BOARDS.from + STEP - away) / STEP, 0, 1);
    return up ? lerp(onTheGround, asHigh(sceneX, sceneZ, top), up) : onTheGround;
  };
  const slot = (n) => (1.5 - placeInRow(n)) * LANE;
  if (berth === null) {
    return {
      at,
      heightAt,
      lies: (n, layer) => {
        const [lieX, lieZ] = at(slot(n), ASHORE);
        const ground = asHigh(lieX, lieZ, standingHeight(...spot(slot(n), ASHORE)));
        return [lieX, lieZ, ground + layer * LAYER - standingHeight(lieX, lieZ)];
      },
      stands: (n) => at(slot(n), ASHORE + 0.11),
      wayBack: [at(WAY_BACK, ASHORE + 0.11)],
    };
  }
  drawLanding(at, bends, top, ground);
  const y = waterTop() + Math.sin(time * 1.3) * 0.006;
  const [boatX, boatZ] = at(0, -AFLOAT);
  putThing("merchantBoat", boatX, asHigh(boatX, boatZ, y), boatZ, Math.PI / 2 - bends);
  const deck = y + MERCHANT_DECK * COUNTRY;
  const up = (sceneX, sceneZ, high) => asHigh(sceneX, sceneZ, deck + high * COUNTRY);
  const onDeck = (along, across, high) => {
    const [sceneX, sceneZ] = at(along, -AFLOAT + across * COUNTRY);
    return [sceneX, sceneZ, up(sceneX, sceneZ, high)];
  };
  const [landX, landZ] = at(0, 0);
  const lies = (n, layer) => onDeck(slot(n), CARGO, layer * LAYER);
  return {
    at,
    heightAt,
    aboard: {
      spot: onDeck,
      up,
      slot,
      faces: Math.atan2(landX - boatX, landZ - boatZ),
      lane: BOATMAN,
      // He holds things out halfway between his own hands and those of whoever stands on the landing.
      raise: clamp((top - deck) / COUNTRY / 2, 0, 0.24),
      rests: IN_THE_SHADE,
    },
    lies,
    stands: (n) => at(slot(n), BOARDS.to + 0.05),
    past: (n) => at(slot(n), BOARDS.from + STEP),
    wayBack: [at(WAY_BACK, BOARDS.from + STEP), at(WAY_BACK, BOARDS.to + 0.05)],
  };
}

// Six boards side by side, on posts.
function drawLanding(at, bends, top, ground) {
  const long = (BOARDS.from - BOARDS.to) / COUNTRY;
  for (let i = 0; i < 6; i++) {
    const along = (i - 2) * LANE;
    const [x, z] = at(along, (BOARDS.from + BOARDS.to) / 2);
    putThing("gangplank", x, asHigh(x, z, top - 0.006), z, -bends, [(LANE * 0.96) / 0.14, 1, long / 0.72]);
    const [postX, postZ] = at(along, BOARDS.to + 0.02);
    putThing("darkPlank", postX, asHigh(postX, postZ, top) - 0.38, postZ, -bends, [0.045, 0.7, 0.045]);
  }
  if (top - ground > 0.04) {
    const [x, z] = at(LANE / 2, BOARDS.from + STEP / 2);
    const across = [STEP / COUNTRY / 0.14, 1, (LANE * 6) / 0.72];
    putThing("gangplank", x, asHigh(x, z, (top + ground) / 2), z, Math.PI / 2 - bends, across);
  }
}

const inTheYard = (place) => (person) => at(place, ...IN_THE_YARD[person]);
const byTheWater = (quay) => (person) => {
  const [along, away] = BY_THE_WATER[person];
  return quay.at(along, away * COUNTRY);
};

const layerOf = (n) => Math.floor(n / IN_A_ROW);
// Enough of them for the way to the water, so that they're done before the month is.
function carriersFor(place, count, lies) {
  const trip = (2 * Math.abs(at(place, 0, 1)[1] - lies(0, 0)[1])) / WALKS + BENDING;
  return clamp(Math.ceil((count * trip) / DONE_BY), 2, count);
}
const load = (place, things, number, lies) => ({
  count: things.length,
  people: carriersFor(place, things.length, lies),
  number,
  setsOff: (person) => person * EACH + layerOf(person) * 2.6, // when the row before has left
  rests: (person) => RESTS[person % RESTS.length],
  thing: (n) => things[n],
  size: (n) => sizeOf(things[n]),
});

// Those with empty hands walk round the others, so that they never meet.
const besideTheStacks = (place) => at(place, 1.35, 0.25);

// Whoever is in the boat hands the things over, or takes them. Without a boat there's nobody.
function carryOver(age, number, { aboard }, inTheBoat, unloads, options) {
  if (!aboard) {
    carryOneByOne(age, options);
    return;
  }
  const trips = tripsOf(options);
  const slot = (n) => aboard.slot(unloads ? otherEnd(n) : n);
  const man = boatman(age, trips, unloads, { ...aboard, slot, lies: inTheBoat }, number + BOATMANS);
  carryOneByOne(age, { ...options, trips, helps: { [unloads ? "from" : "to"]: man.thingAt } });
  man.draw();
}

// The top ones come out first.
function unload(place, things, number, time, age) {
  const quay = quayOf(place, time);
  const { lies, stands, past, wayBack, heightAt } = quay;
  const top = layerOf(things.length - 1);
  const inTheBoat = (n) => lies(otherEnd(n), top - layerOf(n));
  carryOver(age, number, quay, inTheBoat, true, {
    ...load(place, things, number, lies),
    from: inTheBoat,
    to: stacked(place),
    waitsAt: waitsFirst(byTheWater(quay)),
    restsAt: inTheYard(place),
    stands: { from: (n) => stands(otherEnd(n)) },
    past: past && { from: (n) => past(otherEnd(n)) },
    round: {
      comes: wayBack,
      back: [besideTheStacks(place), ...wayBack],
      leaves: [besideTheStacks(place)],
    },
    heightAt,
  });
}

const showStack = (place, things) =>
  things.forEach((name, n) => {
    const [x, z] = stacked(place)(n);
    putThing(name, x, groundHeight(x, z) + 0.02, z, 0, sizeOf(name));
  });

/** What they do in each of the four months. `age` is how many seconds of it have passed. */
export const merchantsAtWork = [
  (place, number, time, age) => {
    const beat = time * 3 + number;
    unload(place, waresNow(), number, time, age);
    work(place, -0.45, 0.95, [1, 0], "write", number + 8, beat);
  },
  (place, number, time) => {
    const beat = time * 3 + number;
    const things = waresNow();
    const { aboard } = quayOf(place, time);
    if (aboard) {
      const [x, z, y] = aboard.spot(...aboard.rests, 0);
      drawAtWork(x, z, aboard.faces, "sit", number + BOATMANS, beat, { y });
    }
    showStack(place, things);
    put("scales", place, 0, -0.1);
    [-0.85, 0.85].forEach((along, i) => {
      put("marketMat", place, along, -0.2);
      work(place, along, -0.65, [0, 1], "talk", number + i, beat + i * 2);
      work(place, along + 0.2, 0.35, [-0.2, -1], i ? "refuse" : "talk", number + 2 + i, beat + i * 4);
    });
    work(place, 0, 0.35, [0, -1], "watch", number + 4, beat);
  },
  (place, number, time, age) => {
    const wares = waresNow();
    const next = frontFirst(wares.length);
    const things = wares.map((_, n) => wares[next(n)]);
    const quay = quayOf(place, time);
    const { lies, stands, past, wayBack, heightAt } = quay;
    const toTheYard = [...wayBack].reverse();
    const inTheBoat = (n) => lies(n, layerOf(n));
    carryOver(age, number, quay, inTheBoat, false, {
      ...load(place, things, number, lies),
      from: (n) => stacked(place)(next(n)),
      to: inTheBoat,
      waitsAt: waitsFirst(inTheYard(place)),
      restsAt: byTheWater(quay),
      stands: { to: stands },
      past: { to: past },
      round: {
        comes: [besideTheStacks(place)],
        back: [...toTheYard, besideTheStacks(place)],
        leaves: toTheYard,
      },
      heightAt,
    });
    put("scales", place, -0.6, 0.35);
    work(place, -0.6, 0.75, [0, -1], "write", number + 8, time * 3 + number);
  },
  (place, number, time, age) => {
    const beat = time * 3 + number;
    const count = clamp(waresNow().length, OWN_LOADS, LOADS);
    const things = Array.from({ length: count }, (_, n) => FROM_ABROAD[placeInRow(n) % FROM_ABROAD.length]);
    unload(place, things, number, time, age);
    work(place, -0.45, 0.95, [1, 0], "write", number + 8, beat);
  },
];
