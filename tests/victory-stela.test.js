// The stone that is carved after a victory: when the carver comes, where the stone goes, and who talks about it later.
import { beforeEach, test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";

let dice = 5;
Math.random = () => (dice = (dice * 16807) % 2147483647) / 2147483647;

const { newGame } = await import("../src/rules/new-game.js");
await import("../src/rules/season.js");
const { landMemory } = await import("../src/rules/land.js");
const { chance, guestPerson, laterPassesMonth, newGuest } = await import("../src/rules/later.js");
const { matterStore } = await import("../src/matters/tools.js");
const { findPerson } = await import("../src/rules/people-lookup.js");
const { victoryStela } = await import("../src/events/victory-stela.js");
const { CITIES } = await import("../src/text/cities.js");
const { DRAWING, LATER_STELA } = await import("../src/text/victory-stela.js");
const { everyWall, smitingWall } = await import("../src/text/walls.js");
const stateModule = await import("../src/rules/state.js");
const now = () => stateModule.state;
Object.assign(chance, { begins: 1, goesOn: 1 });
const cityOf = (id) => CITIES.findIndex((city) => city.id === id);

function start() {
  newGame();
  landMemory();
  Object.assign(now(), { q: [], grain: 60, gold: 20, stone: 20 });
  now().kids[0].age = 7;
  now().kids[0].at = "home";
}
beforeEach(start);

function waitFor(months) {
  now().q = [];
  for (let month = 0; month < months && !now().q.length; month++) {
    matterStore().month++;
    laterPassesMonth(false);
  }
  return now().q[0];
}
const stelae = () =>
  now().land.cities.flatMap((home, index) =>
    (home.works ?? []).filter((work) => work.kind === "victoryStela").map(() => index),
  );
const pick = (scene, text) => scene.opts.find((option) => option.t.startsWith(text));

function readable(scene) {
  assert.ok(scene.text && scene.mood);
  const words = [scene.text, ...(scene.opts || []).flatMap(({ t, sub }) => [t, sub || ""])].join(" ");
  assert.doesNotMatch(words, /undefined|\{|—|\bhack/, words);
  if (scene.who?.startsWith("guest")) {
    assert.ok(findPerson(scene.who), "nobody is speaking: " + scene.text);
  }
}

test("a month after a victory the carver brings the picture for that enemy, and it is drawn", () => {
  for (const foe of ["kush", "libya", "coast"]) {
    start();
    victoryStela({ foe, led: 1 });
    const scene = waitFor(1);
    assert.equal(scene.wall, smitingWall(foe));
    assert.ok(everyWall().includes(scene.wall));
    assert.ok(existsSync(`public/walls/${scene.wall}.webp`), scene.wall);
    readable(scene);
  }
});

test("the stone stands where the pharaoh says, and is paid for", () => {
  victoryStela({ foe: "libya", led: 1 });
  const where = pick(waitFor(1), "Carve it the way").f();
  readable(where);
  where.opts.find((option) => option.t === "Sais.").f();
  assert.deepEqual(stelae(), [cityOf("sai")]);
  assert.equal(where.look.sentTo, cityOf("sai"));
  assert.equal(now().stone, 18);
});

test("only a pharaoh who stayed at home is asked about the commander’s name", () => {
  victoryStela({ foe: "kush", led: 1 });
  assert.ok(!pick(waitFor(1), "Carve it, and write"));
  start();
  victoryStela({ foe: "kush", led: 0 });
  assert.ok(pick(waitFor(1), "Carve it, and write"));
});

test("without stone, or without wanting one, nothing is put up", () => {
  now().stone = 1;
  victoryStela({ foe: "kush", led: 1 });
  const scene = waitFor(1);
  const carve = scene.opts.filter((option) => option.t.startsWith("Carve"));
  assert.ok(carve.length && carve.every((option) => !option.ok()));
  readable(pick(scene, "I don’t want").f());
  assert.deepEqual(stelae(), []);
});

test("a lost city is never offered", () => {
  now().cities[cityOf("ele")].held = { turn: 1 };
  victoryStela({ foe: "kush", led: 1 });
  const where = pick(waitFor(1), "Carve it the way").f();
  assert.deepEqual(
    where.opts.map((option) => option.t),
    ["Thebes."],
  );
});

test("every way through can be played, and everybody comes back to talk about it", () => {
  const heard = new Set();
  for (const foe of ["kush", "libya", "coast"]) {
    for (const fate of [undefined, "land", "home", "dead"]) {
      for (const led of [0, 1]) {
        for (let way = 0; way < 9; way++) {
          for (let place = 0; place < 3; place++) {
            start();
            const guest = newGuest("Chief");
            victoryStela({
              foe,
              led,
              fate,
              guest,
              chief: guestPerson(guest).n,
              ...(fate ? { city: 3 } : {}),
            });
            const scene = waitFor(1);
            readable(scene);
            const option = scene.opts[way];
            const where = option?.f();
            if (!where?.opts?.[place]) {
              continue;
            }
            readable(where);
            readable(where.opts[place].f());
            for (let next = waitFor(12); next; next = waitFor(12)) {
              readable(next);
              for (const [key, words] of Object.entries(LATER_STELA)) {
                if (
                  [words.open, words.easy, words.proud].some(
                    (text) => text?.slice(0, 20) === next.text.slice(0, 20),
                  )
                ) {
                  heard.add(key);
                }
              }
              next.opts.forEach((answer) => readable(answer.f()));
            }
          }
        }
      }
    }
  }
  assert.deepEqual([...heard].sort(), Object.keys(LATER_STELA).sort());
  assert.ok(DRAWING.none);
});
