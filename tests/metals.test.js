// Gold and copper: finding it, sending it down the river, the crews who work it, and who takes some on the way.
import { test } from "node:test";
import assert from "node:assert/strict";

let dice = 11;
Math.random = () => (dice = (dice * 16807) % 2147483647) / 2147483647;

const { newGame } = await import("../src/rules/new-game.js");
const { beginTowns } = await import("../src/rules/towns.js");
const orders = await import("../src/rules/orders.js");
const { sendCrew } = orders;
const { cityCrews, cityCrewsPassSeason, crewsAtHome, crewsInShops, crewsLosePeople } =
  await import("../src/rules/city-crews.js");
const metals = await import("../src/rules/metals.js");
const { shopSkill } = await import("../src/rules/workshops.js");
const { armyStrength } = await import("../src/rules/battle.js");
const { grainEaten, handsAt } = await import("../src/rules/work.js");
const { passSeason } = await import("../src/rules/season.js");
const { landMemory } = await import("../src/rules/land.js");
const { findPerson } = await import("../src/rules/people-lookup.js");
const { inUnits } = await import("../src/text/amounts.js");
const { COPPER_TRACK, DESERT_PLACES } = await import("../src/map/desert-spots.js");
const { FARM_SPOTS } = await import("../src/map/land-spots.js");
const { workSpot } = await import("../src/map/geography.js");
const { makeGuildOf } = await import("../src/guilds/guilds.js");
const stateModule = await import("../src/rules/state.js");
const now = () => stateModule.state;

const [, MEMPHIS, , HERMOPOLIS, THEBES, SAIS, , EDFU] = Array(9).keys();
const crewFrom = (city, nth = 0) => cityCrews().find((crew) => crew.city === city && crew.nth === nth);

function start() {
  newGame();
  beginTowns();
  cityCrews();
  Object.assign(now(), { q: [], season: 1, grain: 200, gold: 0, dust: 0 });
  now().cities.forEach((city) => (city.bond = 60));
  delete now().metals; // nothing is left of his father's weapons
  now().guilds.list = [];
  crewFrom(EDFU).metal = { refine: 4 };
}
function findCopper(herders = "paid") {
  metals.herderComes().opts[0].f();
  Object.assign(now().metals, { found: 1, herders });
}
const notes = () =>
  now()
    .log.map(({ t }) => t)
    .join("\n");
const months = (count) => Array.from({ length: count }, metals.metalsMove);

test("gold that nobody refines comes to the palace as it always has", () => {
  start();
  assert.equal(metals.goldForThePalace(6), 6);
  metals.metalsPassSeason({ gold: 6, copper: 0 });
  assert.equal(now().metals, undefined);
});

test("gold goes by boat to the refiners, and comes back worth more", () => {
  start();
  sendCrew(crewFrom(EDFU), "refine");
  assert.equal(metals.goldForThePalace(8), 2);
  metals.metalsPassSeason({ gold: 8, copper: 0 });
  const loads = metals.loadsOnTheRiver();
  assert.deepEqual(
    loads.map((load) => [load.to, load.n, load.months]),
    [
      [EDFU, 3, 1],
      [EDFU, 3, 1],
    ],
    "half on the cedar boat, and half on feluccas",
  );
  months(4);
  assert.equal(metals.metalIn(EDFU, "gold"), 6);
  metals.metalsPassSeason({ gold: 0, copper: 0 });
  assert.equal(now().gold + now().dust, 9.6);
  assert.match(notes(), /Edfu has refined gold/);
});

test("the further city takes two months, and gold whose refiners have left isn't lost", () => {
  start();
  sendCrew(crewFrom(SAIS), "refine");
  metals.metalsPassSeason({ gold: 4, copper: 0 });
  assert.equal(metals.loadsOnTheRiver()[0].months, 2);
  sendCrew(crewFrom(SAIS), null);
  months(4);
  metals.metalsPassSeason({ gold: 0, copper: 0 });
  assert.equal(now().gold, 4);
});

test("copper waits at the river until somebody makes weapons, and good weapons win battles", () => {
  start();
  makeGuildOf(crewFrom(EDFU), "smiths");
  findCopper();
  metals.metalsPassSeason({ gold: 0, copper: 2 });
  assert.equal(metals.copperWaiting(), 2);
  sendCrew(crewFrom(EDFU), "smithy");
  metals.metalsPassSeason({ gold: 0, copper: 2 });
  assert.equal(metals.copperWaiting(), 0);
  assert.equal(metals.loadsOnTheRiver()[0].months, 2);
  months(4);
  const before = armyStrength(4);
  metals.metalsPassSeason({ gold: 0, copper: 0 });
  assert.deepEqual(metals.weapons(), { men: 4, q: 1 });
  assert.ok(armyStrength(4) > before);
  metals.weaponsAfterBattle(false);
  assert.equal(metals.weapons().men, 2);
});

