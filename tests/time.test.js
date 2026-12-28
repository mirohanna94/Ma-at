// The last of a season goes to one more audience or a trip by boat, never both.
import assert from "node:assert/strict";
import { test } from "node:test";

const { newGame } = await import("../src/rules/new-game.js");
const { visit } = await import("../src/events/audiences.js");
const { visitCity } = await import("../src/events/city-visits.js");
const { standWith } = await import("../src/rules/stand.js");
const { audiencesLeft, boatReady, lastAudience } = await import("../src/rules/time.js");
const now = async () => (await import("../src/rules/state.js")).state;

async function start() {
  newGame();
  const game = await now();
  game.aud = 3;
  game.barge = 1;
  return game;
}

test("a fourth audience keeps the boat at home", async () => {
  await start();
  for (const who of ["priest", "general", "governor"]) {
    assert.ok(visit(who));
  }
  assert.ok(lastAudience());
  assert.ok(boatReady());
  assert.ok(visit("queen"));
  assert.equal(boatReady(), false);
  assert.equal(visitCity(1), null);
  assert.equal(visit("eyes"), null);
});

test("sailing leaves three audiences, before or after", async () => {
  await start();
  assert.ok(visit("priest"));
  assert.ok(visitCity(1));
  assert.equal(audiencesLeft(), 2);
  assert.ok(visit("general"));
  assert.ok(visit("governor"));
  assert.equal(visit("queen"), null);
});

test("a day with the workers can be the last thing", async () => {
  const game = await start();
  game.aud = 0;
  assert.ok(standWith("delta"));
  assert.equal(boatReady(), false);
});

test("giving a whole season leaves no time to sail", async () => {
  await start();
  visit("general")
    .opts.find((option) => option.sub === "All your time this season")
    .f();
  assert.equal(audiencesLeft(), 0);
  assert.equal(boatReady(), false);
});

test("a pharaoh at war has no time at all", async () => {
  const game = await start();
  game.away = { king: 1, t: 2 };
  assert.equal(audiencesLeft(), 0);
  assert.equal(boatReady(), false);
});
