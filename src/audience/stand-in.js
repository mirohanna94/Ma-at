// When the pharaoh doesn't want to see somebody, somebody else does. The vizier hears most people, and the queen hears the
// children. Whoever it is tries every answer in their head and gives the one they like best, so what happens to people
// depends on who the pharaoh leaves them to. A greedy vizier who can't be trusted sometimes keeps what was meant for them.
import { note, shiftBond, shiftLoyalty } from "../rules/chronicle.js";
import { FACTION_OF, FACTIONS } from "../rules/factions.js";
import { comeBackLater } from "../rules/later.js";
import { deedPullsKing, whileOthersDecide } from "../rules/nature.js";
import { nameOfPost } from "../rules/people-names.js";
import { findPerson } from "../rules/people-lookup.js";
import { pick, random } from "../rules/random.js";
import { is } from "../rules/sliders.js";
import { state } from "../rules/state.js";
import { SEEN_TO } from "./text.js";
import { leaveLine, line, nobodyAskedFor, sendToTheLine, stillWaiting, whoWaits } from "./line.js";
import { remember } from "./what-if.js";

const MOST_TRIES = 40; // answers thought through for one visitor
const DEEPEST = 3; // answers in a row
const KEEPS_IT = 0.5; // how often a crooked vizier keeps what was meant for somebody
const COLDER = 2; // what it does to somebody at court to be passed on, and twice that if they were left standing
const KEPT_ON_THE_LIST = 12;
const NOTHING_SAID = /\?$|^(Go on|Yes|No|Good|Thank you|I see)\.$/; // a question isn’t an answer either

// ---------- Who sees them instead ----------

const isFamily = (who) => who === "queen" || /^(wed-|kid|kin)/.test(who);
const queenIsHere = () => !!state.pers.queen && !state.marriage?.alone;

// The post of whoever would see to them. The vizier, the queen and a second wife can also be told to decide for themselves.
export function standInFor(who) {
  return isFamily(who) && queenIsHere() ? "queen" : "vizier";
}
export const decidesAlone = (who) => who === standInFor(who) || who.startsWith("wed-");

const isCrooked = (post) =>
  post === "vizier" && state.pers.vizier.honest < 0.5 && state.pers.vizier.greed > 0.6;

// ---------- What they want ----------

const STORES = { grain: 1, gold: 3, stone: 1, wine: 1 };
const sum = (list, value) => list.reduce((total, item) => total + (value(item) || 0), 0);

// How well Egypt is doing, in the eyes of somebody with this nature.
function wellBeing(nature) {
  const wants = (word, much, little = 1) => (is(nature, word) ? much : little);
  const goods = wants("grasping", 1.8, 0.7);
  const people = wants("grasping", 0.5) * wants("harsh", 0.6, 1.2);
  const stores = sum(Object.keys(STORES), (thing) => {
    const short = state[thing] < (thing === "grain" ? 25 : 2) ? 2 : 1;
    return state[thing] * STORES[thing] * short;
  });
  const cities = sum(
    state.cities,
    (city) => city.folk + city.you * 0.5 + city.bond * 0.6 + city.god * wants("devout", 0.6, 0.1),
  );
  const court = sum(FACTIONS, (faction) => {
    const { L: loyalty, plot } = state.fac[faction];
    const dear =
      (faction === "army" && is(nature, "brave")) || (faction === "priests" && is(nature, "devout"));
    return loyalty * (dear ? 2 : 1.2) - plot * 0.5;
  });
  const children = sum(state.kids, (child) => (child.at === "dead" ? -200 : child.love * 0.8));
  return stores * goods + cities * people + court + children + state.people * 8;
}

const storesNow = () => Object.fromEntries(Object.keys(STORES).map((thing) => [thing, state[thing]]));

// ---------- Choosing an answer ----------

const answersTo = (scene) =>
  (scene?.opts || []).filter((option) => !option.asking && !option.only && (!option.ok || option.ok()));

// Walks through the answers one after another. `path` is the number of each answer.
function walk(scene, path, each) {
  let now = scene;
  for (const step of path) {
    const option = answersTo(now)[step];
    if (!option) {
      return null;
    }
    now = option.f();
    each?.(option);
  }
  return now;
}

// Every way this could go, as { path, worth, spent }.
function waysToSettle(scene, nature) {
  const putBack = remember(state, line);
  const before = wellBeing(nature);
  const stores = storesNow();
  const ways = [];
  const left = answersTo(scene).map((_, index) => [index]);
  for (let tries = 0; left.length && tries < MOST_TRIES; tries++) {
    const path = left.shift();
    try {
      const next = walk(scene, path);
      const more = answersTo(next);
      if (more.length && path.length < DEEPEST) {
        left.push(...more.map((_, index) => [...path, index]));
      }
      if (!more.length || path.length === DEEPEST) {
        const spent = Object.fromEntries(
          Object.keys(STORES).map((thing) => [thing, Math.max(0, stores[thing] - state[thing])]),
        );
        ways.push({ path, worth: wellBeing(nature) - before + random(), spent });
      }
    } finally {
      putBack();
    }
  }
  return ways.sort((one, other) => other.worth - one.worth);
}

const costs = ({ spent }) => spent.gold * STORES.gold + spent.grain;

