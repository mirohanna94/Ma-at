// What the spymaster says about an enemy's army, when it's wrong, and what becomes of a spymaster after a defeat.
import { test } from "node:test";
import assert from "node:assert/strict";

let dice = 41;
Math.random = () => (dice = (dice * 16807) % 2147483647) / 2147483647;

const { newGame } = await import("../src/rules/new-game.js");
await import("../src/rules/characters.js");
const spy = await import("../src/army/spy.js");
const words = await import("../src/army/spy-text.js");
const { nameOfPost } = await import("../src/rules/people-names.js");
const { chance, laterPassesMonth, stillToCome } = await import("../src/rules/later.js");
const { matterStore } = await import("../src/matters/tools.js");
const stateModule = await import("../src/rules/state.js");
const now = () => stateModule.state;
chance.begins = chance.goesOn = 1;

const [BRAVE_OPEN, TIMID_GUARDED] = [
  [0, 1, 1, 1, 0],
  [3, 1, 1, 1, 3],
];
function start(person) {
  newGame();
  now().q = [];
  Object.assign(now().pers.eyes, { honest: 0.9, greed: 0.2, tr: BRAVE_OPEN, ...person });
}
const reports = (person, killed, count = 300) =>
  Array.from({ length: count }, () => {
    start(person);
    now().spymastersKilled = killed;
    const { text } = spy.spyLooks(2, 4);
    return { text, ...now().foeRead };
  });
const share = (list, fits) => list.filter(fits).length / list.length;

test("an army is weighed against yours in words, and an honest spymaster is nearly always right", () => {
  const list = reports({}, 0);
  assert.ok(share(list, ({ how }) => how === "true") > 0.8);
  list.forEach(({ text }) => assert.doesNotMatch(text, /\d|hundred|thousand/));
  assert.ok(list.some(({ text }) => text.includes("Don’t attack them yet")));
});

test("a shaky one misjudges more often, and a bought one always sends you the wrong way", () => {
  assert.ok(share(reports({ honest: 0.3 }, 0), ({ how }) => how === "mis") > 0.3);
  for (const { text } of reports({ sold: 1 }, 0, 20)) {
    assert.ok(text.includes("more than enough"));
  }
});

test("killings frighten the timid into softening bad news, and the brave say it anyway", () => {
  const timid = reports({ tr: TIMID_GUARDED }, 1);
  assert.ok(share(timid, ({ how }) => how === "afraid") > 0.5);
  assert.equal(
    share(reports({ tr: TIMID_GUARDED }, 0), ({ how }) => how === "afraid"),
    0,
  );
  const brave = reports({}, 3);
  assert.equal(
    share(brave, ({ how }) => how === "afraid"),
    0,
  );
  assert.ok(share(brave, ({ text }) => text.includes("I don’t want to lie to you")) > 0.8);
});

test("after a defeat the spymaster answers for it, and nobody can say for certain what it was", () => {
  const heard = new Set();
  for (let game = 0; game < 400; game++) {
    start();
    const how = ["mis", "lied", "afraid"][game % 3];
    const n = nameOfPost("eyes");
    spy.spyAnswersForIt({ foe: 4, spy: { foe: 1, how, n } });
    assert.equal(now().q.length, 1);
    const play = (scene) => {
      for (let i = 0; scene && i < 40; i++) {
        assert.doesNotMatch(scene.text, /[{}]|undefined/);
        heard.add(scene.text);
        const options = (scene.opts || []).filter((option) => !option.ok || option.ok());
        scene = options.length ? options[Math.floor(Math.random() * options.length)].f() : null;
      }
    };
    play(now().q.shift());
    for (let month = 0; month < 6 && stillToCome().length; month++) {
      matterStore().month++;
      laterPassesMonth(false);
      now().q.splice(0).forEach(play);
    }
  }
  const lines = [words.AFTER_DEFEAT, words.WHAT_HE_WAS].flatMap(function all(one) {
    return typeof one === "string" ? [one] : Object.values(one).flatMap(all);
  });
  const said = [...heard].join("\n");
  const longest = (line) => line.split(/\{\w+\}/).sort((one, other) => other.length - one.length)[0];
  assert.deepEqual(
    lines.filter((line) => line.length > 60 && !said.includes(longest(line))),
    [],
  );
});

test("nobody answers for a defeat that they had warned you about", () => {
  start();
  spy.spyAnswersForIt({ foe: 4, spy: { foe: 4, how: "true", n: nameOfPost("eyes") } });
  spy.spyAnswersForIt({ foe: 4 });
  assert.equal(now().q.length, 0);
});
