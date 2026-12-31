// Where stone from the quarry at Aswan is laid along the bank before the flood: two rows, just above where the water will come up to.
import { riverZ, workSpot } from "./geography.js";
import { fieldEdge } from "./river-shape.js";

const IN_A_ROW = 8;
const [APART, ROWS_APART] = [0.66, 0.55];
const ABOVE_THE_FLOOD = 0.6;
const FROM = -0.6; // along the river from the quarry, clear of the raft

export function landingSpot(index) {
  const x = workSpot("quarry").x + FROM + (index % IN_A_ROW) * APART;
  const row = Math.floor(index / IN_A_ROW);
  return { x, z: riverZ(x) + fieldEdge(x) + ABOVE_THE_FLOOD + row * ROWS_APART };
}

// No palms grow there.
export function onTheLanding(x, z) {
  const along = x - workSpot("quarry").x - FROM;
  return along > -0.6 && along < IN_A_ROW * APART && z > riverZ(x) && z - riverZ(x) < fieldEdge(x) + 1.7;
}

// Beside the rock, where it waits until somebody drags it to the bank.
export function besideTheRock(index) {
  const { x, z } = workSpot("quarry");
  return { x: x - 4 - Math.floor(index / IN_A_ROW) * 0.6, z: z - 1.2 + (index % IN_A_ROW) * 0.55 };
}
