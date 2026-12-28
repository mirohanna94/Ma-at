// The chief of the Medjay comes to court once a year, and lives at Thebes.
import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";
import { medjayIsHere, medjayPassSeason, medjayPerson } from "../src/rules/medjay.js";
import { handBy, mattersFor } from "../src/matters/matters.js";
import { newGame } from "../src/rules/new-game.js";
import { state } from "../src/rules/state.js";

const visits = () => state.q.filter((scene) => scene.who === "medjay");

beforeEach(() => {
  newGame();
  state.q = [];
});

function comes() {
  state.kids[0].at = "home";
  state.kids[0].age = 8;
  state.q = [];
  state.turn += 3;
  state.season = 1;
  medjayPassSeason();
  return visits()[0];
}

test("he introduces himself on the first visit, and only comes after the flood", () => {
  state.season = 0;
  medjayPassSeason();
  assert.equal(visits().length, 0);
  assert.equal(medjayIsHere(), false);
  const scene = comes();
  assert.match(scene.text, /chief of the Medjay/);
  assert.ok(medjayIsHere());
  const goodbye = scene.opts.at(-1).f();
  const asks = goodbye.opts[0].f();
  assert.match(asks.who, /^kid/);
  const answers = asks.opts[0].f();
  assert.equal(answers.who, "queen");
  assert.match(answers.text, /chief of the Medjay/);
  assert.match(answers.opts[0].f().text, /if I hid/);
  state.turn++;
  assert.equal(medjayIsHere(), false);
});

test("he can be sent to settle a matter, under his own name", () => {
  comes();
  const [matter] = mattersFor("court", 1);
  assert.equal(handBy(matter, "medjay").who, "medjay");
  if (matter.kind !== "small") {
    assert.equal(matter.parts.handler, medjayPerson().n);
  }
});

test("hundreds of random visits all come to an end", () => {
  for (let count = 0; count < 400; count++) {
    state.grain = count % 3 ? 50 : 0;
    let scene = comes();
    for (let step = 0; scene; step++) {
      assert.ok(step < 30, "never ends");
      assert.doesNotMatch(scene.text, /[{}]|undefined/);
      const options = (scene.opts || []).filter((option) => !option.ok || option.ok());
      scene = options.length ? options[Math.floor(Math.random() * options.length)].f() : null;
    }
  }
});
