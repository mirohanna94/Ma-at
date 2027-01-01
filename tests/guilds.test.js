// The guilds: how one begins, what it costs, how it falls apart, what each one gives, and everything that people say about it.
import { test } from "node:test";
import assert from "node:assert/strict";

let dice = 11;
Math.random = () => (dice = (dice * 16807) % 2147483647) / 2147483647;

const { newGame } = await import("../src/rules/new-game.js");
const { beginTowns } = await import("../src/rules/towns.js");
const { followOrdersFrom, sendCrew } = await import("../src/rules/orders.js");
const { cityCrews, isBigCity } = await import("../src/rules/city-crews.js");
const { passSeason } = await import("../src/rules/season.js");
const { shopShare, shopSkill } = await import("../src/rules/workshops.js");
const { chance, laterPassesMonth } = await import("../src/rules/later.js");
const { matterStore } = await import("../src/matters/tools.js");
const { findPerson } = await import("../src/rules/people-lookup.js");
const { inUnits } = await import("../src/text/amounts.js");
await import("../src/events/coming-back.js");
const { teachChildren } = await import("../src/rules/teachers.js");
const guilds = await import("../src/guilds/guilds.js");
const teaching = await import("../src/guilds/teaching.js");
const { closeGuild, openGuildAgain, yearOf } = await import("../src/guilds/keeping.js");
const { guildsPassSeason, yearlyNeeds } = await import("../src/guilds/guilds-season.js");
const { give, goldToStart, inStore, missingInTurn } = await import("../src/guilds/supplies.js");
const findings = await import("../src/guilds/findings.js");
const farms = await import("../src/guilds/farm-goods.js");
const spreading = await import("../src/guilds/spreading.js");
const harbours = await import("../src/guilds/harbours.js");
const border = await import("../src/guilds/border.js");
const { acaciaPassesSeason } = await import("../src/rules/acacia-season.js");
const { boatmenAtWork, cedarFor } = await import("../src/guilds/benefits.js");
const woods = await import("../src/rules/acacia.js");
const { FIRST_GUILDS, TRADE_IDS, TRADES } = await import("../src/guilds/trades.js");
const { CITIES } = await import("../src/text/cities.js");
const { papyrus } = await import("../src/rules/papyrus.js");
const stateModule = await import("../src/rules/state.js");
const now = () => stateModule.state;
chance.begins = chance.goesOn = 1;

const [, MEMPHIS, , HERMOPOLIS, THEBES, SAIS, ABYDOS, EDFU] = Array(9).keys();
const crewFrom = (city) => cityCrews().find((crew) => crew.city === city);
const rich = () =>
  Object.assign(now(), { gold: 90, grain: 300, stone: 90, linen: 60, acacia: 60, wine: 60, q: [], log: [] });
function start() {
  newGame();
  beginTowns();
  cityCrews();
  rich();
  papyrus().n = 60;
  now().metals = {
    id: 0,
    loads: [],
    store: { 7: { copper: 40 } },
    heap: 0,
    arms: { men: 9, q: 1 },
    found: 1,
  };
  Object.assign(now().guilds, { honey: 9, herbs: 9, myrrh: 9 });
}
// Seasons for the guilds alone, with everything they could want.
function seasons(count, { keep = rich } = {}) {
  for (let i = 0; i < count; i++) {
    now().turn++;
    now().season = (now().season + 1) % 3;
    keep?.();
    guildsPassSeason();
  }
}
const theGuild = (city, trade) => guilds.guildsIn(city).find((guild) => guild.trade === trade);

test("a new game has soldiers at Edfu, builders at Memphis and keepers of the dead at Abydos, and nobody else", () => {
  newGame();
  beginTowns();
  cityCrews();
  const found = Object.fromEntries(guilds.allGuilds().map(({ city, trade }) => [CITIES[city].id, trade]));
  assert.deepEqual(found, FIRST_GUILDS);
  assert.equal(shopSkill(crewFrom(SAIS), "looms"), "other");
});

