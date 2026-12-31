// Thebes, where the city itself is what you choose from: what costs a week and what doesn't, what is decided there, how the
// picture is told about it, and who comes back years later.
import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";
import { addCompany } from "../src/army/companies.js";
import { SPOTS } from "../src/cities/spots.js";
import { visitCity } from "../src/events/city-visits.js";
import { thebesLook } from "../src/events/thebes-look.js";
import { addGuild, guildsIn } from "../src/guilds/guilds.js";
import { TRADES } from "../src/guilds/trades.js";
import { chance, laterPassesMonth, stillToCome } from "../src/rules/later.js";
import { newGame } from "../src/rules/new-game.js";
import { matterStore } from "../src/matters/tools.js";
import { takeCopper } from "../src/rules/metals.js";
import { state } from "../src/rules/state.js";
import { guildsBySide, THEBES } from "../src/rules/thebes.js";
import { QUARTERS } from "../src/text/guild-quarters.js";
import { goTo } from "./stay-helper.js";

const RICH = { grain: 200, gold: 60, stone: 40, wine: 20, cedar: 30, linen: 30, acacia: 20 };
const choice = (scene, words) => scene.opts.find((option) => option.t.includes(words));
const words = (scene) => scene.opts.map(({ t }) => t).join(" | ");

function toTheSigns(scene = visitCity(THEBES)) {
  while (scene && !scene.opts.some(({ at }) => at)) {
    scene = scene.opts.at(-1).f();
  }
  return scene;
}
// Says these things one after another, each to whatever the last one led to.
const say = (scene, ...all) =>
  all.reduce((now, one) => {
    const option = choice(now, one);
    assert.ok(option, `“${one}” isn’t among: ${words(now)}`);
    assert.ok(!option.ok || option.ok(), one);
    return option.f();
  }, scene);

const plenty = () => {
  Object.assign(state, RICH);
  takeCopper(-30);
};

beforeEach(() => {
  newGame();
  plenty();
  state.kids = [];
  state.q = [];
  state.aud = 4;
  state.cities[THEBES].stage = 0;
  chance.begins = chance.goesOn = 1;
});

test("every place in Thebes has a sign, and only the leader needs you at first", () => {
  const scene = toTheSigns();
  assert.equal(scene.signs, "thebes");
  const signs = scene.opts.filter(({ at }) => at);
  assert.deepEqual(signs.map(({ at }) => at).sort(), [
    "granary",
    "house",
    "lessons",
    "market",
    "north",
    "quay",
    "south",
    "streets",
    "temple",
  ]);
  assert.ok(signs.every(({ sign }) => sign && !/[{}]|undefined/.test(sign)));
  assert.deepEqual(
    signs.filter(({ needs }) => needs).map(({ at }) => at),
    ["house"],
  );
});

test("soldiers who live in Thebes have a camp with a sign, somewhere to fly to, and tents", () => {
  assert.equal(thebesLook().tents, 0);
  addCompany("spear", THEBES);
  const signs = toTheSigns().opts.filter(({ at }) => at);
  assert.equal(signs.find(({ at }) => at === "camp").sign, "Soldiers’ camp");
  assert.ok(signs.every(({ at }) => SPOTS[at]));
  assert.ok(thebesLook().tents > 0);
});

test("looking into the granary doesn’t take a week, and what it gives is real", () => {
  const hungry = state.cities[2];
  state.cities.forEach((city) => (city.folk = 70));
  hungry.folk = 20;
  let scene = say(toTheSigns(), "Look into the granary", "Send grain to");
  assert.equal(state.grain, RICH.grain - 8);
  assert.ok(hungry.folk > 20);
  assert.ok(thebesLook().today.donkeys);
  scene = toTheSigns(scene);
  assert.equal(scene.signs, "thebes");
  assert.equal(scene.opts.filter(({ at }) => at).length, 9);
  assert.doesNotMatch(words(say(scene, "Look into the granary")), /Send grain/);
});

test("the street is decided once, moves what people feel, and somebody comes back about it", () => {
  for (const [answer, trust, look] of [
    [0, 1, "stay"],
    [1, 1, "stay"],
    [2, -1, "god"],
  ]) {
    newGame();
    plenty();
    Object.assign(state, { q: [], aud: 4, kids: [] });
    const before = state.cities[THEBES].you;
    assert.equal(thebesLook().street, "waiting");
    let scene = say(toTheSigns(), "The leader’s house");
    const answers = scene.opts.slice(-3);
    const after = answers[answer].f();
    assert.ok(after.text);
    assert.equal(Math.sign(state.cities[THEBES].you - before), trust);
    assert.equal(thebesLook().street, look);
    const due = stillToCome().find(({ name }) => name === "thebes-street");
    assert.ok(due.at > matterStore().month + 8);
    scene = toTheSigns(after);
    assert.equal(choice(scene, "The leader’s house"), undefined, "the week is used");
    matterStore().month = due.at;
    laterPassesMonth(false);
    assert.ok(state.q.at(-1).text);
  }
});

