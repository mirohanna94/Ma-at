// The old pharaoh's temple, and how it comes down. The masons put ropes on the columns, a team pulls them over one by
// one, and the pieces are cut up and dragged away. What they leave stays: stumps, broken walls and rubble.
import { put, handsIn, inMonth, turnOf, worker, JOB_NUMBERS } from "./job-tools.js";
import { putThing } from "../../art/river-life-models.js";
import { groundHeight } from "../../art/ground.js";
import { clamp, lerp } from "../../lib/maths.js";
import { workSpot } from "../../map/geography.js";
import { unevenness } from "../../map/land-spots.js";
import { state } from "../../rules/state.js";
import { handsAt } from "../../rules/work.js";
import { puffAt } from "../dust.js";
import { workAt } from "../river-clock.js";
import { drawAtWork, drawWalking, landShows, peopleShow } from "../river-people.js";

const COLUMNS = 14;
const IN_A_ROW = 7;
const HIGH = 1.25;
const FALLS_IN = 0.16; // of the time each column takes, most of it goes into the pulling
const PRIEST = JOB_NUMBERS + 120;
let lastFallen = -1;

const columnAt = (spot, i) => ({
  x: spot.x - 1.35 + (i % IN_A_ROW) * 0.46,
  z: spot.z + (i < IN_A_ROW ? -0.35 : 0.42),
});

// Leans a little while the ropes take the strain, and then goes over towards the river.
function drawColumn({ x, z }, number, fall, cleared) {
  if (fall < 1) {
    const lean = fall < 1 - FALLS_IN ? fall * 0.06 : ((fall - 1 + FALLS_IN) / FALLS_IN) ** 2 * (Math.PI / 2);
    putThing("oldColumn", x, groundHeight(x, z) + 0.05, z, 0, 1, lean);
    return;
  }
  put("columnStump", x, z, { lift: 0.05, turn: number });
  put("rubble", x + 0.12, z + 0.35, { turn: number * 2, size: 0.9, lift: 0.04 });
  const drums = Math.ceil((1 - cleared) * 3);
  for (let i = 0; i < drums; i++) {
    put("columnDrum", x + (unevenness(number, i) - 0.5) * 0.22, z + 0.42 + i * 0.36, {
      turn: (unevenness(i, number) - 0.5) * 0.9,
      lift: 0.03,
    });
  }
}

function drawTeam(target, number, time, strain) {
  const { x, z } = columnAt(workSpot("old"), target);
  const top = groundHeight(x, z) + HIGH;
  const pullZ = workSpot("old").z + 1.95;
  const heave = Math.max(0, Math.sin(time * 2.2));
  for (const side of [-0.16, 0.16]) {
    const drop = top - groundHeight(x, pullZ) - 0.32;
    const long = Math.hypot(drop, pullZ - z);
    putThing("cord", x + side, top - drop / 2, (z + pullZ) / 2, 0, [1, 1, long], Math.atan2(drop, pullZ - z));
    // Four abreast and two deep, because the river isn't far behind them.
    for (let i = 0; i < 4; i++) {
      drawWalking(
        x + side * (i % 2 ? 2.6 : 1),
        pullZ + 0.1 + Math.floor(i / 2) * 0.3,
        0,
        strain * 1.5 + heave * 0.05 + i * 0.05,
        JOB_NUMBERS + 90 + i + (side > 0 ? 8 : 0),
        {
          load: "haul",
          amount: 0.5 + heave * 0.35,
        },
      );
    }
  }
}

// The old priest who still lives in the temple. When the ropes go up he comes out and begs them not to do it, and he
// stands in their way until the last month, when there is nothing left to stand in front of.
export const priest = { x: 0, z: 0, pleading: false };

