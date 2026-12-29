// Who at court wants something from the season's work, and what comes of listening to them or not.
import { test } from "node:test";
import assert from "node:assert/strict";

let dice = 7;
Math.random = () => (dice = (dice * 16807) % 2147483647) / 2147483647;

const { newGame } = await import("../src/rules/new-game.js");
const { beginTowns } = await import("../src/rules/towns.js");
const { CREW_PLACES, sendCrew } = await import("../src/rules/orders.js");
const { cityCrews } = await import("../src/rules/city-crews.js");
const { GUILD_TASKS } = await import("../src/guilds/guild-tasks.js");
const { SHOPS } = await import("../src/rules/workshops.js");
const { agendasNow, agendasPassSeason } = await import("../src/rules/agendas.js");
const { savedGame } = await import("../src/rules/saving.js");
const { AGENDAS, ASKED_BEFORE, STONES } = await import("../src/text/agendas.js");
const stateModule = await import("../src/rules/state.js");
const now = () => stateModule.state;
const wishOf = (who) => agendasNow().find((agenda) => agenda.who === who);

function start() {
  newGame();
  beginTowns();
  Object.assign(now(), { q: [], season: 1, turn: 4, dyke: 0.3, gold: 6, stone: 8, wine: 5, training: 0.2 });
  now().site = { type: "temple", at: "karnak", p: 3, c: 19 };
}

test("every job is on one stone, and every wish can be met on the stone it stands behind", () => {
  const places = STONES.flatMap((stone) => stone.places);
  assert.deepEqual(
    [...places].sort(),
    [...CREW_PLACES, ...Object.keys(SHOPS), ...Object.keys(GUILD_TASKS)].sort(),
  );
  for (const [name, { stone, places: wanted, lines }] of Object.entries(AGENDAS)) {
    const jobs = STONES.find(({ n }) => n === stone).places;
    assert.ok(
      wanted.every((place) => jobs.includes(place)),
      name,
    );
    assert.equal(lines.length, 3, name);
  }
});

test("in a hard season somebody stands behind every stone, and nobody moves while crews are placed", () => {
  start();
  const before = agendasNow();
  assert.deepEqual(new Set(before.map(({ stone }) => stone)), new Set(STONES.map(({ n }) => n)));
  cityCrews().forEach((crew, index) => sendCrew(crew, ["canals", "site", "barracks", "mine"][index] || null));
  const after = agendasNow();
  assert.deepEqual(
    after.map(({ who, stone }) => [who, stone]),
    before.map(({ who, stone }) => [who, stone]),
  );
  assert.ok(before.every(({ crews }) => !crews) && after.every(({ crews }) => crews === 1));
  assert.notEqual(before[0].line, after[0].line);
});

test("no more than two people stand behind a stone, and never for the same work", () => {
  start();
  for (let turn = 0; turn < 200; turn++) {
    Object.assign(now(), { turn, season: turn % 3, wine: turn % 5, stone: turn % 11, gold: turn % 40 });
    now().dyke = (turn % 10) / 10;
    const agendas = agendasNow();
    assert.equal(new Set(agendas.map(({ agenda }) => AGENDAS[agenda].places[0])).size, agendas.length);
    assert.ok(!agendas.some(({ who, line }) => who === "governor" && line.includes("Pharaoh")));
    for (const { n } of STONES) {
      assert.ok(agendas.filter(({ stone }) => stone === n).length <= 2);
    }
  }
});

test("somebody who is given people thinks better of the pharaoh", () => {
  start();
  sendCrew(cityCrews()[0], "barracks");
  const before = now().fac.army.L;
  agendasPassSeason();
  assert.equal(now().fac.army.L, before + 1);
  assert.equal(now().unheeded.general, 0);
});

test("somebody who is never given anybody says so, stops asking for a while, and then asks again", () => {
  start();
  const before = now().fac.army.L;
  agendasPassSeason();
  agendasPassSeason();
  assert.equal(now().fac.army.L, before);
  assert.ok(wishOf("general").line.endsWith(ASKED_BEFORE));
  agendasPassSeason();
  assert.equal(now().fac.army.L, before - 5);
  assert.equal(wishOf("general"), undefined);
  assert.ok(now().log.some(({ t }) => t.includes("has stopped asking")));
  for (let season = 0; season < 3; season++) {
    assert.equal(wishOf("general"), undefined);
    agendasPassSeason();
  }
  assert.ok(wishOf("general"));
});

test("a game saved before this carries on", () => {
  start();
  delete now().unheeded;
  assert.ok(agendasNow().length);
  newGame(JSON.parse(savedGame()));
  agendasPassSeason();
  assert.ok(now().unheeded);
});
