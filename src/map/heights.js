// The hills and the sand. Steep stony hills rise in the eastern desert, higher towards the Red Sea, with dry valleys left
// open wherever people live, work or travel. The western desert is low and sandy.
import { alongTrack, DESERT_PLACES, wayToFields } from "./desert-spots.js";
import { allWays, SEAMS } from "./mine-spots.js";
import { riverZ, WIDER } from "./geography.js";
import { FARM_SPOTS } from "./land-spots.js";
import { CAMPS } from "./river-life-spots.js";
import { GROWING_SPOTS } from "./growing-town-spots.js";
import { SETTLEMENT_SPOTS } from "./settlement-spots.js";
import { inQattara, oasisGreen, outInRedSea, QATTARA } from "./waters.js";
import { WOODS } from "./wood-spots.js";
import { clamp, lerp } from "../lib/maths.js";

// Where the east has to stay low, how far around each place, and how soon the hills may begin after that. The towns that may grow by
// themselves lie close under them.
const LOW_PLACES = [
  ...Object.values(SEAMS).map((seam) => [seam, ["first", "copper"].includes(seam.id) ? 9 : 5]),
  ...DESERT_PLACES.map((place) => [place, 4.2]),
  ...Object.values(SETTLEMENT_SPOTS).map((place) => [place, 4]),
  ...Object.values(GROWING_SPOTS).map((place) => [place, 2.8, 1.5]),
  ...Object.values(GROWING_SPOTS).flatMap(({ pool }) => (pool ? [[pool, 1.3, 1.5]] : [])),
  ...CAMPS.map((camp) => [camp, 2.6]),
  ...Object.values(WOODS).flatMap((trees) => trees.map((tree) => [tree, 1])),
  ...Object.values(FARM_SPOTS).flatMap((farms) => farms.map((farm) => [farm, 1.4])),
  ...[...allWays(), ...DESERT_PLACES.map((place) => wayToFields(place))].flatMap((track) =>
    alongTrack(track, 0.8).map((step) => [step, 1.3]),
  ),
].filter(([{ x, z }]) => z > riverZ(x));

// The answer for every whole step, worked out once, because the map asks for heights all the time.
const FROM_X = -30;
const TO_X = 112;
const FROM_Z = 4;
const TO_Z = 38;
const WIDE = TO_X - FROM_X + 1;
const RISE = 3.5; // how far it takes the hills to come up to their full height
const room = new Float32Array(WIDE * (TO_Z - FROM_Z + 1)).fill(1);
for (const [{ x, z }, reach, rise = RISE] of LOW_PLACES) {
  const far = reach + rise;
  for (let atZ = Math.max(FROM_Z, Math.ceil(z - far)); atZ <= Math.min(TO_Z, z + far); atZ++) {
    for (let atX = Math.max(FROM_X, Math.ceil(x - far)); atX <= Math.min(TO_X, x + far); atX++) {
      const at = (atZ - FROM_Z) * WIDE + atX - FROM_X;
      room[at] = Math.min(room[at], clamp((Math.hypot(atX - x, atZ - z) - reach) / rise, 0, 1));
    }
  }
}

// From 0, where the ground is kept low, to 1, where nothing is in the way of a hill.
export function hillRoom(x, z) {
  if (x <= FROM_X || x >= TO_X || z <= FROM_Z || z >= TO_Z) {
    return 1;
  }
  const column = Math.floor(x - FROM_X);
  const row = Math.floor(z - FROM_Z);
  const at = row * WIDE + column;
  const partX = x - FROM_X - column;
  const near = lerp(room[at], room[at + 1], partX);
  const far = lerp(room[at + WIDE], room[at + WIDE + 1], partX);
  return lerp(near, far, z - FROM_Z - row);
}

const ridge = (value) => 1 - Math.abs(Math.sin(value));

export function easternHills(x, z) {
  const away = z - riverZ(x) - WIDER;
  if (away < 9.5) {
    return 0;
  }
  const toSea = -outInRedSea(x, z);
  if (toSea <= 0) {
    return 0;
  }
  const bent = x + Math.sin(z * 0.31) * 1.7;
  const across = z + Math.sin(x * 0.27 + 1) * 1.9;
  const peaks =
    ridge(bent * 0.29 + across * 0.13) * 0.55 +
    ridge(across * 0.36 - bent * 0.17 + 1) * 0.45 +
    ridge(bent * 0.83 + across * 0.61) * 0.22;
  const rise = clamp((away - 9.5) / 7, 0, 1);
  const high = 1.5 + 4.2 * clamp((away - 13) / 14, 0, 1);
  // The land north of Suez is low, down to the Mediterranean.
  const south = clamp((x + 9) / 12, 0, 1);
  const shore = clamp((toSea - 0.8) / 4, 0, 1);
  return peaks * peaks * high * rise * south * shore * hillRoom(x, z);
}

// Long ridges of sand that the north wind has drawn out, small near the river and high in the Great Sand Sea.
export function westernSand(x, z) {
  const away = riverZ(x) - z - WIDER;
  if (away < 8) {
    return 0;
  }
  const bent = x * 0.72 + z * 0.16 + Math.sin(z * 0.17 + x * 0.05) * 1.6;
  const crest = 0.5 + 0.5 * Math.sin(bent + 0.35 * Math.sin(bent));
  const sandSea =
    clamp((away - 40) / 14, 0, 1) * clamp((x - 14) / 10, 0, 1) + clamp((away - 27) / 12, 0, 1) * 0.35;
  const high = 0.16 + 0.28 * clamp((away - 14) / 10, 0, 1) + 1.1 * Math.min(1, sandSea);
  const patches = 0.65 + 0.35 * Math.sin(x * 0.11 + z * 0.13 + 2);
  return (
    crest *
    crest *
    high *
    patches *
    clamp((away - 8) / 5, 0, 1) *
    (1 - oasisGreen(x, z)) *
    (1 - inQattara(x, z))
  );
}

// The one real hill of the west bank stands behind Thebes and Abydos, where the pharaohs are buried.
export function thebanHill(x, z) {
  const away = riverZ(x) - z - WIDER;
  const long = clamp(1 - Math.abs(x - 65) / 9.5, 0, 1);
  const deep = clamp((away - 9.5) / 4, 0, 1) * clamp((20 - away) / 5, 0, 1);
  return long && deep
    ? Math.sqrt(long) * deep * deep * (1.5 + 0.8 * Math.sin(x * 0.8 - 1) * Math.sin(x * 0.31 + 2))
    : 0;
}

// The floor of the Qattara Depression lies lower than the sea, under a cliff.
export const qattaraDrop = (x, z) =>
  Math.abs(x - QATTARA.x) < 16 && Math.abs(z - QATTARA.z) < 14 ? inQattara(x, z) * 2.1 : 0;
