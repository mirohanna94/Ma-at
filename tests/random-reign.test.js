// Starting in the middle of a reign: always playable, always different, and never far from the scales.
import assert from "node:assert/strict";
import { test } from "node:test";

let dice = 1;
Math.random = () => (dice = (dice * 16807) % 2147483647) / 2147483647;

const { startRandomReign } = await import("../src/rules/random-reign.js");
const { newGame } = await import("../src/rules/new-game.js");
const { savedGame } = await import("../src/rules/saving.js");
const { passSeason } = await import("../src/rules/season.js");
const { alreadyPharaoh } = await import("../src/text/random-reign.js");
const stateModule = await import("../src/rules/state.js");
const now = () => stateModule.state;

const average = (list) => list.reduce((sum, item) => sum + item, 0) / list.length;

test("a random reign can be saved, loaded and played on", () => {
  const seen = { hearts: new Set(), stores: new Set(), reigns: new Set() };
  for (let seed = 1; seed <= 60; seed++) {
    dice = seed * 7919;
    const egypt = startRandomReign();
    assert.ok(egypt, "found a reign to start in");
    const game = now();
    seen.hearts.add(egypt.hearts);
    seen.stores.add(egypt.stores);
    seen.reigns.add(game.reign);
    assert.ok(game.reign > 1);
    assert.ok(game.king.oath && game.king.left >= 2 && game.king.left <= 6);
    const liked = average(game.cities.map((city) => city.you));
    assert.ok(egypt.hearts !== "loved" || liked > 65, `loved, but ${liked}`);
    assert.ok(egypt.hearts !== "hated" || liked < 30, `hated, but ${liked}`);
    const { title, text } = alreadyPharaoh(game, egypt);
    assert.doesNotMatch([title, ...text].join(" "), /undefined|null|NaN|\bking\b/);
    const saved = savedGame();
    assert.ok(saved, "nothing is waiting to be shown");
    newGame(JSON.parse(saved));
    assert.equal(now().sampled, 1);
    passSeason();
  }
  assert.equal(seen.hearts.size, 3);
  assert.equal(seen.stores.size, 3);
  assert.deepEqual([...seen.reigns].sort(), [2, 3, 4]);
});

test("a new game isn't a random reign", () => {
  startRandomReign();
  newGame();
  assert.equal(now().sampled, undefined);
});
