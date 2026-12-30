// People who build a boat: a carrier brings each plank from the pile, it is held in its place and hammered in, and a finished
// boat is pushed down to the water on rollers. Which piece goes where is in src/art/hull-parts.js.
import { groundHeight } from "../art/ground.js";
import { AFLOAT, HULL } from "../art/hull-parts.js";
import { putThing } from "../art/river-life-models.js";
import { clamp } from "../lib/maths.js";
import { unevenness } from "../map/land-spots.js";
import { at, put, work } from "./bank-work.js";
import { waterTop } from "./river-people.js";
import { walks } from "./stone-and-clay.js";
import { shareOf } from "./yard-months.js";

export const PIECES = HULL.length;
const MONTH_OF_WORK = 72; // seconds in which a month's pieces are fitted
const FITTING = 1.3;
const WOOD = { of: "wood" };

const between = (from, to, share) => from + (to - from) * share;
const smooth = (share) => share * share * (3 - 2 * share);

// How many pieces are in place, with the share of the next one, when a month adds this many. `start` is when work begins.
export function piecesFitted(months, seconds, aMonth, start = 0) {
  const now = Math.min(aMonth, (Math.max(0, seconds - start) / MONTH_OF_WORK) * aMonth);
  return clamp(months * aMonth + now, 0, PIECES);
}

function putPiece({ name, at: spot, tilt, turn, lean, size }, [x, y, z], scale) {
  putThing(
    name,
    x + spot[0] * scale,
    y + spot[1] * scale,
    z + spot[2] * scale,
    turn,
    size.map((side) => side * scale),
    tilt,
    lean,
  );
}

// The blocks it stands on, and the pieces that are in place.
function drawPieces(count, place, scale) {
  for (let i = 0; i < count; i++) {
    putPiece(HULL[i], place, scale);
  }
}

// Where somebody stands to work on a piece, in the yard's own directions.
function besidePiece({ at: spot }, side, scale, yardSide) {
  const far = clamp(spot[0], -0.42, 0.42) * scale;
  return [far, (Math.abs(spot[2]) * 0.6 * scale + 0.42) * side * yardSide];
}

const lastOnSide = (index, side) => {
  for (let i = Math.min(index, PIECES - 1); i >= 0; i--) {
    if (!HULL[i].side || HULL[i].side === side) {
      return i;
    }
  }
  return 0;
};

// A man on one side of the boat goes to every new piece there and hammers it in.
function hammers(yard, side, fitted, aPiece, scale, number, time) {
  const index = Math.floor(fitted);
  const into = (fitted - index) * aPiece;
  const beat = time * 3 + number;
  // He is at the last piece until the next one for his side is on its way.
  const here = lastOnSide(index - 1, side);
  const next = lastOnSide(index, side);
  const from = besidePiece(HULL[here], side, scale, yard.side);
  const to = besidePiece(HULL[next], side, scale, yard.side);
  const length = Math.hypot(to[0] - from[0], to[1] - from[1]);
  const takes = length / 0.45;
  const leaves = Math.max(0, aPiece - FITTING - takes);
  const walked = next !== here && length > 0.05 ? clamp((into - leaves) / (takes || 1), 0, 1) : 0;
  if (walked > 0 && walked < 1) {
    walks(yard, from, to, walked, number);
    return;
  }
  const stands = walked === 1 ? to : from;
  const looks = [0, -Math.sign(stands[1])];
  // He holds the plank while it goes in.
  const holds = walked === 1 || (next !== here && into > aPiece - FITTING);
  work(yard, ...stands, looks, holds ? "lift" : "maul", number, holds ? 32 : beat, WOOD);
}

function bringsPlanks(yard, fitted, aPiece, scale, pile, number, time, place) {
  const index = Math.floor(fitted);
  const into = (fitted - index) * aPiece;
  const beat = time * 3 + number;
  const beside = [pile[0], pile[1] - Math.sign(pile[1]) * 0.2];
  const target = (i) => {
    const { side } = HULL[clamp(i, 0, PIECES - 1)];
    // From the pile he goes round to the end of the boat that is nearest.
    const end = Math.sign(pile[0]) * (0.5 * scale + 0.25);
    return [end, (side || 1) * 0.22 * yard.side];
  };
  if (index >= PIECES) {
    work(yard, ...beside, [-pile[0], -pile[1]], "sit", number, beat);
    return;
  }
  const to = target(index);
  const takes = Math.min(aPiece * 0.38, Math.hypot(to[0] - beside[0], to[1] - beside[1]) / 0.45 + 0.1);
  const starts = aPiece - FITTING - takes;
  const last = target(index - 1);
  if (index && into < takes) {
    walks(yard, last, beside, into / takes, number);
  } else if (into < starts) {
    work(yard, ...beside, [pile[0] - beside[0] || 0.01, pile[1] - beside[1]], "mould", number, beat);
  } else if (into < aPiece - FITTING) {
    walks(yard, beside, to, (into - starts) / takes, number, { load: "plank" });
  } else {
    // The plank goes from his shoulder to its place.
    const share = smooth((into - aPiece + FITTING) / FITTING);
    const part = HULL[index];
    const [shoulderX, shoulderZ] = at(yard, ...to);
    const home = part.at.map((spot, i) => place[i] + spot * scale);
    const held = [shoulderX, groundHeight(shoulderX, shoulderZ) + 0.62, shoulderZ];
    const now = home.map((spot, i) => between(held[i], spot, share));
    putThing(
      part.name,
      now[0],
      now[1] + Math.sin(share * Math.PI) * 0.12,
      now[2],
      part.turn * share,
      part.size.map((side) => side * scale),
      part.tilt * share,
      part.lean * share,
    );
    work(yard, ...to, [-Math.sign(to[0]), 0], "lift", number, between(55, 30, share));
  }
}

