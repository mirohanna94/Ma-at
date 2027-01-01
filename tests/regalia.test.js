// The pharaoh's colour and the crowns: what the extra gold buys, who hangs up the colour, and breaking up the crowns for bread.
import { test } from "node:test";
import assert from "node:assert/strict";
import { access } from "node:fs/promises";

let dice = 23;
Math.random = () => (dice = (dice * 16807) % 2147483647) / 2147483647;

const { newGame } = await import("../src/rules/new-game.js");
const { beginTowns } = await import("../src/rules/towns.js");
const { cityCrews } = await import("../src/rules/city-crews.js");
const guilds = await import("../src/guilds/guilds.js");
const { passSeason } = await import("../src/rules/season.js");
const store = await import("../src/regalia/store.js");
const season = await import("../src/regalia/season.js");
const scenes = await import("../src/regalia/scenes.js");
const text = await import("../src/regalia/text.js");
const { askWhoGoesHungry } = await import("../src/rules/hunger.js");
const { carvedFace, crownedFace, CROWNED, EVERY_FACE } = await import("../src/art/forty-faces.js");
const { findPerson } = await import("../src/rules/people-lookup.js");
const stateModule = await import("../src/rules/state.js");
const now = () => stateModule.state;

function start() {
  newGame();
  beginTowns();
  cityCrews();
  Object.assign(now(), { q: [], gold: 40, grain: 200, wine: 40, linen: 30, stone: 30, season: 1, turn: 30 });
  now().childhood = null;
  now().cities.forEach((city) => Object.assign(city, { folk: 55, you: 55 }));
  const crew = cityCrews().find((one) => one.city === 1);
  crew.men = 200;
  return guilds.makeGuildOf(crew, "artists");
}

