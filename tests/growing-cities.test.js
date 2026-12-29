// The cities that grow on the map: every house on dry land and on its own city's ground, and nothing that saved games know lost.
import { test } from "node:test";
import assert from "node:assert/strict";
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
    assert.ok(small >= 25, `${id} starts with ${small} houses`);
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