test("children learn for two years, and then a small city has two trades until the old one gives way", () => {
  start();
  const before = now().gold;
  assert.ok(teaching.startGuild(ABYDOS, "scribes"));
  assert.ok(now().gold < before, "the master is paid");
  assert.equal(teaching.startGuild(ABYDOS, "smiths"), null, "one school at a time");
  seasons(5);
  assert.equal(theGuild(ABYDOS, "scribes").how, "learning");
  seasons(1);
  assert.equal(theGuild(ABYDOS, "scribes").how, "thriving");
  assert.equal(guilds.guildsIn(ABYDOS).length, 2);
  assert.equal(cityCrews().filter((crew) => crew.city === ABYDOS && crew.guild).length, 2);
  seasons(3);
  const old = theGuild(ABYDOS, "keepers");
  assert.equal(guilds.peopleIn(old), 200, "nobody leaves yet");
  seasons(4);
  assert.ok(guilds.peopleIn(old) < 200);
  seasons(12);
  assert.equal(theGuild(ABYDOS, "keepers"), undefined);
  assert.equal(guilds.guildsIn(ABYDOS).length, 1);
});

test("children learn faster if the pharaoh spends a week with them", () => {
  start();
  const school = teaching.startGuild(SAIS, "weavers");
  const { ready } = school;
  teachChildren(SAIS, "trade");
  assert.equal(school.ready, ready - 1);
});

test("people climb from a third of a guild's work to two thirds with a school, and then to all of it", () => {
  start();
  const crew = crewFrom(SAIS);
  Object.assign(crew, { place: "looms", men: 200 });
  assert.ok(shopShare(crew, "looms") < 1 / 3);
  crew.metal = { looms: 4 };
  assert.equal(shopShare(crew, "looms"), 1 / 3);
  const school = teaching.startGuild(SAIS, "weavers", false, true);
  assert.equal(shopShare(crew, "looms"), 1 / 3, "they go on working while the children learn");
  seasons(6);
  assert.equal(guilds.crewOfGuild(school), crew, "the children join their parents");
  assert.equal(shopShare(crew, "looms"), 2 / 3);
  assert.ok(!guilds.isWholeGuild(school));
  assert.ok(teaching.stepUp(school));
  assert.ok(!teaching.canStepUp(school), "once is enough");
  rich();
  seasons(3);
  assert.equal(shopShare(crew, "looms"), 1);
  assert.ok(guilds.isWholeGuild(school));
  school.how = "struggling";
  assert.equal(shopShare(crew, "looms"), 2 / 3);
});

test("a school and the step up to a guild cost less than a guild from nothing, for every trade", () => {
  start();
  for (const gone of [{}, Object.fromEntries(TRADE_IDS.map((trade) => [trade, 1]))]) {
    now().guilds.gone = gone;
    for (const trade of TRADE_IDS) {
      const whole = teaching.startNeeds(SAIS, trade);
      const school = teaching.startNeeds(SAIS, trade, true);
      const rest = teaching.stepUpNeeds({ trade });
      for (const thing in whole) {
        const both = (school[thing] || 0) + (rest[thing] || 0);
        assert.ok(both <= whole[thing] + 1e-9, `${trade} ${thing}`);
        assert.ok(school[thing] < whole[thing]);
      }
      assert.ok(school.gold + rest.gold < whole.gold, trade);
      // Also if everything has to be bought from strangers.
      Object.assign(now(), { gold: 90, grain: 0, stone: 0, wine: 0, acacia: 0, linen: 0 });
      now().metals = { ...now().metals, arms: { men: 0, q: 0 }, store: {} };
      papyrus().n = 0;
      const bought = (needs) => needs.gold + goldToStart(trade, needs);
      assert.ok(bought(school) + bought(rest) < bought(whole), `${trade} bought`);
    }
  }
});

