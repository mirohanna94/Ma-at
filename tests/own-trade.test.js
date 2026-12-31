// The people of a guild work at their own trade by themselves, and whoever wants them for something else has to ask for them.
import assert from "node:assert/strict";
import { test } from "node:test";
import { CITIES } from "../src/text/cities.js";
import { makeGuildOf } from "../src/guilds/guilds.js";
import { TRADE_IDS } from "../src/guilds/trades.js";
import { cityCrews } from "../src/rules/city-crews.js";
import { thereIsNoBread, vizierAsksForSpecialists } from "../src/rules/asks-for-specialists.js";
import { newGame } from "../src/rules/new-game.js";
import { crewsCarryOn, sendCrew, spareGrain } from "../src/rules/orders.js";
import { isSpecialist } from "../src/rules/own-trade.js";
import { lendForNow } from "../src/rules/placed-by-pharaoh.js";
import { state } from "../src/rules/state.js";
import { vizierWritesPlan } from "../src/rules/vizier-plan.js";
import { NO_BREAD, TAKEN_FOR, VIZIER_ASKS } from "../src/text/asks-for-specialists.js";

const cityIndex = (id) => CITIES.findIndex((city) => city.id === id);
const from = (id) => cityCrews().find(({ city }) => city === cityIndex(id));
const inGame = (words, check) =>
  test(words, () => {
    let dice = 5;
    const usual = Math.random;
    Math.random = () => (dice = (dice * 16807) % 2147483647) / 2147483647;
    try {
      newGame();
      Object.assign(state, { q: [], grain: 300, stone: 40, turn: 20, season: 1 });
      makeGuildOf(from("sai"), "weavers");
      check();
    } finally {
      Math.random = usual;
    }
  });

inGame("they go to their own trade, and nobody but the pharaoh takes them off it", () => {
  crewsCarryOn();
  assert.equal(from("sai").place, "looms");
  assert.equal(from("edf").place, "barracks");
  Object.assign(state.pers.vizier, { greed: 0.9, honest: 0.2 });
  state.dyke = 0.1;
  for (let season = 0; season < 4; season++) {
    state.turn++;
    vizierWritesPlan();
    crewsCarryOn();
    assert.equal(from("sai").place, "looms");
    assert.equal(from("edf").place, "barracks");
  }
  sendCrew(from("sai"), "canals");
  state.turn += 5;
  vizierWritesPlan();
  crewsCarryOn();
  assert.equal(from("sai").place, "canals", "the pharaoh's order holds");
});

inGame("whoever is lent for a season goes back by themselves", () => {
  crewsCarryOn();
  sendCrew(from("sai"), "border");
  lendForNow(from("sai"));
  crewsCarryOn();
  assert.equal(from("sai").place, "border");
  state.turn++;
  crewsCarryOn();
  assert.equal(from("sai").place, "looms");
});

inGame("without enough grain the vizier asks, and they go back once there is enough", () => {
  crewsCarryOn();
  state.grain = 0;
  crewsCarryOn();
  assert.equal(from("sai").place, "looms", "nobody is sent home without a word");
  assert.ok(cityCrews().every((crew) => !crew.place || isSpecialist(crew)));
  vizierAsksForSpecialists();
  assert.equal(from("sai").place, "looms");
  const [scene] = state.q;
  assert.match(scene.text, /weavers of Sais/);
  const say = (words) => scene.opts.find(({ t }) => t === words).f();
  say(VIZIER_ASKS.no);
  assert.equal(from("sai").place, "looms");
  state.q = [];
  state.turn++;
  vizierAsksForSpecialists();
  assert.equal(state.q.length, 0, "the vizier has heard you");
  say(VIZIER_ASKS.yes);
  assert.equal(from("sai").place, null);
  state.turn++;
  crewsCarryOn();
  assert.equal(from("sai").place, null, "there's still nothing to eat");
  state.grain = 300;
  crewsCarryOn();
  assert.equal(from("sai").place, "looms");
  assert.ok(spareGrain() > 0);
});

inGame("there are words for every trade", () => {
  for (const trade of TRADE_IDS) {
    const crew = from("sai");
    makeGuildOf(crew, trade);
    assert.ok(NO_BREAD[trade], trade);
    for (const season of [0, 1]) {
      state.season = season;
      assert.doesNotMatch(thereIsNoBread([crew, from("mem")]).text, /[{}]|undefined/);
    }
  }
  assert.ok(Object.values(TAKEN_FOR).every((lines) => lines.every((line) => line.includes("{people}"))));
});
