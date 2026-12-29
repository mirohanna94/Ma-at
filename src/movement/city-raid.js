// A city being taken: the enemy runs in from the desert, the people run out along the river, the houses burn, and the
// walls come down from the gate backwards. Outside Abydos they put ropes round the great Osiris and pull him over.
// None of them has ever cut stone, so they hit whatever they can reach. raid-clock.js says when each thing happens.
import { Color } from "three";
import { cityModels } from "../art/city-models.js";
import { HALF_DEPTH, HALF_WIDTH } from "../art/city-buildings.js";
import { leanOsiris } from "../art/osiris-statue.js";
import { putThing } from "../art/river-life-models.js";
import { showState } from "../art/show-state.js";
import { clamp } from "../lib/maths.js";
import { riverZ } from "../map/geography.js";
import { OSIRIS_SPOT, unevenness } from "../map/land-spots.js";
import { riverHalfWidth } from "../map/river-shape.js";
import { ABYDOS } from "../rules/upkeep.js";
import { state } from "../rules/state.js";
import { sound } from "../sound/music.js";
import { puffAt } from "./dust.js";
import { drawAt } from "./land-people.js";
import { jobPose, walkPose } from "./poses.js";
import { FIRE, GOD, OSIRIS, raid, RAID_LASTS, WALLS } from "./raid-clock.js";
import { standingHeight } from "./river-people.js";
import { withSkin } from "./skeleton.js";

const NUMBER = 9000;
const RUNNING = 2.3; // how fast they come
const FLEEING = 1.5;
const STRIDE = 0.075;
const SKINS = {
  kush: new Color(0.5, 0.42, 0.38),
  libya: new Color(1.12, 1.06, 1),
  coast: new Color(1.02, 0.98, 0.95),
};
const JOBS = ["chop", "maul", "chop", "drill"];
const CARRIED = { chop: "axe", maul: "maul", drill: "spear" };
const LOADS = ["basket", "stick", "carriedJar", undefined, "sheaf"];

// Where they stand to break things: along the front, at both ends, and round the golden god if there is one.
function posts({ x, z }, hasGod) {
  const places = [];
  for (let i = 0; i < 9; i++) {
    const across = (i / 8 - 0.5) * 2 * (HALF_WIDTH - 0.15);
    if (Math.abs(across) > 0.3 && !(hasGod && across > 0.6)) {
      places.push({ x: x + across, z: z + HALF_DEPTH + 0.36 + (i % 2) * 0.12, facing: Math.PI });
    }
  }
  for (const end of [-1, 1]) {
    for (let i = 0; i < 4; i++) {
      places.push({ x: x + end * (HALF_WIDTH + 0.4), z: z - 0.75 + i * 0.5, facing: (-end * Math.PI) / 2 });
    }
  }
  if (hasGod) {
    for (let i = 0; i < 6; i++) {
      const angle = -1.1 + i * 0.52;
      const [out, on] = [Math.sin(angle) * 0.72, Math.cos(angle) * 0.72];
      places.push({
        x: x + 1.25 + out,
        z: z + HALF_DEPTH + 0.62 + on,
        facing: angle + Math.PI,
        god: true,
      });
    }
  }
  return places;
}

const isWet = (x, z) => Math.abs(z - riverZ(x)) < riverHalfWidth(x) + 0.1;

// A man who runs through these places and is `gone` far along them. Returns false once he has arrived.
function runs(points, gone, number, load, amount = 1.35) {
  let left = gone;
  for (let i = 1; i < points.length; i++) {
    const [fromX, fromZ] = points[i - 1];
    const [toX, toZ] = points[i];
    const length = Math.hypot(toX - fromX, toZ - fromZ);
    if (left < length) {
      const x = fromX + ((toX - fromX) * left) / length;
      const z = fromZ + ((toZ - fromZ) * left) / length;
      if (!isWet(x, z)) {
        const pose = walkPose(gone / STRIDE, amount, load, gone * 6 + number);
        pose.bend += 0.16;
        drawAt(x, z, Math.atan2(toX - fromX, toZ - fromZ), pose, number);
      }
      return true;
    }
    left -= length;
  }
  return false;
}

