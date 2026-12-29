// The stones for the men who died in a war, who comes to them, and the ways people walk to pray.
import { beforeEach, test } from "node:test";
import assert from "node:assert/strict";

let dice = 5;
Math.random = () => (dice = (dice * 16807) % 2147483647) / 2147483647;

const { newGame } = await import("../src/rules/new-game.js");
const { memorials, mournersAt, putUpMemorial, isFresh } = await import("../src/rules/memorials.js");
const { voicesNow } = await import("../src/rules/map-voices.js");
const { cityMiddle } = await import("../src/map/city-lots.js");
const { lotsOf } = await import("../src/map/growing-cities.js");
const { memorialSpot } = await import("../src/map/memorial-spots.js");
const { hidesPeoplePraying, prayingSpot } = await import("../src/map/praying-spots.js");
const { CITY_SPOTS, riverZ, workSpot } = await import("../src/map/geography.js");
const { PALACE_SPOT } = await import("../src/map/palace-spot.js");
const { fieldEdge, standsOnIsland } = await import("../src/map/river-shape.js");
const { WOODS } = await import("../src/map/wood-spots.js");
const { findWay } = await import("../src/movement/find-way.js");
const stateModule = await import("../src/rules/state.js");
const now = () => stateModule.state;
const EDFU = 7;
const PLANTING = { season: 1, month: 1 };
const FEAST = { season: 2, month: 2 };

beforeEach(() => newGame());

test("only a costly war gets a stone", () => {
  putUpMemorial(EDFU, 12);
  assert.equal(memorials().length, 0);
  putUpMemorial(EDFU, 60);
  assert.equal(memorials().length, 1);
  assert.equal(memorials()[0].men, 60);
});

test("a city that has a stone gets more names on it, even for a few men", () => {
  putUpMemorial(EDFU, 60);
  now().turn += 9;
  putUpMemorial(EDFU, 5);
  assert.equal(memorials().length, 1);
  assert.equal(memorials()[0].men, 65);
  assert.ok(isFresh(memorials()[0]));
  putUpMemorial(EDFU, 0);
  assert.equal(memorials()[0].men, 65);
});

test("a game saved before there were stones has none, and nobody mourns there", () => {
  delete now().memorials;
  assert.deepEqual(memorials(), []);
  assert.ok(voicesNow().every(({ place }) => place !== "memorial"));
});

test("fewer people come as the years go by, more on the feast, and one never stops", () => {
  putUpMemorial(EDFU, 100);
  const [stone] = memorials();
  const first = mournersAt(stone, PLANTING);
  now().turn += 6;
  const later = mournersAt(stone, PLANTING);
  now().turn += 30;
  const last = mournersAt(stone, PLANTING);
  assert.ok(first > later && later > last, [first, later, last].join());
  assert.equal(last, 1);
  assert.ok(mournersAt(stone, FEAST) > last);
  now().cities[EDFU].held = { turn: 1 };
  assert.equal(mournersAt(stone, PLANTING), 0);
});

test("every city has a free place for its stone, off the fields, and never the same as another's", () => {
  const spots = CITY_SPOTS.map((city, index) => memorialSpot(index));
  spots.forEach((spot, index) => {
    assert.ok(spot, "no place for city " + index);
    const { side, x, z } = cityMiddle(index);
    const offTheFields =
      standsOnIsland(spot.x, spot.z) || side * (spot.z - riverZ(spot.x)) > fieldEdge(spot.x);
    assert.ok(offTheFields, "on the fields at city " + index);
    assert.ok(Math.hypot(spot.x - x, spot.z - z) > 2.4, "inside city " + index);
    for (const lot of lotsOf(index).buildings) {
      assert.ok(Math.hypot(lot.x - spot.x, lot.z - spot.z) > 0.9, "on a building of city " + index);
    }
    const trees = Object.values(WOODS).flat();
    assert.ok(
      trees.every(
        (tree) => Math.abs(tree.x - spot.x) > 0.9 || tree.z < spot.z - 0.3 || tree.z > spot.z + 3.3,
      ),
      "behind trees at city " + index,
    );
    const old = workSpot("old");
    for (const building of [old, PALACE_SPOT]) {
      assert.ok(Math.abs(spot.x - building.x) > 2.9 || Math.abs(spot.z - building.z) > 3.9, "behind a wall");
    }
    for (const other of spots.slice(0, index)) {
      assert.ok(Math.hypot(other.x - spot.x, other.z - spot.z) > 4);
    }
  });
});

test("people pray in front of the golden god, and no palm grows in front of them", () => {
  CITY_SPOTS.forEach((city, index) => {
    const spot = prayingSpot(index);
    const god = cityMiddle(index).x + 1.25;
    assert.ok(Math.abs(spot.x - god) < 1.2);
    assert.ok(hidesPeoplePraying(spot.x, spot.z + 0.6, index));
  });
});

test("a way round a house never goes through it", () => {
  const inHouse = (x, z) => Math.abs(x) < 0.6 && Math.abs(z) < 0.5;
  const way = findWay([-2, 0], [2, 0.1], inHouse);
  assert.ok(way.length > 2);
  for (let i = 1; i < way.length; i++) {
    for (let share = 0; share <= 1; share += 0.02) {
      const [x, z] = [0, 1].map((axis) => way[i - 1][axis] + (way[i][axis] - way[i - 1][axis]) * share);
      assert.ok(!inHouse(x, z), "through the house at " + [x, z]);
    }
  }
});

test("nobody sets out when there's no way", () => {
  const behindAWall = (x) => Math.abs(x) < 0.3;
  assert.ok(!findWay([-1, 0], [1, 0], behindAWall));
});
