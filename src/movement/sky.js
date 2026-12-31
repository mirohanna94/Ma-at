// Birds in the air. Flocks cross all of Egypt while it does well, other kinds in each season. Kites turn over living cities, a
// falcon over Edfu, the city of Horus, and vultures over the cliffs of Nekheb and over towns where people have given up.
import { sky } from "../center-stage/on-the-way.js";
import { cityModels } from "../art/city-models.js";
import { beating, putWild } from "../art/wild-models.js";
import { clamp, TAU } from "../lib/maths.js";
import { CITY_SPOTS, riverZ } from "../map/geography.js";
import { unevenness } from "../map/land-spots.js";
import { FAYUM_LAKE } from "../map/waters.js";
import { VULTURE_CLIFF } from "../map/wild-spots.js";
import { successOf } from "../rules/desert.js";
import { landMemory } from "../rules/land.js";
import { state } from "../rules/state.js";
import { calm } from "./calm.js";
import { view } from "./camera.js";
import { glide } from "./wild-steps.js";

const MOST_FLOCKS = 9;
const FLY_FROM = -30;
const FLY_TO = 118;
const DESPAIR = 30;
const EDFU = CITY_SPOTS.findIndex((city) => city.id === "edf");

// From high up a bird would be too small to see, so it is drawn a little larger.
const birdSize = () => Math.min(2.4, 1 + Math.max(0, view.d - 40) / 70) * (1 - calm.value);

// How each kind flies: how fast, how quickly its wings beat, how much of the time it glides, and how many go together.
const KINDS = {
  ibisFlying: { speed: 1.5, beat: 9, glides: 0.35, least: 5, more: 6, size: 1 },
  craneFlying: { speed: 1.35, beat: 5.5, glides: 0.3, least: 9, more: 9, size: 0.95 },
  storkFlying: { speed: 1.2, beat: 4.5, glides: 0.7, least: 8, more: 9, size: 0.95 },
  duckFlying: { speed: 2.5, beat: 17, glides: 0, least: 7, more: 7, size: 1.05 },
  gooseFlying: { speed: 1.8, beat: 10, glides: 0, least: 5, more: 5, size: 1 },
  heronFlying: { speed: 1.2, beat: 5, glides: 0.1, least: 1, more: 2, size: 0.95 },
};
// Ducks and cranes come for the winter, when people sow, and storks pass through in the spring, on their way north.
const BY_SEASON = [
  ["ibisFlying", "gooseFlying", "heronFlying", "ibisFlying"],
  ["craneFlying", "duckFlying", "ibisFlying", "duckFlying"],
  ["storkFlying", "ibisFlying", "gooseFlying", "heronFlying"],
];

// A flock only becomes another kind once it has left the map.
const flocks = [];
function flockNow(number, time) {
  const length = FLY_TO - FLY_FROM;
  const flock = (flocks[number] ??= { flown: unevenness(number, 4) * length, last: time });
  if (!flock.kind || flock.flown > length) {
    flock.flown %= length;
    flock.kind = BY_SEASON[state.season][number % 4];
  }
  flock.flown +=
    Math.min(0.1, Math.max(0, time - flock.last)) *
    KINDS[flock.kind].speed *
    (0.85 + unevenness(number, 2) * 0.35);
  flock.last = time;
  return flock;
}

function drawFlock(number, time) {
  const { flown, kind } = flockNow(number, time);
  const { beat, glides, least, more, size: own } = KINDS[kind];
  const north = kind === "storkFlying" || number % 2 === 1;
  const ahead = north ? -1 : 1;
  const x = north ? FLY_TO - flown : FLY_FROM + flown;
  const size = birdSize() * own;
  const middleAt = (at) =>
    riverZ(at) * 0.5 + (unevenness(number, 6) - 0.5) * 24 + Math.sin(at * 0.09 + number * 2) * 4;
  const middle = middleAt(x);
  const slope = (middleAt(x + 0.5) - middleAt(x - 0.5)) * ahead;
  const turn = -Math.atan2(slope, ahead);
  const height = 4.2 + unevenness(number, 8) * 2;
  const birds = least + Math.floor(unevenness(number, 9) * more);
  for (let i = 0; i < birds; i++) {
    const row = Math.ceil(i / 2);
    const loose = (unevenness(i, number) - 0.5) * 0.14;
    const across = (row * (i % 2 ? 1 : -1) * 0.42 + loose) * size;
    const back = (row * 0.4 + loose) * size;
    // Each beats a little after the one before it, and now and then the whole row glides.
    const strength = clamp(
      1.4 - glides * 2 + Math.sin(time * 0.6 - row * 0.35 + number) * 1.3,
      glides ? 0.06 : 1,
      1,
    );
    putWild(
      kind,
      x - Math.cos(turn) * back - Math.sin(turn) * across,
      height + Math.sin(time * 1.1 + i) * 0.07,
      middle + Math.sin(turn) * back - Math.cos(turn) * across,
      turn,
      size,
      beating(time * beat - row * 0.7 + number, strength),
    );
  }
}

