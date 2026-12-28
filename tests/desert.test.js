// Checks that the far desert fills while Egypt does well and empties when it doesn't, and that the gold mine is far out.
import { test } from "node:test";
import assert from "node:assert/strict";
import { riverZ, WORK_SPOTS, workSpot } from "../src/map/geography.js";
import {
  alongTrack,
  DESERT_PLACES,
  DESERT_STAGES,
  MINE_TRACK,
  wayToFields,
} from "../src/map/desert-spots.js";
import { FARM_SPOTS, freeLand } from "../src/map/land-spots.js";
import { CAMPS } from "../src/map/river-life-spots.js";
import { desertMemory, desertOnce, desertStage, MOST_DESERT, stageAt } from "../src/rules/desert.js";
import { landMemory, landPassesSeason } from "../src/rules/land.js";
import { newGame } from "../src/rules/new-game.js";
import { state } from "../src/rules/state.js";

function passSeasons(count, folk) {
  for (let i = 0; i < count; i++) {
    state.flood = "fair";
    state.cities.forEach((city) => (city.folk = folk));
    landPassesSeason({ delta: 6, middle: 4, thebes: 4 });
    state.season = (state.season + 1) % 3;
  }
}
const lived = () => DESERT_PLACES.filter((place, index) => desertStage(index) > 0).length;

test("a happy Egypt fills the desert and an unhappy one leaves it", () => {
  newGame();
  landMemory();
  assert.equal(lived(), 0);
  passSeasons(3, 85);
  assert.ok(lived() > 1);
  passSeasons(20, 85);
  assert.ok(DESERT_PLACES.every((place, index) => desertStage(index) === DESERT_STAGES));
  passSeasons(4, 30);
  assert.ok(lived() < DESERT_PLACES.length);
  passSeasons(6, 30);
  assert.equal(lived(), 0);
  assert.ok(desertOnce(0) === DESERT_STAGES, "its ruins are remembered");
});

test("the first place is settled first and the last one can be finished", () => {
  assert.equal(stageAt(0, 1), 1);
  assert.equal(stageAt(1, 1), 0);
  assert.equal(stageAt(DESERT_PLACES.length - 1, MOST_DESERT), DESERT_STAGES);
});

test("news from the desert has words and a place", () => {
  newGame();
  passSeasons(1, 85);
  const news = landMemory().news.filter(({ at }) => at[0] === "desert");
  assert.ok(news.length && news.every(({ t, at }) => t && DESERT_PLACES[at[1]]));
});

test("a saved game without a desert gets the one it could keep", () => {
  newGame();
  passSeasons(20, 85);
  delete state.land.desert;
  state.turn = 20;
  assert.ok(desertMemory().alive > MOST_DESERT / 2);
});

test("the gold mine is far beyond the fields, and its track runs over land that is kept clear", () => {
  assert.ok(WORK_SPOTS.mine[1] > 20);
  const { x, z } = workSpot("mine");
  for (const spot of Object.values(FARM_SPOTS).flat()) {
    assert.ok(Math.hypot(spot.x - x, spot.z - z) > 7);
    for (const step of alongTrack(MINE_TRACK, 0.5)) {
      assert.ok(Math.hypot(spot.x - step.x, spot.z - step.z) > 1.2, `a farm at ${spot.x} is on the track`);
    }
  }
});

test("nothing else stands where people settle in the desert", () => {
  for (const { x, z } of DESERT_PLACES) {
    assert.ok(Math.abs(z - riverZ(x)) > 5);
    assert.ok(freeLand(x, z, 1.5), `something stands at ${x}, ${z}`);
    assert.ok(CAMPS.every((camp) => Math.hypot(camp.x - x, camp.z - z) > 4.5));
  }
  assert.ok(DESERT_PLACES.every((place) => wayToFields(place).length > 5));
});
