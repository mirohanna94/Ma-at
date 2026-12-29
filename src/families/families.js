// Who is related to whom. Everybody who holds a place at court or leads a city has parents, and some of them are the cousin,
// brother or brother-in-law of somebody else, often in another town. The court doesn't know about all of it.
//
// The people are kept as a tree: each has up to two parents (`up`) and somebody they married (`wed`). A `tie` joins two who
// hold places now. Until a tie is known, the scroll leaves out the one link that would give it away (`cut`).
// The dice here are its own, so that nothing else in a game turns out differently because of them.
import { ours, rulesAlone } from "../marriage/store.js";
import { nameOfPost } from "../rules/people-names.js";
import { state } from "../rules/state.js";
import { CITIES } from "../text/cities.js";
import { FATHER, MOTHER } from "../text/childhood.js";
import { FAMILY_NAMES, REASONS, TRADES } from "./text.js";

const COURT_KEYS = ["priest", "general", "governor", "vizier", "eyes", "doctor", "scribe"];
const LEADERS = ["priest", "general", "governor"];
const LIBYAN_CITIES = ["city0", "city5"];
const MOST_TIES = 2;
const FIRST_TIES = 6;
const NEWCOMER_HAS_FAMILY = 0.65;
const NOT_KNOWN = 0.55;
const COLD = 0.3;
const GENERATION = 15; // years between two people before one is an uncle and not a cousin
const LONG_GONE = 40; // years after which somebody with an old name is somebody new
const REMEMBERED = 3; // steps away from somebody who matters

export const isCity = (key) => key.startsWith("city");
const isRoyal = (key) => key === "king" || key.startsWith("kid") || key.startsWith("kin");
const clean = (name) => name.replace(/[\u200c\u2060]/g, "");

let store;

function roll() {
  store.dice = (store.dice * 48271) % 2147483647;
  return store.dice / 2147483647;
}
const pickOne = (list) => list[Math.floor(roll() * list.length)];

// A number that differs from game to game, without throwing the game's own dice.
function seed() {
  const text = JSON.stringify([
    state.pers,
    state.king.tr,
    state.cities.map((city) => [city.bond, city.folk]),
  ]);
  let number = 7;
  for (let index = 0; index < text.length; index++) {
    number = (number * 31 + text.charCodeAt(index)) % 2147483629;
  }
  return number + 1;
}

// Everybody who matters now: { key, n, f, age, town }.
function holdersNow() {
  const { king } = state;
  const court = COURT_KEYS.map((key) => ({
    key,
    n: key === "doctor" ? state.doc?.n : key === "scribe" ? state.scribe?.n : nameOfPost(key),
    f: key === "doctor" || key === "scribe" ? false : !!state.court[key]?.f,
    age:
      (key === "doctor" ? state.doc?.age : key === "scribe" ? state.scribe?.age : state.pers[key]?.age) || 42,
    town: key === "doctor" ? state.doc?.from : state.court[key]?.from,
  }));
  const cities = state.cities
    .map((city, index) => ({
      key: "city" + index,
      n: city.noble.n,
      f: !!city.noble.f,
      age: city.noble.age || 44,
      town: CITIES[index].n,
      stranger: /Meshwesh/.test(city.noble.r || ""),
      away: city.dead || city.held,
    }))
    .filter((leader) => !leader.away);
  return [
    { key: "king", n: king.n, f: !!king.f, age: king.age },
    { key: "queen", n: state.consort, f: !king.f, age: partnerAge() },
    ...state.kids
      .filter((child) => child.at !== "dead" && child.at !== "gone")
      .map((child) => ({ key: "kid" + child.id, n: child.n, f: !!child.f, age: child.age, child })),
    ...state.kin.map((one) => ({ key: "kin" + one.id, n: one.n, f: !!one.f, age: one.age, relative: one })),
    ...court,
    ...cities,
  ].filter((holder) => holder.n);
}

// Somebody whom the pharaoh married on the throne has an age of their own.
function partnerAge() {
  const { people, husband, alone } = ours();
  const own = people.second?.n === state.consort || husband || alone;
  return (own && state.pers.queen?.age) || state.king.age - 2;
}

