import assert from "node:assert/strict";
import { test } from "node:test";
import { firesIn, raidOrder, revoltOrder } from "../src/map/city-harm.js";
import { waysThrough } from "../src/map/city-ways.js";
import { cityPlans } from "../src/map/growing-cities.js";
import { burnedBy, BURNS, planTorches } from "../src/map/torch-ways.js";
import { FIRE } from "../src/movement/raid-clock.js";

const grounds = cityPlans.map((plan) => waysThrough(plan).ground);
const night = (plan, size, kind, side, from = 0) => {
  const order = kind === "raid" ? raidOrder(plan, size, side) : revoltOrder(plan, size);
  const fires = firesIn(plan, order);
  const to = from + (kind === "raid" ? 0.6 : 0.12);
  const torches = planTorches({ plan, size, ground: grounds[plan.index], kind, side, fires, from, to });
  return { ...torches, from, to };
};
const everyNight = (check) => {
  for (const plan of cityPlans) {
    for (const size of [0.3, 0.6]) {
      [-1, 0, 1].forEach((side) => check(night(plan, size, "raid", side), plan, size, "raid"));
      check(night(plan, size, "revolt"), plan, size, "revolt");
    }
  }
};

test("in every city somebody carries the torches", () => {
  everyNight(({ trips }, { index }, size, kind) => {
    assert.ok(trips.length >= (kind === "raid" ? 8 : 1), `${kind} in city ${index} at ${size}`);
  });
});

test("a house catches fire when its torch lands, and falls in later", () => {
  everyNight((one) => {
    for (const { target, lands } of one.trips) {
      const early = burnedBy(one, lands - 1.5);
      const late = burnedBy(one, lands + 0.1);
      assert.ok(early.most <= target.order && late.most >= target.order - 1e-6);
      assert.ok(burnedBy(one, lands + BURNS - 1.5).down <= target.order);
    }
  });
});

test("everybody has the time to get there, and keeps to the streets", () => {
  everyNight(({ trips }, { index }, size, kind) => {
    const { isFree } = grounds[index];
    for (const { starts, throws, comes, way, meets, speed } of trips) {
      assert.ok((comes ?? starts) >= 0 && throws > starts && speed > 0.5 && speed < 1.1);
      if (kind === "raid") {
        way.points.slice(1).forEach(([x, z]) => assert.ok(isFree(x, z)));
      }
      assert.ok(meets >= 0 && meets <= way.long);
    }
  });
});

test("the first torch of a raid lands about when the scene says that the city burns", () => {
  everyNight(({ lead }, plan, size, kind) => {
    assert.ok(kind === "revolt" || (lead >= FIRE && lead <= FIRE + 1.6));
  });
});

test("nothing is planned when no more of the city burns", () => {
  const [plan] = cityPlans;
  assert.deepEqual(
    planTorches({ plan, size: 0.5, ground: grounds[0], kind: "raid", side: 1, fires: [], from: 0.6, to: 0.6 })
      .trips,
    [],
  );
});
