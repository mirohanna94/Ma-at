// Feluccas and the headman of the river: what they carry, what they cost, how they wear out, and everything he can say.
import { beforeEach, test } from "node:test";
import assert from "node:assert/strict";

let dice = 1;
Math.random = () => (dice = (dice * 16807) % 2147483647) / 2147483647;

const { newGame } = await import("../src/rules/new-game.js");
const { beginTowns } = await import("../src/rules/towns.js");
const river = await import("../src/rules/feluccas.js");
const { feluccasPassSeason } = await import("../src/rules/feluccas-season.js");
const scenes = await import("../src/events/headman.js");
const { papyrus } = await import("../src/rules/papyrus.js");
const { sendLoad, loadsOnTheRiver, metalsMove } = await import("../src/rules/metals.js");
const { fleet } = await import("../src/rules/boats.js");
const { chance, laterPassesMonth } = await import("../src/rules/later.js");
const { matterStore } = await import("../src/matters/tools.js");
const { findPerson } = await import("../src/rules/people-lookup.js");
const { inUnits } = await import("../src/text/amounts.js");
Object.assign(chance, { begins: 1, goesOn: 1 });
const stateModule = await import("../src/rules/state.js");
const now = () => stateModule.state;

const KIND = [1, 0, 1, 1, 1];
const GRUFF = [1, 3, 1, 1, 1];
const head = (love, tr) => Object.assign(river.headman(), { love, tr });

beforeEach(() => {
  dice = 23;
  newGame();
  beginTowns();
  Object.assign(now(), { q: [], turn: 5, grain: 200, gold: 9, linen: 5, acacia: 9 });
  now().cities.forEach((city) => (city.you = 50));
  river.feluccas();
  fleet().calm = 99;
  river.feluccas().met = 1;
});

test("twice as much fits when the fishermen are hired, and they mind it only if it goes on", () => {
  assert.equal(river.roomLeft(), 3);
  river.hireFishermen();
  assert.equal(now().gold, 8);
  assert.equal(river.roomLeft(), 3, "they come once this season has ended");
  now().turn++;
  assert.equal(river.roomLeft(), 6);
  const { love } = head(50, KIND);
  feluccasPassSeason();
  assert.equal(now().grain, 199);
  assert.equal(river.headman().love, love);
  river.hireFishermen();
  now().turn++;
  feluccasPassSeason();
  assert.ok(river.headman().love < love - 5);
  now().turn++;
  assert.equal(river.roomLeft(), 3);
});

test("five are built from acacia, papyrus and linen, and gold brings three more", () => {
  papyrus().n = 3;
  river.buildFeluccas();
  assert.deepEqual([now().acacia, papyrus().n, now().linen], [5, 1, 4]);
  assert.ok(!river.canBuildFeluccas());
  river.giveGold();
  assert.equal(now().gold, 7);
  now().turn++;
  feluccasPassSeason();
  assert.equal(river.feluccas().n, 28);
  papyrus().n = 1;
  assert.ok(!river.canBuildFeluccas(), "the scribes have used too much of it");
});

test("none sink for a year and a season after they were mended, and then more and more", () => {
  for (const [seasons, risk] of [
    [0, 0],
    [3, 0],
    [4, 0.15],
    [6, 0.45],
    [20, 0.6],
  ]) {
    river.feluccas().mended = now().turn - seasons;
    assert.ok(Math.abs(river.chanceThatOneSinks() - risk) < 1e-9);
  }
  sendLoad("papyrus", 4, "palace", 3);
  while (river.feluccas().n > 12) {
    loadsOnTheRiver().forEach((load) => (load.months = 2));
    metalsMove();
  }
  assert.ok(!loadsOnTheRiver().some(({ by }) => by === "felucca"), "what was on board is gone");
  river.mendFeluccas();
  assert.equal(river.chanceThatOneSinks(), 0);
  assert.ok(now().acacia < 9 && now().linen < 5);
});

const theySay = () => {
  feluccasPassSeason();
  return now().q.shift();
};
const due = () => Object.assign(river.feluccas(), { mended: now().turn - 3 });