function add(person) {
  const id = ++store.id;
  store.people[id] = person;
  return id;
}
const born = (id) => store.people[id].born;

function newName(female) {
  const taken = new Set([...Object.values(store.people).map((person) => person.n), ...state.used]);
  const names = FAMILY_NAMES[female ? "women" : "men"];
  const free = names.filter((name) => !taken.has(name));
  return pickOne(free.length ? free : names);
}
const addNamed = (female, birth, more = {}) =>
  add({
    n: newName(female),
    ...(female ? { f: 1 } : {}),
    born: birth,
    ...(state.year - birth > 58 ? { dead: 1 } : {}),
    ...more,
  });

function marry(one, other) {
  store.people[one].wed = other;
  store.people[other].wed = one;
}
function partnerOf(id) {
  const person = store.people[id];
  return (person.wed ??= wedSomebody(id));
}
function wedSomebody(id) {
  const partner = addNamed(!store.people[id].f, born(id) + 2);
  store.people[partner].wed = id;
  return partner;
}

// Their father and mother, who are thought of the first time they're needed.
function parentsOf(id) {
  const person = store.people[id];
  if (!person.up) {
    const father = addNamed(false, person.born - 24, { work: pickOne(TRADES) });
    const mother = addNamed(true, person.born - 21);
    marry(father, mother);
    person.up = [father, mother];
  }
  return person.up;
}
const siblingOf = (id, female) => addNamed(female, born(id) + 2, { up: [...parentsOf(id)] });
const coupleOf = (id) => (store.people[id].f ? [partnerOf(id), id] : [id, partnerOf(id)]);

// Each makes `one` the anchor's cousin and so on, and gives back the link that would give it away.
const JOIN = {
  brother(one, anchor) {
    store.people[one].up = [...parentsOf(anchor)];
    return [one, "up"];
  },
  cousin(one, anchor) {
    const parent = parentsOf(anchor)[roll() < 0.6 ? 0 : 1];
    const other = siblingOf(parent, roll() < 0.5);
    store.people[one].up = coupleOf(other);
    return [other, "up"];
  },
  nephew(one, anchor) {
    const other = siblingOf(anchor, roll() < 0.5);
    store.people[one].up = coupleOf(other);
    store.people[other].born = born(one) - 22;
    return [other, "up"];
  },
  uncle(one, anchor) {
    const parent = parentsOf(anchor)[roll() < 0.6 ? 0 : 1];
    store.people[one].up = [...parentsOf(parent)];
    return [one, "up"];
  },
  inlaw(one, anchor) {
    marry(one, siblingOf(anchor, !store.people[one].f));
    return [one, "wed"];
  },
  soninlaw(one, anchor) {
    marry(one, addNamed(!store.people[one].f, born(one) + 2, { up: coupleOf(anchor) }));
    return [one, "wed"];
  },
};

const tiesOf = (id) => store.ties.filter((tie) => tie.a === id || tie.b === id);

function kindFor(one, anchor) {
  const older = born(anchor) - born(one);
  const single = !store.people[one].wed;
  if (older >= GENERATION) {
    return "uncle";
  }
  if (older <= -GENERATION) {
    return single && roll() < 0.4 ? "soninlaw" : "nephew";
  }
  const chance = roll();
  return single && chance < 0.35 ? "inlaw" : chance < 0.75 ? "cousin" : "brother";
}

function tie(one, anchor, { kind = kindFor(one, anchor), known, cold = roll() < COLD } = {}) {
  if (kind === "soninlaw" && anchor === store.holders.queen) {
    kind = "nephew"; // her daughters are the pharaoh's too, and the game knows whom they married
  }
  const cut = JOIN[kind](one, anchor);
  const isKnown = known ?? roll() > NOT_KNOWN;
  store.ties.push({
    a: one,
    b: anchor,
    kind,
    cut,
    why: Math.floor(roll() * REASONS.warm.length),
    ...(cold ? { cold: 1 } : {}),
    ...(isKnown ? { known: 1 } : { secret: 1 }),
  });
}

