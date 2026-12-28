// The crocodile in the god's lake: what everybody says fits what happened, and every decision is heard of again.
import assert from "node:assert/strict";
import { test } from "node:test";
import { crocodileCanCome, crocodileWontEat } from "../src/events/sacred-crocodile.js";
import { matterStore } from "../src/matters/tools.js";
import { chance, laterPassesMonth } from "../src/rules/later.js";
import { landMemory } from "../src/rules/land.js";
import { newGame } from "../src/rules/new-game.js";
import { findPerson } from "../src/rules/people-lookup.js";
import { settlements } from "../src/rules/settlements.js";
import { state } from "../src/rules/state.js";
import { FOUND } from "../src/text/sacred-crocodile.js";
import { COURT } from "../src/text/people.js";

const TRUTHS = Object.keys(FOUND);

function begin() {
  newGame();
  Object.assign(state, { q: [], gold: 20, stone: 20, grain: 60, wine: 9 });
  landMemory();
  settlements().crocodilopolis = { size: 12, most: 12, idle: 0, landmark: 1 };
}

function check(scene) {
  assert.ok(COURT[scene.who] || findPerson(scene.who), "nobody is " + scene.who);
  assert.ok(["pleased", "calm", "hurt", "afraid", "angry"].includes(scene.mood));
  for (const text of [scene.text, ...(scene.opts || []).map(({ t }) => t)]) {
    assert.ok(text && !/[{}]|undefined|\bking\b|camel/i.test(text), text);
  }
  assert.ok((scene.opts || []).length <= 7, "too many choices for a phone");
  return scene;
}

// The month they come back in. Everything waiting is saved and loaded first.
function later() {
  state.q = [];
  state.later = JSON.parse(JSON.stringify(state.later));
  matterStore().month += 9;
  laterPassesMonth(false);
  return state.q.shift();
}

test("the priest only comes once the lake is dug, and only once", () => {
  begin();
  settlements().crocodilopolis.landmark = 0;
  assert.equal(crocodileCanCome(), false);
  settlements().crocodilopolis.landmark = 1;
  assert.equal(crocodileCanCome(), true);
  crocodileWontEat();
  assert.equal(crocodileCanCome(), false);
});

test("asking everything leaves only the decisions", () => {
  for (const truth of TRUTHS) {
    begin();
    let scene = check(crocodileWontEat(truth));
    for (let count = 0; count < 4; count++) {
      scene = check(scene.opts[0].f());
    }
    assert.equal(scene.opts.length, 4);
  }
});

test("whoever is sent always comes back, and what is decided then has an ending", () => {
  Object.assign(chance, { begins: 0, goesOn: 1 });
  for (const truth of TRUTHS) {
    for (const sent of ["My doctor", "A spy"]) {
      for (let choice = 0; choice < 3; choice++) {
        begin();
        check(
          crocodileWontEat(truth)
            .opts.find(({ t }) => t.startsWith(sent))
            .f(),
        );
        const found = check(later());
        const option = found.opts[choice];
        assert.ok(!option.ok || option.ok());
        check(option.f());
        const after = check(later());
        after.opts.forEach((answer) => {
          const said = answer.f();
          return said && check(said);
        });
      }
    }
  }
});

test("deciding without knowing is heard of again, and there's always a way that costs nothing", () => {
  Object.assign(chance, { begins: 1, goesOn: 1 });
  for (const truth of TRUTHS) {
    for (const way of ["is to go to the quarry", "a new bracelet"]) {
      begin();
      check(
        crocodileWontEat(truth)
          .opts.find(({ t }) => t.includes(way))
          .f(),
      );
      check(later()).opts.forEach((answer) => {
        const said = answer.f();
        return said && check(said);
      });
    }
    assert.ok(FOUND[truth].opts.some(({ cost }) => !cost));
  }
});