test("only a whole guild leads a wall, a big boat or a company", async () => {
  start();
  const { guildsThatTrain } = await import("../src/army/training.js");
  const builders = guilds.makeGuildOf(crewFrom(MEMPHIS), "builders");
  const soldiers = guilds.makeGuildOf(crewFrom(EDFU), "soldiers");
  const { guildTasksNow } = await import("../src/guilds/guild-tasks.js");
  assert.ok(guildTasksNow().includes("works"));
  assert.ok(guildsThatTrain().includes(soldiers));
  const all = guilds.guildPower("builders");
  guilds.allGuilds().forEach((guild) => (guild.school = 1));
  assert.ok(!guildTasksNow().includes("works"));
  assert.deepEqual(guildsThatTrain(), []);
  assert.ok(Math.abs(guilds.guildPower("builders") - (all * 2) / 3) < 1e-9);
  assert.equal(guilds.yearlyOf(builders).stone, TRADES.builders.yearly.stone / 2);
});

test("a big city keeps two trades, and never takes a third", () => {
  start();
  assert.ok(isBigCity(THEBES));
  assert.ok(!isBigCity(EDFU));
  assert.ok(teaching.startGuild(THEBES, "physicians"));
  seasons(6);
  assert.ok(teaching.startGuild(THEBES, "artists"));
  seasons(24);
  assert.equal(guilds.guildsIn(THEBES).length, 2);
  assert.ok(guilds.guildsIn(THEBES).every(({ how, leaves }) => how === "thriving" && !leaves));
  rich();
  assert.equal(teaching.startGuild(THEBES, "scribes"), null);
});

test("anybody can cut and plant acacia, and woodcutters get far more out of every tree", () => {
  start();
  const crew = crewFrom(EDFU);
  delete crew.guild;
  crew.place = "wood";
  const work = (how) => {
    woods.cutTheWoods(how);
    const { cut, logs, planted } = woods.woodWork(crew);
    return [cut, logs, planted];
  };
  assert.deepEqual(
    [work("all"), work("few"), work("plant")],
    [
      [2, 0.8, 0],
      [1, 0.4, 2],
      [0, 0, 4],
    ],
  );
  guilds.makeGuildOf(crew, "woodcutters");
  assert.deepEqual(
    [work("all"), work("few"), work("plant")],
    [
      [2, 4, 0],
      [1, 2, 2],
      [0, 0, 6],
    ],
  );
  const { trade } = guilds.makeGuildOf(crew, "boatmen");
  assert.equal(trade, "boatmen");
  assert.notEqual(shopSkill(crew, "wood"), "best");
});

test("ordinary people bring in half as much wood while they grow a new wood, and woodcutters lose nothing", () => {
  start();
  const crew = crewFrom(EDFU);
  delete crew.guild;
  Object.assign(crew, { place: "wood", men: 200 });
  woods.cutTheWoods("all");
  const { trees } = woods.woods();
  const inValleys = () =>
    Object.keys(woods.woods().valleys).filter((id) => woods.woods().valleys[id].planted);
  assert.equal(woods.woodWork(crew).newWood, null);
  woods.growNewWoods(true);
  assert.equal(woods.woodWork(crew).cut, 1);
  acaciaPassesSeason();
  const [first] = inValleys();
  assert.equal(woods.treesInNewWood(first), 2);
  guilds.makeGuildOf(crew, "woodcutters");
  woods.growNewWoods(false);
  assert.equal(woods.woodWork(crew).logs, 4);
  for (let season = 0; season < 10; season++) {
    crew.men = 200;
    acaciaPassesSeason();
  }
  assert.equal(woods.treesInNewWood(first), 12);
  // Only so many valleys can feed trees, and then there's no more room.
  woods.cutTheWoods("few");
  for (let season = 0; season < 260; season++) {
    acaciaPassesSeason();
  }
  assert.ok(Object.keys(woods.woods().valleys).length <= 14);
  assert.equal(woods.woodWork(crew).newWood, null);
  // Once the old wood is bare, they cut in a new one.
  woods.cutTheWoods("all");
  trees[EDFU].fill(0);
  const { wood, logs } = woods.woodWork(crew);
  assert.ok(String(wood).startsWith("valley"));
  assert.equal(logs, 2, "half of the time goes on the way home, because there's no road");
  now().metals.loads = [];
  acaciaPassesSeason();
  assert.ok(now().metals.loads.some(({ metal, from }) => metal === "acacia" && Number.isFinite(from)));
});

