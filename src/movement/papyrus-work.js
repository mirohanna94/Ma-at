// The pieces of papyrus making that beginners on the bank and a guild in its own yard have in common.
import { groundHeight } from "../art/ground.js";
import { putThing } from "../art/river-life-models.js";
import { clamp } from "../lib/maths.js";
import { riverZ } from "../map/geography.js";
import { unevenness } from "../map/land-spots.js";
import { riverHalfWidth } from "../map/river-shape.js";
import { HALF_WIDTH, put, work } from "./bank-work.js";
import { sheetAt } from "./papyrus-rolls.js";
import { waterTop } from "./river-people.js";
import { fallen } from "./strokes.js";

export const REEDS = 14;
export const A_MONTH = 60; // seconds that they need for a month's work while the pharaoh looks on
const SECONDS_A_CLUMP = A_MONTH / REEDS;

// The reeds stand in the shallows. `cut` is how many of the clumps are down, out of the `all` that they take, and what's left grows until the next flood.
export function reedBed(place, cut, grown, time, all = REEDS) {
  for (let i = 0; i < REEDS; i++) {
    const x = place.x - HALF_WIDTH + 0.1 + (i % 7) * 0.4 + unevenness(i, 1) * 0.12;
    const away = riverHalfWidth(x) - 0.12 + Math.floor(i / 7) * 0.24 + unevenness(i, 2) * 0.08;
    const z = riverZ(x) + place.side * away;
    const y = Math.max(groundHeight(x, z), waterTop() - 0.12);
    const isCut = i < all && i < Math.floor(cut);
    if (isCut) {
      putThing("papyrusStubble", x, y + 0.05, z, i);
    }
    const down = fallen(isCut ? (cut - i - 1) * SECONDS_A_CLUMP : 0);
    if (down) {
      const sway = down.tilt || Math.sin(time * 1.1 + x * 2 + i) * 0.05;
      const { size } = down;
      const high = size * grown * (0.9 + unevenness(i, 3) * 0.25);
      putThing("papyrusReeds", x, y, z, i * 1.3, [size, high, size], sway);
    }
  }
}

function drawSheets(place, count, name) {
  for (let i = 0; i < count; i++) {
    const [along, away] = sheetAt(i);
    put(name(i), place, along, away, (unevenness(i, 4) - 0.5) * 0.16, 1.08);
  }
}

// Two tables where the strips are laid, the presses that fill, somebody who peels the stalks and somebody who beats the sheets.
export function layAndPress(place, number, beat, done, presses) {
  for (let i = 0; i < 2; i++) {
    put("papyrusTable", place, -0.95 + i * 0.85, -0.55);
    work(place, -0.95 + i * 0.85, -0.18, [0, -1], "mould", number + i, beat + i * 2);
  }
  for (let i = 0; i < Math.ceil(done * presses); i++) {
    put("papyrusPress", place, -1.05 + (i % 3) * 0.5, 0.45 + Math.floor(i / 3) * 0.42);
  }
  // One peels the stalks, and one beats the sheets flat.
  work(place, 0.72, 0.25, [0, -1], "stripStalk", number + 2, beat);
  work(place, 0.42, 0.62, [-1, 0], "maul", number + 3, beat + 3, { of: "reed" });
}

const isTorn = (i, torn) => torn > 0 && i % torn === 1;
// The sheets are laid out one after another, and somebody goes along them and turns them.
export function drySheets(place, number, time, done, { sheets, torn }) {
  const out = Math.ceil(clamp(done * 1.4, 0.1, 1) * sheets);
  const dry = Math.floor(clamp((done - 0.35) * 1.6, 0, 1) * sheets);
  drawSheets(place, out, (i) =>
    i >= dry ? "papyrusSheetWet" : isTorn(i, torn) ? "papyrusSheetTorn" : "papyrusSheet",
  );
  const beat = time * 3 + number;
  const [along, away] = sheetAt(Math.min(sheets - 1, out));
  work(place, along, away + 0.32, [0, -1], "mould", number, beat);
  const [turned, turnedAway] = sheetAt((Math.floor(time / 9) * 5) % out);
  work(place, turned + 0.2, turnedAway + 0.2, [-0.3, -1], "mould", number + 1, beat + 2);
  work(place, -1.25, 0.95, [1, -0.5], "sit", number + 2, beat);
}
