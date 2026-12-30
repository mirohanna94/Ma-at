// The training ground. First the recruits hit straw men, then they throw and shoot at targets, then they fight each
// other, and in the last month they parade behind their standards. With nobody there, sand blows over the ground.
import { unevenness } from "../../map/land-spots.js";
import { workSpot } from "../../map/geography.js";
import { workAt } from "../river-clock.js";
import { drawWalking, landShows, peopleShow } from "../river-people.js";
import { handsIn, inMonth, JOB_NUMBERS, put, speaksFrom, worker } from "./job-tools.js";

export function animateSoldiers(time) {
  const { x, z } = workSpot("barracks");
  if (!landShows(x)) {
    return;
  }
  const now = workAt(x);
  const hands = handsIn("barracks", now);
  if (!hands) {
    put("sandDrift", x - 1.2, z - 0.4, { size: 1.3 });
    put("sandDrift", x + 1, z + 0.1, { size: 1.1, turn: 2 });
    put("strawMan", x + 0.1, z - 1.05, { tilt: 0.5 });
    return;
  }
  const crowd = peopleShow(x, 4);
  const posts = Math.min(3, 1 + Math.ceil(hands / 2));
  const squareX = x + 1.75;
  const squareZ = z + 1.05;
  put("shieldRack", x - 2.75, z + 0.3, { turn: 0.5 });
  for (let i = 0; i < posts; i++) {
    const postX = squareX - 0.75 + i * 0.75;
    const lineZ = squareZ - 0.3;
    if (now.month === 1) {
      const hit = Math.max(0, Math.sin(time * 3 + i * 1.7)) * 0.1;
      put("strawMan", postX, lineZ, { tilt: -hit });
      if (crowd) {
        speaksFrom("barracks", postX, lineZ + 0.33);
        worker(postX, lineZ + 0.33, [postX, lineZ], "maul", 210 + i, time, { of: "straw" });
      }
    } else if (now.month === 2) {
      put("target", postX, lineZ - 0.55);
      const arrows = Math.floor(inMonth(now, 2) * 7);
      for (let j = 0; j < arrows; j++) {
        put("arrow", postX + (unevenness(i, j) - 0.5) * 0.36, lineZ - 0.38, {
          lift: 0.32 + unevenness(j, i) * 0.32,
          tilt: 0.1,
        });
      }
      // One arrow in the air, from the line of men to the target.
      const flight = (time * 0.35 + i * 0.29) % 1;
      if (flight < 0.18 && crowd) {
        put("arrow", postX, lineZ - 0.38 + 1.4 * (1 - flight / 0.18), {
          lift: 0.45 + Math.sin((flight / 0.18) * Math.PI) * 0.18,
        });
      }
    }
  }
  if (!crowd) {
    return;
  }
  if (now.month === 2) {
    for (let i = 0; i < posts; i++) {
      const manX = squareX - 0.75 + i * 0.75;
      speaksFrom("barracks", manX, squareZ + 0.85);
      worker(manX, squareZ + 0.85, [manX, squareZ], "draw", 216 + i, time);
    }
  }
  if (now.month === 3) {
    speaksFrom("barracks", squareX - 0.7, squareZ - 0.3);
    // Wrestling and stick fighting, in pairs, with the others looking on.
    for (let i = 0; i < Math.min(3, 1 + hands); i++) {
      const pairX = squareX - 0.7 + (i % 2) * 1.35;
      const pairZ = squareZ - 0.3 + Math.floor(i / 2) * 0.8;
      const turn = time * 0.5 + i;
      for (const side of [-1, 1]) {
        const fighterX = pairX + Math.cos(turn) * 0.2 * side;
        const fighterZ = pairZ + Math.sin(turn) * 0.2 * side;
        worker(
          fighterX,
          fighterZ,
          [pairX, pairZ],
          i % 2 ? "maul" : "protest",
          220 + i * 2 + (side + 1) / 2,
          time,
        );
      }
    }
  }
  if (now.month === 4) {
    // Round the ground in twos, with the standards in front.
    const men = Math.min(10, 4 + hands * 2);
    const wide = 1.05;
    const deep = 0.85;
    for (let i = 0; i < men; i++) {
      const pair = Math.floor(i / 2);
      const at = time * 0.3 - pair * 0.6;
      const out = i % 2 ? 1 : 0.76;
      const manX = squareX + Math.cos(at) * wide * out;
      const manZ = squareZ + Math.sin(at) * deep * out;
      const turn = Math.atan2(-Math.sin(at) * wide, Math.cos(at) * deep);
      drawWalking(manX, manZ, turn, time * 0.3, JOB_NUMBERS + 230 + i, { load: pair ? "spear" : undefined });
      if (!i) {
        speaksFrom("barracks", manX, manZ);
      }
      if (!pair) {
        put("standard", manX, manZ, { lift: 0.12, turn });
      }
    }
  } else {
    put("standard", x + 2.75, z + 1.9, { turn: 0.3 });
  }
}