test("cedar goes further with boatmen at home", () => {
  start();
  assert.ok(!boatmenAtWork());
  assert.equal(cedarFor(4), 4);
  guilds.makeGuildOf(crewFrom(SAIS), "boatmen");
  crewFrom(SAIS).place = null;
  assert.ok(boatmenAtWork());
  assert.equal(cedarFor(4), 6);
  crewFrom(SAIS).place = "quarry";
  assert.ok(!boatmenAtWork(), "they do nothing for boats from the quarry");
});

test("boatmen who were cutting acacia in an older game are woodcutters, and the others stay boatmen", () => {
  start();
  const [edfu, sais] = [crewFrom(EDFU), crewFrom(SAIS)];
  guilds.makeGuildOf(edfu, "boatmen");
  guilds.makeGuildOf(sais, "boatmen");
  edfu.place = "wood";
  now().guilds.begun = 1;
  cityCrews();
  assert.ok(theGuild(EDFU, "woodcutters"));
  assert.ok(theGuild(SAIS, "boatmen"));
  sais.place = "wood";
  cityCrews();
  assert.ok(theGuild(SAIS, "boatmen"), "it only happens once");
});

test("nothing is paid and nothing begins if something is missing", () => {
  start();
  now().linen = 0;
  now().wine = 0;
  const { gold } = now();
  assert.equal(teaching.startGuild(THEBES, "merchants"), null);
  assert.equal(now().gold, gold);
});

test("what is missing to begin can be bought, if there's enough gold", () => {
  start();
  Object.assign(now(), { linen: 0, wine: 0, gold: 1 });
  assert.equal(teaching.startGuild(THEBES, "merchants", true), null);
  assert.equal(now().gold, 1);
  now().gold = 10;
  assert.ok(teaching.startGuild(THEBES, "merchants", true));
  assert.ok(now().gold < 10 && now().gold >= 0);
});

test("a guild takes no more goods to begin than it needs in a year", () => {
  for (const [trade, { start: first, yearly }] of Object.entries(TRADES)) {
    for (const [thing, amount] of Object.entries(first)) {
      assert.ok(amount <= yearly[thing], `${trade} ${thing}`);
    }
  }
});

test("a school that people ask for can be opened then and there", async () => {
  const { theyAskForASchool } = await import("../src/guilds/scenes.js");
  start();
  const [begin] = theyAskForASchool(crewFrom(SAIS), "looms").opts;
  assert.ok(begin.ok());
  begin.f();
  assert.equal(theGuild(SAIS, "weavers").how, "learning");
  start();
  Object.assign(now(), { gold: 0, acacia: 0 });
  assert.equal(theyAskForASchool(crewFrom(SAIS), "looms").opts[0].ok(), false);
});

test("a pharaoh with nothing left can still answer the vizier about the families of drowned boatmen", async () => {
  const { comeBackSurely } = await import("../src/rules/later.js");
  start();
  comeBackSurely("boat-families-unfed", 0, { home: SAIS, boat: "Heron", dead: 4 });
  Object.assign(now(), { gold: 0, grain: 0 });
  laterPassesMonth(false);
  const scene = now().q.find(({ text }) => /men for the boats/.test(text));
  assert.ok(scene.opts.some((answer) => !answer.ok || answer.ok()));
});

