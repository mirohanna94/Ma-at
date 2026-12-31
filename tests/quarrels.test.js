// The scenes that two gods' followers make in the street are placed by hand, so what has to meet is measured here, and so is
// what must never happen: nobody walks through anybody, and the fight stops.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

globalThis.matchMedia ??= () => ({ matches: false, addEventListener() {} });

const { deepest, limbsOf } = await import("./help/bodies.js");
const { bodies } = await import("../src/art/people-bodies.js");
const { loadRecordings } = await import("../src/movement/recordings.js");
const { marketPush } = await import("../src/quarrels/market-push.js");
const { procession } = await import("../src/quarrels/procession.js");
const { streetFight } = await import("../src/quarrels/street-fight.js");
const { makeActor, stageAt } = await import("../src/quarrels/acting.js");

const file = (name) => readFileSync(new URL(`../src/assets/people/${name}`, import.meta.url));
Object.assign(bodies, JSON.parse(file("shapes.json")).bodies);
loadRecordings({ moves: new Uint8Array(file("moves.bin")), movesList: JSON.parse(file("moves.json")) });

const looks = new Proxy(
  {},
  {
    get: (_, name) => ({
      body: name === "boy" ? "child" : /seller|mother|singer/.test(name) ? "woman" : "man",
    }),
  },
);
// Where they wait, on both sides, depends on where there's room beside the city.
const waysAt = (far, z) => ({
  left: [
    [-far, z],
    [-1.05, 0.12],
  ],
  right: [
    [far, z],
    [1.05, 0.12],
  ],
  beyond: [far + 0.7, z < 0 ? z - 1.4 : z + 1.4],
});
const ways = waysAt(3, 0.2);
const push = marketPush({ looks, ways });
const fight = streetFight({ looks, ways });
const carried = procession({ looks, ways });

const at = (stage, second) => {
  stage.now.second = second;
  return stageAt(stage, second);
};
const person = (stage, name) => stage.actors[name].person;
const throughTheScene = (stage, look, step = 0.05) => {
  for (let second = 0; second < stage.lasts; second += step) {
    at(stage, second);
    look(second);
  }
};
const stages = { push, fight, carried };
for (const z of [-1.1, 1.4]) {
  const others = waysAt(3.5, z);
  stages[`push from ${z}`] = marketPush({ looks, ways: others });
  stages[`fight from ${z}`] = streetFight({ looks, ways: others });
  stages[`carried from ${z}`] = procession({ looks, ways: others });
}

for (const [name, stage] of Object.entries(stages)) {
  test(`${name}: nobody jumps from one place to another`, () => {
    const before = {};
    throughTheScene(
      stage,
      (second) => {
        for (const [who, { person: one }] of Object.entries(stage.actors)) {
          const now = [one.head, ...one.feet].map((part) => part.clone());
          before[who]?.forEach((part, i) => {
            const far = part.distanceTo(now[i]);
            assert.ok(far < 0.14, `${who} moves ${far.toFixed(2)} at ${second.toFixed(2)}`);
          });
          before[who] = now;
        }
      },
      0.02,
    );
  });

  // Yousef: "now he helps him up then they clip through the lady".
  test(`${name}: no head, body, arm or leg goes through anybody else`, () => {
    let worst = { deep: 0 };
    throughTheScene(stage, (second) => {
      const all = Object.values(stage.actors).map((actor) => [actor.name, limbsOf(actor)]);
      all.forEach(([one, limbs], i) => {
        for (const [other, others] of all.slice(0, i)) {
          const { deep, parts } = deepest(limbs, others);
          if (deep > worst.deep) {
            worst = { deep, parts, who: one + " and " + other, second };
          }
        }
      });
    });
    assert.ok(worst.deep < 0.021, JSON.stringify(worst));
  });
}

test("the shove lands on his chest, and he ends up sitting in the dust", () => {
  const { shove, sits } = push.beats;
  at(push, shove);
  for (const hand of push.actors.buyer.hands) {
    assert.ok(hand.distanceTo(person(push, "baker").chest) < 0.13);
  }
  at(push, sits + 0.5);
  assert.ok(person(push, "baker").belly.y < 0.2);
});

// Yousef: "The guy helps the other guy up off the ground while his back is facing him".
test("whoever helps somebody up looks at him, face to face, and has him by the hands", () => {
  const facing = (stage, one, other, second) => {
    const [from, to] = [one, other].map((name) => stage.actors[name].where(second));
    const turn = stage.actors[one].turnAt(second);
    const long = Math.hypot(to[0] - from[0], to[1] - from[1]);
    return (Math.sin(turn) * (to[0] - from[0]) + Math.cos(turn) * (to[1] - from[1])) / long;
  };
  const { up } = push.beats;
  for (let second = up; second < up + 0.6; second += 0.1) {
    at(push, second);
    assert.ok(facing(push, "friend", "baker", second) > 0.85, `the friend at ${second}`);
    assert.ok(facing(push, "baker", "friend", second) > 0.85, `the baker at ${second}`);
    const [one, other] = ["friend", "baker"].map((name) => push.actors[name].hands);
    assert.ok(one[1].distanceTo(other[0]) < 0.1 && one[0].distanceTo(other[1]) < 0.12, `hands at ${second}`);
  }
  const { off } = fight.beats;
  for (const name of ["loser", "mother"]) {
    assert.ok(facing(fight, name, "slim", off - 1.4) > 0.8, name);
  }
});

