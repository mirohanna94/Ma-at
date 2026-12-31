// Guilds that need each other, or want the same thing: stone and the flood, timber in the mines, and acacia for furnaces or boats.
import assert from "node:assert/strict";
import { test } from "node:test";
let dice = 5;
let fixed = null;
Math.random = () => fixed ?? (dice = (dice * 16807) % 2147483647) / 2147483647;

const { newGame } = await import("../src/rules/new-game.js");
const { beginTowns } = await import("../src/rules/towns.js");
const { cityCrews } = await import("../src/rules/city-crews.js");
const { makeGuildOf, guildsOf } = await import("../src/guilds/guilds.js");
const { fleet } = await import("../src/rules/boats.js");
const { laterPassesMonth, chance } = await import("../src/rules/later.js");
const { matterStore } = await import("../src/matters/tools.js");
const acacia = await import("../src/rules/acacia.js");
const mines = await import("../src/mines/mines.js");
const { minesPassSeason } = await import("../src/mines/mines-season.js");
const props = await import("../src/mines/props.js");
const { askForProps, seamIsThin } = await import("../src/mines/scenes.js");
const { PROPS, CREAKS, FELL, HELD } = await import("../src/mines/props-text.js");
const { isAtTheBank } = await import("../src/rules/stone-boats.js");
const { stoneWaitsForTheFlood } = await import("../src/events/before-the-flood.js");
const { RISING } = await import("../src/text/before-the-flood.js");
const { acaciaIsWantedTwice } = await import("../src/events/acacia-wanted.js");
const { AT_PEACE, AT_WAR, WANTED } = await import("../src/text/acacia-wanted.js");
const game = await import("../src/rules/state.js");
const now = () => game.state;

function start(...trades) {
  fixed = null;
  newGame();
  beginTowns();
  Object.assign(now(), { q: [], log: [], turn: 10, season: 2, gold: 60, grain: 200, stone: 0, acacia: 10 });
  cityCrews().forEach((crew) => delete crew.guild);
  now().guilds.list = [];
  trades.forEach((trade, i) => makeGuildOf(cityCrews()[i], trade));
  trades.forEach((trade) => Object.assign(guildsOf(trade)[0], { how: "thriving" }));
}
const choose = (scene, t) => {
  const found = scene.opts.find((one) => one.t === t);
  assert.ok(found, `no “${t}” in: ${scene.opts.map((one) => one.t).join(" / ")}`);
  assert.ok(!found.ok || found.ok(), `“${t}” can’t be chosen`);
  return found.f();
};

// ---- Stone and the flood ----

test("the boatmen come before the flood when stone is waiting, and not without a guild", () => {
  start();
  now().atQuarry = 20;
  stoneWaitsForTheFlood();
  assert.equal(now().q.length, 0);
  start("boatmen", "builders");
  fleet();
  now().atQuarry = 20;
  stoneWaitsForTheFlood();
  const [scene] = now().q;
  assert.match(scene.text, /2000 blocks/);
  assert.equal(choose(scene, RISING.drag).text, RISING.dragAnswer.guild);
  assert.equal(now().grain, 197);
  assert.ok(isAtTheBank());
  now().q = [];
  now().turn += 3;
  stoneWaitsForTheFlood();
  assert.equal(now().q.length, 0, "he doesn’t come every year");
});

test("it can be ordered for every year, until there’s another pharaoh", () => {
  start("boatmen");
  fleet();
  now().atQuarry = 20;
  stoneWaitsForTheFlood();
  choose(now().q.shift(), RISING.yearly);
  now().turn += 3;
  assert.ok(!isAtTheBank());
  stoneWaitsForTheFlood();
  assert.ok(isAtTheBank());
  assert.equal(now().grain, 194);
  now().reign++;
  now().turn += 3;
  stoneWaitsForTheFlood();
  assert.ok(!isAtTheBank());
});

test("nobody comes when the boats can fetch it all", () => {
  start("boatmen");
  fleet();
  now().atQuarry = 1;
  stoneWaitsForTheFlood();
  assert.equal(now().q.length, 0);
});

// ---- Props ----

function dyingMine(...trades) {
  start(...trades);
  now().mines = {
    at: { gold: "thebes" },
    seams: { thebes: { metal: "gold", left: 10, was: 60, guess: 60 } },
  };
  mines.settleMines();
  now().at.mine = 2;
  return now().mines.seams.thebes;
}