test("one bad year is survived, a second one makes people leave, and only new children bring them back", () => {
  start();
  const guild = theGuild(EDFU, "soldiers");
  assert.equal(yearOf(guild, 0.5), "short");
  assert.equal(guild.how, "struggling");
  assert.equal(yearOf(guild, 1), "recovered");
  yearOf(guild, 0.5);
  assert.equal(yearOf(guild, 0.5), "fading");
  seasons(1, { keep: null });
  const left = guilds.peopleIn(guild);
  assert.ok(left < 200 && left > 100, "slowly");
  assert.equal(yearOf(guild, 1), "stopped");
  assert.equal(guild.most, left);
  assert.ok(teaching.canTeachMore(guild));
  rich();
  teaching.teachMore(guild);
  seasons(6);
  assert.equal(guilds.peopleIn(guild), 200);
});

test("a guild that's let down for ever takes years to disappear, and its people farm again", () => {
  start();
  const guild = theGuild(EDFU, "soldiers");
  const crew = guilds.crewOfGuild(guild);
  closeGuild(guild);
  seasons(3);
  assert.ok(theGuild(EDFU, "soldiers"), "not in one year");
  seasons(12);
  assert.equal(theGuild(EDFU, "soldiers"), undefined);
  assert.equal(crew.guild, undefined);
  assert.ok(crew.men >= 100);
  assert.ok(now().guilds.gone.soldiers);
});

test("a guild that's opened again is supplied at the next new year", () => {
  start();
  const guild = theGuild(MEMPHIS, "builders");
  closeGuild(guild);
  openGuildAgain(guild);
  seasons(3);
  assert.equal(guild.how, "thriving");
});

test("guilds are given what there is, in turn, and gold can stand in for weapons", () => {
  start();
  now().stone = 4;
  const twice = [1, 2].map(() => ({ trade: "builders", needs: { stone: 3 } }));
  assert.deepEqual(missingInTurn(twice), [[], [["stone", 2, false]]]);
  now().metals.arms.men = 0;
  now().gold = 1;
  now().grain = 90;
  const { share } = give("soldiers", yearlyNeeds(theGuild(EDFU, "soldiers")));
  assert.equal(share, 1);
  assert.equal(now().gold, 0);
});

test("the scribes find out what they were asked, and it's written on a scroll that can be lost", () => {
  start();
  now().know = {};
  guilds.makeGuildOf(crewFrom(HERMOPOLIS), "scribes");
  assert.ok(findings.keptSecret().includes("furnace") && !findings.leftToStudy().includes("furnace"));
  const smiths = guilds.makeGuildOf(crewFrom(SAIS), "smiths");
  assert.ok(findings.leftToStudy().includes("furnace"), "there are smiths to ask");
  smiths.school = 1;
  assert.ok(!findings.leftToStudy().includes("furnace"), "a school doesn't know enough");
  delete smiths.school;
  findings.studyThis("furnace");
  seasons(3);
  assert.ok(findings.knows("furnace"));
  assert.equal(yearlyNeeds({ trade: "smiths" }).copper, TRADES.smiths.yearly.copper / 2);
  const papyrus = inStore("papyrus");
  findings.copyScroll("furnace");
  assert.ok(inStore("papyrus") < papyrus);
  const scroll = findings.scrolls().furnace;
  const { copy } = scroll;
  findings.scrollIsGone("furnace", scroll, "fire", false);
  assert.ok(findings.knows("furnace"), "there's a second one");
  assert.equal(scroll.city, copy);
  findings.scrollIsGone("furnace", scroll, "thief", false);
  assert.ok(!findings.knows("furnace"));
});

test("each part of Egypt sends something of its own, and more of it if it's sown first", () => {
  start();
  const { honey } = now().guilds;
  const { linen } = now();
  farms.farmsSendExtras({ delta: 20, middle: 10, thebes: 20 });
  assert.ok(now().guilds.honey > honey && now().linen > linen);
  now().season = 1;
  const sown = (land) => {
    farms.sowFirst(land);
    followOrdersFrom("vizier");
    return now().at[land];
  };
  const more = sown("thebes");
  sown("delta");
  const usual = now().at.thebes;
  assert.ok(more > usual, `${more} and ${usual}`);
});

