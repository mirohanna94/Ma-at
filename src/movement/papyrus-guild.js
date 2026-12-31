// A papyrus makers' guild has a yard of its own by the houses of its city. The reeds are cut on the river bank and packed into
// baskets there, and people carry those to the yard, where the guild makes the papyrus. Later the empty baskets go back.
import { COUNTRY, drawScene, drawSmall } from "../art/small-scenes.js";
import { cityCovers } from "../art/great-city.js";
import { putThing } from "../art/river-life-models.js";
import { quayOf } from "../daily-life/goods-boat.js";
import { middleOf, placeFor } from "../daily-life/places.js";
import { clamp } from "../lib/maths.js";
import { RIVER_END, riverZ, VIEW_MIN_X } from "../map/geography.js";
import { riverHalfWidth } from "../map/river-shape.js";
import { isDry } from "../map/waters.js";
import { state } from "../rules/state.js";
import { bankOf, moveBankWork, put, work } from "./bank-work.js";
import { measured, onPath } from "./caravans.js";
import { rollPapyrus, ROLLS_BY_SKILL } from "./papyrus-rolls.js";
import { A_MONTH, drySheets, layAndPress, REEDS, reedBed } from "./papyrus-work.js";
import { workAt } from "./river-clock.js";
import {
  drawAtWork,
  drawCarrier,
  drawWalking,
  landShows,
  peopleShow,
  standingHeight,
} from "./river-people.js";
import { blockedAround, wayBetween } from "./town-ways.js";

const FIRST_PERSON = 61000; // tells these people apart from everybody else
const NAME = "papyrusGuild";
const SIZES = [
  { halfWide: 1.8, halfDeep: 1.6 },
  { halfWide: 1.7, halfDeep: 1.2 },
];
const FOR_THE_AWNING = 1.5;
const FROM_THE_QUAY = 1.4;
const FURTHEST = 9; // from the houses
const ALONG_THE_BANK = [-0.65, -0.3, 0, 0.3, 0.65];
const FROM_THE_BANK = 1.7; // or the walk would be too short to see

// ---- Where ----

const waiting = []; // the guilds at work in this frame: { place, index }
const known = new Map(); // crew → { bank, yard, way, turn }

/** Whether a guild sees to the papyrus here, so that nobody has to make it on the bank. */
export function guildTakesOver(place, { step }, index) {
  if (step < 3) {
    known.delete(place.id);
    moveBankWork(place, null);
    return false;
  }
  waiting.push({ place, index });
  return !!known.get(place.id)?.yard;
}

// Everybody on the bank stands around the water's edge, and is drawn as small as people are out in the country.
const edgeOf = (place, x = place.x) => ({ ...place, x, z: riverZ(x) + place.side * riverHalfWidth(x) });
const onTheMap = ({ x, z, side }, [along, away]) => [x + along * COUNTRY, z + side * away * COUNTRY];

function wayTo(bank, yard) {
  const from = onTheMap(bank, [0.3, 1.5]);
  const to = [
    yard.x + clamp(from[0] - yard.x, -1, 1) * yard.halfWide * COUNTRY,
    yard.z + clamp(from[1] - yard.z, -1, 1) * yard.halfDeep * COUNTRY,
  ];
  const middle = { x: (from[0] + to[0]) / 2, z: (from[1] + to[1]) / 2 };
  return wayBetween(from, to, blockedAround(middle, [NAME + yard.city])) ?? measured([from, to]);
}

// The nearest open piece of the river's edge outside the houses.
function bankFor(place, keptClear) {
  const middle = middleOf(place.city);
  const first = Math.sign(place.x - middle.x) || 1;
  const quay = quayOf(place.city).boat.x;
  const free = (x) => {
    const { z } = edgeOf(place, x);
    return (
      x > VIEW_MIN_X &&
      x < RIVER_END - 1 &&
      Math.abs(x - quay) > FROM_THE_QUAY &&
      !keptClear({ x, z, side: place.side, except: place }) &&
      ALONG_THE_BANK.every((dx) =>
        [0.15, 0.6].every((dz) => {
          const [px, pz] = [x + dx, edgeOf(place, x + dx).z + place.side * dz];
          return isDry(px, pz, 0.15) && !cityCovers(px, pz, 0.06);
        }),
      )
    );
  };
  for (let far = 1.5; far < (middle.reach ?? 0) + FURTHEST; far += 0.3) {
    const x = [first, -first].map((way) => middle.x + way * far).find(free);
    if (x !== undefined) {
      return edgeOf(place, x);
    }
  }
  return null;
}

