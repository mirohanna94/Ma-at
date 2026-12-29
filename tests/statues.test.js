// Stone carving: how a statue gets finished, where it goes, and the scenes that follow, months later too.
import { test } from "node:test";
import assert from "node:assert/strict";

let dice = 5;
Math.random = () => (dice = (dice * 16807) % 2147483647) / 2147483647;

const { newGame } = await import("../src/rules/new-game.js");
const { beginTowns } = await import("../src/rules/towns.js");
const { sendCrew } = await import("../src/rules/orders.js");
const { cityCrews } = await import("../src/rules/city-crews.js");
const { landMemory } = await import("../src/rules/land.js");
const statues = await import("../src/rules/statues.js");
const { statuesPassSeason } = await import("../src/rules/statues-season.js");
const scenes = await import("../src/events/statues.js");
const { shopSkill } = await import("../src/rules/workshops.js");
const { chance, laterPassesMonth } = await import("../src/rules/later.js");
const { matterStore } = await import("../src/matters/tools.js");
const { findPerson } = await import("../src/rules/people-lookup.js");
const { inUnits } = await import("../src/text/amounts.js");
const { passSeason } = await import("../src/rules/season.js");
await import("../src/events/coming-back.js");
const { makeGuildOf } = await import("../src/guilds/guilds.js");
const stateModule = await import("../src/rules/state.js");
const now = () => stateModule.state;
chance.begins = chance.goesOn = 1;

const ABYDOS = 6;
const BUBASTIS = 0;
const crewFrom = (city) => cityCrews().find((crew) => crew.city === city);
function start() {
  dice = 5;
  newGame();
  beginTowns();
  cityCrews();
  landMemory();
  makeGuildOf(crewFrom(ABYDOS), "artists");
  Object.assign(now(), { q: [], grain: 100, gold: 6, stone: 10, log: [] });
}
function finish(what) {
  start();
  statues.carveNext(what);
  statues.changeFace("true");
  const crew = crewFrom(ABYDOS);
  sendCrew(crew, "statues");
  for (let season = 0; season < 9 && !statues.carving().made.length; season++) {
    now().q = [];
    statues.carving().cracked = now().turn; // no crack this time
    statues.carving().quiet = Infinity;
    statuesPassSeason();
    now().turn++;
  }
  return statues.carving().made[0];
}

test("the best carvers finish a statue in three seasons, and it uses 200 blocks of stone", () => {
  start();
  assert.equal(shopSkill(crewFrom(ABYDOS), "statues"), "best");
  const piece = finish("pharaoh");
  assert.equal(now().stone, 8);
  assert.equal(piece.what, "pharaoh");
  assert.equal(now().q.length, 1);
  now().q[0].opts[0].f();
  assert.equal(typeof piece.at, "number");
  const works = now().land.cities[piece.at].works;
  assert.ok(works.some((work) => work.kind === "pharaoh" && work.given && work.king === now().king.n));
});

test("without stone the work stands still", () => {
  start();
  now().stone = 0;
  const crew = crewFrom(ABYDOS);
  sendCrew(crew, "statues");
  statuesPassSeason();
  assert.equal(statues.blockOf(crew).done, 0);
  assert.equal(now().stone, 0);
});

test("a sphinx pleases the priests and a stone with names pleases the city", () => {
  finish("god");
  const priests = now().fac.priests.L;
  now().q[0].opts[0].f();
  assert.ok(now().fac.priests.L > priests);
  const piece = finish("names");
  const before = now().cities.map((city) => city.you);
  now().q[0].opts[0].f();
  assert.ok(now().cities[piece.at].you > before[piece.at]);
});

test("a full city makes room for what the pharaoh gives it", () => {
  const piece = finish("pharaoh");
  for (let i = 0; i < 12; i++) {
    statues.standIn({ ...piece }, BUBASTIS);
  }
  const theirs = now().land.cities[BUBASTIS].works.filter((work) => work.list === "statues");
  assert.equal(new Set(theirs.map((work) => work.place)).size, theirs.length);
});

// Follows every answer, and everything that comes back because of it.
function play(make) {
  let seen = 0;
  const follow = (path) => {
    now().q = [];
    let scene = make();
    for (const step of path) {
      if (step === "later") {
        now().q = [];
        for (let month = 0; month < 20 && !now().q.length; month++) {
          matterStore().month++;
          laterPassesMonth(false);
        }
        scene = now().q[0];
      } else {
        scene = scene.opts[step].f();
      }
    }
    return scene;
  };
  const walk = (path) => {
    const scene = follow(path);
    if (!scene) {
      return;
    }
    seen++;
    const lines = [scene.text, ...(scene.asks || []).flatMap(({ t, text }) => [t, text])];
    lines.push(...(scene.opts || []).flatMap(({ t, sub }) => [t, sub || ""]));
    for (const line of lines) {
      assert.doesNotMatch(inUnits(line), /undefined|NaN|\{|\bking\b|—|camel/i, line);
    }
    if (scene.who && !scene.who.startsWith("kid")) {
      assert.ok(findPerson(scene.who), scene.who);
    }
    if (scene.opts) {
      scene.opts.forEach((_, i) => walk([...path, i]));
    } else if (now().later?.due.some(({ name }) => name.startsWith("statue-")) && path.length < 6) {
      walk([...path, "later"]);
    }
  };
  walk([]);
  return seen;
}

test("every scene can be played to its end, and most are heard of again", () => {
  const working = (what) => {
    start();
    now().reign = 2;
    now().gone = [{ n: "Amenemope", king: 1, r: 1 }];
    now().kids[0].age = 8;
    statues.carveNext(what);
    const crew = crewFrom(ABYDOS);
    sendCrew(crew, "statues");
    return Object.assign(statues.beginBlock(crew), { done: 4 });
  };
  assert.equal(
    play(() => scenes.whichFace(working("pharaoh").id)),
    4,
  );
  assert.equal(
    play(() => scenes.crackInTheStone(working("pharaoh").id)),
    4,
  );
  assert.equal(
    play(() => (working("pharaoh"), scenes.drawingOnAFlake(ABYDOS))),
    13,
  );
  assert.equal(
    play(() => (working("pharaoh"), scenes.statueInTheSand(ABYDOS))),
    10,
  );
  assert.equal(
    play(() => (working("names"), scenes.nameLeftOut(ABYDOS))),
    13,
  );
  for (const face of ["true", "young", "before"]) {
    const seen = play(() => {
      const block = working("pharaoh");
      statues.carving().faceStory = { face, id: block.id };
      statues.finishBlock(crewFrom(ABYDOS), block);
      return scenes.whereToStand(block.id);
    });
    assert.ok(seen >= 9, face + " " + seen);
  }
  for (const mend of ["plaster", "again", "openly"]) {
    const seen = play(() => {
      const block = Object.assign(working("god"), { mend });
      statues.finishBlock(crewFrom(ABYDOS), block);
      return scenes.whereToStand(block.id);
    });
    assert.ok(seen >= 9, mend + " " + seen);
  }
});

test("older saves have no carving, and the seasons still pass", () => {
  start();
  delete now().carving;
  now().q = [];
  passSeason();
  assert.equal(now().carving, undefined);
});