test("a closed harbour holds the boats up, but donkeys walk past", () => {
  start();
  spreading.closeHarbour(SAIS);
  assert.ok(harbours.isHeldUp({ to: SAIS, months: 1, of: 2, by: "felucca" }));
  assert.ok(!harbours.isHeldUp({ to: SAIS, months: 1, of: 2, by: "donkey" }));
  harbours.openHarbour(SAIS);
  assert.ok(!harbours.isHeldUp({ to: SAIS, months: 1, of: 2, by: "felucca" }));
});

test("a border that was guarded and then left is attacked sooner or later, in some games", () => {
  let attacked = 0;
  for (let game = 0; game < 12; game++) {
    start();
    const crew = crewFrom(EDFU);
    crew.place = "border";
    seasons(6);
    crew.place = null;
    for (let i = 0; i < 6; i++) {
      const wounds = now().log.length;
      seasons(1, { keep: null });
      attacked += now().q.some(({ text }) => /border/i.test(text)) && now().log.length > wounds ? 1 : 0;
      now().q = [];
    }
  }
  assert.ok(attacked > 0);
});

test("a game saved before there were guilds gets the first three, and whoever knows a trade by now", () => {
  start();
  Object.assign(crewFrom(SAIS), { place: "looms", metal: { looms: 12 } });
  now().cityCrews.forEach((crew) => delete crew.guild);
  delete now().guilds;
  passSeason();
  assert.ok(theGuild(EDFU, "soldiers") && theGuild(MEMPHIS, "builders") && theGuild(ABYDOS, "keepers"));
  assert.equal(theGuild(SAIS, "weavers")?.how, "thriving");
  CITIES.forEach((_, city) => assert.ok(guilds.guildsIn(city).length <= 2));
});

// ---- Everything that anybody can say ----

const heard = new Set();
const hear = (text) => {
  assert.doesNotMatch(text, /undefined|NaN|\{|\}|—/, text);
  heard.add(text);
};
function talk(scene) {
  let most = 40;
  while (scene?.text && most--) {
    if (/^(guest|caller)/.test(scene.who || "")) {
      assert.ok(findPerson(scene.who), `nobody is speaking: ${scene.who} ${scene.text}`);
    }
    hear(scene.text);
    (scene.asks || []).forEach((ask) => {
      hear(ask.t);
      hear(typeof ask.text === "function" ? ask.text() : ask.text || ask.f?.()?.text || "");
    });
    const open = (scene.opts || []).filter(({ ok }) => !ok || ok());
    (scene.opts || []).forEach(({ t, sub }) => [t, sub || ""].forEach(hear));
    assert.ok(!scene.opts || open.length, scene.text);
    assert.ok(open.length <= 8, scene.text);
    scene = open.length ? open[Math.floor(Math.random() * open.length)].f() : null;
  }
}
function talkToAll() {
  for (let i = 0; now().q.length && i < 60; i++) {
    const scene = now().q.shift();
    if (scene.kind === "place" || scene.kind === "end" || scene.kind === "battle") {
      continue;
    }
    JSON.stringify(now().later); // it has to survive being saved
    talk(scene);
  }
  now().log.forEach(({ t }) => hear(inUnits(t)));
}

// Every line of a book of words, as the part of it before the first name that's filled in.
const lines = (words) =>
  typeof words === "string" ? [words] : words ? Object.values(words).flatMap(lines) : [];
const known = (line) => line.split(/\{\w+\}/).sort((one, other) => other.length - one.length)[0];

