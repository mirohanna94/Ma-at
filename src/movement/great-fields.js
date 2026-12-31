// The three great fields, plant by plant. After the flood people hoe one place after another, and what they sowed comes up
// behind them. In the harvest a plant falls when the sickle reaches it, and stubble and sheaves are left.
// Nothing here changes the numbers of the game.
import { clearOfQuays, quayBetween } from "../art/city-models.js";
import { cropSpots } from "../art/fields.js";
import { cropsBuiltOver, plants } from "../art/seasons.js";
import { putThing } from "../art/river-life-models.js";
import { clamp } from "../lib/maths.js";
import { riverZ } from "../map/geography.js";
import { unevenness } from "../map/land-spots.js";
import { state } from "../rules/state.js";
import { monthNow, MONTHS } from "../rules/time.js";
import { landShows, view } from "./camera.js";
import { landHasTurned } from "./season-turn.js";
import { lastBlow } from "./strokes.js";

export const LONG_AGO = 1000; // seconds
const BLOWS_A_PLANT = 4;
const REACH = 0.42; // from somebody's feet to where their tool lands
const SHEAF_FROM = 2.6;
const EATEN_BEFORE = 0.75; // how much of the older stubble is gone when a game is opened
const SHEAF_EVERY = 3;
const GATHERING = 7; // seconds bent over what they have just cut
const SECONDS_A_PLANT = 6; // so that a field is worked through the whole month, and not in one rush
const AT_ONCE = 3;
const HIGH_UP = 48;
const CATCHING_UP = 8; // seconds
const ELBOW_ROOM = 0.8;

const spotsOf = {};
let fields = {};

function plantsOf(place) {
  spotsOf[place] ??= cropSpots.flatMap((spot, index) => (spot[5] === place ? [index] : []));
  return spotsOf[place].filter((index) => {
    const [x, , z] = cropSpots[index];
    return plants[index]?.growing && !cropsBuiltOver.has(index) && clearOfQuays(x, z) === x;
  });
}

/** Which great field has plants of its own at x, or null. */
export function greatFieldAt(x) {
  return cropSpots.find((spot) => Math.abs(spot[0] - x) < 0.7)?.[5] ?? null;
}

const sideOf = (x, z) => (z > riverZ(x) ? 1 : -1);
export const plantsAt = (place) => fields[place]?.list ?? [];
export const hasSheaf = (index) => index % SHEAF_EVERY === 0;
const isDone = (index) => plants[index].worked !== 0;

// How many plants should have been worked at the start of this month, and by the end of it.
function shares(place, count) {
  const planted = state.season === 2 ? (state.planted[place] ?? state.at[place]) : state.at[place];
  const all = count * clamp(state.at[place] / Math.max(1, planted), 0, 1);
  // Everything is sown in the first two months, and reaped over all four.
  const months = state.season === 1 ? MONTHS / 2 : MONTHS;
  const by = (month) => Math.min(1, month / months);
  return [Math.floor(all * by(monthNow() - 1)), Math.ceil(all * by(monthNow()))];
}

/** Catches up with the month, once for each picture. Work from the months before is finished, wherever nobody has got to. */
export function passFieldTime(seconds) {
  for (const place of ["delta", "middle", "thebes"]) {
    const list = state.season ? plantsOf(place) : [];
    const key = [state.reign, state.turn, monthNow(), state.season].join();
    const before = fields[place];
    const [least, most] = shares(place, list.length);
    const sameMonth = before?.key === key;
    const field = {
      key,
      list,
      claimed: new Set(),
      since: sameMonth ? before.since + seconds : 0,
      // From the picture before: how many plants were taken, and how long the most patient reaper has been at theirs.
      taken: before?.claimed.size ?? 0,
      patience: before?.longest ?? 0,
      longest: 0,
    };
    fields[place] = field;
    const allowed = () => Math.min(most, least + AT_ONCE + Math.floor(field.since / SECONDS_A_PLANT));
    // `left` may fall by now, and `remaining` by the end of the month.
    const measure = () => {
      const done = list.filter(isDone).length;
      field.left = allowed() - done;
      field.remaining = most - done;
    };
    measure();
    if (!list.length || (sameMonth && before.list.length)) {
      continue;
    }
    // A game that has just been opened shows the work as it is. When a month turns, the rest falls bit by bit.
    const opened = !before?.list.length || before.season !== state.season;
    let behind = least - list.filter(isDone).length;
    for (const index of list) {
      if (behind > 0 && !isDone(index)) {
        if (opened && state.season === 2 && unevenness(index, 11) < EATEN_BEFORE) {
          Object.assign(plants[index], { cleared: 1, sheafTaken: true });
        }
        plants[index].worked = opened ? LONG_AGO : -0.01 - unevenness(index, 7) * CATCHING_UP;
        behind--;
      }
    }
    measure();
  }
  for (const place in fields) {
    fields[place].season = state.season;
  }
}

