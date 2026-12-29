import assert from "node:assert/strict";
import { test } from "node:test";
import { ARMIES } from "../src/movement/battle/armies.js";
import { ENDINGS, IMPACT, placesInDuel, planBattle } from "../src/movement/battle/battle-plan.js";
import { DEATH_KINDS, fallAt, fallPose, landsAfter } from "../src/movement/battle/fight-poses.js";
import { OVER, RAID_LASTS, SEEN } from "../src/movement/raid-clock.js";

const posts = Array.from({ length: 24 }, (_, i) => ({ u: -2 - (i % 4), v: (i % 6) - 3 }));
const battles = Object.keys(ARMIES).flatMap((foe) =>
  Array.from({ length: 30 }, (_, seed) => planBattle({ seed: seed + 1, foe, posts })),
);

function checkNumbers(thing, where = "plan") {
  if (typeof thing === "number") {
    assert.ok(Number.isFinite(thing), where);
  } else if (thing && typeof thing === "object") {
    // The same person is in a fight and in the line, so only plain places are followed.
    for (const [name, value] of Object.entries(thing)) {
      if (!["duels", "man", "guard", "army"].includes(name)) {
        checkNumbers(value, `${where}.${name}`);
      }
    }
  }
}

test("every battle can be drawn, whoever comes and however it goes", () => {
  for (const plan of battles) {
    checkNumbers({ ...plan, army: null });
    for (const duel of plan.duels) {
      checkNumbers(placesInDuel(duel, duel.from));
      checkNumbers(placesInDuel(duel, duel.to));
      assert.ok(duel.from < duel.to, "a fight takes time");
    }
  }
});

test("the whole guard falls, after the enemy is seen and before the walls do", () => {
  for (const { guards } of battles) {
    for (const { dies } of guards) {
      assert.ok(dies, "somebody of the guard was left standing");
      assert.ok(dies.at > SEEN && dies.at <= OVER + 0.01, `fell at ${dies.at}`);
      assert.ok(DEATH_KINDS.includes(dies.kind));
    }
  }
});

test("the enemy loses people too, but somebody lives to stand at every post", () => {
  for (const { band } of battles) {
    assert.ok(band.filter(({ dies }) => dies).length >= 3);
    const standing = band.filter(({ dies }) => !dies).map(({ post }) => post);
    assert.deepEqual(new Set(standing.filter(Boolean)), new Set(posts));
  }
});

test("the same number gives the same battle, and others give all three endings and many ways to fall", () => {
  const one = planBattle({ seed: 5, foe: "kush", posts });
  assert.deepEqual(one.dust, planBattle({ seed: 5, foe: "kush", posts }).dust);
  assert.notDeepEqual(one.dust, planBattle({ seed: 8, foe: "kush", posts }).dust);
  assert.deepEqual(new Set(battles.map(({ ending }) => ending)), new Set(ENDINGS));
  const ways = battles.flatMap(({ guards, band }) => [...guards, ...band].map(({ dies }) => dies?.kind));
  assert.deepEqual(new Set(ways.filter(Boolean)), new Set(DEATH_KINDS));
});

test("each army comes in its own way", () => {
  assert.equal(new Set(Object.values(ARMIES).map(({ comes }) => comes)).size, Object.keys(ARMIES).length);
  const shots = (foe) =>
    planBattle({ seed: 4, foe, posts }).arrows.filter(({ from, at }) => from.u > 1 && at < IMPACT).length;
  assert.ok(shots("kush") > 20 && !shots("libya") && !shots("coast"));
});

test("everybody who falls ends up lying still", () => {
  for (const kind of DEATH_KINDS) {
    assert.ok(landsAfter(kind) > 0 && landsAfter(kind) < RAID_LASTS - OVER);
    checkNumbers(fallPose(kind, 0.3));
    const [soon, later] = [9, 12].map((time) => Object.values(fallAt(kind, time)).map((value) => value + 0));
    assert.deepEqual(soon, later, kind);
  }
});
