// The first season of a new game, from the first morning to the oath that ends it.
import { isSpecialist } from "../src/rules/own-trade.js";
import assert from "node:assert/strict";
import { test } from "node:test";

let dice = 1;
Math.random = () => (dice = (dice * 16807) % 2147483647) / 2147483647;

const opening = await import("../src/rules/first-morning.js");
const { newGame } = await import("../src/rules/new-game.js");
const { beginTowns } = await import("../src/rules/towns.js");
const { crewsWorking, crewById } = await import("../src/rules/city-crews.js");
const { crewPlacesNow, sendCrew, spareGrain } = await import("../src/rules/orders.js");
const { giveOrders } = await import("../src/rules/changed-orders.js");
const { vizierWritesPlan } = await import("../src/rules/vizier-plan.js");
const { oathThatFits, swearInFrontOfTheCourt } = await import("../src/rules/swearing.js");
const { rollTraits } = await import("../src/rules/random.js");
const { passSeason } = await import("../src/rules/season.js");
const { canSailTo } = await import("../src/rules/time.js");
const { savedGame } = await import("../src/rules/saving.js");
const { laterPassesMonth, stillToCome } = await import("../src/rules/later.js");
const { withQuestions } = await import("../src/rules/questions.js");
const { OATHS } = await import("../src/text/oaths.js");
const { RIVALS } = await import("../src/text/first-morning.js");
const stateModule = await import("../src/rules/state.js");
const now = () => stateModule.state;

function morning(seed) {
  dice = seed * 7919 + 1;
  newGame();
  beginTowns();
  opening.beginOpening();
}
const allWords = (scene) => [scene.text, ...scene.opts.flatMap(({ t, sub }) => [t, sub || ""])].join(" ");

test("nobody says anything on the first morning, and nobody can sail before the palace has been seen", () => {
  morning(1);
  assert.equal(now().q.length, 0);
  assert.equal(now().king.oath, null);
  assert.ok(!now().site);
  assert.ok(![0, 1, 2, 3, 4, 5, 6, 7, 8].some(canSailTo));
  assert.equal(JSON.parse(savedGame()).opening.stage, "look", "a saved game begins again from there");
});

test("somebody different wants the vizier's plan changed, and there is grain for both plans", () => {
  const seen = new Set();
  for (let seed = 0; seed < 150; seed++) {
    morning(seed);
    assert.ok(vizierWritesPlan());
    assert.deepEqual(
      crewsWorking()
        .filter((crew) => !isSpecialist(crew))
        .map(({ place }) => place),
      ["canals"],
      "the vizier talks about the canals and nothing else",
    );
    opening.vizierHasSpoken();
    const { who, place, crews } = opening.whatRivalWants();
    seen.add(who);
    assert.equal(crews.length, 2);
    assert.equal(crews[0], opening.plannedCrew().id);
    assert.ok(crewPlacesNow().includes(place));
    const faction = { general: "army", priest: "priests", governor: "gov" }[who];
    const before = now().fac[faction].L;
    const agreed = seed % 2 === 0;
    opening.choosePlan(agreed);
    assert.equal(Math.sign(now().fac[faction].L - before), agreed ? 1 : -1);
    if (agreed) {
      crews.forEach((id) => sendCrew(crewById(id), place));
      assert.ok(spareGrain() >= 0, "nobody goes hungry for it");
    }
    giveOrders();
    assert.ok(opening.openingIsOver() && !now().opening && !opening.openingIsOver());
    assert.ok(canSailTo(3));
  }
  assert.equal(seen.size, Object.keys(RIVALS).length);
});

test("whoever didn't get their way brings it up months later", () => {
  const heard = new Set();
  for (let seed = 0; seed < 40; seed++) {
    morning(seed);
    vizierWritesPlan();
    const { who } = opening.whatRivalWants();
    opening.choosePlan(seed % 2 === 0);
    Object.assign(now(), { gold: 5, wine: 5, q: [] });
    const [waiting] = stillToCome().filter(({ name }) => name === "first-morning");
    waiting.at = 0;
    assert.ok(laterPassesMonth());
    const scene = now().q.pop();
    assert.equal(scene.who, seed % 2 === 0 ? "vizier" : who);
    assert.doesNotMatch(allWords(scene), /undefined|[{}]/);
    assert.ok(scene.opts.length >= 3);
    for (const option of scene.opts) {
      assert.ok(option.f().text);
    }
    heard.add(scene.text);
  }
  assert.equal(heard.size, 6);
});

test("whichever sign is chosen, he could be anybody", () => {
  const kinds = new Set();
  for (let seed = 0; seed < 200; seed++) {
    morning(seed);
    const names = now().kids.map(({ n }) => n);
    opening.rollPharaoh();
    now().king.tr.forEach((trait, at) => kinds.add(at + ":" + trait));
    assert.deepEqual(
      now().kids.map(({ n }) => n),
      names,
    );
  }
  assert.equal(kinds.size, 20);
});

test("the oath follows from who the pharaoh is", () => {
  const fits = (tr, lean) => oathThatFits({ tr, lean });
  assert.equal(fits([0, 3, 2, 2, 1]), "warrior");
  assert.equal(fits([2, 1, 0, 2, 1]), "pious");
  assert.equal(fits([2, 0, 2, 0, 1]), "giver");
  assert.equal(fits([3, 2, 3, 3, 3]), "builder");
  // What was done in the first season can tip it.
  assert.equal(fits([1, 1, 1, 2, 1]), "pious");
  assert.equal(fits([1, 1, 1, 2, 1], [-1, 0, 1, 0, 0]), "warrior");
  const often = {};
  for (let i = 0; i < 4000; i++) {
    const oath = fits(rollTraits());
    often[oath] = (often[oath] || 0) + 1 / 4000;
  }
  Object.keys(OATHS).forEach((oath) => assert.ok(often[oath] > 0.12, `${oath} ${often[oath]}`));
});

test("he swears when the first season is over, and nobody asks him what", () => {
  const sworn = new Set();
  for (let seed = 0; seed < 60; seed++) {
    morning(seed);
    opening.openingIsOver();
    passSeason();
    if (now().q.some(({ kind }) => kind === "end")) {
      continue;
    }
    const [scene] = now().q;
    assert.equal(scene.kind, "crown");
    assert.ok(
      now().q.some(({ kind }) => kind === "guilds"),
      "the guilds are shown now",
    );
    let part = scene;
    for (let step = 0; part; step++) {
      assert.ok(step < 5 && part.opts.length === 1, "one way on, because it isn't a question");
      assert.doesNotMatch(allWords(part), /undefined|[{}]/);
      part = part.opts[0].f();
    }
    assert.ok(OATHS[now().king.oath]);
    sworn.add(now().king.oath);
    now().q = [];
    swearInFrontOfTheCourt();
    assert.equal(now().q.length, 0, "only once");
  }
  assert.ok(sworn.size >= 3);
});

test("a pharaoh who is at war swears when he's home again, and a dead one doesn't", () => {
  morning(4);
  now().away = { king: 1 };
  swearInFrontOfTheCourt();
  assert.equal(now().q.length, 0);
  now().away = null;
  now().q = [withQuestions({ kind: "end", opts: [] })];
  swearInFrontOfTheCourt();
  assert.equal(now().q.length, 1);
});
