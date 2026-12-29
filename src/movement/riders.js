// The pharaoh's own horses on the map. The herd stands in its field on the edge of the desert, and the more horses there are,
// the fuller it is. Until they have something to do the riders go round it and learn. Then they ride where they were sent: far
// out over the desert, along the border, or from one city to the next. src/horses/ decides how many there are.
import { drawScene, drawSmall } from "../art/small-scenes.js";
import { lerp } from "../lib/maths.js";
import { HERD_GROUNDS } from "../map/wild-spots.js";
import { ridersReady, stable } from "../horses/horses.js";
import { clearWay } from "./clear-way.js";
import { grazing, putAnimal, stand } from "./herd-steps.js";
import { drawAtWork, landShows } from "./river-people.js";
import { glide } from "./wild-steps.js";

const NUMBERS = 9300; // the first of the numbers that tell these riders apart
const SIZE = 1.25;
const BACK = 0.115; // how high above the ground the pose is, so that the rider sits on the back
const field = HERD_GROUNDS.find(({ kind }) => kind === "horses");
export const HERD = { x: field.x + 4.2, z: field.z - 0.4 };
const SHOWN = 12; // horses in the field
const AWAY = 4; // riders seen out on the land

const smooth = (share) => share * share * (3 - 2 * share);

// `beat` is where the horse is in its gallop, and `fast` goes from 0 to 1.
function rider(x, z, turn, beat, fast, number, size, load) {
  if (size < 0.02) {
    return;
  }
  const bounce = Math.max(0, Math.sin(beat)) * 0.05 * fast;
  putAnimal(number % 4 === 1 ? "greyHorse" : "horse", {
    x,
    z,
    turn,
    size: SIZE * size,
    up: bounce,
    legs: Math.sin(beat) * 0.75 * Math.max(0.25, fast),
    lift: Math.cos(beat) * Math.max(0.3, fast),
    neck: 0.08 - 0.22 * fast,
    tail: 0.7 * fast,
    tilt: Math.cos(beat) * 0.05 * fast,
  });
  if (size > 0.95) {
    const behind = 0.05;
    const [seatX, seatZ] = [x - Math.cos(turn) * behind, z + Math.sin(turn) * behind];
    drawAtWork(seatX, seatZ, turn + Math.PI / 2, load, NUMBERS + number, beat, {
      y: stand(x, z) + BACK + bounce,
    });
  }
}

// ---- The field ----

function herd(time) {
  if (!landShows(HERD.x)) {
    return;
  }
  const { herd: many, young } = stable();
  const out = stable().duty ? Math.min(AWAY, ridersReady()) : 0;
  for (let i = 0; i < SHOWN; i++) {
    const here = glide("herd" + i, i < Math.min(SHOWN, many - out) ? 1 : 0, 0.3);
    const column = (i % 4) - 1.5;
    const row = Math.floor(i / 4) - 1;
    const home = { x: HERD.x + column * 0.95 + (row % 2) * 0.3, z: HERD.z + row * 0.72 };
    if (here > 0.01) {
      const graze = grazing(home, i, time, SIZE, {
        deep: 1.3,
        reach: 0.14,
        every: 15 + i,
        walk: 6,
        stride: 0.24,
      });
      putAnimal(i % 5 === 2 ? "greyHorse" : "horse", { ...graze, size: SIZE * here });
    }
    const foal = glide("herdFoal" + i, i < Math.min(6, young) ? 1 : 0, 0.3);
    if (foal > 0.01) {
      const near = { x: home.x + 0.36, z: home.z + 0.24 };
      const plays = grazing(near, i + 30, time * 1.4, 1, {
        deep: 0.3,
        reach: 0.16,
        every: 8,
        walk: 3,
        stride: 0.15,
      });
      putAnimal("horse", { ...plays, size: 0.62 * SIZE * foal });
    }
  }
  if (many) {
    drawAtWork(HERD.x - 2.3, HERD.z + 1.4, 1.2, "watch", NUMBERS + 90, time * 2); // the keeper
  }
}

