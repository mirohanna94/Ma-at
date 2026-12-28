// What can be done with a forebear's building, what it brings and what it costs.
import { test } from "node:test";
import assert from "node:assert/strict";
import { newGame } from "../src/rules/new-game.js";
import { askAboutForebear, isForebears, restoringCost } from "../src/rules/forebears.js";
import { state } from "../src/rules/state.js";
import { buildingWall } from "../src/text/walls.js";

function gameWithTemple(reign, more) {
  newGame();
  state.built = [{ type: "temple", at: "qtan", king: "Neferkhau", r: 1, cut: 0, ...more }];
  state.reign = reign;
  state.gold = 10;
  state.stone = 0;
  state.deeds = [];
  state.fac.family.L = 50;
  state.pers.queen = { honest: 1, greed: 0, kind: "homebody" };
  return state.built[0];
}

const offered = (building) => askAboutForebear(building).opts.filter((option) => !option.ok || option.ok());
const choose = (building, words) =>
  offered(building)
    .find((option) => option.t.includes(words))
    .f();
const isOffered = (building, words) => offered(building).some((option) => option.t.includes(words));
const deeds = (key) => state.deeds.filter((deed) => deed.k === key).length;

test("restoring costs more the longer a wall has faded", () => {
  const temple = gameWithTemple(1);
  const costs = [1, 2, 3, 4, 5].map((reign) => {
    state.reign = reign;
    return restoringCost(temple);
  });
  assert.deepEqual(costs, [0, 2, 3, 4, 4]);
});

test("a restored wall is bright, pleases the family, and fades again with the next heir", () => {
  const temple = gameWithTemple(3);
  assert.equal(choose(temple, "Restore").wall, "amun-boat-fresh");
  assert.equal(state.gold, 7);
  assert.ok(state.fac.family.L > 50);
  assert.equal(deeds("restored"), 1);
  assert.ok(!isOffered(temple, "Restore"));
  state.reign = 4;
  assert.equal(buildingWall(temple, state.reign), "amun-boat-worn1");
});

test("restoring isn't offered without the gold", () => {
  const temple = gameWithTemple(3);
  state.gold = 2;
  assert.ok(!isOffered(temple, "Restore"));
});

test("carving over it makes the building yours, and keeps your scene when it fades", () => {
  const temple = gameWithTemple(2);
  state.king.oath = "builder";
  state.king.done = 0;
  assert.equal(choose(temple, "carve me").wall, "amun-boat-over-fresh");
  assert.equal(state.gold, 7);
  assert.equal(temple.king, state.king.n);
  assert.ok(!isForebears(temple));
  assert.equal(state.king.done, 1);
  assert.equal(deeds("name"), 1);
  assert.equal(buildingWall(temple, 3), "amun-boat-over-worn2");
});

test("scraping the walls brings gold once, and a later king can carve them again", () => {
  const temple = gameWithTemple(2);
  assert.equal(choose(temple, "Scrape").wall, "amun-boat-hacked");
  assert.equal(state.gold, 12);
  assert.ok(!isOffered(temple, "Scrape"));
  assert.equal(deeds("name"), 1);
  state.reign = 3;
  assert.equal(choose(temple, "Carve it again").wall, "amun-boat-fresh");
  assert.equal(state.gold, 7);
  assert.equal(temple.king, "Neferkhau");
});

test("pulling it down brings what it says, and scraping first brings no extra", () => {
  const pull = (building) => offered(building).find((item) => item.t.includes("Pull it all down"));
  const temple = gameWithTemple(2);
  const option = pull(temple);
  option.f();
  assert.equal(option.sub, `Brings ${state.stone} stone and ${state.gold - 10} gold`);
  assert.equal(state.gold, 13);
  assert.equal(state.built.length, 0);
  assert.equal(deeds("strip"), 1);
  const scraped = gameWithTemple(2);
  choose(scraped, "Scrape");
  pull(scraped).f();
  assert.equal(state.gold, 13);
});

// The same deed, with the wife and the priests set up in different ways.
function change(faction, words, { kind = "kind", priests } = {}) {
  const temple = gameWithTemple(2);
  state.pers.queen = { honest: 1, greed: 0, kind };
  state.pers.priest = { honest: 1, greed: 0, kind: "believer" };
  state.ends = [{ king: "Neferkhau", priests }];
  state.fac.priests.L = 50;
  choose(temple, words);
  return state.fac[faction].L - 50;
}

test("an ambitious wife likes it, most of all when it's for your name, and others don't", () => {
  const legacy = change("family", "carve me", { kind: "climber" });
  assert.ok(legacy > 0);
  assert.ok(change("family", "carve me", { kind: "homebody" }) < 0);
  assert.ok(change("family", "Restore", { kind: "homebody" }) > 0);
});

test("the priests hate it, unless they ended that king's reign on bad terms", () => {
  for (const words of ["carve me", "Scrape", "Pull it all down"]) {
    assert.ok(change("priests", words, { priests: 70 }) < -10, words);
    assert.ok(change("priests", words) < -10, words + ", in a game saved before this");
    assert.ok(change("priests", words, { priests: 20 }) > 0, words + ", with a grudge");
  }
});

test("the priest, the wife and a child each speak once a reign, and every answer to the child works", () => {
  for (let doubt = 0; doubt <= 3; doubt++) {
    for (let answer = 0; answer < 3; answer++) {
      const temple = gameWithTemple(2);
      state.q = [];
      state.kids[0].at = "home";
      state.kids[0].age = 9;
      state.kids[0].tr = [1, doubt === 1 ? 3 : 1, doubt, 1, 1];
      state.kids.slice(1).forEach((child) => (child.age = 2));
      choose(temple, "Scrape");
      assert.deepEqual(
        state.q.map((scene) => scene.who),
        ["priest", "queen", "kid0"],
      );
      const reply = state.q[2].opts[answer].f();
      for (const text of [...state.q.map((scene) => scene.text), reply.text]) {
        assert.ok(text && !text.includes("{"), text);
      }
      choose(temple, "Pull it all down");
      assert.equal(state.q.length, 3);
    }
  }
});
