// The markets, boats, meals and games outside the cities. People may only do what their city allows, and stand on free ground.
import { test } from "node:test";
import assert from "node:assert/strict";

globalThis.matchMedia ??= () => ({ matches: false, addEventListener() {} });

const { jobPose, WEIGHED_AT, HAGGLE_ROUND } = await import("../src/movement/poses.js");
const { DAILY_LIFE_MODELS } = await import("../src/daily-life/models.js");
const live = await import("../src/rules/state.js"); // `state` is replaced when a game begins
const { newGame } = await import("../src/rules/new-game.js");
const { cargoProgress } = await import("../src/daily-life/goods-boat.js");
const { marketSize } = await import("../src/daily-life/market.js");
const { landMemory } = await import("../src/rules/land.js");

const held = (job, time) => {
  const pose = jobPose(job, time);
  return pose.things.slice(0, pose.held).map((thing) => thing.name);
};

test("nobody eats, drinks, pours or plays with empty hands", () => {
  for (const [job, thing] of Object.entries({
    eat: "loaf",
    drink: "cup",
    pourBeer: "beerJar",
    flute: "flute",
    joust: "longPole",
    punt: "longPole",
    clappers: "clapStick",
    count: "scroll",
  })) {
    for (let time = 0; time < 40; time += 1.3) {
      assert.ok(held(job, time).includes(thing), `${job} at ${time}`);
    }
  }
});

test("copper leaves the hand when it falls into the pan", () => {
  const round = Math.PI * 2;
  assert.ok(held("weighOut", round * (WEIGHED_AT - 0.03)).includes("copperPiece"));
  assert.ok(!held("weighOut", round * (WEIGHED_AT + 0.03)).includes("copperPiece"));
});

test("two people who haggle take turns to speak", () => {
  const armsOpen = (time) => jobPose("haggleSitting", time).hands[1].x > 0.12;
  let both = 0;
  let one = 0;
  for (let time = 0; time < HAGGLE_ROUND * 4; time += 0.25) {
    const [here, there] = [armsOpen(time), armsOpen(time + HAGGLE_ROUND / 2)];
    both += here && there ? 1 : 0;
    one += here !== there ? 1 : 0;
  }
  assert.ok(one > both * 3, `${one} moments with one speaker, ${both} with two`);
});

test("every basket that leaves the boat gets ashore, and then the boat is loaded", () => {
  let before = cargoProgress(0);
  assert.equal(before.ashore, 0);
  for (let age = 0; age < 200; age += 0.5) {
    const now = cargoProgress(age);
    assert.ok(now.ashore >= before.ashore && now.ashore - before.ashore <= 1);
    assert.ok(now.aboard >= before.aboard && now.aboard - before.aboard <= 1);
    assert.ok(!now.aboard || now.ashore === cargoProgress(1000).ashore, "loaded before it was empty");
    before = now;
  }
  assert.ok(before.done);
});

test("a hungry year leaves fewer sellers on the market", () => {
  newGame();
  const { state } = live;
  state.cities.forEach((city) => (city.folk = 70));
  landMemory().cities[4].size = 20;
  state.hungryYear = false;
  const usual = marketSize(4);
  state.hungryYear = true;
  assert.ok(marketSize(4) < usual);
  state.hungryYear = false;
});

test("everything on the market has a shape", () => {
  for (const [name, { parts }] of Object.entries(DAILY_LIFE_MODELS)) {
    for (const part of parts()) {
      const places = part.getAttribute("position");
      assert.ok(places.count > 3, name);
      assert.ok(
        places.array.every((value) => Number.isFinite(value)),
        name,
      );
    }
  }
});
