// How people take what the king does. A deed carries a few tags ("bread", "truth" and so on, see text/feelings.js).
// Everyone weighs the tags by what they care about, changes how loyal they are, and remembers why.
// The loyalty itself still lives where it always has: fac.L, city.bond, child.love, and folk and you for the people.
import { clamp } from "../lib/maths.js";
import { shiftBond, shiftLoyalty } from "./chronicle.js";
import { FACTION_LEADER, FACTIONS } from "./factions.js";
import { cheerEveryone } from "./moods.js";
import { deedPullsKing, tagsPullKing } from "./nature.js";
import { random, randInt } from "./random.js";
import { caresFrom, slidersOf } from "./sliders.js";
import { state } from "./state.js";
import { AFTER, JOB_CARES } from "../text/characters.js";
import {
  ANYONE_SAYS,
  CARES,
  MEMORY,
  NOBLE_SLIDERS,
  PLACES_ON_SCALE,
  REMARKS,
  SPY_FINDINGS,
  TALKS_TO,
} from "../text/feelings.js";
import { CITIES } from "../text/cities.js";

const COURT_WEIGHT = 1.7;
const CITY_WEIGHT = 0.7;
const PEOPLE_WEIGHT = 0.8;
const DEEP = 9; // a change this big never fades below half
const STAYS_QUIET = 56; // loyalty needed to keep the king's secret
const FOOLED = 4; // what it costs to have believed a lie

// Saves made before this existed have no feelings yet.
function feelings() {
  if (!state.feel) {
    state.feel = { mem: {}, lies: [], spied: {} };
  }
  return state.feel;
}

export function clearFeelings() {
  state.feel = null;
}

const childOf = (key) => state.kids.find((child) => "kid" + child.id === key);
const cityOf = (key) => state.cities[+key.slice(4)];

// Everyone who can feel something: the four at court, the people, the city leaders and the children at home.
export function everyone() {
  return [
    ...FACTIONS,
    "folk",
    ...state.cities.map((city, index) => (city.dead || city.held ? "" : "city" + index)).filter(Boolean),
    ...state.kids.filter((child) => child.at === "home" && child.age >= 5).map((child) => "kid" + child.id),
  ];
}

// The first leaders have no kind of their own in older saves, so they get the sliders written for them.
export function slidersOfNoble(cityIndex) {
  const { noble } = state.cities[cityIndex];
  if (!noble.tr && !noble.kind) {
    noble.tr = [...NOBLE_SLIDERS[CITIES[cityIndex].id]];
  }
  return slidersOf(noble);
}

function caresOf(key) {
  if (key.startsWith("kid")) {
    const [bravery, harshness, doubt, grasping] = childOf(key).tr;
    return {
      kin: 2,
      truth: 1,
      mercy: harshness <= 1 ? 2 : -1,
      gods: doubt <= 1 ? 1 : 0,
      bread: grasping <= 1 ? 1 : 0,
      soldiers: bravery <= 1 ? 1 : 0,
    };
  }
  if (key.startsWith("city")) {
    return caresFrom(slidersOfNoble(+key.slice(4)));
  }
  const post = FACTION_LEADER[key];
  const nature = state.pers[post];
  if (!nature || !(nature.tr || nature.kind)) {
    return CARES[key]; // the people, and officials in saves made before characters existed
  }
  const own = caresFrom(slidersOf(nature));
  for (const care in JOB_CARES[post]) {
    own[care] = Math.min(3, (own[care] || 0) + JOB_CARES[post][care]);
  }
  return own;
}

// Somebody new has the job, so what the last one remembered goes with them.
export function forgetPerson(key) {
  delete feelings().mem[key];
  delete feelings().spied[key];
  for (const lie of feelings().lies) {
    lie.knows = lie.knows.filter((who) => who !== key);
    delete lie.gained[key];
  }
}

export function loyaltyOf(key) {
  if (key === "folk") {
    return state.cities.reduce((sum, city) => sum + city.you, 0) / state.cities.length;
  }
  return key.startsWith("city")
    ? cityOf(key).bond
    : key.startsWith("kid")
      ? childOf(key).love
      : state.fac[key].L;
}

