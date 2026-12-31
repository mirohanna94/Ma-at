// Who marches on Egypt, and why. The state of a march is kept in state.invasion, explained in docs/STATE.md.
import { isWalled } from "../guilds/city-walls.js";
import { scoutsSee } from "../horses/horses.js";
import { scoutsSpot, seasonsAhead } from "../medjay/scouts.js";
import { peopleTell } from "../medjay/streets.js";
import { companiesAt, THEBES } from "../army/companies.js";
import { spyWeighs } from "../army/spy.js";
import { comparedInWords, sizeInWords } from "../army/words.js";
import { kushKeepsPeace } from "../lands/nubia.js";
import { armyStrength } from "../rules/battle.js";
import { peopleDie } from "../rules/deaths.js";
import { pick, randInt, random } from "../rules/random.js";
import { rollNature } from "../rules/sliders.js";
import { state } from "../rules/state.js";
import { godOf } from "../rules/temples.js";
import { clamp } from "../lib/maths.js";
import { CITIES } from "../text/cities.js";
import { COURT } from "../text/people.js";

// `cities` says how likely each city is, and `why` how likely each reason is. A grudge only comes from something you did.
export const ENEMIES = {
  libya: {
    n: "the Libyans",
    home: "the desert",
    inHome: "in the desert",
    road: "the edge of the western desert",
    chief: "Chief of the Meshwesh",
    names: ["Kapur", "Mesher", "Didi", "Meryey", "Meshken"], // Didi, Meryey, Kapur and Mesher were real chiefs
    look: { hat: "libyan", skin: "#c98e5e", dark: "#a86f44", robe: "#7d3b2a", bare: 1 },
    cities: { sai: 3, bub: 2, her: 2, abd: 2, mem: 1, hrm: 1 },
    why: { hunger: 5, gold: 4 },
  },
  kush: {
    n: "the men of Kush",
    home: "Kush",
    inHome: "in Kush",
    road: "the southern road",
    chief: "King in Kush",
    names: ["Alara", "Ary", "Nedjeh", "Pekartror"],
    look: { hat: "short", skin: "#5d3521", dark: "#452616", robe: "#b98a2e", bare: 1 },
    cities: { ele: 3, edf: 2, wst: 1 },
    why: { gold: 1 },
  },
  coast: {
    n: "the men of the coast",
    home: "the coast",
    inHome: "on the coast",
    road: "the coast road",
    chief: "Prince of the coast",
    names: ["Beder", "Padi", "Akish", "Warkat"],
    look: { hat: "wig", skin: "#b5774a", dark: "#94603a", robe: "#6b4a7a", bare: 1 },
    cities: { bub: 3, mem: 1 },
    why: { gold: 1 },
  },
};

const capital = (text) => text[0].toUpperCase() + text.slice(1);
const cityIndexOf = (id) => CITIES.findIndex((place) => place.id === id);

export const march = () => state.invasion;
export const marching = () => !!state.invasion && !state.invasion.over;
export const heldCity = () => state.cities.findIndex((city) => city.held);
export const enemyName = () => ENEMIES[march().foe].n;
export const isStanding = (city) => !city.dead && !city.held;

function draw(weights) {
  const names = Object.keys(weights).filter((name) => weights[name] > 0);
  let left = random() * names.reduce((sum, name) => sum + weights[name], 0);
  return names.find((name) => (left -= weights[name]) < 0) || names[names.length - 1];
}

export const makeChief = (foe, names, r) => ({
  ...rollNature(),
  n: pick(names),
  r: r || ENEMIES[foe].chief,
  look: ENEMIES[foe].look,
});

// Cities they could march on: only ones that are standing, and never one that is already in trouble.
function targets(foe) {
  const found = {};
  for (const id in ENEMIES[foe].cities) {
    const index = cityIndexOf(id);
    const city = state.cities[index];
    if (isStanding(city) && city.stage < 2 && !(state.river && state.river.i === index)) {
      found[index] = ENEMIES[foe].cities[id];
    }
  }
  return found;
}

function chooseEnemy() {
  const { grudge } = state;
  if (grudge && Object.keys(targets(grudge.foe)).length && random() < 0.75) {
    return [grudge.foe, "grudge"];
  }
  // The more welcome the coast's harvest workers have been, the less anybody there wants a war.
  const weights = {
    libya: landKeepsPeace("libya") ? 0 : 5,
    kush: kushKeepsPeace() ? 0 : 2,
    coast: landKeepsPeace("canaan") ? 0 : clamp(2 - state.host, 0.5, 3),
  };
  for (const foe in weights) {
    weights[foe] = Object.keys(targets(foe)).length ? weights[foe] : 0;
  }
  if (!Object.values(weights).some(Boolean)) {
    return null;
  }
  const foe = draw(weights);
  return [foe, draw(ENEMIES[foe].why)];
}

// Somebody sets out. Returns null if there is nowhere they could go.
// A neighbour that is ruled, married into, warm or newly settled does not march (lands/neighbour.js keeps these).
const landKeepsPeace = (id) => {
  const land = state.lands?.[id];
  return !!land && (!!land.under || !!land.wed || land.tie >= 60 || (land.quiet || 0) > state.turn);
};

