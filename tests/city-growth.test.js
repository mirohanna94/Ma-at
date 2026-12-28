// Cities put up buildings, statues and a wider wall by themselves, and take down the pharaoh they can't stand.
import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";
import { cityLots, LOT_DEPTH, LOT_WIDTH } from "../src/map/city-lots.js";
import { refusesToWork } from "../src/rules/cities.js";
import { cityBuildsForItself } from "../src/rules/city-growth.js";
import { landMemory, landPassesSeason } from "../src/rules/land.js";
import { newGame } from "../src/rules/new-game.js";
import { state } from "../src/rules/state.js";
import { CITIES } from "../src/text/cities.js";
import { LAND_NEWS } from "../src/text/land.js";

const HERMOPOLIS = 3;
let news;
const report = (kind, at, weight, ...details) => news.push(LAND_NEWS[kind](...details));

beforeEach(() => {
  newGame();
  news = [];
});

function goodYears(index, seasons, you = 50) {
  const home = landMemory().cities[index];
  home.size = 40;
  Object.assign(state.cities[index], { folk: 70, stage: 0, you, bond: 60 });
  for (let i = 0; i < seasons; i++) {
    state.turn++;
    cityBuildsForItself(index, home, report);
  }
  return home;
}

test("every city has room, and nothing stands on anything else", () => {
  CITIES.forEach((city, index) => {
    const { buildings, statues } = cityLots(index);
    assert.ok(
      buildings.length >= 3 && statues.length >= 2,
      city.n + " " + buildings.length + " " + statues.length,
    );
    buildings.forEach((one, i) =>
      buildings.slice(i + 1).forEach((other) => {
        const apart =
          Math.abs(one.x - other.x) >= LOT_WIDTH * 2 - 0.06 ||
          Math.abs(one.z - other.z) >= LOT_DEPTH * 2 - 0.06;
        assert.ok(apart, city.n);
      }),
    );
  });
});

test("a happy city fills its ground, once with each thing, and says so in words", () => {
  const home = goodYears(HERMOPOLIS, 200);
  const kinds = home.works.map((work) => work.kind);
  assert.equal(new Set(kinds).size, kinds.length);
  assert.ok(kinds.includes("library") && kinds.includes("school"));
  assert.ok(kinds.indexOf("school") < kinds.indexOf("library"));
  assert.equal(home.wall, cityLots(HERMOPOLIS).wall.length);
  assert.ok(news.every((line) => line.startsWith("Hermopolis") && !line.includes("undefined")));
});

test("an unhappy city, or one the enemy holds, builds nothing", () => {
  const home = landMemory().cities[HERMOPOLIS];
  home.size = 40;
  state.cities[HERMOPOLIS].folk = 30;
  for (let i = 0; i < 30; i++) {
    state.turn++;
    cityBuildsForItself(HERMOPOLIS, home, report);
  }
  assert.equal(home.works.length, 0);
  state.cities[HERMOPOLIS].held = { turn: state.turn };
  assert.equal(goodYears(HERMOPOLIS, 30).works.length, 0);
});

test("a city that loves the pharaoh puts up a statue, and pulls it down if that ends", () => {
  const home = goodYears(HERMOPOLIS, 40, 80);
  const statue = home.works.find((work) => work.kind === "pharaoh");
  assert.equal(statue.king, state.king.n);
  goodYears(HERMOPOLIS, 1, 10);
  assert.equal(statue.fallen, 1);
  assert.ok(news.includes("Hermopolis has pulled down its statue of you"));
  goodYears(HERMOPOLIS, 1, 80);
  assert.equal(statue.fallen, 0);
  state.reign++;
  goodYears(HERMOPOLIS, 1, 10);
  assert.equal(statue.fallen, 0, "the pharaohs before you are left in peace");
});

test("a city that hates the pharaoh stops work, says so once, and goes back when that ends", () => {
  goodYears(HERMOPOLIS, 3, 10);
  const stopped = news.filter((line) => line.includes("put down their tools"));
  assert.deepEqual(stopped, ["The people of Hermopolis hate you, and have put down their tools"]);
  assert.ok(refusesToWork(state.cities[HERMOPOLIS]));
  goodYears(HERMOPOLIS, 2, 50);
  assert.equal(news.filter((line) => line.includes("back to work")).length, 1);
  assert.ok(!refusesToWork(state.cities[HERMOPOLIS]));
  assert.ok(!refusesToWork({ you: 5, bond: 50, stage: 2 }), "a revolt has its own crowd");
});

test("a game saved before cities built anything goes on", () => {
  landMemory().cities.forEach((home) => {
    delete home.works;
    delete home.wall;
  });
  landPassesSeason(state.at);
  assert.ok(landMemory().cities.every((home) => Array.isArray(home.works)));
});
