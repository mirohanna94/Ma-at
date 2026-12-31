// The master of the miners, who says before a road is laid that a mine is nearly finished. He may be lying.
import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";

let dice = 5;
const roll = () => (dice = (dice * 16807) % 2147483647) / 2147483647;
let fixed = null; // what every throw gives, if it's set
Math.random = () => fixed ?? roll();

const { newGame } = await import("../src/rules/new-game.js");
const { beginTowns } = await import("../src/rules/towns.js");
const { cityCrews } = await import("../src/rules/city-crews.js");
const { matterStore } = await import("../src/matters/tools.js");
const { laterPassesMonth, chance } = await import("../src/rules/later.js");
const { makeGuildOf, guildsOf } = await import("../src/guilds/guilds.js");
const { minesPassSeason } = await import("../src/mines/mines-season.js");
const { directRoad } = await import("../src/map/mine-road-ids.js");
const mines = await import("../src/mines/mines.js");
const shut = await import("../src/mines/shut-mines.js");
const { howLongItLasts, minersMayWarn } = await import("../src/mines/miners-word.js");
const secret = await import("../src/mines/secret-digging.js");
const words = await import("../src/mines/miners-text.js");
const { askAboutRoads } = await import("../src/roads/scenes.js");
const { PLANS, TALK } = await import("../src/roads/text.js");
const roads = await import("../src/roads/roads.js");
const stateModule = await import("../src/rules/state.js");
const now = () => stateModule.state;

const MINE = "thebes";
const ROAD = directRoad(MINE);
const HONEST = [0, 0, 0, 0, 0];
const THIEF = [0, 0, 0, 2, 2];
const guild = () => guildsOf("miners")[0];
const seam = () => now().mines.seams[MINE];

function start({ left = 80, sliders = HONEST, trade = "miners" } = {}) {
  fixed = null;
  newGame();
  beginTowns();
  Object.assign(now(), { q: [], turn: 10, season: 1, log: [], gold: 60, grain: 200, stone: 80 });
  now().mines = { at: { gold: MINE }, seams: { [MINE]: { metal: "gold", left, was: 80, guess: left } } };
  mines.settleMines();
  if (trade) {
    makeGuildOf(cityCrews()[0], trade);
    shut.natureOfMaster(guild()).tr = [...sliders];
  }
}
// He lies for certain, and nobody notices anything by chance.
function startWithALie() {
  start({ sliders: THIEF });
  fixed = 0.5;
  const scene = minersMayWarn(ROAD, () => {});
  assert.ok(scene, "he stayed at home");
  assert.equal(seam().said.lie, 1);
  return scene;
}
const season = () => {
  now().turn++;
  minesPassSeason({ gold: 0, copper: 0 });
};
const option = (scene, t) => {
  const found = scene.opts.find((one) => one.t.startsWith(t));
  assert.ok(found, `no “${t}” in: ${scene.opts.map((one) => one.t).join(" / ")}`);
  return found;
};
const choose = (scene, t) => option(scene, t).f();
// The next scene that comes, however many months it takes.
function whoComes(months = 30) {
  for (let month = 0; month < months && !now().q.length; month++) {
    matterStore().month++;
    laterPassesMonth(false);
  }
  return now().q.shift();
}
function digsInSecret(seasons = 4) {
  choose(startWithALie(), words.WARNS.close);
  for (let i = 0; i < seasons; i++) {
    fixed = 0.5;
    season();
  }
  now().q = [];
}

beforeEach(() => {
  chance.begins = chance.goesOn = 1;
  start();
});

test("he comes when the mine is nearly finished, stays at home when it isn't, and nobody comes without a guild", () => {
  assert.equal(
    minersMayWarn(ROAD, () => {}),
    null,
  );
  start({ left: 6 });
  const scene = minersMayWarn(ROAD, () => {});
  assert.match(scene.text, /less than a year|about a year/);
  assert.equal(seam().said.lie, 0);
  assert.equal(
    minersMayWarn(ROAD, () => {}),
    null,
    "he says it once",
  );
  start({ left: 6, trade: null });
  assert.equal(
    minersMayWarn(ROAD, () => {}),
    null,
  );
  assert.match(howLongItLasts(ROAD).text, /A miners’ guild could read it/);
});

