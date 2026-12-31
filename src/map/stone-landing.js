// Where stone from the quarry at Aswan is laid along the bank before the flood: one row, just above where
// the water will come up to. The second eight stacks go on top of the first eight, so that the way behind them stays free.
import { riverZ, workSpot } from "./geography.js";
import { fieldEdge } from "./river-shape.js";

export const IN_A_ROW = 8;
const APART = 0.66;
const ABOVE_THE_FLOOD = 0.6;
const FROM = -0.6; // along the river from the quarry, clear of the raft

export const placeInRow = (index) => index % IN_A_ROW;
export const levelOf = (index) => Math.floor(index / IN_A_ROW);

export function landingSpot(index) {
  const x = workSpot("quarry").x + FROM + placeInRow(index) * APART;
  return { x, z: riverZ(x) + fieldEdge(x) + ABOVE_THE_FLOOD, level: levelOf(index) };
}

// No palms grow there.
export function onTheLanding(x, z) {
  const along = x - workSpot("quarry").x - FROM;
  return along > -0.6 && along < IN_A_ROW * APART && z > riverZ(x) && z - riverZ(x) < fieldEdge(x) + 1.7;
}

// Daily life on the bank keeps clear of it, and so does other work.
export function landingLiesAt(x, side) {
  const along = x - workSpot("quarry").x - FROM;
  return side > 0 && along > -1.2 && along < IN_A_ROW * APART + 0.6;
}

// Beside the rock, where it waits until somebody drags it to the bank.
export function besideTheRock(index) {
  const { x, z } = workSpot("quarry");
  return { x: x - 4, z: z - 1.2 + placeInRow(index) * 0.55, level: levelOf(index) };
}
