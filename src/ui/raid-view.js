// The view while a city is being taken. It goes to what is happening by itself, until the player drags or zooms. From then on it
// stays where they put it, until they ask to see it all again.
import { byId } from "../lib/dom.js";
import { riverZ } from "../map/geography.js";
import { screenHeight, screenWidth, viewGoal } from "../movement/camera.js";
import { raid, RAID_LASTS } from "../movement/raid-clock.js";
import { sound } from "../sound/music.js";

// How far away the view is, and how low, for each part of a raid.
const WIDE = { d: 24, el: 0.66 };
const RAID_VIEWS = { osiris: { d: 14, el: 0.52 } };
const NARROW = 1.35; // a phone held upright sees less to the sides, so it has to stand further back

let latest = null;
export function showRaidPart(what, where) {
  latest = { what, where };
  if (raid.steered) {
    return;
  }
  const { d, el } = RAID_VIEWS[what] ?? WIDE;
  const { x, z } = where;
  const away = screenWidth < screenHeight ? d * NARROW : d;
  Object.assign(viewGoal, { x, z: z - riverZ(x) * 0.6, el, d: away });
}

function steer(mine) {
  raid.steered = mine;
  byId("raidfollow").hidden = !mine;
}

// The player has moved the view with their own hands.
export function raidIsSteered() {
  if (raid.city >= 0 && !raid.steered) {
    steer(true);
  }
}

// Finishes when it has been seen to the end, or when the player has seen enough.
export function untilRaidIsOver() {
  const bar = byId("raidbar");
  steer(false);
  bar.hidden = false;
  document.body.classList.add("raided");
  return new Promise((done) => {
    const finish = () => {
      clearInterval(looking);
      clearTimeout(timer);
      bar.hidden = true;
      document.body.classList.remove("raided");
      done();
    };
    byId("raidfollow").onclick = () => {
      sound.sfx("page");
      steer(false);
      if (latest) {
        showRaidPart(latest.what, latest.where);
      }
    };
    byId("raidgo").onclick = finish;
    const looking = setInterval(() => raid.age >= RAID_LASTS && finish(), 100);
    // On a slow phone the raid plays slower than the clock, and should still be seen to the end.
    const timer = setTimeout(finish, RAID_LASTS * 4000);
  });
}
