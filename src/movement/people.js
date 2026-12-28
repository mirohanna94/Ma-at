// Where the people stand and how they walk to work.
import { Matrix4 } from "three";
import { channels } from "../art/channels.js";
import { bodies, loads, MOST_PEOPLE, TOOL_FOR_PLACE, tools } from "../art/people-models.js";
import { stamp } from "../art/shapes.js";
import { buildingSpot, diggingCity } from "../art/show-state.js";
import { lerp } from "../lib/maths.js";
import { riverZ, workSpot } from "../map/geography.js";
import { channelOffset, fieldEdge, riverHalfWidth } from "../map/river-shape.js";
import { state } from "../rules/state.js";

export const PERSON_SIZE = 1.18;
const toolMatrix = new Matrix4();
const toolWorldMatrix = new Matrix4();
const walkers = [];

export const heldPeople = {
  on: false,
  x: 0,
  z: 0,
  n: 0,
};

export const crowd = {
  bodies: 0,
  loads: 0,
  tools: {},
};

function standingSpot(place, group, member) {
  const spot = workSpot(place);
  const nudgeX = [-0.24, 0.24, 0.02][member] + Math.sin(group * 5 + member) * 0.05;
  const nudgeZ = [0, 0.05, 0.32][member] + Math.cos(group * 3 + member) * 0.05;
  if (place === "delta" || place === "middle" || place === "thebes") {
    const flooding = state.season === 0;
    const x =
      spot.x + ((group * 1.9 + 0.4) % (place === "delta" ? 7.4 : 6)) - (place === "delta" ? 3.2 : 2.8);
    const side = flooding || group % 2 ? 1 : -1;
    const offset = flooding
      ? fieldEdge(x) + 0.35 + (group % 2) * 0.55
      : lerp(riverHalfWidth(x) + 0.85, fieldEdge(x) - 0.55, (group * 0.37) % 1);
    return [
      x + nudgeX,
      riverZ(x + nudgeX) + side * offset + nudgeZ,
      (member - 1) * 0.55 + (group % 2 ? 0.35 : -0.35),
      flooding,
    ];
  }
  if (place === "site") {
    const [siteX, siteZ] = buildingSpot;
    return [
      siteX + 1.75 + Math.floor(group / 3) * 0.85 + nudgeX,
      siteZ - 0.2 + (group % 3) * 0.85 + nudgeZ,
      -1.6,
    ];
  }
  if (place === "barracks") {
    return [
      spot.x - 1.9 + (group % 4) * 0.95 + (member - 1) * 0.29,
      spot.z - 0.55 + Math.floor(group / 4) * 0.8,
      0,
    ];
  }
  if (place === "old") {
    return [spot.x - 1.2 + group * 0.9 + nudgeX, spot.z + 0.95 + nudgeZ, 0.5 * (member - 1)];
  }
  if (place === "ovens") {
    return [spot.x - 1 + group * 0.85 + nudgeX, spot.z + 1.45 + nudgeZ, Math.PI + (member - 1) * 0.4];
  }
  if (place === "vines") {
    return [spot.x - 0.8 + group * 0.8 + nudgeX, spot.z + 1.75 + nudgeZ * 0.6, Math.PI + (member - 1) * 0.5];
  }
  if (place === "mine") {
    return [
      spot.x - 0.6 + (group % 4) * 1.1 + nudgeX,
      spot.z + 0.25 + Math.floor(group / 4) * 0.9 + nudgeZ,
      Math.PI + (member - 1) * 0.4,
    ];
  }
  if (place === "quarry") {
    return [
      spot.x - 1.5 + (group % 5) * 0.95 + nudgeX,
      spot.z - 0.15 + Math.floor(group / 5) * 0.8 + nudgeZ,
      0,
    ];
  }
  if (place === "canals" && diggingCity != null) {
    const x = spot.x - 2.1 + (group % 5) * 1.05 + nudgeX;
    const channel = channels[diggingCity];
    return [
      x,
      riverZ(x) +
        channel.s * channelOffset(diggingCity, x) +
        (member === 2 ? 0.42 : -0.36 + member * 0.1) +
        (group > 4 ? 0.2 : 0),
      member === 2 ? Math.PI : 0,
    ];
  }
  return [
    spot.x - 1.4 + (group % 3) * 1.15 + nudgeX,
    spot.z + 0.1 + Math.floor(group / 3) * 0.8 + nudgeZ,
    (member - 1) * 0.6,
  ];
}

export function startCrowd() {
  crowd.bodies = 0;
  crowd.loads = 0;
  for (const key in tools) {
    crowd.tools[key] = 0;
  }
}

