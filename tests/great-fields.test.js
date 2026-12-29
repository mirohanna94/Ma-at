// The great fields: wheat falls where somebody has cut it, a month's share at a time, and nowhere else.
import assert from "node:assert/strict";
import { test } from "node:test";

globalThis.matchMedia ??= () => ({ matches: false, addEventListener() {} });

const { cropSpots } = await import("../src/art/fields.js");
const { plants } = await import("../src/art/seasons.js");
const { passFieldTime, workInField } = await import("../src/movement/great-fields.js");
const { fallen, lastBlow } = await import("../src/movement/strokes.js");
const { newGame } = await import("../src/rules/new-game.js");
const stateModule = await import("../src/rules/state.js");

const HOME = [35, 2];
const FRAME = 1 / 20;

function field(season, month) {
  newGame();
  const { state } = stateModule;
  state.season = 0;
  passFieldTime(0);
  Object.assign(state, { season, aud: 5 - month });
  state.at.middle = 3;
  state.planted = { middle: 3 };
  cropSpots.length = plants.length = 0;
  for (let i = 0; i < 20; i++) {
    cropSpots.push([33 + (i % 10) * 0.5, 0.08, HOME[1] + 0.4 * Math.floor(i / 10), 0.6, 0, "middle"]);
    plants.push({ growing: true, worked: 0, left: 0 });
  }
}
const done = () => plants.filter((plant) => plant.worked).length;

// Three people work for this many seconds, walking to wherever they are sent. Gives the plants in the order they were worked.
function work(seconds, job, people = [{}, {}, {}]) {
  for (let now = 0; now < seconds; now += FRAME) {
    passFieldTime(FRAME);
    people.forEach((person, i) => {
      const before = done();
      const goal = workInField("middle", person, job, now * 3 + i, ...HOME, FRAME);
      if (done() > before) {
        assert.ok(Math.hypot(person.x - goal.x, person.z - goal.z) < 0.06, "they stand beside what they cut");
      }
      const [x, z] = [person.x ?? HOME[0], person.z ?? HOME[1]];
      const far = Math.hypot(goal.x - x, goal.z - z);
      const step = far ? Math.min(1, (FRAME * 0.55) / far) : 0;
      Object.assign(person, { x: x + (goal.x - x) * step, z: z + (goal.z - z) * step });
    });
  }
}

test("a quarter of the wheat falls in the first month, and the rest stays up", () => {
  field(2, 1);
  passFieldTime(0);
  assert.equal(done(), 0);
  work(20, "sickle");
  assert.ok(done() > 0 && done() < 5, "bit by bit");
  work(70, "sickle");
  assert.equal(done(), 5);
});

test("a game opened in the third month shows what was cut before", () => {
  field(2, 3);
  passFieldTime(0);
  assert.equal(done(), 10);
  assert.ok(
    plants.filter((plant) => plant.worked).every((plant) => !fallen(plant.worked)),
    "long gone",
  );
});

test("wheat that nobody comes to cut stays up", () => {
  field(2, 4);
  stateModule.state.at.middle = 0;
  passFieldTime(0);
  assert.equal(done(), 0);
});

test("everything is sown in the first two months", () => {
  field(1, 2);
  work(120, "hoe");
  assert.equal(done(), 20);
});

test("a cut plant tips over, lies there and is gathered up", () => {
  assert.deepEqual([fallen(0).tilt, fallen(0).size], [0, 1]);
  assert.ok(fallen(0.4).tilt > 0);
  assert.equal(fallen(1000), null);
});

test("a tool lands once in every stroke", () => {
  let landed = 0;
  let last = lastBlow("sickle", 0.5)?.count;
  for (let beat = 0.5; beat < 0.5 + Math.PI * 4; beat += 0.05) {
    const count = lastBlow("sickle", beat)?.count ?? last;
    landed += count !== last;
    last = count;
  }
  assert.equal(landed, 2);
});

test("sheaves are carried off and goats eat the stubble, but not what still stands", async () => {
  const { clearTheFields } = await import("../src/movement/clearing-up.js");
  field(2, 1);
  work(100, "sickle");
  const cut = plants.filter((plant) => plant.worked);
  for (const plant of cut) {
    plant.worked = 60;
  }
  for (let now = 0; now < 150; now += FRAME) {
    passFieldTime(FRAME);
    clearTheFields(FRAME, now);
  }
  assert.ok(cut.every((plant) => plant.cleared === 1));
  assert.ok(plants.every((plant, i) => !plant.worked || i % 3 || plant.sheafTaken));
  assert.equal(plants.filter((plant) => plant.cleared).length, cut.length);
});