function nearest(field, person, from) {
  let best = -1;
  let shortest = Infinity;
  for (const index of field.list) {
    const [x, , z] = cropSpots[index];
    if (isDone(index) || field.claimed.has(index) || sideOf(x, z) !== from.side || !landHasTurned(x)) {
      continue;
    }
    if (quayBetween(x, from.x, from.side)) {
      continue; // others work there
    }
    // Close to where they are, and not too far from the others of their group.
    let far = Math.hypot(x - from.x, z - from.z) + Math.hypot(x - from.homeX, z - from.homeZ) * 0.25;
    for (const other of field.claimed) {
      // Nobody likes a sickle swinging right beside them.
      far += Math.hypot(x - cropSpots[other][0], z - cropSpots[other][2]) < ELBOW_ROOM ? 1 : 0;
    }
    if (far < shortest) {
      shortest = far;
      best = index;
    }
  }
  return best;
}

/**
 * Where somebody in a great field stands and what they do. `person` is kept from one picture to the next, and `beat` is where
 * they are in the movement of their work. Gives null when there is nothing for them to do there.
 */
export function workInField(place, person, job, beat, homeX, homeZ, seconds) {
  const field = fields[place];
  if (!field?.list.length || (job !== "sickle" && job !== "hoe")) {
    return null;
  }
  person.gather = Math.max(0, (person.gather ?? 0) - seconds);
  const { x = homeX, z = homeZ } = person;
  if (person.gather > 0 && person.stand) {
    return { ...person.stand, job: "mould" };
  }
  const isOutOfReach = (index) => {
    const [plantX, , plantZ] = cropSpots[index];
    return x !== null && quayBetween(plantX, x, sideOf(plantX, plantZ));
  };
  if (
    person.plant === undefined ||
    isDone(person.plant) ||
    !field.list.includes(person.plant) ||
    isOutOfReach(person.plant)
  ) {
    person.plant = undefined;
    if (field.remaining > Math.max(field.claimed.size, field.taken)) {
      const from = { x: x ?? homeX, z: z ?? homeZ, homeX, homeZ, side: sideOf(homeX, homeZ) };
      const found = nearest(field, person, from);
      person.plant = found < 0 ? undefined : found;
      person.blows = null;
    }
  }
  if (person.plant === undefined) {
    // This month's share is done, so they bind sheaves, or weed between the rows.
    const stand = person.stand ?? { x: homeX, z: homeZ, turn: homeX };
    return { ...stand, job: state.season === 2 ? "mould" : job };
  }
  field.claimed.add(person.plant);
  const [plantX, , plantZ] = cropSpots[person.plant];
  if (person.blows === null) {
    // They come up to it from the side they are on.
    const turn = Math.atan2(plantX - (x ?? homeX), plantZ - (z ?? homeZ)) || 0;
    person.stand = { x: plantX - Math.sin(turn) * REACH, z: plantZ - Math.cos(turn) * REACH, turn };
    person.blows = -1;
  }
  const blow = lastBlow(job, beat);
  const there = Math.hypot(person.stand.x - (x ?? homeX), person.stand.z - (z ?? homeZ)) < 0.05;
  if (!there || !blow) {
    person.first = null;
  } else {
    person.first ??= blow.count;
    const blows = blow.count - person.first;
    field.longest = Math.max(field.longest, blows);
    if (blows >= BLOWS_A_PLANT && blows >= field.patience && field.left > 0) {
      plants[person.plant].worked = 0.001;
      plants[person.plant].turn = person.stand.turn;
      person.gather = state.season === 2 ? GATHERING : 0;
      field.left--;
      field.remaining--;
      field.longest = 0;
      field.claimed.delete(person.plant);
    }
  }
  return { ...person.stand, job };
}

/** Stubble, sheaves and turned earth, where the work has been done. */
export function drawFieldWork() {
  // From high up nobody could make them out.
  const near = clamp((HIGH_UP - view.d) / 10, 0, 1);
  if (!near) {
    return;
  }
  cropSpots.forEach(([x, y, z, , turn], index) => {
    const plant = plants[index];
    if (!plant?.left || plant.left < 0.03 || !landShows(x)) {
      return;
    }
    if (plant.tilled) {
      for (const row of [-0.1, 0.1]) {
        putThing("furrow", x, y - 0.03, z + row, 0.1 * (turn - 1.5), [0.5 * plant.left * near, 1, 1.2]);
      }
      return;
    }
    putThing("stubble", x, y - 0.01, z, turn, [1.3 * plant.left, plant.left * near, 1.3 * plant.left]);
    if (hasSheaf(index) && !plant.sheafTaken) {
      const size = clamp((plant.worked - SHEAF_FROM) * 2, 0, 1);
      if (size > 0.02) {
        putThing("sheaf", x + 0.1, y - 0.01, z + 0.08, turn, size * near * 1.15);
      }
    }
  });
}
