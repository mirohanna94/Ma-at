// Feluccas: the small boats of the river people. Fishermen need some of them, and the rest carry whatever isn't too much for
// them. They are built five at a time, they wear out, and somebody has to decide to mend them. One headman speaks for
// everybody on the river. What he says is in src/events/headman.js, and what a season does is in feluccas-season.js.
//
// Every number that might need changing is at the top.
import { CITY_SPOTS } from "../map/geography.js";
import { journeysWithSails, linenForSail } from "../guilds/benefits.js";
import { papyrus } from "./papyrus.js";
import { pick, randInt, random, rollTraits } from "./random.js";
import { state } from "./state.js";

const AT_FIRST = 20;
export const FISHING = 10; // how many the fishermen need for themselves
export const CARRIES = 0.3; // each of them, in a season
const WEIGHT = { papyrus: 0.5, linen: 0.5 }; // for one of it. Everything else is 1
export const BATCH = { feluccas: 5, acacia: 4, papyrus: 2, linen: 1 };
export const HIRE = 1; // gold, for the fishermen's own feluccas for one season
export const GIFT = { gold: 2, feluccas: 3 }; // the headman has some built for himself
export const A_YEAR = 3; // seasons that they stay sound after they were mended
const MEND = { acacia: 0.05, linen: 0.025 }; // for each felucca
export const MEND_FOR_GOLD = 1;
const SINKS = 0.15; // how likely it is in a month that one sinks, for each season they've waited beyond a year
const MOST_SINKS = 0.6;

const LOVES = 80; // from here on he mends them himself
const SILENT = 30; // below this he says nothing
const GRUFF = 2; // on the slider from gentle to harsh

export const round = (number) => Math.round(number * 10) / 10;
const clampLove = (love) => Math.max(0, Math.min(100, love));
const weightOf = (thing) => WEIGHT[thing] ?? 1;

// Missing in games saved before feluccas were counted, and until one of them first carries something.
export function feluccas() {
  return (state.feluccas ??= {
    n: AT_FIRST,
    mended: state.turn,
    head: { love: randInt(38, 66), tr: rollTraits() },
  });
}
export const feluccasKnown = () => !!state.feluccas;

// ---- What they can carry ----

const hiredNow = (turn) => feluccas().hired === turn;
const carrying = (turn) => {
  const { n } = feluccas();
  return hiredNow(turn) ? n : Math.max(0, n - FISHING);
};
// How many of the fishermen are out on the water, from 0 to 1. While their boats carry goods, or once the boats are gone,
// nobody fishes. Only looks, so that drawing the map never starts the count or throws dice.
export function shareFishing() {
  if (!state.feluccas) {
    return 1;
  }
  return hiredNow(state.turn) ? 0 : Math.min(1, state.feluccas.n / FISHING);
}
export const spareFeluccas = () => Math.max(0, feluccas().n - FISHING);

// Goods set off when a season has ended, so what was hired this season carries them at the start of the next.
export function roomLeft() {
  const { sent } = feluccas();
  return Math.max(
    0,
    carrying(state.turn) * CARRIES * journeysWithSails() - (sent?.turn === state.turn ? sent.n : 0),
  );
}

// How much of this they take. A few things aren't worth a journey, unless they are all there is.
export function takeAboard(thing, amount) {
  const store = feluccas();
  const fits = Math.min(amount, round(roomLeft() / weightOf(thing)));
  if (fits < Math.min(0.5, amount)) {
    return 0;
  }
  const before = store.sent?.turn === state.turn ? store.sent.n : 0;
  store.sent = { turn: state.turn, n: round(before + fits * weightOf(thing)) };
  return fits;
}
// Something else takes it after all, before they've left.
export function takeAshore(thing, amount) {
  const { sent } = feluccas();
  if (sent?.turn === state.turn) {
    sent.n = Math.max(0, round(sent.n - amount * weightOf(thing)));
  }
}
// How many of them it takes to carry this.
export const needed = (thing, amount) => Math.max(1, Math.ceil(round((amount * weightOf(thing)) / CARRIES)));

// ---- More of them ----

const stock = (thing) => (thing === "papyrus" ? papyrus().n : state[thing] || 0);
function take(thing, amount) {
  if (thing === "papyrus") {
    papyrus().n = round(papyrus().n - amount);
  } else {
    state[thing] = round(state[thing] - amount);
  }
}
const WOOD = ["acacia", "papyrus", "linen"];