const staysDry = (from, to) =>
  Array.from({ length: 13 }, (_, i) => i / 12).every((share) =>
    isDry(from.x + (to.x - from.x) * share, from.z + (to.z - from.z) * share, 0.1),
  );

// The yard is as near to the houses as it can be, on the side where the reeds are cut.
function yardFor(place, bank, keptClear) {
  const middle = middleOf(place.city);
  const way = Math.sign(bank.x - middle.x);
  let houses = Math.abs(bank.x - middle.x);
  while (houses > 0.5 && !cityCovers(middle.x + way * houses, middle.z)) {
    houses -= 0.2;
  }
  const from = { x: way * houses, z: 0 };
  const scene = placeFor(NAME, place.city, SIZES, from, (spot) => {
    const near = Math.hypot(spot.x - bank.x, spot.z - bank.z) < FROM_THE_BANK;
    return near || !staysDry(bank, spot) || keptClear({ ...spot, except: place });
  });
  return scene && { ...place, ...scene };
}

function lookForRoom(place, keptClear) {
  const last = known.get(place.id);
  if (last?.turn === state.turn && last.yard && last.city === place.city) {
    return last;
  }
  const bank = bankFor(place, keptClear);
  const yard = bank && yardFor(place, bank, keptClear);
  const found = { bank, yard, way: yard && wayTo(bank, yard), turn: state.turn, city: place.city };
  known.set(place.id, found);
  // The fields and the herds make way for them there, and no longer where people without a guild would work.
  moveBankWork(place, yard ? bank.x : null);
  return found;
}

// ---- The baskets ----

const BASKETS = 8;
const IN_THE_FIRST_MONTH = 5; // the others are brought in the second
const CARRIERS = 4;
const PACE = 0.3; // over the map in a second
const BENDS = 1.1; // seconds to pick a basket up, or to put it down
const REACH = 0.27;
const HANDS = { out: 0.21, up: 0.33 };
const byTheRiver = (n) => [-1.15 + n * 0.33, 1.02];
const inTheYard = (n) => [1.32 + (n % 2) * 0.3, -0.62 + Math.floor(n / 2) * 0.32];

const smooth = (share) => share * share * (3 - 2 * share);
const mix = (from, to, share) => from + (to - from) * share;

// `full` goes from 0 to 1. Drawn at a place on the map.
function drawBasket(x, y, z, turn, full) {
  putThing("reedBasket", x, y, z, turn);
  if (full > 0.04) {
    putThing("cutReeds", x, y + 0.03, z, turn, [0.55 + full * 0.45, full, 0.55 + full * 0.45]);
  }
}

const towards = (from, to, far) => {
  const long = Math.hypot(to[0] - from[0], to[1] - from[1]) || 1;
  return [from[0] + ((to[0] - from[0]) / long) * far, from[1] + ((to[1] - from[1]) / long) * far];
};

// How long somebody takes over the way there, and how often one can set off so that all of them are kept busy.
function rhythmOf(way) {
  const walk = way.length / PACE + 1.5;
  return { walk, every: Math.max(6.5, (2 * (walk + BENDS)) / CARRIERS + 0.4) };
}

/**
 * Baskets `first` to `last` go along the way one after another, or back if `home`. `from` and `to` say where each of them stands
 * on the map, and `full` how full it is. The first is picked up after `begins` seconds. All of them are drawn, wherever they are.
 */
