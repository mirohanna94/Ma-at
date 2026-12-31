// Models of what the player builds, at every stage of the work.
import { Group } from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { buildInRows } from "./being-built.js";
import { COURSE, cutStone } from "./cut-stone.js";
import { BLUE, RED } from "./palette.js";
import { goldLook, goldTip, smoothPyramid } from "./pyramids.js";
import { addMesh, box, cylinder, builtMaterial, placeShape } from "./shapes.js";
import { world } from "./stage.js";
import {
  columnHall,
  GREATER,
  greaterCourt,
  greaterFront,
  greaterHall,
  greaterInner,
  obelisk,
  oldCarvedBlocks,
  pylon,
} from "./temple-parts.js";
import { brokenMonument, RUINED } from "./broken-monuments.js";
import { ball, GOLD } from "./city-parts.js";
import { clamp } from "../lib/maths.js";

export const monumentGroup = new Group();
export let monumentsShown = "";

export function setMonumentsShown(value) {
  monumentsShown = value;
  return value;
}

// Every building in the pieces that it's built in. `rows` is how many layers of stone, `from` and `to` when in the work it's
// laid, and `wide`, `deep` and `at` where the builders go. What has no rows is raised: it lies on its side first, and then
// it's pulled up on ropes.
const HALL = { from: 0, to: 0.55, rows: 10, wide: 2.3, deep: 1.4, high: 1.27, at: [0, -0.6] };
const PYLON = { from: 0.4, to: 0.93, rows: 14, wide: 3.1, deep: 1, high: 1.65, at: [0, 0.5] };
const PYRAMID = { from: 0, to: 0.85, rows: 17, wide: 2.3, deep: 2.3, high: 17 * COURSE, at: [0, 0] };
const FORT = { from: 0, to: 0.95, rows: 9, wide: 2.1, deep: 1.9, high: 1.1, at: [0, 0] };

// Before a greater temple is begun, what is left of the one that was destroyed is taken down, row by row from the top.
const TAKEN_DOWN = { from: 0.12, to: 0, rows: 9, wide: 2.7, deep: 2.5, high: 0.9, at: [0, -0.1] };
const GREATER_PLAN = {
  hall: { from: 0.12, to: 0.48, rows: 10, wide: 2.8, deep: 1.6, high: 1.27, at: GREATER.hall },
  inner: { from: 0.36, to: 0.66, rows: 13, wide: 2.7, deep: 0.95, high: 1.55, at: GREATER.inner },
  court: { from: 0.5, to: 0.74, rows: 9, wide: 3, deep: 1.04, high: 0.96, at: GREATER.court },
  front: { from: 0.6, to: 0.92, rows: 18, wide: 3.7, deep: 1.35, high: 2.2, at: GREATER.front },
};

/** The name of the drawing of a building: a greater temple has one of its own. */
export const drawingOf = ({ type, great }) => (great ? "greaterTemple" : type);

/** What the builders of a building of this type are laying now, or undefined if they're raising something. */
const PLANS = {
  temple: [HALL, PYLON],
  greaterTemple: [TAKEN_DOWN, ...Object.values(GREATER_PLAN)],
  pyramid: [PYRAMID],
  fort: [FORT],
};
export const layersOf = (type) => PLANS[type] ?? [];
export const shareOfPart = ({ from, to }, share) => clamp((share - from) / (to - from), 0, 1);

// The trimmings of a temple are put up last: painted bands, and poles with their flags.
const POLES = [-1, 1].map((side) => () => [
  cylinder(0.032, 0.024, 2.08, "#7a4a26", 0, 0, 0, 6),
  box(0.4, 0.128, 0.024, side < 0 ? RED : BLUE, 0.2, 1.92, 0),
]);
const BANDS = () =>
  [-0.95, 0.95].flatMap((x) => [
    box(0.072, 1.2, 0.04, RED, (x - 0.25) * 0.8, 0.4, 0.496),
    box(0.072, 1.2, 0.04, BLUE, (x + 0.25) * 0.8, 0.4, 0.496),
  ]);

/**
 * `bare` is for one that nobody has carved or painted yet. `show` sets how far it is, from 0 to 1. For a greater temple,
 * `before` is the one that was destroyed there, and `stones` is "front" if its carved blocks are set into the new front.
 */
