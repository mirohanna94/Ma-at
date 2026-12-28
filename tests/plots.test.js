// Checks the plots in the cities: that they can be solved, that witnesses can lie, and what happens if nobody looks.
import { beforeEach, test } from "node:test";
import assert from "node:assert/strict";

let dice = 1;
Math.random = () => (dice = (dice * 16807) % 2147483647) / 2147483647;

const { newGame } = await import("../src/rules/new-game.js");
const { findPerson } = await import("../src/rules/people-lookup.js");
const { accuse, clueAt, mattersPassMonth, plotIn, suspects } = await import("../src/matters/matters.js");
const { startPlot } = await import("../src/matters/plots.js");
const { PLACES, TRAITS } = await import("../src/matters/plots-text.js");
const stateModule = await import("../src/rules/state.js");
const now = () => stateModule.state;
const places = Object.keys(PLACES);

beforeEach(() => {
  dice = 7919;
  newGame();
  now().q = [];
  now().matters = undefined;
});

// Works out who fits what was said, using only what the player can read.
function fits(plot, texts) {
  return suspects(plot)
    .filter((person) =>
      texts.every((text) =>
        Object.values(TRAITS).every(({ known, seen }) =>
          [0, 1].every((which) => !text.includes(seen[which]) || person.noticed.includes(known[which])),
        ),
      ),
    )
    .map((person) => person.id);
}

test("any three honest witnesses point to one person, and it's the right one", () => {
  for (let count = 0; count < 200; count++) {
    const plot = startPlot(count % 9);
    plot.liar = null;
    const chosen = [count, count + 1, count + 3].map((index) => places[index % 5]);
    const texts = chosen.map((place) => clueAt(plot, place).text);
    assert.deepEqual(fits(plot, texts), [plot.culprit]);
    plot.over = "done";
  }
});

test("a liar points the wrong way, and going back shows it", () => {
  let misled = 0;
  for (let count = 0; count < 200; count++) {
    const plot = startPlot(count % 9);
    plot.liar = "market";
    const texts = ["market", "quay", "house"].map((place) => clueAt(plot, place).text);
    misled += !fits(plot, texts).includes(plot.culprit);
    assert.match(clueAt(plot, "market").text, /asleep|new sandals/);
    assert.equal(clueAt(plot, "market"), null);
    plot.over = "done";
  }
  assert.equal(misled, 200);
});

test("every scene has words and a face, and saves survive", () => {
  for (let count = 0; count < 100; count++) {
    startPlot(count % 9);
    now().matters = JSON.parse(JSON.stringify(now().matters));
    const plot = plotIn(count % 9);
    for (const place of places) {
      const scene = clueAt(plot, place);
      assert.doesNotMatch(scene.text, /[{}]|undefined/);
      assert.ok(findPerson(scene.who).n);
      for (let next = scene; next.opts && next.opts.length > 1; next = next.opts[0].f()) {
        assert.ok(next.text && next.opts[1].t);
      }
    }
    for (const { id, who } of suspects(plot)) {
      assert.ok(who.startsWith("noble") || findPerson(who).n);
      if (id !== plot.culprit) {
        const wrong = accuse(plot, id);
        assert.doesNotMatch(wrong.opts[count % 2].f().text, /[{}]|undefined/);
      }
    }
    let caught = accuse(plot, plot.culprit);
    for (let asked = 0; asked < 2; asked++) {
      caught = caught.opts[0].f();
      assert.doesNotMatch(caught.text, /[{}]|undefined/);
    }
    assert.equal(caught.opts.length, 3);
    const scene = caught.opts[count % 3].f();
    assert.ok(scene.who.startsWith("noble") || findPerson(scene.who).n);
    assert.equal(plotIn(count % 9), null);
  }
});

test("nobody in the back streets knows that you are the pharaoh", () => {
  for (let count = 0; count < 60; count++) {
    const plot = startPlot(count % 9);
    for (let visits = 0; visits < 2; visits++) {
      const scene = clueAt(plot, "streets");
      assert.doesNotMatch(scene.text, /pharaoh/i);
      for (const option of scene.opts || []) {
        assert.doesNotMatch((option.f() || { text: "" }).text, /pharaoh/i);
      }
    }
    plot.over = "done";
  }
});

test("a guilty leader who is tried is replaced", () => {
  let plot;
  do {
    plot = startPlot(3);
  } while (plot.culprit !== "leader");
  const before = now().cities[3].noble.n;
  accuse(plot, "leader")
    .opts.find((option) => option.t.includes("tried"))
    .f();
  assert.notEqual(now().cities[3].noble.n, before);
});

test("left alone, a plot goes off", () => {
  const plot = startPlot(4);
  for (let month = 0; month < 12; month++) {
    mattersPassMonth();
  }
  assert.equal(plot.over, "off");
  assert.ok(now().q.some((scene) => scene.text.includes("who did it") && scene.opts.length === 3));
});

test("when it is too late, there is still something to answer", () => {
  for (let count = 0; count < 45; count++) {
    now().q = [];
    now().gold = 5;
    now().later = undefined; // so that nobody else speaks first
    const plot = startPlot(count % 9);
    plot.left = 1;
    mattersPassMonth();
    const scene = now().q.find((item) => item.text.includes("who did it"));
    const option = scene.opts[count % 3];
    assert.ok(option.ok());
    assert.doesNotMatch(option.t + option.f().text, /[{}]|undefined/);
  }
});

test("most months have no plot in any one city", () => {
  let months = 0;
  for (let month = 0; month < 600; month++) {
    mattersPassMonth();
    now().q = [];
    months += plotIn(2) ? 1 : 0;
  }
  assert.ok(months > 10 && months < 150, months + " of 600");
});