function carryBaskets(age, { way, home, first, last, from, to, full, begins, number, time }) {
  const { walk, every } = rhythmOf(way);
  const middle = home ? [...way.points].reverse() : way.points;
  const picksAt = (n) => begins + (n - first) * every;
  const tripOf = (n) => {
    const [source, goal] = [from(n), to(n)];
    const standsFirst = towards(source, middle[0], REACH * COUNTRY);
    const standsLast = towards(goal, middle.at(-1), REACH * COUNTRY);
    return { source, goal, path: measured([standsFirst, ...middle, standsLast]), picks: picksAt(n) };
  };
  const lies = ([x, z]) => [x, standingHeight(x, z) + 0.02, z];
  const inHands = (x, z, turn) => [
    x + Math.sin(turn) * HANDS.out * COUNTRY,
    standingHeight(x, z) + HANDS.up,
    z + Math.cos(turn) * HANDS.out * COUNTRY,
  ];
  const between = (one, other, share) => one.map((value, i) => mix(value, other[i], smooth(share)));
  const looks = (one, other) => Math.atan2(other[0] - one[0], other[1] - one[1]);

  for (let n = first; n <= last; n++) {
    const since = age - picksAt(n);
    if (since < BENDS / 2) {
      drawBasket(...lies(from(n)), n, full(n));
    } else if (since >= BENDS * 1.5 + walk) {
      drawBasket(...lies(to(n)), n, full(n));
    }
  }
  for (let who = 0; who < CARRIERS; who++) {
    const mine = [];
    for (let n = first + who; n <= last; n += CARRIERS) {
      mine.push(n);
    }
    const person = number + who;
    const n = mine.findLast((one) => age >= picksAt(one));
    const next = mine.find((one) => age < picksAt(one));
    if (n === undefined && next === undefined) {
      continue;
    }
    const { source, goal, path, picks } = tripOf(n ?? next);
    const since = age - picks;
    const [start, end] = [path.points[0], path.points.at(-1)];
    const walks = (share, back) => {
      const walked = path.length * share;
      const at = onPath(path, back ? path.length - walked : walked);
      const [dx, dz] = back ? [-at.dx, -at.dz] : [at.dx, at.dz];
      const turn = Math.atan2(dx, dz);
      const load = back ? undefined : "inHands";
      drawWalking(at.x, at.z, turn, walked, person, { load, group: back ? person + 40 : person });
      return [at.x, at.z, turn];
    };
    const stoops = (spot, turn, share) =>
      drawAtWork(spot[0], spot[1], turn, "stoop", person, share * 100, { eases: true, still: true });
    if (n === undefined) {
      drawAtWork(...start, looks(start, source), who % 2 ? "watch" : "talk", person, time * 3 + who * 2);
    } else if (since < BENDS) {
      const turn = looks(start, source);
      stoops(start, turn, since / BENDS);
      if (since >= BENDS / 2) {
        const lifted = between(lies(source), inHands(...start, turn), (since * 2) / BENDS - 1);
        drawBasket(...lifted, n, full(n));
      }
    } else if (since < BENDS + walk) {
      const [x, z, turn] = walks((since - BENDS) / walk);
      drawBasket(...inHands(x, z, turn), turn, full(n));
    } else if (since < BENDS * 2 + walk) {
      const turn = looks(end, goal);
      const share = (since - BENDS - walk) / BENDS;
      stoops(end, turn, share);
      if (share < 0.5) {
        drawBasket(...between(inHands(...end, turn), lies(goal), share * 2), n, full(n));
      }
    } else if (since < BENDS * 2 + walk * 2 && !(home && next === undefined)) {
      walks((since - BENDS * 2 - walk) / walk, true);
    } else {
      const spot = home && next === undefined ? end : start;
      drawAtWork(
        ...spot,
        looks(spot, home ? goal : source),
        who % 2 ? "sit" : "talk",
        person,
        time * 3 + who * 2,
      );
    }
  }
}

// ---- The bank ----

const CUT_FIRST = 9; // clumps in the first month
const FIRST_BASKET = 9; // seconds until it's full
const NEXT_BASKETS = 5;

function cutters(bank, number, time, cut) {
  const beat = time * 3 + number;
  const next = Math.min(6, Math.floor(cut) % 7);
  for (const [i, along] of [next * 0.4 - 1.15, ((next + 3) % 7) * 0.4 - 1.15].entries()) {
    const [x, z] = bankOf(bank, along);
    drawAtWork(x, z, bank.side > 0 ? Math.PI : 0, "sickle", number + i, beat + i * 2, { of: "reed" });
  }
}

// The reeds that were cut are carried up from the water and packed.
function packers(bank, number, time, n) {
  const [along, away] = byTheRiver(n);
  drawCarrier(bankOf(bank, along + 0.35), onBank(bank, along + 0.22, away - 0.22), number, time, "sheaf");
  work(bank, along - 0.05, away + 0.32, [0, -1], "mould", number + 1, time * 3);
}
const onBank = ({ x, z, side }, along, away) => [x + along, z + side * away];

function bankInMonth(month, { bank, way }, number, time, age) {
  const { every } = rhythmOf(way);
  const packing = Math.max(0, Math.floor((age - (month === 1 ? FIRST_BASKET : NEXT_BASKETS)) / every) + 1);
  drawScene(bank, () => {
    if (month === 1) {
      const cut = clamp(age / (FIRST_BASKET + IN_THE_FIRST_MONTH * every), 0, 1) * CUT_FIRST;
      reedBed(bank, cut, 1, time);
      cutters(bank, number, time, cut);
      packers(bank, number + 2, time, Math.min(IN_THE_FIRST_MONTH, packing));
    } else if (month === 2) {
      const left = BASKETS - IN_THE_FIRST_MONTH;
      const share = clamp(age / (NEXT_BASKETS + left * every), 0, 1);
      reedBed(bank, CUT_FIRST + share * (REEDS - CUT_FIRST), 1, time);
      if (share < 1) {
        cutters(bank, number, time, CUT_FIRST + share * (REEDS - CUT_FIRST));
        packers(bank, number + 2, time, Math.min(BASKETS - 1, IN_THE_FIRST_MONTH + packing));
      }
    } else {
      reedBed(bank, month === 3 ? CUT_FIRST : 0, month === 3 ? 0.55 : 0.8, time);
    }
  });
}

