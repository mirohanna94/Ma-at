// A scribe goes down to the vineyard when the jars are shut, writes on them and comes home again.
import assert from "node:assert/strict";
import { test } from "node:test";

globalThis.matchMedia ??= () => ({ matches: false, addEventListener() {} });

const { newGame } = await import("../src/rules/new-game.js");
const { beginTowns } = await import("../src/rules/towns.js");
const { cityCrews } = await import("../src/rules/city-crews.js");
const rules = await import("../src/rules/state.js");
const { makeGuildOf } = await import("../src/guilds/guilds.js");
const { CITY_SPOTS, riverZ, workSpot } = await import("../src/map/geography.js");
const { passRiverTime } = await import("../src/movement/river-clock.js");
const { startTraffic } = await import("../src/movement/river-traffic.js");
const { view } = await import("../src/movement/camera.js");
const boat = await import("../src/movement/scribes-boat.js");

view.x = 500; // nothing is drawn, only moved
const STEP = 0.1;
const MEMPHIS = 1;
const teach = (city, trade) =>
  cityCrews()
    .filter((crew) => crew.city === city)
    .forEach((crew) => makeGuildOf(crew, trade));

// Plays the river for a while. Gives back everything that he did, in order, and checks that the boat never jumps.
function play(seconds) {
  const did = [];
  let last = null;
  for (let passed = 0; passed < seconds; passed += STEP) {
    passRiverTime(STEP);
    startTraffic();
    boat.animateScribesBoat(STEP, passed);
    const now = boat.whereScribeIs();
    if (!now) {
      return did;
    }
    if (last) {
      const moved = Math.hypot(now.boat.x - last.x, now.boat.d - last.d);
      assert.ok(moved < 0.3, `the boat jumps ${moved.toFixed(2)} while ${now.stage}`);
      if (moved > 0.02) {
        const { turn, x, d } = now.boat;
        const aside =
          (now.boat.d - last.d + riverZ(x) - riverZ(last.x)) * Math.sin(turn) - (x - last.x) * Math.cos(turn);
        assert.ok(Math.abs(aside) < moved * 0.5, `she slides sideways while ${now.stage} at ${d.toFixed(1)}`);
      }
      const turned = Math.abs(now.boat.turn - last.turn);
      assert.ok(turned < 0.5, `the boat spins ${turned.toFixed(2)} while ${now.stage}`);
    }
    last = now.boat;
    if (did.at(-1) !== now.stage) {
      did.push(now.stage);
    }
  }
  return did;
}

function vintage() {
  newGame();
  beginTowns();
  Object.assign(rules.state, { season: 2, turn: 23, aud: 4, last: [{}, {}, { vines: 2 }] });
}
const flood = (month) => Object.assign(rules.state, { season: 0, turn: 24, aud: 5 - month });

test("a scribe is rowed to the vineyard, writes, and is rowed home", () => {
  vintage();
  teach(2, "winemakers");
  teach(MEMPHIS, "scribes");
  assert.deepEqual(play(3), ["home"]);
  assert.ok(Math.abs(boat.whereScribeIs().boat.x - CITY_SPOTS[MEMPHIS].x) < 6);
  flood(1);
  assert.deepEqual(play(60), ["out", "landing", "walking", "there"]);
  assert.ok(Math.abs(boat.whereScribeIs().boat.x - workSpot("vines").x) < 5);
  flood(4);
  assert.deepEqual(play(60), ["leaving", "back", "mooring", "home"]);
});

test("nobody goes when there's no new wine, or no guild of scribes", () => {
  vintage();
  teach(2, "winemakers");
  assert.deepEqual(play(3), []);
  teach(MEMPHIS, "scribes");
  rules.state.last = [{}, {}, {}];
  flood(1);
  assert.deepEqual(play(20), ["home"]);
});

test("whoever opens the game in the middle of the bottling finds him at the jars", () => {
  vintage();
  play(1);
  teach(2, "winemakers");
  teach(MEMPHIS, "scribes");
  flood(2);
  assert.deepEqual(play(3), ["there"]);
});
