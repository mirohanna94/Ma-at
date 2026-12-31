import { test } from "node:test";
import assert from "node:assert/strict";
// The game takes hold of the dice when it starts.
const real = Math.random;
let dice = real;
Math.random = () => dice();

const { newGame } = await import("../src/rules/new-game.js");
const game = await import("../src/rules/state.js");
const { fleet, loadOf } = await import("../src/rules/boats.js");
const { sendLoad } = await import("../src/rules/metals.js");
const {
  AT_THE_BANK,
  BLOCKS_A_TRIP,
  BLOCKS_IN_ONE,
  dragToTheBank,
  fetchStone,
  stoneComing,
  TRIPS,
  waitingAtQuarry,
} = await import("../src/rules/stone-boats.js");
const { boatHasSunk } = await import("../src/events/boats.js");
const { inUnits } = await import("../src/text/amounts.js");

const [FLOOD, PLANTING, HARVEST] = [0, 1, 2];
const aBoatBrings = (trips) => Math.round(trips * BLOCKS_A_TRIP) / BLOCKS_IN_ONE;
const ONE_BOAT = aBoatBrings(TRIPS.dry);

function withDice(value, does) {
  dice = () => value;
  try {
    return does();
  } finally {
    dice = real;
  }
}
function begin(boats = 1) {
  newGame();
  game.state.season = PLANTING;
  const ours = fleet();
  ours.boats = Array.from({ length: boats }, (_, id) => ({
    id: id + 1,
    n: `Boat ${id}`,
    built: game.state.turn,
  }));
  ours.id = boats;
}

test("a boat brings thirty-six small blocks at a time, and what she can’t bring waits at Aswan", () => {
  begin();
  assert.deepEqual(stoneComing(10), { comes: ONE_BOAT, waits: 10 - ONE_BOAT });
  assert.equal(
    withDice(0.99, () => fetchStone(10)),
    ONE_BOAT,
  );
  assert.equal(waitingAtQuarry(), 10 - ONE_BOAT);
  assert.equal(
    withDice(0.99, () => fetchStone(0)),
    ONE_BOAT,
    "nobody has to be cutting for it to come",
  );
});

test("two boats bring twice as much, and without a boat nothing comes", () => {
  begin(2);
  assert.equal(stoneComing(20).comes, 2 * ONE_BOAT);
  begin(0);
  assert.equal(
    withDice(0.99, () => fetchStone(5)),
    0,
  );
  assert.equal(waitingAtQuarry(), 5);
});

test("a boat that sets off with copper has less time for stone", () => {
  begin();
  sendLoad("copper", 2, 7);
  assert.ok(loadOf(fleet().boats[0]));
  const { comes } = stoneComing(20);
  assert.ok(comes > 0 && comes < ONE_BOAT);
  game.state.turn++;
  game.state.metals.loads = [];
  assert.equal(stoneComing(20).comes, ONE_BOAT);
});

test("a game saved before this goes on, with one boat and nothing waiting", () => {
  newGame();
  delete game.state.fleet;
  delete game.state.atQuarry;
  assert.deepEqual(stoneComing(2), { comes: 2, waits: 0 });
  assert.equal(game.state.fleet, undefined, "looking doesn’t change anything");
});

test("a boat can go down with one trip’s blocks, and divers can bring some of them up", () => {
  begin();
  const came = withDice(0, () => fetchStone(10));
  const { news, boats } = fleet();
  assert.equal(boats.length, 0);
  assert.equal(news.thing, "stone");
  assert.equal(news.lost, BLOCKS_A_TRIP / BLOCKS_IN_ONE);
  assert.ok(Math.abs(came + waitingAtQuarry() + news.lost - 10) < 0.11);
  const scene = boatHasSunk(news);
  assert.match(inUnits(scene.text), /She was carrying 36 blocks of stone/);
  assert.ok(scene.opts.some(({ t }) => /divers/.test(t)));
});

test("a boat brings far more in the flood, and most of all if the stone lies on the bank", () => {
  begin();
  game.state.season = FLOOD;
  assert.equal(stoneComing(30).comes, aBoatBrings(TRIPS.flood));
  assert.ok(TRIPS.flood > 2 * TRIPS.dry);
  game.state.season = HARVEST;
  dragToTheBank("guild");
  assert.equal(stoneComing(30).comes, ONE_BOAT, "it only helps once the water has come");
  Object.assign(game.state, { season: FLOOD, turn: game.state.turn + 1 });
  assert.equal(stoneComing(30).comes, aBoatBrings(TRIPS.flood * AT_THE_BANK.guild));
  game.state.turn += 3;
  assert.equal(stoneComing(30).comes, aBoatBrings(TRIPS.flood), "and only for one flood");
});
