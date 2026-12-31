// The canal by the river. After the flood it's choked with mud and reeds. In a season of work the reeds are cut, the mud
// is dug out, the banks are made good, and then the water comes in and the land beside it turns green.
// With nobody there it silts up and the land beside it dries.
import { diggingCity } from "../../art/show-state.js";
import { clamp } from "../../lib/maths.js";
import { riverZ, workSpot } from "../../map/geography.js";
import { unevenness } from "../../map/land-spots.js";
import { riverHalfWidth } from "../../map/river-shape.js";
import { workAt } from "../river-clock.js";
import { drawCarrier, landShows, peopleShow } from "../river-people.js";
import {
  comingUp,
  handsBefore,
  handsIn,
  inMonth,
  JOB_NUMBERS,
  put,
  speaksFrom,
  turnOf,
  worker,
  A_MONTH,
} from "./job-tools.js";
import { fallen } from "../strokes.js";

const PIECE = 0.42;
const LONG = 14;

// The canal in the order the water fills it: from the river, across the fields, and along behind them.
function piecesOf({ x: middle, z }) {
  const away = z - riverZ(middle);
  const mouth = middle + 2.75;
  const pieces = [];
  for (let out = riverHalfWidth(mouth) + 0.1; out < away - 0.35; out += PIECE) {
    pieces.push({ x: mouth, z: riverZ(mouth) + out, turn: Math.PI / 2, feeder: true });
  }
  for (let i = 0; i < LONG; i++) {
    const x = mouth - 0.05 - i * PIECE;
    pieces.push({ x, z: riverZ(x) + away, turn: -Math.atan2(riverZ(x + 0.2) - riverZ(x - 0.2), 0.4) });
  }
  return pieces;
}

// Mud left after a city's side channel has been dug, on the side away from its water.
function drawSpoil(spot, now, hands) {
  const heaps = (now.month - 1 + inMonth(now, now.month)) * hands;
  for (let i = 0; i < heaps; i++) {
    put("mudHeap", spot.x - 2.2 + (i % 6) * 0.85, spot.z + 0.72 + Math.floor(i / 6) * 0.35, {
      turn: i,
      size: 1.1 * Math.cbrt(Math.min(1, heaps - i)), // it grows by the basket
    });
  }
}

const HEAP_EVERY = 2;

