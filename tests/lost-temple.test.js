// A temple that has been destroyed: the greater one that can be built there, and the small stone for what was lost.
import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";

let dice = 1;
Math.random = () => (dice = (dice * 16807) % 2147483647) / 2147483647;

globalThis.matchMedia ??= () => ({ matches: false });

const { newGame } = await import("../src/rules/new-game.js");
const { landMemory } = await import("../src/rules/land.js");
const { enemiesWreck, howWorn, isNearCity } = await import("../src/rules/upkeep.js");
const lost = await import("../src/rules/lost-temples.js");
const { lostTemple, untoldTemple, greaterTempleStands } = await import("../src/events/lost-temple.js");
const { upkeepPassesSeason } = await import("../src/events/upkeep.js");
const { chance, laterPassesMonth, stillToCome } = await import("../src/rules/later.js");
const { matterStore } = await import("../src/matters/tools.js");
const { worthOf } = await import("../src/guilds/great-works.js");
const { costOf } = await import("../src/map/sites.js");
const { arrivalOf } = await import("../src/art/arrivals.js");
const { drawingOf, layersOf, monumentModel, shareOfPart } = await import("../src/art/monuments.js");
const { LOST } = await import("../src/text/lost-temple.js");
const stateModule = await import("../src/rules/state.js");
const now = () => stateModule.state;

