// Reading the sacred scrolls: the pharaoh is changed by it, a child interrupts, a scroll is made, and the scrolls can move.
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { beforeEach, test } from "node:test";
import { visitCity } from "../src/events/city-visits.js";
import { visitHouseOfLife } from "../src/events/house-of-life.js";
import { childWhileReading, interrupted } from "../src/events/reading-with-a-child.js";
import { matterStore } from "../src/matters/tools.js";
import { ABYDOS, books, booksAreIn, ownScroll, scrollAtTheEnd } from "../src/rules/books.js";
import { newChild } from "../src/rules/family.js";
import { chance, laterPassesMonth } from "../src/rules/later.js";
import { newGame } from "../src/rules/new-game.js";
import { findPerson } from "../src/rules/people-lookup.js";
import { state } from "../src/rules/state.js";
import { CITIES } from "../src/text/cities.js";
import { PASSAGES, PARTS, SCROLL_PICTURES } from "../src/text/coming-forth.js";
import { KEEPER, OWN } from "../src/text/house-of-life.js";
import { signsFor } from "../src/text/name-signs.js";
import { CHILD_NAMES, ROYAL_NAMES } from "../src/text/people.js";
import { goTo } from "./stay-helper.js";

Object.assign(chance, { begins: 1, goesOn: 1 }); // nothing here is left to chance

const THEBES = 4;
const MEMPHIS = CITIES.findIndex(({ id }) => id === "mem");
let child;

beforeEach(() => {
  newGame();
  Object.assign(state, { q: [], aud: 4, gold: 20 });
  child = newChild(null, 8, 0);
  Object.assign(child, { at: "home", love: 50 });
  child.tr[2] = 2;
  state.kids = [child];
  state.king.tr = [1, 1, 2, 1, 1];
});

const choose = (scene, words) => {
  const option = scene.opts.find(({ t }) => t.includes(words));
  assert.ok(option, "no option with: " + words + " in " + scene.opts.map(({ t }) => t));
  return option.f();
};

// Everything that comes back over so many months, by whoever says it.
function months(count) {
  const scenes = [];
  for (let month = 0; month < count; month++) {
    matterStore().month++;
    laterPassesMonth();
    scenes.push(...state.q.splice(0));
  }
  return scenes;
}

test("the scrolls are in Abydos, and reading them is a place to go on a stay", () => {
  const scene = goTo(visitCity(ABYDOS), "The House of Life");
  assert.match(scene.text, /lamps/);
  assert.equal(findPerson("keeper").n, state.books.keeper.n);
  const reading = goTo(scene, "Let me read it");
  assert.equal(reading.read.scroll, "house");
  assert.throws(() => goTo(visitCity(THEBES), "The House of Life"));
});

test("reading goes on with the stay afterwards, and keeps the place", () => {
  const reading = goTo(goTo(visitCity(ABYDOS), "The House of Life"), "Let me read it");
  const noticed = reading.read.done({ longest: "swallow", at: 0.3 });
  assert.match(noticed.text, /swallow/);
  const next = choose(choose(noticed, "on the river"), "Go on");
  assert.ok(next.opts.length > 1, "the stay goes on");
  assert.equal(state.king.page, 0.3);
  assert.ok(visitHouseOfLife(ABYDOS, null).opts.some(({ t }) => t === KEEPER.readOn[0]));
});

test("reading and believing makes the pharaoh devout, and doubting it does the opposite", () => {
  const read = (thought) => {
    const reading = choose(visitHouseOfLife(ABYDOS, null), "Let me read it");
    choose(reading.read.done({ longest: "osiris", at: 1 }), thought);
  };
  read("I believe");
  read("I believe");
  assert.equal(state.king.tr[2], 1);
  Object.assign(state.king, { tr: [1, 1, 2, 1, 1], lean: null });
  for (let count = 0; count < 5; count++) {
    read("a man wrote it");
  }
  assert.equal(state.king.tr[2], 3);
});

test("somebody who rolls it up at once isn’t changed", () => {
  const before = JSON.stringify(state.king.tr);
  const reading = choose(visitHouseOfLife(ABYDOS, null), "Let me read it");
  assert.equal(reading.read.done({ longest: null, at: 1 }).text, KEEPER.noticed.nothing);
  assert.equal(JSON.stringify(state.king.tr), before);
});

test("a child interrupts after a while, with one line and one answer", () => {
  const company = childWhileReading(child);
  assert.equal(company.speaks(2), null);
  const { love } = child;
  const { opts, text } = company.speaks(3);
  assert.ok(text.split(" ").length < 20, "it should be over quickly");
  assert.equal(opts.length, 3);
  const come = opts.find(({ leave }) => leave);
  assert.match(come.t, /Come on, then/);
  opts.forEach((option) => assert.equal(option.f(), undefined, "nothing more is said"));
  assert.ok(child.love > love);
  assert.equal(company.speaks(9, true), null, "once is enough");
  assert.equal(childWhileReading(null).speaks(9), null);
});

