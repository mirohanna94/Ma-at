// The land around each city: different in every game, missed by its own people, and able to change.
import assert from "node:assert/strict";
import test from "node:test";

const { newGame } = await import("../src/rules/new-game.js");
const { beginTowns } = await import("../src/rules/towns.js");
const stateModule = await import("../src/rules/state.js");
const { awayFrom, cityCrews, crewsAtHome, handsInTheFields, harvestOfCity } =
  await import("../src/rules/city-crews.js");
const { AREAS, areaOf, landOf, landPassSeason, rollLand } = await import("../src/rules/city-land.js");
const { sendCrew } = await import("../src/rules/orders.js");
const { makeGuildOf } = await import("../src/guilds/guilds.js");
const { forecastHarvest, harvestByField } = await import("../src/rules/work.js");
const { CITIES } = await import("../src/text/cities.js");
const now = () => stateModule.state;
const cityAt = (id) => CITIES.findIndex((city) => city.id === id);
const [SAIS, EDFU] = [cityAt("sai"), cityAt("edf")];

// A game with the real country, at the harvest, with everybody at home since the sowing.
function start() {
  newGame();
  beginTowns();
  const game = now();
  game.soil = undefined;
  game.season = 2;
  game.flood = "fair";
  game.planted = { delta: 6, middle: 4, thebes: 3 };
  cityCrews().forEach((crew) => sendCrew(crew, null));
  return game;
}
const crewFrom = (city) => crewsAtHome().find((crew) => crew.city === city);

test("taking people from green land costs far more grain than taking them from dry land", () => {
  start();
  const lost = (city) => {
    const crew = crewFrom(city);
    const full = handsInTheFields();
    sendCrew(crew, "canals");
    const less = full - handsInTheFields();
    sendCrew(crew, null);
    return less;
  };
  assert.ok(lost(SAIS) > lost(EDFU) * 4);
});

test("with everybody away, the harvest is what it was before cities had their own land", () => {
  start();
  const full = forecastHarvest();
  cityCrews().forEach((crew) => (crew.place = "canals"));
  assert.ok(Math.abs(handsInTheFields() - 0.6) < 0.001);
  assert.ok(Math.abs(forecastHarvest() - full * 0.6) <= 2);
});

test("the cities of an area grow what the area grows", () => {
  start();
  sendCrew(crewFrom(SAIS), "canals");
  const byField = harvestByField();
  for (const area in AREAS) {
    const cities = CITIES.map((_, city) => city).filter((city) => areaOf(city) === area);
    const sum = cities.reduce((all, city) => all + harvestOfCity(city, byField[area]), 0);
    assert.ok(Math.abs(sum - byField[area]) < 0.01);
  }
});

test("every game has its own land, and Egypt as a whole is about as rich", () => {
  start();
  const best = new Set();
  for (let game = 0; game < 200; game++) {
    rollLand();
    const land = now().soil.now;
    best.add(land.indexOf(Math.max(...land)));
    assert.ok(Math.abs(land.reduce((sum, one) => sum + one, 0) - 9) < 1);
  }
  assert.ok(best.size >= 5);
});

test("land that nobody works goes to sand, and comes back slowly once people are home", () => {
  start();
  const sais = landOf(SAIS);
  const seasons = (count, away) => {
    for (let season = 0; season < count; season++) {
      landPassSeason(() => away);
    }
  };
  seasons(20, 1);
  const worst = landOf(SAIS);
  assert.ok(worst < sais * 0.6);
  seasons(20, 0);
  assert.ok(landOf(SAIS) > worst && landOf(SAIS) < sais);
});

test("land dries out when the river leaves, and older saved games have the real country", () => {
  const game = start();
  const before = landOf(SAIS);
  game.cities[SAIS].water = 0.1;
  assert.ok(landOf(SAIS) < before * 0.3);
  assert.equal(game.soil.now[SAIS], 2);
  game.season = 2;
  game.planted.away = 10; // the way it was saved before
  cityCrews().forEach((crew) => delete crew.guild);
  assert.ok(Math.abs(handsInTheFields() - 0.8) < 0.001);
});

test("a craftsman who leaves the fields is missed less than a farmer, and grows less at home", () => {
  const game = start();
  game.season = 1;
  const [one] = cityCrews().filter((crew) => crew.city === SAIS);
  one.place = null;
  delete one.guild;
  const farmer = awayFrom(SAIS);
  makeGuildOf(one, "weavers");
  const craftsman = awayFrom(SAIS);
  one.place = "canals";
  const gone = awayFrom(SAIS);
  assert.ok(gone > craftsman && craftsman > farmer);
  assert.ok(gone - craftsman < gone - farmer);
});
