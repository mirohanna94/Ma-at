// Models of what the player builds, at every stage of the work.
import { Group } from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { RED } from "./palette.js";
import { goldLook, goldTip, smoothPyramid } from "./pyramids.js";
import { addMesh, box, cylinder, builtMaterial, placeShape } from "./shapes.js";
import { world } from "./stage.js";
import { columnHall, obelisk, obeliskFoot, obeliskShaft, pylon } from "./temple-parts.js";
import { clamp } from "../lib/maths.js";

export const monumentGroup = new Group();
export let monumentsShown = "";

export function setMonumentsShown(value) {
  monumentsShown = value;
  return value;
}

// Steps of mud brick, each as high as the back of the leaning stones is there.
const RAMP_STEP = 0.2;
const RAMP_HIGHEST = 1.1;
function obeliskRamp(lean) {
  const steps = [];
  for (let back = 0.3; back < 1.6 * Math.sin(lean); back += RAMP_STEP) {
    const high = 0.1 + (back - RAMP_STEP / 2) / Math.tan(lean) - 0.15 / Math.sin(lean);
    if (high > 0.05) {
      const colour = steps.length % 2 ? "#b98a55" : "#ad7f4d";
      steps.push(box(1.5, Math.min(high, RAMP_HIGHEST), RAMP_STEP, colour, 0, 0, -back));
    }
  }
  return steps;
}

export function monumentModel(type, progress, site) {
  const group = new Group();
  if (type === "pyramid") {
    const rowsDone = Math.max(progress > 0 ? 1 : 0, Math.round(11 * progress));
    const parts = [];
    for (let i = 0; i < rowsDone; i++) {
      const rowWidth = 1 - i / 11;
      parts.push(
        box(
          2.3 * rowWidth,
          (1.75 / 11) * 1.02,
          2.3 * rowWidth,
          i % 2 ? "#f2dcb0" : "#e8cc97",
          0,
          (1.75 / 11) * i,
          0,
        ),
      );
    }
    if (progress >= 1) {
      parts.length = 0;
      parts.push(smoothPyramid(1.78, 2.35));
      addMesh(goldTip(1.78, 2.35), goldLook, 0, 0.05, 0, 0, group);
    }
    if (progress < 1) {
      parts.push(box(0.5, 0.1, 2.6, "#b98a4e", 1.5, 0, 0.2, 0, -0.18));
    }
    if (parts.length) {
      addMesh(mergeGeometries(parts), builtMaterial, 0, 0.05, 0, 0, group);
    }
  }
  if (type === "temple") {
    const tower = pylon(0.8);
    const mesh = addMesh(tower, builtMaterial, 0, 0.05, 0.5, 0, group);
    const mesh2 = addMesh(columnHall(4, 1.4), builtMaterial, 0, 0.05, -0.6, 0, group);
    if (progress < 1) {
      mesh.scale.y = Math.max(0.05, progress);
      mesh2.visible = progress > 0.35;
      mesh2.scale.y = clamp((progress - 0.3) * 1.4, 0.05, 1);
    }
  }
  if (type === "obelisks") {
    // They are pulled up side by side, from lying on their backs, and the ramp behind them grows as they rise.
    const lean = (1 - progress) * 1.35;
    for (const side of [-1, 1]) {
      if (progress >= 1) {
        addMesh(obelisk(2), builtMaterial, side * 0.5, 0.05, 0, 0, group);
        continue;
      }
      addMesh(obeliskFoot(2), builtMaterial, side * 0.5, 0.05, 0, 0, group);
      addMesh(obeliskShaft(2), builtMaterial, side * 0.5, 0.15, 0, 0, group).rotation.x = -lean;
    }
    const ramp = progress < 1 ? obeliskRamp(lean) : [];
    if (ramp.length) {
      addMesh(mergeGeometries(ramp), builtMaterial, 0, 0.05, 0, 0, group);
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
    parts.push(
      box(0.5, 0.5, 0.24, "#4a2c18", 0, 0, 0.76),
      box(0.8, 0.4, 0.6, "#c98f55", 0, 0, -0.1),
      cylinder(0.03, 0.025, 1.1, "#7a4a26", 0.85, 1, 0.75, 6),
      box(0.4, 0.24, 0.03, RED, 1.07, 1.82, 0.75),
    );
    const mesh = addMesh(mergeGeometries(parts), builtMaterial, 0, 0.04, 0, 0, group);
    mesh.scale.y = Math.max(0.06, progress);
  }
  if (type === "quay") {
    const parts = [
      box(2, 0.16, 0.5, "#cdb084", 0, 0.06, -0.1),
      box(0.9, 0.12, 0.95, "#b98a4e", 0.2, 0.08, 0.5),
    ];
    for (let i = 0; i < 4; i++) {
      parts.push(cylinder(0.05, 0.05, 0.44, "#6b4423", -0.2 + i * 0.27, -0.1, 0.96, 6));
    }
    if (progress >= 1) {
      parts.push(
        box(0.28, 0.24, 0.26, "#ad7460", -0.7, 0.2, -0.1),
        box(0.24, 0.2, 0.24, "#d6a066", -0.4, 0.2, -0.18),
        cylinder(0.09, 0.12, 0.26, "#9e6450", -0.05, 0.2, -0.16, 8),
        cylinder(0.09, 0.12, 0.26, "#c9795a", 0.18, 0.2, -0.1, 8),
        cylinder(0.03, 0.03, 0.95, "#7a4a26", 0.75, 0.2, 0.1, 6),
        placeShape(box(0.05, 0.05, 0.8, "#7a4a26"), 0.75, 1.1, 0.35, 0.25),
      );
    }
    const mesh = addMesh(mergeGeometries(parts), builtMaterial, 0, 0.02, 0, 0, group);
    mesh.scale.x = Math.max(0.15, progress);
  }
  return group;
}

export function makeRoomForMonuments() {
  world.add(monumentGroup);
}
