// Fish in the river. Shoals swim slow rounds, a few big perch go alone, and all of them keep away from the royal barge.
// When the fields are under water, some shoals go out over them to feed.
import { finishSwimming, putFish, startSwimming } from "../art/fish-models.js";
import { floodWater, waterSurface } from "../art/water.js";
import { TAU } from "../lib/maths.js";
import { riverZ } from "../map/geography.js";
import { unevenness } from "../map/land-spots.js";
import { islandKeepsOff } from "../map/island.js";
import { fieldEdge, floodEdge, riverHalfWidth } from "../map/river-shape.js";
import { state } from "../rules/state.js";
import { barge } from "./boats.js";
import { besideBarge } from "./ferries.js";
import { landShows } from "./river-people.js";

const FROM = -29;
const TO = 100;
const NO_FLOOD = -21; // the flood thins out from here to the sea
const APART = 2.6; // between one shoal and the next
const SPEED = 0.26;
const FROM_THE_BANK = 0.2; // they stay out of the foam
const SIZES = { tilapia: 0.4, mullet: 0.37, perch: 0.62 };
const HOW_MANY = { tilapia: [3, 3], mullet: [4, 4], perch: [1, 1] };

export const SHOALS = [];
for (let x = FROM; x < TO; x += APART) {
  const number = SHOALS.length;
  const chance = (which) => unevenness(number * 1.7, which);
  const kind = number % 4 === 3 ? "perch" : chance(1) < 0.55 ? "tilapia" : "mullet";
  const [least, more] = HOW_MANY[kind];
  SHOALS.push({
    x: x + chance(2),
    kind,
    many: least + Math.floor(chance(3) * more),
    // Where the middle of their round is, from -1 at one bank to 1 at the other.
    across: (chance(4) - 0.5) * 1.1,
    long: 1.1 + chance(5) * 1.3,
    wide: 0.12 + chance(6) * 0.2,
    start: chance(7) * TAU,
    way: chance(8) < 0.5 ? -1 : 1,
    toFields: number % 2 === 0 ? (chance(9) < 0.5 ? -1 : 1) : 0,
    number,
  });
}

export const startFish = startSwimming;
export const finishFish = finishSwimming;

// A ring that spreads and is gone. `share` is how far it has come, from 0 to 1. Rings that repeat start again after that.
export function drawRing(x, z, share, size, repeats = true, y = waterSurface() + 0.012) {
  const now = repeats ? share - Math.floor(share) : share;
  if (now > 0 && now < 1) {
    putFish("ring", x, y, z, 0, size * (0.25 + 0.75 * Math.sqrt(now)));
  }
}

// Where one fish of a shoal is: a long narrow round, with the others behind the first one, left and right in turn.
export function placeOfFish(shoal, fish, time, flooded = 0) {
  const { number } = shoal;
  const row = Math.ceil(fish / 2);
  const behind = row * 0.36 + (fish % 2) * 0.13 + unevenness(fish, number + 0.5) * 0.1;
  const beside = fish
    ? (fish % 2 ? 1 : -1) * (0.13 + 0.07 * (row % 2) + unevenness(number + 0.5, fish) * 0.05)
    : 0;
  const angle = shoal.start + (shoal.way * (time * SPEED - behind)) / shoal.long;
  const x = shoal.x + Math.cos(angle) * shoal.long;
  const river = riverHalfWidth(x);
  // They keep to the fields that are under water, which is not all of them in a year when the river comes up short.
  const edge = x < NO_FLOOD ? river : Math.min(fieldEdge(x), floodEdge(x, state.flood ?? "fair"));
  const fields = (river + edge) / 2;
  const middle = shoal.across * (river - 0.45);
  const home = shoal.toFields ? middle + (shoal.toFields * fields - middle) * flooded : middle;
  const reach = river - FROM_THE_BANK + (shoal.toFields ? (edge - river) * flooded : 0);
  let away = home + Math.sin(angle) * shoal.wide + beside;
  const keepsOff = islandKeepsOff(x);
  away = (away < 0 ? -1 : 1) * Math.max(keepsOff && keepsOff + 0.35 + Math.abs(beside), Math.abs(away));
  return { x, z: riverZ(x) + Math.max(-reach, Math.min(reach, away)) };
}

export function animateFish(time) {
  const flooded = floodWater.visible ? Math.min(1, floodWater.material.opacity / 0.85) : 0;
  // Nobody sees them through the mud of a flood that is too high.
  if (state.season === 0 && state.flood === "over" && flooded > 0.4) {
    return;
  }
  const top = waterSurface() + 0.008;
  for (const shoal of SHOALS) {
    if (!landShows(shoal.x)) {
      continue;
    }
    for (let fish = 0; fish < shoal.many; fish++) {
      const at = placeOfFish(shoal, fish, time, flooded);
      const next = placeOfFish(shoal, fish, time + 0.1, flooded);
      const z = Math.abs(at.x - barge.st.x) < 3.4 ? besideBarge(at.x, at.z) : at.z;
      const size = SIZES[shoal.kind] * (0.8 + unevenness(fish, shoal.number) * 0.4);
      putFish(shoal.kind, at.x, top, z, Math.atan2(next.x - at.x, next.z - at.z), size);
    }
    // One of them comes up for a fly.
    if (shoal.kind !== "perch") {
      const up = placeOfFish(
        shoal,
        1,
        Math.floor((time + shoal.start * 3) / 9) * 9 - shoal.start * 3,
        flooded,
      );
      drawRing(up.x, up.z, ((time + shoal.start * 3) % 9) / 1.6, 0.17, false);
    }
  }
}
