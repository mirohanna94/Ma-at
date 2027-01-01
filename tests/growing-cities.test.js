// The cities that grow on the map: every house on dry land and on its own city's ground, and nothing that saved games know lost.
import { test } from "node:test";
import assert from "node:assert/strict";
import { placeOnWay, waysThrough } from "../src/map/city-ways.js";
import { memorialSpot } from "../src/map/memorial-spots.js";
import { cityLots } from "../src/map/city-lots.js";
import { LARGEST, SMALLEST } from "../src/map/city-plan.js";
import { CITY_SPOTS } from "../src/map/geography.js";
import { GREAT_CITY } from "../src/map/great-city.js";
import { cityPlans, lotsOf } from "../src/map/growing-cities.js";
import { SETTLEMENT_SPOTS } from "../src/map/settlement-spots.js";
import { isDry } from "../src/map/waters.js";

const housesAt = ({ plots }, size) => plots.filter(({ from, until }) => from < size && until > size);

test("every city has a plan, and grows from a small town to its own size", () => {
  assert.equal(cityPlans.length, CITY_SPOTS.length);
  const thebes = housesAt(cityPlans[GREAT_CITY], LARGEST).length;
  cityPlans.forEach((plan, index) => {
    const [small, big] = [SMALLEST, LARGEST].map((size) => housesAt(plan, size).length);
    const { id } = CITY_SPOTS[index];
    // The yards of the guilds take some of the ground in the smallest towns.
    assert.ok(small >= 15, `${id} starts with ${small} houses`);
    assert.ok(big > small * 2, `${id} only grows from ${small} to ${big}`);
    assert.ok(index === GREAT_CITY || big < thebes / 3, `${id} is nearly as big as Thebes`);
  });
});

test("no house stands in the water, in another town or in another city", () => {
  cityPlans.forEach((plan, index) => {
    for (const { x, z } of housesAt(plan, LARGEST)) {
      assert.ok(isDry(x, z, 0.1), `a house of ${CITY_SPOTS[index].id} stands in the water`);
      for (const other of cityPlans) {
        assert.ok(other === plan || other.coveredFrom(x, z) > LARGEST, "two cities want the same ground");
      }
    }
    if (index !== GREAT_CITY) {
      Object.values(SETTLEMENT_SPOTS).forEach((town) => {
        const nearest = Math.min(...plan.plots.map(({ x, z }) => Math.hypot(x - town.x, z - town.z)));
        assert.ok(nearest > 3, "a city has grown over a town");
      });
    }
  });
});

test("the places for a city's own buildings keep their numbers", () => {
  cityPlans.forEach((plan, index) => {
    if (index !== GREAT_CITY) {
      assert.equal(lotsOf(index).buildings.length, cityLots(index).buildings.length);
      assert.equal(lotsOf(index).statues.length, cityLots(index).statues.length);
    }
  });
});

test("nobody's way through a city goes through a house, and there are people from the start", () => {
  cityPlans.forEach((plan, index) => {
    const { id } = CITY_SPOTS[index];
    const { ways, isFree } = waysThrough(plan);
    // These begin with the fewest houses.
    const least = ["abd", "ele", "sai"].includes(id) ? 8 : 12;
    assert.ok(ways.filter(({ from }) => from < SMALLEST).length >= least, `${id} begins without people`);
    const goals = new Set(ways.map(({ goal }) => goal));
    for (const goal of ["temple", "river"]) {
      assert.ok(goals.has(goal), `nobody in ${id} goes to the ${goal}`);
    }
    for (const { way } of ways) {
      for (let walked = 0; walked <= way.long; walked += 0.05) {
        const [x, z] = placeOnWay(way, walked);
        // The ground is known in squares, so a corner may be cut by less than one of them.
        const near = [0, 0.03, -0.03].some((dx) => [0, 0.03, -0.03].some((dz) => isFree(x + dx, z + dz)));
        assert.ok(near, `somebody in ${id} walks through a wall`);
      }
    }
  });
});

test("the stones for the dead stand outside the cities, however big those grow", () => {
  cityPlans.forEach((plan, index) => {
    const spot = memorialSpot(index);
    assert.ok(spot, `${CITY_SPOTS[index].id} has no place for its dead`);
    assert.ok(!cityPlans.some((other) => other.mayBeCity(spot.x, spot.z)));
  });
});
