// Reed boats that carry a group of three people across the river when they are sent to work on the other bank.
import { addCopies, models, paintedMaterial, stamp } from "../art/shapes.js";
import { clamp, lerp } from "../lib/maths.js";
import { barge } from "./boats.js";
import { bargeZ } from "./noticing.js";

const MOST_FERRIES = 40;
const SEAT_LENGTH = 0.36;
// The first of the group sits in the middle.
const SEATS = [0, 1, -1];

let ferries;
let count = 0;

export function buildFerries() {
  ferries = addCopies(
    models.canoe,
    paintedMaterial,
    [...Array(MOST_FERRIES)].map(() => [0, -9, 0, 1, 0]),
  );
  ferries.count = 0;
}

export function startFerries() {
  count = 0;
}

export function finishFerries() {
  ferries.count = count;
  ferries.instanceMatrix.needsUpdate = true;
}

// The way around the royal barge: how far to one side a boat at this place has to keep.
export function besideBarge(x, z) {
  const near = clamp((3.4 - Math.abs(x - barge.st.x)) / 1.6, 0, 1);
  const gap = z - bargeZ(barge);
  const clear = gap < 0 ? Math.min(gap, -0.95) : Math.max(gap, 0.95);
  return z + (clear - gap) * near;
}

export function drawFerry({ x, z, heading }) {
  if (count >= MOST_FERRIES) {
    return;
  }
  stamp.position.set(x, 0, z);
  stamp.rotation.set(0, heading, 0);
  stamp.scale.set(1.7, 1.2, 1.2);
  stamp.updateMatrix();
  ferries.setMatrixAt(count++, stamp.matrix);
}

// Where a member of the group is while they climb in, sit, and climb out again.
export function placeOnFerry(walker, ferry, member, seconds) {
  walker.aboard = clamp((walker.aboard || 0) + (ferry ? 1 : -1) * seconds * 5, 0, 1);
  if (ferry) {
    walker.seat = ferry;
  }
  if (!walker.aboard) {
    return [walker.x, walker.z];
  }
  const along = SEATS[member] * SEAT_LENGTH;
  return [
    lerp(walker.x, walker.seat.x + Math.sin(walker.seat.heading) * along, walker.aboard),
    lerp(walker.z, walker.seat.z + Math.cos(walker.seat.heading) * along, walker.aboard),
  ];
}
