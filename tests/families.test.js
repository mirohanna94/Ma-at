// Checks the scroll of families: who is related, what the court knows of it, and what it changes.
import { beforeEach, test } from "node:test";
import assert from "node:assert/strict";

let dice = 1;
Math.random = () => (dice = (dice * 16807) % 2147483647) / 2147483647;

const { newGame } = await import("../src/rules/new-game.js");
const { newHolder, newNoble, sendAwayOption } = await import("../src/rules/characters.js");
const { visit } = await import("../src/events/audiences.js");
const { chance } = await import("../src/rules/later.js");
const { mattersPassMonth } = await import("../src/matters/matters.js");
const { chooseSuccessor } = await import("../src/rules/successors.js");
const { startRandomReign } = await import("../src/rules/random-reign.js");
const { formerly } = await import("../src/rules/people-names.js");
const { COURT } = await import("../src/text/people.js");
const { FAMILY_NAMES, REASONS } = await import("../src/families/text.js");
const { layOutTree } = await import("../src/families/layout.js");
const families = await import("../src/families/families.js");
const kinship = await import("../src/families/kinship.js");
const stateModule = await import("../src/rules/state.js");
const now = () => stateModule.state;
const scroll = () => families.familiesNow();

function start(seed = 7919) {
  dice = seed;
  newGame();
  now().q = [];
  return scroll();
}
beforeEach(() => {
  Object.assign(chance, { begins: 1, goesOn: 1 });
  start();
});

const choose = (scene, words) => {
  const option = scene.opts.find((item) => item.t.includes(words));
  assert.ok(option, "no option with: " + words + " in " + scene.opts.map((item) => item.t));
  return option.f();
};

// Makes the commander the warm cousin of the leader of Edfu, with nobody else in the way.
function commanderAndEdfu(more = {}) {
  let found;
  for (let seed = 1; !found; seed++) {
    const { ties, holders } = start(seed * 104729);
    found = ties.find((tie) => tie.a === holders.general && /^city/.test(families.holderKey(tie.b)));
    scroll().ties = found ? [found] : ties;
  }
  delete found.cold;
  delete found.known;
  Object.assign(found, more);
  return { tie: found, city: +families.holderKey(found.b).slice(4) };
}

test("a new game has families, known and hidden, and one links the court to a city in secret", () => {
  for (let seed = 1; seed < 60; seed++) {
    const { ties, holders } = start(seed * 7919);
    assert.ok(ties.length >= 4, "only " + ties.length);
    assert.ok(ties.some((tie) => tie.known) && ties.some((tie) => !tie.known));
    const secret = ties.find(
      (tie) =>
        !tie.known && !tie.cold && ["priest", "general", "governor"].includes(families.holderKey(tie.a)),
    );
    assert.ok(secret && /^city/.test(families.holderKey(secret.b)));
    for (const tie of ties) {
      assert.match(kinship.howRelated(tie), /^[^{}]+\.$/);
      assert.doesNotMatch(kinship.howRelated(tie), /undefined/);
    }
    assert.ok(Object.values(holders).every((id) => families.personById(id)));
  }
});

test("the families throw none of the game's own dice", () => {
  dice = 42;
  newGame();
  const before = dice;
  scroll();
  assert.equal(dice, before);
});

test("the scroll shows a known relative, and nothing of a hidden one but the space", () => {
  const { tie } = commanderAndEdfu();
  const shown = () => families.treeAround(tie.a).map(({ id }) => id);
  assert.ok(!shown().includes(tie.b));
  assert.ok(families.hasGap(tie.a));
  families.writeDown(tie);
  assert.ok(shown().includes(tie.b));
  assert.ok(!families.hasGap(tie.a));
});

test("what you do to somebody reaches the family, and a hidden family doesn't say why", () => {
  const { city } = commanderAndEdfu();
  const { bond } = now().cities[city];
  const name = now().court.general?.n || COURT.general.n;
  kinship.familyHears("general", "execute");
  newHolder("general");
  assert.ok(now().cities[city].bond < bond - 5);
  assert.match(now().log[0].t, /in mourning/);
  assert.ok(!now().log[0].t.includes(name));
  scroll();
  let scene;
  for (let month = 0; month < 4 && !scene; month++) {
    mattersPassMonth();
    scene = now().q.find((item) => item.text.includes("I’d like to take him home"));
  }
  assert.ok(scene, "nobody came for the body");
  assert.equal(scene.who, "noble" + city);
  assert.ok(scene.text.includes(formerly(name)));
  assert.match(choose(scene, "Take him home").text, /let us have him back/);
});

test("a relative who hates them doesn't mind", () => {
  const { city } = commanderAndEdfu({ known: 1, cold: 1 });
  const { bond } = now().cities[city];
  kinship.familyHears("general", "exile");
  assert.ok(now().cities[city].bond > bond);
});

test("sending somebody away at court tells the family", () => {
  const { city } = commanderAndEdfu({ known: 1 });
  now().armies = undefined;
  const { bond } = now().cities[city];
  let scene = sendAwayOption("general").f();
  scene = choose(scene, "done nothing wrong");
  scene = choose(scene, "leave Egypt");
  choose(scene, "decided");
  assert.ok(now().cities[city].bond < bond);
});

test("for one gold the scribes find out who it is", () => {
  const { tie } = commanderAndEdfu();
  families.askAbout(tie.a);
  kinship.familiesPassSeason();
  assert.ok(tie.known);
  const scene = now().q.at(-1);
  assert.equal(scene.who, "scribe");
  assert.doesNotMatch(scene.text, /[{}]/);
  assert.equal(families.askingAbout(), null);
});

