// One great stone each season. Its outline is painted on the rock in red, the granite around it is pounded away, it's
// levered on to a sledge, and in the last month it's dragged to the river with everybody pulling.
import { lerp } from "../../lib/maths.js";
import { riverZ, workSpot } from "../../map/geography.js";
import { riverHalfWidth } from "../../map/river-shape.js";
import { workAt } from "../river-clock.js";
import { passes } from "../river-traffic.js";
import { drawCarrier, drawWalking, landShows, peopleShow, waterTop } from "../river-people.js";
import { putThing } from "../../art/river-life-models.js";
import { comingUp, handsIn, inMonth, JOB_NUMBERS, put, speaksFrom, worker } from "./job-tools.js";

export function animateQuarry(time) {
  const spot = workSpot("quarry");
  if (!landShows(spot.x)) {
    return;
  }
  const now = workAt(spot.x);
  const hands = handsIn("quarry", now);
  const x = spot.x - 2.15;
  const z = spot.z + 2.25;
  put("graniteFloor", x, z, { lift: 0 });
  if (!hands) {
    put("sandDrift", x - 0.3, z, { size: 1.3 });
    put("chips", x + 0.6, z + 0.3, { size: 1.2 });
    return;
  }
  const cut = inMonth(now, 2);
  const raised = inMonth(now, 3);
  const hauled = inMonth(now, 4, 80);
  // The way down to the river runs past the end of the rock.
  const roadX = spot.x - 2.85;
  const quayZ = riverZ(roadX) + riverHalfWidth(roadX) + 0.35;
  if (now.month < 3 || hauled > 0) {
    put(hauled > 0 ? "trench" : "redLines", x, z, {
      lift: 0.07,
      size: hauled > 0 ? 1 : Math.max(0.03, comingUp(now, 12)),
    });
  }
  if (cut > 0 && !hauled) {
    put("trench", x, z, { lift: 0.07 });
  }
  for (let i = 0; i < Math.round(cut * 7); i++) {
    put("chips", x - 1.1 + (i % 4) * 0.72, z + (i > 3 ? 0.86 : -0.8), { turn: i, size: 1 + hands * 0.08 });
  }
  if (now.month < 4) {
    // As the rock around it goes, the stone stands higher. Then the levers bring it up.
    put("bigStone", x, z, {
      size: [1, 0.12 + cut * 0.88, 1],
      lift: 0.03 + raised * 0.12,
      tilt: Math.sin(raised * Math.PI) * 0.06,
    });
    if (raised > 0.4) {
      put("runners", x, z, { lift: 0.04 });
    }
  } else {
    const alongFirst = Math.min(1, hauled / 0.3);
    const down = Math.max(0, (hauled - 0.3) / 0.7);
    const stoneX = lerp(x, roadX, alongFirst);
    const stoneZ = lerp(z, quayZ + 0.75, down);
    const turn = Math.min(1, alongFirst * 1.2) * (Math.PI / 2);
    put("runners", stoneX, stoneZ, { turn, size: 0.92 });
    put("bigStone", stoneX, stoneZ, { turn, lift: 0.14, size: 0.92 });
    const pulling = hauled < 1;
    if (peopleShow(spot.x, 4)) {
      const [manX, manZ] = !pulling
        ? [roadX + 0.6, quayZ + 0.6]
        : down > 0
          ? [stoneX, Math.max(quayZ - 0.1, stoneZ - 1.05)]
          : [stoneX - 0.95, stoneZ];
      speaksFrom("quarry", manX, manZ);
    }
    for (let i = 0; i < 6 + Math.min(8, hands * 2) && peopleShow(spot.x, 4); i++) {
      const ahead = stoneZ - 1.05 - Math.floor(i / 2) * 0.27;
      const side = i % 2 ? 0.17 : -0.17;
      if (pulling && down > 0) {
        if (ahead > quayZ - 0.1) {
          drawWalking(stoneX + side, ahead, Math.PI, hauled * 7 + i * 0.03, JOB_NUMBERS + 140 + i, {
            load: "haul",
            amount: 0.7,
          });
        } else {
          drawWalking(
            stoneX + side * 0.8,
            stoneZ + 0.8 + (i % 4) * 0.12,
            Math.PI,
            hauled * 7,
            JOB_NUMBERS + 140 + i,
            { load: "haul", amount: 0.7 },
          );
        }
      } else if (pulling) {
        drawWalking(
          stoneX - 0.95 - Math.floor(i / 2) * 0.27,
          stoneZ + side,
          -Math.PI / 2,
          hauled * 7,
          JOB_NUMBERS + 140 + i,
          { load: "haul", amount: 0.7 },
        );
      } else {
        worker(
          roadX + 0.6 + (i % 4) * 0.35,
          quayZ + 0.6 + Math.floor(i / 4) * 0.4,
          [roadX, quayZ],
          i % 3 ? "sit" : "talk",
          140 + i,
          time,
        );
      }
    }
    passes("quarry raft", roadX, quayZ - 0.85 - riverZ(roadX), 0.95, 0.4, 0);
    putThing("raft", roadX, waterTop() + 0.05 + Math.sin(time * 1.1) * 0.01, quayZ - 0.85, Math.PI / 2, 1.2);
    return;
  }
  if (!peopleShow(spot.x, 4)) {
    return;
  }
  const job = now.month === 1 ? "chisel" : "maul";
  speaksFrom("quarry", x - 0.75, z - 0.62);
  for (let i = 0; i < Math.min(8, 2 + hands); i++) {
    const back = i % 2 ? 1 : -1;
    worker(
      x - 0.75 + Math.floor(i / 2) * 0.5,
      z + back * 0.62,
      [x - 0.75 + Math.floor(i / 2) * 0.5, z],
      now.month === 3 && i % 2 ? "hoe" : job,
      140 + i,
      time,
      { of: "stone" },
    );
  }
  drawCarrier([x + 0.9, z + 0.5], [x + 1.6, z + 1.1], JOB_NUMBERS + 160, time, "basket");
  drawCarrier([roadX, quayZ + 0.1], [x - 0.6, z - 0.75], JOB_NUMBERS + 161, time, "waterYoke");
}
