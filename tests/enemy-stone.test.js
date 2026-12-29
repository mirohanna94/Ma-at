// The stones that enemies put up after beating Egypt: how one is heard of, found, and what is done with it.
import { beforeEach, test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";

let dice = 5;
Math.random = () => (dice = (dice * 16807) % 2147483647) / 2147483647;

const { newGame } = await import("../src/rules/new-game.js");
await import("../src/rules/season.js");
const { landMemory } = await import("../src/rules/land.js");
const { chance, laterPassesMonth } = await import("../src/rules/later.js");
const { matterStore } = await import("../src/matters/tools.js");
const { findPerson } = await import("../src/rules/people-lookup.js");
const { armyFindsStone, enemyStoneAbroad, enemyStoneInCity, enemyStoneRemains, stoneOnVisit } =
  await import("../src/events/enemy-stone.js");
const { CITIES } = await import("../src/text/cities.js");
const { CITY_STONE, FOUND, LATER_STONE, RUMOUR } = await import("../src/text/enemy-stone.js");
const { enemyStoneWall, everyWall } = await import("../src/text/walls.js");
const stateModule = await import("../src/rules/state.js");
const now = () => stateModule.state;
Object.assign(chance, { begins: 1, goesOn: 1 });
const cityOf = (id) => CITIES.findIndex((city) => city.id === id);
const [SAIS, THEBES] = ["sai", "wst"].map(cityOf);
const FOES = ["kush", "libya", "coast"];

function start() {
  newGame();
  landMemory();
  Object.assign(now(), { q: [], grain: 60, gold: 20, stone: 20, aud: 4 });
  now().kids[0].age = 7;
  now().kids[0].at = "home";
}
beforeEach(start);

function waitFor(months) {
  now().q = [];
  for (let month = 0; month < months && !now().q.length; month++) {
    matterStore().month++;
    laterPassesMonth(false);
  }
  return now().q[0];
}
const standing = (kind) =>
  now().land.cities.flatMap((home, index) =>
    (home.works ?? []).filter((work) => work.kind === kind).map(() => index),
  );
const pick = (scene, text) => scene.opts.find((option) => option.t.startsWith(text));
const said = (scene) => scene.text.slice(0, 24);
// The next reign, for the stones that are older than the pharaoh.
const heirRules = () =>
  Object.assign(now(), { reign: now().reign + 1, king: { ...now().king, n: "Psusennes" } });

function readable(scene) {
  assert.ok(scene.text && scene.mood);
  const words = [scene.text, ...(scene.opts || []).flatMap(({ t, sub }) => [t, sub || ""])].join(" ");
  assert.doesNotMatch(words, /undefined|\{|—|\bhack/, words);
  if (scene.who?.startsWith("guest")) {
    assert.ok(findPerson(scene.who), "nobody is speaking: " + scene.text);
  }
}

function findIt(foe = "kush") {
  enemyStoneAbroad({ foe, led: 1 });
  pick(waitFor(40), "Take me").f();
  return now().q.at(-1);
}

test("a lost battle is heard of again only years later, with a picture", () => {
  for (const foe of FOES) {
    start();
    enemyStoneAbroad({ foe, led: 0 });
    assert.equal(waitFor(17), undefined);
    const scene = waitFor(20);
    assert.equal(scene.wall, enemyStoneWall(foe));
    assert.ok(everyWall().includes(scene.wall));
    assert.ok(existsSync(`public/walls/${scene.wall}.webp`), scene.wall);
    readable(scene);
  }
});

test("a later pharaoh hears who it is that lies on the ground", () => {
  enemyStoneAbroad({ foe: "kush", led: 1 });
  const lost = now().king.n;
  heirRules();
  const scene = waitFor(40);
  assert.match(scene.text, new RegExp(lost));
  pick(scene, "Take me").f();
  const there = now().q.at(-1);
  assert.match(JSON.stringify(there.opts.map(({ t }) => t)), new RegExp(lost));
  readable(there);
});

test("going there takes a month, and the stone can be broken", () => {
  const months = now().aud;
  const there = findIt();
  assert.equal(now().aud, months - 1);
  const asked = pick(there, "Give me a hammer").f();
  readable(asked);
  assert.equal(now().enemyStones[0].end, undefined);
  readable(pick(asked, "The bottom part").f());
  assert.equal(now().enemyStones[0].end, "broken");
  assert.equal(waitFor(10).letter, 1);
});

test("a stone that is brought home stands at Thebes until it is broken up", () => {
  const there = findIt("libya");
  pick(there, "Tie some ropes").f();
  assert.deepEqual(standing("enemyStone"), [THEBES]);
  assert.equal(there.look.sentTo, THEBES);
  pick(waitFor(10), "You’re right").f();
  assert.deepEqual(standing("enemyStone"), []);
});

test("one that is left alone can be found on a visit, or by an army that wins", () => {
  assert.deepEqual(stoneOnVisit("coast"), []);
  enemyStoneAbroad({ foe: "coast", led: 1 });
  assert.deepEqual(stoneOnVisit("coast"), [], "nobody has told you yet");
  readable(pick(waitFor(40), "Leave it").f());
  readable(stoneOnVisit("coast")[0].go());
  now().q = [];
  armyFindsStone("kush");
  assert.equal(now().q.length, 0);
  armyFindsStone("coast");
  readable(now().q[0]);
  pick(now().q[0], "Tell them").f();
  assert.deepEqual(stoneOnVisit("coast"), []);
});

test("an enemy who beats you twice puts up one stone", () => {
  enemyStoneAbroad({ foe: "kush", led: 1 });
  enemyStoneAbroad({ foe: "kush", led: 1 });
  assert.equal(now().enemyStones.length, 1);
});

function loseSais(how, answer = "When we") {
  now().cities[SAIS].held = { turn: now().turn };
  enemyStoneInCity("libya", SAIS);
  const drawn = waitFor(4);
  readable(drawn);
  assert.deepEqual(standing("enemyStone"), [SAIS]);
  readable(pick(drawn, answer).f());
  delete now().cities[SAIS].held;
  enemyStoneRemains(SAIS, how);
  return waitFor(3);
}

test("a lost city gets a stone, and once it is yours again you decide about it", () => {
  for (const how of ["fought", "bought", "emptied", "settled"]) {
    for (const [answer, enemies, yours] of [
      ["Fetch", 0, 0],
      ["Have the same", 0, 1],
      ["Leave it", 1, 0],
    ]) {
      start();
      const scene = loseSais(how);
      readable(scene);
      const lies = now().deeds.filter(({ k }) => k === "lie").length;
      readable(pick(scene, answer).f());
      assert.equal(standing("enemyStone").length, enemies);
      assert.equal(standing("victoryStela").length, yours);
      const lied = now().deeds.filter(({ k }) => k === "lie").length > lies;
      assert.equal(lied, answer === "Have the same" && how !== "fought");
    }
  }
});

test("a promise to break it yourself is remembered", () => {
  assert.equal(said(loseSais("fought")), said({ text: CITY_STONE.back.promised }));
  start();
  assert.equal(said(loseSais("fought", "Put the drawing")), said({ text: CITY_STONE.back.any }));
});

test("a city that is won back before there is a stone has none", () => {
  now().cities[SAIS].held = { turn: now().turn };
  enemyStoneInCity("libya", SAIS);
  delete now().cities[SAIS].held;
  enemyStoneRemains(SAIS, "fought");
  assert.equal(waitFor(12), undefined);
  assert.deepEqual(standing("enemyStone"), []);
});

test("every way through can be played, and everybody comes back to talk about it", () => {
  const heard = new Set();
  const questions = [RUMOUR.long, RUMOUR.people, RUMOUR.home, FOUND.who, FOUND.true, FOUND.writing].map(
    ({ t }) => t,
  );
  // Asks everything there is to ask, and gives back what is left to decide.
  const hear = (scene) => {
    readable(scene);
    const story = Object.keys(LATER_STONE).find((key) =>
      LATER_STONE[key].open.startsWith(scene.text.slice(0, 35)),
    );
    if (story) {
      heard.add(story);
    }
    while (questions.includes(scene.opts[0].t)) {
      scene = scene.opts[0].f();
      readable(scene);
    }
    return scene.opts;
  };
  // Every path is a list of which answer is given each time.
  const paths = [0, 1, 2, 3].flatMap((a) => [0, 1, 2, 3].flatMap((b) => [0, 1].map((c) => [a, b, c])));
  for (const foe of FOES) {
    for (const later of [false, true]) {
      for (const [first, second, third] of paths) {
        start();
        enemyStoneAbroad({ foe, led: 0 });
        if (later) {
          heirRules();
        }
        let scene = waitFor(40);
        for (let step = 0; scene && step < 6; step++) {
          const open = hear(scene).filter((option) => !option.ok || option.ok());
          const choice = open[[first, second, third, 0, 0, 0][step] % open.length];
          const before = now().q.length;
          const reply = choice.f();
          readable(reply);
          scene = reply.opts ? reply : now().q.length > before ? now().q.at(-1) : waitFor(40);
        }
      }
    }
  }
  assert.deepEqual([...heard].sort(), Object.keys(LATER_STONE).sort());
});