/** Goes through everything that a scene can say, and gives back the texts. */
function hear(scene, depth = 0) {
  assert.ok(scene.text, "somebody says nothing");
  assert.doesNotMatch(scene.text, /undefined|\{|—/, scene.text);
  assert.ok(scene.who === "vizier" || findPerson(scene.who), scene.who);
  for (const option of scene.opts || []) {
    assert.doesNotMatch(option.t + (option.sub || ""), /undefined|\{|—/);
    if (option.asking && depth < 1) {
      hear(option.f(), depth + 1);
    }
  }
  return scene;
}
/** Settles which two palettes this pharaoh is shown. */
const offer = (...two) => (store.regalia().offer = { reign: now().reign, two });
const choose = (scene, words) => {
  const option = scene.opts.find((one) => one.t.startsWith(words));
  assert.ok(option && (!option.ok || option.ok()), words);
  return hear(option.f());
};

test("extra gold is taken once a year, and not again for changing your mind", () => {
  start();
  season.giveExtra("painters", true);
  assert.equal(now().gold, 39);
  season.giveExtra("painters", false);
  assert.ok(!store.isPaid("painters"));
  season.giveExtra("painters", true);
  assert.equal(now().gold, 39);
  now().year++;
  now().season = 0;
  now().gold = 0;
  season.regaliaPassesSeason();
  assert.ok(!store.isPaid("painters"), "nobody works for nothing");
});

test("the painter comes after three seasons, and the palace and a city that loves you take the colour", () => {
  start();
  offer("palace", "geese");
  season.giveExtra("painters", true);
  for (let i = 0; i < 2; i++) {
    now().turn++;
    season.regaliaPassesSeason();
    assert.equal(now().q.length, 0);
  }
  now().turn++;
  season.regaliaPassesSeason();
  const [scene] = now().q;
  choose(hear(scene), "The one with the spirals");
  assert.equal(store.ownColour(), "palace");
  now().cities[3].you = 80;
  season.regaliaPassesSeason();
  assert.deepEqual(store.cityColour(3), { is: "palace", reign: now().reign });
  assert.equal(now().cities.filter((city) => city.colour).length, 1);
  // The next pharaoh walks past the old colour, and the city keeps it until it loves them too.
  now().reign++;
  offer("geese", "tent");
  now().q = [];
  now().cities[3].you = 30;
  now().turn += 10;
  season.regaliaPassesSeason();
  assert.equal(store.ownColour(), undefined);
  assert.equal(store.palaceColour(), "palace");
  assert.equal(store.cityColour(3).is, "palace");
  const again = hear(now().q[0]);
  assert.match(again.text, /the old palace/);
  choose(again, "The one with the geese");
  now().cities[3].you = 80;
  season.regaliaPassesSeason();
  assert.equal(store.cityColour(3).is, "geese");
  now().cities[3].you = 20;
  season.regaliaPassesSeason();
  assert.equal(store.cityColour(3), undefined);
});

test("a pharaoh without painters has it done plainly, and paid painters do it again", () => {
  start();
  delete now().regalia;
  offer("geese", "feathers");
  const pass = (seasons = 1) => {
    for (let i = 0; i < seasons; i++) {
      now().turn++;
      now().gold = 40;
      season.regaliaPassesSeason();
    }
  };
  pass(2);
  assert.equal(now().q.length, 0);
  pass();
  choose(hear(now().q[0]), "The one with the geese");
  assert.equal(store.palaceLook(), "geese-plain");
  now().q = [];
  now().cities[3].you = 80;
  pass(8);
  assert.equal(store.lookOf(store.cityColour(3)), "geese-plain");
  assert.equal(now().q.length, 0, "nobody asks twice");
  season.giveExtra("painters", true);
  pass(3);
  const scene = hear(now().q[0]);
  assert.equal(scene.text, text.PAINTER.sawIt);
  choose(scene, "Do it again");
  assert.equal(store.palaceLook(), "geese");
  pass();
  assert.equal(store.lookOf(store.cityColour(3)), "geese");
  // Another one likes it as it is.
  season.chooseColour("tomb", true);
  now().q = [];
  pass();
  choose(hear(now().q[0]), "I like it as it is");
  now().q = [];
  pass(9);
  assert.equal(now().q.length, 0);
  assert.equal(store.palaceLook(), "tomb-plain");
  // And whoever comes after them is asked by the house painter again, and has to choose something new.
  now().reign++;
  now().q = [];
  season.giveExtra("painters", false);
  pass(3);
  const last = hear(now().q[0]);
  assert.equal(last.opts.filter((one) => !one.asking).length, 2);
  hear(last.opts.find((one) => !one.asking).f());
  assert.notEqual(store.palaceColour(), "tomb");
  assert.ok(store.isPlain());
});

test("who the pharaoh is decides which two are offered, and never the last one's", () => {
  start();
  const seen = new Set();
  for (let reign = 1; reign <= 60; reign++) {
    now().reign = reign;
    now().king.tr = now().king.tr.map(() => Math.floor(Math.random() * 4));
    const last = store.palaceColour();
    const two = store.offered();
    assert.equal(new Set(two).size, 2);
    assert.ok(!two.includes(last), "the same as the last pharaoh");
    assert.deepEqual(store.offered(), two, "the two stay the same for a reign");
    season.chooseColour(two[reign % 2]);
    assert.deepEqual(store.offered(), two);
    two.forEach((name) => seen.add(name));
  }
  assert.equal(seen.size, 10, "every palette turns up sooner or later");
  for (const name of Object.keys(store.COLOURS)) {
    assert.ok(text.COLOUR_NAMES[name] && text.PAINTER.boards[name] && text.HOUSE_PAINTER.answers[name], name);
  }
  // A brave pharaoh who is ordinary otherwise sees the old boats.
  delete now().regalia;
  now().king.tr = [0, 1, 2, 1, 2];
  assert.ok(store.offered().includes("boats"));
});

test("a colour that was chosen before there were palettes becomes one", () => {
  start();
  now().regalia = { ...store.regalia(), colour: { is: "purple", reign: now().reign } };
  now().cities[3].colour = { is: "green", reign: now().reign };
  assert.equal(store.ownColour(), "palace");
  assert.equal(store.cityColour(3).is, "geese");
  for (const old of ["blue", "green", "red", "yellow", "purple"]) {
    assert.ok(store.paletteOf(old));
  }
});

test("every crown can be asked for, made and paid for", () => {
  start();
  store.regalia();
  for (const kind of ["vulture", "blue", "circlet", "double"]) {
    assert.equal(season.nextCrown(), kind);
    const gold = now().gold;
    choose(hear(scenes.jewellerComes(kind)), "Make it");
    assert.equal(now().gold, gold - store.CROWNS[kind].costs);
    const due = now().later.due.find((one) => one.name === "crown-is-finished");
    assert.ok(due);
    now().later.due = [];
    scenes.crownIsMade(kind);
  }
  assert.equal(season.nextCrown(), undefined);
  assert.ok(store.wearsCrown("queen"));
  assert.ok(!store.wearsCrown("vizier"));
});

test("the crowns can feed people when there isn't enough gold, and their stands stay empty", () => {
  start();
  ["vulture", "blue"].forEach(scenes.crownIsMade);
  now().gold = 1;
  askWhoGoesHungry(12);
  const wall = now().q.at(-1);
  assert.ok(!wall.canBuy());
  hear(wall.crowns.f());
  assert.equal(now().gold, 4, "the two that were there before are melted with them");
  assert.equal(store.crownsLeft().length, 0);
  assert.equal(store.crowns().length, 4);
  assert.ok(!store.wearsCrown("queen"));
  now().gold = 30;
  scenes.crownIsMade("blue");
  askWhoGoesHungry(12);
  assert.equal(now().q.at(-1).crowns, null, "nobody asks for them while there is gold");
});

test("seasons pass with both halves at work", () => {
  start();
  season.giveExtra("painters", true);
  season.giveExtra("jewellers", true);
  for (let i = 0; i < 12; i++) {
    now().q = [];
    now().gold = 30;
    now().grain = 200;
    passSeason();
  }
  assert.ok(store.regalia().done.painters > 3);
});

test("every face that a wife can have is there with the crown", async () => {
  for (const face of CROWNED) {
    for (const mood of ["calm", "pleased", "angry", "afraid", "hurt"]) {
      for (const paint of EVERY_FACE[face]) {
        await access(new URL(`../public/faces/crowned-${face}-${mood}-${paint}.webp`, import.meta.url));
      }
    }
  }
  const lady = { n: "Tentamun", look: { hat: "queen" }, f: 1 };
  assert.equal(
    crownedFace("queen", lady, "calm"),
    carvedFace("queen", lady, "calm").replace("faces/", "faces/crowned-"),
  );
});

test("an old crown can be worn, and somebody knows that it isn't new", () => {
  start();
  assert.deepEqual(
    store.crowns().map(({ from }) => from),
    ["nobody", "father"],
  );
  scenes.putOn(2);
  assert.equal(store.crownOn("king").kind, "double");
  for (const answer of ["Tell them whose", "Tell them that I had", "Don’t"]) {
    delete store.crownById(2).told;
    now().q = [];
    scenes.askAboutOldCrown();
    choose(hear(now().q.at(-1)), answer);
    scenes.askAboutOldCrown();
    assert.equal(now().q.length, 1, "the vizier asks once");
  }
  assert.ok(now().later.due.some(({ name }) => name === "knows-the-old-crown"));
  now().gold = 1;
  now().q = [];
  store.crownById(2).told = 0;
  choose(hear(scenes.jewellerComes("vulture")), "There’s no gold");
  assert.equal(now().q.length, 1);
});

test("a daughter keeps her circlet, and the crowns of another reign stay where they are", () => {
  start();
  const child = Object.assign(now().kids[0], { n: "Henutmire", f: 1, age: 9 });
  const crown = scenes.crownIsMade("circlet");
  scenes.giveToDaughter(crown.id, child);
  assert.equal(store.crownOn("kid1", "Henutmire").kind, "circlet");
  now().reign++;
  assert.equal(store.crownOn("kin1", "Henutmire").kind, "circlet");
  scenes.crownIsMade("circlet");
  assert.equal(store.crowns().length, 4);
  scenes.putOn(1);
  now().reign++;
  assert.equal(store.crownOn("king"), undefined, "the next pharaoh chooses again");
});

test("the crowns of one reign look alike, and those of the next one don't", async () => {
  start();
  now().king.tr = [0, 1, 1, 1, 1];
  const [first, second] = [scenes.crownIsMade("blue"), scenes.crownIsMade("double")];
  assert.equal(first.taste, "soldier");
  assert.equal(second.taste, "soldier");
  now().reign++;
  assert.notEqual(scenes.crownIsMade("blue").taste, "soldier");
  for (const taste of store.TASTES) {
    assert.ok(text.ROOM.tastes[taste]);
    for (const kind of ["blue", "double", "circlet"]) {
      await access(new URL(`../public/faces/crown-${kind}-${taste}.webp`, import.meta.url));
    }
  }
});
