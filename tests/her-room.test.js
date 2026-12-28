// The evening in her rooms: every prayer and every answer reads properly, and she only says yes when things are right.
import { beforeEach, test } from "node:test";
import assert from "node:assert/strict";

let dice = 1;
Math.random = () => (dice = (dice * 16807) % 2147483647) / 2147483647;

const { newGame } = await import("../src/rules/new-game.js");
const { visit } = await import("../src/events/audiences.js");
const { atHerDoor, chanceOfChild, isPraying, whatShePraysFor, whyNotTonight } =
  await import("../src/events/her-room.js");
const { chance, comeBackLater } = await import("../src/rules/later.js");
const { mattersPassMonth } = await import("../src/matters/matters.js");
const { PRAYERS } = await import("../src/text/her-room.js");
const stateModule = await import("../src/rules/state.js");
const now = () => stateModule.state;
Object.assign(chance, { begins: 1, goesOn: 1 });

const family = () => now().fac.family;
const evening = (more) => ({ close: 5, subjects: 2, used: [], family: [], ...more });

beforeEach(() => {
  dice = 4242;
  newGame();
  now().king.age = 30;
  now().grief = 0;
  now().pers.queen.tr = [1, 1, 1, 1, 1];
  now().stone = 10;
  Object.assign(family(), { L: 80, plot: 0 });
});

const ok = (scene) => {
  assert.doesNotMatch(scene.text, /undefined|\{|\bnull\b/);
  scene.opts?.forEach((option) => assert.doesNotMatch(option.t, /undefined|\{/));
};

// Walks many evenings at random, and looks at everything that is said.
test("every evening reads properly, and always ends", () => {
  for (let run = 0; run < 400; run++) {
    newGame();
    now().king.age = 24 + (run % 30);
    now().stone = 10;
    Object.assign(family(), { L: (run * 7) % 100, plot: run % 5 ? 0 : 40 });
    now().pers.queen.tr = [run % 4, (run >> 1) % 4, (run >> 2) % 4, 1, (run >> 3) % 4];
    if (run % 3 === 0) {
      now().feel = {
        mem: { family: [{ t: now().turn, text: "You cut the bread", v: -8, first: -8, why: "bread" }] },
        lies: [],
        spied: {},
      };
    }
    let scene = visit("queen");
    assert.equal(scene.room, "door");
    let steps = 0;
    let last = "";
    while (scene) {
      ok(scene);
      assert.ok(scene.text.length > 2, JSON.stringify([scene, last]));
      const open = (scene.opts || []).filter((option) => !option.ok || option.ok());
      last = scene.text.slice(-120);
      scene = open.length ? open[Math.floor(Math.random() * open.length)].f() : null;
      if (scene && !scene.text) {
        scene = null;
      }
      assert.ok(++steps < 60);
    }
  }
});

test("a guarded plotter prays in the words of a festival, and an open one says it", () => {
  family().plot = 40;
  now().pers.queen.tr[4] = 3;
  assert.equal(whatShePraysFor(), "plotGuarded");
  assert.match(PRAYERS.plotGuarded().first, /strong bull/);
  now().pers.queen.tr[4] = 0;
  assert.equal(whatShePraysFor(), "plotOpen");
});

test("a child who has just died, or one on the way, comes before anything else", () => {
  now().due = now().turn + 2;
  assert.equal(whatShePraysFor(), "due");
  Object.assign(now().kids[0], { at: "dead", died: now().year, diedTurn: now().turn });
  assert.equal(whatShePraysFor(), "child");
  ok(atHerDoor({ mood: "calm", text: "Come in." }, []));
});

test("it takes love, time and no quarrel before she lets you stay", () => {
  assert.equal(whyNotTonight(evening()), null);
  assert.equal(whyNotTonight(evening({ close: 1 })), "quick");
  assert.equal(whyNotTonight(evening({ subjects: 0 })), "quick");
  family().L = 45;
  assert.equal(whyNotTonight(evening()), "cold");
  family().L = 80;
  const memory = { t: now().turn, text: "You cut the bread", v: -8, first: -8, why: "bread" };
  now().feel = { mem: { family: [memory] }, lies: [], spied: {} };
  assert.equal(whyNotTonight(evening()), "grudge");
  memory.forgiven = 1;
  assert.equal(whyNotTonight(evening()), null);
  now().due = now().turn + 2;
  assert.equal(whyNotTonight(evening()), "due");
});

test("a pharaoh crowned as a boy can't send anybody away", () => {
  now().king.age = 17;
  const seen = [];
  const scene = visit("queen")
    .opts.find((option) => /Knock/.test(option.t))
    .f();
  scene.opts.forEach((option) => seen.push(option.t));
  assert.ok(!seen.some((text) => /maids/.test(text)));
  assert.equal(chanceOfChild(), 0);
});

test("a child comes of it about one time in four, and never when one is on the way", () => {
  assert.ok(chanceOfChild() > 0.2 && chanceOfChild() < 0.35);
  now().due = now().turn + 2;
  assert.equal(chanceOfChild(), 0);
});

// Lets a month go by, and gives back what comes of it that has something to answer.
function month() {
  now().later = JSON.parse(JSON.stringify(now().later || []));
  now().matters.plots = [];
  now().matters.due = [];
  mattersPassMonth();
  return now()
    .q.splice(0)
    .filter(({ opts }) => opts);
}

function comesBack(name, facts) {
  comeBackLater(name, 1, facts, { sure: true });
  const scene = month().find(({ who, room }) => room || who === "doctor");
  walk(scene);
  return scene;
}

function walk(scene, depth = 0) {
  if (scene?.text && depth < 5) {
    ok(scene);
    scene.opts?.forEach((option) => walk(option.f(), depth + 1));
  }
}

test("a promise is remembered, kept or broken", () => {
  now().feel = { mem: {}, lies: [], spied: {} };
  const from = now().turn;
  assert.equal(comesBack("her-promise", { from }).mood, "pleased");
  const memory = { t: from + 1, text: "You cut the bread", v: -8, first: -8, why: "bread" };
  now().feel.mem.family = [memory];
  const broken = comesBack("her-promise", { from });
  assert.equal(broken.mood, "hurt");
  assert.match(broken.text, /you cut the bread/);
});

test("she thanks you for going home with her, and minds if you never went", () => {
  const from = now().turn;
  now().cities[2].seen = from;
  assert.equal(comesBack("her-home", { city: 2, from }).mood, "pleased");
  now().cities[2].seen = from - 1;
  assert.equal(comesBack("her-home", { city: 2, from }).mood, "hurt");
});

test("the news, the doctor's grain, and the doctor who was wrong", () => {
  now().due = now().turn + 2;
  assert.equal(comesBack("her-news", {}).who, "queen");
  assert.match(now().TK.room.guess, /boy|girl/);
  assert.equal(comesBack("grain-test", {}).who, "doctor");
  const kids = now().kids.length;
  now().kids.push({ ...now().kids[0], n: "Meryt", at: "home", age: 0, f: 1 });
  assert.equal(comesBack("grain-wrong", { guess: "boy", kids }).who, "doctor");
});

test("she always prays the first time, and only on some evenings after that", () => {
  assert.ok(isPraying());
  visit("queen");
  let prayers = 0;
  for (let evening = 0; evening < 400; evening++) {
    const scene = atHerDoor({ mood: "calm", text: "Come in." }, []);
    prayers += scene.room === "door" ? 1 : 0;
    ok(scene);
  }
  assert.ok(prayers > 80 && prayers < 160, `${prayers} of 400`);
});
