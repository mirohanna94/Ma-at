// The builders' guild: walling a city, putting a ruined one up again, and what a high wall does on the day of a raid.
import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";

let dice = 1;
let fixed = null; // what every throw gives, when a test needs to know
Math.random = () => fixed ?? (dice = (dice * 16807) % 2147483647) / 2147483647;

const { newGame } = await import("../src/rules/new-game.js");
const walls = await import("../src/guilds/city-walls.js");
const { cityWorkEnds, orderCityWork } = await import("../src/guilds/city-walls-scenes.js");
const { crewOfGuild } = await import("../src/guilds/guilds.js");
const { cityCrews, crewWorth } = await import("../src/rules/city-crews.js");
const { landMemory } = await import("../src/rules/land.js");
const { cityStatuesPassSeason, enemiesWreck } = await import("../src/rules/upkeep.js");
const { enemyArrives } = await import("../src/invasion/battle.js");
const { march, ourStrength, setOut } = await import("../src/invasion/enemies.js");
const { invasionPassesMonth, invasionPassesSeason } = await import("../src/invasion/march.js");
const { cityFalls } = await import("../src/invasion/lost-city.js");
const stateModule = await import("../src/rules/state.js");
const now = () => stateModule.state;

const SAIS = 5;
const crew = () => crewOfGuild(walls.buildersGuild());

const readable = (scene) => {
  const asks = scene.asks || [];
  for (const text of [
    scene.text,
    ...asks.flatMap((ask) => [ask.t, ask.text ?? ""]),
    ...(scene.opts || []).flatMap((option) => [option.t, option.sub || ""]),
  ]) {
    assert.ok(typeof text === "string" && !/undefined|NaN|\[object|[{}]|—/.test(text), text);
  }
};
// Reads every answer of every scene that waits, and picks the one that starts with `choice`, or the first.
function answer(choice = "", wins = false) {
  const heard = [];
  while (now().q.length) {
    const scene = now().q.shift();
    if (scene.kind === "battle") {
      scene.done(typeof wins === "function" ? wins() : wins);
      continue;
    }
    readable(scene);
    heard.push(scene.text);
    const open = scene.opts.filter((option) => !option.ok || option.ok());
    const after = (open.find((option) => option.t.startsWith(choice)) ?? open[0]).f();
    if (after) {
      readable(after);
    }
  }
  return heard.join("\n");
}
const pass = () => {
  now().turn++;
  cityWorkEnds();
  cityStatuesPassSeason();
};
function raid(city, more = {}) {
  setOut();
  Object.assign(march(), {
    foe: "libya",
    why: "gold",
    city,
    inside: 0,
    n: 3,
    plan: "walls",
    at: now().turn,
    ...more,
  });
}

beforeEach(() => {
  fixed = null;
  dice = 7919;
  newGame();
  landMemory();
  cityCrews();
  Object.assign(now(), { q: [], stone: 40, grain: 90, turn: 20 });
  crew().place = null;
});

test("the builders wall a city in a year, and only while a crew of theirs is there", () => {
  const stone = now().stone;
  assert.ok(orderCityWork("wall", SAIS));
  assert.equal(now().stone, stone - 8);
  assert.match(answer("The name of"), /stamp/);
  assert.equal(walls.highWall(SAIS).name, "god");
  assert.equal(orderCityWork("wall", 0), false, "one city at a time");
  pass();
  crew().place = "site";
  const before = walls.highWall(SAIS).done;
  pass();
  assert.equal(walls.highWall(SAIS).done, before);
  crew().place = "works";
  pass();
  assert.ok(!walls.isWalled(SAIS));
  pass();
  assert.ok(walls.isWalled(SAIS));
  assert.equal(walls.cityWork(), null);
  assert.match(answer("Beer"), /hung the gate/);
});

test("nobody else can wall a city", () => {
  now().guilds.list = now().guilds.list.filter((guild) => guild.trade !== "builders");
  assert.equal(orderCityWork("wall", SAIS), false);
});

test("a ruined city takes ten seasons by itself, and two with the builders", () => {
  const seasons = (help) => {
    now().cities[SAIS].wrecked = 1;
    if (help) {
      assert.ok(orderCityWork("rebuild", SAIS));
    }
    let count = 0;
    while (now().cities[SAIS].wrecked) {
      pass();
      count++;
    }
    return count;
  };
  assert.equal(seasons(false), 10);
  now().q = [];
  assert.equal(seasons(true), 2);
  assert.match(answer("I’ll send grain"), /beside the gate/);
});

test("people from a ruined city get less done", () => {
  const farmer = cityCrews().find((one) => one.city === SAIS);
  const usual = crewWorth(farmer, "quarry");
  now().cities[SAIS].wrecked = 1;
  assert.ok(crewWorth(farmer, "quarry") < usual * 0.7);
});

test("a high wall keeps the city after two lost battles, and not after the third", () => {
  now().cities[SAIS].highWall = { done: 1, name: "pharaoh", by: "Neferkhau" };
  raid(SAIS);
  const why = march();
  fixed = 0.99; // they never give up
  enemyArrives();
  for (let lost = 1; lost <= 2; lost++) {
    assert.match(answer("Lead them"), /They|field/);
    assert.equal(why.siege, lost);
    assert.ok(!now().cities[SAIS].held);
    assert.equal(invasionPassesMonth(), false);
    now().turn++;
    invasionPassesSeason();
    assert.match(now().q[0].text, /sitting outside/);
  }
  answer("Lead them");
  assert.ok(now().cities[SAIS].held);
  assert.equal(walls.highWall(SAIS).done, 0.5);
  assert.ok(walls.highWall(SAIS).broken);
  fixed = null;
});

test("a wall is no help once somebody opens the gate, and none to an army in the open", () => {
  now().cities[SAIS].highWall = { done: 1, name: "pharaoh", by: "Neferkhau" };
  now().at.barracks = 2;
  raid(SAIS, { n: 5 });
  const high = ourStrength();
  march().plan = "open";
  assert.ok(ourStrength() < high);
  Object.assign(march(), { plan: "walls", inside: 1 });
  enemyArrives();
  answer("Lead them");
  assert.ok(now().cities[SAIS].held);
});

test("they may give up outside the wall", () => {
  now().cities[SAIS].highWall = { done: 1, name: "builders", by: "Neferkhau" };
  raid(SAIS, { siege: 1 });
  fixed = 0.01;
  enemyArrives();
  fixed = null;
  assert.equal(march().over, "gone");
  assert.match(answer(), /They’ve gone/);
});

test("the builders ask to be sent to a city that is free again", async () => {
  const { buildersOffer } = await import("../src/guilds/city-walls-scenes.js");
  raid(SAIS);
  cityFalls(10, "They have it.");
  now().q = [];
  buildersOffer(SAIS);
  assert.equal(now().q.length, 0, "not while the enemy is there");
  delete now().cities[SAIS].held;
  march().over = "won";
  buildersOffer(SAIS);
  assert.match(answer("Go, and put"), /old man/);
  assert.deepEqual(walls.cityWork(), { what: "rebuild", city: SAIS, led: 1 });
});

test("work stops for a raid, and ends if the city falls", () => {
  orderCityWork("wall", SAIS);
  now().q = [];
  raid(SAIS);
  march().here = 1;
  pass();
  assert.equal(walls.highWall(SAIS).done, 0);
  enemiesWreck(SAIS, "the Libyans");
  now().cities[SAIS].held = { turn: now().turn };
  pass();
  assert.equal(walls.cityWork(), null);
});
