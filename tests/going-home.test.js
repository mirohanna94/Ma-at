// People go home at dusk, and at dawn they are all back where they were before the land goes on.
import assert from "node:assert/strict";
import { test } from "node:test";
import { COMES_BACK, isNightAt, night, passNight, WALKS, wayHome } from "../src/movement/night-clock.js";
import { DAY_LASTS } from "../src/art/hours.js";

const STEP = 0.05;
const people = [0, 0.4, 1, 6, WALKS].flatMap((walk) => [0, 0.3, 0.7, 1].map((luck) => ({ walk, luck })));

// Goes through a day from noon to noon, and calls `look` in every picture.
function wholeDay(look, hourAt = (time) => (0.4 + time / DAY_LASTS) % 1) {
  Object.assign(night, { is: false, bed: 0, up: -1, slept: 0 });
  for (let time = 0; time < DAY_LASTS; time += STEP) {
    passNight(STEP, hourAt(time));
    look(hourAt(time));
  }
}

function neverJumps(hourAt) {
  const before = people.map(() => 0);
  wholeDay(() => {
    people.forEach(({ walk, luck }, i) => {
      const { walked, bent, straight } = night.is ? wayHome(walk, luck) : { walked: 0, bent: 0, straight: 0 };
      const done = walked + bent + straight;
      assert.ok(Math.abs(done - before[i]) < 0.2, `${walk} seconds away: from ${before[i]} to ${done}`);
      before[i] = done;
    });
  }, hourAt);
  assert.ok(!night.is && before.every((done) => done === 0));
}

test("nobody jumps on the way home or back", () => neverJumps());

test("nor when a scene brings the morning while they are still on their way", () => {
  // Three seconds after dusk it is suddenly early in the day.
  let dusk;
  neverJumps((time) => {
    const at = (0.4 + time / DAY_LASTS) % 1;
    dusk ??= isNightAt(at) ? time : undefined;
    return dusk !== undefined && time > dusk + 6 ? (0.05 + (time - dusk) / DAY_LASTS) % 0.6 : at;
  });
});

test("everybody is at home in the middle of the night, and the land stands still for less than half of the day", () => {
  let seen = false;
  wholeDay((at) => {
    if (Math.abs(at - 0.85) < 0.001) {
      seen = true;
      assert.ok(people.every(({ walk, luck }) => !walk || wayHome(walk, luck).isThere));
    }
  });
  assert.ok(seen);
  assert.ok(night.slept > COMES_BACK && night.slept < DAY_LASTS / 2, `${night.slept} seconds`);
});

test("nobody goes to bed while an enemy is there", () => {
  Object.assign(night, { is: false, bed: 0, up: -1, slept: 0 });
  passNight(1, 0.8, true);
  assert.equal(night.is, false);
  passNight(1, 0.8);
  assert.equal(night.is, true);
});