export function monumentModel(type, progress, bare, { before, stones } = {}) {
  const group = new Group();
  const steps = []; // what to do for each part when the work has come further
  const laid = (shape, plan, [x, y, z], { look = builtMaterial, ...options } = {}) => {
    const mesh = addMesh(shape, look, x, y, z, 0, group);
    let work;
    steps.push((share) => {
      if (share < 1 || work) {
        work ??= buildInRows(mesh, { rows: plan.rows, oneWay: true, ...options });
        work.set(shareOfPart(plan, share));
      }
    });
    return mesh;
  };
  const raised = (mesh, side, from, to) =>
    steps.push((share) => {
      const up = clamp((share - from) / (to - from), 0, 1);
      mesh.rotation.z = (up * up - 1) * 1.5 * side;
      mesh.visible = share > from;
    });
  if (type === "pyramid") {
    const { rows, wide, high } = PYRAMID;
    if (progress < 1 || bare) {
      const parts = Array.from({ length: rows }, (_, i) => {
        const much = Math.max(0.08, wide * (1 - (i + 1) / rows)); // inside the casing that comes later
        return box(much, (high / rows) * 1.02, much, i % 2 ? "#dcbf8a" : "#d2b17c", 0, (high / rows) * i, 0);
      });
      laid(mergeGeometries(parts), PYRAMID, [0, 0.05, 0], { look: cutStone, colour: "#dcbf8a", brick: 0.2 });
    }
    if (!bare) {
      // The smooth casing goes on from the ground up, and the golden tip last of all.
      laid(smoothPyramid(1.78, 2.35), { from: PYRAMID.to, to: 0.99, rows: 16 }, [0, 0.05, 0], {
        look: cutStone,
        shell: true,
      });
      const tip = addMesh(goldTip(1.78, 2.35), goldLook, 0, 0.05, 0, 0, group);
      steps.push((share) => (tip.visible = share >= 0.99));
    }
  }
  if (type === "temple") {
    laid(pylon(0.8, true), PYLON, [0, 0.05, 0.5], { colour: "#dcc08c" });
    laid(columnHall(4, 1.4), HALL, [0, 0.05, -0.6], { colour: "#dcc08c" });
    if (!bare) {
      laid(mergeGeometries(BANDS()), { from: 0.9, to: 0.97, rows: 40 }, [0, 0.05, 0.5]);
      POLES.forEach((pole, i) => {
        const side = i ? 1 : -1;
        const mesh = addMesh(mergeGeometries(pole()), builtMaterial, side * 1.24, 0.05, 1.1, 0, group);
        raised(mesh, side, 0.95 + i * 0.02, 0.975 + i * 0.02);
      });
    }
  }
  if (type === "greaterTemple") {
    const colour = "#dcc08c";
    if (before && progress < TAKEN_DOWN.from) {
      const ruin = brokenMonument(before.great ? type : "temple", RUINED, before.torn).children[0];
      group.add(ruin);
      const work = buildInRows(ruin, { rows: TAKEN_DOWN.rows, oneWay: true, colour, joints: false });
      steps.push((share) => work.set(shareOfPart(TAKEN_DOWN, share)));
    }
    for (const [part, shape] of [
      ["hall", greaterHall],
      ["inner", greaterInner],
      ["court", greaterCourt],
      ["front", greaterFront],
    ]) {
      const [x, z] = GREATER[part];
      laid(shape(), GREATER_PLAN[part], [x, 0.05, z], { colour });
    }
    const [, frontZ] = GREATER.front;
    if (stones === "front") {
      laid(oldCarvedBlocks(), { from: 0.62, to: 0.74, rows: 6 }, [0, 0.05, frontZ], { colour });
    }
    if (!bare) {
      const paintOn = (size, z, from) => {
        const shape = mergeGeometries(BANDS());
        shape.scale(size, size, size);
        laid(shape, { from, to: from + 0.05, rows: 40 }, [0, 0.05, z]);
      };
      paintOn(0.95, GREATER.inner[1], 0.86);
      paintOn(1.35, frontZ, 0.9);
      // The sun with its wings, over the gate.
      const sun = [
        ball(0.085, GOLD, 0, 1.02, 0.36, 1, 1, 0.4),
        ...[-1, 1].flatMap((side) => [
          box(0.2, 0.05, 0.03, BLUE, side * 0.17, 1.0, 0.33),
          box(0.13, 0.035, 0.03, RED, side * 0.31, 1.0, 0.33),
        ]),
      ];
      laid(mergeGeometries(sun), { from: 0.93, to: 0.95, rows: 4 }, [0, 0.05, frontZ]);
    }
    for (const side of [-1, 1]) {
      const late = side < 0 ? 0 : 0.02;
      const needle = obelisk(1.5, ...(bare ? ["#b08a76", "#b08a76"] : []));
      raised(
        addMesh(needle, builtMaterial, side * 0.82, 0.05, frontZ + 0.95, 0, group),
        side,
        0.92 + late,
        0.965 + late,
      );
      if (!bare) {
        const pole = mergeGeometries(POLES[side < 0 ? 0 : 1]());
        pole.scale(1.35, 1.35, 1.35);
        const mesh = addMesh(pole, builtMaterial, side * 1.66, 0.05, frontZ + 0.8, 0, group);
        raised(mesh, side, 0.95 + late, 0.975 + late);
      }
    }
  }
  if (type === "obelisks") {
    for (const side of [-1, 1]) {
      const shape = obelisk(2, ...(bare ? ["#b08a76", "#b08a76"] : []));
      raised(
        addMesh(shape, builtMaterial, side * 0.5, 0.05, 0, 0, group),
        side,
        side < 0 ? 0 : 0.45,
        side < 0 ? 0.5 : 0.97,
      );
    }
  }
  if (type === "fort") {
    const stoneColour = "#d9b27c";
    const parts = [];
    for (const side of [-1, 1]) {
      parts.push(
        box(1.9, 0.62, 0.2, stoneColour, 0, 0, side * 0.75),
        box(0.2, 0.62, 1.5, stoneColour, side * 0.85, 0, 0),
      );
      for (let i = 0; i < 6; i++) {
        parts.push(box(0.16, 0.14, 0.22, "#e6c592", -0.75 + i * 0.3, 0.62, side * 0.75));
      }
      for (const side2 of [-1, 1]) {
        parts.push(
          box(0.44, 1, 0.44, "#cfa468", side * 0.85, 0, side2 * 0.75),
          box(0.52, 0.1, 0.52, "#e6c592", side * 0.85, 1, side2 * 0.75),
        );
      }
    }
    parts.push(box(0.5, 0.5, 0.24, "#4a2c18", 0, 0, 0.76), box(0.8, 0.4, 0.6, "#c98f55", 0, 0, -0.1));
    laid(mergeGeometries(parts), FORT, [0, 0.04, 0], { colour: "#c79a5e" });
    const flag = [
      cylinder(0.03, 0.025, 1.1, "#7a4a26", 0, 0, 0, 6),
      box(0.4, 0.24, 0.03, RED, 0.22, 0.82, 0),
    ];
    raised(addMesh(mergeGeometries(flag), builtMaterial, 0.85, 1.04, 0.75, 0, group), 1, 0.95, 0.98);
  }
  if (type === "quay") {
    // Posts are driven in, and the stones and boards are laid on them from the land outwards.
    const parts = [
      box(2, 0.16, 0.5, "#cdb084", 0, 0.06, -0.1),
      box(0.9, 0.12, 0.95, "#b98a4e", 0.2, 0.08, 0.5),
    ];
    for (let i = 0; i < 4; i++) {
      parts.push(cylinder(0.05, 0.05, 0.44, "#6b4423", -0.2 + i * 0.27, -0.1, 0.96, 6));
    }
    laid(mergeGeometries(parts), { from: 0, to: 0.95, rows: 5 }, [0, 0.02, 0]);
    const goods = [
      box(0.28, 0.24, 0.26, "#ad7460", -0.7, 0.2, -0.1),
      box(0.24, 0.2, 0.24, "#d6a066", -0.4, 0.2, -0.18),
      cylinder(0.09, 0.12, 0.26, "#9e6450", -0.05, 0.2, -0.16, 8),
      cylinder(0.09, 0.12, 0.26, "#c9795a", 0.18, 0.2, -0.1, 8),
    ];
    const cargo = addMesh(mergeGeometries(goods), builtMaterial, 0, 0.02, 0, 0, group);
    steps.push((share) => (cargo.visible = share >= 1)); // the first boat has been
    const crane = [
      cylinder(0.03, 0.03, 0.95, "#7a4a26", 0, 0, 0, 6),
      placeShape(box(0.05, 0.05, 0.8, "#7a4a26"), 0, 0.9, 0.25, 0.25),
    ];
    raised(addMesh(mergeGeometries(crane), builtMaterial, 0.75, 0.22, 0.1, 0, group), 1, 0.94, 0.98);
  }
  group.userData.show = (share) => steps.forEach((step) => step(share));
  group.userData.show(progress);
  return group;
}

export function makeRoomForMonuments() {
  world.add(monumentGroup);
}
