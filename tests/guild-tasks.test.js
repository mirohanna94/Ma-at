// Work that only a guild can lead: when it's there, who may help, and who goes home.
import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";

let dice = 1;
Math.random = () => (dice = (dice * 16807) % 2147483647) / 2147483647;

const { newGame } = await import("../src/rules/new-game.js");
const { beginTowns } = await import("../src/rules/towns.js");
const { cityCrews } = await import("../src/rules/city-crews.js");
const { sendCrew, crewsCarryOn } = await import("../src/rules/orders.js");
const { startCityWork, cityWork, seasonsLeft, cityWorkPassesSeason, isWalled, cityJobs } =
  await import("../src/guilds/city-walls.js");
const tasks = await import("../src/guilds/guild-tasks.js");
const { NOT_THERE, TASKS } = await import("../src/guilds/guild-tasks-text.js");
const { FOREMAN_SAYS } = await import("../src/text/city-crews.js");
const { SCENES } = await import("../src/guilds/text.js");
const { CREW_GRAIN } = await import("../src/rules/work.js");
const boats = await import("../src/rules/boats.js");
const { makeGuildOf } = await import("../src/guilds/guilds.js");
const stateModule = await import("../src/rules/state.js");
const now = () => stateModule.state;

const [BUBASTIS, MEMPHIS, , HERMOPOLIS, , SAIS, , EDFU] = Array(9).keys();
const crewFrom = (city) => cityCrews().find((crew) => crew.city === city);

beforeEach(() => {
  dice = 7919;
  newGame();
  beginTowns();
  cityCrews().forEach((crew) => (crew.place = null));
  Object.assign(now(), { q: [], stone: 40, grain: 300, cedar: 9, linen: 9, turn: 20, season: 1 });
});

test("the work is only there while Egypt has the guild", () => {
  assert.deepEqual(tasks.guildTasksNow(), ["works"]);
  makeGuildOf(crewFrom(SAIS), "boatmen");
  assert.deepEqual(tasks.guildTasksNow(), ["works", "shipyard"]);
  now().guilds.list = [];
  assert.deepEqual(tasks.guildTasksNow(), []);
});

test("nobody helps before one of the guild's crews is there, and each can lead two", () => {
  const helper = crewFrom(BUBASTIS);
  assert.equal(tasks.whyNotTo(crewFrom(MEMPHIS), "works"), "nothing");
  assert.ok(cityJobs().some(({ city, what }) => city === SAIS && what === "wall"));
  assert.ok(startCityWork("wall", SAIS));
  assert.equal(crewFrom(MEMPHIS).place, "works", "the builders go by themselves");
  sendCrew(crewFrom(MEMPHIS), null);
  sendCrew(helper, "works");
  assert.equal(helper.place, null);
  assert.equal(tasks.whyNotTo(helper, "works"), "nobody");
  sendCrew(crewFrom(MEMPHIS), "works");
  [BUBASTIS, HERMOPOLIS, EDFU].forEach((city) => sendCrew(crewFrom(city), "works"));
  assert.equal(tasks.helpersAt("works").length, 2);
  assert.equal(tasks.whyNotTo(crewFrom(EDFU), "works"), "full");
  assert.ok(
    crewsCarryOn() === undefined && tasks.helpersAt("works").length === 2,
    "they stay for the next season",
  );
  sendCrew(crewFrom(MEMPHIS), "quarry");
  assert.equal(tasks.helpersAt("works").length, 0, "nobody is left to tell them what to do");
  assert.equal(tasks.taskPower("works"), 0);
});

test("help makes it faster, and everybody goes home at the end", () => {
  startCityWork("wall", SAIS);
  assert.equal(seasonsLeft("wall", SAIS), 3);
  sendCrew(crewFrom(BUBASTIS), "works");
  sendCrew(crewFrom(HERMOPOLIS), "works");
  assert.equal(seasonsLeft("wall", SAIS), 2);
  cityWorkPassesSeason();
  assert.ok(!isWalled(SAIS));
  cityWorkPassesSeason();
  tasks.nobodyStaysForNothing();
  assert.ok(isWalled(SAIS) && !cityWork());
  assert.ok(cityCrews().every((crew) => crew.place !== "works"));
});

test("two crews who help the boatmen halve the time for a boat", () => {
  makeGuildOf(crewFrom(SAIS), "boatmen");
  const { length } = boats.fleet().boats;
  boats.buildBoat();
  assert.equal(boats.boatReadyIn(), 2);
  sendCrew(crewFrom(BUBASTIS), "shipyard");
  sendCrew(crewFrom(HERMOPOLIS), "shipyard");
  assert.equal(boats.boatReadyIn(), 1);
  boats.boatsPassSeason();
  assert.equal(boats.fleet().boats.length, length + 1);
  assert.equal(crewFrom(SAIS).place, null);
});

test("a boat and a wall that were begun in an older game are finished", () => {
  boats.fleet().building = now().turn;
  boats.boatsPassSeason();
  assert.equal(boats.fleet().building, undefined);
  now().guilds.cityWork = { what: "wall", city: SAIS };
  tasks.buildersAreSentToTheirWork(now());
  assert.equal(crewFrom(MEMPHIS).place, "works");
  sendCrew(crewFrom(MEMPHIS), null);
  tasks.buildersAreSentToTheirWork(now());
  assert.equal(crewFrom(MEMPHIS).place, null, "only once");
  tasks.buildersAreSentToTheirWork({});
});

test("there are words for each of them", () => {
  for (const task in tasks.GUILD_TASKS) {
    assert.ok(TASKS[task].n && TASKS[task].nothing && TASKS[task].helping);
    assert.ok(FOREMAN_SAYS.other[task] && SCENES.seed.doing[task] && CREW_GRAIN[task]);
  }
  assert.ok(NOT_THERE.nothing && NOT_THERE.nobody && NOT_THERE.full);
});
