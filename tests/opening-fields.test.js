import assert from "node:assert/strict";
import { test } from "node:test";

let dice = 21;
Math.random = () => (dice = (dice * 16807) % 2147483647) / 2147483647;
const { newGame } = await import("../src/rules/new-game.js");
const { crewPlacesNow, crewsCarryOn, placeEveryone, sendCrew, spareGrain } =
  await import("../src/rules/orders.js");
const { cityCrews } = await import("../src/rules/city-crews.js");
const { grainEaten } = await import("../src/rules/work.js");
const { passSeason } = await import("../src/rules/season.js");
const { roadStore } = await import("../src/roads/roads.js");
const { fieldsReadyIn } = await import("../src/canals/opening-fields.js");
const { groupsWithSettlers, mostPeople, newPeople, roomOnNewFields } =
  await import("../src/canals/settlers.js");
const { generationsPassSeason, peopleCame, whoStopsNext } = await import("../src/rules/generations.js");
const stateModule = await import("../src/rules/state.js");
const now = () => stateModule.state;

const canal = (fields) => ({ id: "karnak", done: 1, sand: 0, fields, begun: 1, reign: 1, king: "Pinedjem" });
function start(...roads) {
  newGame();
  delete now().childhood;
  Object.assign(now(), { season: 1, grain: 90, q: [] });
  roadStore().list.push(...roads);
  cityCrews().forEach((crew) => (crew.place = null));
  placeEveryone();
}

test("people can be sent to new fields only while there are some to make, and they go home afterwards", () => {
  start();
  assert.ok(!crewPlacesNow().includes("newFields"));
  start(canal(0.5));
  assert.ok(crewPlacesNow().includes("newFields"));
  const [crew] = cityCrews();
  const [eaten, spare] = [grainEaten(), spareGrain()];
  sendCrew(crew, "newFields");
  assert.equal(spareGrain(), spare - 3, "the warning about hunger counts them");
  assert.equal(grainEaten(), eaten + 3);
  now().roads.list[0].fields = 1;
  crewsCarryOn();
  assert.notEqual(crew.place, "newFields");
});

test("more groups have the fields ready sooner, and a season really makes as many as it says", () => {
  start(canal(0));
  assert.equal(fieldsReadyIn(), 12);
  cityCrews()
    .slice(0, 2)
    .forEach((crew) => sendCrew(crew, "newFields"));
  const seasons = fieldsReadyIn();
  assert.ok(seasons <= 4);
  passSeason();
  assert.ok(now().roads.list[0].fields > 1 / (seasons + 0.5), String(now().roads.list[0].fields));
});

test("finished fields have room for more people, and one more group comes from the city there", () => {
  start(canal(0));
  assert.equal(mostPeople(), 20);
  now().people = 20;
  now().grain = 90;
  assert.equal(newPeople(0.01), 0);
  now().roads.list[0].fields = 1;
  assert.equal(mostPeople(), 24);
  assert.equal(roomOnNewFields("thebes"), 4);
  assert.equal(newPeople(0.01), 3);
  assert.equal(newPeople(-0.03), 0, "nobody settles after a hungry year");
  assert.equal(groupsWithSettlers(4, 2), 3);
  assert.equal(groupsWithSettlers(4, 4), 4);
  assert.equal(groupsWithSettlers(5, 2), 2);
});

test("whoever came in one big year stops in one year too, with a warning that counts the seasons", () => {
  start();
  now().people = 24;
  peopleCame(1, false);
  assert.equal(now().booms, undefined, "ordinary growth leaves no gap");
  peopleCame(3, true);
  for (let i = 0; i < 15; i++) {
    assert.equal(whoStopsNext(), "");
    now().turn++;
    generationsPassSeason();
  }
  assert.equal(now().q.length, 1);
  assert.match(whoStopsNext(), /200 of them stop working in 3 seasons/);
  now().turn += 2;
  generationsPassSeason();
  assert.match(whoStopsNext(), /after this season/);
  now().turn++;
  generationsPassSeason();
  assert.equal(now().people, 22);
  assert.equal(now().q.length, 1);
  assert.equal(whoStopsNext(), "");
});