export function animateWalkers(seconds, time) {
  const game = state;
  const season = game.season;
  let walkerCount = 0;
  for (const place in game.at) {
    for (let i = 0; i < game.at[place]; i++) {
      for (let j = 0; j < 3; j++) {
        const walker =
          walkers[walkerCount] ||
          (walkers[walkerCount] = {
            x: null,
          });
        walkerCount++;
        const [goalX, goalZ, goalTurn, sitting] = standingSpot(place, i, j);
        if (walker.x == null) {
          walker.x = goalX;
          walker.z = goalZ;
        }
        if (
          heldPeople.drop &&
          heldPeople.drop.k === place &&
          i >= game.at[place] - heldPeople.drop.n &&
          !walker.d
        ) {
          walker.x = heldPeople.x + (goalX - workSpot(place).x) * 0.2;
          walker.z = heldPeople.z;
          walker.h = 1.1;
        }
        const dx = goalX - walker.x;
        const dz = goalZ - walker.z;
        const distance = Math.hypot(dx, dz);
        const stride = Math.min(distance, seconds * Math.max(3, distance * 2.4));
        if (distance > 0.02) {
          walker.x += (dx / distance) * stride;
          walker.z += (dz / distance) * stride;
        }
        walker.h = Math.max(0, (walker.h || 0) - seconds * 4.5);
        const walking = distance > 0.12;
        const swing = time * (walking ? 13 : 3.4) + walkerCount * 1.7;
        const wading = Math.abs(walker.z - riverZ(walker.x)) < riverHalfWidth(walker.x) + 0.2;
        const facing = walking ? Math.atan2(dx, dz) : goalTurn;
        let height =
          0.07 + walker.h + (walking ? Math.abs(Math.sin(swing)) * 0.09 : 0) - (wading && walking ? 0.14 : 0);
        let lean = walking ? 0.14 : 0;
        let toolSwing = walking ? Math.sin(swing) * 0.6 : 0;
        let squash = 1;
        if (!walking && sitting) {
          height -= 0.13;
          lean = -0.22;
          squash = 0.97 + Math.sin(time * 1.6 + walkerCount) * 0.02;
        } else if (!walking) {
          const beat = Math.max(0, Math.sin(place === "barracks" ? time * 3 : swing));
          toolSwing = place === "barracks" ? -beat * 1.1 : -1.9 + beat * 2.2;
          lean = place === "barracks" ? 0 : 0.08 + beat * 0.2;
          squash = 1 - beat * 0.05;
        }
        stamp.position.set(walker.x, height, walker.z);
        stamp.rotation.set(0, facing, 0);
        stamp.rotateX(lean);
        stamp.scale.set(PERSON_SIZE * (2 - squash), PERSON_SIZE * squash, PERSON_SIZE * (2 - squash));
        stamp.updateMatrix();
        bodies.setMatrixAt(crowd.bodies++, stamp.matrix);
        if (!sitting) {
          const toolChoice = TOOL_FOR_PLACE[place];
          const toolName = Array.isArray(toolChoice) ? toolChoice[season] : toolChoice;
          toolMatrix.makeRotationX(
            place === "barracks" ? toolSwing * 0.35 : place === "canals" ? toolSwing * 0.3 : toolSwing * 0.5,
          );
          toolMatrix.setPosition(0.15, 0.42, 0.02);
          tools[toolName].setMatrixAt(
            crowd.tools[toolName]++,
            toolWorldMatrix.multiplyMatrices(stamp.matrix, toolMatrix),
          );
        }
        if ((place === "site" || place === "old" || place === "quarry") && j === 2) {
          loads.setMatrixAt(crowd.loads++, stamp.matrix);
        }
        if (crowd.bodies >= MOST_PEOPLE) {
          break;
        }
      }
    }
  }
  walkers.length = walkerCount;
  heldPeople.drop = null;
}

export function animateHeldPeople(time) {
  if (heldPeople.on) {
    for (let i = 0; i < heldPeople.n * 3 && crowd.bodies < MOST_PEOPLE; i++) {
      const angle = i * 2.4;
      const radius = 0.19 * Math.sqrt(i);
      stamp.position.set(
        heldPeople.x + Math.cos(angle) * radius,
        0.75 + Math.abs(Math.sin(time * 9 + i)) * 0.08,
        heldPeople.z + Math.sin(angle) * radius,
      );
      stamp.rotation.set(0, Math.sin(time * 3 + i) * 0.6, Math.sin(time * 10 + i) * 0.22);
      stamp.scale.setScalar(PERSON_SIZE);
      stamp.updateMatrix();
      bodies.setMatrixAt(crowd.bodies++, stamp.matrix);
    }
  }
}

export function finishCrowd() {
  bodies.count = crowd.bodies;
  loads.count = crowd.loads;
  for (const key in tools) {
    tools[key].count = crowd.tools[key];
    tools[key].instanceMatrix.needsUpdate = true;
  }
  bodies.instanceMatrix.needsUpdate = loads.instanceMatrix.needsUpdate = true;
}
