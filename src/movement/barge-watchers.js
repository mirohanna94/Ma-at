// Who notices the royal barge as it goes by: workers stop to watch, and children run to the bank to wave.
import { cityModels } from "../art/city-models.js";
import { stamp } from "../art/shapes.js";
import { clamp } from "../lib/maths.js";
import { riverZ } from "../map/geography.js";
import { fieldEdge, riverHalfWidth } from "../map/river-shape.js";
import { hatesKing } from "../rules/cities.js";
import { state } from "../rules/state.js";
import { CITIES } from "../text/cities.js";
import { barge } from "./boats.js";
import { bargeZ, noticesBarge, stillToCome, turnBetween, WORKERS_NOTICE } from "./noticing.js";
import { jobPose, walkPose } from "./poses.js";
import { drawPerson } from "./skeleton.js";

const CHILDREN_EACH_CITY = 3;
const BESIDE_THE_WALL = 2.1;
const CHILD_SIZE = 0.82;
const CHILD_HEAD = 1.32;
const RUN_SPEED = 3.4;
// Children hear about the barge long before the workers see it.
const CHILDREN_NOTICE = 34;
const WAVE_FROM = 16;

const children = [];

export function facingBarge(x, z) {
  return Math.atan2(barge.st.x - x, bargeZ(barge) - z);
}

// How far somebody has turned from their work to the barge, from 0 to 1. Some take a moment longer.
export function watchAmount(watcher, seconds, number) {
  const looking = noticesBarge(barge, watcher.x, watcher.z, WORKERS_NOTICE - (number % 4) * 1.5);
  watcher.watch = clamp((watcher.watch || 0) + (looking ? 1 : -1) * seconds * 3.2, 0, 1);
  return watcher.watch * watcher.watch * (3 - 2 * watcher.watch);
}

// Most only look. A few shade their eyes, and a few wave.
export function watchingPose(number) {
  return ["watch", "shadeEyes", "watch", "wave", "watch"][number % 5];
}

function childSpots(index, member) {
  const city = cityModels[index];
  const side = city.z > riverZ(city.x) ? 1 : -1;
  // The old pharaoh's temple is on the other side of Memphis.
  const way = CITIES[index].id === "mem" ? -1 : 1;
  // Clear of the city wall, so that they never run through it.
  const homeX = city.x + way * (BESIDE_THE_WALL + (member < 2 ? 0.45 : 1));
  const bankX = city.x + way * (BESIDE_THE_WALL + member * 0.42);
  const bankEdge = state.season === 0 ? fieldEdge(bankX) + 0.3 : riverHalfWidth(bankX) + 0.42;
  const homeEdge = Math.max(Math.abs(city.z - riverZ(city.x)) + 0.1, fieldEdge(homeX) + 0.5);
  return {
    home: [homeX, riverZ(homeX) + side * homeEdge],
    bank: [bankX, riverZ(bankX) + side * bankEdge],
  };
}

export function animateChildren(seconds, time) {
  state.cities.forEach((city, index) => {
    if (city.dead) {
      return;
    }
    // Nobody runs down to wave at a pharaoh their city can't stand.
    const welcome = city.stage !== 2 && !hatesKing(city);
    for (let member = 0; member < CHILDREN_EACH_CITY; member++) {
      const number = index * CHILDREN_EACH_CITY + member;
      const child = children[number] || (children[number] = {});
      const { home, bank } = childSpots(index, member);
      const coming = welcome && noticesBarge(barge, bank[0], bank[1], CHILDREN_NOTICE - member * 3);
      let [goalX, goalZ] = coming ? bank : home;
      const playing = !coming && member < 2;
      if (playing) {
        const round = time * 2.6 + member * Math.PI * 0.8 + index;
        goalX += Math.cos(round) * 0.3;
        goalZ += Math.sin(round) * 0.26;
      }
      // They come from a different place when a city has moved, or at the start.
      if (child.x == null || Math.abs(child.x - goalX) > 8) {
        child.x = goalX;
        child.z = goalZ;
        child.turn = 0;
      }
      const dx = goalX - child.x;
      const dz = goalZ - child.z;
      const distance = Math.hypot(dx, dz);
      const running = distance > 0.03;
      const stride = Math.min(distance, seconds * RUN_SPEED);
      if (running) {
        child.x += (dx / distance) * stride;
        child.z += (dz / distance) * stride;
      }
      let facing = member - 1;
      let hop = 0;
      let pose;
      if (running) {
        facing = Math.atan2(dx, dz);
        pose = walkPose(time * 15 + number, 1);
      } else if (coming) {
        facing = facingBarge(child.x, child.z);
        const near = stillToCome(barge, child.x) < WAVE_FROM;
        hop = near ? Math.max(0, Math.sin(time * 9 + number * 2)) * 0.09 : 0;
        pose = jobPose(near ? (member === 1 ? "waveBoth" : "wave") : "watch", time * 3 + number);
      } else {
        pose = jobPose("sit", time + number);
      }
      child.turn = turnBetween(child.turn, facing, 1 - Math.exp(-seconds * 12));
      stamp.position.set(child.x, 0.07 + hop, child.z);
      stamp.rotation.set(0, child.turn, 0);
      stamp.scale.setScalar(CHILD_SIZE * (0.92 + 0.1 * ((number * 0.37) % 1)));
      stamp.updateMatrix();
      drawPerson(stamp.matrix, pose, "sidelock", CHILD_HEAD);
    }
  });
}
