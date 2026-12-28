// People who come back months after a decision.
import { test } from "node:test";
import assert from "node:assert/strict";

const { newGame } = await import("../src/rules/new-game.js");
const { chance, comeBackLater, laterPassesMonth, newGuest, guestPerson, onLater } =
  await import("../src/rules/later.js");
Object.assign(chance, { begins: 1, goesOn: 1 }); // nothing here is left to chance, except in the last test
const { matterStore } = await import("../src/matters/tools.js");
const { savedGame } = await import("../src/rules/saving.js");
const stateModule = await import("../src/rules/state.js");
const now = () => stateModule.state;

onLater({
  "test-story": ({ step, guest }) => ({
    who: guest || "vizier",
    mood: "calm",
    text: "Step " + step,
    opts: [],
  }),
  "test-nothing": () => null,
  "test-goes-on": () => ({
    who: "vizier",
    mood: "calm",
    text: "Shall I go on?",
    opts: [{ t: "Yes.", f: () => void comeBackLater("test-story", 1, { step: 2 }) }],
  }),
});

function start() {
  newGame();
  now().q = [];
}

function months(count, spoken) {
  const said = [];
  for (let month = 0; month < count; month++) {
    matterStore().month++;
    laterPassesMonth(spoken);
    said.push(now().q.map((scene) => scene.text));
    now().q = [];
  }
  return said.map((texts) => texts.join());
}

test("somebody comes back after so many months, one at a time", () => {
  start();
  comeBackLater("test-story", 3, { step: "three" });
  comeBackLater("test-story", 1, { step: "one" });
  comeBackLater("test-story", 1, { step: "also one" });
  comeBackLater("test-nothing", 2);
  assert.deepEqual(months(4), ["Step one", "Step also one", "Step three", ""]);
});

test("they wait while somebody else is speaking, or the pharaoh is at war", () => {
  start();
  comeBackLater("test-story", 1, { step: "one" });
  assert.deepEqual(months(2, true), ["", ""]);
  now().away = { king: true };
  assert.deepEqual(months(1), [""]);
  now().away = null;
  assert.deepEqual(months(1), ["Step one"]);
});

test("a new reign forgets, unless the heir should hear of it", () => {
  start();
  comeBackLater("test-story", 1, { step: "gone" });
  comeBackLater("test-story", 1, { step: "kept", heir: 1 });
  now().reign++;
  assert.deepEqual(months(2), ["Step kept", ""]);
});

test("a saved game keeps who is coming back, and their face", () => {
  start();
  const guest = newGuest("A baker");
  comeBackLater("test-story", 1, { step: "one", guest });
  const before = guestPerson(guest);
  stateModule.setState(JSON.parse(savedGame()));
  assert.deepEqual(guestPerson(guest), before);
  assert.deepEqual(months(2), ["Step one", ""]);
  months(1);
  assert.equal(guestPerson(guest), null);
});

test("a name nobody wrote a scene for is a mistake", () => {
  start();
  assert.throws(() => comeBackLater("no-such-story", 1));
});

test("a story is likely to begin, and once it has, it nearly always goes on", () => {
  Object.assign(chance, { begins: 0.75, goesOn: 0.95 });
  let begun = 0;
  let wentOn = 0;
  for (let count = 0; count < 2000; count++) {
    start();
    if (comeBackLater("test-goes-on", 1)) {
      begun++;
      matterStore().month++;
      laterPassesMonth(false);
      now().q.pop().opts[0].f();
      wentOn += now().later.due.length;
    }
  }
  Object.assign(chance, { begins: 1, goesOn: 1 });
  assert.ok(begun > 1400 && begun < 1600, begun + " of 2000 began");
  assert.ok(wentOn / begun > 0.92 && wentOn / begun < 0.98, wentOn + " of " + begun + " went on");
});
