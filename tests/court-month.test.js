// A month at court: settle one matter, choose who deals with the other, and hear about it later.
import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";
import { visit } from "../src/events/audiences.js";
import { visitCity } from "../src/events/city-visits.js";
import { goTo } from "./stay-helper.js";
import { newGame } from "../src/rules/new-game.js";
import { savedGame } from "../src/rules/saving.js";
import { passSeason } from "../src/rules/season.js";
import { state } from "../src/rules/state.js";
import { monthsLeft } from "../src/rules/time.js";

const waiting = (kind) => state.q.filter((scene) => scene.kind === kind);
const months = () => state.matters.month;

beforeEach(() => {
  newGame();
  state.q = [];
});

test("two matters wait after an audience, and the one you leave goes to somebody", () => {
  visit("priest");
  const [choice] = waiting("matters");
  assert.equal(choice.opts.length, 3);
  assert.ok(choice.opts[0].f().text);
  const [helper] = waiting("helper");
  assert.ok(helper.opts.length >= 5);
  assert.ok(helper.opts[0].f().text);
});

test("turning both away asks about each of them", () => {
  visit("priest");
  const first = waiting("matters")[0].opts.at(-1).f();
  assert.equal(first.kind, "helper");
  assert.equal(waiting("helper").length, 1);
  assert.equal(first.opts.at(-1).f(), null);
});

test("a commander who has marched away can’t be sent", () => {
  visit("priest");
  state.away = { n: 2, t: 2 };
  assert.ok(
    !waiting("matters")[0]
      .opts.at(-1)
      .f()
      .opts.some((option) => option.sub === "Your commander"),
  );
});

test("a season with the god leaves no matters waiting", () => {
  visit("priest")
    .opts.find((option) => option.sub === "All your time this season")
    .f();
  assert.equal(waiting("matters").length, 0);
});

test("a city has something of its own to settle", () => {
  const house = goTo(visitCity(1), "leader’s house");
  const scene = house.opts.at(-1).f();
  assert.equal(scene.who, "noble1");
  assert.match(scene.text, /waiting outside/);
  assert.ok(scene.opts[0].f().text);
});

test("four months pass every season, however they are spent", () => {
  passSeason();
  assert.equal(months(), 4);
  state.q = [];
  visit("priest");
  visit("general");
  passSeason();
  assert.equal(months(), 8);
});

test("thirty years of random months at court never get stuck", () => {
  const answer = (scene) => {
    while (scene && scene.opts) {
      const options = scene.opts.filter((option) => !option.ok || option.ok());
      assert.ok(options.length, scene.text);
      scene = options[Math.floor(Math.random() * options.length)].f();
      assert.ok(!scene || !/\{|undefined/.test(scene.text), scene && scene.text);
    }
  };
  for (let season = 0; season < 90; season++) {
    for (const who of ["queen", "vizier", "governor", "scribe"]) {
      if (monthsLeft()) {
        visit(who);
        for (let scene; (scene = state.q.shift());) {
          if (["matters", "helper"].includes(scene.kind) || String(scene.who).startsWith("caller")) {
            answer(scene);
          }
        }
        assert.ok(savedGame());
      }
    }
    Object.assign(state, { season: 0, turn: state.turn + 1, aud: 4, seen: {}, away: null });
  }
});
