// Nubia: trading, visiting, marrying, conquering, governing and losing it. Every line must be readable whatever is chosen.
import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";

let dice = 1;
Math.random = () => (dice = (dice * 16807) % 2147483647) / 2147483647;

const { newGame } = await import("../src/rules/new-game.js");
const { findPerson } = await import("../src/rules/people-lookup.js");
const { matterStore } = await import("../src/matters/tools.js");
const { chance, laterPassesMonth } = await import("../src/rules/later.js");
const { newChild } = await import("../src/rules/family.js");
const { nubia, nubiaPassesSeason, kushKeepsPeace, standingWords, TRADE } =
  await import("../src/lands/nubia.js");
const scenes = await import("../src/lands/nubia-scenes.js");
const stateModule = await import("../src/rules/state.js");
const now = () => stateModule.state;

const pick = (list) => list[Math.floor(Math.random() * list.length)];
const allowed = (scene) => scene.opts.filter((option) => !option.ok || option.ok());

function readable(scene) {
  for (const text of [scene.text, ...(scene.opts || []).flatMap((option) => [option.t, option.sub || ""])]) {
    assert.ok(typeof text === "string" && !/undefined|NaN|\[object|[{}]|—|camel/.test(text), text);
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

test("every line about Nubia can be read, whatever is chosen", () => {
  for (let seed = 1; seed < 120; seed++) {
    start(seed * 7919);
    now().kids.push(newChild(null, 16, true), newChild(null, 17, false));
    nubia().tie = (seed * 13) % 100;
    for (let season = 0; season < 40; season++) {
      now().season = season % 3;
      now().turn++;
      now().grain = 60;
      scenes.landsPassSeason();
      answerAll();
      if (season % 5 === 0) {
        playOut(scenes.writeToNapata());
      }
      if (season % 7 === 3) {
        now().aud = 4;
        playOut(scenes.visitNapata());
      }
      if (season === 12 && seed % 3 === 0 && !nubia().under) {
        scenes.nubiaIsTaken();
      }
      answerAll();
      for (let month = 0; month < 4; month++) {
        matterStore().month++;
        laterPassesMonth(false);
        answerAll();
      }
      assert.ok(now().gold >= 0 && now().grain >= 0);
      assert.ok(!/undefined|NaN/.test(standingWords()));
    }
  }
});

test("the trade gives grain for gold at harvest, and says so", () => {
  const land = nubia();
  Object.assign(land, { deal: 1, met: 1, tie: 50 });
  land.king.age = 30;
  const before = { grain: now().grain, gold: now().gold };
  nubiaPassesSeason();
  assert.equal(now().grain, before.grain - TRADE.grain);
  assert.equal(now().gold, before.gold + TRADE.gold);
  assert.match(now().log[0].t, /Kush/);
});

test("a king whose child is married into your house doesn’t march", () => {
  nubia().tie = 10;
  assert.equal(kushKeepsPeace(), false);
  nubia().wed = { turn: 1, words: "" };
  assert.equal(kushKeepsPeace(), true);
});

test("a hard governor loses the land in the end, and a gentle one keeps it", () => {
  const years = (gentle) => {
    start(31);
    const land = nubia();
    land.met = 1;
    land.under = {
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
    land.gods = gentle ? "theirs" : "torn";
    for (let season = 0; season < 60 && land.under; season++) {
      now().season = season % 3;
      now().turn++;
      nubiaPassesSeason();
    }
    return !!nubia().under;
  };
  assert.equal(years(true), true);
  assert.equal(years(false), false);
});

test("a game saved before the lands existed gets them", () => {
  delete now().lands;
  assert.ok(nubia().king.n);
});
