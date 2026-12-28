// Checks how people take the king's deeds, keep secrets and hide what they feel.
import { beforeEach, test } from "node:test";
import assert from "node:assert/strict";

let dice = 1;
Math.random = () => (dice = (dice * 16807) % 2147483647) / 2147483647;

const { newGame } = await import("../src/rules/new-game.js");
const feelings = await import("../src/rules/feelings.js");
const { rollNature } = await import("../src/rules/sliders.js");
const stateModule = await import("../src/rules/state.js");
const now = () => stateModule.state;

beforeEach(() => {
  dice = 7919;
  newGame();
  for (const faction in now().fac) {
    now().fac[faction].L = 50;
  }
  now().pers.priest = { ...rollNature("believer"), tr: [2, 2, 0, 2, 1] };
  now().pers.general = { ...rollNature("kind"), tr: [2, 0, 2, 1, 1] };
  now().pers.governor = { ...rollNature("fair"), tr: [2, 2, 2, 1, 0] };
});

test("one deed moves people in different directions, and they remember why", () => {
  feelings.doDeed("You fed the villages from the gods’ tables", { bread: 2, gods: -3 });
  assert.ok(feelings.loyaltyOf("priests") < 50);
  assert.ok(feelings.loyaltyOf("army") > 50);
  assert.equal(feelings.memoriesOf("priests")[0].why, "gods");
});

test("a deep hurt fades to half and stays there", () => {
  feelings.doDeed("You emptied the temple", { gods: -3 });
  const { first } = feelings.memoriesOf("priests")[0];
  for (let season = 0; season < 60; season++) {
    feelings.feelingsPassSeason();
  }
  assert.equal(feelings.memoriesOf("priests")[0].v, first / 2);
});

const liedAboutBull = () =>
  feelings.doDeed(
    "You found the bull",
    { gods: 1 },
    { lie: { witnesses: ["priests"], tags: { truth: -2, gods: -2 }, found: "The bull was painted" } },
  );

test("a witness who is fond of the king keeps the secret", () => {
  liedAboutBull();
  now().fac.priests.L = 90;
  feelings.feelingsPassSeason();
  assert.deepEqual(now().feel.lies[0].knows, ["priests"]);
});

test("a witness who isn't tells someone, who feels fooled", () => {
  liedAboutBull();
  now().fac.priests.L = 40;
  const before = feelings.loyaltyOf("gov");
  feelings.feelingsPassSeason();
  assert.deepEqual(now().feel.lies[0].knows, ["priests", "gov"]);
  assert.ok(feelings.loyaltyOf("gov") < before);
  assert.equal(feelings.memoriesOf("gov").at(-1).why, "fooled");
});

test("someone already devoted only loses what a lie really gained", () => {
  now().fac.priests.L = 40;
  now().fac.gov.L = 99;
  feelings.doDeed(
    "You gave the governors a feast",
    { wealth: 3 },
    { lie: { witnesses: ["priests"], tags: { gods: 0 }, found: "The feast was borrowed" } },
  );
  now().fac.priests.L = 40;
  assert.equal(feelings.loyaltyOf("gov"), 100);
  feelings.feelingsPassSeason();
  assert.equal(feelings.loyaltyOf("gov"), 95); // the 1 it gained, and 4 for being fooled
});

test("a dishonest person looks warmer than they are, and an honest one doesn't", () => {
  now().fac.gov.L = 20;
  now().pers.governor.honest = 0;
  assert.ok(feelings.loyaltyShown("gov") > 55);
  now().pers.governor.honest = 1;
  assert.equal(feelings.loyaltyShown("gov"), 20);
});

test("an honest spy comes back with roughly the truth", () => {
  now().pers.eyes.honest = 1;
  now().fac.army.L = 30;
  feelings.followPerson("army");
  const [found] = feelings.spyFindings();
  assert.equal(found.who, "general");
  assert.ok(Math.abs(found.at - 30) <= 5);
});

test("a game saved before feelings existed still works", () => {
  delete now().feel;
  feelings.feelingsPassSeason();
  assert.deepEqual(feelings.spyFindings(), []);
});