test("he tells the pharaoh, asks rudely, says nothing, or mends them himself", () => {
  due();
  head(60, KIND);
  assert.match(theySay().text, /knife into the joints/);
  assert.equal(theySay(), undefined, "not again at once");
  now().turn += 2;
  assert.match(theySay().text, /sorry to come back/);
  delete river.feluccas().asked;
  head(60, GRUFF);
  assert.match(theySay().text, /Do you ever go and look/);
  head(10, KIND);
  assert.match(theySay().text, /ducks|bottom rolls were wet/);
  assert.equal(theySay(), undefined, "the clue comes once");
  head(95, GRUFF);
  assert.equal(theySay(), undefined);
  assert.equal(river.sinceMended(), 0);
  now().turn++;
  assert.match(theySay().text, /roof over the yard/);
});

test("beaten for his tone, he stops telling, until the pharaoh says sorry", () => {
  head(60, GRUFF);
  const minded = scenes
    .asksToMend("rude")
    .opts.find(({ t }) => /Mind how/.test(t))
    .f();
  minded.opts.find(({ t }) => /beat him/.test(t)).f();
  river.likes(60);
  assert.equal(river.attitude(), "loves", "nothing outweighs being loved");
  head(60, GRUFF);
  assert.equal(river.attitude(), "silent");
  matterStore().month += 5;
  laterPassesMonth(false);
  now()
    .q.shift()
    .opts.find(({ t }) => /I was wrong/.test(t))
    .f();
  assert.equal(river.attitude(), "loves");
});

test("the news of a drowning comes once, and only when somebody died", () => {
  const store = river.feluccas();
  store.news = { count: 1, dead: 0, near: 2, lost: 0, thing: null };
  assert.ok(!scenes.feluccaIsMissed(() => assert.fail()));
  store.news.dead = 1;
  const told = [];
  assert.ok(scenes.feluccaIsMissed((scene) => told.push(scene)));
  assert.equal(told.length, 1);
  assert.ok(!scenes.feluccaIsMissed(() => assert.fail()));
});

// Walks through a scene at random and gives back everything that was said.
function talk(scene, heard) {
  while (scene) {
    const text = inUnits(scene.text);
    assert.ok(scene.text && scene.mood && scene.who, JSON.stringify(scene));
    assert.doesNotMatch(text, /undefined|NaN|\{|—|\bking\b/i);
    if (/^guest/.test(scene.who)) {
      assert.ok(findPerson(scene.who), "nobody is speaking");
    }
    heard.add(text);
    if (!scene.opts) {
      return;
    }
    scene.opts.forEach(({ t, sub }) => assert.doesNotMatch(t + sub, /\{|NaN|undefined [a-z]/));
    const open = scene.opts.filter(({ ok }) => !ok || ok());
    assert.ok(open.length <= 7, "too many choices for a phone: " + open.length);
    scene = open[Math.floor(Math.random() * open.length)].f();
  }
}

test("everything that he can say can be followed to its end", () => {
  const heard = new Set();
  const begin = [
    scenes.meetTheHeadman,
    scenes.tooMuchToCarry,
    () => scenes.asksToMend(river.isGruff() ? "rude" : "kind", Math.random() < 0.5),
    scenes.somethingIsWrong,
    scenes.heMendedThem,
    () => {
      river.feluccas().asked = Math.random() < 0.5 ? 1 : undefined;
      return scenes.peopleDrowned({
        count: Math.random() < 0.5 ? 1 : 3,
        dead: 1 + Math.floor(Math.random() * 3),
        near: 2,
        lost: 0.6,
        thing: Math.random() < 0.5 ? "papyrus" : null,
      });
    },
  ];
  for (let game = 0; game < 1500; game++) {
    Object.assign(now(), { q: [], grain: 50, gold: 9, linen: 5, acacia: 9, later: undefined });
    delete now().feluccas;
    river.feluccas().row = game % 3;
    head(
      Math.random() * 100,
      [0, 0, 0, 0, 0].map(() => Math.floor(Math.random() * 4)),
    );
    talk(begin[game % begin.length](), heard);
    for (let month = 0; month < 8; month++) {
      matterStore().month++;
      laterPassesMonth(false);
      while (now().q.length) {
        JSON.stringify(now().later);
        talk(now().q.shift(), heard);
      }
    }
  }
  const all = [...heard].join("\n");
  for (const words of [
    /crabs living in it/,
    /sister’s boys/,
    /one bowl too many/,
    /My brother is out in one/,
    /wife’s sister heard/,
    /One of them drowned|one drowned/i,
    /We’ve lost 3 feluccas/,
    /60 rolls|120 rolls|60 rolls of papyrus/,
    /I stood there from morning/,
    /It was the scribe/,
  ]) {
    assert.match(all, words);
  }
});