const ruin = (more = {}) => {
  const temple = { type: "temple", at: "south", r: 1, king: "Neferkhau", wear: 1, ...more };
  now().built.push(temple);
  return temple;
};
const torn = () => ruin({ torn: 1, foe: "the people of Kush", enemy: "kush" });
const readable = (scene) => {
  for (const text of [scene.text, ...(scene.opts ?? []).flatMap((one) => [one.t, one.sub ?? ""])]) {
    assert.ok(text !== undefined && !/undefined|NaN|\[object|[{}]|—|hack|\bkings?\b/i.test(text), text);
  }
};
const choose = (scene, words) => {
  const option = scene.opts.find(({ t }) => t === words);
  assert.ok(option, words + " isn’t offered");
  assert.ok(!option.ok || option.ok(), words + " can’t be chosen");
  const after = option.f();
  if (after) {
    readable(after);
  }
  return after;
};
// Every way through a scene, and through what comes after it.
const everyWay = (make, seen = []) => {
  const walk = (path) => {
    newGameHere();
    let scene = make();
    for (const i of path) {
      readable(scene);
      scene = scene.opts[i].f();
    }
    if (scene) {
      readable(scene);
      seen.push(scene.text);
      if (path.length < 5) {
        (scene.opts ?? []).forEach((option, i) => (!option.ok || option.ok()) && walk([...path, i]));
      }
    }
  };
  walk([]);
  return seen;
};
const comesBack = (name) => {
  const due = stillToCome().find((item) => item.name === name);
  assert.ok(due, name + " isn’t coming back");
  now().later.due = [due];
  matterStore().month = due.at;
  now().q = [];
  laterPassesMonth(false);
  return now().q[0];
};

function newGameHere() {
  dice = 7919;
  newGame();
  Object.assign(now(), { q: [], stone: 60, grain: 60, turn: 10, site: null, built: [] });
  landMemory();
  Object.assign(chance, { begins: 1, goesOn: 1 });
}
beforeEach(newGameHere);

test("raiders leave a temple in ruins, and its keeper comes to court once they have gone", () => {
  const temple = ruin({ wear: 0 });
  const city = now().cities.findIndex((_, index) => isNearCity(temple, index));
  assert.ok(city >= 0);
  enemiesWreck(city, "the people of Kush", "kush");
  assert.equal(howWorn(temple), 3);
  now().cities[city].held = { turn: 10 };
  assert.equal(untoldTemple(), undefined);
  delete now().cities[city].held;
  upkeepPassesSeason();
  assert.equal(now().q.length, 1);
  assert.match(now().q[0].text, /The people of Kush took two days over it/);
  now().q = [];
  upkeepPassesSeason();
  assert.ok(!now().q.some(({ text }) => /keys of/.test(text)), "the keeper doesn’t come twice");
});

test("every answer in every scene can be read", () => {
  assert.ok(everyWay(() => lostTemple(torn())).length > 30);
  const seen = everyWay(() => lostTemple(ruin()));
  assert.ok(seen.includes(LOST.stone.fault.text) && !seen.includes(LOST.stone.names.text));
});

test("a greater temple costs more, stands where the ruin was and is worth more", () => {
  const temple = torn();
  const keeperName = lostTemple(temple) && temple.keeper.n;
  const blocks = choose(lostTemple(temple), LOST.greater.t);
  choose(blocks, LOST.greater.inside.t);
  const { site, built } = now();
  assert.equal(built.length, 0);
  assert.ok(site.great && site.at === "south" && site.before.torn);
  assert.equal(site.c, costOf({ ...temple, great: 1 }) - lost.OLD_BLOCKS);
  assert.ok(site.c > costOf(temple));
  const finished = { type: "temple", at: "south", r: 1, king: "Neferkhau", ...lost.greaterFacts(site) };
  assert.equal(worthOf(finished), worthOf(temple) * 1.5);
  now().site = null;
  built.push(finished);
  const pit = comesBack("temple-under-floor");
  readable(pit);
  greaterTempleStands(finished);
  const home = comesBack("temple-god-home");
  readable(home);
  assert.equal(now().later.guests[home.who].n, keeperName);
  choose(home, "I’m glad that he’s home.");
  readable(comesBack("temple-years-after"));
});

test("nothing greater can be begun while something else is being built", () => {
  const temple = torn();
  now().site = { type: "fort", at: "sea", p: 0, c: 13 };
  const option = lostTemple(temple).opts.find(({ t }) => t === LOST.greater.t);
  assert.equal(option.ok(), false);
  assert.equal(lost.buildGreater(temple, "inside"), false);
  assert.ok(now().built.includes(temple));
});

test("the small stone says what was chosen, and somebody comes about it", () => {
  for (const kind of ["plain", "foe", "names", "god", "fault"]) {
    newGameHere();
    const temple = kind === "fault" ? ruin() : torn();
    now().kids = kind === "god" ? now().kids : [];
    now().kids.forEach((child) => Object.assign(child, { age: 8, at: "home" }));
    choose(choose(lostTemple(temple), LOST.stone.t), LOST.stone[kind].t);
    assert.equal(now().stone, 59);
    const stone = lost.stoneAt("south");
    assert.equal(stone.says, kind);
    assert.ok(!/[{}]/.test(lost.wordsOnStone(stone)));
    assert.ok(!lostTemple(temple).opts.some(({ t }) => t === LOST.stone.t), "one stone is enough");
    const waiting = [...stillToCome()];
    if (kind !== "god" || now().kids.length) {
      const reader = comesBack("temple-stone-" + kind);
      readable(reader);
      reader.opts.forEach((option) => readable(option.f()));
      assert.ok(!/[{}]|undefined/.test(lost.wordsOnStone(stone)));
    }
    now().later.due = waiting;
    const bread = comesBack("temple-still-nothing");
    readable(bread);
    assert.ok(choose(bread, "Then build them a temple there, greater than the last.").opts.length === 2);
  }
});

test("people pull the stone upright", () => {
  assert.equal(arrivalOf("lossStone"), "raised");
});

test("the ruin is taken down before the greater temple goes up, row by row", () => {
  const drawing = drawingOf({ type: "temple", great: 1 });
  const [ruined, ...others] = layersOf(drawing);
  assert.equal(shareOfPart(ruined, 0), 1);
  assert.equal(shareOfPart(ruined, 0.12), 0);
  others.forEach((part) => assert.equal(shareOfPart(part, 0.11), 0));
  const model = monumentModel(drawing, 0, false, { before: { torn: 1 }, stones: "front" });
  for (const share of [0, 0.05, 0.3, 0.7, 1]) {
    model.userData.show(share);
  }
});
