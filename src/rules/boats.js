// Who carries goods between towns. A boat takes a month or two. With no room on any boat, donkeys take a season.
// Light things go by felucca if there's room (feluccas.js), and metal goes on the pharaoh's cedar boats first.
// Those also fetch the stone from Aswan (stone-boats.js). They're built from cedar and linen, and now and then one sinks. What people say about that is in src/events/boats.js.
//
// metals.js asks carryAway() for every load that sets off, and passes each month's loads through boatsPassMonth().
import { CITY_SPOTS, PALACE_QUAY_X } from "../map/geography.js";
import { boatsAreFaster, boatsSinkLess } from "../guilds/benefits.js";
import { isHeldUp } from "../guilds/harbours.js";
import { note } from "./chronicle.js";
import { CARRIES, feluccas, feluccasPassMonth, takeAboard } from "./feluccas.js";
import { pick, randInt, random } from "./random.js";
import { state } from "./state.js";
import { MONTHS } from "./time.js";
import { BOAT_NAMES, BOAT_NOTES } from "../text/boats.js";
import { CITIES } from "../text/cities.js";

export const TO_BUILD = { cedar: 4, linen: 2 };
const FELUCCAS_FIRST = ["papyrus", "linen", "acacia"];
const HOLDS = 10 * CARRIES; // as much as ten feluccas
const FAR = 30; // along the map. Further than this takes a month longer
export const FIRST_BOATS = [18]; // the father's one boat, and how many seasons old it is

const SINKS = 0.018; // for each month that a loaded boat is on the river
const FLOOD = 1.6; // times that, while the river is high
const OLD = 20; // seasons until a boat is twice as likely to sink
const CARELESS = 2; // times as likely while a captain who sails at night is still sailing
const MARKED = 0.6; // and with poles in the river to show where the sandbanks are
const PEACE = 6; // seasons after one has sunk before another can

const CREW = 12;

// A load goes to a city, or to the palace.
export const goalX = (to) => (to === "palace" ? PALACE_QUAY_X : CITY_SPOTS[to].x);
export const goalName = (to) => CITIES[to]?.n ?? "the palace";

// Missing in games saved before there were boats to count, and until something is first carried.
export function fleet() {
  if (!state.fleet) {
    state.fleet = { id: 0, boats: [], wrecks: [] };
    FIRST_BOATS.forEach((age) => launch(state.turn - age));
  }
  return state.fleet;
}
export const boatsKnown = () => !!state.fleet;

function launch(turn) {
  const { boats } = state.fleet;
  const free = BOAT_NAMES.filter(
    (name) => name !== state.fleet.lost && !boats.some((boat) => boat.n === name),
  );
  const boat = { id: ++state.fleet.id, n: pick(free.length ? free : BOAT_NAMES), built: turn };
  boats.push(boat);
  return boat;
}

const loadsNow = () => state.metals?.loads || [];
export const boatOf = (load) => state.fleet?.boats.find((boat) => boat.id === load.boat);
export const loadOf = (boat) => loadsNow().find((load) => load.boat === boat.id);
// She may carry several things at once.
export const loadsOn = (boat) => loadsNow().filter((load) => load.boat === boat.id);
// Until the first month has passed she's still tied up, and what is on her can be changed (loading.js).
export const notGoneYet = (load) => load.months === load.of;
const tenths = (number) => Math.round(number * 10) / 10;
export const roomOn = (boat) => tenths(HOLDS - loadsOn(boat).reduce((sum, { n }) => sum + n, 0));
export const freeBoats = () => fleet().boats.filter((boat) => !loadOf(boat));

// How many months of this season she needs for the goods that she set off with when it began.
export const monthsAway = (boat) => (boat.sent === state.turn ? boat.away : 0);

export const monthsByBoat = (from, to) => (Math.abs(goalX(to) - from) > FAR && !boatsAreFaster() ? 2 : 1);

// Who takes this amount, how many months they need, and how much of it is left for somebody else to take.
export function carryAway(thing, amount, from, to) {
  const months = monthsByBoat(from, to);
  const ways = [byCedarBoat, byFelucca];
  if (FELUCCAS_FIRST.includes(thing)) {
    ways.reverse();
  }
  ways.push(besideOtherGoods);
  for (const way of ways) {
    const taken = way(thing, amount, months, from, to);
    if (taken) {
      return { ...taken, left: Math.round((amount - taken.n) * 10) / 10, months };
    }
  }
  const store = fleet();
  feluccas().tight = state.turn;
  if (store.walked !== state.turn) {
    // It is said once, and not again while the donkeys go on walking.
    if (!(state.turn - store.walked <= 1)) {
      note(BOAT_NOTES.donkeys.replace("{thing}", thing).replace("{city}", goalName(to)));
    }
    store.walked = state.turn;
  }
  return { by: "donkey", n: amount, left: 0, months: MONTHS + months, turn: state.turn };
}

function byCedarBoat(thing, amount, months) {
  const [boat] = freeBoats();
  if (!boat) {
    return;
  }
  Object.assign(boat, { sent: state.turn, away: months });
  return { by: "boat", boat: boat.id, n: Math.min(amount, HOLDS) };
}
// When nothing else is free, a boat that hasn't left yet takes it along, if there's room beside what is on her already.
const isOnHerWay = (load, from, to) => {
  const way = Math.sign(goalX(load.to) - load.from);
  return (
    way === Math.sign(goalX(to) - from) &&
    (from - goalX(load.to)) * way < 0 &&
    (load.from - goalX(to)) * way < 0
  );
};
function besideOtherGoods(thing, amount, months, from, to) {
  const boat = fleet().boats.find(
    (one) =>
      loadOf(one) &&
      loadsOn(one).every((load) => notGoneYet(load) && isOnHerWay(load, from, to)) &&
      roomOn(one) >= Math.min(0.5, amount),
  );
  if (!boat) {
    return null;
  }
  boat.away = Math.max(boat.away, months);
  return { by: "boat", boat: boat.id, n: Math.min(amount, roomOn(boat)) };
}
function byFelucca(thing, amount) {
  const n = takeAboard(thing, amount);
  return n && { by: "felucca", n };
}

