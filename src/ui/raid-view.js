// The view while a city is being raided. It goes to one part of the fight after another by itself, until the player drags,
// zooms, or taps on two men who are fighting. From then on it stays where they put it, until they ask to follow again.
import { byId } from "../lib/dom.js";
import { riverZ } from "../map/geography.js";
import { screenHeight, screenWidth, viewGoal } from "../movement/camera.js";
import { groundAt, screenAt } from "../movement/picking.js";
import { raid, RAID_LASTS } from "../movement/raid-clock.js";
import { sound } from "../sound/music.js";

// How far away the view is, and how low, for each part of a raid.
export const RAID_WIDE = { d: 21, el: 0.66 };
export const RAID_VIEWS = {
  coming: { d: 19, el: 0.52 },
  comescharge: { d: 17, el: 0.5 },
  comesarrows: { d: 17, el: 0.5 },
  comeswall: { d: 16, el: 0.5 },
  clash: { d: 9.6, el: 0.46 },
  pairs: { d: 12, el: 0.55 },
  roofs: { d: 7.6, el: 0.5, back: 0.7 },
  duel: { d: 6, el: 0.4, back: 0.3 },
  lastMan: { d: 8.6, el: 0.42 },
  backToBack: { d: 8.6, el: 0.42 },
  rout: { d: 11, el: 0.46 },
};
const ONE_FIGHT = { d: 5.4, el: 0.42, back: 0.35 };
// A phone held upright sees less to the sides, so it has to stand further back.
const NARROW = 1.45;
const FINGER = 90; // how many pixels away from a fight a tap may be

const isNarrow = () => screenWidth < screenHeight;

function goTo({ x, z, y = 0 }, { d, el, back = 0 }) {
  // What stands on a roof is seen a little further back than the ground below it.
  Object.assign(viewGoal, { x, z: z - 0.2 - back - y * 0.8 - riverZ(x) * 0.6, el, d });
}

let latest = null;
// Called with each new part of the raid, and where it is. `city` is where the city itself is.
export function showRaidPart(what, where, city) {
  latest = { what, where, city };
  if (raid.steered) {
    return;
  }
  const look = RAID_VIEWS[what] ?? RAID_WIDE;
  const narrow = isNarrow();
  const near = look.d < 9 ? 8.5 : 15;
  goTo(where, {
    ...look,
    d: narrow ? Math.max(near, look.d * NARROW) * (look === RAID_WIDE ? 0.72 : 1) : look.d,
  });
  // In the fight the view is on the fight. Afterwards it takes in the city, and leans towards Osiris.
  if (!RAID_VIEWS[what] && !narrow) {
    viewGoal.x = city.x + (where.x - city.x) * 0.5;
  }
}

const fightsNow = () => raid.fights.filter(({ from, to }) => raid.age > from - 0.4 && raid.age < to);

function steer(mine) {
  raid.steered = mine;
  byId("raidfollow").hidden = !mine;
}

function goToFight(fight) {
  steer(true);
  goTo(fight, isNarrow() ? { ...ONE_FIGHT, d: ONE_FIGHT.d * NARROW } : ONE_FIGHT);
  raid.watched = fight;
}

function nextFight() {
  const fights = fightsNow();
  if (fights.length) {
    goToFight(fights[(fights.indexOf(raid.watched) + 1) % fights.length]);
  }
}

// The player has moved the view with their own hands.
export function raidIsSteered() {
  if (raid.city >= 0 && !raid.steered) {
    steer(true);
  }
}

export function tapInRaid(left, top) {
  const gapTo = (fight) => {
    const [x, y] = screenAt({ x: fight.x, y: fight.y + 0.04, z: fight.z }, 0.35);
    return Math.hypot(x - left, y - top);
  };
  const [nearest] = fightsNow().sort((one, other) => gapTo(one) - gapTo(other));
  if (nearest && gapTo(nearest) < FINGER) {
    goToFight(nearest);
    return;
  }
  const ground = groundAt(left, top);
  if (ground) {
    steer(true);
    goTo(ground, { d: Math.max(ONE_FIGHT.d, viewGoal.d * 0.65), el: viewGoal.el });
  }
}

// Finishes when it has been seen to the end, or when the player has seen enough.
export function untilRaidIsOver() {
  const bar = byId("raidbar");
  const coarse = matchMedia("(pointer: coarse)").matches;
  byId("raidhint").textContent = coarse
    ? "Tap a fight, or pinch, to get closer."
    : "Click a fight, or scroll, to get closer.";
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
    byId("raidnext").onclick = () => {
      sound.sfx("page");
      nextFight();
    };
    byId("raidfollow").onclick = () => {
      sound.sfx("page");
      steer(false);
      if (latest) {
        showRaidPart(latest.what, latest.where, latest.city);
      }
    };
    byId("raidgo").onclick = finish;
    const looking = setInterval(() => {
      byId("raidnext").hidden = !fightsNow().length;
      if (raid.age >= RAID_LASTS) {
        finish();
      }
    }, 100);
    // On a slow phone the raid plays slower than the clock, and should still be seen to the end.
    const timer = setTimeout(finish, RAID_LASTS * 4000);
  });
}
