// The people of the towns that grow by themselves. They come down the street with what they carry, children run after each other in
// front of the houses, and where the soldiers' families live the recruits drill. Nobody leaves the open ground, so that nobody
// walks through a wall.
import { drawSmall, COUNTRY } from "../art/small-scenes.js";
import { TAU } from "../lib/maths.js";
import { growingTown, isDiggingWell, livingGrowingTowns, wayOf } from "../growing-towns/store.js";
import { GROWING_SPOTS } from "../map/growing-town-spots.js";
import { facingBarge } from "./barge-watchers.js";
import { barge } from "./boats.js";
import { drawAt, drawWalker, inView } from "./land-people.js";
import { childLook, soldierLook, townLook, workerLook } from "./looks.js";
import { noticesBarge } from "./noticing.js";
import { jobPose, walkPose } from "./poses.js";
import { roomForMore } from "./skeleton.js";

const LOADS = [undefined, "basket", undefined, "breadBasket"];
const STREET = { from: 0.95, half: 0.36 };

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

function drawStreet({ x, z, front, wide }, people, time, number) {
  for (let i = 0; i < people && roomForMore(); i++) {
    const half = Math.min(STREET.half, wide);
    const along = -half + ((i * 0.37) % 1) * half * 2;
    // Half of them go up and down the street, and the others along the front of the town.
    const [toX, toZ] = i % 2 ? [x + (i % 4 === 1 ? wide : -wide), z + front] : [x + along, z + STREET.from];
    drawWalker(
      x + along,
      z + front,
      toX,
      toZ,
      time * 0.7,
      number + 20 + i,
      LOADS[i % LOADS.length],
      townLook(number + i),
    );
  }
}

// Two or three in front of the temple. While it's being built they pray before the part that stands.
function drawPrayers({ temple }, town, time, number) {
  const clearOf = [-0.3, 0.45, 1.12][town.temple - 1];
  for (let i = 0; i < Math.min(3, town.temple + 1) && roomForMore(); i++) {
    const x = temple.x - temple.side * (0.02 + i * 0.24);
    drawAt(
      x,
      temple.z + clearOf + (i % 2) * 0.14,
      Math.PI,
      jobPose("pray", time * 3 + i * 7),
      number + 60 + i,
      0,
      townLook(number + 60 + i),
    );
  }
}

// While the pool is being dug, and later whoever comes for water and goes home with it.
function drawAtThePool({ pool, x, z, front, wide }, digging, time, number) {
  for (let i = 0; i < (digging ? 5 : 2) && roomForMore(); i++) {
    const own = number + 70 + i;
    if (digging) {
      const round = (i / 5) * TAU + 0.5;
      const [atX, atZ] = [pool.x + Math.cos(round) * 0.55, pool.z + Math.sin(round) * 0.5];
      drawAt(atX, atZ, Math.PI / 2 - round, jobPose("hoe", time * 2.6 + i * 1.7), own, 0.05, workerLook(own));
    } else {
      const load = i ? "basket" : "carriedJar";
      const beside = Math.sign(Math.trunc((pool.x - x) / 3)); // of the houses, or 0 when it lies in front of them
      const [fromX, fromZ] = beside
        ? [pool.x - beside * (0.4 + i * 0.4), pool.z + 1.9]
        : [pool.x + 0.35 - i * 0.7, pool.z - 0.95];
      const toX = beside ? x + beside * wide : x + 0.3 - i * 0.5;
      const toZ = z + front + (beside ? 0.35 : 0);
      drawWalker(fromX, fromZ, toX, toZ, time * 0.6, own, load, townLook(own));
    }
  }
}

function drawChildren({ x, z, front, wide }, time, number) {
  for (let i = 0; i < 2 && roomForMore(); i++) {
    const round = time * 1.4 + (i * TAU) / 2;
    drawAt(
      x + Math.max(0, wide - 0.6) + Math.cos(round) * 0.24,
      z + front + 0.25 + Math.sin(round) * 0.16,
      -round,
      walkPose(time * 10 + i, 0.9, undefined, time, true),
      number + 40 + i,
      0,
      childLook(number + i),
    );
  }
}

function drawGreeting({ x, z, front, wide }, people, time, number) {
  for (let i = 0; i < people && roomForMore(); i++) {
    const atX = x + ((i % 5) - 2) * Math.min(0.35, wide / 2);
    const atZ = z + front + Math.floor(i / 5) * 0.25;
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
      if (spot.temple && growingTown(id).temple) {
        drawPrayers(spot, growingTown(id), time, number);
      }
      if (spot.pool && growingTown(id).water) {
        drawAtThePool(spot, isDiggingWell(id), time, number);
      }
      if (size > 4) {
        drawChildren(spot, time, number);
      }
    });
  });
}
