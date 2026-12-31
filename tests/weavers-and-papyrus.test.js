// What a weavers' and a papyrus makers' guild give: sails, faster boats, cedar for papyrus, and what the scrolls say about it.
import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";

let dice = 11;
Math.random = () => (dice = (dice * 16807) % 2147483647) / 2147483647;

globalThis.matchMedia ??= () => ({ matches: false });
const { newGame } = await import("../src/rules/new-game.js");
const { beginTowns } = await import("../src/rules/towns.js");
const { cityCrews } = await import("../src/rules/city-crews.js");
const { makeGuildOf } = await import("../src/guilds/guilds.js");
const benefits = await import("../src/guilds/benefits.js");
const { guildsPassSeason } = await import("../src/guilds/guilds-season.js");
const { GUILD_NOTES } = await import("../src/guilds/text.js");
const { stoneComing } = await import("../src/rules/stone-boats.js");
const { fleet } = await import("../src/rules/boats.js");
const { feluccas, mendingTakes, roomLeft } = await import("../src/rules/feluccas.js");
const { sendForCedar } = await import("../src/rules/trade.js");
const { papyrusPassesSeason } = await import("../src/rules/papyrus-season.js");
const { papyrus } = await import("../src/rules/papyrus.js");
const { cedarBoat, felucca } = await import("../src/art/sailing-boats.js");
const { animateSails, rigBoats, sailPace, sailWork } = await import("../src/art/sails.js");
const { models } = await import("../src/art/shapes.js");
const stateModule = await import("../src/rules/state.js");
const now = () => stateModule.state;

const [SAIS, EDFU] = [5, 7];
const crewFrom = (city) => cityCrews().find((crew) => crew.city === city);
const weave = () => makeGuildOf(crewFrom(SAIS), "weavers");
const makePapyrus = () => makeGuildOf(crewFrom(EDFU), "papyrusmakers");
const said = (text) => now().log.some((entry) => JSON.stringify(entry).includes(text.slice(0, 30)));

beforeEach(() => {
  dice = 11;
  newGame();
  beginTowns();
  cityCrews();
  Object.assign(now(), { q: [], log: [], season: 1, grain: 200, gold: 20 });
});

test("sails are fine for as long as there is a whole weavers' guild", () => {
  assert.ok(!benefits.sailsAreFine());
  const guild = weave();
  assert.ok(benefits.sailsAreFine());
  crewFrom(SAIS).place = "quarry";
  assert.ok(benefits.sailsAreFine(), "also while they're sent to other work");
  guild.school = 1;
  assert.ok(!benefits.sailsAreFine(), "a school isn't enough");
  delete guild.school;
  now().cities[SAIS].dead = 1;
  assert.ok(!benefits.sailsAreFine());
});

test("good sails bring more stone and goods, cedar in one season, and take less linen", () => {
  fleet();
  feluccas();
  const before = { stone: stoneComing(90).comes, room: roomLeft(), linen: mendingTakes().linen };
  assert.equal(benefits.seasonsToByblos(), 2);
  weave();
  assert.ok(stoneComing(90).comes > before.stone * 1.2);
  assert.ok(roomLeft() > before.room || !before.room);
  assert.ok(mendingTakes().linen < before.linen);
  sendForCedar("gold");
  assert.equal(now().caravan.t, 1);
});

test("the river hears once about new sails, and once when they're gone", () => {
  guildsPassSeason();
  assert.ok(!said(GUILD_NOTES.newSails) && !said(GUILD_NOTES.oldSails));
  weave();
  guildsPassSeason();
  assert.ok(said(GUILD_NOTES.newSails));
  now().log.length = 0;
  guildsPassSeason();
  assert.ok(!said(GUILD_NOTES.newSails));
  now().cities[SAIS].dead = 1;
  guildsPassSeason();
  assert.ok(said(GUILD_NOTES.oldSails));
});

test("the old sail comes down before the new one goes up, on one boat after another", () => {
  // As shapes.js does when the page opens.
  Object.assign(models, {
    felucca: felucca(),
    cedarBoat: cedarBoat(),
    cedarBoatTorn: cedarBoat({ torn: true }),
  });
  rigBoats();
  // How high the linen reaches, as far as it's drawn.
  const top = (group = "") => {
    const shape = models["felucca" + group];
    const [places, spots] = ["position", "sail"].map((name) => shape.getAttribute(name).array);
    let high = 0;
    for (let i = 0; i < Math.min(places.length, (shape.drawRange.count || 0) * 3); i += 3) {
      high = spots[i + 2] ? Math.max(high, places[i + 1]) : high;
    }
    return high;
  };
  const wait = (seconds) => {
    for (let i = 0; i < seconds * 10; i++) {
      animateSails(0.1);
      const heights = ["", 1, 2, 3].map((group) => top(group));
      heights.forEach((height, group) => {
        assert.ok(!last || Math.abs(height - last[group]) < 0.45, `the sail of group ${group} jumps`);
      });
      last = heights;
    }
  };
  let last = null;
  animateSails(0.1);
  const [low, slow] = [top(), sailPace()];
  weave();
  assert.equal(sailWork(0), null);
  wait(8.1);
  assert.ok(top() < low / 2, "the old one is below deck");
  assert.ok(top(3) === low, "while other boats still have theirs");
  assert.ok(sailPace() < slow && sailWork(0) > 0);
  wait(24);
  assert.ok(top() > low && top(3) === top() && sailPace() > slow);
  assert.equal(sailWork(3), null);
  now().guilds.list = [];
  wait(32);
  assert.ok(Math.abs(top() - low) < 1e-5);
});

test("a papyrus guild's rolls are kept for cedar, and only theirs go abroad", () => {
  papyrus().n = 30;
  papyrusPassesSeason();
  const usual = papyrus().n;
  assert.ok(said("The palace had more papyrus"));
  assert.ok(!JSON.stringify(now().log).includes("Byblos"));
  now().log.length = 0;
  makePapyrus();
  papyrus().n = 30;
  papyrusPassesSeason();
  assert.ok(papyrus().n >= usual + 6);
  assert.ok(JSON.stringify(now().log).includes("Byblos"));
});