// Round and round on still wings, leaning into the bend.
function soar(kind, { x, z }, i, number, time, { reach, height, size, speed = 0.35 }) {
  const angle = time * speed + i * 2.2 + number * 1.7;
  const wide = reach * (0.75 + unevenness(i, number) * 0.5);
  const flap = clamp(Math.sin(time * 0.37 + i * 2.6 + number) * 6 - 5, 0, 1);
  const { legs, jaw } = beating(time * 7 + i, flap * 0.7);
  putWild(
    kind,
    x + Math.cos(angle) * wide + Math.sin(time * 0.07 + number) * reach * 0.4,
    height + Math.sin(time * 0.21 + i * 1.3) * 0.35,
    z + Math.sin(angle) * wide,
    -angle - Math.PI / 2,
    size,
    { legs: legs + 0.05, jaw, lean: 0.24 },
  );
}

// High over his city, and now and then he drops on something and climbs again.
function falcon({ x, z }, time) {
  const now = time % 31;
  const stoop = now < 1.1 ? now / 1.1 : now < 6 ? 1 - (now - 1.1) / 4.9 : 0;
  const falling = now < 1.1;
  const angle = time * 0.42;
  putWild(
    "falcon",
    x + Math.cos(angle) * 2.3,
    4.4 - stoop * stoop * 2.6,
    z + Math.sin(angle) * 1.9,
    -angle - Math.PI / 2,
    birdSize() * 1.15,
    falling
      ? { legs: 0.55, jaw: -0.9, tilt: -0.9 }
      : { ...beating(time * 13, now < 6 ? 1 : clamp(Math.sin(time * 0.8) * 3 - 1.4, 0.03, 0.8)), lean: 0.2 },
  );
}

export function animateSky(time) {
  if (sky.clear) {
    return;
  }
  const flying = Math.round(1 + successOf(landMemory()) * (MOST_FLOCKS - 1));
  for (let i = 0; i < flying; i++) {
    drawFlock(i, time);
  }
  const size = birdSize();
  state.cities.forEach((city, index) => {
    const { x, z } = cityModels[index];
    if (x === undefined) {
      return;
    }
    const despair = glide("despair" + index, city.dead || city.folk < DESPAIR ? 1 : 0, 0.4);
    for (let i = 0; i < 5 && despair; i++) {
      soar("vulture", { x, z }, i, index, time, {
        reach: 2.3,
        height: 2.7 + i * 0.35,
        size: size * 1.05 * despair,
      });
    }
    for (let i = 0; i < 2 + (index % 2) && despair < 1; i++) {
      const height = 2.5 + i * 0.4;
      soar("kite", { x, z }, i, index + 20, time, {
        reach: 2.2,
        height,
        size: size * (1 - despair),
        speed: 0.5,
      });
    }
    if (index === EDFU && !city.dead) {
      falcon({ x, z }, time);
    }
  });
  for (let i = 0; i < 3; i++) {
    soar("vulture", VULTURE_CLIFF, i, 40, time, {
      reach: 3,
      height: 5 + i * 0.5,
      size: size * 1.05,
      speed: 0.28,
    });
  }
  // A few pelicans over their lake.
  for (let i = 0; i < 4; i++) {
    soar("pelicanFlying", FAYUM_LAKE, i * 0.12, 60, time, {
      reach: 4,
      height: 3.6 + i * 0.12,
      size: size * 0.95,
      speed: 0.3,
    });
  }
}