function raiders(model, places, age, time) {
  const { x, z } = model;
  const back = z > riverZ(x) ? 1 : -1; // where the desert is
  places.forEach((post, i) => {
    const number = NUMBER + i;
    const uneven = unevenness(i, 4.3);
    const end = post.x < x ? -1 : 1;
    const from = [x + end * (5.5 + uneven * 2), z + back * (3.5 + unevenness(i, 2.1) * 2)];
    const round = [x + end * (HALF_WIDTH + 0.95 + uneven * 0.4), z + (back > 0 ? HALF_DEPTH + 1 : -0.6)];
    const job = post.god ? JOBS[i % 2] : JOBS[i % 4];
    const gone = (age - uneven * 1.1) * RUNNING;
    if (gone < 0 || runs([from, round, [post.x, post.z]], gone, number, CARRIED[job])) {
      return;
    }
    // When there's nothing left to hit, some shout about it, and others go in for what they can carry.
    const finished = age > (post.god ? GOD : WALLS[1]) + 0.6 + uneven;
    if (finished && i % 3 === 0) {
      const away = (age - (post.god ? GOD : WALLS[1]) - 0.6 - uneven) * 1.1;
      runs([[post.x, post.z], round, from], away, number, "basket", 0.9);
    } else {
      const pose = jobPose(finished ? "protest" : job, time * (finished ? 1.6 : 4.4 + uneven) + i * 1.9);
      drawAt(post.x, post.z, post.facing + (unevenness(i, 8) - 0.5) * 0.6, pose, number);
    }
  });
}

// Out of the gate and along the river, with whatever they could pick up. What they drop stays in the road.
function people({ x, z }, age) {
  for (let i = 0; i < 20; i++) {
    const uneven = unevenness(i, 6.1);
    const away = i % 2 ? 1 : -1;
    const gone = (age - 0.4 - i * 0.24) * FLEEING * (0.85 + uneven * 0.3);
    const front = z + HALF_DEPTH + 0.95 + uneven * 0.45;
    const river = riverZ(x + away * 7);
    const beside = river + Math.sign(z - river) * (riverHalfWidth(x + away * 7) + 0.9 + uneven);
    const load = LOADS[i % LOADS.length];
    const points = [
      [x, z + HALF_DEPTH],
      [x + away * 0.25, front],
      [x + away * 2.6, front],
      [x + away * 7, beside],
      [x + away * 14, beside],
    ];
    if (gone > 0) {
      const drops = i % 5 === 0 && gone > 3;
      runs(points, gone, NUMBER + 60 + i, drops ? undefined : load);
      if (drops && !isWet(x + away * 2, front)) {
        putThing("emptyBasket", x + away * 2, standingHeight(x + away * 2, front), front, i, 1.1, 0.9);
      }
    }
  }
}

const BURNING = [
  [-1.15, 1.2],
  [1.75, 0.5],
  [-2.05, -0.4],
  [0.7, 1.45],
  [-0.5, 1.4],
  [2.1, -0.75],
  [0.1, 1.9],
];
function flames({ x, z }, age, time) {
  BURNING.forEach(([across, on], i) => {
    const grown = clamp((age - FIRE - i * 0.7) / 1.6, 0, 1);
    if (grown > 0) {
      const flicker = 1 + Math.sin(time * 11 + i * 2) * 0.16 + Math.sin(time * 17 + i) * 0.1;
      const [fireX, fireZ] = [x + across, z + on];
      const size = grown * (0.95 + (i % 3) * 0.25);
      putThing("fire", fireX, standingHeight(fireX, fireZ), fireZ, i, [size, size * flicker, size]);
    }
  });
}

