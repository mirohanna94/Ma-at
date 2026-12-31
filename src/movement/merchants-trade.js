// The merchants' yard on the bank: what the thriving guilds have left over comes in by boat, is bargained for, and goes out again to
// be sold abroad. Every load is carried by hand, from the boat to the stack and from the stack to the boat, so nothing comes or
// goes by itself. If no other guild has anything to sell, they only have their own linen, and there's less of it.
import { groundHeight } from "../art/ground.js";
import { putThing } from "../art/river-life-models.js";
import { asHigh, COUNTRY, inTheScene } from "../art/small-scenes.js";
import { hasExtra, makers } from "../guilds/sold-abroad.js";
import { clamp } from "../lib/maths.js";
import { riverZ } from "../map/geography.js";
import { riverHalfWidth } from "../map/river-shape.js";
import { at, put, work } from "./bank-work.js";
import { carryOneByOne } from "./one-by-one.js";
import { standingHeight, waterTop } from "./river-people.js";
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
// Where they wait before they carry, and rest after it: in the yard, and beside the water, along the bank and away from it.
const IN_THE_YARD = [
  [1.45, -0.2],
  [1.8, -0.25],
  [1.4, -0.7],
  [1.75, -0.75],
  [2.2, -0.4],
  [2.5, -0.55],
  [-0.3, -0.3],
  [-0.65, -0.45],
];
const BY_THE_WATER = [
  [-1.8, 1],
  [-1.45, 1.15],
  [1.45, 1.1],
  [1.8, 0.95],
  [-0.95, 1.7],
  [-0.6, 1.8],
  [1.3, 1.9],
  [1.65, 1.8],
];
const LOADS = 8;
const OWN_LOADS = 4;
const IN_A_ROW = 4;
const BOAT = 0.55; // along the bank
const ASHORE = 0.6;
const AFLOAT = 0.2; // from the bank to the middle of the boat
const DECK = 0.09;
const FROM_THE_BANK = 0.6; // how far they lean over
const LAYER = 0.13;
const WALKS = 0.55; // as in one-by-one.js
const BENDING = 2; // seconds, to pick something up and put it down
const DONE_BY = 44;

const sizeOf = (name) => SIZES[name] ?? 1;

function waresNow() {
  const names = makers()
    .filter(hasExtra)
    .map(({ trade }) => WARES[trade]);
  return names.length
    ? Array.from({ length: LOADS }, (_, n) => names[n % names.length])
    : Array(OWN_LOADS).fill("linenBale");
}

const stacked = (place) => (n) =>
  at(place, 0.1 + (n % IN_A_ROW) * 0.3, 0.85 + Math.floor(n / IN_A_ROW) * 0.27);

// Where load number n lies in the boat, or on the ground beside the water where there's no room for one. The yard is drawn small,
// around its own middle, and the river isn't: so the places at the water are worked out on the land, and turned into the yard's own.
function boatFor(place, time) {
  const x = goodsBoat("guild", place, BOAT * COUNTRY);
  const slot = (n) => ((n % IN_A_ROW) - 1.5) * 0.23;
  if (x === null) {
    return (n, layer) => {
      const bank = place.x + (BOAT + slot(n) * 1.3) * COUNTRY;
      const lies = inTheScene([bank, riverZ(bank) + place.side * (riverHalfWidth(bank) + ASHORE)]);
      return [...lies, 0.02 + layer * LAYER];
    };
  }
  // The boat lies along the bank, which isn't straight.
  const edge = (where) => riverZ(where) + place.side * riverHalfWidth(where);
  const bends = Math.atan(edge(x + 0.5) - edge(x - 0.5));
  const [boatX, boatZ] = inTheScene([x, edge(x) - (place.side * AFLOAT) / Math.cos(bends)]);
  const y = asHigh(boatX, boatZ, waterTop() + Math.sin(time * 1.3) * 0.006);
  putThing("canoe", boatX, y, boatZ, Math.PI / 2 - bends, [1.6, 1.3, 1.6]);
  return (n, layer) => {
    const [lieX, lieZ] = [boatX + slot(n) * Math.cos(bends), boatZ + slot(n) * Math.sin(bends)];
    return [lieX, lieZ, y + DECK + layer * LAYER - standingHeight(lieX, lieZ)];
  };
}

const inTheYard = (place) => (person) => at(place, ...IN_THE_YARD[person]);
const byTheWater = (place) => (person) => {
  const [along, away] = BY_THE_WATER[person];
  const x = place.x + (BOAT + along) * COUNTRY;
  return inTheScene([x, riverZ(x) + place.side * (riverHalfWidth(x) + away * COUNTRY)]);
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
  rests: (person) => RESTS[person % RESTS.length],
  thing: (n) => things[n],
  size: (n) => sizeOf(things[n]),
});

// The top ones come out first.
function unload(place, things, number, time, age) {
  const lies = boatFor(place, time);
  const top = layerOf(things.length - 1);
  carryOneByOne(age, {
    ...load(place, things, number, lies),
    from: (n) => lies(n, top - layerOf(n)),
    to: stacked(place),
    waitsAt: byTheWater(place),
    restsAt: inTheYard(place),
    reach: { from: FROM_THE_BANK },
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
    boatFor(place, time);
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
    const things = waresNow();
    const lies = boatFor(place, time);
    carryOneByOne(age, {
      ...load(place, things, number, lies),
      from: stacked(place),
      to: (n) => lies(n, layerOf(n)),
      waitsAt: inTheYard(place),
      restsAt: byTheWater(place),
      reach: { to: FROM_THE_BANK },
    });
    put("scales", place, -0.6, 0.35);
    work(place, -0.6, 0.75, [0, -1], "write", number + 8, time * 3 + number);
  },
  (place, number, time, age) => {
    const beat = time * 3 + number;
    const count = clamp(waresNow().length, OWN_LOADS, LOADS);
    const things = Array.from({ length: count }, (_, n) => FROM_ABROAD[n % FROM_ABROAD.length]);
    unload(place, things, number, time, age);
    work(place, -0.45, 0.95, [1, 0], "write", number + 8, beat);
  },
];
