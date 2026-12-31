// What the extra gold does as the seasons pass: the painters and jewellers get on with their work, and cities that love the pharaoh
// hang up the colour. Nothing here gives anybody better numbers. It is for the pleasure of it, until a hungry year.
import { guildsOf, strengthOf } from "../guilds/guilds.js";
import { note, queueScene } from "../rules/chronicle.js";
import { state } from "../rules/state.js";
import { CITIES } from "../text/cities.js";
import {
  COLOURS,
  CROWNS,
  crownsLeft,
  EXTRA_GOLD,
  HALVES,
  isPaid,
  ownColour,
  regalia,
  wifeNow,
  WORK,
} from "./store.js";
import { COLOUR_NAMES, COLOUR_NOTES, EXTRA } from "./text.js";

const LOVES = 66; // what people have to think of the pharaoh before they hang the colour up
const HATES = 45; // and before they take it down again
const ASKS_AGAIN = 6; // seasons, after the pharaoh didn't want a colour or a crown

export const fill = (text, facts) => text.replace(/\{(\w+)\}/g, (whole, name) => facts[name] ?? whole);
export const round = (number) => Math.round(number * 100) / 100;

/** The artisans who have hands to spare for this, or nobody. */
export const workshop = () =>
  guildsOf("artists").find((guild) => guild.how !== "learning" && !guild.closed && guild.how !== "fading");

const paidThisYear = (half) => regalia().year?.[half] === state.reign + "." + state.year;
export const canPayFor = (half) => paidThisYear(half) || state.gold >= EXTRA_GOLD;

function pay(half) {
  if (!paidThisYear(half)) {
    state.gold = round(state.gold - EXTRA_GOLD);
    (regalia().year ??= {})[half] = state.reign + "." + state.year;
  }
}

/** Begins to give one half of the workshop extra gold, or stops it. */
export function giveExtra(half, yes) {
  if (yes && canPayFor(half)) {
    pay(half);
    regalia().paid[half] = 1;
  } else {
    delete regalia().paid[half];
  }
}

function newYear() {
  for (const half of HALVES.filter(isPaid)) {
    if (canPayFor(half)) {
      pay(half);
    } else {
      delete regalia().paid[half];
      note(fill(EXTRA.stopped, { half }), "bad");
    }
  }
}

/** What the jewellers would like to make next: something that they haven't made in this reign. */
export const nextCrown = () =>
  Object.keys(CROWNS).find(
    (kind) =>
      CROWNS[kind].costs &&
      !crownsLeft().some((crown) => crown.kind === kind && crown.reign === state.reign) &&
      (kind !== "vulture" || wifeNow()),
  );

let scenes; // given by scenes.js, so that the guilds don't have to know every scene
export const setScenes = (given) => (scenes = given);

const atHome = () => !(state.away && state.away.king) && !state.childhood;

export function regaliaPassesSeason() {
  if (!state.regalia) {
    return;
  }
  const store = regalia();
  if (state.season === 0) {
    newYear();
  }
  const guild = workshop();
  const hands = guild ? strengthOf(guild) : 0;
  for (const half of HALVES.filter(isPaid)) {
    store.done[half] = round((store.done[half] || 0) + (hands ? Math.max(0.6, Math.min(1, hands)) : 0));
  }
  if (guild && atHome()) {
    if (isPaid("painters") && !ownColour() && store.done.painters >= WORK.painters && ready("painters")) {
      wait("painters");
      queueScene(scenes.painterComes());
    } else if (
      isPaid("jewellers") &&
      !store.making &&
      store.done.jewellers >= WORK.jewellers &&
      nextCrown() &&
      ready("jewellers")
    ) {
      wait("jewellers");
      queueScene(scenes.jewellerComes(nextCrown()));
    }
  }
  citiesHangItUp();
}
const ready = (half) => !(state.turn < regalia().quiet?.[half]);
const wait = (half) => ((regalia().quiet ??= {})[half] = state.turn + ASKS_AGAIN);

export function chooseColour(is) {
  if (COLOURS[is]) {
    regalia().colour = { is, reign: state.reign };
    note(fill(COLOUR_NOTES.chosen, { colour: COLOUR_NAMES[is] }), "good");
  }
}

// One city each season, the one that loves the pharaoh most. A city that hung up another pharaoh's colour keeps it until it loves this
// one as much.
function citiesHangItUp() {
  const mine = ownColour();
  const facts = (index, is) => ({ city: CITIES[index].n, colour: COLOUR_NAMES[is] });
  state.cities.forEach((city, index) => {
    if (city.colour && (city.dead || city.held)) {
      delete city.colour;
    } else if (city.colour?.reign === state.reign && city.you < HATES) {
      note(fill(COLOUR_NOTES.down, facts(index, city.colour.is)), "bad");
      delete city.colour;
    }
  });
  if (!mine) {
    return;
  }
  const [next] = state.cities
    .map((city, index) => ({ city, index }))
    .filter(({ city }) => !city.dead && !city.held && city.you >= LOVES && city.colour?.reign !== state.reign)
    .sort((one, other) => other.city.you - one.city.you);
  if (next) {
    next.city.colour = { is: mine, reign: state.reign };
    note(fill(COLOUR_NOTES.hung, facts(next.index, mine)), "good");
  }
}
