// Checks that people grow old, die, are sent away and replaced, and that a taster dies in the king's place.
import { beforeEach, test } from "node:test";
import assert from "node:assert/strict";

let dice = 1;
Math.random = () => (dice = (dice * 16807) % 2147483647) / 2147483647;

const { newGame } = await import("../src/rules/new-game.js");
const characters = await import("../src/rules/characters.js");
const feelings = await import("../src/rules/feelings.js");
const taster = await import("../src/rules/taster.js");
const stateModule = await import("../src/rules/state.js");
const { nameOfPost } = await import("../src/rules/people-names.js");
const { visit } = await import("../src/events/audiences.js");
const { CHARACTERS } = await import("../src/text/characters.js");
const now = () => stateModule.state;

beforeEach(() => {
  dice = 7919;
  newGame();
  now().q = [];
  now().gold = 20;
});

const choose = (scene, words) => {
  const option = scene.opts.find((item) => item.t.includes(words));
  assert.ok(option, "no option with: " + words);
  return option.f();
};

test("the same job goes to different kinds of people", () => {
  const kinds = new Set();
  for (let count = 0; count < 60; count++) {
    characters.newHolder("priest");
    kinds.add(now().pers.priest.kind);
  }
  assert.equal(kinds.size, Object.keys(CHARACTERS).length);
});

test("people grow old and die during a reign, and not all together", () => {
  let deaths = 0;
  for (let year = 0; year < 30; year++) {
    const before = characters.POSTS.map(nameOfPost);
    characters.deathsThisYear();
    const changed = characters.POSTS.filter((post, index) => nameOfPost(post) !== before[index]);
    assert.ok(changed.length <= 1);
    deaths += changed.length;
  }
  assert.ok(deaths >= 3);
  assert.equal(now().reign, 1);
});

for (const post of ["priest", "general", "governor", "vizier", "eyes", "scribe", "doctor"]) {
  for (const words of ["dismissed", "leave Egypt", "put to death"]) {
    test(`the ${post} can be replaced: ${words}`, () => {
      const nameNow = () => (post === "doctor" ? now().doc.n : nameOfPost(post));
      const before = nameNow();
      const deaths = now().deeds.filter((deed) => deed.k === "kill").length;
      now().aud = 3;
      const ask = choose(visit(post), "somebody else to have your place");
      const fates = choose(ask, "nothing wrong");
      const three = choose(choose(fates, words), "decided");
      const met = three.opts[0].f();
      choose(met, "place is yours");
      assert.notEqual(nameNow(), before);
      assert.ok(three.opts[0].t.includes(nameNow()));
      const killed = now().deeds.filter((deed) => deed.k === "kill").length - deaths;
      assert.equal(killed, words === "put to death" ? 1 : 0);
    });
  }
}

test("whoever comes next doesn't remember what the last one did", () => {
  feelings.doDeed("You emptied the temple", { gods: -3 });
  assert.ok(feelings.memoriesOf("priests").length);
  characters.newHolder("priest");
  assert.equal(feelings.memoriesOf("priests").length, 0);
});

test("the leader of a city can be replaced", () => {
  const before = now().cities[3].noble.n;
  const ask = characters.sendNobleAwayOption(3).f();
  choose(choose(ask, "leave Egypt"), "comes after you");
  assert.notEqual(now().cities[3].noble.n, before);
});

test("officials in older saves have no kind or age, and still work", () => {
  for (const post in now().pers) {
    now().pers[post] = { honest: 0.5, greed: 0.5 };
  }
  now().cities.forEach((city) => {
    delete city.noble.kind;
    delete city.noble.age;
  });
  feelings.doDeed("You fed the villages", { bread: 2 });
  feelings.followPerson("priests");
  feelings.followPerson("city2");
  characters.deathsThisYear();
  assert.ok(now().pers.priest.age > 40);
});

test("a taster dies of the poison, and the king doesn't", () => {
  now().fac.priests.plot = 100;
  now().taster = { n: "Nebi" };
  assert.equal(taster.tasterDiesInstead("priests"), true);
  assert.equal(now().taster, null);
  assert.ok(now().fac.priests.plot < 100);
  const scene = now().q.at(-1);
  assert.match(scene.text, /Nebi/);
  assert.doesNotMatch(scene.text, /priest|\{/);
  choose(scene, "Kill everyone");
  assert.ok(now().deeds.some((deed) => deed.k === "false"));
});

test("a taster is no use against swords, or once dead", () => {
  now().taster = { n: "Nebi" };
  assert.equal(taster.tasterDiesInstead("army"), false);
  now().taster = null;
  assert.equal(taster.tasterDiesInstead("priests"), false);
});

test("the vizier only finds a taster once there are signs of a plot, and people like the king less", () => {
  const [hire] = taster.tasterOptions();
  assert.equal(hire.ok(), false);
  now().fac.gov.clue = 1;
  assert.equal(hire.ok(), true);
  hire.f();
  const before = feelings.loyaltyOf("army");
  taster.tasterPassesSeason();
  assert.ok(feelings.loyaltyOf("army") < before);
});

const accuse = (post, { plot, honest }) => {
  now().fac.priests.plot = plot;
  now().pers[post].honest = honest;
  return choose(characters.sendAwayOption(post).f(), "working against me");
};

test("somebody honest who is plotting admits it, and can be forgiven", () => {
  const scene = accuse("priest", { plot: 60, honest: 0.9 });
  assert.match(scene.text, /won’t lie to you/);
  const { n: name } = now().court.priest || { n: nameOfPost("priest") };
  choose(scene, "keep your place");
  assert.equal(nameOfPost("priest"), name);
  assert.ok(now().fac.priests.plot < 30);
});

test("a search never finds letters in the house of somebody innocent", () => {
  for (let count = 0; count < 20; count++) {
    const scene = choose(accuse("priest", { plot: 0, honest: 0.9 }), "searched");
    assert.match(scene.text, /found nothing/);
    assert.equal(scene.opts.length, 4);
  }
});

test("a liar who is plotting denies it, and a search often finds the letters", () => {
  let found = 0;
  for (let count = 0; count < 20; count++) {
    const scene = accuse("priest", { plot: 60, honest: 0.1 });
    assert.match(scene.text, /a dozen friends/);
    found += /aren’t mine/.test(choose(scene, "searched").text) ? 1 : 0;
  }
  assert.ok(found > 5 && found < 20);
});