const keyOf = (id) => Object.keys(store.holders).find((key) => store.holders[key] === id);
const canHaveTie = (id) => tiesOf(id).length < MOST_TIES;
const anchorsFor = (key, own) =>
  Object.entries(store.holders).filter(
    ([other, id]) => other !== key && id !== own && !isRoyal(other) && canHaveTie(id),
  );

// The commander is a Libyan at first, and so is his family.
function firstTies() {
  const { holders } = store;
  const cityFor = (post) =>
    pickOne(
      anchorsFor(post, holders[post])
        .map(([key]) => key)
        .filter((key) => isCity(key) && (post !== "general" || LIBYAN_CITIES.includes(key))),
    );
  const [hidden, seen] =
    roll() < 0.5
      ? ["general", "governor"]
      : pickOne([
          ["priest", "general"],
          ["governor", "priest"],
        ]);
  const join = (post, city, more) =>
    city && !related(holders[post], holders[city]) && tie(holders[post], holders[city], more);
  join(hidden, cityFor(hidden), { known: false, cold: false });
  join(seen, cityFor(seen), { known: true });
  for (let tries = 0; store.ties.length < FIRST_TIES && tries < 30; tries++) {
    const loose = Object.entries(holders).filter(
      ([key, id]) => !isRoyal(key) && !tiesOf(id).length && !store.people[id].up,
    );
    const [key, id] = pickOne(loose);
    const [, anchor] = pickOne(anchorsFor(key, id)) || [];
    if (anchor) {
      tie(id, anchor);
    }
  }
}
const related = (one, other) => tiesOf(one).some((item) => item.a === other || item.b === other);

// The pharaoh's own family is written down already, by the rest of the game.
function placeRoyal({ key, n, child, relative }, id) {
  const { holders, people } = store;
  if (key === "king") {
    if (!people[id].up && state.king.from === "heir") {
      const father = add({ n: FATHER, born: born(id) - 46 + 17, dead: 1, ruled: 1 });
      const mother = add({ n: MOTHER, f: 1, born: born(id) - 26 });
      marry(father, mother);
      people[id].up = [father, mother];
    }
  } else if (key === "queen") {
    if (rulesAlone()) {
      people[id].up ??= [...parentsOf(holders.king)]; // her brother sits where a husband would
    } else {
      const last = people[people[holders.king].wed];
      if (last && last.n !== n) {
        delete last.wed;
      }
      marry(holders.king, id);
    }
  } else if (child) {
    placeChild(child, id);
  } else if (relative.rel === "brother" || relative.rel === "sister") {
    people[id].up ??= [...parentsOf(holders.king)];
  } else {
    // Nephews and nieces are the children of one brother or sister, who isn't at court.
    store.sibling ??= siblingOf(holders.king, roll() < 0.5);
    people[id].up = coupleOf(store.sibling);
  }
}

function placeChild(child, id) {
  const { holders, people } = store;
  const both = state.king.f ? [holders.queen, holders.king] : [holders.king, holders.queen];
  if (child.adopted) {
    people[id].taken = child.adopted;
    if (child.adopted === "city") {
      people[id].town = CITIES[ours().people.city?.city]?.n;
    }
    people[id].up = child.adopted === "husband" ? [holders.queen] : rulesAlone() ? [holders.king] : both;
  } else if (child.mother && child.mother !== people[holders.queen]?.n) {
    people[id].up = [holders.king, secondWife(child.mother)];
  } else {
    people[id].up = both;
  }
}

// She has no place at court of her own, so she is written down once she's a mother.
function secondWife(name) {
  const { second } = ours().people;
  const known = Object.keys(store.people).find((id) => store.people[id].n === name && !keyOf(+id));
  if (known) {
    return +known;
  }
  const { age = 25, kind, city } = second?.n === name ? second : {};
  const house = kind === "governor" && store.holders["city" + city];
  return add({
    n: name,
    f: 1,
    born: state.year - age,
    work: "the second wife",
    left: state.year,
    was: "royal", // she may still get the first one's place
    ...(house ? { up: coupleOf(siblingOf(house, false)) } : {}),
  });
}