function honestyOf(key) {
  if (key === "folk") {
    return 0.8;
  }
  if (key.startsWith("city")) {
    return cityOf(key).noble.honest;
  }
  if (key.startsWith("kid")) {
    return 1 - childOf(key).tr[4] * 0.25;
  }
  return (state.pers[FACTION_LEADER[key]] || { honest: 0.5 }).honest;
}

// What their face says. The less honest they are, the more a cold heart is covered up.
export function loyaltyShown(key) {
  const loyalty = loyaltyOf(key);
  return loyalty + (1 - honestyOf(key)) * 0.95 * Math.max(0, 62 - loyalty);
}

function shift(key, change) {
  if (key === "folk") {
    cheerEveryone(change);
  } else if (key.startsWith("city")) {
    shiftBond(+key.slice(4), change);
  } else if (key.startsWith("kid")) {
    const child = childOf(key);
    child.love = clamp(child.love + change, 0, 100);
  } else {
    shiftLoyalty(key, change);
  }
}

// How much one person minds, and which of the things they care about decided it.
export function reactionTo(cares, tags, weight = COURT_WEIGHT) {
  const parts = Object.keys(tags).map((tag) => ({ tag, part: (cares[tag] || 0) * tags[tag] }));
  const total = parts.reduce((sum, item) => sum + item.part, 0);
  const why = parts
    .filter((item) => item.part * total > 0)
    .sort((one, other) => Math.abs(other.part) - Math.abs(one.part))[0];
  return { change: clamp(total * weight, -24, 24), why: why ? why.tag : null };
}

const weightFor = (key) =>
  key === "folk" ? PEOPLE_WEIGHT : key.startsWith("city") ? CITY_WEIGHT : COURT_WEIGHT;

function remember(key, text, change, why, lie) {
  if (Math.abs(change) < 1) {
    return;
  }
  const memories = feelings().mem;
  (memories[key] = memories[key] || []).push({ t: state.turn, text, v: change, first: change, why, lie });
}

// The king did something. `did` is how people will remember it: "You cut the villages' bread".
//   tags   what it helped or hurt, from -3 to 3
//   to     extra feeling aimed at someone: { army: 8 }
//   why    what they will say bothered them, if it isn't one of the things they care about
//   lie    if it was a lie: { witnesses: ["priests"], tags: what those who know feel, found: how it is remembered later }
export function doDeed(did, tags, { to = {}, lie, why: reason } = {}) {
  const id = lie ? feelings().lies.length + 1 : 0;
  tagsPullKing(lie ? lie.tags : tags); // he knows that it's a lie, whoever else believes it
  for (const key of everyone()) {
    const knows = lie && lie.witnesses.includes(key);
    const { change, why } = reactionTo(caresOf(key), knows ? lie.tags : tags, weightFor(key));
    const all = change + (to[key] || 0);
    if (all) {
      const before = loyaltyOf(key);
      shift(key, all);
      remember(key, did, all, reason || (all * change > 0 ? why : null), lie && !knows ? id : 0);
      if (lie && !knows) {
        // What to take back if the lie comes out. Someone already devoted can't have gained much.
        lie.gained = lie.gained || {};
        lie.gained[key] = key === "folk" ? all : loyaltyOf(key) - before;
      }
    }
  }
  if (lie) {
    feelings().lies.push({
      id,
      tags: lie.tags,
      found: lie.found,
      knows: [...lie.witnesses],
      gained: lie.gained || {},
    });
  }
}

function friendsOf(key) {
  if (key.startsWith("city")) {
    const index = +key.slice(4);
    return ["city" + (index - 1), "city" + (index + 1), "folk"];
  }
  return (TALKS_TO[key] || []).flatMap((friend) =>
    friend === "children" ? state.kids.map((child) => "kid" + child.id) : [friend],
  );
}

