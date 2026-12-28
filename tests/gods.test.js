// Checks how cities keep or lose their gods, and that every scene about it can be played to every end.
import { beforeEach, test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

let dice = 1;
Math.random = () => (dice = (dice * 16807) % 2147483647) / 2147483647;

const { newGame } = await import("../src/rules/new-game.js");
const scenes = await import("../src/gods/scenes.js");
const faithRules = await import("../src/gods/faith.js");
const { visitTemple, godOf, priestOf } = await import("../src/rules/temples.js");
const { heirMeetsStatue } = await import("../src/gods/statue-later.js");
const { chance, laterPassesMonth } = await import("../src/rules/later.js");
const { matterStore } = await import("../src/matters/tools.js");
const { findPerson } = await import("../src/rules/people-lookup.js");
const { COURT } = await import("../src/text/people.js");
Object.assign(chance, { begins: 1, goesOn: 1 }); // nothing here is left to chance
const stateModule = await import("../src/rules/state.js");
const now = () => stateModule.state;

const SAIS = 5;
const EDFU = 7;
const heard = new Set(); // the stories that came back in these tests
const MOODS = ["pleased", "calm", "hurt", "afraid", "angry"];

function begin(priest = [1, 1, 1, 1, 1], newcomers = [1, 1, 1, 1, 1]) {
  newGame();
  Object.assign(now(), { q: [], grain: 90, gold: 40, stone: 40, wine: 9, turn: 9 });
  now().kids[0].age = 12;
  const { cities } = faithRules.faith();
  cities[SAIS].tr = [...priest];
  cities[EDFU].tr = [...newcomers];
  cities[SAIS].came = { from: EDFU, share: 30, told: 2 };
}

beforeEach(() => {
  dice = 7919;
  begin();
});

function check(scene) {
  assert.ok(MOODS.includes(scene.mood), "no mood for: " + scene.text);
  assert.doesNotMatch(scene.text, /undefined|NaN|\[object|[{}]|—|'/);
  if (scene.who) {
    assert.ok(
      COURT[scene.who] || /^(folk|noble\d|kid\d+)$/.test(scene.who) || findPerson(scene.who),
      "nobody called " + scene.who,
    );
  }
  for (const option of scene.opts || []) {
    assert.doesNotMatch(option.t + (option.sub || ""), /undefined|[{}]|—|'/);
  }
  assert.ok((scene.opts || []).length <= 7, "too many choices for a phone: " + scene.text);
}

const pickFrom = (scene, words) => {
  const option = scene.opts.find((item) => item.t.includes(words));
  assert.ok(option, "no answer with: " + words + " in " + scene.opts.map((item) => item.t).join(" | "));
  return option.f();
};

// Asks everything there is to ask, and comes to the decision.
function askEverything(scene) {
  for (let count = 0; count < 30; count++) {
    check(scene);
    const { opts } = scene;
    const more = opts.find((option) => !option.t.startsWith("I’m ready"));
    if (!more) {
      return opts[0].f();
    }
    scene = more.f();
  }
  throw new Error("The questions never end");
}

function nextStory() {
  now().q = [];
  now().later?.due.forEach(({ name }) => heard.add(name));
  for (let month = 0; month < 12; month++) {
    now().later = now().later && JSON.parse(JSON.stringify(now().later));
    matterStore().month++;
    laterPassesMonth(false);
    if (now().q.length) {
      return now().q.shift();
    }
  }
  return null;
}

// Follows the first answer, then the second and so on, through everything that comes of it.
function follow(scene, choices) {
  let step = 0;
  while (scene) {
    while (scene) {
      check(scene);
      assert.ok(!scene.opts || scene.opts.some((option) => !option.ok || option.ok()));
      const { opts = [] } = scene;
      scene = opts.length ? opts[Math.floor(choices / 3 ** step++) % opts.length].f() : null;
    }
    scene = nextStory();
  }
}

const NATURES = [
  [0, 0, 0, 0, 0],
  [3, 3, 3, 3, 3],
  [0, 3, 0, 3, 3],
  [0, 2, 2, 1, 2], // gives nothing away
];
const KINDS = {
  statue: [(truth) => scenes.startStatue(SAIS, truth), ["fell", "own", "rival", "hungry"]],
  priest0: [(truth) => scenes.startBadPriest(SAIS, truth, "grain"), ["guilty", "framed", "hiding"]],
  priest1: [(truth) => scenes.startBadPriest(SAIS, truth, "oracle"), ["guilty", "framed", "hiding"]],
  priest2: [(truth) => scenes.startBadPriest(SAIS, truth, "house"), ["guilty", "framed", "hiding"]],
  asking: [(truth) => scenes.startAsking(SAIS, truth), ["love", "bread", "fear"]],
};

for (const kind in KINDS) {
  test(`${kind}: every truth, priest and decision has words, now and months later`, () => {
    const [start, truths] = KINDS[kind];
    for (const truth of truths) {
      for (const nature of NATURES) {
        begin(nature, nature);
        const ways = askEverything(start(truth)).opts.length;
        for (let way = 0; way < ways; way++) {
          for (let choices = 0; choices < 81; choices += 5) {
            begin(nature, nature);
            const decision = askEverything(start(truth));
            check(decision);
            assert.equal(decision.opts.length, ways);
            follow(decision.opts[way].f(), choices);
          }
        }
      }
    }
  });
}

test("you can decide without asking anything", () => {
  const scene = pickFrom(scenes.startStatue(SAIS, "hungry"), "I’m ready");
  assert.ok(!scene.opts.some((option) => /first name|nineteen/.test(option.t)));
  const again = pickFrom(scene, "There’s more");
  check(again);
});

test("a statue that angry people broke is broken again, if nobody asked why", () => {
  pickFrom(pickFrom(scenes.startStatue(SAIS, "hungry"), "I’m ready"), "its gold");
  let scene = nextStory();
  pickFrom(scene, "Keep what’s left");
  scene = nextStory();
  assert.match(scene.text, /down again/);
});

test("your name on the statue waits for the next pharaoh, and theirs for the one after", () => {
  pickFrom(pickFrom(scenes.startStatue(SAIS, "fell"), "I’m ready"), "my name");
  const first = now().king.n;
  assert.equal(heirMeetsStatue(), null);
  now().reign = 2;
  now().king = { ...now().king, n: "Second" };
  const scene = heirMeetsStatue();
  assert.ok(scene.text.includes(first));
  pickFrom(scene, "my turn");
  assert.equal(heirMeetsStatue(), null);
  now().reign = 3;
  assert.ok(heirMeetsStatue().text.includes("Second"));
  pickFrom(heirMeetsStatue() || scene, "Take all of us off");
  now().reign = 4;
  assert.equal(heirMeetsStatue(), null);
});

test("a city that turns has a new god and a new priest, and the old priest keeps their face", () => {
  const before = priestOf(SAIS).n;
  assert.equal(godOf(SAIS).g, "Neith");
  pickFrom(pickFrom(scenes.startAsking(SAIS, "love"), "I’m ready"), "have the temple");
  assert.equal(godOf(SAIS).g, "Horus");
  assert.notEqual(priestOf(SAIS).n, before);
  assert.equal(findPerson(nextStory().who).n, before);
  assert.match(visitTemple(SAIS).text, /Pharaoh/);
});

test("a kind priest who is looked after keeps a city, and a cruel one who isn’t loses it", () => {
  const after = (nature, god) => {
    begin(nature);
    faithRules.faithOf(SAIS).came = { from: EDFU, share: 10, told: 2 };
    for (let season = 0; season < 20; season++) {
      now().cities[SAIS].god = god;
      faithRules.faithPassSeason();
    }
    return faithRules.faithOf(SAIS).came?.share ?? 0;
  };
  assert.ok(after([1, 0, 1, 0, 0], 70) < 10);
  assert.ok(after([1, 3, 1, 3, 3], 20) > faithRules.WON);
});

test("temples dislike each other for their priests, for a city being won over, and not at all under one god", () => {
  const { cities } = faithRules.faith();
  const dislike = () => faithRules.templesDislike(SAIS, EDFU);
  cities[SAIS].came = null;
  assert.equal(dislike(), 0);
  cities[SAIS].tr = [1, 3, 1, 3, 1];
  cities[EDFU].tr = [1, 0, 1, 0, 1];
  const apart = dislike();
  assert.ok(apart > 0.6);
  assert.equal(apart, faithRules.templesDislike(EDFU, SAIS));
  cities[EDFU].tr = [1, 2, 1, 2, 1];
  const before = dislike();
  cities[SAIS].came = { from: EDFU, share: 20, told: 0 };
  assert.ok(dislike() > before + 0.3);
  cities[SAIS].god = EDFU;
  assert.equal(dislike(), 0);
});

test("Amun is never pushed out of Waset", () => {
  for (let season = 0; season < 400; season++) {
    faithRules.faithPassSeason();
    assert.equal(faithRules.faithOf(faithRules.THEBES).came, null);
  }
});

test("asking in a temple tells you who is winning people over, and lets you answer", () => {
  begin([1, 3, 1, 3, 3]);
  const scene = pickFrom(visitTemple(SAIS), "Do many people");
  check(scene);
  assert.match(scene.text, /Djeba/);
  const promise = pickFrom(scene, "What do they promise");
  check(promise);
  pickFrom(promise, "sent home");
  assert.equal(faithRules.faithOf(SAIS).came, null);
  check(pickFrom(pickFrom(visitTemple(SAIS), "Do many people"), "hard on them"));
});

test("older saves get a god for every city", () => {
  delete now().faith;
  assert.equal(godOf(SAIS).g, "Neith");
  faithRules.faithPassSeason();
  assert.equal(now().faith.cities.length, now().cities.length);
});

test("every story that comes back was heard in these tests", () => {
  const told = ["statue-later", "priest-later"].map((name) =>
    readFileSync(new URL("../src/gods/" + name + ".js", import.meta.url), "utf8"),
  );
  const names = told.flatMap((text) => [...text.matchAll(/^ {2}"([a-z-]+)": /gm)].map((match) => match[1]));
  assert.ok(names.length > 25);
  for (const name of names) {
    assert.ok(heard.has(name), name + " is never asked for");
  }
});