// Somebody in the family who has married into the ruling house of a city.
function placeWeddings(now) {
  for (const { key, child, relative } of now) {
    const id = store.holders[key];
    const city = child?.city ?? relative?.city;
    const leader = city == null ? null : store.holders["city" + city];
    if (leader && !store.people[id].wed) {
      const partner = addNamed(!store.people[id].f, born(id), {
        up: coupleOf(siblingOf(leader, roll() < 0.5)),
      });
      const named = child?.spouse?.n;
      if (named) {
        store.people[partner].n = named;
      }
      marry(id, partner);
    } else if (child?.spouse?.n && !store.people[id].wed) {
      marry(id, addNamed(!store.people[id].f, born(id)));
      store.people[store.people[id].wed].n = child.spouse.n;
    }
  }
}

function letGo(key) {
  const person = store.people[store.holders[key]];
  person.left = state.year;
  person.was = isRoyal(key) || key === "queen" ? "royal" : key;
  delete store.holders[key];
  return person;
}

// Whoever follows the leader of a city is often from the same house.
function followsInCity(key, id, before) {
  const chance = roll();
  if (chance < 0.5 && store.people[before].born < born(id) - 17 && !store.people[before].fate) {
    store.people[id].up = coupleOf(before);
  } else if (chance < 0.5) {
    JOIN.brother(id, before);
  } else if (chance < 0.75) {
    JOIN[Math.abs(born(before) - born(id)) < GENERATION ? "cousin" : "nephew"](id, before);
  } else {
    return false;
  }
  return true;
}

// Three steps from anybody who matters is as far as the scroll goes back, so that saved games stay small.
function forgetTheRest() {
  const near = new Set(Object.values(store.holders));
  for (let step = 0; step < REMEMBERED; step++) {
    for (const id of [...near]) {
      const { up = [], wed } = store.people[id];
      [...up, wed, ...childrenOf(id)].forEach((other) => other && near.add(other));
    }
  }
  for (const id of Object.keys(store.people).map(Number)) {
    if (!near.has(id)) {
      delete store.people[id];
    }
  }
  for (const person of Object.values(store.people)) {
    if (person.wed && !near.has(person.wed)) {
      delete person.wed;
    }
    if (person.up?.some((id) => !near.has(id))) {
      delete person.up;
    }
  }
}
const childrenOf = (id) =>
  Object.keys(store.people)
    .map(Number)
    .filter((other) => store.people[other].up?.includes(id));