test("everybody can be heard to the end, and nothing that was written is never said", async () => {
  const { GUILDS, SCENES, GUILD_NOTES } = await import("../src/guilds/text.js");
  const { FINDINGS, FOUND } = await import("../src/guilds/findings-text.js");
  const borderText = await import("../src/guilds/border-text.js");
  const spreadingText = await import("../src/guilds/spreading-text.js");
  const keepersText = await import("../src/guilds/keepers-text.js");
  for (let game = 0; game < 500; game++) {
    start();
    now().guilds.list = [];
    cityCrews().forEach((crew) => delete crew.guild);
    const trades = TRADE_IDS.slice().sort(() => Math.random() - 0.5);
    [EDFU, SAIS, ABYDOS, THEBES, HERMOPOLIS, MEMPHIS].forEach((city, i) =>
      guilds.makeGuildOf(crewFrom(city), trades[i]),
    );
    if (game % 3 === 0) {
      now().know = {};
    }
    const poor = game % 2;
    for (let season = 0; season < 16; season++) {
      const soldiers = crewFrom(EDFU);
      if (game % 4 === 0 && guilds.guildOf(soldiers)?.trade !== "soldiers" && season === 0) {
        guilds.makeGuildOf(soldiers, "soldiers");
      }
      if (soldiers.place !== "marching") {
        soldiers.place = season < 7 || (season > 9 && game % 3 === 1) ? "border" : null;
      }
      if (season === 9 && border.whoCouldRaid()) {
        talk(border.planRaid(border.whoCouldRaid()));
      }
      if (season % 5 === 1) {
        const city = Math.floor(Math.random() * 9);
        teaching.startGuild(city, trades[6 + (season % 9)], false, game % 2 === 0);
      }
      if (season === 4 && !poor) {
        Object.assign(guilds.allGuilds()[0] ?? {}, { school: 1, grown: 0 });
      }
      if (season === 3 && !poor) {
        const places = ["quarry", "old", "canals", "vines", "barracks", "mine", "copper", "refine", "smithy"];
        const place = [...places, "crafts", "scrolls", "wood", "looms", "statues", "site"][
          Math.floor(game / 2) % 15
        ];
        guilds
          .allGuilds()
          .forEach(
            (guild) => (guild.trade = TRADES[guild.trade].best.includes(place) ? "scribes" : guild.trade),
          );
        for (const city of [0, 2, 8]) {
          Object.assign(crewFrom(city), { place, metal: { [place]: 12 } });
        }
      }
      if (season % 4 === 2) {
        spreading.physiciansSeeIt(["fields", "build", "army", "all"][game % 4]);
      }
      farms.sendHoneyTo(farms.HONEY_FOR[game % 3]);
      for (const guild of guilds.allGuilds()) {
        if (season === 13 && teaching.canTeachMore(guild)) {
          teaching.teachMore(guild);
        }
        guild.god ??= game % 5 ? undefined : 1;
      }
      talkToAll();
      for (let month = 0; month < 4; month++) {
        matterStore().month++;
        laterPassesMonth(false);
        talkToAll();
      }
      Object.assign(now(), { gold: 90, grain: 300, stone: 90, wine: 60, acacia: 60, over: null });
      now().linen = 60;
      if (poor && season > 2 && season < 12) {
        Object.assign(now(), { gold: 1, stone: 0, wine: 0, acacia: 0, linen: 0, grain: 5 });
        now().metals.arms.men = 0;
        now().metals.store = {};
      }
      now().log = [];
      passSeason();
      talkToAll();
    }
  }
  // Whoever is let down speaks, but only the worst off of them at each new year.
  const { wentShort } = await import("../src/guilds/scenes.js");
  const { goToWar } = await import("../src/lands/war-council.js");
  for (const trade of TRADE_IDS) {
    start();
    const guild = guilds.makeGuildOf(crewFrom(SAIS), trade);
    for (const how of ["struggling", "fading", "struggling", "fading"]) {
      guild.how = how;
      talk(wentShort(guild, [["grain", 1]]));
    }
  }
  // The keeper who robbed a tomb comes back only a few times in all those games, so every answer is given here.
  const { comeBackSurely, newGuest } = await import("../src/rules/later.js");
  for (const spared of [1, undefined]) {
    for (const answer of [0, 1]) {
      start();
      const { id } = guilds.makeGuildOf(crewFrom(ABYDOS), "keepers");
      now().q = [];
      comeBackSurely("keeper-who-robbed", 0, { id, guest: newGuest("Robbed a tomb"), spared });
      laterPassesMonth(false);
      const [scene] = now().q.splice(0);
      hear(scene.text);
      scene.opts?.[answer] && talk(scene.opts[answer].f());
    }
  }
  // The keepers who were sent home come back as seldom.
  for (const answer of [0, 1]) {
    start();
    const { id } = guilds.makeGuildOf(crewFrom(ABYDOS), "keepers");
    now().q = [];
    comeBackSurely("keepers-sent-away", 0, { id });
    laterPassesMonth(false);
    const [scene] = now().q.splice(0);
    hear(scene.text);
    talk(scene.opts[answer].f());
  }
  // Somebody who has heard of an attack across the border, when it's true and when it isn't.
  for (const attackAt of [undefined, 99]) {
    for (let tries = 0; tries < 20; tries++) {
      start();
      now().guilds.guard = { seasons: 3, stopped: 1, toldAt: now().turn, ...(attackAt && { attackAt }) };
      border.borderPassesSeason();
      talkToAll();
    }
  }
  start();
  const keep = () => {
    talkToAll();
    rich();
  };
  talk(goToWar());
  guilds.makeGuildOf(crewFrom(HERMOPOLIS), "scribes");
  now().know = {};
  // The scribes stop when there's nobody left to ask.
  now().guilds.list = now().guilds.list.filter(({ trade }) => trade !== "winemakers");
  findings.studyThis("press");
  seasons(1, { keep });
  assert.ok(!findings.knows("press") && findings.studyNow() !== "press");
  // Every subject to its end, so that hearing about each one doesn't hang on the dice.
  for (const subject of [...findings.SUBJECTS.filter((id) => id !== "stores"), "stores"]) {
    const { guild } = FINDINGS[subject];
    if (guild && !guilds.guildsOf(guild).some(guilds.isWholeGuild)) {
      guilds.makeGuildOf(crewFrom(SAIS), guild);
    }
    findings.studyThis(subject);
    seasons(3, { keep });
    assert.ok(findings.knows(subject), subject);
  }
  findings.grainStoresKeep(90);
  findings.scrollIsGone("stores", findings.scrolls().stores, "old", false);
  const soldiers = theGuild(EDFU, "soldiers");
  Object.assign(soldiers, { most: 120 });
  guilds.crewOfGuild(soldiers).men = 120;
  teaching.teachMore(soldiers);
  seasons(6, { keep });
  Object.assign(soldiers, { promised: now().reign, how: "struggling" });
  seasons(3, { keep });
  talkToAll();
  now().metals.found = 1;
  const { theyAskForASchool } = await import("../src/guilds/scenes.js");
  for (const place in SCENES.seed.doing) {
    talk(theyAskForASchool(crewFrom(0), place));
  }
  // Each way that a scroll can be lost, so that hearing of it doesn't hang on the dice either.
  ["fire", "flood", "thief"].forEach((why, i) => {
    const subject = Object.keys(findings.scrolls())[i];
    findings.scrollIsGone(subject, findings.scrolls()[subject], why, false);
  });
  talkToAll();
  const all = [...heard].join("\n");
  // These are read on a stone, or stand under a face.
  const elsewhere = /^(role|n|about|guild)$/;
  const spoken = (words) =>
    typeof words !== "object" || !words
      ? words
      : Object.fromEntries(
          Object.entries(words)
            .filter(([key]) => !elsewhere.test(key))
            .map(([key, value]) => [key, spoken(value)]),
        );
  const written = [
    GUILDS_LINES(GUILDS),
    SCENES,
    GUILD_NOTES,
    FINDINGS,
    FOUND,
    borderText,
    spreadingText,
    keepersText,
  ];
  const silent = [
    ...new Set(
      written
        .map(spoken)
        .flatMap(lines)
        .filter((line) => !all.includes(inUnits(known(line)))),
    ),
  ];
  assert.deepEqual(silent, []);
  written.flatMap(lines).forEach((line) => assert.doesNotMatch(line, /\bking\b|—|camel/i));
});
const GUILDS_LINES = (all) =>
  Object.values(all).map(({ teach, grown, short, fading }) => [teach, grown, short, fading]);
