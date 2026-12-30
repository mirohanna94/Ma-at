// The vizier writes the season's orders before the pharaoh sits down to them.
import assert from "node:assert/strict";
import { test } from "node:test";
import { cityCrews } from "../src/rules/city-crews.js";
import { giveOrders } from "../src/rules/changed-orders.js";
import { newGame } from "../src/rules/new-game.js";
import { sendCrew, spareGrain } from "../src/rules/orders.js";
import { state } from "../src/rules/state.js";
import {
  GOALS,
  goalsNow,
  kindOfVizier,
  pharaohSent,
  setGoal,
  vizierKeeps,
  vizierWritesPlan,
} from "../src/rules/vizier-plan.js";

const inGame = (words, check) =>
  test(words, () => {
    let dice = 5;
    const usual = Math.random;
    Math.random = () => (dice = (dice * 16807) % 2147483647) / 2147483647;
    try {
      newGame();
      state.q = [];
      check();
    } finally {
      Math.random = usual;
    }
  });
const placesNow = () => cityCrews().map(({ id, place }) => [id, place]);
const crooked = () => {
  Object.assign(state.pers.vizier, { greed: 0.9, honest: 0.2 });
  state.grain = 90;
};

inGame("somebody is at work, and there's grain for all of them", () => {
  assert.equal(vizierWritesPlan(), true);
  assert.ok(placesNow().some(([, place]) => place));
  assert.ok(spareGrain() >= 0);
});

inGame("it's written once a season, and not over orders that are given", () => {
  vizierWritesPlan();
  assert.equal(vizierWritesPlan(), false);
  state.turn++;
  giveOrders();
  assert.equal(vizierWritesPlan(), false);
});

inGame("whoever the pharaoh has sent somewhere stays there", () => {
  vizierWritesPlan();
  const [mine] = cityCrews();
  const from = mine.place;
  sendCrew(mine, "border");
  pharaohSent(mine.id, from, "border");
  state.turn++;
  vizierWritesPlan();
  assert.equal(cityCrews().find(({ id }) => id === mine.id).place, "border");
});

inGame("an honest vizier keeps no gold, and a crooked one does until the pharaoh changes that work", () => {
  vizierWritesPlan();
  assert.equal(vizierKeeps(state.at.mine || 0), 0);
  crooked();
  assert.equal(kindOfVizier(), "gold");
  state.turn++;
  state.plan.done = null;
  vizierWritesPlan();
  assert.ok(state.at.mine > 1, "he sends people for gold");
  assert.ok(vizierKeeps(state.at.mine) > 0);
  const digger = cityCrews().find(({ place }) => place === "mine");
  sendCrew(digger, null);
  pharaohSent(digger.id, "mine", null);
  assert.equal(vizierKeeps(state.at.mine || 0), 0);
});

inGame("everything that the pharaoh can ask for is planned within the grain", () => {
  for (const which of goalsNow()) {
    assert.ok(GOALS[which], which);
    setGoal(which);
    assert.ok(spareGrain() >= 0, which);
  }
});
