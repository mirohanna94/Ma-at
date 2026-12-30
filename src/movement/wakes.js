// The wake behind everything that moves on the water. It goes by the boats that were drawn in this frame (boats-afloat.js), so a
// new kind of boat has one by itself. A bigger boat and a faster one leave a longer, wider and whiter wake. It stays where
// it was made, spreads, and is gone some seconds after she has stopped.
import { finishWakes, putWake, ROWS, startWakes } from "../art/wake-look.js";
import { waterSurface } from "../art/water.js";
import { boatsNow } from "./boats-afloat.js";
import { eased, strength, wakeLength } from "./wake-size.js";

const LASTS = 9; // seconds
const LEAPS = 0.7; // further than this in one frame, and she was put somewhere else
const SPREADS = 0.23;

let trails = [];

const clamp = (value) => Math.min(1, Math.max(0, value));

// Which of the wakes is hers: boats have no names here, but between two frames each stays nearest to its own place.
function trailOf(boat, seconds) {
  let best = null;
  let least = LEAPS;
  for (const trail of trails) {
    if (trail.taken || Math.abs(trail.long - boat.long) > trail.long * 0.2) {
      continue;
    }
    const far = Math.hypot(boat.x - trail.x - trail.vx * seconds, boat.z - trail.z - trail.vz * seconds);
    if (far < least) {
      least = far;
      best = trail;
    }
  }
  return best;
}

function follow(boat, seconds) {
  let trail = trailOf(boat, seconds);
  if (!trail) {
    trail = { x: boat.x, z: boat.z, vx: 0, vz: 0, speed: 0, gone: 0, path: [], long: boat.long };
    trails.push(trail);
  }
  trail.taken = true;
  const [movedX, movedZ] = [boat.x - trail.x, boat.z - trail.z];
  if (seconds > 0) {
    const ease = Math.min(1, seconds * 6);
    trail.vx = movedX / seconds;
    trail.vz = movedZ / seconds;
    trail.speed += (Math.hypot(trail.vx, trail.vz) - trail.speed) * ease;
  }
  trail.gone += Math.hypot(movedX, movedZ);
  const { ahead } = boat;
  const forward = movedX * ahead[0] + movedZ * ahead[1] < 0 ? -1 : 1;
  if (Math.hypot(movedX, movedZ) > 1e-5) {
    trail.ahead = [ahead[0] * forward, ahead[1] * forward];
  }
  Object.assign(trail, { x: boat.x, z: boat.z, long: boat.long, wide: boat.wide });
  const last = trail.path[0];
  if (!last || trail.gone - last.gone > boat.long * 0.22) {
    trail.path.unshift({ x: boat.x, z: boat.z, gone: trail.gone, speed: trail.speed, age: 0 });
  }
}

const rows = Array.from({ length: ROWS }, () => ({}));
function draw(trail, height) {
  const { long, wide, path, ahead } = trail;
  if (!ahead || path.length < 2) {
    return;
  }
  const now = { x: trail.x, z: trail.z, gone: trail.gone, speed: trail.speed, age: 0 };
  const nose = long * 0.8; // where her bow meets the water
  // From the bow, over her middle, and then back along the way she came.
  const bow = { ...now, x: now.x + ahead[0] * nose, z: now.z + ahead[1] * nose, gone: now.gone + nose };
  const line = [bow, now, ...path.filter(({ gone }) => now.gone - gone > long * 0.08)];
  const longest = wakeLength(long, Math.max(...line.map(({ speed }) => speed))) + long;
  const end = Math.min(longest, bow.gone - line.at(-1).gone);
  if (end < long * 1.2) {
    return;
  }
  let from = 0;
  for (let i = 0; i < ROWS; i++) {
    const share = i / (ROWS - 1);
    const behind = end * share * (0.45 + 0.55 * share); // closer together at the boat, where it turns most
    while (from + 2 < line.length && bow.gone - line[from + 1].gone < behind) {
      from++;
    }
    const [one, two] = [line[from], line[from + 1]];
    const part = clamp((bow.gone - behind - one.gone) / (two.gone - one.gone || 1));
    const mix = (key) => one[key] + (two[key] - one[key]) * part;
    const row = rows[i];
    row.x = mix("x");
    row.z = mix("z");
    row.behind = behind;
    const beside = wide * (0.1 + 0.8 * Math.sqrt(clamp(behind / long)));
    const past = Math.max(0, behind - long * 0.6);
    row.reach = beside + (SPREADS * past) / (1 + past / (long * 14)) + wide * 0.35;
    const strong = strength(mix("speed"));
    const fresh = 1 - eased(mix("age") / LASTS);
    row.much = strong * fresh * (1 - eased((behind - longest * 0.35) / (longest * 0.65)));
    row.churn = (1 - eased((behind - long * 1.8) / (longest * 0.6))) * eased((behind - long) / (long * 0.6));
  }
  rows.at(-1).much = 0;
  for (let i = 0; i < ROWS; i++) {
    const [one, two] = [rows[Math.max(0, i - 3)], rows[Math.min(ROWS - 1, i + 3)]];
    const length = Math.hypot(two.x - one.x, two.z - one.z) || 1;
    rows[i].sideX = -(two.z - one.z) / length;
    rows[i].sideZ = (two.x - one.x) / length;
  }
  putWake(rows, height, wide);
}

export function animateWakes(seconds) {
  trails.forEach((trail) => (trail.taken = false));
  boatsNow().forEach((boat) => follow(boat, seconds));
  const height = waterSurface() + 0.008;
  startWakes();
  for (const trail of trails) {
    if (!trail.taken) {
      trail.speed = trail.vx = trail.vz = 0; // she isn't drawn any more, and what she left dies down
    }
    trail.path.forEach((spot) => (spot.age += seconds));
    while (trail.path.length && trail.path.at(-1).age > LASTS) {
      trail.path.pop();
    }
    draw(trail, height);
  }
  trails = trails.filter(({ taken, path }) => taken || path.length);
  finishWakes();
}