test("you can speak to them about it once, and it comes back", () => {
  const { tie, city } = commanderAndEdfu({ known: 1, secret: 1 });
  const [option, ...others] = kinship.familyOptions("general");
  assert.equal(others.length, 0);
  assert.match(option.t, /You never told me/);
  const letters = choose(option.f(), "write to each other");
  now().fac.army.L = 80;
  choose(letters, "well treated");
  assert.equal(kinship.familyOptions("general").length, 0);
  const { bond } = now().cities[city];
  let scene;
  for (let month = 0; month < 4 && !scene; month++) {
    mattersPassMonth();
    scene = now().q.find((item) => item.text.includes("I’ve had an answer from"));
  }
  assert.ok(scene);
  assert.ok(now().cities[city].bond > bond);
  assert.ok(tie.said);
});

test("a feast can end a quarrel", () => {
  const { tie } = commanderAndEdfu({ known: 1, cold: 1 });
  now().gold = 5;
  choose(kinship.familyOptions("general")[0].f(), "Make peace");
  for (let month = 0; month < 5; month++) {
    mattersPassMonth();
  }
  assert.ok(!tie.cold);
  assert.equal(now().gold, 3);
});

test("a dishonest spymaster covers for his own family, and an honest one tells you", () => {
  let made;
  for (let seed = 1; !made; seed++) {
    const { ties, holders } = start(seed * 104729);
    made = ties.find(
      (tie) => [tie.a, tie.b].includes(holders.eyes) && [tie.a, tie.b].includes(holders.general),
    );
  }
  delete made.cold;
  delete made.known;
  now().fac.army.plot = 60;
  for (const [honest, lies] of [
    [0.1, true],
    [0.9, false],
  ]) {
    now().pers.eyes.honest = honest;
    now().seen = {};
    now().aud = 4;
    now().fac.army.exposed = 0;
    const answer = choose(visit("eyes"), "Watch the commander");
    assert.equal(now().fac.army.exposed, lies ? 0 : 1);
    assert.equal(!!made.known, !lies);
    assert.doesNotMatch(answer.text, /[{}]|undefined/);
  }
});

test("somebody who asks for a place can be asked about their family, and what they are is written in", () => {
  let hidden = 0;
  let told = 0;
  for (let seed = 1; seed < 80; seed++) {
    start(seed * 7919);
    newHolder("governor");
    const meeting = chooseSuccessor("governor").opts[0].f();
    const answer = choose(meeting, "family in my service");
    assert.doesNotMatch(answer.text, /[{}]|undefined/);
    choose(answer, "place is yours");
    const [relative] = kinship.familyOptions("governor");
    const own = families.relativesOf("governor");
    if (/is my/.test(answer.text)) {
      told++;
      assert.ok(relative);
    } else if (own.length) {
      hidden++;
      assert.ok(!relative);
    }
  }
  assert.ok(hidden > 3 && told > 3, hidden + " hidden, " + told + " told");
});

test("whoever follows the leader of a city is often of the same house", () => {
  let brothers = 0;
  let sons = 0;
  for (let seed = 1; seed < 60; seed++) {
    const { holders, people } = start(seed * 7919);
    const before = holders.city6;
    const young = seed % 2;
    newNoble(6);
    now().cities[6].noble.age = young ? 25 : 40;
    people[before].born = -45;
    scroll();
    const { up } = people[families.idOf("city6")];
    sons += up.includes(before) ? 1 : 0;
    brothers += up.join() === people[before].up.join() ? 1 : 0;
  }
  assert.ok(sons > 5 && brothers > 5, `${sons} sons, ${brothers} brothers`);
});

test("over many reigns the scroll stays small, whole, and can be saved", () => {
  for (let game = 0; game < 12; game++) {
    dice = 1000 + game * 7919;
    startRandomReign();
    const { people, holders, ties } = scroll();
    assert.ok(Object.keys(people).length < 260, Object.keys(people).length + " people");
    for (const id in people) {
      for (const other of [...(people[id].up || []), people[id].wed].filter(Boolean)) {
        assert.ok(people[other], "somebody is missing from the scroll");
      }
    }
    assert.equal(
      new Set(Object.values(holders)).size,
      Object.keys(holders).length,
      "one person in two places",
    );
    ties.forEach((tie) => assert.ok(people[tie.cut[0]] && kinship.howRelated(tie)));
    assert.deepEqual(JSON.parse(JSON.stringify(now().families)), now().families);
    for (const id of Object.values(holders)) {
      const tree = families.treeAround(id);
      const { places } = layOutTree(tree, families.parentsShown, families.partnerShown);
      const list = Object.values(places);
      list.forEach((one, index) =>
        list.slice(index + 1).forEach((other) => {
          assert.ok(one.row !== other.row || Math.abs(one.x - other.x) > 0.95, "two people in one place");
        }),
      );
    }
  }
});

test("games saved before there were families get them", () => {
  const saved = JSON.parse(JSON.stringify(now()));
  delete saved.families;
  newGame(saved);
  assert.ok(scroll().ties.length >= 4);
});

test("no relative has a name that the game would swap for somebody at court", () => {
  const swapped = Object.values(COURT).map(({ n }) => n);
  const names = [...FAMILY_NAMES.men, ...FAMILY_NAMES.women];
  assert.equal(new Set(names).size, names.length);
  assert.ok(names.every((name) => !swapped.some((other) => name.includes(other))));
  assert.equal(REASONS.warm.length, REASONS.cold.length);
});