export function setOut() {
  const chosen = chooseEnemy();
  if (!chosen) {
    return null;
  }
  const [foe, why] = chosen;
  const city = +draw(targets(foe));
  const spy = state.pers.eyes || { honest: 1 };
  const spySees = !!state.towers || (spy.honest > 0.4 && random() < 0.6 * peopleTell());
  // Riders far out in the desert see them as early as a spy does, and they have no reason to lie about it.
  const ridersSee = scoutsSee();
  // Scouts from the school are further out than either, and are the first to know.
  const scoutsKnow = scoutsSpot();
  const early = scoutsKnow || spySees || ridersSee;
  const { noble } = state.cities[city];
  // A leader who can't stand you, or who loves gold and keeps things to himself, may have come to an agreement.
  const agreed =
    (state.cities[city].bond < 34 ? 0.6 : 0.12) + (noble.greed > 0.6 && noble.honest < 0.5 ? 0.18 : 0);
  state.invasion = {
    id: ((state.invasion && state.invasion.id) || 0) + 1,
    foe,
    why,
    killed: why === "grudge" && state.grudge.killed ? 1 : 0,
    led: why === "grudge" && state.grudge.led ? 1 : 0,
    city,
    n: clamp(
      randInt(2, 3) + (random() < 0.12 * state.reign ? 1 : 0) - (why === "hunger" ? random() < 0.4 : 0),
      1,
      5,
    ),
    seenBy: scoutsKnow ? "scouts" : spySees ? "eyes" : ridersSee ? "riders" : "border",
    began: state.turn,
    at: state.turn + (scoutsKnow ? seasonsAhead() : early ? 2 : 1),
    chief: makeChief(foe, ENEMIES[foe].names),
    ask: [],
    inside: random() < agreed ? 1 : 0,
  };
  if (why === "grudge") {
    state.grudge = null;
  }
  return state.invasion;
}

// Hungry people hide it when they're proud, and thieves claim it when they keep their thoughts to themselves.
export function whatHeClaims() {
  const { why, chief, killed, led } = march();
  if (why === "hunger") {
    return chief.tr[4] >= 2 ? "proud" : "hunger";
  }
  if (why === "gold") {
    return chief.tr[4] >= 2 ? "false" : "gold";
  }
  return killed ? "killed" : led ? "grudgeLed" : "grudge";
}

// The words for what he claims, or the nearest that are written.
export function wordsFor(lines, claim = whatHeClaims()) {
  const near = { grudgeLed: "grudge", killed: "grudge", proud: "hunger", false: "gold" };
  return lines[claim] || lines[near[claim]] || lines.any;
}

// Something they'll come back for one day. Taking the gold of Kush does it, and so does killing people who had given up.
export function rememberWrong(foe, more = {}) {
  state.grudge = { foe, turn: state.turn, ...more };
}

const withThePeople = () => state.cities[march().city].you >= 34;
export const peopleHelp = withThePeople;

// The companies who would be there: those in the city, and those that the commander brings from Thebes.
export const defenders = () => [...new Set([...companiesAt(march().city), ...companiesAt(THEBES)])];

// How strong you'd be at the city today.
export function ourStrength() {
  const { plan, opened, brave } = march();
  const wall = plan === "walls" || plan === "shelter";
  const high = wall && !opened && isWalled(march().city);
  return clamp(
    armyStrength(undefined, defenders()) +
      (wall && !opened && (high || plan === "shelter" || withThePeople()) ? 1 : 0) +
      (high ? 1 : 0) +
      (brave ? 1 : 0) -
      (opened ? 1 : 0) -
      (march().hidden ? 1 : 0),
    1,
    5,
  );
}

// Everything that a line can need. The leader is named as they were when it began, even after somebody else has the job.
export function fill(text, more = {}) {
  const { foe, city, n, chief } = march();
  const { noble } = state.cities[city];
  const her = !!noble.f;
  const enemy = ENEMIES[foe];
  const words = {
    foe: enemy.n,
    home: enemy.home,
    inHome: enemy.inHome,
    road: enemy.road,
    city: CITIES[city].n,
    chief: chief.n,
    god: godOf(city).g,
    leader: noble.n,
    he: her ? "she" : "he",
    him: her ? "her" : "him",
    his: her ? "her" : "his",
    general: COURT.general.n,
    us: sizeInWords(ourStrength()),
    n: sizeInWords(n),
    matched: comparedInWords(ourStrength(), n),
    weighed: spyWeighs(ourStrength(), n, "defend"),
    ...more,
  };
  for (const word of Object.keys(words)) {
    words[capital(word)] ??= capital(String(words[word]));
  }
  return text.replace(/\{(\w+)\}/g, (whole, word) => words[word] ?? whole);
}

export const deathsText = (dead) => (dead ? dead + " people" : "nobody");

export function loseFighters(dead) {
  return peopleDie(dead, state.at.barracks ? "barracks" : null);
}
