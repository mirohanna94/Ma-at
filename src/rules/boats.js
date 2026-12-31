// Who carries goods between towns. A boat takes a month or two. With no room on any boat, donkeys take a season.
// Light things go by felucca if there's room (feluccas.js), and metal goes on the pharaoh's cedar boats first.
// Those also fetch the stone from Aswan (stone-boats.js). They're built from cedar and linen, and now and then one sinks. What people say about that is in src/events/boats.js.
//
// metals.js asks carryAway() for every load that sets off, and passes each month's loads through boatsPassMonth().
import { homeName } from "../palace/name.js";
import { CITY_SPOTS, PALACE_QUAY_X } from "../map/geography.js";
import {
  acaciaCanBeBoats,
  boatmenAtWork,
  boatmenBuild,
  boatsAreFaster,
  boatsSinkLess,
  linenForSail,
  savedFromTheRiver,
} from "../guilds/benefits.js";
import { expertsGoTo, nobodyStaysForNothing, taskPower } from "../guilds/guild-tasks.js";
import { isHeldUp } from "../guilds/harbours.js";
import { note } from "./chronicle.js";
import { CARRIES, feluccas, feluccasPassMonth, takeAboard } from "./feluccas.js";
import { pick, randInt, random } from "./random.js";
import { state } from "./state.js";
import { MONTHS } from "./time.js";
import { BOAT_NAMES, BOAT_NOTES } from "../text/boats.js";
import { CITIES } from "../text/cities.js";

export const TO_BUILD = { cedar: 4, linen: 2 };
// It takes twice as much wood, because the pieces are so short.
export const TO_BUILD_FROM_ACACIA = { acacia: 8, linen: 2 };
// Carpenters who aren't boatmen waste wood, take longer, and build a smaller boat that is easier to lose. She is `plain`.
const WASTE = 1.5;
const PLAIN = { holds: 0.6, sinks: 1.5, aSeason: 0.34 };
// A boat is worn after four years, and from then on every season makes her a good deal weaker. Cedar mends her, and acacia mends
// her just as well if there are woodcutters to shape it.
const WORN = 12;
const EACH_SEASON_WORN = 0.1;
export const TO_MEND = { cedar: 0.4, acacia: 2 };
const WARN_AGAIN = 3; // seasons after the pharaoh chose to risk it
// A sail is torn after three years. With a torn one she's slower, but no weaker.
const SAIL_LASTS = 9;
const NEW_SAIL = 0.4; // linen
const SLOWER = 1; // month more for each journey
const FEWER_TRIPS = 0.75; // when she fetches stone
const A_SEASON = 0.5; // of a boat, by a full guild without any help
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
export const goalName = (to) => CITIES[to]?.n ?? homeName();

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
  const boat = {
    id: ++state.fleet.id,
    n: pick(free.length ? free : BOAT_NAMES),
    built: turn,
    sail: state.turn,
  };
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
export const roomOn = (boat) => tenths(holds(boat) - loadsOn(boat).reduce((sum, { n }) => sum + n, 0));
export const freeBoats = () => fleet().boats.filter((boat) => !loadOf(boat));
// Those that aren't being kept at home until there's wood to mend them.
const boatsToSend = () => freeBoats().filter((boat) => !boat.waits);

// How many months of this season she needs for the goods that she set off with when it began.
export const monthsAway = (boat) => (boat.sent === state.turn ? boat.away : 0);

export const monthsByBoat = (from, to, boat) =>
  (Math.abs(goalX(to) - from) > FAR && !boatsAreFaster() ? 2 : 1) + (boat && sailIsTorn(boat) ? SLOWER : 0);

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
      return { months, ...taken, left: Math.round((amount - taken.n) * 10) / 10 };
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

