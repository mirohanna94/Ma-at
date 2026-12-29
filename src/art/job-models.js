// What the pharaoh's own workplaces are made of, piece by piece, so that each month's work can be seen.
// src/art/river-life-models.js draws these together with everything else that changes from frame to frame.
import { IcosahedronGeometry } from "three";
import { BLUE, LIMESTONE, RED, SANDSTONE } from "./palette.js";
import { cone, dome } from "./round-shapes.js";
import { box, cylinder, paint, placeShape } from "./shapes.js";

const WOOD = "#6b4423";
const PALE_WOOD = "#a98050";
const MUD = "#7a5a38";
const DRY_MUD = "#b08a58";
const SAND = "#d9b67c";
const GRANITE = "#b0705a";
const CLAY = "#9e6450";
const ROPE = "#cdb380";
const COPPER = "#c9743f";
const DARK_COPPER = "#8f4a28";
const BRIGHT_COPPER = "#e08e55";
const CHARCOAL = "#2c241f";

const lump = (size, colour, x, y, z, turn = 0) =>
  placeShape(paint(new IcosahedronGeometry(size, 0), colour), x, y, z, turn, turn * 1.7, 0);

// A vine's leaves lie over the beam and hang down both sides of it.
const leaves = (...colours) =>
  Array.from({ length: 26 }, (nothing, i) => {
    const side = i % 3 === 0 ? 0 : i % 2 ? 1 : -1;
    const along = Math.sin(i * 7.3) * 0.33;
    const hang = side ? ((i * 0.37) % 1) * 0.26 : 0;
    return placeShape(
      box(0.17, 0.02, 0.15, colours[i % colours.length]),
      along,
      0.09 - hang + Math.cos(i * 3.1) * 0.025,
      side * (0.12 + hang * 0.22) + Math.sin(i * 5.1) * 0.03,
      side * (0.5 + hang * 2.4) + Math.sin(i * 2.7) * 0.3,
      i * 1.3,
      Math.cos(i * 4.1) * 0.3,
    );
  });

const bunch = (light, dark) => [
  placeShape(paint(new IcosahedronGeometry(0.052, 0), light), -0.02, 0, 0),
  placeShape(paint(new IcosahedronGeometry(0.05, 0), dark), 0.035, 0.005, 0.02),
  placeShape(paint(new IcosahedronGeometry(0.044, 0), light), 0.005, -0.055, 0.01),
  placeShape(paint(new IcosahedronGeometry(0.026, 0), dark), 0.008, -0.1, 0.01),
];

const blades = (light, dark) =>
  [0, 1, 2, 3, 4, 5, 6].map((i) =>
    placeShape(
      box(0.022, 0.34 + (i % 3) * 0.09, 0.022, i % 2 ? light : dark),
      Math.sin(i * 2.4) * 0.09,
      0.18,
      Math.cos(i * 2.4) * 0.08,
      Math.cos(i * 2.4) * 0.2,
      0,
      -Math.sin(i * 2.4) * 0.2,
    ),
  );

// Every entry: the parts of the model, and `flat` if it throws no shadow.
export const BUNS_ON_BOARD = 6;
export const bunOnBoard = (bun) => [-0.2 + (bun % 3) * 0.2, bun % 6 > 2 ? 0.08 : -0.08];