export const canBuildFeluccas = () =>
  !feluccas().making && WOOD.every((thing) => stock(thing) >= BATCH[thing]);
export function buildFeluccas() {
  if (canBuildFeluccas()) {
    WOOD.forEach((thing) => take(thing, BATCH[thing]));
    feluccas().making = { turn: state.turn + 1, n: BATCH.feluccas };
  }
}
export const inStore = () => Object.fromEntries(WOOD.map((thing) => [thing, stock(thing)]));

export const canHire = () => state.gold >= HIRE && !hiredNow(state.turn + 1);
export function hireFishermen() {
  if (canHire()) {
    state.gold -= HIRE;
    feluccas().hired = state.turn + 1;
  }
}
export const areHired = () => hiredNow(state.turn + 1);

export const canGive = () => state.gold >= GIFT.gold && !feluccas().given;
export function giveGold() {
  if (canGive()) {
    state.gold -= GIFT.gold;
    feluccas().given = state.turn + 1;
    likes(5);
  }
}

// ---- Wear ----

export const mendingTakes = () => ({
  acacia: Math.max(0.5, round(feluccas().n * MEND.acacia)),
  linen: round(linenForSail(Math.max(0.3, round(feluccas().n * MEND.linen)))),
});
export const sinceMended = () => state.turn - feluccas().mended;
export const needMending = () => sinceMended() >= A_YEAR;
export const mendedThisYear = () => sinceMended() < A_YEAR;

export const canMend = () => {
  const { acacia, linen } = mendingTakes();
  return stock("acacia") >= acacia && stock("linen") >= linen;
};
export function mendFeluccas() {
  const { acacia, linen } = mendingTakes();
  take("acacia", acacia);
  take("linen", linen);
  soundAgain();
}
export const canPayForMending = () => state.gold >= MEND_FOR_GOLD;
export function payForMending() {
  state.gold -= MEND_FOR_GOLD;
  soundAgain();
}
export function soundAgain() {
  const store = feluccas();
  store.mended = state.turn;
  delete store.asked;
  delete store.clue;
}

export const chanceThatOneSinks = () => Math.min(MOST_SINKS, Math.max(0, sinceMended() - A_YEAR) * SINKS);

const nearestCity = (x) =>
  CITY_SPOTS.reduce(
    (best, spot, city) => (Math.abs(spot.x - x) < Math.abs(CITY_SPOTS[best].x - x) ? city : best),
    0,
  );

// Once a month. Old feluccas go down one at a time, and what was on board is lost with them. `whereIs` tells where a load has
// got to. Gives back the loads that are still on their way.
export function feluccasPassMonth(loads, whereIs) {
  if (!state.feluccas || feluccas().n < 1 || random() >= chanceThatOneSinks()) {
    return loads;
  }
  const store = feluccas();
  const underWay = loads.filter((load) => load.by === "felucca");
  const load = underWay.length ? pick(underWay) : null;
  const lost = load ? Math.min(load.n, round(CARRIES / weightOf(load.metal))) : 0;
  const near = load ? nearestCity(whereIs(load)) : randInt(0, CITY_SPOTS.length - 1);
  store.n--;
  store.gone = (store.gone || 0) + 1; // since the last season ended
  const news = (store.news ??= { count: 0, dead: 0, near, lost, thing: load?.metal ?? null });
  news.count++;
  news.dead += randInt(0, 2);
  if (!load) {
    return loads;
  }
  load.n = round(load.n - lost);
  return loads.filter((other) => other.n > 0);
}

// ---- The headman ----

export const headman = () => feluccas().head;
export function likes(change) {
  headman().love = clampLove(headman().love + change);
}
export const isGruff = () => headman().tr[1] >= GRUFF;

// What he does once the feluccas need mending. How he speaks is his nature, and whether he speaks is what he thinks of you.
export function attitude() {
  const { love, silenced } = headman();
  if (love >= LOVES) {
    return "loves";
  }
  if (silenced || love < SILENT) {
    return "silent";
  }
  return isGruff() ? "rude" : "kind";
}

export function anotherHeadman() {
  feluccas().head = { love: randInt(35, 55), tr: rollTraits() };
}
// He judges an heir partly by what came before.
export function forgivesHalf() {
  headman().love = headman().love * 0.55 + 22;
  delete headman().silenced;
}
