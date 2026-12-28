// Checks the choice between three people when a place at court is empty.
import { beforeEach, test } from "node:test";
import assert from "node:assert/strict";

let dice = 1;
Math.random = () => (dice = (dice * 16807) % 2147483647) / 2147483647;

const { newGame } = await import("../src/rules/new-game.js");
const { newHolder } = await import("../src/rules/characters.js");
const { chooseSuccessor, findCandidates, othersHaveCome } = await import("../src/rules/successors.js");
const { mattersPassMonth } = await import("../src/matters/matters.js");
const { chance } = await import("../src/rules/later.js");
const { nameOfPost } = await import("../src/rules/people-names.js");
const { ENDS, is } = await import("../src/rules/sliders.js");
const { personFor } = await import("../src/ui/people.js");
const { LIVES } = await import("../src/text/successors.js");
const { COURT } = await import("../src/text/people.js");
const stateModule = await import("../src/rules/state.js");
const now = () => stateModule.state;

const POSTS = ["priest", "general", "governor", "vizier", "eyes", "scribe", "doctor"];

beforeEach(() => {
  dice = 7919;
  Object.assign(chance, { begins: 1, goesOn: 1 });
  newGame();
  now().q = [];
});

const choose = (scene, words) => {
  const option = scene.opts.find((item) => item.t.includes(words));
  assert.ok(option, "no option with: " + words);
  return option.f();
};
const different = (list) => assert.equal(new Set(list).size, list.length, "twice the same: " + list);

test("the three come from different towns, with different names, lives and first words", () => {
  const defaults = Object.values(COURT).map((official) => official.n);
  for (const post of POSTS) {
    for (let count = 0; count < 100; count++) {
      const three = findCandidates(post);
      assert.equal(three.length, 3);
      for (const key of ["n", "from", "life"]) {
        different(three.map((candidate) => candidate[key]));
        assert.ok(three.every((candidate) => candidate[key]));
      }
      different(three.map((candidate) => candidate.meeting.hello));
      // The first holders' names are swapped for the present ones in every text, so nobody new may contain one.
      assert.ok(three.every(({ n }) => !defaults.some((name) => n.includes(name))));
    }
  }
});

test("every end of every slider has lives, and what is told is always true", () => {
  assert.deepEqual(Object.keys(LIVES).sort(), ENDS.flat().sort());
  for (let count = 0; count < 200; count++) {
    for (const { nature, word, life } of findCandidates("priest")) {
      assert.ok(is(nature, word));
      assert.ok(LIVES[word].includes(life));
    }
  }
});

test("you can meet all three, and the one you choose gets the job as they were", () => {
  newHolder("governor");
  const scene = chooseSuccessor("governor");
  const first = scene.opts[0].f();
  const again = choose(first, "see the others");
  const second = again.opts[1].f();
  const { n: name, look } = personFor(second.who);
  assert.equal(choose(second, "place is yours"), null);
  assert.equal(nameOfPost("governor"), name);
  assert.deepEqual(now().court.governor.look, look);
  assert.ok(again.opts[1].t.includes(now().court.governor.from));
  assert.match(personFor("governor").r, /^Governor, from /);
  assert.ok(now().pers.governor.tr);
});

test("turn all three down, and somebody stands in until others come a month later", () => {
  newHolder("priest");
  const standIn = nameOfPost("priest");
  const names = chooseSuccessor("priest").opts.map((option) => option.t);
  choose(choose(chooseSuccessor("priest"), "None of these"), "Let him");
  assert.equal(nameOfPost("priest"), standIn);
  assert.match(personFor("priest").r, /for now/);
  assert.equal(othersHaveCome(), null);
  mattersPassMonth();
  const scene = now().q.find((item) => item.text.includes("three new ones"));
  assert.ok(scene);
  assert.notDeepEqual(
    scene.opts.map((option) => option.t),
    names,
  );
  choose(scene, "can keep the place");
  assert.equal(nameOfPost("priest"), standIn);
  assert.doesNotMatch(personFor("priest").r, /for now/);
  assert.equal(othersHaveCome(), null);
});

test("somebody who stands in when a new reign begins keeps the job", () => {
  choose(chooseSuccessor("vizier"), "None of these");
  mattersPassMonth();
  now().q = [];
  now().reign++;
  assert.equal(othersHaveCome(), null);
  assert.doesNotMatch(personFor("vizier").r, /for now/);
});

test("months later you hear one more thing that is true about the one you chose", () => {
  choose(chooseSuccessor("general").opts[0].f(), "place is yours");
  let heard;
  for (let month = 0; month < 12 && !heard; month++) {
    now().q = [];
    mattersPassMonth();
    heard = now().q.find((scene) => scene.text.includes("I had a letter"));
  }
  assert.ok(heard);
  const [word] = Object.entries(LIVES).find(([, lives]) => lives.some((life) => heard.text.includes(life)));
  assert.ok(is(now().pers.general, word));
});

test("the vizier's own place is filled with the spy's help", () => {
  assert.equal(chooseSuccessor("vizier").who, "eyes");
  assert.equal(chooseSuccessor("eyes").who, "vizier");
});