const NECK = 2.35;
const ROPES = [-0.55, 0, 0.55];
const MEN_ON_A_ROPE = 4;
// Three lines of men beside him, on the dry ground along the bank. The ropes hang from his neck to their hands, and he
// comes down on his side towards them.
function pullOsirisDown(age, time) {
  const { x, z } = OSIRIS_SPOT;
  const [tight, down] = OSIRIS;
  const share = clamp((age - tight) / (down - tight), 0, 1);
  // He rocks a little further each time, and then he goes.
  const rocking = Math.max(0, Math.sin(share * 19)) * 0.09 * share;
  const lean = share < 0.72 ? rocking : rocking * 0.3 + ((share - 0.72) / 0.28) ** 2.2;
  leanOsiris(age < down ? lean : 0);
  const angle = lean * 1.45;
  const [neckX, neckY] = [x - NECK * Math.sin(angle), 0.1 + NECK * Math.cos(angle)];
  const pulled = share * 0.6;
  ROPES.forEach((across, line) => {
    const handX = x - 2.3 - pulled;
    for (let i = 0; i < MEN_ON_A_ROPE; i++) {
      const number = NUMBER + 100 + line * 10 + i;
      const at = [handX - 0.1 - i * 0.34, z + across * (1 + i * 0.12)];
      const arriving = (age - 0.8 - unevenness(number, 1) * 0.8) * RUNNING;
      const from = [at[0] - 1.5, z - 5.5];
      if (arriving < 0 || runs([from, at], arriving, number)) {
        continue;
      }
      if (age < down) {
        const pose = walkPose(pulled * 9 + i + Math.sin(time * 5) * 0.3, 0.9, "haul");
        drawAt(...at, -Math.PI / 2, pose, number);
      } else {
        // Then they go at the pieces.
        const side = (line + i) % 2 ? 1 : -1;
        const place = [x - 0.85 - ((i * 3 + line) / 11) * 1.9, z + side * (0.62 + line * 0.08)];
        const since = (age - down - 0.35) * RUNNING;
        if (!runs([at, place], Math.max(0, since), number, "axe")) {
          drawAt(...place, side > 0 ? Math.PI : 0, jobPose(JOBS[i % 2], time * 5 + i * 2), number);
        }
      }
    }
    if (age > 2.6 && age < down) {
      const handY = standingHeight(handX, z + across) + 0.36;
      const [dx, dy, dz] = [handX - neckX, handY - neckY, across];
      const flat = Math.hypot(dx, dz);
      const middle = [neckX + dx / 2, (neckY + handY) / 2, z + dz / 2];
      const length = Math.hypot(flat, dy);
      putThing("ropeAlong", ...middle, Math.atan2(dx, dz), [1.8, 1.8, length], -Math.atan2(dy, flat));
    }
  });
}

let shownAt = 0;
const since = (moment, age) => shownAt < moment && age >= moment;

export function animateRaid(seconds, time) {
  if (raid.city < 0) {
    shownAt = 0;
    return;
  }
  const { city } = raid;
  const age = (raid.age = Math.min(RAID_LASTS, raid.age + Math.min(seconds, 0.1)));
  const model = cityModels[city];
  const atAbydos = city === ABYDOS;
  if (since(FIRE, age) || since(GOD, age) || (atAbydos && since(OSIRIS[1], age))) {
    showState();
    sound.sfx(age < GOD - 1 && !atAbydos ? "bad" : "heavy");
  }
  // Dust where the walls are coming down.
  for (let moment = WALLS[0]; moment < WALLS[1]; moment += 1.1) {
    if (since(moment, age)) {
      const across = unevenness(moment, 3) - 0.5;
      puffAt(model.x + across * 2.6, model.z + HALF_DEPTH - ((moment - WALLS[0]) / 8) * 2);
      sound.sfx("heavy");
    }
  }
  if (atAbydos && since(OSIRIS[1], age)) {
    puffAt(OSIRIS_SPOT.x, OSIRIS_SPOT.z + 1.5);
  }
  shownAt = age;
  withSkin(SKINS[state.invasion?.foe] ?? SKINS.libya, () => {
    raiders(model, posts(model, !!state.cities[city].statue), age, time);
    if (atAbydos) {
      pullOsirisDown(age, time);
    }
  });
  people(model, age);
  flames(model, age, time);
}
