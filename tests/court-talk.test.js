// Checks that meetings at court go on: every answer to every question can be reached, and has a face and words.
import { beforeEach, test } from "node:test";
import assert from "node:assert/strict";

let dice = 1;
Math.random = () => (dice = (dice * 16807) % 2147483647) / 2147483647;

const { newGame } = await import("../src/rules/new-game.js");
const { MORE_EVENTS } = await import("../src/events/court-events.js");
const { visit } = await import("../src/events/audiences.js");
const { goOutAtNight } = await import("../src/events/night.js");
const { sendOnJourney, lettersArrive } = await import("../src/events/journeys.js");
const { GOSSIP } = await import("../src/text/gossip.js");
const { SCRIBE_STORIES } = await import("../src/text/stories.js");
const stateModule = await import("../src/rules/state.js");
const now = () => stateModule.state;

function start(seed) {
  dice = (seed * 7919 * 48271) % 2147483647; // far enough apart that the games differ
  newGame();
  Object.assign(now(), { q: [], grain: 60, gold: 20, wine: 9, stone: 20, people: 30 });
  now().kids.forEach((child) => (child.age = Math.max(child.age, 14)));
}

beforeEach(() => start(1));

const MOODS = ["pleased", "calm", "hurt", "afraid", "angry"];

// Walks through one meeting, choosing by chance, and says how many times it could be answered.
function talk(scene, who) {
  let answers = 0;
  while (scene && scene.text !== undefined) {
    assert.ok(MOODS.includes(scene.mood), "no mood for: " + scene.text);
    assert.doesNotMatch(scene.text, /undefined|NaN|\[object/);
    assert.ok(scene.text.length > 1, "nothing said by " + (scene.who || who));
    const options = (scene.opts || []).filter((option) => !option.ok || option.ok());
    for (const option of options) {
      assert.ok(option.t && !/undefined/.test(option.t));
    }
    if (!options.length) {
      break;
    }
    answers++;
    scene = options[Math.floor(Math.random() * options.length)].f();
  }
  return answers;
}

test("each court event can be followed to its end, and most go on after the first answer", () => {
  for (const event of MORE_EVENTS) {
    let longest = 0;
    for (let seed = 1; seed < 40; seed++) {
      start(seed);
      if (event.id === "regret") {
        now().kids[0].at = "gone";
      }
      if (event.id === "rival") {
        now().cities[2].statue = 1;
      }
      longest = Math.max(longest, talk(event.run()));
    }
    assert.ok(longest >= 2, event.id + " ends after one answer");
  }
});

test("an audience with anybody can be followed to its end", () => {
  for (const who of ["priest", "general", "governor", "queen", "vizier", "eyes", "scribe"]) {
    let longest = 0;
    for (let seed = 1; seed < 60; seed++) {
      start(seed);
      now().fac.army.plot = seed % 60;
      now().fac.priests.plot = (seed * 3) % 60;
      longest = Math.max(longest, talk(visit(who), who));
    }
    assert.ok(longest >= 2, who + " has nothing more to say");
  }
});

test("a plot that Senu finds can be stopped, watched or let known", () => {
  now().fac.army.plot = 40;
  const watch = visit("eyes").opts.filter((option) => option.t.startsWith("Watch "))[1];
  const told = watch.f().opts;
  assert.ok(told.some((option) => option.t.startsWith("Seize")));
  const known = told.find((option) => option.t.startsWith("How many people"));
  const warned = known.f().opts.find((option) => option.t === "Let them find out that I know.");
  warned.f();
  assert.equal(now().fac.army.plot, 22);
  assert.equal(now().fac.army.exposed, 0);
});

test("nights out and letters home have words, whatever happens", () => {
  for (let seed = 1; seed < 120; seed++) {
    start(seed);
    now().nights = seed % 4;
    talk(goOutAtNight());
    start(seed);
    talk(sendOnJourney(now().kids[0]));
    for (let season = 0; season < 7; season++) {
      now().turn++;
      lettersArrive();
      now()
        .q.splice(0)
        .forEach((scene) => talk(scene));
    }
  }
});

test("gossip and stories are told in whole sentences", () => {
  const lines = [
    ...Object.values(GOSSIP).flat(),
    ...Object.values(SCRIBE_STORIES).flatMap(({ t, h, how }) => [t, h, how]),
  ];
  const sentences = lines.join(" ").split(/[.?!]\s/);
  const average = sentences.join(" ").split(/\s+/).length / sentences.length;
  assert.ok(average > 11, "about " + average.toFixed(1) + " words a sentence");
});
