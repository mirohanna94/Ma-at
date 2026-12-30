// What happens when in the stonecutters' and the potter's month, in seconds. They are drawn in stone-and-clay.js.
import { clamp } from "../lib/maths.js";

// ---- Stonecutters ----

export const shareOf = (now, start, end) => clamp((now - start) / (end - start), 0, 1);

export const ON_THE_SLEDGE = 3;
export const PULLED_FROM = 3.8;
export const ARRIVED = 7;
export const LUMP_LASTS = 5.4;
// What has to come off: where each lump sits on the finished block, and how wide, high and deep it is.
export const LUMPS = [
  [-0.16, 0.26, 0.02, 0.2, 0.09, 0.3],
  [0.13, 0.02, 0.18, 0.24, 0.27, 0.08],
  [0.17, 0.26, -0.02, 0.2, 0.07, 0.32],
  [-0.12, 0.01, -0.18, 0.25, 0.25, 0.08],
  [0.01, 0.26, 0.01, 0.17, 0.11, 0.28],
  [-0.12, 0.02, 0.18, 0.25, 0.23, 0.07],
  [-0.25, 0.01, 0, 0.07, 0.25, 0.3],
  [0.12, 0.01, -0.18, 0.23, 0.28, 0.07],
  [0.25, 0.02, 0, 0.07, 0.27, 0.28],
];
export const STONE_IS_CUT = ARRIVED + LUMPS.length * LUMP_LASTS;
export const AT_THE_STACK = STONE_IS_CUT + 4.6;
export const STACKED = AT_THE_STACK + 3.4;
export const SLEDGE_GONE = STACKED + 4;
export const BLOCKS_A_MONTH = 2;

export const lumpFallsAt = (i) => ARRIVED + (i + 0.85) * LUMP_LASTS;

// How many of the lumps are still on the block after this many seconds.
export const lumpsLeft = (seconds) => LUMPS.filter((_, i) => seconds < lumpFallsAt(i)).length;

// ---- The potter ----

export const POTS = 6;
export const POT_LASTS = 11.5;
export const TAKEN_AWAY = 0.82; // the share of the time at which a finished pot leaves the wheel
export const TOGETHER = 2; // pots that are taken to the kiln and out of it at once
export const TO_KILN = 7.8;
const TRIPS = POTS / TOGETHER;
export const FIRE = [TRIPS * TO_KILN + 1, TRIPS * TO_KILN + 19];
export const OUT_OF_KILN = FIRE[1] + 2;
export const SOLD_EVERY = 7.5;

const tripOf = (i) => Math.floor(i / TOGETHER);
export const leavesDrying = (i) => tripOf(i) * TO_KILN + 1;
export const comesOutAt = (i) => OUT_OF_KILN + (tripOf(i) + 1) * TO_KILN;
export const soldAt = (i) => 4 + i * SOLD_EVERY;
export const madeAt = (i) => (i + 1) * POT_LASTS;

// Where each of the pots stands after this many seconds: how many dry, how many wait in the kiln, how many are for sale.
export function potsNow(seconds) {
  const count = (test) => Array.from({ length: POTS }, (_, i) => i).filter(test).length;
  const intoKiln = count((i) => seconds > leavesDrying(i));
  const outOfKiln = count((i) => seconds >= comesOutAt(i));
  return {
    drying: POTS - intoKiln + count((i) => seconds >= madeAt(i)),
    inKiln: intoKiln - outOfKiln,
    forSale: POTS - count((i) => seconds > soldAt(i)) + outOfKiln,
  };
}