test("the master builder can be asked how long it lasts, and the miners say the same afterwards", () => {
  start({ left: 40 });
  assert.match(howLongItLasts(ROAD).text, /years/);
  assert.equal(howLongItLasts(ROAD).text, howLongItLasts(ROAD).text);
  start({ left: 6 });
  assert.equal(howLongItLasts(ROAD).text, words.HOW_LONG.coming);
  assert.ok(minersMayWarn(ROAD, () => {}));
  assert.equal(howLongItLasts(ROAD).text, words.HOW_LONG.said);
});

test("he comes between the order and the baskets, and the road is only begun if the pharaoh says so again", () => {
  for (const [answer, begun] of [
    [words.WARNS.dig, false],
    [words.WARNS.lay, true],
  ]) {
    start({ left: 6 });
    makeGuildOf(cityCrews()[1], "builders");
    now().roads = { list: [], now: null, offered: 1 };
    let scene = choose(askAboutRoads(), TALK.kinds.desert);
    if (!scene.opts.some(({ t }) => t.startsWith(PLANS.mine.begin))) {
      scene = scene.opts[0].f(); // there's more than one way to go
    }
    scene = choose(scene, PLANS.mine.begin);
    assert.match(scene.text, /I met your master builder on the steps/);
    assert.ok(!roads.allRoads().length);
    choose(scene, answer);
    assert.equal(roads.allRoads().length > 0, begun);
  }
});

test("only a greedy master who hides things lies, only about gold, and only once in a reign", () => {
  startWithALie();
  assert.equal(now().mines.lied, now().reign);
  seam().said = seam().word = undefined;
  assert.equal(
    minersMayWarn(ROAD, () => {}),
    null,
  );
  start({ sliders: THIEF });
  seam().metal = "copper";
  fixed = 0.5;
  assert.equal(
    minersMayWarn(ROAD, () => {}),
    null,
  );
});

test("a closed mine gives nothing until people are sent back", () => {
  start({ left: 6 });
  cityCrews()[0].place = "mine";
  now().at.mine = 2;
  choose(
    minersMayWarn(ROAD, () => {}),
    words.WARNS.close,
  );
  assert.ok(mines.isDry("gold"));
  assert.equal(cityCrews()[0].place, null);
  season();
  assert.ok(!shut.secretAt(MINE), "honest people don't dig there");
  assert.equal(seam().left, 6);
  assert.equal(secret.peopleGoBack(MINE), null);
  assert.ok(!mines.isDry("gold"));
});

test("a liar's people take the gold out in secret, and it shows on the map", () => {
  digsInSecret(1);
  assert.deepEqual(shut.signsOnTheMap(), []);
  season();
  season();
  const [signs] = shut.signsOnTheMap();
  assert.equal(signs.seasons, 2);
  assert.ok(Number.isFinite(signs.mouth.x + signs.mouth.z));
  assert.equal(seam().left, 77);
  assert.equal(shut.secretAt(MINE).taken, 3);
});

test("a road that is laid all the same, or a mine that is still dug, leaves him nothing to steal", () => {
  choose(startWithALie(), words.WARNS.dig);
  season();
  assert.ok(!shut.secretAt(MINE));
});

test("the foreman wonders when the mine outlives its time, and a timid master owns up", () => {
  choose(startWithALie(), words.WARNS.dig);
  now().turn = seam().said.until + 3;
  season();
  const foreman = now().q.shift();
  assert.equal(foreman.text, words.OUTLIVED.open);
  shut.natureOfMaster(guild()).tr[0] = 2;
  const master = choose(foreman, words.OUTLIVED.call);
  assert.equal(master.text, words.ASKED.confesses);
  const before = guild().master;
  fixed = null;
  choose(master, words.ASKED.away);
  assert.notEqual(guild().master, before);
  season();
  assert.ok(!now().q.some(({ text }) => text === words.OUTLIVED.open));
});

