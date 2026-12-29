// The markets, boats, meals and games outside the cities. People may only do what their city allows, and stand on free ground.
import { test } from "node:test";
import assert from "node:assert/strict";

globalThis.matchMedia ??= () => ({ matches: false, addEventListener() {} });

const { jobPose, WEIGHED_AT, HAGGLE_ROUND } = await import("../src/movement/poses.js");
const { DAILY_LIFE_MODELS } = await import("../src/daily-life/models.js");
const live = await import("../src/rules/state.js"); // `state` is replaced when a game begins
const { newGame } = await import("../src/rules/new-game.js");
const { BROUGHT, cargoProgress, cargoSpot, crewAt } = await import("../src/daily-life/goods-boat.js");
const { movePorters } = await import("../src/daily-life/porters.js");
const { fightPlan } = await import("../src/daily-life/boat-fight.js");
const { fallPlan } = await import("../src/daily-life/wrestling.js");
const { measured } = await import("../src/movement/caravans.js");
const { isHere, startSteppingAside, stepsAside, wallsAre } = await import("../src/movement/step-aside.js");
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
    onGuard: "longPole",
    poke: "longPole",
    swing: "longPole",
    parry: "longPole",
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

test("the farthest places are filled first, by two men who never do the same thing in the same place", () => {
  const quay = { side: 1, season: 1, boat: { x: 1.6, z: 0 }, pile: { x: 1.1, z: 0.6 } };
  const plank = quay.boat.x - 0.24;
  const far = Array.from({ length: BROUGHT }, (_, i) => plank - cargoSpot(quay, i).x);
  assert.ok(far.every((away, i) => !i || away <= far[i - 1] + 1e-9));
  const load = { stack: { along: 3, across: 1, apart: [0.2, 0.2, 0.1], turn: 0 } };
  for (let working = 0; working < 110; working += 0.2) {
    const [one, other] = [0, 1].map((man) => crewAt(quay, man, working, load));
    assert.ok(one.piece === undefined || one.piece !== other.piece, `both have piece ${one.piece}`);
    if ([one, other].every(({ doing }) => ["pickUp", "putDown"].includes(doing))) {
      assert.ok(Math.hypot(one.from.x - other.from.x, one.from.z - other.from.z) > 0.2, `at ${working}`);
    }
  }
});

test("porters take nothing that isn't there yet, and lose nothing on the way", () => {
  const quay = { side: 1, season: 1, boat: { x: 1.6, z: 0 }, pile: { x: 1.1, z: 0.6 } };
  const way = measured([
    [0.3, 0.7],
    [0.3, 4],
    [2, 4],
  ]);
  const store = { x: 2, z: 4, first: -0.5 };
  const kind = { thing: "basketOfFigs", load: "fruitBasket", size: 1 };
  let crew;
  let put = 0;
  for (let time = 0; time < 400; time += 0.1) {
    const { ashore } = cargoProgress(time);
    const stored = crew ? Math.max(...crew.stored.map(({ n }) => n)) : 3;
    crew = movePorters(3, time, { way, quay, store, ashore, kind, month: "a" });
    assert.ok(crew.taken <= ashore, "took what wasn't there");
    put += Math.max(...crew.stored.map(({ n }) => n)) - stored;
    const carried = crew.men.filter((man) => man.piece >= 0 && man.piece < crew.taken).length;
    assert.ok(crew.taken - put >= 0 && crew.taken - put <= Math.max(2, carried), "a basket was lost");
  }
  assert.equal(put, BROUGHT);
});

test("in a boat fight they attack by turns, and every ending comes up", () => {
  const endings = new Set();
  for (let number = 0; number < 40; number++) {
    const { moves, ending, falls } = fightPlan(number);
    moves.forEach((move, i) => assert.ok(!i || move.by !== moves[i - 1].by));
    moves.forEach((move, i) =>
      assert.ok(!i || move.attack + move.answer !== moves[i - 1].attack + moves[i - 1].answer),
    );
    assert.ok(falls.length > 0);
    endings.add(ending.attack + falls.length + ending.rescue);
  }
  assert.equal(endings.size, 4);
});

test("wrestlers use every throw in one bout", () => {
  for (let bout = 0; bout < 9; bout++) {
    assert.equal(new Set([0, 1, 2].map((fall) => fallPlan(bout, fall).throws)).size, 3);
  }
});

test("two people who walk towards each other pass without touching", () => {
  wallsAre(() => false);
  for (const apart of [0, 0.05, -0.1]) {
    let closest = 9;
    for (let i = 0; i < 200; i++) {
      startSteppingAside(1 / 30);
      const [oneX, otherX] = [-2 + (i / 30) * 0.42, 2 - (i / 30) * 0.42];
      const people = [
        [1, oneX, 0, Math.PI / 2],
        [2, otherX, apart, -Math.PI / 2],
      ].map(([number, x, z, turn]) => {
        const aside = stepsAside(number, x, 0, z, turn);
        const at = [x + Math.cos(turn) * aside, z - Math.sin(turn) * aside];
        isHere(number, at[0], 0, at[1], turn, number, true);
        return at;
      });
      closest = Math.min(closest, Math.hypot(people[0][0] - people[1][0], people[0][1] - people[1][1]));
    }
    assert.ok(closest > 0.26, `${closest} from each other`);
  }
});

test("everything on the market has a shape", () => {
  for (const [name, { parts }] of Object.entries(DAILY_LIFE_MODELS)) {
    for (const part of parts()) {
      const places = part.getAttribute("position");
      assert.ok(places.count >= 3, name);
      assert.ok(
        places.array.every((value) => Number.isFinite(value)),
        name,
      );
    }
  }
});
