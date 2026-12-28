// A season is four months, each spent at court, with the workers or in a city.
import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";
import { visit } from "../src/events/audiences.js";
import { visitCity } from "../src/events/city-visits.js";
import { newGame } from "../src/rules/new-game.js";
import { standWith } from "../src/rules/stand.js";
import { state } from "../src/rules/state.js";
import { boatReady, canSailTo, monthNow, monthsLeft, monthsNextSeason } from "../src/rules/time.js";

beforeEach(() => {
  newGame();
  state.aud = 4;
  state.barge = 1;
});

test("four months can be spent on any mix of court and cities", () => {
  assert.equal(monthNow(), 1);
  assert.ok(visit("priest"));
  assert.ok(visitCity(1));
  assert.ok(visitCity(6));
  assert.equal(monthNow(), 4);
  assert.ok(visit("general"));
  assert.equal(monthsLeft(), 0);
  assert.equal(visit("governor"), null);
  assert.equal(visitCity(2), null);
});

test("a city is visited once a season", () => {
  assert.ok(visitCity(1));
  assert.equal(canSailTo(1), false);
  assert.equal(visitCity(1), null);
  assert.equal(monthsLeft(), 3);
});

test("time with the workers takes a month", () => {
  assert.ok(standWith("delta"));
  assert.equal(monthsLeft(), 3);
});

test("giving a whole season leaves no time for anything", () => {
  visit("general")
    .opts.find((option) => option.sub === "All your time this season")
    .f();
  assert.equal(monthsLeft(), 0);
  assert.equal(boatReady(), false);
});

test("a resting pharaoh can hold court but not sail", () => {
  state.barge = 0;
  assert.equal(boatReady(), false);
  assert.ok(visit("queen"));
});

test("an old or ill pharaoh has fewer months, and never fewer than two", () => {
  state.king.ill = null;
  state.king.age = 30;
  assert.equal(monthsNextSeason(), 4);
  state.king.age = 65;
  assert.equal(monthsNextSeason(), 3);
  Object.assign(state, { tired: 1, grief: 3 });
  assert.equal(monthsNextSeason(), 2);
});

test("a pharaoh at war has no time at all", () => {
  state.away = { king: 1, t: 2 };
  assert.equal(monthsLeft(), 0);
  assert.equal(boatReady(), false);
});
