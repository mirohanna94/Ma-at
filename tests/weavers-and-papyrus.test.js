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
const { animateSails, rigBoats, sailOf, sailPace, sailWork, underSail } = await import("../src/art/sails.js");
const { boatAtTheWeavers, sailsOn } = await import("../src/movement/sail-stops.js");
const { startTraffic } = await import("../src/movement/river-traffic.js");
const { view } = await import("../src/movement/camera.js");
const { CITY_SPOTS } = await import("../src/map/geography.js");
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

// Boats that sail past the weavers' town, a tenth of a second at a time.
function river(starts, called = "boat") {
  Object.assign(models, {
    felucca: felucca(),
    cedarBoat: cedarBoat(),
    cedarBoatTorn: cedarBoat({ torn: true }),
  });
  rigBoats();
  const boats = starts.map((x, i) => ({ name: called + i, x, speed: 0.7 }));
  const pass = (each = () => {}) => {
    animateSails(0.1);
    startTraffic();
    for (const boat of boats) {
      const before = boat.x;
      const ship = sailsOn(boat.name, { x: boat.x, speed: boat.speed, long: 0.4, wide: 0.1, seconds: 0.1 });
      Object.assign(boat, { x: ship.x, d: ship.d, step: Math.abs(ship.x - before) });
    }
    each();
  };
  return { boats, pass };
}
// How high the linen reaches on a shape, as far as it's drawn.
function top(name) {
  const shape = models[name];
  const [places, spots] = ["position", "sail"].map((part) => shape.getAttribute(part).array);
  let high = 0;
  for (let i = 0; i < Math.min(places.length, (shape.drawRange.count || 0) * 3); i += 3) {
    high = spots[i + 2] ? Math.max(high, places[i + 1]) : high;
  }
  return high;
}

test("each boat gets its new sail tied up at the weavers' town, one after another", () => {
  const town = CITY_SPOTS[SAIS].x;
  view.x = town;
  const { boats, pass } = river([town - 9, town - 13]);
  pass();
  const slow = sailPace("boat0");
  weave();
  const changed = [];
  let [low, last] = [Infinity, null];
  for (let i = 0; i < 1500; i++) {
    pass(() => {
      const working = boats.filter(({ name }) => sailWork(name) !== null);
      assert.ok(working.length <= 1);
      for (const { name, d, step } of boats) {
        assert.ok(step < 0.25, "nobody jumps");
        if (underSail("felucca", name) === "feluccaFine" && !changed.includes(name)) {
          changed.push(name);
        }
        if (working[0]?.name === name && sailWork(name) < 0.9) {
          assert.ok(step < 0.001, "she's tied up");
          assert.ok(Math.abs(d) > 2, "at the bank");
          const now = top("feluccaAtWork");
          assert.ok(last === null || Math.abs(now - last) < 0.45, "the sail doesn't jump");
          [low, last] = [Math.min(low, now), now];
        }
      }
    });
  }
  assert.ok(low < top("felucca") / 2, "the old one goes below deck");
  assert.equal(changed[0], "boat0");
  assert.ok(sailPace("boat0") > slow && boats[0].x > town);
  assert.equal(boatAtTheWeavers(), null);
});

test("a boat that passes while nobody looks has its new sail", () => {
  const town = CITY_SPOTS[SAIS].x;
  Object.assign(view, { x: town + 80, d: 20 });
  const { pass } = river([town - 4], "unseen");
  pass();
  weave();
  pass();
  assert.equal(sailOf("unseen0"), "poor");
  for (let i = 0; i < 100; i++) {
    pass();
  }
  assert.equal(sailOf("unseen0"), "fine");
  assert.equal(boatAtTheWeavers(), null);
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