export const JOB_MODELS = {
  // Vineyard. One post, with the trunk that climbs it and the beam to the next.
  vinePost: {
    parts: () => [
      cylinder(0.03, 0.022, 0.56, WOOD, 0, -0.03, 0, 5),
      placeShape(box(0.03, 0.36, 0.03, "#54371f"), 0.05, 0.17, 0.02, 0.1, 0, 0.22),
      placeShape(box(0.03, 0.26, 0.03, "#54371f"), 0.04, 0.42, 0.02, 0, 0, -0.35),
      box(0.72, 0.03, 0.03, PALE_WOOD, 0.33, 0.52, 0),
      placeShape(box(0.42, 0.018, 0.018, "#54371f"), 0.2, 0.56, 0.02, 0, 0.08, 0.05),
    ],
  },
  vineLeaves: { parts: () => leaves("#6d8441", "#566d35", "#7d934c", "#4c6231") },
  vineLeavesTired: { parts: () => leaves("#a39345", "#867a3a", "#b08d43") },
  vineLeavesDead: { parts: () => leaves("#94683a", "#76512e", "#a57d4a") },
  grapesGreen: { parts: () => bunch("#93a552", "#7f9446"), flat: true },
  grapes: { parts: () => bunch("#57305f", "#3f2149"), flat: true },
  fallenLeaves: {
    parts: () =>
      [0, 1, 2, 3, 4, 5].map((i) =>
        box(
          0.06,
          0.012,
          0.045,
          i % 2 ? "#a07a3c" : "#8a5f34",
          Math.sin(i * 2) * 0.2,
          0,
          Math.cos(i * 3) * 0.13,
          i,
        ),
      ),
    flat: true,
  },
  wineVat: {
    parts: () => [
      box(1.1, 0.24, 0.08, "#e6dac0", 0, 0, 0.32),
      box(1.1, 0.24, 0.08, "#e6dac0", 0, 0, -0.32),
      box(0.08, 0.24, 0.72, "#d8caac", 0.55),
      box(0.08, 0.24, 0.72, "#d8caac", -0.55),
      box(1.04, 0.05, 0.6, "#cbbb98"),
      cylinder(0.045, 0.04, 1.05, WOOD, -0.6, 0, 0, 6),
      cylinder(0.045, 0.04, 1.05, WOOD, 0.6, 0, 0, 6),
      box(1.36, 0.05, 0.05, PALE_WOOD, 0, 1.03, 0),
      box(0.12, 0.05, 0.16, "#cbbb98", 0.64, 0.05, 0.1),
    ],
  },
  juice: { parts: () => [box(1.02, 0.03, 0.56, "#6b2a4e")], flat: true },
  // Canals. One length of the ditch: its bed and the wall of earth on each side.
  canalBed: { parts: () => [box(0.44, 0.03, 0.74, "#5f4529")], flat: true },
  canalBank: {
    parts: () => [
      box(0.44, 0.1, 0.17, DRY_MUD),
      box(0.44, 0.06, 0.08, "#c09a66", 0, 0.1, 0),
      box(0.44, 0.045, 0.08, "#8f6d43", 0, 0, 0.12),
    ],
  },
  canalSilt: {
    parts: () => [
      box(0.44, 0.1, 0.7, "#c7a26a"),
      lump(0.12, SAND, 0.05, 0.08, 0.12),
      lump(0.1, "#b8925c", -0.1, 0.08, -0.13),
    ],
    flat: true,
  },
  canalWater: {
    parts: () => [box(0.45, 0.03, 0.68, "#3d8290")],
    flat: true,
  },
  reeds: { parts: () => blades("#7f8a45", "#66713a") },
  deadReeds: { parts: () => blades("#a98f58", "#8f7443") },
  mudHeap: {
    parts: () => [cone(0.24, 0.2, MUD, 0, 0, 0, 8), cone(0.13, 0.12, "#624629", 0.17, 0, 0.09, 7)],
  },
  sluice: {
    parts: () => [
      box(0.08, 0.5, 0.08, WOOD, 0, 0, 0.42),
      box(0.08, 0.5, 0.08, WOOD, 0, 0, -0.42),
      box(0.07, 0.06, 1, PALE_WOOD, 0, 0.48, 0),
      box(0.04, 0.24, 0.74, PALE_WOOD, 0, 0.22, 0),
    ],
  },
  tilledPatch: { parts: () => [box(0.44, 0.03, 0.95, "#6b4d2d")], flat: true },
  greenPatch: { parts: () => [box(0.44, 0.035, 0.95, "#7d9150")], flat: true },
  dryPatch: { parts: () => [box(0.44, 0.03, 0.95, "#c9a870")], flat: true },
  // The old temple.
  oldColumn: {
    parts: () => [
      cylinder(0.18, 0.17, 0.08, SANDSTONE, 0, 0, 0, 10),
      cylinder(0.145, 0.12, 0.92, LIMESTONE, 0, 0.06, 0, 10),
      cylinder(0.136, 0.136, 0.05, "#a4593f", 0, 0.78, 0, 10),
      cylinder(0.133, 0.133, 0.04, "#4d7481", 0, 0.85, 0, 10),
      cylinder(0.12, 0.2, 0.2, "#d6c092", 0, 0.96, 0, 10),
      box(0.25, 0.08, 0.25, SANDSTONE, 0, 1.15, 0),
      box(0.47, 0.13, 0.27, LIMESTONE, 0, 1.23, 0),
    ],
  },
  columnStump: {
    parts: () => [
      cylinder(0.18, 0.17, 0.08, SANDSTONE, 0, 0, 0, 10),
      cylinder(0.14, 0.12, 0.15, "#cdb98d", 0, 0.06, 0, 8),
      lump(0.08, "#d9c79d", 0.03, 0.2, -0.03, 1),
    ],
  },
  columnDrum: {
    parts: () => [
      placeShape(cylinder(0.125, 0.125, 0.3, LIMESTONE, 0, -0.15, 0, 10), 0, 0.125, 0, Math.PI / 2),
      placeShape(cylinder(0.129, 0.129, 0.05, "#a4593f", 0, 0, 0, 10), 0, 0.125, 0.06, Math.PI / 2),
    ],
  },
  rubble: {
    parts: () => [
      lump(0.1, LIMESTONE, 0, 0.05, 0, 1),
      lump(0.07, SANDSTONE, 0.16, 0.03, 0.08, 2),
      lump(0.06, "#bda877", -0.14, 0.03, 0.06, 3),
      box(0.13, 0.06, 0.09, "#d9c79d", 0.03, 0, -0.14, 0.6),
    ],
  },
  // A length of the temple's back wall: the pharaoh who built it, before a god, in what is left of the paint.
  oldWall: {
    parts: () => [
      box(0.48, 0.98, 0.16, LIMESTONE),
      box(0.5, 0.08, 0.2, SANDSTONE, 0, 0.98, 0),
      box(0.48, 0.05, 0.17, "#a4593f", 0, 0.12, 0),
      box(0.48, 0.04, 0.17, "#4d7481", 0, 0.86, 0),
      box(0.09, 0.24, 0.02, "#8f4a35", -0.08, 0.42, 0.085),
      box(0.15, 0.13, 0.02, "#e8dfc6", -0.08, 0.32, 0.086),
      box(0.04, 0.17, 0.02, "#8f4a35", -0.11, 0.17, 0.085),
      box(0.04, 0.17, 0.02, "#8f4a35", -0.03, 0.17, 0.085),
      box(0.07, 0.08, 0.02, "#8f4a35", -0.08, 0.67, 0.085),
      box(0.08, 0.05, 0.02, "#4d7481", -0.08, 0.75, 0.086),
      placeShape(box(0.17, 0.03, 0.02, "#8f4a35"), 0.05, 0.6, 0.085, 0, 0, 0.3),
      box(0.06, 0.1, 0.02, "#c08f3c", 0.16, 0.6, 0.085),
    ],
  },
  brokenWall: {
    parts: () => [
      box(0.48, 0.2, 0.16, LIMESTONE),
      box(0.2, 0.12, 0.15, "#d9c79d", -0.12, 0.2, 0),
      lump(0.09, SANDSTONE, 0.12, 0.05, 0.16, 1),
    ],
  },
  // Lies on its back with the figure cut through at the waist.
  cutCarving: {
    parts: () => [
      box(0.4, 0.1, 0.3, LIMESTONE),
      box(0.18, 0.012, 0.09, "#8f4a35", 0.02, 0.1, -0.02),
      box(0.07, 0.012, 0.08, "#8f4a35", -0.11, 0.1, -0.02),
      box(0.05, 0.014, 0.09, "#4d7481", -0.16, 0.1, -0.02),
      box(0.16, 0.012, 0.03, "#8f4a35", 0, 0.1, 0.09),
    ],
  },
  offerings: {
    parts: () => [
      cylinder(0.07, 0.05, 0.26, "#d9c79d", 0, 0, 0, 7),
      cylinder(0.13, 0.15, 0.03, "#e6dac0", 0, 0.26, 0, 9),
      dome(0.045, 0.05, "#c08f4c", -0.06, 0.29, 0, 6),
      dome(0.045, 0.05, "#b5803e", 0.05, 0.29, 0.03, 6),
      box(0.13, 0.03, 0.03, "#6d8441", 0, 0.29, -0.06),
    ],
  },
  ladder: {
    parts: () => [
      box(0.025, 1.05, 0.025, PALE_WOOD, -0.09),
      box(0.025, 1.05, 0.025, PALE_WOOD, 0.09),
      ...[0, 1, 2, 3, 4, 5].map((i) => box(0.18, 0.02, 0.02, PALE_WOOD, 0, 0.12 + i * 0.16, 0)),
    ],
  },
  cord: { parts: () => [box(0.022, 0.022, 1, ROPE)], flat: true },
  // The long linen robe that a priest wears, drawn over the person inside it.
  priestRobe: {
    parts: () => [
      cylinder(0.15, 0.1, 0.33, "#f3ead6", 0, 0.04, 0, 10),
      placeShape(box(0.05, 0.32, 0.012, "#c9a24a"), 0.01, 0.42, 0.075, 0, 0, 0.6),
    ],
  },
  // Quarry.
  bigStone: {
    parts: () => [
      box(1.25, 0.46, 0.58, GRANITE),
      box(1.15, 0.02, 0.5, "#c98a72", 0, 0.46, 0),
      ...[-0.4, -0.15, 0.1, 0.35].map((x) => box(0.03, 0.34, 0.02, "#7f4636", x, 0.05, 0.29)),
    ],
  },
  redLines: {
    parts: () => [
      box(1.3, 0.01, 0.025, "#8c2f1e", 0, 0, 0.3),
      box(1.3, 0.01, 0.025, "#8c2f1e", 0, 0, -0.3),
      box(0.025, 0.01, 0.62, "#8c2f1e", 0.64),
      box(0.025, 0.01, 0.62, "#8c2f1e", -0.64),
    ],
    flat: true,
  },
  // A unit big, for a piece of any size that is split off.
  roughGranite: {
    parts: () => [box(1, 0.96, 1, GRANITE), box(0.92, 0.04, 0.9, "#c98a72", 0, 0.96, 0)],
  },
  groove: { parts: () => [box(1, 1, 1, "#5b3527")], flat: true },
  trench: { parts: () => [box(1.65, 0.02, 0.95, "#5b3527")], flat: true },
  graniteFloor: { parts: () => [box(2.1, 0.06, 1.4, "#a86d58")], flat: true },
  chips: {
    parts: () =>
      [0, 1, 2, 3, 4].map((i) =>
        lump(0.05, i % 2 ? "#b87a64" : "#8f5745", Math.sin(i * 2) * 0.15, 0.02, Math.cos(i * 2.6) * 0.12, i),
      ),
    flat: true,
  },
  runners: {
    parts: () => [
      box(1.5, 0.09, 0.08, WOOD, 0, 0, 0.2),
      box(1.5, 0.09, 0.08, WOOD, 0, 0, -0.2),
      ...[-0.5, 0, 0.5].map((x) => box(0.08, 0.05, 0.56, PALE_WOOD, x, 0.08, 0)),
    ],
  },
  // Mines.
  oreHeap: {
    parts: () => [
      cone(0.4, 0.3, "#96643c", 0, 0, 0, 9),
      lump(0.08, "#d8b04c", 0.1, 0.16, 0.16, 1),
      lump(0.06, "#d8b04c", -0.15, 0.1, 0.18, 2),
    ],
  },
  copperHeap: {
    parts: () => [
      cone(0.4, 0.3, "#8a5f45", 0, 0, 0, 9),
      lump(0.09, "#5f8a72", 0.1, 0.16, 0.16, 1),
      lump(0.08, "#6c9a7d", -0.15, 0.1, 0.18, 2),
    ],
  },
  // A sloping table where the crushed ore is washed and the gold stays behind.
  washingTable: {
    parts: () => [
      placeShape(box(0.85, 0.05, 0.4, "#b99a68"), 0, 0.27, 0, 0, 0, -0.2),
      placeShape(box(0.8, 0.012, 0.3, "#5a93a0"), 0, 0.326, 0, 0, 0, -0.2),
      box(0.3, 0.24, 0.34, DRY_MUD, -0.25),
      box(0.2, 0.12, 0.34, DRY_MUD, 0.28),
      box(0.18, 0.05, 0.36, "#4d8793", 0.56),
    ],
  },
  goldDust: { parts: () => [box(0.5, 0.012, 0.2, "#e2b544")], flat: true },
  goldJar: {
    parts: () => [
      cylinder(0.075, 0.055, 0.13, CLAY, 0, 0, 0, 8),
      dome(0.055, 0.045, "#e8b53a", 0, 0.125, 0, 7),
    ],
  },
  charcoal: {
    parts: () => [
      cone(0.3, 0.22, CHARCOAL, 0, 0, 0, 8),
      ...[0, 1, 2].map((i) => box(0.18, 0.05, 0.05, "#3d332b", i * 0.13 - 0.1, 0, 0.26, i)),
    ],
  },
  fire: {
    parts: () => [
      ...[0, 1, 2].map((i) => box(0.42, 0.06, 0.06, "#4a3222", 0, i * 0.02, 0, i * 1.05)),
      cone(0.12, 0.34, "#e8772a", 0, 0.04, 0, 5),
      cone(0.07, 0.26, "#ffc04a", 0.03, 0.05, 0.03, 5),
    ],
    flat: true,
  },
  furnace: {
    parts: () => [
      cylinder(0.28, 0.19, 0.44, "#8a5a3c", 0, 0, 0, 9),
      cylinder(0.13, 0.13, 0.03, "#f08a34", 0, 0.43, 0, 9),
      box(0.13, 0.11, 0.05, "#e06a24", 0, 0.02, 0.26),
      dome(0.09, 0.08, "#6b4a30", 0.36, 0, 0.12, 7),
      dome(0.09, 0.08, "#6b4a30", 0.36, 0, -0.1, 7),
    ],
  },
  coldFurnace: {
    parts: () => [
      cylinder(0.28, 0.19, 0.44, "#8a5a3c", 0, 0, 0, 9),
      cylinder(0.13, 0.13, 0.03, "#1f1712", 0, 0.43, 0, 9),
    ],
  },
  // Soldiers.
  strawMan: {
    parts: () => [
      box(0.05, 0.62, 0.05, WOOD),
      box(0.36, 0.05, 0.05, WOOD, 0, 0.4, 0),
      box(0.17, 0.28, 0.12, "#cda95c", 0, 0.22, 0),
      dome(0.08, 0.14, "#d8b76b", 0, 0.54, 0, 7),
    ],
  },
  target: {
    parts: () => [
      box(0.04, 0.72, 0.04, WOOD, -0.2),
      box(0.04, 0.72, 0.04, WOOD, 0.2),
      box(0.44, 0.44, 0.03, "#b08a5c", 0, 0.24, 0),
      box(0.22, 0.22, 0.035, "#e6dac0", 0, 0.35, 0),
      box(0.1, 0.1, 0.04, RED, 0, 0.41, 0),
    ],
  },
  arrow: {
    parts: () => [box(0.012, 0.012, 0.3, PALE_WOOD), box(0.035, 0.012, 0.07, "#efe6d0", 0, 0, 0.13)],
    flat: true,
  },
  standard: {
    parts: () => [
      cylinder(0.022, 0.018, 1.15, WOOD, 0, 0, 0, 6),
      box(0.26, 0.04, 0.04, "#d8a93c", 0, 1.13, 0),
      dome(0.08, 0.1, "#d8a93c", 0, 1.17, 0, 8),
      box(0.05, 0.36, 0.015, RED, -0.08, 0.78, 0),
      box(0.05, 0.3, 0.015, BLUE, 0.08, 0.84, 0),
    ],
  },
  shieldRack: {
    parts: () => [
      box(0.95, 0.03, 0.03, WOOD, 0, 0.32, 0),
      box(0.03, 0.4, 0.03, WOOD, -0.46),
      box(0.03, 0.4, 0.03, WOOD, 0.46),
      ...[-0.32, 0, 0.32].flatMap((x, i) => [
        placeShape(box(0.2, 0.32, 0.03, i % 2 ? "#8c5b3a" : "#d9c79d"), x, 0.17, 0.06, -0.15),
        placeShape(
          cylinder(0.1, 0.1, 0.03, i % 2 ? "#8c5b3a" : "#d9c79d", 0, 0, 0, 8),
          x,
          0.33,
          0.02,
          Math.PI / 2 - 0.15,
        ),
      ]),
    ],
  },
  sandDrift: {
    parts: () => [dome(0.42, 0.16, SAND, 0, -0.02, 0, 9), dome(0.26, 0.12, "#cfa970", 0.36, -0.02, 0.1, 8)],
    flat: true,
  },
  // Bakers.
  flourHeap: { parts: () => [box(0.6, 0.02, 0.42, "#b98a4e"), cone(0.2, 0.17, "#f0e6cf", 0, 0.02, 0, 9)] },
  loaves: {
    parts: () => [
      box(0.6, 0.12, 0.3, PALE_WOOD),
      ...[0, 1, 2, 3, 4, 5].map((i) =>
        dome(0.075, 0.09, i % 2 ? "#c98f4b" : "#b67a3a", -0.2 + (i % 3) * 0.2, 0.12, i > 2 ? 0.08 : -0.08, 7),
      ),
    ],
  },
  // The same again in pieces: an empty board, and one bun as dough and baked. bunOnBoard says where each of the six lies.
  bunBoard: { parts: () => [box(0.6, 0.12, 0.3, PALE_WOOD)] },
  dough: { parts: () => [dome(0.075, 0.075, "#efe0c0", 0, 0, 0, 7)] },
  bun: { parts: () => [dome(0.075, 0.09, "#c08341", 0, 0, 0, 7)] },
  // A flat wooden shovel on a long handle, with the bread on the end that is at the middle.
  bakersShovel: { parts: () => [box(0.17, 0.012, 0.17, PALE_WOOD), box(0.03, 0.02, 0.62, WOOD, 0, 0, 0.38)] },
  // Building.
  stakes: {
    parts: () => [
      ...[
        [-0.5, -0.5],
        [0.5, -0.5],
        [0.5, 0.5],
        [-0.5, 0.5],
      ].map(([x, z]) => box(0.02, 0.2, 0.02, WOOD, x, 0, z)),
      box(1, 0.008, 0.008, "#efe6d0", 0, 0.16, 0.5),
      box(1, 0.008, 0.008, "#efe6d0", 0, 0.16, -0.5),
      box(0.008, 0.008, 1, "#efe6d0", 0.5, 0.16, 0),
      box(0.008, 0.008, 1, "#efe6d0", -0.5, 0.16, 0),
    ],
    flat: true,
  },
  // Slopes up towards the work, a unit long and as high as it is drawn.
  ramp: {
    parts: () => {
      const steps = 7;
      return Array.from({ length: steps }, (nothing, i) =>
        box(
          1 / steps + 0.004,
          (i + 1) / steps,
          0.44,
          i % 2 ? "#a98455" : "#b38e5d",
          -0.5 + (i + 0.5) / steps,
          0,
          0,
        ),
      );
    },
  },
  paintPots: {
    parts: () => [
      box(0.42, 0.03, 0.26, PALE_WOOD, 0, 0.12, 0),
      ...[RED, BLUE, "#d8a93c", "#4f7a4a"].map((colour, i) =>
        cylinder(0.03, 0.035, 0.05, colour, -0.15 + i * 0.1, 0.15, 0, 7),
      ),
      ...[-0.18, 0.18].map((x) => box(0.03, 0.12, 0.2, WOOD, x)),
    ],
  },
  // Metalworkers.
  workbench: {
    parts: () => [
      box(0.7, 0.04, 0.3, PALE_WOOD, 0, 0.2, 0),
      ...[-0.3, 0.3].map((x) => box(0.04, 0.2, 0.26, WOOD, x)),
      ...[-0.75, 0.75].flatMap((x) => [
        box(0.035, 0.8, 0.035, WOOD, x, 0, -0.24),
        box(0.035, 0.8, 0.035, WOOD, x, 0, -0.6),
      ]),
      placeShape(box(1.7, 0.03, 0.42, "#c4a468"), 0, 0.82, -0.42, 0.12),
    ],
  },
  // What copper becomes when it isn't weapons.
  bowlsAndMirrors: {
    parts: () => [
      box(0.72, 0.02, 0.5, "#c9ab6b", 0, 0, 0.05),
      box(0.66, 0.03, 0.03, WOOD, 0, 0.26, -0.16),
      ...[-0.31, 0.31].map((x) => box(0.03, 0.28, 0.03, WOOD, x, 0, -0.16)),
      ...[-0.2, 0, 0.2].flatMap((x) => [
        placeShape(cylinder(0.085, 0.085, 0.014, COPPER, 0, 0, 0, 14), x, 0.27, -0.09, 1.25),
        placeShape(box(0.022, 0.15, 0.022, DARK_COPPER), x, 0.03, -0.02, -0.32),
      ]),
      ...[-0.22, -0.02, 0.19].flatMap((x, i) => [
        cylinder(0.085, 0.045, 0.06, COPPER, x, 0.02, 0.17, 12),
        cylinder(0.07, 0.07, 0.006, DARK_COPPER, x, 0.077, 0.17, 12),
        ...(i === 1 ? [cylinder(0.08, 0.04, 0.05, BRIGHT_COPPER, x, 0.08, 0.17, 12)] : []),
      ]),
    ],
  },
  copperTools: {
    parts: () => [
      box(0.74, 0.03, 0.03, WOOD, 0, 0.3, 0),
      ...[-0.35, 0.35].map((x) => box(0.03, 0.32, 0.03, WOOD, x)),
      ...[-0.26, -0.17, -0.08].flatMap((x) => [
        placeShape(box(0.035, 0.22, 0.02, COPPER), x, 0.02, 0.12, -0.35),
        placeShape(box(0.045, 0.13, 0.045, PALE_WOOD), x, 0.22, 0.045, -0.35),
      ]),
      // An adze, and a saw with its handle.
      placeShape(box(0.025, 0.46, 0.025, PALE_WOOD), 0.06, 0, 0.15, -0.35),
      placeShape(box(0.07, 0.03, 0.16, COPPER), 0.06, 0.4, 0.06, 0.35),
      placeShape(box(0.075, 0.36, 0.012, BRIGHT_COPPER), 0.22, 0.02, 0.14, -0.35),
      placeShape(box(0.05, 0.13, 0.04, PALE_WOOD), 0.22, 0.35, 0.02, -0.35),
    ],
  },
  templeDoor: {
    parts: () => [
      placeShape(box(0.44, 0.92, 0.045, DARK_COPPER), 0, 0, 0.1, -0.14),
      ...[0.06, 0.34, 0.62].map((y) =>
        placeShape(box(0.36, 0.22, 0.03, COPPER), 0, y, 0.125 - y * 0.14, -0.14),
      ),
      placeShape(cylinder(0.075, 0.075, 0.02, "#e8b04a", 0, 0, 0, 14), 0, 0.73, 0.045, 1.43),
      box(0.05, 0.8, 0.05, WOOD, 0, 0, -0.14),
    ],
  },
  spearHeads: {
    parts: () => [
      box(0.03, 0.34, 0.03, WOOD, -0.24),
      box(0.03, 0.34, 0.03, WOOD, 0.24),
      box(0.52, 0.03, 0.03, WOOD, 0, 0.32, 0),
      ...[-0.17, -0.06, 0.05, 0.16].flatMap((x) => [
        placeShape(box(0.016, 0.62, 0.016, PALE_WOOD), x, 0.3, 0.06, -0.18),
        placeShape(cone(0.03, 0.13, "#c9743f", 0, 0, 0, 4), x, 0.6, 0.0, -0.18),
      ]),
    ],
  },
};