// Does it for good. Gives back the words of the answer that mattered.
function goThrough(scene, path) {
  let said = "";
  let mattered = 0;
  let before = JSON.stringify(state);
  let now = walk(scene, path, (option) => {
    const after = JSON.stringify(state);
    const change = after === before ? 0 : 1;
    if (!said || (change && !mattered) || NOTHING_SAID.test(said)) {
      said = option.t;
      mattered = change;
    }
    before = after;
  });
  for (let count = 0; count < 30 && answersTo(now).length; count++) {
    now = answersTo(now).at(-1).f();
  }
  return said;
}

// What the answer would have been called, without giving it.
function wordsOf(scene, path) {
  const putBack = remember(state, line);
  try {
    return goThrough(scene, path);
  } finally {
    putBack();
  }
}

// The stand-in finds a place for a building, too.
function choosePlaces(first) {
  const places = state.q.slice(first).filter((scene) => scene.kind === "place");
  state.q = state.q.filter((scene) => !places.includes(scene));
  for (const place of places) {
    const sites = place.list.filter((site) => !site.ok || site.ok());
    if (sites.length) {
      place.pick(pick(sites).id);
    }
  }
}

// ---------- Being seen by somebody else ----------

function feelPassedOn(who, change) {
  if (who.startsWith("noble")) {
    shiftBond(+who.slice(5), -change);
  } else if (who.startsWith("kid")) {
    const child = state.kids[+who.slice(3)];
    child.love = Math.max(0, child.love - change * 1.5);
  } else if (FACTION_OF[who]) {
    shiftLoyalty(FACTION_OF[who], -change);
  }
}

const firstWords = (text = "") => (text.match(/^.*?[.?!](?=\s|$)/s) || [text])[0];

function writeDown(entry) {
  state.seenTo = [...(state.seenTo || []), entry].slice(-KEPT_ON_THE_LIST);
}

// The visitor goes home with nothing, the pharaoh hears that they were given it, and the vizier has it.
function keepForHimself(visitor, best, cheap) {
  const { scene, name } = visitor;
  const said = wordsOf(scene, best.path);
  goThrough(scene, cheap.path);
  const kept = {};
  for (const thing of ["gold", "grain"]) {
    const amount = Math.min(state[thing], best.spent[thing]);
    if (amount > 0) {
      kept[thing] = amount;
      state[thing] -= amount;
    }
  }
  state.pers.vizier.caught = 1; // a search of his house would find it (src/rules/characters.js)
  const { n, r, f, look } = findPerson(scene.who) || {};
  comeBackLater("sent-away-at-the-door", [2, 4], {
    who: scene.who,
    name,
    person: look && !scene.who.startsWith("noble") ? { n, r, f, look } : null,
    vizier: nameOfPost("vizier"),
    asked: firstWords(scene.text),
    kept,
  });
  return said;
}

// Somebody else sees a visitor. `left` is true for those who were still waiting when the season ended.
export function leaveTo(visitor, how) {
  return whileOthersDecide(() => seenBySomebodyElse(visitor, how));
}

function seenBySomebodyElse(visitor, { left = false } = {}) {
  const { scene, name } = visitor;
  const who = whoWaits(visitor);
  leaveLine(visitor);
  const post = standInFor(who);
  const alone = decidesAlone(who);
  const by = alone ? name : nameOfPost(post);
  const first = state.q.length;
  let said = "";
  if (scene.passOn) {
    scene.passOn(post); // matters have a way of their own to be settled by somebody else
  } else {
    const ways = waysToSettle(scene, state.pers[post]);
    const best = ways[0];
    const dear = ways.find((way) => costs(way) > 0);
    const cheap = dear && ways.find((way) => !costs(way));
    if (cheap && !alone && isCrooked(post) && random() < KEEPS_IT) {
      said = keepForHimself(visitor, dear, cheap);
    } else if (best) {
      said = goThrough(scene, best.path);
    }
  }
  choosePlaces(first);
  // Whatever follows from the answer waits at the door as well, unless it is urgent.
  nobodyAskedFor(first);
  sendToTheLine();
  if (!alone) {
    feelPassedOn(who, left ? COLDER * 2 : COLDER);
  }
  if (NOTHING_SAID.test(said)) {
    said = "";
  }
  const how =
    scene.kind === "matters"
      ? "matters"
      : alone
        ? said
          ? "decided"
          : "alone"
        : said
          ? "answered"
          : "listened";
  const what = SEEN_TO[how]
    .replaceAll("{by}", by)
    .replaceAll("{name}", name || "")
    .replaceAll("{said}", said);
  writeDown({ who, n: name, by, what, turn: state.turn });
  return what;
}

// Tells the pharaoh in the news, too.
export function handOver(visitor) {
  note(leaveTo(visitor));
}

// The season ends, and those who are still there are sent to somebody who has time.
export function seasonEndsForThoseWaiting() {
  const waiting = [...stillWaiting()];
  if (!waiting.length) {
    return;
  }
  waiting.forEach((visitor) => leaveTo(visitor, { left: true }));
  deedPullsKing("sentAwayUnheard");
  const vizier = nameOfPost("vizier");
  note((waiting.length === 1 ? SEEN_TO.leftOne : SEEN_TO.leftMany).replaceAll("{by}", vizier));
}
