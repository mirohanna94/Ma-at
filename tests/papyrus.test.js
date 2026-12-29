// Papyrus: who makes it, how it reaches the palace, what happens without it, and the scenes that follow.
import { test } from "node:test";
import assert from "node:assert/strict";

let dice = 5;
Math.random = () => (dice = (dice * 16807) % 2147483647) / 2147483647;

const { newGame } = await import("../src/rules/new-game.js");
const { beginTowns } = await import("../src/rules/towns.js");
const { sendCrew } = await import("../src/rules/orders.js");
const { cityCrews } = await import("../src/rules/city-crews.js");
const metals = await import("../src/rules/metals.js");
const paper = await import("../src/rules/papyrus.js");
const { papyrusPassesSeason } = await import("../src/rules/papyrus-season.js");
const { countedAgain, papyrusIsGone, papyrusIsLow } = await import("../src/events/papyrus.js");
const { shopSkill } = await import("../src/rules/workshops.js");
const { chance, laterPassesMonth } = await import("../src/rules/later.js");
const { findPerson } = await import("../src/rules/people-lookup.js");
const { inUnits } = await import("../src/text/amounts.js");
const { passSeason } = await import("../src/rules/season.js");
const { matterStore } = await import("../src/matters/tools.js");
await import("../src/events/coming-back.js");
const { makeGuildOf } = await import("../src/guilds/guilds.js");
const stateModule = await import("../src/rules/state.js");
const now = () => stateModule.state;
chance.begins = chance.goesOn = 1;

const HERMOPOLIS = 3;
const SAIS = 5;
const crewFrom = (city) => cityCrews().find((crew) => crew.city === city);
function start(papyrus = 5) {
  newGame();
  beginTowns();
  cityCrews();
  Object.assign(now(), { q: [], grain: 100, gold: 6, dust: 0, log: [] });
  now().pers.priest.taken = 0;
  paper.papyrus().n = papyrus;
}
const months = (count) => Array.from({ length: count }, metals.metalsMove);

test("Hermopolis makes the best papyrus, and it goes to the palace by boat", () => {
  start(2);
  const crew = crewFrom(HERMOPOLIS);
  assert.equal(shopSkill(crew, "scrolls"), "other");
  makeGuildOf(crew, "papyrusmakers");
  assert.equal(shopSkill(crew, "scrolls"), "best");
  assert.equal(shopSkill(crewFrom(SAIS), "scrolls"), "other");
  sendCrew(crew, "scrolls");
  papyrusPassesSeason();
  const [load] = paper.papyrusOnTheWay();
  assert.deepEqual([load.to, load.n, load.months], ["palace", 4, 2]);
  assert.equal(paper.papyrus().n, 1);
  months(2);
  assert.equal(paper.papyrus().n, 5);
  assert.equal(paper.papyrusOnTheWay().length, 0);
  assert.equal(now().q.length, 0, "nobody warns the pharaoh while more is coming");
});

test("metal is still worked as before while papyrus is made", () => {
  start();
  sendCrew(crewFrom(HERMOPOLIS), "scrolls");
  sendCrew(crewFrom(SAIS), "refine");
  for (let season = 0; season < 3; season++) {
    metals.metalsPassSeason({ gold: 3, copper: 0 });
    papyrusPassesSeason();
    months(4);
  }
  assert.equal(now().metals.store.palace, undefined);
  assert.ok(now().gold > 6);
});

test("what the scribes can't use is sold", () => {
  start(9);
  papyrusPassesSeason();
  assert.equal(paper.papyrus().n, 6);
  assert.equal(now().dust, 0.4);
});

test("the scribe warns once, and then the numbers become guesses and things go missing", () => {
  start(3);
  papyrusPassesSeason();
  assert.equal(now().q.length, 1);
  papyrusPassesSeason();
  papyrusPassesSeason();
  assert.equal(now().q.length, 1);
  assert.equal(paper.guessAt("grain", 208), 208);
  papyrusPassesSeason();
  assert.equal(now().q.length, 2);
  assert.equal(paper.storesAreCounted(), false);
  assert.ok(now().grain < 100);
  for (let turn = 0; turn < 40; turn++) {
    now().turn = turn;
    const guess = paper.guessAt("grain", 208);
    assert.equal(guess, paper.guessAt("grain", 208));
    assert.ok(guess > 120 && guess < 290, String(guess));
  }
  assert.equal(paper.guessAt("gold", 0), 0);
  const { grain } = paper.papyrus().gone;
  paper.papyrusArrives({ n: 3 });
  papyrusPassesSeason();
  assert.equal(paper.storesAreCounted(), true);
  assert.ok(now().q[2].text.includes(`${grain} grain`));
});

test("a boat that is robbed isn't noticed when nobody writes down what it carried", () => {
  start(0);
  papyrusPassesSeason();
  now().cities.forEach((city) => (city.bond = 5));
  sendCrew(crewFrom(SAIS), "refine");
  for (let i = 0; i < 30; i++) {
    metals.metalsPassSeason({ gold: 5, copper: 0 });
    months(2);
  }
  assert.equal(now().metals.news, undefined);
});

test("older saves get the papyrus that a new game starts with", () => {
  start();
  delete now().papyrus;
  assert.equal(paper.storesAreCounted(), true);
  now().season = 0;
  passSeason();
  assert.equal(now().papyrus.n, 4);
});

const ways = () => ({ crew: () => crewFrom(HERMOPOLIS), price: 1, buy: () => {} });
const SCENES = {
  low: () => papyrusIsLow(ways(), 1),
  gone: () => papyrusIsGone(ways(), { coming: false }),
  coming: () => papyrusIsGone(ways(), { coming: true }),
  keeper: () => countedAgain({ grain: 9, gold: 1, truth: "keeper" }),
  captain: () => countedAgain({ grain: 9, gold: 0, truth: "captain" }),
  many: () => countedAgain({ grain: 0, gold: 1, truth: "many" }),
};

// Plays the scene, and whatever comes back from it later.
function follow(begin, path, check) {
  start();
  let steps = 0;
  let scene = begin();
  let open = null;
  const visit = () => {
    check(scene);
    if (scene.asks) {
      scene.asks.forEach((ask) => check({ who: scene.who, ...ask }));
    }
    while (scene?.opts) {
      if (steps === path.length) {
        open = scene.opts.length;
        return;
      }
      scene = scene.opts[path[steps++]].f();
      if (scene) {
        check(scene);
      }
    }
  };
  visit();
  for (let month = 0; month < 8 && open === null; month++) {
    now().q = [];
    matterStore().month++;
    laterPassesMonth(false);
    if (now().q.length) {
      scene = now().q[0];
      visit();
    }
  }
  return open;
}

test("every way through every scene about papyrus can be played, months later too", () => {
  const seen = new Set();
  const check = ({ who, text, opts = [] }) => {
    for (const words of [text, ...opts.flatMap(({ t, sub }) => [t, sub || ""])]) {
      assert.doesNotMatch(words, /\{|undefined|NaN/);
    }
    assert.doesNotMatch(inUnits(text), /\d (grain|gold|papyrus)/);
    assert.ok(who === "scribe" || findPerson(who), who);
    seen.add(text.slice(0, 60));
  };
  for (const begin of Object.values(SCENES)) {
    const paths = [[]];
    while (paths.length) {
      const path = paths.pop();
      const open = follow(begin, path, check);
      if (open && path.length < 6) {
        for (let i = 0; i < open; i++) {
          paths.push([...path, i]);
        }
      }
    }
  }
  assert.ok(seen.size > 50, String(seen.size));
});