// ---- The yard ----

const PRESSES = 6;
const FIRST_SHARE = 0.34; // of the reeds that is made up in the first month
const LONGER = 1.5; // in the second month they go on for as long as this, next to an ordinary month's work
const SHEETS = { sheets: 24, torn: 0 };

// How much of the reeds has been laid in strips.
function reedsUsed(month, age, way) {
  if (month > 2) {
    return 1;
  }
  const { walk } = rhythmOf(way);
  return month === 1
    ? FIRST_SHARE * clamp((age - FIRST_BASKET - walk - BENDS * 2) / A_MONTH, 0, 1)
    : mix(FIRST_SHARE, 1, clamp(age / (A_MONTH * LONGER), 0, 1));
}

function yardInMonth(month, yard, number, time, age, used) {
  const beat = time * 3 + number;
  const done = clamp(age / A_MONTH, 0.05, 1);
  drawScene(yard, () => {
    if (yard.halfDeep > FOR_THE_AWNING) {
      // Always on the far side, so that it hides nobody. The master sits in its shade.
      const behind = -yard.side * 1.3;
      put("papyrusAwning", yard, -0.1, behind);
      work(
        yard,
        -0.35,
        behind + yard.side * 0.12,
        [0, yard.side],
        month === 4 ? "write" : "sit",
        number + 10,
        beat,
      );
    }
    if (month <= 2) {
      layAndPress(yard, number, beat, used, PRESSES);
    } else if (month === 3) {
      drySheets(yard, number, time, done, SHEETS);
    } else {
      rollPapyrus(yard, number, age, time, { ...ROLLS_BY_SKILL[3], stacks: true });
    }
  });
}

// ---- All of it ----

function drawGuild({ place, index }, time, keptClear) {
  if (![place.x, middleOf(place.city).x].some(landShows)) {
    return;
  }
  const now = lookForRoom(place, keptClear);
  const { bank, yard, way } = now;
  if (!yard || (!peopleShow(bank.x, 6) && !peopleShow(yard.x, 6))) {
    return;
  }
  const { month, age } = workAt(place.x);
  const number = FIRST_PERSON + index * 40;
  const own = time + index * 7;
  const used = reedsUsed(month, age, way);
  bankInMonth(month, now, number, own, age);
  yardInMonth(month, yard, number + 10, own, age, used);

  const { every } = rhythmOf(way);
  const [river, city] = [(n) => onTheMap(bank, byTheRiver(n)), (n) => onTheMap(yard, inTheYard(n))];
  const packed = (first, begins) => (n) => clamp(1 + (age - begins - (n - first) * every) / every, 0, 1);
  const left = (n) => 1 - clamp(used * BASKETS - n, 0, 1);
  const stands = (spot, n, full) => {
    const [x, z] = spot(n);
    drawBasket(x, standingHeight(x, z) + 0.02, z, n, full);
  };
  const carried = { way, number: number + 30, time: own };
  drawSmall(() => {
    if (month === 1) {
      const full = packed(0, FIRST_BASKET);
      for (let n = IN_THE_FIRST_MONTH; n < BASKETS; n++) {
        stands(river, n, 0);
      }
      carryBaskets(age, {
        ...carried,
        ...{ first: 0, last: IN_THE_FIRST_MONTH - 1, from: river, to: city, begins: FIRST_BASKET },
        full: (n) => Math.min(full(n), left(n)),
      });
    } else if (month === 2) {
      const full = packed(IN_THE_FIRST_MONTH, NEXT_BASKETS);
      for (let n = 0; n < IN_THE_FIRST_MONTH; n++) {
        stands(city, n, left(n));
      }
      carryBaskets(age, {
        ...carried,
        ...{ first: IN_THE_FIRST_MONTH, last: BASKETS - 1, from: river, to: city, begins: NEXT_BASKETS },
        full: (n) => Math.min(full(n), left(n)),
      });
    } else if (month === 3) {
      const home = { home: true, first: 0, last: BASKETS - 1, from: city, to: river, begins: 4 };
      carryBaskets(age, { ...carried, ...home, full: () => 0 });
    } else {
      for (let n = 0; n < BASKETS; n++) {
        stands(river, n, 0);
      }
    }
  });
}

export function animatePapyrusGuilds(time, keptClear) {
  for (const guild of waiting.splice(0)) {
    drawGuild(guild, time, keptClear);
  }
}
