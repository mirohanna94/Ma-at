// Enemies who march: the warning, the talks, the gate, the battle, a lost city and the ways to get it back.
import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";

let dice = 1;
Math.random = () => (dice = (dice * 16807) % 2147483647) / 2147483647;

const { newGame } = await import("../src/rules/new-game.js");
const { passSeason } = await import("../src/rules/season.js");
const { findPerson } = await import("../src/rules/people-lookup.js");
const { matterStore } = await import("../src/matters/tools.js");
const { chance, laterPassesMonth } = await import("../src/rules/later.js");
const { canSailTo } = await import("../src/rules/time.js");
const { ENEMIES, fill, heldCity, march, marching, setOut } = await import("../src/invasion/enemies.js");
const { chanceOfMarch, invasionPassesMonth, invasionPassesSeason } = await import("../src/invasion/march.js");
const { enemyArrives } = await import("../src/invasion/battle.js");
const { cityFalls, takeBackOption } = await import("../src/invasion/lost-city.js");
const { chiefArrives } = await import("../src/invasion/talks.js");
const { warnPharaoh } = await import("../src/invasion/warning.js");
const { LOST } = await import("../src/invasion/battle-text.js");
const stateModule = await import("../src/rules/state.js");
const now = () => stateModule.state;

const pick = (list) => list[Math.floor(Math.random() * list.length)];
const allowed = (scene) => scene.opts.filter((option) => !option.ok || option.ok());

function start(seed = 7919) {
  dice = seed;
  newGame();
  Object.assign(now(), { q: [], turn: 20, gold: 60, grain: 90, stone: 20 });
  now().at.barracks = 4;
}

// Puts a certain enemy on the road.
function send(foe, why, more = {}) {
  setOut();
  const place = { libya: 5, kush: 8, coast: 0 }[foe];
  const { chief } = march();
  Object.assign(march(), { foe, why, city: place, inside: 0, ...more });
  chief.look = ENEMIES[foe].look;
}

const choose = (scene, start) => {
  const found = allowed(scene).find((option) => option.t.startsWith(start));
  assert.ok(found, "no answer that starts with " + start + " in: " + scene.opts.map((option) => option.t));
  return found.f();
};