export function animateCanal(time) {
  const spot = workSpot("canals");
  if (!landShows(spot.x)) {
    return;
  }
  const now = workAt(spot.x);
  const hands = handsIn("canals", now);
  if (diggingCity != null) {
    drawSpoil(spot, now, hands);
    return;
  }
  const pieces = piecesOf(spot);
  const worked = handsBefore("canals", now) > 0;
  const rising = comingUp(now, 6);
  const cut = hands ? inMonth(now, 1) : 0;
  const dug = hands ? inMonth(now, 2) : 0;
  const lined = hands ? inMonth(now, 3) : 0;
  const filled = hands ? inMonth(now, 4, 25) : 0;
  // A canal that was clean when the season began chokes up while nobody comes.
  const choking = worked ? (hands ? rising : clamp((now.month - 1 + now.age / 45) / 2.5, 0, 1)) : 1;
  const green = hands
    ? Math.max(worked ? 1 - rising : 0, clamp(filled * 1.6 - 0.4, 0, 1))
    : worked
      ? 1 - choking
      : 0;
  pieces.forEach((piece, i) => {
    const { x, z, turn, feeder } = piece;
    const chance = unevenness(i, 11);
    put("canalBed", x, z, { turn, lift: 0.012 });
    const silt = choking * (1 - turnOf(dug, i, pieces.length)) * (0.75 + chance * 0.4);
    put("canalSilt", x, z, { turn, lift: 0.01, size: [1, Math.max(0.01, silt), 1] });
    const bank =
      0.45 + 0.55 * Math.max(turnOf(lined, i, pieces.length), worked ? 1 - choking : 0) + chance * 0.12;
    // The bank model is one wall, so it's drawn for each side of the ditch.
    for (const side of [-1, 1]) {
      const [offX, offZ] = feeder ? [side * 0.44, 0] : [0, side * 0.44];
      if (feeder || side > 0 || i > 1) {
        put("canalBank", x + offX, z + offZ, { turn: side < 0 ? turn + Math.PI : turn, size: [1, bank, 1] });
      }
    }
    const water = Math.max(turnOf(filled, i, pieces.length), worked ? 1 - choking * 1.6 : 0);
    if (water > 0) {
      const ripple = Math.sin(time * 1.6 - i * 0.7) * 0.006;
      put("canalWater", x, z, { turn, lift: 0.02 + water * 0.05 + ripple });
    }
    const down = cut < 1 ? fallen(((cut * pieces.length - i - 1) * A_MONTH) / pieces.length) : null;
    const growth = choking * (down?.size ?? 0);
    if (chance > 0.25) {
      put(hands || worked ? "reeds" : "deadReeds", x + (chance - 0.5) * 0.2, z + (chance - 0.6) * 0.5, {
        turn: chance * 6,
        size: growth * (0.8 + chance * 0.5),
        lift: 0.06,
        tilt: down?.tilt,
      });
    }
    if (feeder) {
      return;
    }
    if (i % HEAP_EVERY === 0) {
      // The mud goes up on the bank as it's dug, and into the bank as it's made good.
      const heap = turnOf(dug, i, pieces.length) * (1 - 0.75 * turnOf(lined, i, pieces.length));
      put("mudHeap", x, z + 0.68, { turn: chance * 6, size: heap * 1.15 });
    }
    // The ground is hoed and watered from one end to the other, one strip after another.
    const tilled = hands ? turnOf(dug, i, pieces.length) : 0;
    const wet = hands && !worked ? turnOf(filled, i, pieces.length) : green > 0.3 ? 1 : 0;
    const patches = [
      ["dryPatch", 1],
      ["tilledPatch", tilled],
      ["greenPatch", wet],
    ];
    for (const row of [0, 1]) {
      const patchZ = z + 1.3 + row * 0.96;
      patches.forEach(([patch, share], over) => {
        const hidden = patches.slice(over + 1).some(([, later]) => later >= 1);
        if (share > 0 && !hidden) {
          const back = (1 - share) * PIECE * 0.5;
          const spot = [x + Math.cos(turn) * back, patchZ - Math.sin(turn) * back];
          put(patch, ...spot, { turn, lift: 0.015 + over * 0.004, size: [share, 1, 1] });
        }
      });
      for (const j of [0, 1]) {
        put(
          now.season === 2 && green > 0.9 ? "wheatRipe" : "wheatGreen",
          x + (chance - 0.5) * 0.15,
          patchZ - 0.24 + j * 0.46,
          {
            turn: chance * 6 + j,
            size: green * (0.5 + unevenness(i + row, j) * 0.15),
          },
        );
      }
    }
  });
  const gate = pieces[0];
  put("sluice", gate.x, gate.z + 0.45, { turn: Math.PI / 2, lift: filled > 0 ? 0.14 : 0 });
  if (!hands || !peopleShow(spot.x, 4)) {
    return;
  }
  const share = [cut, dug, lined, filled][now.month - 1];
  for (let i = 0; i < 2 + hands; i++) {
    const at =
      pieces[Math.min(pieces.length - 1, Math.floor(share * pieces.length + i * 0.8)) % pieces.length];
    const side = i % 2 ? 1 : -1;
    const [offX, offZ] = at.feeder ? [side * 0.2, 0] : [0, side * 0.2];
    const x = at.x + offX;
    const z = at.z + offZ;
    if (!i) {
      speaksFrom("canals", x, z);
    }
    if (now.month === 4) {
      // The gate is open, and they stand along the bank and watch the water come.
      worker(
        at.x + (at.feeder ? side * 0.62 : 0),
        at.z + (at.feeder ? 0 : side * 0.62),
        [at.x, at.z],
        i % 3 ? "watch" : "talk",
        i,
        time,
      );
    } else {
      worker(
        x,
        z,
        [at.x - 0.6, at.z],
        now.month === 1 ? "sickle" : now.month === 2 ? "hoe" : i % 2 ? "maul" : "mould",
        i,
        time,
        { of: now.month === 1 ? "reed" : "earth" },
      );
      drawCarrier(
        [x, z + 0.1],
        [x + 0.3, z + (at.feeder ? 0 : 0.9)],
        JOB_NUMBERS + 60 + i,
        time,
        now.month === 1 ? "sheaf" : "basket",
      );
    }
  }
}