test("nobody goes backwards at the end of a walk", () => {
  const actor = makeActor({ name: "walker", look: looks.baker });
  const ends = actor.walks(0, [[1, 0]], 0.6);
  for (let second = 0, before = 0; second < ends; second += 0.05) {
    const [x] = actor.where(second);
    assert.ok(x > before - 1e-6 && x - before < 0.04, `${before} to ${x} at ${second}`);
    before = x;
  }
});

test("all the bread goes home in the basket", () => {
  const second = push.beats.leaves + 2.5;
  at(push, second);
  const [basket, ...loaves] = push.props.map(({ prop }) => prop.where(second));
  for (const loaf of loaves) {
    assert.ok(Math.hypot(loaf.x - basket.x, loaf.z - basket.z) < 0.05 && loaf.y > basket.y);
  }
});

test("the first stone goes over the head of the one who ducks", () => {
  const [stone] = fight.props;
  let least = 9;
  for (let second = fight.beats.first; second < fight.beats.first + 0.6; second += 0.01) {
    at(fight, second);
    const { x, y, z } = stone.prop.where(second);
    const { head } = person(fight, "hothead");
    if (Math.hypot(x - head.x, z - head.z) < 0.09) {
      least = Math.min(least, y - head.y);
    }
  }
  assert.ok(least > 0.09 && least < 0.6, `${least} above him`);
});

test("their sticks meet, and the wide swing goes over his head", () => {
  const { big, slim } = fight.actors;
  for (const clash of fight.CLASH) {
    at(fight, clash);
    const middle = big.stick.from.clone().add(slim.stick.from).multiplyScalar(0.5);
    assert.ok(middle.distanceTo(big.stick.from) < 0.36, "within reach of both sticks");
  }
  at(fight, fight.beats.swing);
  assert.ok(big.stick.tip.y > slim.person.head.y + 0.06);
});

test("the last blow never comes: his mother stands between them", () => {
  const { now, letsGo } = fight.beats;
  for (let second = now; second < letsGo; second += 0.1) {
    at(fight, second);
    const [big, mother, slim] = ["big", "mother", "slim"].map((name) => person(fight, name).belly.x);
    assert.ok(big < mother && mother < slim, `at ${second}`);
  }
  assert.equal(fight.holds.big(letsGo + 0.1), null, "he lets go of his stick");
});

test("everybody walks home, and nobody is left lying there", () => {
  at(fight, fight.lasts);
  for (const { name } of Object.values(fight.actors)) {
    assert.ok(Math.abs(fight.actors[name].where(fight.lasts)[0]) > 2.5, `${name} is home`);
    assert.ok(person(fight, name).head.y > 0.5, `${name} is on their feet`);
  }
});

test("the shrine rests on their shoulders, leans when one of them goes down, and never falls", () => {
  const { hit, goes } = carried.beats;
  let most = 0;
  for (let second = hit - 3; second < goes + 3; second += 0.05) {
    at(carried, second);
    const { y, tilt } = carried.shrine();
    most = Math.max(most, tilt);
    assert.ok(y > 0.42 && tilt < 0.3, `at ${second}`);
  }
  assert.ok(most > 0.12);
  // The poles are made for two people this far from each other, also when they go round a corner.
  for (let second = hit; second < carried.lasts; second += 0.1) {
    at(carried, second);
    const far = person(carried, "front").belly.distanceTo(person(carried, "behind").belly);
    assert.ok(far > 0.62 && far < 1, `${far} at ${second}`);
  }
});

test("she has him by the ear, and both of them bow", () => {
  const { ear, bows, rises } = carried.beats;
  at(carried, ear + 0.3);
  assert.ok(carried.actors.seller.hands[1].distanceTo(person(carried, "boy").head) < 0.1);
  at(carried, bows + 1);
  const low = ["seller", "boy"].map((name) => person(carried, name).head.y);
  at(carried, rises + 1.2);
  ["seller", "boy"].forEach((name, i) => assert.ok(person(carried, name).head.y > low[i] + 0.08, name));
});

for (const [name, stage] of Object.entries(stages)) {
  test(`${name}: when it is over they stay where they are, so that they find their way home at night`, () => {
    const spots = [stage.lasts, stage.lasts + 20, stage.lasts + 60].map((second) => {
      at(stage, second);
      return Object.values(stage.actors).map(
        ({
          person: {
            at: { elements },
          },
        }) => [elements[12], elements[14]].map((far) => far.toFixed(3)).join(),
      );
    });
    assert.deepEqual(spots[1], spots[0]);
    assert.deepEqual(spots[2], spots[0]);
  });
}
