// The people of the towns that grow by themselves. They come down the street with what they carry, children run after each other in
// front of the houses, and where the soldiers' families live the recruits drill. Nobody leaves the open ground, so that nobody
// walks through a wall.
import { drawSmall, COUNTRY } from "../art/small-scenes.js";
import { TAU } from "../lib/maths.js";
import { growingTown, livingGrowingTowns, wayOf } from "../growing-towns/store.js";
import { GROWING_SPOTS } from "../map/growing-town-spots.js";
import { facingBarge } from "./barge-watchers.js";
import { barge } from "./boats.js";
import { drawAt, drawWalker, inView } from "./land-people.js";
import { childLook, soldierLook, townLook } from "./looks.js";
import { noticesBarge } from "./noticing.js";
import { jobPose, walkPose } from "./poses.js";
import { roomForMore } from "./skeleton.js";

const LOADS = [undefined, "basket", undefined, "breadBasket"];
const STREET = { from: 0.95, to: 2.7, half: 0.36 };
const FRONT = 2.85; // of the hall, where the street comes out of the town

const drills = (id) => wayOf(id) === "fort" || growingTown(id).trade === "soldiers";

function drawDrill({ x, z }, size, time, number) {
  const rows = Math.min(4, 1 + Math.floor(size / 3));
  for (let i = 0; i < rows * 3 && roomForMore(); i++) {
    drawAt(
      x - 0.26 + (i % 3) * 0.26,
      z + STREET.from + 0.1 + Math.floor(i / 3) * 0.3,
      0,
      jobPose("drill", time * 2.4),
      number + i,
      0,
      soldierLook(number + i),
    );
  }
}

function drawStreet({ x, z }, people, time, number) {
  for (let i = 0; i < people && roomForMore(); i++) {
    const along = -STREET.half + ((i * 0.37) % 1) * STREET.half * 2;
    // Half of them go up and down the street, and the others along the front of the town.
    const [toX, toZ] = i % 2 ? [x + (i % 4 === 1 ? 1.5 : -1.5), z + FRONT] : [x + along, z + STREET.from];
    drawWalker(
      x + along,
      z + FRONT,
      toX,
      toZ,
      time * 0.7,
      number + 20 + i,
      LOADS[i % LOADS.length],
      townLook(number + i),
    );
  }
}

function drawChildren({ x, z }, time, number) {
  for (let i = 0; i < 2 && roomForMore(); i++) {
    const round = time * 1.4 + (i * TAU) / 2;
    drawAt(
      x + 0.9 + Math.cos(round) * 0.24,
      z + FRONT + 0.25 + Math.sin(round) * 0.16,
      -round,
      walkPose(time * 10 + i, 0.9, undefined, time, true),
      number + 40 + i,
      0,
      childLook(number + i),
    );
  }
}

function drawGreeting({ x, z }, people, time, number) {
  for (let i = 0; i < people && roomForMore(); i++) {
    const atX = x - 0.7 + (i % 5) * 0.35;
    const atZ = z + FRONT + Math.floor(i / 5) * 0.25;
    drawAt(
      atX,
      atZ,
      facingBarge(atX, atZ),
      jobPose("wave", time * 3 + i),
      number + i,
      0,
      townLook(number + i),
    );
  }
}

export function animateGrowingTowns(time) {
  livingGrowingTowns().forEach((id, index) => {
    const spot = GROWING_SPOTS[id];
    if (!inView(spot.x)) {
      return;
    }
    const { size } = growingTown(id);
    const number = 900 + index * 47;
    const people = Math.min(9, 2 + Math.floor(size / 2.5));
    drawSmall(() => {
      if (barge.moving && noticesBarge(barge, spot.x, spot.z, 16)) {
        drawGreeting(spot, people, time, number);
        return;
      }
      if (drills(id) && size > 2) {
        drawDrill(spot, size, time, number);
      }
      drawStreet(spot, drills(id) ? Math.ceil(people / 2) : people, time * COUNTRY, number);
      if (size > 4) {
        drawChildren(spot, time, number);
      }
    });
  });
}
