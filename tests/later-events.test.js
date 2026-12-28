// Checks what comes of court events, audiences, nights and plots months later.
import { beforeEach, test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { growChildren } from "./older-children.js";

let dice = 1;
Math.random = () => (dice = (dice * 16807) % 2147483647) / 2147483647;

const { newGame } = await import("../src/rules/new-game.js");
const { MORE_EVENTS } = await import("../src/events/court-events.js");
const { hearLater, keepFace } = await import("../src/events/hear-later.js");
const { stranger } = await import("../src/matters/tools.js");
const { accuse, startPlot } = await import("../src/matters/plots.js");
const { mattersPassMonth } = await import("../src/matters/matters.js");
const { findPerson } = await import("../src/rules/people-lookup.js");
const { COURT } = await import("../src/text/people.js");
const { chance } = await import("../src/rules/later.js");
Object.assign(chance, { begins: 1, goesOn: 1 }); // nothing here is left to chance
const stateModule = await import("../src/rules/state.js");
const now = () => stateModule.state;

const read = (file) => readFileSync(new URL("../src/" + file, import.meta.url), "utf8");
const told = read("events/later-events.js");
const STORIES = [...told.matchAll(/^ {2}"([a-z-]+)": \(/gm)].map((match) => match[1]);
const MOODS = ["pleased", "calm", "hurt", "afraid", "angry"];

beforeEach(() => {
  dice = 7919;
  newGame();
  growChildren(now());
  Object.assign(now(), { q: [], grain: 60, gold: 20, wine: 9, stone: 20 });
});

const passMonth = () => {
  now().later = now().later && JSON.parse(JSON.stringify(now().later));
  if (now().matters) {
    now().matters.plots = [];
  }
  const due = now().later?.due.length || 0;
  mattersPassMonth();
  const told = (now().later?.due.length || 0) < due; // then nobody brings a rumour in the same month
  const plots = !told && (now().matters.plots || []).length;
  const scenes = now().q.splice(0);
  return plots && !scenes.some((scene) => scene.opts) ? [] : scenes; // not the rumour of a new plot
};

function checkSaid(scene) {
  assert.ok(MOODS.includes(scene.mood), "no mood for: " + scene.text);
  assert.doesNotMatch(scene.text, /undefined|NaN|\[object|[{}]/);
}

test("every story is asked for somewhere, and every answer in it has words", () => {
  assert.ok(STORIES.length > 50, STORIES.length + " stories");
  const code = ["court-events", "audiences", "night", "later-events"].map((name) =>
    read("events/" + name + ".js"),
  );
  code.push(read("matters/plots.js"));
  const all = code.join("\n");
  for (const name of STORIES) {
    assert.ok(all.split('"' + name + '"').length > 2, name + " is never asked for");
    const answers = [0];
    for (let index = 0; index < answers.length; index++) {
      newGame();
      growChildren(now());
      Object.assign(now(), { q: [], grain: 60, gold: 20, wine: 9, stone: 20 });
      const guest = keepFace(stranger("Keeps the granary"));
      hearLater(name, 1, {
        guest,
        city: 2,
        place: "Hardai",
        culprit: "Baki",
        name: "Yuput",
        house: "at home",
      });
      const [scene] = passMonth();
      assert.ok(
        scene && (COURT[scene.who] || /^(folk|noble2)$/.test(scene.who) || findPerson(scene.who)),
        name,
      );
      checkSaid(scene);
      const opts = scene.opts || [];
      Object.assign(now(), { grain: 0, gold: 0, stone: 0 });
      assert.ok(
        !opts.length || opts.some((option) => !option.ok || option.ok()),
        name + " needs a free answer",
      );
      Object.assign(now(), { grain: 60, gold: 20, stone: 20 });
      if (!index) {
        answers.push(...opts.slice(1).map((option, number) => number + 1));
      }
      if (opts.length) {
        const option = opts[answers[index]];
        assert.ok(option.t && (!option.ok || option.ok()), name);
        const reply = option.f();
        if (reply) {
          checkSaid(reply);
        }
      }
    }
  }
});

test("a story is only told once in a game", () => {
  hearLater("night-stool", 1);
  hearLater("night-stool", 1);
  assert.equal([1, 2, 3].flatMap(passMonth).length, 1);
});

test("one choice at court is heard of twice more, months apart", () => {
  const { opts } = MORE_EVENTS.find((event) => event.id === "veteran").run();
  opts[0].f();
  const heard = [];
  for (let month = 1; month < 16; month++) {
    for (const scene of passMonth()) {
      heard.push(month);
      scene.opts[0].f();
    }
  }
  assert.equal(heard.length, 2);
  assert.ok(heard[1] - heard[0] >= 5);
});

test("somebody you accused wrongly comes back with the same face", () => {
  const plot = startPlot(2);
  const role = plot.suspects.find((suspect) => suspect !== plot.culprit && suspect !== "leader");
  const { n } = plot.people[role];
  accuse(plot, role).opts[0].f();
  let scene;
  while (!scene) {
    [scene] = passMonth();
  }
  assert.equal(findPerson(scene.who).n, n);
});
