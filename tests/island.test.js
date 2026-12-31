// The island at Elephantine: the town stands on it, and there is room for boats on both sides.
import { test } from "node:test";
import assert from "node:assert/strict";
import { beforeIsland, besideIsland, CITY_SPOTS, riverZ } from "../src/map/geography.js";
import { cityPlans } from "../src/map/growing-cities.js";
import { fromBoulders, ISLAND, ISLAND_PALMS, midStream, onIsland } from "../src/map/island.js";
import { memorialSpot } from "../src/map/memorial-spots.js";
import { riverHalfWidth, standsOnIsland } from "../src/map/river-shape.js";
import { bend, LANE } from "../src/movement/river-traffic.js";

const elephantine = CITY_SPOTS.findIndex(({ id }) => id === "ele");
const HULL = 0.4; // half as wide as the widest boat that passes

test("boats can pass the island on both sides without touching it, a boulder or the bank", () => {
  for (let x = ISLAND.x - 12; x < 87.4; x += 0.1) {
    for (const d of [bend(x, LANE), bend(x, -LANE), midStream(x)]) {
      assert.ok(onIsland(x, d) < -HULL || x > ISLAND.x + ISLAND.long, `on the island at ${x}, ${d}`);
      assert.ok(riverHalfWidth(x) - Math.abs(d) > HULL, `on the bank at ${x}, ${d}`);
      assert.ok(d === 0 || fromBoulders(x, d) > HULL, `on a boulder at ${x}, ${d}`);
    }
  }
});

test("every house of Elephantine, its stone for the dead and the palms are on the island, and nothing of another city", () => {
  for (const { x, z } of cityPlans[elephantine].plots) {
    assert.ok(standsOnIsland(x, z), `a house stands in the river at ${x}`);
  }
  const { x, z } = memorialSpot(elephantine);
  assert.ok(standsOnIsland(x, z));
  assert.ok(ISLAND_PALMS.length > 15);
  assert.ok(ISLAND_PALMS.every((palm) => onIsland(palm.x, palm.d) > 0));
  cityPlans.forEach(({ plots }, index) => {
    assert.ok(index === elephantine || plots.every((plot) => !standsOnIsland(plot.x, plot.z)));
  });
});

test("a place on the bank can be moved out for the island and back again", () => {
  for (const x of [60, 72, ISLAND.x, 84, 95]) {
    for (const away of [-9, -4, 4, 9]) {
      const z = riverZ(x) + away;
      assert.ok(Math.abs(beforeIsland(x, besideIsland(x, z)) - z) < 1e-9);
    }
  }
});