// Round and round the field, slowly at first.
function learning(time) {
  const learn = Math.min(3, stable().riders, stable().herd);
  for (let i = 0; i < 3; i++) {
    const here = glide("learner" + i, i < learn && !stable().duty ? 1 : 0, 0.4);
    if (here && landShows(HERD.x)) {
      const angle = time * 0.42 - i * 0.55;
      const [wide, deep] = [3, 2.1];
      const x = HERD.x + Math.cos(angle) * wide;
      const z = HERD.z + Math.sin(angle) * deep;
      const turn = -Math.atan2(Math.cos(angle) * deep, -Math.sin(angle) * wide);
      rider(x, z, turn, time * 9 + i, 0.5, i, here, "ride");
    }
  }
}

// ---- Out on the land ----

// Which side of the river, from where to where, and how far from the fields.
const WAYS = {
  scout: [
    [-1, -8, 74, 24],
    [1, 12, 92, 25],
  ],
  border: [
    [-1, 72, 101, 14],
    [1, 74, 101, 14],
  ],
  home: [
    [-1, 8, 56, 12],
    [1, 50, 84, 12],
  ],
};
const found = {};
const wayOf = (duty, i) => (found[duty + i] ??= clearWay(...WAYS[duty][i]));
const PACE = { scout: 2.1, border: 1.3, home: 1.2 };

// There and back again, with a turn at each end that is as wide as the horse needs.
const TURN = 1.1;
function placeOn(way, far) {
  const step = Math.hypot(way[1][0] - way[0][0], way[1][1] - way[0][1]);
  const length = (way.length - 1) * step;
  const half = length + TURN * Math.PI * 0.5;
  const now = ((far % (2 * half)) + 2 * half) % (2 * half);
  const back = now >= half;
  const along = now - (back ? half : 0);
  const at = (where) => {
    const place = Math.max(0, Math.min(way.length - 1.001, where / step));
    const i = Math.floor(place);
    return [0, 1].map((axis) => lerp(way[i][axis], way[i + 1][axis], place - i));
  };
  // Coming home it keeps a little to the other side.
  const aside = TURN / 2;
  if (along <= length) {
    const [x, z] = at(back ? length - along : along);
    return [x, z + (back ? aside : -aside)];
  }
  const angle = ((along - length) / (half - length)) * Math.PI;
  const [x, z] = at(back ? 0 : length);
  return [x + (back ? -1 : 1) * Math.sin(angle) * aside, z + (back ? 1 : -1) * Math.cos(angle) * aside];
}

const farOf = (duty, i, time) => time * PACE[duty] + (i % 2) * 17 - Math.floor(i / 2) * 1.1 + 200;

function outRiding(time) {
  const { duty } = stable();
  for (const name of Object.keys(WAYS)) {
    const out = duty === name ? Math.min(AWAY, ridersReady()) : 0;
    for (let i = 0; i < AWAY; i++) {
      const here = smooth(glide(name + "Rider" + i, i < out ? 1 : 0, 0.4));
      if (!here) {
        continue;
      }
      const way = wayOf(name, i % 2);
      const far = farOf(name, i, time);
      const [x, z] = placeOn(way, far);
      if (!landShows(x)) {
        continue;
      }
      const [toX, toZ] = placeOn(way, far + 0.2);
      const aside = Math.floor(i / 2) * 0.5;
      const turn = -Math.atan2(toZ - z, toX - x);
      const beat = far * (name === "scout" ? 5 : 6);
      rider(x, z + aside, turn, beat, name === "scout" ? 1 : 0.6, 10 + i, here, "rideWithSpear");
    }
  }
}

let clock = 0;
export const whereRiderIs = (duty) => placeOn(wayOf(duty, 0), farOf(duty, 0, clock));

export function animateRiders(time) {
  clock = time;
  drawScene(HERD, () => {
    herd(time);
    learning(time);
  });
  drawSmall(() => outRiding(time));
}