function readable(scene) {
  for (const text of [scene.text, ...(scene.opts || []).flatMap((option) => [option.t, option.sub || ""])]) {
    assert.ok(typeof text === "string" && !/undefined|NaN|\[object|[{}]|—/.test(text), text);
  }
  assert.ok(scene.text, "a scene with nothing in it");
}

beforeEach(() => start());

test("every line of an invasion can be read, whatever is chosen", () => {
  Object.assign(chance, { begins: 1, goesOn: 1 });
  const reasons = {
    libya: ["hunger", "gold", "grudge"],
    kush: ["gold", "grudge"],
    coast: ["gold", "grudge"],
  };
  const endings = {};
  for (let game = 1; game <= 1500; game++) {
    start(game * 7919);
    const foe = pick(Object.keys(reasons));
    send(foe, pick(reasons[foe]), {
      inside: game % 2,
      killed: 0,
      led: game % 3 ? 0 : 1,
      rumour: 1,
      child: 1,
      at: now().turn + 1,
    });
    if (march().why === "grudge" && game % 5 === 0) {
      march().killed = 1;
    }
    now().cities[march().city].statue = game % 4 ? null : { k: "Smendes", r: 1, cut: 0 };
    warnPharaoh();
    const answer = () => {
      while (now().q.length) {
        let scene = now().q.shift();
        if (scene.kind === "battle") {
          readable({ text: scene.text });
          scene.done(Math.random() < 0.5);
          continue;
        }
        while (scene) {
          readable(scene);
          if (scene.who) {
            assert.ok(
              !/^(guest|chief)/.test(scene.who) || findPerson(scene.who),
              "nobody is speaking: " + scene.text,
            );
          }
          scene = scene.opts?.length ? pick(allowed(scene)).f() : null;
        }
      }
    };
    answer();
    for (let season = 0; season < 14; season++) {
      for (let month = 0; month < 4; month++) {
        matterStore().month++;
        if (!invasionPassesMonth()) {
          laterPassesMonth(false);
        }
        answer();
      }
      now().turn++;
      if (marching() || heldCity() >= 0) {
        invasionPassesSeason();
      }
      answer();
      const [again] = takeBackOption();
      if (again && Math.random() < 0.3) {
        let scene = again.f();
        while (scene) {
          readable(scene);
          scene = scene.opts?.length ? pick(allowed(scene)).f() : null;
        }
        answer();
      }
      for (const goods of ["grain", "gold", "stone"]) {
        assert.ok(now()[goods] >= 0, goods + " went below nothing");
        now()[goods] += 9;
      }
    }
    assert.ok(march().over, "it never ended");
    endings[march().over] = (endings[march().over] || 0) + 1;
  }
  Object.assign(chance, { begins: 0.75, goesOn: 0.95 });
  for (const ending of ["won", "gone", "settled", "held"]) {
    assert.ok(endings[ending], "it never ends as " + ending);
  }
});

test("nobody marches in the first years, soon after the last time, or while the army is away", () => {
  now().turn = 3;
  assert.equal(chanceOfMarch(), 0);
  now().turn = 30;
  assert.ok(chanceOfMarch() > 0);
  now().lastMarch = 25;
  assert.equal(chanceOfMarch(), 0);
  now().lastMarch = null;
  now().away = { n: 3 };
  assert.equal(chanceOfMarch(), 0);
});

test("there is always a warning a whole season before", () => {
  for (let seed = 1; seed < 200; seed++) {
    start(seed * 31);
    now().turn = 30;
    while (!marching()) {
      now().q = [];
      invasionPassesSeason();
    }
    assert.ok(now().q.some((scene) => scene.march));
    assert.ok(march().at > now().turn);
  }
});

test("hungry people who are fed go home, and a thief who is fed comes back", () => {
  send("libya", "hunger");
  chiefArrives();
  choose(choose(now().q.pop(), "Perhaps"), "I’ll give you grain");
  assert.equal(march().over, "gone");

  start();
  send("libya", "gold", { at: 21 });
  chiefArrives();
  choose(choose(now().q.pop(), "Perhaps"), "I’ll give you grain");
  assert.ok(marching());
  now().turn = 21;
  invasionPassesSeason();
  assert.match(now().q.pop().text, /took your grain/);
});

test("a thief who is given land is inside the wall when it begins", () => {
  send("libya", "gold", { at: 21 });
  march().chief.tr = [1, 1, 1, 1, 3];
  chiefArrives();
  const scene = now().q.pop();
  assert.match(scene.text, /poor people/, "he says that he's hungry");
  choose(choose(scene, "Perhaps"), "There’s empty land");
  now().turn = 21;
  invasionPassesSeason();
  assert.ok(march().opened);
  assert.match(now().q.pop().text, /broken their word/);
});

test("a leader who has made an agreement opens the gate, unless somebody stops it", () => {
  const strength = (more) => {
    start();
    send("libya", "gold", { plan: "open", ...more });
    enemyArrives();
    choose(now().q.shift(), "I’ll stand with them");
    return now().q.shift();
  };
  const opened = strength({ inside: 1 });
  const stopped = strength({ inside: 1, secured: 1 });
  assert.match(opened.text, /let them in/);
  assert.doesNotMatch(stopped.text, /let them in/);
  assert.ok(opened.cfg.me < stopped.cfg.me);
});

test("a lost city has its golden god hacked, sends nothing and can't be visited", () => {
  send("libya", "grudge");
  const city = now().cities[5];
  city.statue = { k: "Smendes", r: 1, cut: 0 };
  cityFalls(80, LOST.leader);
  assert.equal(city.statue.cut, 1);
  assert.equal(city.statue.enemy, 1);
  assert.equal(heldCity(), 5);
  assert.ok(!canSailTo(5));
  const scene = now().q.pop();
  assert.match(choose(scene, "What happened to").text, /golden/);
  const [again] = takeBackOption();
  choose(again.f(), "Bring it back");
  now()
    .q.find((item) => item.kind === "battle")
    .done(true);
  assert.equal(heldCity(), -1);
  assert.equal(city.statue.cut, 1, "the god is still broken");
});

test("a city without a golden god has its shrine broken", () => {
  send("kush", "gold");
  cityFalls(80, LOST.leader);
  assert.match(choose(now().q.pop(), "What happened to").text, /shrine/);
});

test("a city stays lost when a new pharaoh is crowned, and the game goes on", () => {
  send("libya", "hunger");
  cityFalls(0, LOST.leaderLeft);
  now().q = [];
  for (let season = 0; season < 6; season++) {
    passSeason();
    now().q = [];
  }
  assert.equal(heldCity(), 5);
});

test("the leader of a city is spoken of in the right way", () => {
  send("libya", "gold");
  march().city = 2;
  const { noble } = now().cities[2];
  assert.equal(fill("{He} and {his}"), noble.f ? "She and her" : "He and his");
});

test("older games have none of this and still work", () => {
  delete now().invasion;
  delete now().lastMarch;
  assert.equal(marching(), false);
  assert.equal(heldCity(), -1);
  assert.equal(invasionPassesMonth(), false);
  assert.deepEqual(takeBackOption(), []);
});
