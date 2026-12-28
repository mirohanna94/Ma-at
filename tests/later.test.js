// Checks that a choice can come back months later, more than once, and that a save keeps it.
import { beforeEach, test } from "node:test";
import assert from "node:assert/strict";

const { newGame } = await import("../src/rules/new-game.js");
const { later, laterPassMonth, story } = await import("../src/rules/later.js");
const stateModule = await import("../src/rules/state.js");
const now = () => stateModule.state;
const pass = (months) => {
  const heard = [];
  for (let month = 0; month < months; month++) {
    laterPassMonth(false);
    now().later = JSON.parse(JSON.stringify(now().later));
    heard.push(
      now()
        .q.splice(0)
        .map((scene) => scene.text)[0] || "",
    );
  }
  return heard;
};

beforeEach(() => {
  newGame();
  now().q = [];
  now().later = undefined;
});

test("a story comes back in the month it was meant to, with its facts", () => {
  story("test-one", ({ name }) => ({ who: "vizier", mood: "calm", text: name + " is back." }));
  later("test-one", 3, { name: "Pay" });
  assert.deepEqual(pass(4), ["", "", "Pay is back.", ""]);
});

test("a story can go on to another, after 1 month, then 3", () => {
  story("test-second", () => ({ who: "vizier", mood: "calm", text: "Second." }));
  story("test-first", () => {
    later("test-second", 3);
    return { who: "vizier", mood: "calm", text: "First." };
  });
  later("test-first", 1);
  assert.deepEqual(pass(5), ["First.", "", "", "Second.", ""]);
});

test("only one comes back in a month, and one with nothing to say gives way", () => {
  story("test-empty", () => null);
  story("test-one", ({ name }) => ({ who: "vizier", mood: "calm", text: name }));
  later("test-empty", 1);
  later("test-one", 1, { name: "A" });
  later("test-one", 1, { name: "B" });
  assert.deepEqual(pass(3), ["A", "B", ""]);
  later("test-one", 1, { name: "C" });
  assert.equal(laterPassMonth(true), true);
  assert.equal(now().q.length, 0);
  assert.deepEqual(pass(1), ["C"]);
});

test("the next pharaoh isn't told what the last one was waiting for", () => {
  story("test-one", () => ({ who: "vizier", mood: "calm", text: "Too late." }));
  later("test-one", 1);
  now().reign++;
  assert.deepEqual(pass(2), ["", ""]);
});
