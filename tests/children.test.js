// The people's children: growing up in a city, learning its trade, and coming of age.
import { test } from "node:test";
import assert from "node:assert/strict";

let dice = 11;
Math.random = () => (dice = (dice * 16807) % 2147483647) / 2147483647;

const { newGame } = await import("../src/rules/new-game.js");
const { childrenPassSeason } = await import("../src/rules/children.js");
const { teachChildren } = await import("../src/rules/teachers.js");
const { peopleJoin } = await import("../src/rules/deaths.js");
const { headcount } = await import("../src/rules/work.js");
const { CITIES } = await import("../src/text/cities.js");
const stateModule = await import("../src/rules/state.js");
const now = () => stateModule.state;
const aswan = CITIES.findIndex((city) => city.id === "ele");

function years(number, { folk = 50, hungry = false } = {}) {
  for (let season = 0; season < number * 3; season++) {
    now().season = season % 3;
    now().cities[aswan].folk = folk;
    childrenPassSeason(hungry);
  }
}

function startWithCrew() {
  newGame();
  now().crews = { quarry: { practice: 5, hands: 3, turn: 0 } };
  years(1);
}

test("nobody comes of age for four years, and then somebody does every year", () => {
  newGame();
  const start = headcount();
  years(4);
  assert.equal(headcount(), start);
  years(1);
  assert.equal(headcount(), start + 20);
});

test("a happy city raises more, and a hungry one raises fewer and forgets", () => {
  const results = [{ folk: 70 }, { folk: 50 }, { folk: 30, hungry: true }].map((care) => {
    startWithCrew();
    const start = headcount();
    years(4, care);
    return [headcount() - start, now().crews.quarry.practice];
  });
  assert.deepEqual(results, [
    [40, 6],
    [20, 5],
    [0, 4],
  ]);
});

test("a visit is felt years later, and only where children learn a trade so far", () => {
  newGame();
  now().crews = { quarry: { practice: 5, hands: 3, turn: 0 } };
  years(1);
  teachChildren(aswan, "trade");
  teachChildren(aswan, "trade");
  teachChildren(aswan, "scribes");
  teachChildren(0, "trade");
  const start = headcount();
  assert.equal(now().crews.quarry.practice, 5);
  years(4);
  assert.equal(headcount(), start + 30);
  assert.equal(now().crews.quarry.practice, 5.5);
  assert.equal(now().cities[0].young, undefined);
});

test("new people fill the gaps first, then start a new hundred", () => {
  newGame();
  const people = now().people;
  now().short = 30;
  peopleJoin(20);
  assert.deepEqual([now().people, now().short], [people, 10]);
  peopleJoin(20);
  assert.deepEqual([now().people, now().short], [people + 1, 90]);
});