test("props need a woodcutters’ guild, and do twice as much with a miners’ guild", () => {
  dyingMine("miners");
  assert.ok(!props.canBePropped("gold"));
  assert.ok(!seamIsThin("gold").opts.some(({ t }) => t === PROPS.yes));
  let seam = dyingMine("woodcutters");
  choose(seamIsThin("gold"), PROPS.yes);
  assert.equal(seam.left, 19);
  assert.equal(now().acacia, 7);
  seam = dyingMine("woodcutters", "miners");
  choose(askForProps("gold"), PROPS.yes);
  assert.equal(seam.left, 28);
  assert.ok(!props.canBePropped("gold"), "only once");
  assert.equal(mines.richness("gold"), 0.75, "the rock is no richer than it was");
  assert.equal(mines.digFrom("gold", 11), "", "and nobody says twice that it’s getting thin");
});

test("a mine that is still rich, or closed, or has no timber, isn’t propped", () => {
  const seam = dyingMine("woodcutters");
  seam.left = 50;
  assert.ok(!props.canBePropped("gold"));
  seam.left = 10;
  seam.shut = 9;
  assert.ok(!props.canBePropped("gold"));
  delete seam.shut;
  now().acacia = 2;
  assert.equal(askForProps("gold").opts[0].ok(), false);
});

test("what the master of the miners said moves along with the props, unless he lied", () => {
  for (const [lie, moves] of [
    [0, true],
    [1, false],
  ]) {
    const seam = dyingMine("woodcutters", "miners");
    seam.word = { turn: 9 };
    seam.said = { turn: 9, until: 12, lie, guild: guildsOf("miners")[0].id };
    props.propUp("gold");
    assert.equal(seam.word, undefined);
    assert.equal(seam.said.until > 12, moves);
  }
});

function creaks() {
  chance.begins = chance.goesOn = 1;
  const seam = dyingMine("woodcutters");
  choose(askForProps("gold"), PROPS.yes);
  return { seam, scene: whoComes() };
}
function whoComes() {
  now().q = [];
  for (let month = 0; month < 14 && !now().q.length; month++) {
    matterStore().month++;
    laterPassesMonth(false);
  }
  return now().q.shift();
}

test("a prop creaks months later, and digging on under it can kill", () => {
  let { seam, scene } = creaks();
  assert.equal(scene.text, CREAKS.open);
  const before = seam.left;
  fixed = 0.1;
  choose(scene, CREAKS.on);
  const fell = whoComes();
  assert.match(fell.text, /The roof came down/);
  assert.ok(seam.left < before);
  choose(fell, FELL.families);
  ({ seam, scene } = creaks());
  fixed = 0.9;
  choose(scene, CREAKS.on);
  assert.equal(whoComes().text, HELD.open);
  ({ scene } = creaks());
  choose(scene, CREAKS.more);
  assert.equal(now().acacia, 6);
});

test("a season passes with props in the mine", () => {
  dyingMine("woodcutters", "miners");
  props.propUp("gold");
  now().turn++;
  minesPassSeason({ gold: 2, copper: 0 });
  assert.equal(now().mines.seams.thebes.left, 26);
});

// ---- Furnaces and boats ----

function twoWantIt(logs) {
  start("smiths", "boatmen");
  fleet();
  acacia.woods();
  acacia.feedTheFurnaces(true);
  now().acacia = logs;
  cityCrews()[0].place = "smithy";
}

test("the masters come when there isn’t enough acacia for both, and what is kept isn’t burned", () => {
  twoWantIt(20);
  acaciaIsWantedTwice();
  assert.equal(now().q.length, 0, "there’s plenty");
  twoWantIt(3);
  const fed = acacia.furnacesFed();
  assert.ok(fed > 0);
  acaciaIsWantedTwice();
  const [scene] = now().q;
  assert.match(scene.text, /30 logs/);
  const smith = choose(scene, WANTED.smith);
  assert.notEqual(smith.who, scene.who);
  choose(smith, WANTED.boats);
  assert.ok(acacia.furnacesFed() < fed);
  now().acacia = 1;
  assert.equal(acacia.furnacesFed(), 0);
});

test("in a war the smiths ask for the boats’ wood, and the boatmen want it back once it’s quiet", () => {
  twoWantIt(3);
  acacia.keepForBoats(true);
  now().invasion = { foe: "libya", city: 1 };
  acaciaIsWantedTwice();
  acaciaIsWantedTwice();
  assert.equal(now().q.length, 1, "they ask once");
  choose(now().q.shift(), AT_WAR.burn);
  assert.ok(!acacia.boatsComeFirst());
  now().invasion.over = 1;
  now().turn += 1;
  acaciaIsWantedTwice();
  assert.equal(now().q.length, 0);
  now().turn += 3;
  acaciaIsWantedTwice();
  choose(now().q.shift(), AT_PEACE.yes);
  assert.ok(acacia.boatsComeFirst());
});