test("somebody who has read before is left alone most of the time", () => {
  state.king.read = 1;
  interrupted.again = 0;
  assert.equal(childWhileReading(child).speaks(9, true), null);
  interrupted.again = 1;
  assert.ok(childWhileReading(child).speaks(9, true));
});

test("reading with a child makes them more devout, and comes back months later", () => {
  for (let count = 0; count < 2; count++) {
    const company = childWhileReading(child);
    choose(company.speaks(3), "read it with me");
    assert.equal(company.sits(), "kid0");
    company.closed();
  }
  assert.equal(child.tr[2], 1);
  assert.ok(months(4).some(({ text }) => /broken pot/.test(text)));
});

test("a child who is told no goes or stays, depending on who they are", () => {
  const told = () => {
    const company = childWhileReading(child);
    choose(company.speaks(3), "Not now");
    return company.sits();
  };
  assert.equal(told(), null);
  child.tr[2] = 0;
  assert.equal(told(), "kid0");
});

function order() {
  let scene = choose(visitHouseOfLife(ABYDOS, null), "one of my own");
  scene = choose(choose(scene, "lake of fire"), "The crocodile");
  choose(scene, "That’s all that I need");
}

test("a scroll of your own takes four months, and a gap was left in it", () => {
  order();
  assert.equal(state.gold, 17);
  assert.equal(ownScroll(), null);
  const [arrives] = months(4);
  assert.match(arrives.text, /three cloths/);
  const { read } = choose(arrives, "I want to see it");
  assert.deepEqual(read.parts, ["fire", "crocodile", "scales"]);
  const gap = read.done({ longest: "fire", at: 1 });
  choose(gap, "Hand me the brush");
  assert.equal(ownScroll().name, state.king.n);
  assert.equal(scrollAtTheEnd(), OWN.atTheEnd);
});

test("a child may write their own name in the gap, and it stays there to the end", () => {
  order();
  const { read } = choose(months(4)[0], "I want to see it");
  choose(read.done({ longest: "fire", at: 1 }), "Leave it empty");
  const [wrote] = months(5);
  assert.equal(wrote.who, "kid0");
  choose(wrote, "together");
  assert.equal(ownScroll().name, child.n);
  assert.ok(scrollAtTheEnd().includes(child.n));
});

test("moving the scrolls is a scandal, is heard of for months, and can be undone", () => {
  const abydos = state.cities[ABYDOS];
  const before = abydos.bond;
  choose(choose(visitHouseOfLife(ABYDOS, null), "safer somewhere else"), CITIES[THEBES].n);
  assert.ok(booksAreIn(THEBES));
  assert.ok(abydos.bond < before);
  assert.match(visitHouseOfLife(ABYDOS, null).text, /labels/);
  assert.match(visitHouseOfLife(THEBES, null).text, /lamps/);
  const scenes = months(11); // the last news takes at most two months and then nine
  assert.equal(scenes.length, 3);
  scenes.forEach(({ text }) => assert.doesNotMatch(text, /\{/));
  choose(scenes[1], "going home");
  assert.ok(booksAreIn(ABYDOS));
});

test("news about the scrolls stops once they are home", () => {
  choose(choose(visitHouseOfLife(ABYDOS, null), "safer somewhere else"), CITIES[MEMPHIS].n);
  choose(visitHouseOfLife(ABYDOS, null), "back to Abydos");
  assert.deepEqual(months(11), []);
  assert.equal(books().at, ABYDOS);
});

test("every part has its picture and its words, in order from right to left", () => {
  const places = PASSAGES.map(({ at }) => at);
  assert.deepEqual(
    places,
    [...places].sort((one, other) => other - one),
  );
  const keys = PASSAGES.map(({ key }) => key);
  keys.forEach((key) => assert.ok(KEEPER.noticed[key], key));
  Object.values(PARTS).forEach(({ as }) => assert.ok(keys.includes(as), as));
  assert.deepEqual([...Object.keys(OWN.parts), "scales"].sort(), Object.keys(PARTS).sort());
  for (const name of [...SCROLL_PICTURES, ...Object.keys(PARTS).map((key) => "part-" + key)]) {
    assert.ok(existsSync("public/scroll/" + name + ".webp"), name);
  }
});

test("every royal name can be written in signs", () => {
  const names = [ROYAL_NAMES.k, ROYAL_NAMES.kf, CHILD_NAMES.s, CHILD_NAMES.d, ["Yuput", "Padiamun"]].flat();
  names.forEach((name) => assert.ok(signsFor(name).length, name));
});