const holds = (boat) => (boat.plain ? Math.round(HOLDS * PLAIN.holds * 10) / 10 : HOLDS);
function byCedarBoat(thing, amount, _, from, to) {
  const [boat] = boatsToSend().sort((one, other) => holds(other) - holds(one));
  if (!boat) {
    return;
  }
  const months = monthsByBoat(from, to, boat);
  Object.assign(boat, { sailed: 1, sent: state.turn, away: months });
  return { by: "boat", boat: boat.id, n: Math.min(amount, holds(boat)), months };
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
function besideOtherGoods(thing, amount, _, from, to) {
  const boat = fleet().boats.find(
    (one) =>
      loadOf(one) &&
      loadsOn(one).every((load) => notGoneYet(load) && isOnHerWay(load, from, to)) &&
      roomOn(one) >= Math.min(0.5, amount),
  );
  if (!boat) {
    return null;
  }
  const months = monthsByBoat(from, to, boat);
  boat.away = Math.max(boat.away, months);
  return { by: "boat", boat: boat.id, n: Math.min(amount, roomOn(boat)), months };
}
function byFelucca(thing, amount) {
  const n = takeAboard(thing, amount);
  return n && { by: "felucca", n };
}

// Whether a load that is still on its way will be there before this season's work is done.
export const comesInTime = (load) => (load.by !== "donkey" || load.turn < state.turn) && !isHeldUp(load);

// ---- A giant statue ----

// It lies on deck and nothing else fits beside it. Only a boat that boatmen built can carry it, and only they dare to load it.
export const boatForGiant = () => (boatmenBuild() ? boatsToSend().find((boat) => !boat.plain) : undefined);
export function sendGiant(from, to) {
  const boat = boatForGiant();
  if (boat) {
    Object.assign(boat, { sailed: 1, sent: state.turn, away: monthsByBoat(goalX(from), to, boat) });
  }
  return boat;
}

// ---- Building one ----

export function boatTakes(wood) {
  const { linen, ...timber } = wood === "acacia" ? TO_BUILD_FROM_ACACIA : TO_BUILD;
  return { [wood]: timber[wood] * (boatmenBuild() ? 1 : WASTE), linen };
}
export const canBuild = (wood = "cedar") =>
  (wood !== "acacia" || acaciaCanBeBoats()) &&
  !fleet().building &&
  !fleet().yard &&
  Object.entries(boatTakes(wood)).every(([thing, amount]) => (state[thing] || 0) >= amount);

const yardPace = () => (fleet().yard?.plain ? PLAIN.aSeason : A_SEASON * taskPower("shipyard"));
// From 0 to 1, for the map. `month` is from 1 to 4.
export const boatIsDone = (month) => Math.min(1, fleet().yard.done + (yardPace() * month) / 4);

// Seasons until the boat in the yard is ready, or null if nobody is working on her.
export function boatReadyIn() {
  const pace = yardPace();
  return fleet().yard && pace ? Math.max(1, Math.ceil((1 - fleet().yard.done) / pace - 0.01)) : null;
}

export function buildBoat(wood = "cedar") {
  if (canBuild(wood)) {
    for (const [thing, amount] of Object.entries(boatTakes(wood))) {
      state[thing] -= amount;
    }
    fleet().yard = { done: 0, ...(boatmenBuild() ? {} : { plain: 1 }) };
    if (!fleet().yard.plain) {
      expertsGoTo("shipyard");
    }
  }
}

// As a season ends, after the turn has been counted.
export function boatsPassSeason() {
  // In games saved before sails wore out, they're all new.
  state.fleet?.boats.forEach((boat) => (boat.sail ??= state.turn));
  const yard = state.fleet?.yard;
  if (yard) {
    yard.done = Math.round((yard.done + yardPace()) * 100) / 100;
  }
  // `building` is the turn when one is ready that was begun in an older game.
  if (yard?.done >= 0.98 || state.fleet?.building <= state.turn) {
    delete state.fleet[yard ? "yard" : "building"];
    nobodyStaysForNothing();
    const boat = launch(state.turn);
    if (yard?.plain) {
      boat.plain = 1;
    }
    note(BOAT_NOTES.built.replace("{boat}", boat.n), "good");
  }
}

// ---- Losing one ----

export const seasonsOld = (boat) => state.turn - Math.max(boat.built, boat.mended ?? boat.built);

export const isWorn = (boat) => seasonsOld(boat) >= WORN;

// Only boatmen see that a boat is going, and they look at her when she's home from a journey. One that is kept at home has been
// spoken of already.
export const boatToMend = () =>
  freeBoats()
    .sort((one, other) => seasonsOld(other) - seasonsOld(one))
    .find((boat) => boat.waits || (boatmenAtWork() && isWorn(boat)));
const isTimeToSaySo = (boat) =>
  boat.waits
    ? boat.warned < state.turn && Object.keys(TO_MEND).some(canMendWith)
    : boat.sailed && isWorn(boat) && !(state.turn - boat.warned < WARN_AGAIN);
export const boatToWarnOf = () => (boatmenAtWork() ? freeBoats().find(isTimeToSaySo) : undefined);
export const canShape = (wood) => wood !== "acacia" || acaciaCanBeBoats();
export const canMendWith = (wood) => canShape(wood) && (state[wood] || 0) >= TO_MEND[wood];
// She carries nothing until she's mended, or until the pharaoh changes their mind.
export function keepAtHome(boat) {
  boat.waits = 1;
}
export function letHerSail(boat) {
  delete boat.waits;
}
export function mendBoat(boat, wood) {
  if (canMendWith(wood)) {
    state[wood] = Math.round((state[wood] - TO_MEND[wood]) * 10) / 10;
    isMended(boat);
  }
}
export function isMended(boat) {
  boat.mended = state.turn;
  delete boat.warned;
  delete boat.waits;
}

// Anybody can see a torn sail, so nobody has to come and say so.
export const sailIsTorn = (boat) => state.turn - (boat.sail ?? state.turn) >= SAIL_LASTS;
export const tripsWithHerSail = (boat) => (sailIsTorn(boat) ? FEWER_TRIPS : 1);
export const sailTakes = () => linenForSail(NEW_SAIL);
export const canMakeSail = () => (state.linen || 0) >= sailTakes();
export const boatWithTornSail = () => freeBoats().find(sailIsTorn);
export function newSail(boat) {
  if (canMakeSail()) {
    state.linen = Math.round((state.linen - sailTakes()) * 10) / 10;
    boat.sail = state.turn;
  }
}

export function chanceOfSinking(boat) {
  const { careless, marked } = fleet();
  return (
    SINKS *
    (state.season === 0 ? FLOOD : 1) *
    (1 + seasonsOld(boat) / OLD + EACH_SEASON_WORN * Math.max(0, seasonsOld(boat) - WORN)) *
    (boat.plain ? PLAIN.sinks : 1) *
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

// Gives back what the boatmen swam to the bank with. It goes on by donkey. `also` is whatever else was on board, and all of
// that is lost.
export function sink(load, boat, also = []) {
  const ours = fleet();
  const saved = Math.round(load.n * savedFromTheRiver(load.metal) * 10) / 10;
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
    lost: Math.round((load.n - saved) * 100) / 100, // to the river
    ...(saved ? { saved, aboard: load.n } : {}),
    ...(boat.warned === undefined ? {} : { warned: 1 }),
    ...(also.length ? { also: also.map(({ metal, n, to }) => ({ thing: metal, n, to })) } : {}),
    to: load.to,
    home: load.to in CITIES ? load.to : nearestCity(load.from), // where her crew live
    near: nearestCity(x),
    dead: randInt(2, 7),
    crew: CREW,
  };
  note(
    BOAT_NOTES[saved ? "sankInTime" : "sank"]
      .replace("{boat}", boat.n)
      .replace("{city}", CITIES[ours.news.near].n),
    "bad",
  );
  return saved && onFoot(load, saved, x);
}

function onFoot({ metal, to }, n, from) {
  const months = Math.abs(goalX(to) - from) > FAR ? 3 : 2;
  // An id of its own, because the old one is with the wreck.
  const id = ++state.metals.id;
  return { id, metal, to, from, n, months, of: months, by: "donkey", turn: state.turn };
}

const PRECIOUS = ["gold", "copper", "acacia", "linen", "papyrus"];

// Once a month. Gives back the loads that are still on their way.
export function boatsPassMonth(loads) {
  const left = feluccasPassMonth(loads, whereIs);
  const gone = new Set();
  const asked = new Set();
  const swum = [];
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
    const saved = sink(most, boat, also);
    if (saved) {
      swum.push(saved);
    }
    aboard.forEach((lost) => gone.add(lost));
  }
  return [...left.filter((load) => !gone.has(load)), ...swum];
}

export const sankWith = (loadId) => !!state.fleet?.wrecks.some((wreck) => wreck.load === loadId);
export const WRECK_LASTS = 3; // seasons
export const wrecksNow = () =>
  (state.fleet?.wrecks || []).filter((wreck) => state.turn - wreck.turn < WRECK_LASTS);