test("somebody from outside sees through him, or is fooled", () => {
  for (const [throws, found] of [
    [0.9, "differs"],
    [0.1, "fooled"],
  ]) {
    choose(startWithALie(), words.WARNS.look);
    fixed = throws;
    assert.equal(whoComes().text, words.LOOKED.open[found]);
  }
});

test("the Medjay catch them, or find warm ashes, and an honest man's mine is empty", () => {
  for (const [throws, found] of [
    [0.9, "caught"],
    [0.1, "warned"],
  ]) {
    digsInSecret();
    const sent = choose(secret.lookAtOldMine(), words.LOOK_THERE.medjay);
    assert.equal(sent.text, words.LOOK_THERE.sent);
    assert.equal(shut.mayBeLookedAt(), undefined, "one at a time");
    fixed = throws;
    assert.equal(whoComes().text, words.REPORT.medjay[found]);
  }
  start({ left: 6 });
  choose(
    minersMayWarn(ROAD, () => {}),
    words.WARNS.close,
  );
  season();
  now().q = [];
  choose(secret.lookAtOldMine(), words.LOOK_THERE.medjay);
  assert.equal(whoComes().text, words.REPORT.medjay.empty);
});

test("the spymaster and the woman who sells oil hear of it", () => {
  digsInSecret();
  const heard = [];
  fixed = null;
  for (let i = 0; i < 60; i++) {
    season();
    for (const { text } of now().q.splice(0)) {
      heard.push(text);
    }
    shut.secretAt(MINE).heard = 0;
    const scene = whoComes(4);
    scene && heard.push(scene.text);
    seam().left = 80;
  }
  assert.ok(heard.includes(words.OIL.open));
  assert.ok(heard.some((text) => text.startsWith("You’ll remember that the miners’ master")));
});

test("what becomes of him: the gold comes back, and the mine is open again", () => {
  for (const [t, gone] of [
    [words.CAUGHT.forgive, false],
    [words.CAUGHT.dismiss, true],
    [words.CAUGHT.kill, true],
  ]) {
    digsInSecret(6);
    const { gold } = now();
    const before = guild().master;
    choose(secret.heIsCaught(MINE), t);
    assert.ok(now().gold > gold, t);
    assert.ok(!mines.isDry("gold"), t);
    assert.equal(guild().master !== before, gone, t);
    season();
    assert.deepEqual(shut.secretlyDug(), []);
  }
});

test("half of it can come to the pharaoh, until one of his own miners sees it", () => {
  digsInSecret();
  choose(secret.heIsCaught(MINE), words.CAUGHT.half);
  const { gold } = now();
  season();
  season();
  assert.ok(now().gold > gold);
  assert.ok(mines.isDry("gold"), "everybody still believes that it's closed");
  now().q = [];
  const miner = whoComes();
  assert.equal(miner.text, words.HALF_SEEN.open);
  choose(miner, words.HALF_SEEN.truth);
  assert.ok(!mines.isDry("gold"));
});

test("people who are sent back meet the others coming out", () => {
  digsInSecret();
  const scene = secret.peopleGoBack(MINE);
  assert.equal(scene.text, words.REOPENED.open);
  assert.ok(choose(scene, words.REPORT.bring).opts.length >= 3);
});

test("a guild that falls apart while somebody waits at the door breaks nothing", () => {
  digsInSecret();
  choose(secret.lookAtOldMine(), words.LOOK_THERE.medjay);
  fixed = 0.9;
  const report = whoComes();
  now().guilds.list = [];
  assert.equal(choose(report, words.REPORT.bring).text, words.NO_GUILD_LEFT.open);
  assert.ok(!mines.isDry("gold"));
  season();
});

test("every line is whole, and says pharaoh", () => {
  const lines = [];
  const gather = (value) =>
    typeof value === "string" ? lines.push(value) : Object.values(value).forEach(gather);
  gather({ ...words });
  assert.ok(lines.length > 100);
  for (const line of lines) {
    assert.doesNotMatch(line, /undefined|—|camel|\bking\b|\bhack|'|"/i);
  }
});
