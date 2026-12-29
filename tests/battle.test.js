import assert from "node:assert/strict";
import { test } from "node:test";
import { ARMIES } from "../src/movement/battle/armies.js";
import { ENDINGS, exchangeAt, IMPACT, placesInDuel, planBattle } from "../src/movement/battle/battle-plan.js";
import {
  answer,
  blow,
  DEATH_KINDS,
  fallAt,
  fallPose,
  landsAfter,
} from "../src/movement/battle/fight-poses.js";
import { heightsOf, placesToFight } from "../src/movement/battle/rooftops.js";
import { OVER, RAID_LASTS, SEEN } from "../src/movement/raid-clock.js";

const posts = Array.from({ length: 24 }, (_, i) => ({ u: -2 - (i % 4), v: (i % 6) - 3 }));
const places = [
  { u: -1.8, v: -1.5, levels: [0.5, 0.6] },
  { u: -2.9, v: -1, levels: [0.9, 0.9] },
  { u: -3, v: -2.4, levels: [0.02, 0.05] },
  { u: -4.1, v: -1.6, levels: [0.7, 0.4] },
  { u: -1.7, v: -2.6, levels: [0.8, 0.8] },
];
const battles = Object.keys(ARMIES).flatMap((foe) =>
  Array.from({ length: 30 }, (_, seed) => planBattle({ seed: seed + 1, foe, posts, places })),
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

test("there is a fight at every place in the city, and every man of the guard has one enemy at a time", () => {
  for (const { duels, guards } of battles) {
    assert.equal(new Set(duels.map(({ levels }) => levels).filter(Boolean)).size, places.length);
    for (const guard of guards) {
      const mine = guard.duels;
      mine.slice(1).forEach((duel, i) => assert.ok(duel.from > mine[i].to));
    }
    for (const { path, leaves, levels } of duels) {
      assert.equal(!!path, !!levels);
      assert.ok(!path || leaves > IMPACT, `set off at ${leaves}`);
    }
  }
});

test("two who fight stay close enough to hit each other, and whatever one does the other has an answer to", () => {
  for (const duel of battles[0].duels) {
    for (let time = duel.from; time < duel.to; time += 0.07) {
      const { guard, man } = placesInDuel(duel, time);
      const gap = Math.hypot(guard.u - man.u, guard.v - man.v);
      assert.ok(gap > 0.3 && gap < 0.95, `${gap} apart`);
      const { attack, answer: answered } = exchangeAt(duel, time);
      checkNumbers(blow(attack, 0.5, "spear", "shield"));
      checkNumbers(answer(answered, 0.5, "spear", "shield"));
    }
  }
});

test("roofs, walls and streets are found on the shape of a city", () => {
  // A flat house, one long wall, and nothing else.
  const flat = (x0, z0, x1, z1, y) => [x0, y, z0, x1, y, z0, x1, y, z1, x0, y, z0, x1, y, z1, x0, y, z1];
  const heightAt = heightsOf(
    new Float32Array([...flat(-1.7, -1, 1.7, 1.1, 0.02), ...flat(0.2, -0.6, 1.5, 0.1, 0.5)]),
  );
  assert.ok(Math.abs(heightAt(0.8, -0.2) - 0.5) < 0.001 && heightAt(-1, 0.5) < 0.03);
  const found = placesToFight(heightAt, 6, () => 0.5);
  assert.ok(found.length > 3);
  assert.ok(found.some(({ levels }) => levels.every((level) => level > 0.4)));
  assert.ok(found.every(({ levels: [one, other] }) => Math.abs(one - other) <= 0.4));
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