// Brings the scroll up to date with who holds which place. Anything may have changed since the last time.
export function familiesNow() {
  if (state.childhood || !state.king || !state.cities) {
    return null;
  }
  const begun = !state.families;
  state.families ??= { id: 0, dice: seed(), reign: state.reign, people: {}, holders: {}, ties: [] };
  store = state.families;
  const now = holdersNow();
  const left = {};
  for (const key in store.holders) {
    const holder = now.find((one) => one.key === key);
    const id = store.holders[key];
    if (!holder || clean(holder.n) !== store.people[id].n) {
      const person = letGo(key);
      left[key] = id;
      const child = state.kids.find((one) => key === "kid" + one.id);
      if (!holder && !child && isCity(key)) {
        person.fate = "lost";
      } else if (child?.at === "gone") {
        person.fate = "away";
      }
      const boy = ours().past?.boy;
      if (!holder && !child && boy && key === "kid" + boy.id && boy.fate !== "dead") {
        person.fate = boy.fate === "kept" ? "kept" : "away";
      }
    }
  }
  const fresh = [];
  for (const holder of now) {
    if (store.holders[holder.key]) {
      continue;
    }
    const name = clean(holder.n);
    // The same person in a new place: an heir who is crowned, or the leader of a city who came to court.
    const bride = holder.key === "queen" && store.people[store.holders.king].wed;
    const promised = bride && store.people[bride].n === name && !keyOf(bride) ? bride : 0; // they married before the crown
    const known =
      promised ||
      Object.keys(store.people)
        .map(Number)
        .find((id) => {
          const { n, left: since, dead, was } = store.people[id];
          const sameHouse =
            (isRoyal(holder.key) || holder.key === "queen") === (was === "royal") || holder.key === "king";
          return n === name && since > state.year - LONG_GONE && !dead && sameHouse && !keyOf(id);
        });
    const id = known || add({ n: name, ...(holder.f ? { f: 1 } : {}), born: state.year - (holder.age || 0) });
    if (holder.town) {
      store.people[id].town = holder.town;
    }
    delete store.people[id].left;
    delete store.people[id].fate;
    store.holders[holder.key] = id;
    if (!known) {
      fresh.push({ holder, id });
    }
    if (isRoyal(holder.key) || holder.key === "queen") {
      if (holder.key === "king") {
        delete store.sibling;
      }
      placeRoyal(holder, id);
    }
  }
  // Nobody has said what became of the others, so they died.
  for (const id of Object.values(left)) {
    if (!keyOf(id) && !store.people[id].fate) {
      store.people[id].dead = 1;
    }
  }
  store.ties = store.ties.filter((item) => keyOf(item.a) && keyOf(item.b));
  // Whoever takes the throne knows their own family.
  store.ties
    .filter((item) => item.a === store.holders.king || item.b === store.holders.king)
    .forEach(writeDown);
  if (begun) {
    firstTies();
  } else {
    fresh.forEach(({ holder, id }) => settleIn(holder, id, left[holder.key]));
  }
  placeWeddings(now);
  Object.values(store.holders).forEach(parentsOf);
  if (store.reign !== state.reign) {
    store.reign = state.reign;
    delete store.asking;
    forgetTheRest();
  }
  return store;
}

function settleIn({ key, stranger }, id, before) {
  // Somebody new who is already in the scroll as another one's relative stays as they are.
  if (isRoyal(key) || stranger || store.people[id].up) {
    return;
  }
  const plan = store.plans?.[key];
  delete store.plans?.[key];
  if (plan) {
    const anchor = plan.with && store.holders[plan.with];
    if (anchor) {
      tie(id, anchor, plan);
    }
    return;
  }
  if (isCity(key) && before && followsInCity(key, id, before)) {
    return;
  }
  if (roll() < NEWCOMER_HAS_FAMILY) {
    const [, anchor] = pickOne(anchorsFor(key, id)) || [];
    if (anchor) {
      // The pharaoh's wife is married already.
      const kind = key === "queen" ? pickOne(["cousin", "nephew"]) : undefined;
      tie(id, anchor, kind ? { kind } : {});
    }
  }
}

// For somebody who asks for a place at court: whose relative they'd be, or null. Nothing is written down until they get it.
export function familyOfCandidate(post, age, honest) {
  if (!familiesNow() || roll() > NEWCOMER_HAS_FAMILY) {
    return null;
  }
  const [key, anchor] = pickOne(anchorsFor(post, store.holders[post])) || [];
  if (!anchor) {
    return null;
  }
  const older = born(anchor) - (state.year - age);
  const kind =
    older >= GENERATION
      ? "uncle"
      : older <= -GENERATION
        ? pickOne(["soninlaw", "nephew"])
        : pickOne(["cousin", "cousin", "inlaw", "brother"]);
  return { with: key, name: store.people[anchor].n, kind, f: store.people[anchor].f || 0, known: honest };
}

// `family` is what familyOfCandidate gave, or null for somebody who has nobody.
export function writeInFamily(post, family) {
  if (state.families) {
    state.families.plans = { ...state.families.plans, [post]: family || { none: 1 } };
  }
  familiesNow();
}

export function setFate(key, fate) {
  familiesNow();
  const person = store?.people[store.holders[key]];
  if (person) {
    person.fate = fate;
    if (fate === "killed") {
      person.dead = 1;
    }
  }
}

// ---- What can be read ----

