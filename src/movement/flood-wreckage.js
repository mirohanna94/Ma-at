// What a flood that came too high carries away: roofs, planks, sheaves and jars, all drifting north towards the sea.
import { putThing } from "../art/river-life-models.js";
import { floodWater, waterSurface } from "../art/water.js";
import { riverZ } from "../map/geography.js";
import { unevenness } from "../map/land-spots.js";
import { floodEdge } from "../map/river-shape.js";
import { state } from "../rules/state.js";
import { besideBarge } from "./ferries.js";
import { landShows } from "./river-people.js";

const FROM = -24;
const TO = 100;
const APART = 0.8;
const SPEED = 0.34;
// The name of the thing, how large it is, how deep it lies in the water, and how far over it has tipped.
const LOST = [
  ["storeroomRoof", 1.15, 0.03, 0],
  ["planks", 1.05, 0.02, 0],
  ["sheaf", 1.9, 0, 1.45],
  ["planks", 0.8, 0.02, 0],
  ["pot", 1.5, 0.05, 1.2],
  ["sheaf", 1.6, 0, 1.45],
  ["linenPile", 0.9, 0.02, 0],
];

export function animateWreckage(time) {
  if (state.season !== 0 || state.flood !== "over" || floodWater.material.opacity < 0.5) {
    return;
  }
  const long = TO - FROM;
  const top = waterSurface();
  for (let number = 0; number * APART < long; number++) {
    const x = FROM + ((((number * APART - time * SPEED) % long) + long) % long);
    if (!landShows(x)) {
      continue;
    }
    const [name, size, deep, over] = LOST[number % LOST.length];
    // Most of it is where the houses were, and not out in the middle.
    const side = number % 2 ? 1 : -1;
    const away = side * floodEdge(x, "over") * (0.35 + 0.55 * unevenness(number, 5));
    const z = besideBarge(x, riverZ(x) + away);
    const bob = Math.sin(time * 1.4 + number * 2.3);
    const turn = number * 1.7 + time * 0.1 * side;
    putThing(name, x, top - deep + bob * 0.012, z, turn, size, over + bob * 0.09);
  }
}