// `fitted` is how many pieces are in place, and `aMonth` how many a month adds.
export function buildHull(
  yard,
  fitted,
  aMonth,
  number,
  time,
  { scale = 1.25, pile, crew = 2, working = true },
) {
  const place = [yard.x, groundHeight(yard.x, yard.z) + 0.02, yard.z];
  const aPiece = MONTH_OF_WORK / aMonth;
  for (const far of [-0.34, 0.34]) {
    put("boatBlock", yard, far * scale, 0, 0, scale);
  }
  drawPieces(Math.floor(fitted), place, scale);
  // The pile goes down as the boat goes up.
  const left = Math.ceil(((PIECES - fitted) / PIECES) * 12);
  for (let i = 0; i < left; i++) {
    const layer = Math.floor(i / 4);
    put(
      i % 3 ? "boatPlank" : "darkPlank",
      yard,
      pile[0] + (unevenness(i, 2) - 0.5) * 0.06,
      pile[1] + ((i % 4) - 1.5) * 0.085,
      (unevenness(i, 5) - 0.5) * 0.12,
      [0.42, 0.03, 0.075],
      0.02 + layer * 0.034,
    );
  }
  if (!working) {
    return;
  }
  const busy = fitted < PIECES && fitted % aMonth !== 0;
  if (!busy) {
    restBeside(yard, scale, number, time, crew);
    return;
  }
  const sides = crew > 1 ? [1, -1] : [1];
  sides.forEach((side, i) => hammers(yard, side, fitted, aPiece, scale, number + i, time));
  bringsPlanks(yard, fitted, aPiece, scale, pile, number + 2, time, place);
}

// With the month's planks in, they smooth the sides with the adze.
function restBeside(yard, scale, number, time, crew) {
  const beat = time * 3 + number;
  work(yard, 0.2 * scale, 0.19 * scale + 0.4, [0, -1], "hoe", number, beat, WOOD);
  if (crew > 1) {
    work(yard, -0.2 * scale, -0.19 * scale - 0.4, [0, 1], "hoe", number + 1, beat + 2, WOOD);
  }
  work(yard, -0.5 * scale - 0.35, 0.1, [1, 0], "watch", number + 2, beat);
}

// ---- The launch ----

export const LAUNCH = { starts: 3, floats: 25, ends: 40 };
const CREW = 6;

// A finished boat goes sideways to the river, and lies there until the flood is over. `water` is how far away that is.
export function launchBoat(yard, water, number, time, seconds, scale = 1.25) {
  const share = shareOf(seconds, LAUNCH.starts, LAUNCH.floats);
  const away = water * share;
  const [x, z] = at(yard, 0, away);
  const swims = waterTop() - AFLOAT * scale;
  const ground = groundHeight(x, z) + 0.02;
  // Over the last stretch the river takes its weight.
  const floating = smooth(shareOf(share, 0.9, 1));
  const y = between(ground, swims, floating) + Math.sin(time * 1.3) * 0.012 * floating;
  drawPieces(PIECES, [x, y, z], scale);
  const beat = time * 3 + number;
  const direction = Math.sign(water);
  if (share < 0.92) {
    for (let i = 0; i < 5; i++) {
      const roller = away + ((((i * 0.3 - away) % 1.5) + 1.5) % 1.5) - 0.7;
      put("roller", yard, 0, roller, 0, scale);
    }
  }
  const shore = water - direction * 0.75;
  for (let i = 0; i < CREW; i++) {
    const along = (i - (CREW - 1) / 2) * 0.2 * scale;
    const behind = (far) => [along, far - direction * (0.3 * scale + 0.12)];
    const stops = shareOf(shore, 0, water);
    if (seconds < LAUNCH.starts) {
      work(yard, ...behind(0), [0, direction], "lift", number + i, 25);
    } else if (share < stops) {
      walks(yard, behind(0), behind(water), share, number + i, { load: "push" });
    } else if (seconds < LAUNCH.ends - 8 || i > 2) {
      work(yard, ...behind(shore), [0, direction], i % 2 ? "waveBoth" : "watch", number + i, beat + i);
    } else {
      // Three of them go back to lay the next keel.
      const back = shareOf(seconds, LAUNCH.ends - 8, LAUNCH.ends);
      if (back < 1) {
        walks(yard, behind(shore), [along * 2, -direction * 0.3], back, number + i);
      }
    }
  }
}