export const personById = (id) => state.families.people[id];
export const idOf = (key) => state.families?.holders[key];
export const holderKey = (id) =>
  Object.keys(state.families.holders).find((key) => state.families.holders[key] === id);
export const ageOf = (id) => state.year - personById(id).born;

// All the ties of whoever holds a place, seen from their side: { tie, key, id } of the other one, and `is`, what the other
// one is to them.
const TURNED_ROUND = { uncle: "nephew", nephew: "uncle", soninlaw: "fatherinlaw", fatherinlaw: "soninlaw" };
export function relativesOf(key) {
  const families = familiesNow();
  const own = families?.holders[key];
  return own
    ? families.ties
        .filter((item) => item.a === own || item.b === own)
        .map((item) => {
          const id = item.a === own ? item.b : item.a;
          return {
            tie: item,
            id,
            key: holderKey(id),
            is: item.a === own ? TURNED_ROUND[item.kind] || item.kind : item.kind,
          };
        })
    : [];
}

// Whether the scribes have noticed that something about somebody is missing.
export const hasGap = (id) => state.families.ties.some((item) => !item.known && item.a === id);

const isCut = (one, link) =>
  state.families.ties.some((item) => {
    const [id, kind] = item.cut;
    return (
      !item.known &&
      kind === link &&
      (id === one || (link === "wed" && state.families.people[id].wed === one))
    );
  });

// The links that the scroll shows.
export const parentsShown = (id) => (isCut(id, "up") ? [] : personById(id).up || []);
export const partnerShown = (id) => (isCut(id, "wed") ? null : personById(id).wed || null);

const FURTHEST = 5; // steps: a cousin is four away, and a brother-in-law's cousin more
const MOST_SHOWN = 8;

// The part of the scroll around one person: everybody who matters and is close enough, and the people in between.
// Gives back { id, row } for each, where row 0 is the person's own generation and -1 their parents'.
export function treeAround(id) {
  const all = Object.keys(state.families.people).map(Number);
  const down = {};
  all.forEach((other) => parentsShown(other).forEach((parent) => (down[parent] ??= []).push(other)));
  const found = new Map([[id, { row: 0, step: 0, from: null }]]);
  const queue = [id];
  for (const one of queue) {
    const { row, step } = found.get(one);
    if (step === FURTHEST) {
      continue;
    }
    const partner = partnerShown(one);
    const next = [
      ...(partner ? [[partner, row]] : []),
      ...parentsShown(one).map((other) => [other, row - 1]),
      ...(down[one] || []).map((other) => [other, row + 1]),
    ];
    for (const [other, at] of next) {
      if (!found.has(other)) {
        found.set(other, { row: at, step: step + 1, from: one });
        queue.push(other);
      }
    }
  }
  const matters = queue.filter((one) => one !== id && holderKey(one)).slice(0, MOST_SHOWN);
  const shown = new Set([id, ...parentsShown(id)]);
  for (let one of matters) {
    for (; one; one = found.get(one).from) {
      shown.add(one);
    }
  }
  for (const one of [...shown]) {
    // Both parents of anybody who hangs from one of them, and whoever they married if it was only a name.
    if (parentsShown(one).some((parent) => shown.has(parent))) {
      parentsShown(one).forEach((parent) => found.has(parent) && shown.add(parent));
    }
  }
  return [...shown].map((one) => ({ id: one, row: found.get(one).row }));
}

// ---- What the scribes find out ----

export const askingAbout = () => state.families?.asking || null;
export function askAbout(id) {
  state.families.asking = id;
}
export function hiddenTie(id) {
  return state.families.ties.find((item) => !item.known && (!id || item.a === id));
}
export function writeDown(item) {
  item.known = 1;
}

export const closeness = {
  brother: 1,
  soninlaw: 0.8,
  fatherinlaw: 0.8,
  uncle: 0.7,
  nephew: 0.7,
  inlaw: 0.6,
  cousin: 0.6,
};
export const leadsFaction = (key) => LEADERS.includes(key) || key === "queen";
export const familyDice = () => (familiesNow() ? roll() : 1);
