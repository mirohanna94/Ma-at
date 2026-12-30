// The people of the towns that come up by themselves. They go from door to door, their children chase each other, and
// when the pharaoh has given them something, or the royal barge goes by, they come out and cheer.
import { SETTLEMENT_SPOTS } from "../map/settlement-spots.js";
import { COUNTRY, drawSmall } from "../art/small-scenes.js";
import { stamp } from "../art/shapes.js";
import { groundHeight } from "../art/ground.js";
import { TAU } from "../lib/maths.js";
import { unevenness } from "../map/land-spots.js";
import { isCheering, livingSettlements, settlements } from "../rules/settlements.js";
import { facingBarge } from "./barge-watchers.js";
import { barge } from "./boats.js";
import { drawAt, drawWalker, inView } from "./land-people.js";
import { noticesBarge } from "./noticing.js";
import { childLook, townLook, womanLook } from "./looks.js";
import { jobPose, walkPose } from "./poses.js";
import { drawPerson, roomForMore } from "./skeleton.js";

const LOADS = [undefined, "basket", "breadBasket", undefined, "basket"];
const CHILD_SIZE = 0.74;
const CHILD_HEAD = 1.32;

function drawChild(x, z, height, turn, pose, number) {
  stamp.position.set(x, groundHeight(x, z) + 0.03 + height, z);
  stamp.rotation.set(0, turn, 0);
  stamp.scale.setScalar(CHILD_SIZE);
  stamp.updateMatrix();
  drawPerson(stamp.matrix, pose, childLook(number), CHILD_HEAD);
}

function drawCrowd(spot, people, time, number, turnOf) {
  for (let i = 0; i < people && roomForMore(); i++) {
    const x = spot.x - 0.9 + (i % 5) * 0.36 + (i % 2) * 0.08;
    const z = spot.z + 1.75 + Math.floor(i / 5) * 0.34;
    if (i % 4 === 3) {
      drawChild(
        x,
        z,
        Math.max(0, Math.sin(time * 8 + i * 2)) * 0.1,
        turnOf(x, z),
        jobPose("waveBoth", time * 3 + i),
        number + i,
      );
    } else {
      drawAt(
        x,
        z,
        turnOf(x, z),
        jobPose(i % 3 ? "waveBoth" : "wave", time * 3 + i),
        number + i,
        0,
        townLook(number + i),
      );
    }
  }
}

function drawDailyLife(id, spot, homes, people, time, number) {
  for (let i = 0; i < people && roomForMore(); i++) {
    const home = homes[(i * 5 + 2) % homes.length];
    const way = i % 3;
    // Round to the open place, along the street, or down towards the river.
    const wander = unevenness(number + i, 7);
    const toX =
      spot.x + (way === 0 ? 0.6 + wander * 0.8 : way === 1 ? -2 + wander * 1.4 : -0.7 + wander * 0.6);
    const toZ = spot.z + (way === 2 && id !== "crocodilopolis" ? 2.4 + wander * 0.6 : 1.2 + wander * 0.7);
    drawWalker(
      home.x + 0.1,
      home.z + 0.42,
      toX,
      toZ,
      time * 0.75,
      number + i,
      LOADS[(number + i) % LOADS.length],
      townLook(number + i),
    );
  }
  if (homes.length > 3 && roomForMore()) {
    drawAt(
      homes[1].x - 0.24,
      homes[1].z + 0.42,
      0.3,
      jobPose("grind", time * 3 + number),
      number + 20,
      0,
      womanLook(number),
    );
  }
  const children = homes.length > 14 ? 3 : homes.length > 4 ? 2 : 0;
  for (let i = 0; i < children && roomForMore(); i++) {
    const round = time * 1.5 + (i * TAU) / children;
    const x = spot.x - 0.5 + Math.cos(round) * 0.42;
    const z = spot.z + 1.75 + Math.sin(round) * 0.3;
    drawChild(x, z, 0, -round, walkPose(time * 10 + i, 0.9, undefined, time, true), number + i);
  }
}

export function animateSettlements(time) {
  livingSettlements().forEach((id, index) => {
    const spot = SETTLEMENT_SPOTS[id];
    if (!inView(spot.x)) {
      return;
    }
    const town = settlements()[id];
    const homes = spot.houses.slice(0, Math.max(1, Math.round(town.size)));
    const people = Math.min(9, 2 + Math.floor(town.size / 3));
    const number = 300 + index * 31;
    drawSmall(() => {
      if (barge.moving && noticesBarge(barge, spot.x, spot.z, 16)) {
        drawCrowd(spot, people, time, number, facingBarge);
      } else if (isCheering(town)) {
        drawCrowd(spot, people + 5, time, number, () => 0.1);
        drawDailyLife(id, spot, homes, 2, time, number);
      } else {
        drawDailyLife(id, spot, homes, people * 2, time * COUNTRY, number);
      }
    });
  });
}