test("anybody can do it, but it takes years to be good at it, and the dead take it with them", () => {
  start();
  const crew = crewFrom(HERMOPOLIS);
  sendCrew(crew, "refine");
  assert.equal(shopSkill(crew, "refine"), "other");
  assert.equal(shopSkill(crewFrom(EDFU), "refine"), "good");
  const skills = [];
  for (let season = 0; season < 11; season++) {
    metals.metalsPassSeason({ gold: 2, copper: 0 });
    months(4);
    skills.push(shopSkill(crew, "refine"));
  }
  assert.deepEqual(
    [skills[2], skills[5], skills[10]],
    ["other", "good", "good"],
    "only a guild makes them the best",
  );
  crewsLosePeople("refine", 150);
  assert.equal(shopSkill(crew, "refine"), "other");
});

test("specialists stay where they are, whoever gives the orders, and nobody gets homesick", () => {
  start();
  const crew = crewFrom(EDFU);
  sendCrew(crew, "refine");
  const { love } = crew;
  orders.followOrdersFrom("general");
  orders.crewsCarryOn();
  for (let season = 0; season < 6; season++) {
    cityCrewsPassSeason();
  }
  assert.equal(crew.place, "refine");
  assert.equal(crew.out, 0);
  assert.ok(crew.love >= love - 5);
  assert.ok(!crewsAtHome().includes(crew));
  const fed = grainEaten();
  sendCrew(crew, null);
  assert.equal(fed - grainEaten(), 2);
  sendCrew(crew, "refine");
  now().grain = 0;
  orders.crewsCarryOn();
  assert.equal(crewsInShops().length, 0);
});

test("the copper mine is a job only once it's found, and older saves can have one", () => {
  start();
  assert.ok(!orders.crewPlacesNow().includes("copper"));
  delete now().at.copper;
  delete landMemory().crafts.copper;
  findCopper();
  assert.ok(orders.crewPlacesNow().includes("copper"));
  sendCrew(crewFrom(SAIS), "copper");
  assert.equal(now().at.copper, 2);
  assert.ok(handsAt("copper") > 1);
  assert.equal(orders.crewResult("copper").result.u, "copper");
  assert.equal(landMemory().crafts.copper.work, 0);
  passSeason();
  assert.ok(metals.copperWaiting() > 1);
});

test("a city that hates the pharaoh helps itself, and angry herders do too", () => {
  start();
  findCopper();
  now().cities[THEBES].bond = 10;
  sendCrew(crewFrom(EDFU), "smithy");
  for (let i = 0; i < 40 && !now().metals.news; i++) {
    metals.metalsPassSeason({ gold: 0, copper: 3 });
    months(2);
  }
  assert.equal(now().metals.news.thief, THEBES);
  assert.equal(metals.metalsAreMissed(), true);
  assert.match(now().q[0].text, /Thebes/);
  now().cities[THEBES].bond = 60;
  now().metals.herders = "angry";
  now().metals.quiet = 0;
  for (let i = 0; i < 60 && !now().metals.news; i++) {
    metals.metalsPassSeason({ gold: 0, copper: 3 });
    months(2);
  }
  assert.equal(now().metals.news.thief, null);
});

test("every way through every scene about metal can be played", () => {
  const facts = { metal: "copper", to: MEMPHIS, thief: THEBES, lost: 1.5, left: 4, came: 2.5 };
  const scenes = {
    herder: () => metals.herderComes(),
    hill: () => metals.reportOnTheHill(),
    boat: () => metals.boatIsLighter(facts),
    donkeys: () => metals.donkeysStopped(facts),
  };
  const seen = new Set();
  for (const honest of [0, 1]) {
    for (const begin of Object.values(scenes)) {
      const paths = [[]];
      while (paths.length) {
        const path = paths.pop();
        start();
        findCopper();
        now().at.barracks = 2;
        now().cities[THEBES].noble.honest = honest;
        let scene = begin();
        for (const index of path) {
          scene = scene.opts[index].f();
        }
        assert.doesNotMatch(scene.text, /\{|undefined/);
        assert.doesNotMatch(inUnits(scene.text), /\d copper/);
        assert.ok(scene.who === "vizier" || scene.who.startsWith("noble") || findPerson(scene.who));
        seen.add(scene.text);
        for (const option of scene.opts || []) {
          assert.doesNotMatch(option.t + (option.sub || ""), /\{|undefined/);
        }
        if (path.length < 5) {
          (scene.opts || []).forEach((option, index) => paths.push([...path, index]));
        }
      }
    }
  }
  assert.ok(seen.size > 24, String(seen.size));
});

test("the copper mine keeps clear of the farms and of the places in the desert", () => {
  const { x, z } = workSpot("copper");
  assert.ok(DESERT_PLACES.every((place) => Math.hypot(place.x - x, place.z - z) >= 7));
  const farms = Object.values(FARM_SPOTS).flat();
  for (const [roadX, roadZ] of COPPER_TRACK) {
    assert.ok(
      farms.every((farm) => Math.hypot(farm.x - roadX, farm.z - roadZ) > 1.2),
      `${roadX}, ${roadZ}`,
    );
  }
});