// Whether a load that is still on its way will be there before this season's work is done.
export const comesInTime = (load) => (load.by !== "donkey" || load.turn < state.turn) && !isHeldUp(load);

// ---- Building one ----

export const canBuild = () =>
  !fleet().building && Object.entries(TO_BUILD).every(([thing, amount]) => (state[thing] || 0) >= amount);

export function buildBoat() {
  if (canBuild()) {
    for (const thing in TO_BUILD) {
      state[thing] -= TO_BUILD[thing];
    }
    fleet().building = state.turn + 1;
  }
}

// As a season ends, after the turn has been counted.
export function boatsPassSeason() {
  if (state.fleet?.building <= state.turn) {
    delete state.fleet.building;
    note(BOAT_NOTES.built.replace("{boat}", launch(state.turn).n), "good");
  }
}

// ---- Losing one ----

export const seasonsOld = (boat) => state.turn - Math.max(boat.built, boat.mended ?? boat.built);

// Either wood mends her as well: a little cedar, or a good deal of acacia.
const WORN = 12; // seasons
export const TO_MEND = { cedar: 0.4, acacia: 2 };
export const isWorn = (boat) => seasonsOld(boat) >= WORN;
export const canMendWith = (wood) => (state[wood] || 0) >= TO_MEND[wood];
export function mendBoat(boat, wood) {
  if (canMendWith(wood)) {
    state[wood] = tenths(state[wood] - TO_MEND[wood]);
    boat.mended = state.turn;
    delete boat.warned;
  }
}

export function chanceOfSinking(boat) {
  const { careless, marked } = fleet();
  return (
    SINKS *
    (state.season === 0 ? FLOOD : 1) *
    (1 + seasonsOld(boat) / OLD) *
    (careless ? CARELESS : 1) *
    (marked ? MARKED : 1) *
    boatsSinkLess()
  );
}

export const whereIs = ({ from, to, of, months }) =>
  from + (goalX(to) - from) * Math.min(0.95, (of - months + 0.5) / of);

const nearestCity = (x) =>
  CITY_SPOTS.reduce(
    (best, spot, city) => (Math.abs(spot.x - x) < Math.abs(CITY_SPOTS[best].x - x) ? city : best),
    0,
  );

function whyItSank(boat) {
  const why = { river: 3, night: 2.5, old: Math.min(4, seasonsOld(boat) / 5) };
  let ticket = random() * (why.river + why.night + why.old);
  return Object.keys(why).find((cause) => (ticket -= why[cause]) < 0) || "river";
}

// `also` is whatever else was on board.
export function sink(load, boat, also = []) {
  const ours = fleet();
  const x = whereIs(load);
  ours.boats = ours.boats.filter((other) => other !== boat);
  ours.lost = boat.n;
  ours.calm = state.turn + PEACE;
  ours.wrecks = [
    ...ours.wrecks,
    { x, load: load.id, turn: state.turn, way: Math.sign(goalX(load.to) - load.from) || 1 },
  ].slice(-3);
  ours.news = {
    load: load.id,
    boat: boat.n,
    cause: whyItSank(boat),
    thing: load.metal,
    lost: load.n,
    ...(also.length ? { also: also.map(({ metal, n, to }) => ({ thing: metal, n, to })) } : {}),
    to: load.to,
    home: load.to in CITIES ? load.to : nearestCity(load.from), // where her crew live
    near: nearestCity(x),
    dead: randInt(2, 7),
    crew: CREW,
  };
  note(BOAT_NOTES.sank.replace("{boat}", boat.n).replace("{city}", CITIES[ours.news.near].n), "bad");
}

const PRECIOUS = ["gold", "copper", "acacia", "linen", "papyrus"];

// Once a month. Gives back the loads that are still on their way.
export function boatsPassMonth(loads) {
  const left = feluccasPassMonth(loads, whereIs);
  const gone = new Set();
  const asked = new Set();
  for (const load of left) {
    const boat = boatOf(load);
    if (!boat || asked.has(boat)) {
      continue;
    }
    asked.add(boat);
    const aboard = left.filter((other) => other.boat === boat.id);
    if (aboard.some(isHeldUp) || state.turn < (fleet().calm || 0) || random() >= chanceOfSinking(boat)) {
      continue;
    }
    const [most, ...also] = aboard.sort(
      (one, other) => PRECIOUS.indexOf(one.metal) - PRECIOUS.indexOf(other.metal) || other.n - one.n,
    );
    sink(most, boat, also);
    aboard.forEach((lost) => gone.add(lost));
  }
  return left.filter((load) => !gone.has(load));
}

export const sankWith = (loadId) => !!state.fleet?.wrecks.some((wreck) => wreck.load === loadId);
export const WRECK_LASTS = 3; // seasons
export const wrecksNow = () =>
  (state.fleet?.wrecks || []).filter((wreck) => state.turn - wreck.turn < WRECK_LASTS);
