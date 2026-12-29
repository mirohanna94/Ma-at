// Temples, pyramids and obelisks, which take builders and artisans.
import { test } from "node:test";
import assert from "node:assert/strict";

let dice = 5;
Math.random = () => (dice = (dice * 16807) % 2147483647) / 2147483647;

const { newGame } = await import("../src/rules/new-game.js");
const { beginTowns } = await import("../src/rules/towns.js");
const { cityCrews } = await import("../src/rules/city-crews.js");
const { sendCrew } = await import("../src/rules/orders.js");
const { passSeason } = await import("../src/rules/season.js");
const { floodYield } = await import("../src/rules/work.js");
const guilds = await import("../src/guilds/guilds.js");
const { TRADES } = await import("../src/guilds/trades.js");
const { GUILDS } = await import("../src/guilds/text.js");
const works = await import("../src/guilds/great-works.js");
const { askAboutForebear } = await import("../src/rules/forebears.js");
const { askWhatToBuild } = await import("../src/rules/building.js");
const stateModule = await import("../src/rules/state.js");
const now = () => stateModule.state;

const [, MEMPHIS, , , THEBES] = Array(9).keys();
const crewFrom = (city) => cityCrews().find((crew) => crew.city === city);
function start({ builders = true, artisans = false, type = "temple" } = {}) {
  newGame();
  beginTowns();
  cityCrews();
  Object.assign(now(), { stone: 200, grain: 200, gold: 50, linen: 40, q: [], built: [], season: 1 });
  now().site = { type, p: 0, c: 12, at: "sphinx" };
  const crew = crewFrom(MEMPHIS);
  if (!builders) {
    now().guilds.list = now().guilds.list.filter(({ trade }) => trade !== "builders");
    delete crew.guild;
  }
  if (artisans) {
    guilds.makeGuildOf(crewFrom(THEBES), "artists");
  }
  sendCrew(crew, "site");
}
function build() {
  let seasons = 0;
  while (now().site && seasons < 60) {
    Object.assign(now(), { stone: 200, grain: 200, gold: 50, linen: 40, q: [], over: null, sick: null });
    passSeason();
    seasons++;
  }
  return { building: now().built[0], seasons };
}

test("both guilds together raise it fastest, and nobody at all is slowest", () => {
  const pace = (who) => {
    start(who);
    return works.greatWorkPace();
  };
  const both = pace({ artisans: true });
  const onlyBuilders = pace({});
  const onlyArtisans = pace({ builders: false, artisans: true });
  assert.ok(both > onlyBuilders && onlyBuilders > onlyArtisans);
  assert.equal(onlyArtisans, pace({ builders: false }));
  start({ artisans: true, type: "fort" });
  assert.equal(works.greatWorkPace(), 1);
  assert.equal(works.whoRaisesIt(), "");
});

test("without artisans the walls are bare, and with them they're carved", () => {
  start({ artisans: true });
  const fine = build().building;
  assert.ok(!works.isBare(fine));
  start();
  const plain = build().building;
  assert.equal(plain.bare, 1);
  assert.ok(works.worthOf(plain) < 1 && works.worthOf(fine) > 1);
});

test("a building that was begun before this counts as carved so far", () => {
  start();
  now().site.p = 8;
  assert.ok(!works.isBare(build().building));
});

test("artisans who come later carve what was left bare", () => {
  start();
  const { building } = build();
  guilds.makeGuildOf(crewFrom(THEBES), "artists");
  crewFrom(THEBES).place = null;
  let seasons = 0;
  while (building.bare && seasons < 9) {
    works.bareWallsAreCarved();
    seasons++;
  }
  assert.equal(seasons, 3);
  assert.equal(building.bare, undefined);
});

test("a pharaoh can have the bare walls of the one before carved", () => {
  start();
  const { building } = build();
  Object.assign(now(), { reign: 2, gold: 20 });
  const scene = askAboutForebear(building);
  assert.equal(scene.wall, undefined);
  assert.ok(scene.opts[0].ok());
  assert.ok(!scene.opts[2].ok(), "there's no gold on bare walls");
  scene.opts[0].f();
  assert.equal(building.bare, undefined);
  assert.equal(now().gold, 15);
});

test("the vizier says what a great building takes", () => {
  start();
  now().site = null;
  now().q = [];
  askWhatToBuild();
  const temple = now().q[0].opts.find(({ t }) => /temple/.test(t));
  assert.match(temple.sub, /builders to raise it and artisans to carve it/);
});

test("the builders do the canal men's work, unless they're building", () => {
  start();
  assert.ok(TRADES.builders.best.includes("canals"));
  now().flood = "low";
  const away = floodYield();
  sendCrew(crewFrom(MEMPHIS), "canals");
  assert.ok(floodYield() > away);
  sendCrew(crewFrom(MEMPHIS), null);
  assert.ok(floodYield() > away);
});

test("canal men in a saved game are builders now", async () => {
  const { visitGuild } = await import("../src/events/guild-quarter.js");
  start();
  const guild = guilds.addGuild(THEBES, "builders", {});
  guild.trade = "canalmen";
  guild.master.person = { n: "Hori" };
  Object.assign(now().guilds, { waiting: { trade: "canalmen", until: 9 }, gone: { canalmen: 1 } });
  guilds.canalMenAreBuilders(now());
  assert.equal(guild.trade, "builders");
  assert.equal(now().guilds.waiting.trade, "builders");
  assert.equal(now().guilds.gone.canalmen, undefined);
  assert.ok(GUILDS[guild.trade] && visitGuild(guild).text);
  guilds.canalMenAreBuilders({}); // a game from before there were any guilds
});
