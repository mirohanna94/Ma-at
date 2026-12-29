// Libya and Canaan: trading, visiting, marrying, conquering, holding and losing them. Every line must be readable
// whatever is chosen.
import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";

let dice = 1;
Math.random = () => (dice = (dice * 16807) % 2147483647) / 2147483647;

const { newGame } = await import("../src/rules/new-game.js");
const { findPerson } = await import("../src/rules/people-lookup.js");
const { matterStore } = await import("../src/matters/tools.js");
const { chance, laterPassesMonth } = await import("../src/rules/later.js");
const { newChild } = await import("../src/rules/family.js");
const libyaModule = await import("../src/lands/libya.js");
const canaanModule = await import("../src/lands/canaan.js");
const { landsPassSeason, WARS } = await import("../src/lands/all-lands.js");
const { pickEnemy } = await import("../src/invasion/enemies.js").then((module) => ({
  pickEnemy: module.pickEnemy,
}));
const stateModule = await import("../src/rules/state.js");
const now = () => stateModule.state;

const LANDS = {
  libya: {
    store: libyaModule.libya,
    write: libyaModule.writeToLibya,
    visit: libyaModule.visitLibya,
    taken: libyaModule.libyaIsTaken,
    standing: libyaModule.libyaStanding,
    pass: libyaModule.libyaPassesSeason,
    peace: libyaModule.libyaKeepsPeace,
  },
  canaan: {
    store: canaanModule.canaan,
    write: canaanModule.writeToCanaan,
    visit: canaanModule.visitCanaan,
    taken: canaanModule.canaanIsTaken,
    standing: canaanModule.canaanStanding,
    pass: canaanModule.canaanPassesSeason,
    peace: canaanModule.canaanKeepsPeace,
  },
};

const pick = (list) => list[Math.floor(Math.random() * list.length)];
const allowed = (scene) => scene.opts.filter((option) => !option.ok || option.ok());

function readable(scene) {
  const asked = (scene.asks || []).flatMap((ask) => [ask.t, ask.text]);
  for (const text of [
    scene.text,
    ...asked,
    ...(scene.opts || []).flatMap((option) => [option.t, option.sub || ""]),
  ]) {
    assert.ok(typeof text === "string" && !/undefined|NaN|\[object|[{}]|—|camel/.test(text), String(text));
  }
  assert.ok(scene.text, "a scene with nothing in it");
  assert.ok(
    !scene.who || !scene.who.startsWith("land") || findPerson(scene.who),
    "nobody is speaking: " + scene.text,
  );
}
function playOut(scene) {
  while (scene) {
    readable(scene);
    scene = scene.opts?.length ? pick(allowed(scene)).f() : null;
  }
}
function answerAll() {
  while (now().q.length) {
    playOut(now().q.shift());
  }
}
function start(seed = 4409) {
  dice = seed;
  newGame();
  Object.assign(now(), { q: [], turn: 20, gold: 60, grain: 90, stone: 20, season: 2 });
  Object.assign(chance, { begins: 1, goesOn: 1 });
}
beforeEach(() => start());

for (const [name, land] of Object.entries(LANDS)) {
  test(`every line about ${name} can be read, whatever is chosen`, () => {
    for (let seed = 1; seed < 100; seed++) {
      start(seed * 7919);
      now().kids.push(newChild(null, 16, true), newChild(null, 17, false));
      land.store().tie = (seed * 13) % 100;
      for (let season = 0; season < 40; season++) {
        now().season = season % 3;
        now().turn++;
        now().grain = 60;
        now().gold = Math.max(now().gold, 10);
        landsPassSeason();
        answerAll();
        if (season % 5 === 0 && !land.store().under) {
          playOut(land.write());
        }
        if (season % 7 === 3) {
          now().aud = 4;
          playOut(land.visit());
        }
        if (season === 12 && seed % 3 === 0 && !land.store().under) {
          land.taken();
        }
        answerAll();
        for (let month = 0; month < 4; month++) {
          matterStore().month++;
          laterPassesMonth(false);
          answerAll();
        }
        assert.ok(now().gold >= 0 && now().grain >= 0);
        assert.ok(!/undefined|NaN/.test(land.standing()));
      }
    }
  });

  test(`${name} doesn’t march once a child of its ruler is in your house`, () => {
    land.store().tie = 10;
    assert.equal(land.peace(), false);
    land.store().wed = { turn: 1, words: "" };
    assert.equal(land.peace(), true);
  });

  test(`a hard man loses ${name} in the end, and a gentle one keeps it`, () => {
    const years = (gentle) => {
      start(31);
      const store = land.store();
      store.met = 1;
      store.under = {
        gov: {
          n: "Baki",
          from: "Thebes",
          tr: [2, gentle ? 0 : 3, 1, 1, 0],
          honest: 1,
          greed: gentle ? 0.2 : 0.9,
          look: {},
        },
        since: now().turn,
        unrest: 30,
        kept: 0,
      };
      store.gods = gentle ? "theirs" : "torn";
      for (let season = 0; season < 90 && land.store().under; season++) {
        now().season = season % 3;
        now().turn++;
        land.pass();
        now().q.length = 0;
      }
      return !!land.store().under;
    };
    assert.equal(years(true), true);
    assert.equal(years(false), false);
  });
}

test("the war for each land has its own words", () => {
  for (const war of Object.values(WARS)) {
    for (const text of [war.council, war.meet, war.runner]) {
      assert.ok(text.length > 60 && !/—|undefined/.test(text));
    }
  }
});
