// The people who come back about the doctor, the river, war, trade, the temples and the plague.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";

const { newGame } = await import("../src/rules/new-game.js");
await import("../src/rules/season.js");
const { chance, comesBack, comeBackLater, laterPassesMonth } = await import("../src/rules/later.js");
Object.assign(chance, { begins: 1, goesOn: 1 }); // nothing here is left to chance
const { matterStore } = await import("../src/matters/tools.js");
const { findPerson } = await import("../src/rules/people-lookup.js");
const stateModule = await import("../src/rules/state.js");
const now = () => stateModule.state;

const story = readFileSync("src/events/coming-back.js", "utf8");
const written = [...story.matchAll(/^ {2}"([a-z-]+)": \(/gm)].map((match) => match[1]);
const FACTS = {
  city: [2],
  took: ["god", "people", "tools"],
  alive: [0, 1],
  stone: [0, 1],
  kept: [0, 1],
  honest: [0, 1],
  rival: ["general", "governor"],
  sickness: ["the camp fever"],
  name: ["Ramesses"],
};

// Follows every answer to every question, and everybody who comes back because of it.
function walk(scene, seen) {
  assert.ok(scene.text && scene.mood, "a scene with something missing");
  assert.ok(!/undefined|NaN|\[object/.test(scene.text), scene.text);
  if (scene.who?.startsWith("guest")) {
    assert.ok(findPerson(scene.who), "nobody is speaking: " + scene.text);
  }
  seen.add(scene.text);
  for (const option of scene.opts || []) {
    const next = option.f();
    if (next) {
      walk(next, seen);
    }
  }
}

test("everybody who is asked to come back has something to say", () => {
  const files = readdirSync("src", { recursive: true }).filter((file) => file.endsWith(".js"));
  const asked = files.flatMap((file) =>
    [
      ...readFileSync("src/" + file, "utf8").matchAll(
        /comeBackLater\((?:robbed \? )?"([a-z-]+)"(?: : "([a-z-]+)")?/g,
      ),
    ]
      .flatMap((match) => [match[1], match[2]])
      .filter(Boolean),
  );
  for (const name of asked.filter((item) => !isExample(item))) {
    assert.ok(comesBack(name), "nothing is written for " + name);
  }
  for (const name of written) {
    assert.ok(asked.includes(name), "nobody ever asks for " + name);
  }
});

// The examples in the comment at the top of later.js.
const isExample = (name) => name === "the-baker" && !comesBack(name);

for (const name of written) {
  test(`${name} plays through, whatever was true`, () => {
    const runs = Array.from({ length: 6 }, (empty, run) =>
      Object.fromEntries(Object.entries(FACTS).map(([key, values]) => [key, values[run % values.length]])),
    );
    const seen = new Set();
    for (const facts of runs) {
      for (const ill of [0, 1]) {
        for (const left of [5, 40]) {
          newGame();
          const game = now();
          game.q = [];
          Object.assign(game, { grain: 90, stone: 90, gold: 90 });
          game.king.ill = ill ? { k: "cough", t: 1 } : null;
          game.king.left = left;
          const place = game.cities[2];
          if (/key|last-one/.test(name)) {
            place.dead = { y: 1, r: 1 };
          } else {
            place.at = "somewhere";
          }
          const guest = /comes-back|foreman-names|baker-bakes|younger/.test(name) ? "vizier" : undefined;
          comeBackLater(name, 1, {
            doctor: game.doc.n,
            guest,
            foreman: guest,
            baker: guest,
            mother: guest,
            ...facts,
          });
          matterStore().month++;
          assert.ok(laterPassesMonth(false), "nobody came");
          walk(game.q[0], seen);
        }
      }
    }
    assert.ok(seen.size);
  });
}

test("the doctor who was replaced doesn’t come back", () => {
  newGame();
  now().q = [];
  comeBackLater("doctor-listens-again", 1, { doctor: "Somebody else" });
  matterStore().month++;
  assert.equal(laterPassesMonth(false), false);
});
