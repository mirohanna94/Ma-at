// Sickness that goes from city to city along the river. src/rules/sickness.js decides when one begins, and how much less
// people work. This file says where it is, who dies, what physicians can do, and what closing a harbour stops.
import { sicknessKills } from "./benefits.js";
import { guildPower, guildsOf, guildStore } from "./guilds.js";
import { harbourIsClosed } from "./harbours.js";
import { calmAsks, fill, masterOf, says } from "./scenes.js";
import { HARBOUR, SICK_NOTES, WARNING } from "./spreading-text.js";
import { note, queueScene, shiftBond } from "../rules/chronicle.js";
import { inAList } from "../rules/city-crews.js";
import { peopleDie } from "../rules/deaths.js";
import { doDeed } from "../rules/feelings.js";
import { comeBackLater, onLater } from "../rules/later.js";
import { pleaseCity } from "../rules/moods.js";
import { pick, randInt, random } from "../rules/random.js";
import { state } from "../rules/state.js";
import { CITIES } from "../text/cities.js";

const SPREADS = 0.5; // how likely it is to reach the next city, each season
const PAST_A_CLOSED_HARBOUR = 0.12; // times that
const DIES = [5, 16]; // in each city that has it, each season, with nobody to help
const WORST = 2; // times that, for the spotted sickness
const SEES_IT = 0.3; // how strong the physicians have to be to notice one before it breaks out
const STOPS_IT = 0.45; // how often it goes no further, if they're sent there in time
const BEGINS = { all: ["bub", "sai"], build: ["ele", "mem"], army: ["edf", "wst"] };

const standing = (city) => !state.cities[city].dead && !state.cities[city].held;
const indexOf = (id) => CITIES.findIndex((city) => city.id === id);
const nameOf = (city) => CITIES[city].n;

function whereItBegins(kind) {
  const all = CITIES.map((_, city) => city).filter(standing);
  const likely = (BEGINS[kind] || []).map(indexOf).filter(standing);
  return pick(likely.length ? likely : all);
}

// The cities up and down the river from this one.
function nextTo(city) {
  const along = CITIES.map((_, index) => index)
    .filter(standing)
    .sort((one, other) => CITIES[one].x - CITIES[other].x);
  const here = along.indexOf(city);
  return [along[here - 1], along[here + 1]].filter((index) => index !== undefined);
}

// ---- Before it breaks out ----

// Asked when a sickness would begin. Good physicians see the first two houses, and tell the pharaoh a season sooner.
export function physiciansSeeIt(kind) {
  if (guildPower("physicians") < SEES_IT) {
    return false;
  }
  const city = whereItBegins(kind);
  guildStore().brewing = { g: kind, city, at: state.turn + 1 };
  queueScene(twoHouses(guildStore().brewing));
  return true;
}

// The kind of sickness that breaks out this season after a warning, if one does.
export function breaksOutNow() {
  const { brewing } = guildStore();
  return brewing && brewing.at <= state.turn ? brewing.g : null;
}
export const isBrewing = () => !!state.guilds?.brewing;

function twoHouses(brewing) {
  const [guild] = guildsOf("physicians").filter(({ how }) => how !== "learning");
  const who = masterOf(guild);
  const say = (text) => fill(text, { city: nameOf(brewing.city) });
  return says(
    who,
    "afraid",
    say(WARNING.open),
    [
      {
        t: WARNING.send,
        sub: "Costs 1 linen",
        ok: () => (state.linen || 0) >= 1,
        f: () => {
          state.linen -= 1;
          if (random() < STOPS_IT) {
            delete guildStore().brewing;
            comeBackLater("two-houses-got-well", 2, { city: brewing.city, id: guild.id });
          }
          pleaseCity(brewing.city, 4);
          return says(who, "calm", WARNING.sendAnswer);
        },
      },
      {
        t: say(WARNING.close),
        sub: WARNING.closeSub,
        f: () => {
          closeHarbour(brewing.city);
          return says(who, "calm", WARNING.closeAnswer);
        },
      },
      { t: WARNING.wait, f: () => says(who, "hurt", WARNING.waitAnswer) },
    ],
    calmAsks(WARNING.asks.map((ask) => ({ t: ask.t, text: say(ask.text) }))),
  );
}

// ---- Once it's there ----

export function closeHarbour(city) {
  (guildStore().harbours ??= {})[city] = state.turn;
  shiftBond(city, -4);
  note(fill(SICK_NOTES.closed, { city: nameOf(city) }));
  comeBackLater("harbour-closed", 2, { city });
}

