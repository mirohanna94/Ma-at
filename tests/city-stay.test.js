// A stay in a city: three places a month, a child along, a plot to uncover, and a place that remembers.
import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";
import { childAboard, citiesRemember } from "../src/events/city-stay.js";
import { visitCity } from "../src/events/city-visits.js";
import { startPlot } from "../src/matters/plots.js";
import { plotIn } from "../src/matters/matters.js";
import { newChild } from "../src/rules/family.js";
import { newGame } from "../src/rules/new-game.js";
import { findPerson as personFor } from "../src/rules/people-lookup.js";
import { state } from "../src/rules/state.js";
import { monthsLeft } from "../src/rules/time.js";
import { CITIES } from "../src/text/cities.js";
import { growChildren } from "./older-children.js";
import { goTo } from "./stay-helper.js";

const titles = (scene) => scene.opts.map((option) => option.t).join(" ");

beforeEach(() => {
  newGame();
  growChildren(state);
  state.q = [];
  state.aud = 4;
});

test("a month is three places, and then home or another month", () => {
  let scene = visitCity(6);
  for (const words of ["quay", "back streets", "market"]) {
    scene = goTo(scene, words);
  }
  scene = goTo(scene, "another month");
  assert.equal(monthsLeft(), 2);
  scene = goTo(scene, "quay");
  assert.ok(scene.text);
});

test("there is no staying on when the season is used up", () => {
  state.aud = 1;
  let scene = visitCity(6);
  for (const words of ["quay", "back streets", "market"]) {
    scene = goTo(scene, words);
  }
  assert.throws(() => goTo(scene, "another month"));
});

test("a timid child hates Abydos and a brave one loves it, and it stays with them", () => {
  for (const [bravery, feeling] of [
    [3, -1],
    [0, 1],
  ]) {
    newGame();
    state.aud = 4;
    const child = newChild(null, 8, 1);
    child.at = "home";
    child.tr[0] = bravery;
    state.kids = [child];
    let scene = goTo(visitCity(6), child.n + " came with me");
    scene = goTo(scene, "quay").opts.at(-1).f();
    while (scene.who !== "kid0") {
      scene = scene.opts[0].f();
    }
    const love = child.love;
    scene.opts[0].f();
    assert.equal(child.knows.abd, feeling);
    assert.ok(child.love > love || love === 100);
  }
});

test("the game remembers who is aboard, until the next voyage", () => {
  newGame();
  state.aud = 4;
  const child = newChild(null, 8, 1);
  child.at = "home";
  state.kids = [child];
  assert.equal(childAboard(), null);
  goTo(visitCity(6), child.n + " came with me");
  assert.equal(childAboard(), child);
  goTo(visitCity(2), "The children stayed");
  assert.equal(childAboard(), null);
});

test("a week with the children is remembered, with or without a royal child", () => {
  state.kids = [];
  let scene = goTo(visitCity(6), "Where the children learn");
  scene = goTo(scene, "where they work");
  assert.match(personFor(scene.who).r, /names of the dead/);
  assert.match(goTo(scene, "Stay all week").text, /worst pupil/);
  assert.deepEqual(state.cities[6].taught, { trade: 1, scribes: 0 });
  const child = newChild(null, 8, 1);
  child.at = "home";
  state.kids = [child];
  scene = goTo(goTo(visitCity(2), child.n + " came with me"), "Where the children learn");
  scene = goTo(goTo(scene, "to the school"), "Sit down with them");
  assert.equal(scene.who, "kid0");
  assert.deepEqual(state.cities[2].taught, { trade: 0, scribes: 1 });
});

const ASK = "What needs deciding here?";

function problemIn(cityIndex, year) {
  state.q = [];
  state.year = year;
  state.turn += 3;
  state.aud = 4;
  state.cities[cityIndex].folk = 60;
  return goTo(visitCity(cityIndex), "The leader’s house").opts.find((option) => option.t === ASK);
}

test("a city brings one of its own problems in each reign, and ones that could happen anywhere", () => {
  state.kids = [];
  state.thebes = { street: { how: "keep", turn: 0 } }; // the leader isn’t waiting for an answer about that
  const own = () => state.cities[4].solved?.length || 0;
  const anywhere = () => Object.keys(state.heardAnywhere || {}).length;
  for (let year = 1; year <= 9; year++) {
    const problem = problemIn(4, year).f();
    assert.equal(problem.opts.length, 5);
    assert.doesNotMatch(problem.text, /[{}]/);
    assert.equal(own() + anywhere(), year);
    assert.ok(own() <= 1);
    const after = goTo(problem.opts[2].f(), "Go on");
    assert.ok(!after || !after.opts.some((option) => option.t === ASK), "two in one year");
  }
  assert.equal(anywhere(), 8);
  assert.equal(problemIn(4, 10), undefined);
  // The next reign has another of the city's own, and the others come back after three.
  state.reign = 2;
  problemIn(4, 11).f();
  assert.equal(own(), 2);
  assert.equal(problemIn(4, 12), undefined);
  state.reign = 4;
  assert.ok(problemIn(4, 13));
});

test("a city is warmer to a pharaoh who loved it as a child", () => {
  const abydos = state.cities[6];
  const before = abydos.bond;
  citiesRemember({ knows: { abd: 1 } });
  assert.equal(abydos.bond, Math.min(100, before + 10));
  citiesRemember({});
});

test("you can only name somebody once you’ve heard something, and naming the right one ends the plot", () => {
  const plot = startPlot(6);
  let scene = goTo(visitCity(6), "The children stayed").opts[0].f();
  assert.doesNotMatch(titles(scene), /who’s behind it/);
  scene = goTo(scene, "quay").opts.at(-1).f();
  scene = goTo(scene, "who’s behind it");
  assert.equal(scene.opts.length, 5);
  const culprit = plot.suspects.indexOf(plot.culprit);
  scene.opts[culprit]
    .f()
    .opts.find((option) => option.t.includes("tried"))
    .f();
  assert.equal(plotIn(6), null);
});

test("hundreds of random stays never get stuck", () => {
  for (let count = 0; count < 450; count++) {
    if (count % 15 === 0) {
      newGame();
    }
    const index = count % CITIES.length;
    state.q = [];
    state.aud = 4;
    state.turn++;
    if (count % 2 && !plotIn(index)) {
      startPlot(index);
    }
    let scene = visitCity(index);
    for (let step = 0; scene; step++) {
      assert.ok(step < 400, "never ends");
      assert.ok(scene.who && scene.text && !/\{|undefined/.test(scene.text), scene.who + ": " + scene.text);
      const options = (scene.opts || []).filter((option) => !option.ok || option.ok());
      if (!options.length) {
        assert.ok(!scene.opts || !scene.opts.length, "no answer to: " + scene.text);
        break;
      }
      const answer = options[Math.floor(Math.random() * options.length)].f();
      scene = answer && { who: scene.who, ...answer };
    }
  }
});
