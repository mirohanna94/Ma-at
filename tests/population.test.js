// Farming areas, the full population, and townspeople called up for a season.
import { test } from "node:test";
import assert from "node:assert/strict";

let dice = 21;
Math.random = () => (dice = (dice * 16807) % 2147483647) / 2147483647;

const { newGame } = await import("../src/rules/new-game.js");
const { townsEatFirst, townsOf } = await import("../src/rules/farmland.js");
const { callUpTownspeople, populationInThousands, populationPassYear, townspeopleGoHome } =
  await import("../src/rules/population.js");
const { handsAt, workersAtHome, workResult } = await import("../src/rules/work.js");
const stateModule = await import("../src/rules/state.js");
const now = () => stateModule.state;

test("which area is worth farming depends on the flood", () => {
  newGame();
  now().soil = undefined; // the real country, where the Delta is the best of it
  now().season = 1;
  now().dyke = 0;
  const best = (flood) => {
    now().flood = flood;
    return ["delta", "middle", "thebes"].sort((a, b) => workResult(b, 4).v - workResult(a, 4).v)[0];
  };
  assert.deepEqual(["low", "fair", "good", "over"].map(best), ["thebes", "delta", "delta", "thebes"]);
});

test("an area that can't feed its towns asks for grain, and only its own towns remember being refused", () => {
  for (const refuse of [false, true]) {
    newGame();
    now().q = [];
    now().grain = 40;
    now().cities.forEach((city) => (city.folk = 50));
    townsEatFirst({ delta: 30, middle: 20, thebes: 4 });
    assert.equal(now().q.length, 1);
    now().q[0].opts[refuse ? 1 : 0].f();
    assert.equal(now().grain, refuse ? 40 : 34);
    const south = townsOf("thebes");
    assert.ok(south.length > 2);
    now().cities.forEach((city, index) => {
      if (south.includes(index)) {
        assert.ok(refuse ? city.folk <= 40 : city.folk === 53);
      }
    });
    assert.ok(now().cities[townsOf("delta")[0]].folk > 45);
  }
});

test("everyone in Egypt grows in good years and shrinks in hungry ones", () => {
  newGame();
  now().lastYield = 70;
  const start = populationInThousands();
  populationPassYear();
  const grown = populationInThousands();
  assert.ok(grown > start);
  now().hungryYear = 1;
  populationPassYear();
  assert.ok(populationInThousands() < grown);
  assert.equal(now().hungryYear, 0);
});

test("townspeople come for one season, work badly, and the towns are furious", () => {
  newGame();
  const hands = workersAtHome();
  for (let i = 0; i < 5; i++) {
    callUpTownspeople(1);
  }
  assert.equal(workersAtHome(), hands + 3);
  now().at = { ...now().at, delta: 6, middle: 4, thebes: 4, canals: 2, ovens: 1 };
  assert.equal(handsAt("delta"), 4.8);
  assert.equal(handsAt("middle"), 4);
  now().cities.forEach((city) => (city.folk = 60));
  townspeopleGoHome();
  const once = 60 - now().cities[0].folk;
  assert.ok(once > 10);
  assert.equal(workersAtHome(), hands);
  now().cities.forEach((city) => (city.folk = 60));
  callUpTownspeople(3);
  townspeopleGoHome();
  assert.ok(60 - now().cities[0].folk > once, "worse the second time");
});