test("a guild keeps its quarter, and its great work costs what it says and is done once in a reign", () => {
  for (const trade of Object.keys(TRADES)) {
    newGame();
    plenty();
    Object.assign(state, { q: [], aud: 4, kids: [] });
    const guild = guildsIn(THEBES)[0] ?? addGuild(THEBES, trade);
    guild.trade = trade;
    guild.how = "thriving";
    const side = guildsBySide().south === guild ? "south" : "north";
    const scene = toTheSigns();
    const inside = scene.opts.find(({ at }) => at === side).f();
    assert.equal(inside.text, QUARTERS[trade].thriving);
    const order = { ...QUARTERS[trade].order, t: QUARTERS[trade].order.t.replace("{god}", "Amun") };
    say(inside, order.t);
    for (const thing in order.cost) {
      if (thing in RICH) {
        assert.ok(state[thing] < RICH[thing], trade + " costs " + thing);
      }
    }
    assert.ok(thebesLook().quarters[side].done);
    const again = scene.opts.find(({ at }) => at === side).f();
    assert.equal(again.text, QUARTERS[trade].after);
    assert.equal(choice(again, order.t), undefined);
    state.reign++;
    assert.ok(!thebesLook().quarters[side].done);
  }
});

test("a week in the street: bread, a well, a quarrel and a child, and she comes to court when she has grown", () => {
  let scene = say(toTheSigns(), "Where people live");
  assert.equal(scene.signs, "street");
  assert.deepEqual(
    scene.opts.filter(({ at }) => at).map(({ at }) => at),
    ["bread", "well", "fight", "child"],
  );
  const at = (place) => scene.opts.find((option) => option.at === place).f();
  const back = (now) => {
    while (!now.opts.some((option) => option.at === "well")) {
      now = now.opts.at(-1).f();
    }
    return now;
  };
  scene = back(at("bread"));
  assert.equal(scene.signs, "street");
  const child = at("child");
  scene = back(child.opts.find(({ t }) => /pen/.test(t)).f());
  assert.equal(state.thebes.home.child, "pen");
  const due = stillToCome().find(({ name }) => name === "thebes-girl");
  assert.ok(due.facts.heir && due.at - matterStore().month >= 96);
  state.reign++;
  state.year += 10;
  state.king = { ...state.king, n: "Somebody else", from: "heir" };
  matterStore().month = due.at;
  state.q = [];
  laterPassesMonth(false);
  assert.match(state.q.at(-1).text, /your father/);
  assert.ok(thebesLook().home.grown);
});

test("an older save with nothing about Thebes in it still opens", () => {
  delete state.thebes;
  const look = thebesLook();
  assert.equal(look.city, "day");
  assert.equal(look.street, "waiting");
  assert.ok(look.bins >= 0 && look.bins <= 6);
  assert.ok(goTo(visitCity(THEBES), "market").text);
});

test("random stays in Thebes never get stuck, and never show an unfilled word", () => {
  for (let count = 0; count < 500; count++) {
    if (count % 10 === 0) {
      newGame();
      Object.assign(state, count % 20 ? RICH : { grain: 3, gold: 1 });
      if (count % 30 === 0) {
        addGuild(THEBES, Object.keys(TRADES)[(count / 10) % 14]);
      }
    }
    state.q = [];
    state.aud = 4;
    state.turn++;
    let scene = visitCity(THEBES);
    for (let step = 0; scene?.text; step++) {
      assert.ok(step < 600, "never ends");
      const shown = JSON.stringify([scene.text, scene.opts?.map(({ t, sub, sign }) => [t, sub, sign])]);
      assert.doesNotMatch(shown, /[{}]|undefined|NaN/);
      thebesLook();
      const options = (scene.opts || []).filter((option) => !option.ok || option.ok());
      if (!options.length) {
        break;
      }
      const answer = options[Math.floor(Math.random() * options.length)].f();
      scene = answer && { who: scene.who, ...answer };
    }
    for (const thing of ["grain", "gold", "stone"]) {
      assert.ok(state[thing] >= 0, thing);
    }
  }
});
