// What a tool does when it lands: chips of stone and wood, clods of earth, cut stalks, chaff in the wind and drops of water.
// Everything is worked out from the beat of the work, so nothing has to be remembered between one picture and the next.
import { putThing } from "../art/river-life-models.js";
import { unevenness } from "../map/land-spots.js";
import { reachOfView, view } from "./camera.js";
import { PULL_TAKES } from "./craft-poses.js";
import { isResting } from "./poses.js";

const ROUND = Math.PI * 2;
const BEATS_A_SECOND = 3; // the clock of a pose runs this much faster than a real one
const CLOSE = 34; // from higher up nobody could make them out

// When in a stroke the tool lands, how fast the strokes come, where that is in the person's own space, and what flies up.
const LANDS = {
  hoe: { at: 0.78, reach: [0, 0.02, 0.45], of: "earth" },
  maul: { at: 0.78, reach: [0, 0.22, 0.44], of: "stone" },
  chop: { at: 0.78, reach: [-0.16, 0.28, 0.42], of: "wood" },
  chisel: { at: 0.78, pace: 1.7, reach: [0, 0.2, 0.26], of: "stone" },
  dress: { at: 0.78, pace: 1.7, reach: [0, 0.2, 0.26], of: "stone" },
  sickle: { at: 0.05, reach: [-0.08, 0.14, 0.42], of: "straw" },
  winnow: { at: 0.2, reach: [0, 0.72, 0.3], of: "grain" },
  hammerSitting: { at: 0.78, pace: 1.35, reach: [0, 0.27, 0.33], of: "spark" },
  hammerOnGround: { at: 0.78, pace: 1.35, reach: [0, 0.13, 0.28], of: "nothing" },
  poundStone: { at: 0.78, pace: 1.15, reach: [0, 0.28, 0.38], of: "stone" },
  // Done once, while its time goes from 0 to 100.
  pullUp: { at: 0.5, pace: ROUND / 100, reach: [0, 0.05, 0.28], of: "earth", runs: 100 / PULL_TAKES },
  wash: { at: 0.78, pace: 1.2, reach: [0, 0.08, 0.34], of: "water" },
};

// How high the pieces go, how far they spread, and how long they are seen, in seconds.
const FLIES = {
  earth: { up: 0.75, wide: 0.4, lasts: 0.45 },
  stone: { up: 0.9, wide: 0.7, lasts: 0.4 },
  wood: { up: 0.8, wide: 0.6, lasts: 0.5 },
  straw: { up: 0.45, wide: 0.45, lasts: 0.7 },
  reed: { up: 0.45, wide: 0.45, lasts: 0.7 },
  grain: { up: 0.9, wide: 0.45, lasts: 0.8 },
  water: { up: 0.9, wide: 0.5, lasts: 0.4 },
  spark: { up: 1, wide: 0.9, lasts: 0.3 },
};
const PIECES = 5;
const FALLING = 3.4;

// How many times the tool has landed so far, and how many seconds ago it last did. Null for work without blows.
export function lastBlow(job, beat) {
  const lands = LANDS[job];
  if (!lands || isResting(job, beat)) {
    return null;
  }
  const pace = lands.pace ?? 1;
  const strokes = (beat * pace) / ROUND - lands.at;
  const count = Math.floor(strokes);
  return { count, ago: ((strokes - count) * ROUND) / pace / (lands.runs ?? BEATS_A_SECOND) };
}

// `of` is what they hit, if it isn't the usual thing for this work, or "nothing".
export function drawStroke(job, beat, x, y, z, turn, size, of = LANDS[job]?.of) {
  if (!FLIES[of] || view.d > CLOSE || Math.abs(x - view.x) > reachOfView() + 1) {
    return;
  }
  const blow = lastBlow(job, beat);
  const { up, wide, lasts } = FLIES[of];
  if (!blow || blow.ago > lasts) {
    return;
  }
  const { ago, count } = blow;
  const [side, high, ahead] = LANDS[job].reach.map((part) => part * size);
  const fromX = x + side * Math.cos(turn) + ahead * Math.sin(turn);
  const fromZ = z - side * Math.sin(turn) + ahead * Math.cos(turn);
  const left = Math.min(1, (lasts - ago) * 8);
  for (let i = 0; i < PIECES; i++) {
    const chance = unevenness(count + i * 3.7, x);
    const angle = (i / PIECES + chance * 0.3) * ROUND;
    const speed = wide * (0.5 + chance);
    const height = high + up * (0.55 + chance * 0.6) * ago - (FALLING / 2) * ago * ago;
    putThing(
      of + "Piece",
      fromX + Math.cos(angle) * speed * ago,
      y + Math.max(0.01, height),
      fromZ + Math.sin(angle) * speed * ago,
      angle + ago * 9,
      (0.7 + chance * 0.8) * left,
      ago * 11,
    );
  }
}

const smooth = (share) => share * share * (3 - 2 * share);
const TIPS_OVER = 0.55;
const LIES = 1.6;
const LIFTED = 0.8;

// A cut plant tips over, lies there a moment and is gathered up. Gives how far it leans and how big it still is, or null
// once it's gone. `ago` is in seconds.
export function fallen(ago) {
  if (ago > TIPS_OVER + LIES + LIFTED) {
    return null;
  }
  const tilt = 1.42 * smooth(Math.max(0, Math.min(1, ago / TIPS_OVER)));
  return { tilt, size: 1 - smooth(Math.max(0, Math.min(1, (ago - TIPS_OVER - LIES) / LIFTED))) * 0.99 };
}