function drawPriest(spot, now, time) {
  const door = [spot.x + 0.02, spot.z - 0.55];
  const stand = [spot.x - 0.75 + Math.sin(time * 0.25) * 0.7, spot.z + 1.62];
  const out = now.month > 1 ? 1 : clamp((now.age - 2) / 5, 0, 1);
  priest.x = lerp(door[0], stand[0], out);
  priest.z = lerp(door[1], stand[1], out);
  priest.pleading = out >= 1;
  putThing("priestRobe", priest.x, groundHeight(priest.x, priest.z) + 0.05, priest.z, time * 0.1, 1.05);
  if (out < 1) {
    drawWalking(priest.x, priest.z, Math.atan2(stand[0] - door[0], stand[1] - door[1]), out * 1.8, PRIEST);
  } else {
    // He turns from the men to whoever looks down on them.
    drawAtWork(
      priest.x,
      priest.z,
      Math.sin(time * 0.4) * 0.6,
      time % 9 < 5 ? "plead" : "protest",
      PRIEST,
      time * 3,
    );
  }
}

export function animateOldTemple(time) {
  const spot = workSpot("old");
  priest.pleading = false;
  if (!landShows(spot.x)) {
    return;
  }
  const now = workAt(spot.x);
  const hands = now.season === state.season ? handsIn("old", now) : 0;
  const standing = Math.min(COLUMNS, Math.ceil(state.old));
  const taken = hands ? Math.min(standing, Math.round(handsAt("old") * 2)) : 0;
  // The first month goes into ropes and ladders, the last into cutting up what fell.
  const pulled = ((inMonth(now, 2) + inMonth(now, 3)) / 2) * taken;
  const cleared = inMonth(now, 4);
  let down = 0;
  for (let i = 0; i < COLUMNS; i++) {
    const place = columnAt(spot, i);
    const turn = standing - 1 - i; // the last column that still stands goes first
    const fall = turn < 0 ? 1 : turn < taken ? clamp(pulled - turn, 0, 1) : 0;
    down += turn >= 0 && fall >= 1 ? 1 : 0;
    drawColumn(place, i, fall, turn < 0 ? 1 : cleared);
    // The wall behind goes with the second row, which is the last to be pulled down.
    if (i < IN_A_ROW) {
      put(fall < 1 ? "oldWall" : "brokenWall", place.x, spot.z - 0.8, { lift: 0.05 });
    }
  }
  if (down > lastFallen && lastFallen >= 0 && now.month > 1) {
    const { x, z } = columnAt(spot, standing - down);
    puffAt(x, z + 0.6);
  }
  lastFallen = down;
  if (standing < COLUMNS || down) {
    put("cutCarving", spot.x + 1.95, spot.z + 1.1, { turn: 0.5 });
    put("rubble", spot.x + 1.7, spot.z + 1.5, { turn: 2, size: 1.2 });
  }
  if (standing <= 5) {
    put("sandDrift", spot.x + 0.9, spot.z - 0.2, { size: 1.2 });
    put("sandDrift", spot.x - 1, spot.z + 0.2, { size: 0.9, turn: 2 });
  }
  if (!peopleShow(spot.x, 4)) {
    return;
  }
  if (!taken) {
    return;
  }
  if (now.month < 4) {
    drawPriest(spot, now, time);
  }
  if (now.month === 1) {
    for (let i = 0; i < Math.min(3, taken); i++) {
      const { x, z } = columnAt(spot, standing - 1 - i);
      put("ladder", x + 0.05, z + 0.3, { tilt: -0.22, lift: 0.04 });
      worker(x + 0.2, z + 0.42, [x, z], "maul", 122 + i, time);
    }
  } else if (now.month < 4 && pulled < taken) {
    drawTeam(standing - 1 - Math.floor(pulled), taken, time, pulled);
  }
  if (now.month === 4) {
    // Block by block to the river on a sledge.
    const share = turnOf(clamp((now.age % 40) / 40, 0, 1), 0, 1);
    const x = spot.x + 0.2;
    const z = spot.z + 1.35 + share * 0.45;
    put("sledge", x, z, { turn: -Math.PI / 2, size: 1.1 });
    for (let i = 0; i < 4; i++) {
      drawWalking(
        x + (i % 2 ? 0.16 : -0.16),
        z + 0.55 + Math.floor(i / 2) * 0.24,
        0,
        share * 0.9 + i * 0.03,
        JOB_NUMBERS + 90 + i,
        {
          load: "haul",
          amount: 0.6,
        },
      );
    }
  }
}