function boatsAreWaiting(city) {
  const next = nextTo(city).map(nameOf);
  const facts = { city: nameOf(city), next: inAList(next), sickness: state.sick.n };
  const say = (text) => fill(text, facts);
  return says(
    "governor",
    "afraid",
    say(HARBOUR.open),
    [
      {
        t: say(HARBOUR.close),
        sub: HARBOUR.closeSub,
        f: () => {
          closeHarbour(city);
          return says("governor", "calm", HARBOUR.closeAnswer);
        },
      },
      {
        t: HARBOUR.sail,
        f: () => {
          comeBackLater("harbour-left-open", [5, 7], { city }); // once it has had a season to travel
          return says("governor", "calm", HARBOUR.sailAnswer);
        },
      },
    ],
    calmAsks(HARBOUR.asks.map((ask) => ({ t: ask.t, text: say(ask.text) }))),
  );
}

// Once a season, after sickness.js.
export function sicknessSpreads() {
  const store = guildStore();
  const { sick } = state;
  if (!sick) {
    if (!isBrewing() && store.harbours && Object.keys(store.harbours).length) {
      store.harbours = {};
      note(SICK_NOTES.opened, "good");
    }
    return;
  }
  for (const city in store.harbours || {}) {
    pleaseCity(+city, -3); // nothing to sell, and nothing to buy
  }
  const isNew = !sick.cities;
  if (isNew) {
    sick.cities = [store.brewing?.city ?? whereItBegins(sick.g)];
    delete store.brewing;
  } else {
    const reached = itTravels(sick);
    if (reached.length) {
      sick.cities.push(...reached);
      note(
        fill(SICK_NOTES.spread, { sickness: capital(sick.n), cities: inAList(reached.map(nameOf)) }),
        "bad",
      );
    }
  }
  sick.cities = sick.cities.filter(standing);
  peopleDieOfIt(sick);
  if (isNew && sick.cities.length && !harbourIsClosed(sick.cities[0])) {
    queueScene(boatsAreWaiting(sick.cities[0]));
  }
}

const capital = (text) => text[0].toUpperCase() + text.slice(1);

function itTravels(sick) {
  const reached = [];
  for (const city of sick.cities) {
    for (const next of nextTo(city)) {
      const shut = harbourIsClosed(city) || harbourIsClosed(next);
      if (
        !sick.cities.includes(next) &&
        !reached.includes(next) &&
        random() < SPREADS * (shut ? PAST_A_CLOSED_HARBOUR : 1)
      ) {
        reached.push(next);
      }
    }
  }
  return reached;
}

function peopleDieOfIt(sick) {
  let dead = 0;
  for (const city of sick.cities) {
    const here = randInt(...DIES) * (sick.g === "all" ? WORST : 1) * sicknessKills();
    dead += here;
    pleaseCity(city, -here / 8);
  }
  dead = Math.round(dead);
  if (!dead) {
    return;
  }
  const died = peopleDie(dead);
  sick.died = (sick.died || 0) + died;
  const where = inAList(sick.cities.map(nameOf));
  if (died) {
    const words = guildPower("physicians") > SEES_IT ? "diedFewer" : "died";
    note(fill(SICK_NOTES[words], { dead: died, sickness: sick.n, cities: where }), "bad");
  }
}

onLater({
  "two-houses-got-well": ({ city, id }) => {
    const guild = guildsOf("physicians").find((one) => one.id === id);
    if (!guild || state.sick) {
      return null;
    }
    const who = masterOf(guild);
    return says(who, "pleased", fill(WARNING.well, { city: nameOf(city) }), [
      { t: WARNING.wellAnswer, f: () => null },
    ]);
  },
  "harbour-closed": ({ city }) => {
    if (!harbourIsClosed(city) || !state.sick) {
      return null;
    }
    const say = (text) => fill(text, { city: nameOf(city) });
    return says("governor", "hurt", say(HARBOUR.closed.open), [
      {
        t: HARBOUR.closed.bread,
        sub: "Costs 3 grain",
        ok: () => state.grain >= 3,
        f: () => {
          state.grain -= 3;
          pleaseCity(city, 9);
          doDeed("You fed a city whose harbour you had closed", { bread: 1, justice: 1 });
          return says("governor", "pleased", HARBOUR.closed.breadAnswer);
        },
      },
      {
        t: HARBOUR.closed.hold,
        f: () => says("governor", "calm", HARBOUR.closed.holdAnswer),
      },
      {
        t: HARBOUR.closed.reopen,
        f: () => {
          delete guildStore().harbours[city];
          pleaseCity(city, 4);
          return says("governor", "afraid", HARBOUR.closed.reopenAnswer);
        },
      },
    ]);
  },
  "harbour-left-open": ({ city }) => {
    const reached = state.sick?.cities?.find((other) => other !== city);
    if (reached === undefined) {
      return null;
    }
    const say = (text) => fill(text, { city: nameOf(city), next: nameOf(reached) });
    return says("governor", "hurt", say(HARBOUR.left.open), [
      {
        t: say(HARBOUR.left.close),
        f: () => {
          closeHarbour(reached);
          return says("governor", "calm", HARBOUR.left.closeAnswer);
        },
      },
      { t: HARBOUR.left.no, f: () => says("governor", "hurt", HARBOUR.left.noAnswer) },
    ]);
  },
});