// People who know about a lie tell one friend each season, once they stop being fond of the king.
function secretsSpread() {
  const present = everyone();
  for (const lie of feelings().lies) {
    for (const key of [...lie.knows]) {
      if (!present.includes(key) || loyaltyOf(key) >= STAYS_QUIET) {
        continue;
      }
      const friend = friendsOf(key).find((other) => present.includes(other) && !lie.knows.includes(other));
      if (!friend) {
        continue;
      }
      lie.knows.push(friend);
      const memories = feelings().mem;
      memories[friend] = (memories[friend] || []).filter((memory) => memory.lie !== lie.id);
      const cares = caresOf(friend);
      const change =
        reactionTo(cares, lie.tags, weightFor(friend)).change -
        (lie.gained[friend] || 0) -
        (cares.truth < 0 ? 0 : FOOLED);
      shift(friend, change);
      remember(friend, lie.found, change, "fooled");
    }
  }
}

function memoryKind(key) {
  return MEMORY[key.startsWith("city") ? "city" : key.startsWith("kid") ? "child" : key];
}

// Each season memories fade, at each person's own speed, and secrets get out.
export function feelingsPassSeason() {
  const { mem } = feelings();
  const present = everyone();
  for (const key in mem) {
    if (!present.includes(key) && !key.startsWith("kid")) {
      delete mem[key];
      continue;
    }
    for (const memory of mem[key]) {
      const faded = memory.v * memoryKind(key)[memory.v > 0 ? 0 : 1];
      const least = Math.abs(memory.first) >= DEEP ? Math.abs(memory.first) / 2 : 0;
      memory.v = Math.sign(memory.v) * Math.max(Math.abs(faded), least);
    }
    mem[key] = mem[key].filter((memory) => Math.abs(memory.v) >= 0.75).slice(-12);
  }
  secretsSpread();
}

export function memoriesOf(key) {
  return feelings().mem[key] || [];
}

// What someone at court says about the strongest thing they remember from the last year, if anything.
// Somebody hiding a grudge doesn't mention it.
export function remarkFrom(faction) {
  const hiding = loyaltyShown(faction) - loyaltyOf(faction) > 6;
  const memory = memoriesOf(faction)
    .filter(
      (item) =>
        state.turn - item.t <= 3 && !item.told && Math.abs(item.first) >= 4 && !(hiding && item.v < 0),
    )
    .sort((one, other) => Math.abs(other.v) - Math.abs(one.v))[0];
  const lines = memory && (REMARKS[faction][memory.why] || ANYONE_SAYS[memory.why]);
  if (!lines) {
    return null;
  }
  memory.told = 1;
  return { text: Array.isArray(lines) ? lines[memory.v > 0 ? 0 : 1] : lines, glad: memory.v > 0 };
}

export function placeOnScale(loyalty) {
  return PLACES_ON_SCALE.find((place) => loyalty < place.to).n;
}

// The spy follows one person and comes back with roughly how loyal they are. A dishonest spy may make it up.
export function followPerson(key) {
  deedPullsKing("spied");
  const loyalty = loyaltyOf(key);
  const spy = state.pers.eyes || { honest: 1 };
  const madeUp = spy.honest < 0.4 && random() < 0.5;
  const guess = madeUp ? randInt(40, 75) : loyalty + randInt(-5, 5);
  const hides = !madeUp && loyaltyShown(key) - loyalty > 6;
  feelings().spied[key] = { t: state.turn, at: clamp(guess, 10, 90) };
  const [after] = Object.entries(caresOf(key)).sort((one, other) => other[1] - one[1])[0];
  return (
    SPY_FINDINGS[hides ? "hides" : guess < 44 ? "cold" : guess < 68 ? "even" : "warm"] + " " + AFTER[after]
  );
}

// Everyone the spy has followed who is still around, coldest first. `old` means more than a season ago.
export function spyFindings() {
  const present = everyone();
  return Object.entries(feelings().spied)
    .filter(([key]) => present.includes(key))
    .map(([key, found]) => ({
      who: key.startsWith("city")
        ? "noble" + key.slice(4)
        : key.startsWith("kid")
          ? "kid" + state.kids.indexOf(childOf(key))
          : key === "folk"
            ? key
            : FACTION_LEADER[key],
      at: found.at,
      place: placeOnScale(found.at),
      old: state.turn - found.t > 1,
    }))
    .sort((one, other) => one.at - other.at);
}
