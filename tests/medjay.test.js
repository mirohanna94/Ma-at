// The chief of the Medjay comes to court once a year, and lives at Thebes.
import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";
import { medjayIsHere, medjayPassSeason, medjayPerson } from "../src/rules/medjay.js";
import { handBy, mattersFor } from "../src/matters/matters.js";
import { giveOrder, policePassSeason, talkWithChief } from "../src/medjay/scenes.js";
import { beginSchool, schoolLevel, schoolPassesSeason, scoutsSpot } from "../src/medjay/scouts.js";
import { streets, streetsPassSeason } from "../src/medjay/streets.js";
import { laterPassesMonth, stillToCome } from "../src/rules/later.js";
import { newGame } from "../src/rules/new-game.js";
import { slidersOf } from "../src/rules/sliders.js";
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

// ---- How they treat people, and the school (src/medjay/) ----

const chosen = (scene, text) => scene.opts.find(({ t }) => t.includes(text)).f();
function seasons(many) {
  for (let i = 0; i < many; i++) {
    state.turn++;
    state.season = 0;
    state.q = [];
    streetsPassSeason();
  }
}

test("he asks once which of his two men was right", () => {
  comes();
  assert.match(comes().text, /two ducks/);
  assert.doesNotMatch(comes().text, /two ducks/);
});

test("hard men keep the thieves away and frighten people, and patient men do the opposite", () => {
  comes();
  const after = (order) => {
    // Somebody who agrees with it.
    slidersOf(state.pers.medjay)[1] = order === "harsh" ? 3 : 0;
    Object.assign(streets(), { manner: 0, crime: 38, fear: 12 });
    giveOrder(order);
    seasons(16);
    return { ...streets() };
  };
  const [hard, patient] = [after("harsh"), after("kind")];
  assert.ok(hard.crime < patient.crime - 15, `${hard.crime} ${patient.crime}`);
  assert.ok(hard.fear > patient.fear + 30, `${hard.fear} ${patient.fear}`);
});

test("the school takes grain, opens after two seasons, and its scouts see an enemy sooner", () => {
  comes();
  state.grain = state.gold = 60;
  assert.equal(scoutsSpot(), false);
  beginSchool("desert");
  assert.equal(schoolLevel(), 0);
  state.turn += 2;
  assert.equal(schoolPassesSeason(), "opened");
  assert.equal(schoolLevel(), 1);
  assert.ok(state.grain < 60 && state.gold < 60);
  const seen = Array.from({ length: 200 }, scoutsSpot).filter(Boolean).length;
  assert.ok(seen > 80 && seen < 180, String(seen));
});

test("sending for him, and everything that people come about, ends and says what it should", () => {
  const finish = (first) => {
    let scene = first;
    for (let step = 0; scene; step++) {
      assert.ok(step < 60, "never ends");
      assert.doesNotMatch(scene.text, /[{}]|undefined/);
      const options = (scene.opts || []).filter((option) => !option.ok || option.ok());
      options.forEach(({ t }) => assert.doesNotMatch(t, /[{}]|undefined/));
      assert.ok((scene.opts || []).length <= 8, scene.text);
      scene = options.length ? options[Math.floor(Math.random() * options.length)].f() : null;
    }
  };
  const met = new Set();
  for (let count = 0; count < 500; count++) {
    if (count % 25 === 0) {
      newGame();
      comes();
    }
    state.grain = state.gold = 40;
    state.hungryYear = 0;
    const hard = Math.floor(count / 25) % 2;
    Object.assign(streets(), hard ? { manner: 1, fear: 80, crime: 20 } : { manner: -1, fear: 5, crime: 70 });
    streets().order = hard ? "harsh" : "kind";
    state.fac.army.plot = 60;
    state.fac.army.exposed = 0;
    finish(talkWithChief());
    state.q = [];
    state.turn += 6;
    policePassSeason();
    state.q.forEach((scene) => {
      met.add(scene.text.slice(0, 40));
      finish(scene);
    });
    stillToCome().forEach((story) => (story.at = 0));
    state.q = [];
    while (stillToCome().length && laterPassesMonth()) {
      state.q.splice(0).forEach((scene) => {
        met.add(scene.text.slice(0, 40));
        finish(scene);
      });
    }
  }
  // The four things people come about, some with a different city or name in them, and what becomes of three of them.
  for (const words of [
    "I sell bread",
    "Somebody has been",
    "I sell oil",
    "I wash linen",
    "You’ll remember",
  ]) {
    assert.ok(
      [...met].some((text) => text.startsWith(words)),
      words,
    );
  }
});
