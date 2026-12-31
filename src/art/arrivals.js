// How each kind of thing comes to stand on the land, and how it goes again. Nothing rises out of the ground: walls are laid row by
// row, earth is spread patch by patch, tents are pitched, statues are pulled upright, jars are carried in, animals walk there and
// plants grow. src/art/living-land.js draws the things, and src/movement/arrival-people.js the people who do it.
import { clamp } from "../lib/maths.js";
import { SMALL_BLOCK } from "./small-blocks.js";

const WAYS = {
  grows: [
    "palmA",
    "palmB",
    "green",
    "weeds",
    "reeds",
    "acacia",
    "youngAcacia",
    "lakeWater",
    "ditchWater",
    "towerFire",
  ],
  walks: ["cow", "goat", "donkey", "horse", "ramAnimal", "dog", "crocodile"],
  floats: ["felucca", "cedarBoat", "canoe"],
  carried: [
    "block",
    "goldPot",
    "wineJar",
    "ore",
    "graniteBlock",
    "propLogs",
    "waterStore",
    "breadRack",
    "spears",
    "sheaves",
    "roadStakes",
  ],
  pitched: ["tent", "woolTent", "flags", "feastFlags", "stall", "market", "chariot"],
  raised: [
    ...[
      "statue",
      "seatedPharaoh",
      "kneelingPharaoh",
      "sphinx",
      "lionGoddess",
      "scribeStatue",
      "namingStone",
      "victoryStela",
    ],
    ...["enemyStone", "memorialStone", "memorialStoneTall", "lossStone"],
  ],
  spread: [
    ...[
      "yard",
      "mound",
      "drift",
      "ditchBank",
      "ditchSand",
      "spoil",
      "grain",
      "grainHeap",
      "platform",
      "lakeEdge",
      "garden",
      "road",
    ],
    ...["roadShort", "roadCleared", "roadLaid", "roadPaved", "roadSand", "stump", "freshTracks"],
  ],
};
const WAY_OF = Object.fromEntries(
  Object.entries(WAYS).flatMap(([way, kinds]) => kinds.map((kind) => [kind, way])),
);

/** "laid" for everything that has walls. A worn look ("sphinx2") comes the same way as the whole one. */
export function arrivalOf(kind) {
  return (
    WAY_OF[kind] ??
    WAY_OF[kind.replace(/\d$/, "")] ??
    (/^wheat/.test(kind) ? "grows" : /TiedUp$|Rowing$/.test(kind) ? "floats" : "laid")
  );
}
export const inRows = (way) => way === "laid" || way === "spread";

const ROW = 0.055;
const MOST_ROWS = 20;
/** How the rows of a shape this high are drawn (src/art/being-built.js). */
export const rowsOf = (kind, high) =>
  arrivalOf(kind) === "spread"
    ? {
        rows: clamp(Math.round(high / 0.1), 1, 4),
        brick: 0.07,
        colour: "#b98f5e",
        oneWay: true,
        joints: false,
      }
    : kind === "blockStack"
      ? { rows: 3, brick: SMALL_BLOCK[0], colour: "#b5735d", joints: false }
      : { rows: clamp(Math.round(high / ROW), 2, MOST_ROWS), brick: 0.11 };

const SECONDS = { grows: 4, walks: 6, floats: 7, carried: 7, pitched: 3.5, raised: 7, spread: 7 };
/** How long it takes to come, in seconds. */
export const secondsToCome = (kind, high) => SECONDS[arrivalOf(kind)] ?? clamp(6 + high * 16, 8, 26);
const GOES = { grows: 2.5, walks: 6, floats: 7, carried: 6, pitched: 2.5 };
/** And to go. What has walls is taken down much faster than it was put up. */
export const secondsToGo = (kind) => GOES[arrivalOf(kind)] ?? 5;

const LIES = 1.45; // how far a statue that lies on its side is turned
const smooth = (share) => share * share * (3 - 2 * share);
/** Where a thing is and how it's drawn when it has come this far, from 0 to 1. `goes` for one that is leaving. */
export function lookWhen(way, share, { from, goes, x, z }) {
  const left = 1 - share;
  if (way === "grows") {
    // A tree that goes falls over first.
    return goes
      ? { size: Math.min(1, share * 3), tilt: smooth(Math.min(1, left * 1.5)) * LIES }
      : { size: smooth(share) };
  }
  if (way === "pitched") {
    return { size: Math.min(1, share * 8), high: Math.max(0.04, smooth(share)) };
  }
  if (way === "raised") {
    return { size: Math.min(1, share * 12), tilt: smooth(Math.min(1, left * 1.15)) * LIES };
  }
  if (way === "walks" || way === "floats" || way === "carried") {
    const way01 = way === "carried" ? clamp((share - 0.04) / 0.84, 0, 1) : share;
    const held = way === "carried" ? clamp((1 - share) / 0.1, 0, 1) : 0;
    const apart = 1 - way01;
    return {
      size: Math.min(1, share * 14),
      dx: (from.x - x) * apart,
      dz: (from.z - z) * apart,
      lift: held * 0.15,
      walked: Math.hypot(from.x - x, from.z - z) * way01,
      turn:
        way01 < 1 && way !== "carried"
          ? Math.atan2(x - from.x, z - from.z) + (goes ? Math.PI : 0)
          : undefined,
    };
  }
  return { size: 1 };
}
