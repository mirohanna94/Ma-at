// What the cities can't forget, and what comes of it.
import assert from "node:assert/strict";
import { test } from "node:test";

let dice = 5;
Math.random = () => (dice = (dice * 16807) % 2147483647) / 2147483647;

const { newGame } = await import("../src/rules/new-game.js");
const { cityCrews } = await import("../src/rules/city-crews.js");
const { beginTowns } = await import("../src/rules/towns.js");
const moods = await import("../src/rules/city-moods.js");
const { takeGrain } = await import("../src/rules/hunger.js");
const { peopleDie } = await import("../src/rules/deaths.js");
const { godsPassSeason } = await import("../src/rules/temples.js");
const { whatTheyRemember } = await import("../src/events/town-memories.js");
const { chance, laterPassesMonth } = await import("../src/rules/later.js");
const { matterStore } = await import("../src/matters/tools.js");
const { findPerson } = await import("../src/rules/people-lookup.js");
const { inUnits } = await import("../src/text/amounts.js");
const { REMEMBERED, TOWNS_HEAR } = await import("../src/text/city-moods.js");
const { passSeason } = await import("../src/rules/season.js");
await import("../src/events/coming-back.js");
const stateModule = await import("../src/rules/state.js");
const now = () => stateModule.state;
chance.begins = chance.goesOn = 1;

const MEMPHIS = 1;
const THEBES = 4;
const EDFU = 7;
function start() {
  dice = 5;
  newGame();
  beginTowns();
  cityCrews();
  Object.assign(now(), { q: [], grain: 100, gold: 6, log: [] });
}
const keysOf = (city) => moods.memoriesOf(now().cities[city]).map(({ key }) => key);

test("everything that can be remembered has its words, in this reign and the next", () => {
  start();
  for (const [key, feelings] of Object.entries(REMEMBERED)) {
    assert.ok(feelings.weight && feelings.lasts, key);
    for (const liked of [1, 0]) {
      const words = feelings[liked ? "liked" : "hated"];
      for (const kind of words ? ["note", "says", ...(liked ? [] : ["should"])] : []) {
        for (const reign of [now().reign, now().reign - 1]) {
          for (const men of [0, 40]) {
            const line = moods.memoryText({ key, liked, reign, men }, kind);
            assert.doesNotMatch(line, /undefined|\{|\bking\b|—|camel/i, line);
            assert.match(line, /^[A-Z“\d]/, line);
          }
        }
      }
    }
  }
  for (const why in TOWNS_HEAR) {
    assert.doesNotMatch(moods.townHears(1, why, 1).says, /\{/);
  }
});

test("in a hungry year each town remembers whose grain was taken", () => {
  start();
  const scene = takeGrain({ soldiers: 2, palace: 2 }, 16);
  assert.deepEqual(keysOf(MEMPHIS), ["grainPalace"]);
  assert.ok(keysOf(EDFU).includes("grainSoldiers"));
  assert.deepEqual(
    scene.look.towns.map(({ bad }) => !!bad),
    [true, false],
  );
  assert.ok(moods.isWarriorTown(scene.look.towns[0].city));
  start();
  takeGrain({ villages: 4 }, 16);
  assert.deepEqual(keysOf(MEMPHIS), ["grainTaken"]);
  start();
  takeGrain({ gods: 4 }, 16);
  assert.deepEqual(keysOf(THEBES), ["grainGods"]);
  assert.deepEqual(keysOf(MEMPHIS), []);
});

test("a town counts its dead, and speaks of the last pharaoh once there is a new one", () => {
  start();
  const crew = cityCrews().find(({ city }) => city === MEMPHIS);
  crew.place = "mine";
  now().at.mine = 2;
  peopleDie(30, "mine");
  peopleDie(20, "mine");
  assert.match(moods.whyLines(now().cities[MEMPHIS])[0], /^50 men .* your mine/);
  now().reign++;
  assert.match(moods.whyLines(now().cities[MEMPHIS])[0], /the last pharaoh’s mine/);
});

test("a neglected temple is remembered until the god is looked after again", () => {
  start();
  now().cities[MEMPHIS].god = 5;
  godsPassSeason();
  assert.deepEqual(keysOf(MEMPHIS), ["templeLeft"]);
  now().cities[MEMPHIS].god = 60;
  godsPassSeason();
  assert.deepEqual(keysOf(MEMPHIS), []);
});

test("memories pull a city's opinion, less for the last pharaoh's, and they end", () => {
  start();
  const city = now().cities[MEMPHIS];
  moods.remembers(MEMPHIS, "gateCleared", 0);
  const pull = moods.memoriesPull(city);
  assert.ok(pull < -5 && pull >= -12, String(pull));
  now().reign++;
  assert.ok(moods.memoriesPull(city) > pull);
  now().reign--;
  now().turn += REMEMBERED.gateCleared.lasts + 1;
  assert.equal(moods.memoriesPull(city), 0);
});

test("an older save has one memory in `why`, or none", () => {
  start();
  const city = now().cities[MEMPHIS];
  city.why = { k: "copperTaken", liked: 0, turn: now().turn };
  assert.match(moods.whyLines(city)[0], /copper plates/);
  assert.ok(whatTheyRemember(MEMPHIS));
  delete city.why;
  assert.deepEqual(moods.whyLines(city), []);
  assert.equal(whatTheyRemember(MEMPHIS), null);
});

test("in the back streets the pharaoh can own up to it, once, and somebody comes to court about it", () => {
  for (const you of [60, 10]) {
    start();
    const city = now().cities[MEMPHIS];
    moods.remembers(MEMPHIS, "grainTaken", 0);
    city.you = you;
    const before = moods.memoriesPull(city);
    const scene = whatTheyRemember(MEMPHIS);
    assert.equal(scene.opts.length, 3);
    const more = scene.opts[0].f();
    assert.equal(more.opts.length, 2);
    const answer = scene.opts[1].f();
    assert.ok(answer.text);
    assert.ok(moods.memoriesPull(city) > before, "it weighs less on them");
    assert.equal(whatTheyRemember(MEMPHIS).opts.length, 2, "only once in a reign");
    now().q = [];
    for (let month = 0; month < 6 && !now().q.length; month++) {
      matterStore().month++;
      laterPassesMonth(false);
    }
    const [visitor] = now().q;
    assert.ok(findPerson(visitor.who));
    for (const option of visitor.opts) {
      assert.doesNotMatch(inUnits(visitor.text + option.t + option.f().text), /undefined|\{/);
    }
  }
});

test("under a new pharaoh, nobody can own up to what the last one did", () => {
  start();
  moods.remembers(MEMPHIS, "grainTaken", 0);
  now().reign++;
  const scene = whatTheyRemember(MEMPHIS);
  assert.match(scene.text, /last pharaoh/);
  assert.match(scene.opts[1].t, /new pharaoh/);
  passSeason();
});
