// How a growing city breaks down: from the enemy's side in a raid, from the middle in a revolt, from the edge in hunger.
import { test } from "node:test";
import assert from "node:assert/strict";
import { healingOrder, raidOrder, revoltOrder, revoltStarts } from "../src/map/city-harm.js";
import { cityPlans } from "../src/map/growing-cities.js";
import { crowdBurns, harmPassesSeason, raidersBurn } from "../src/rules/city-harm.js";
import { landMemory } from "../src/rules/land.js";
import { newGame } from "../src/rules/new-game.js";
import { state } from "../src/rules/state.js";

const SIZE = 0.6;
const mean = (list) => list.reduce((sum, one) => sum + one, 0) / list.length;
const firstAndLast = (plan, order) => {
  const standing = plan.plots
    .map((plot, number) => ({ ...plot, order: order[number] }))
    .filter((one) => one.order < 1);
  return [standing.filter((one) => one.order < 0.25), standing.filter((one) => one.order > 0.75)];
};

test("a raid burns in from the side that the enemy came from", () => {
  for (const plan of cityPlans) {
    for (const side of [-1, 1]) {
      const [first, last] = firstAndLast(plan, raidOrder(plan, SIZE, side));
      assert.ok(mean(first.map(({ x }) => x * side)) > mean(last.map(({ x }) => x * side)) + 1);
    }
    const [first, last] = firstAndLast(plan, raidOrder(plan, SIZE, 0));
    const away = ({ x, z }) => plan.toPlan(x, z)[1];
    assert.ok(mean(first.map(away)) > mean(last.map(away)), "from the desert it begins at the back");
  }
});

test("a revolt begins in the middle, and the middle is built again first", () => {
  for (const plan of cityPlans) {
    const starts = revoltStarts(plan);
    const far = ({ x, z }) => {
      const [u, v] = plan.toPlan(x, z);
      return Math.min(...starts.map(([a, b]) => Math.hypot(u - a, v - b)));
    };
    const [first, last] = firstAndLast(plan, revoltOrder(plan, SIZE));
    assert.ok(mean(first.map(far)) < mean(last.map(far)) * 0.7);
    const [healed, waiting] = firstAndLast(plan, healingOrder(plan, SIZE));
    assert.ok(mean(healed.map(({ from }) => from)) < mean(waiting.map(({ from }) => from)));
  }
});

function season(index) {
  state.turn++;
  harmPassesSeason(landMemory().cities[index], state.cities[index]);
}

test("nothing is built again while the enemy holds the city, and the scars stay for years after", () => {
  newGame();
  const home = landMemory().cities[3];
  home.built = 0.5;
  state.cities[3].held = { turn: state.turn };
  raidersBurn(3, "kush");
  assert.equal(home.harm.raid.side, 1, "Kush lies in the south");
  for (let i = 0; i < 5; i++) {
    season(3);
  }
  assert.equal(home.harm.raid.healed, 0);
  delete state.cities[3].held;
  let seasons = 0;
  while (home.harm.raid && seasons < 100) {
    season(3);
    seasons++;
  }
  assert.ok(seasons >= 12 && seasons <= 36, `gone after ${seasons} seasons`);
});

test("a revolt that nobody calms burns more every season, but never the whole city", () => {
  newGame();
  const home = landMemory().cities[1];
  home.built = 0.5;
  state.cities[1].stage = 2;
  season(1);
  const first = home.harm.revolt.most;
  for (let i = 0; i < 12; i++) {
    season(1);
  }
  assert.ok(home.harm.revolt.most > first && home.harm.revolt.most < 0.5);
  crowdBurns(1, 0.4);
  assert.ok(home.harm.revolt.most < 0.5);
});

test("houses that are left stay as ruins for a while", () => {
  newGame();
  const home = landMemory().cities[4];
  Object.assign(home, { built: 0.5, stood: 0.5 });
  home.built = 0.4;
  season(4);
  assert.ok(home.stood > 0.48 && home.stood < 0.5);
  for (let i = 0; i < 60; i++) {
    season(4);
  }
  assert.equal(home.stood, home.built);
});
