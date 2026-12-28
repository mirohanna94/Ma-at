// Models for the barracks, quarry, ovens, vineyard, mine and canals.
import { CylinderGeometry, IcosahedronGeometry, PlaneGeometry, SphereGeometry } from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { RED } from "./palette.js";
import { addMesh, box, cylinder, material, models, paint, paintedMaterial, placeShape } from "./shapes.js";
import { rock } from "./rock-model.js";
import { waterMaterial } from "./water.js";
import { TAU } from "../lib/maths.js";
import { unevenness } from "../map/land-spots.js";
import { groundHeight } from "./ground.js";
import { workSpot } from "../map/geography.js";
import { scatter } from "../map/scatter.js";
import { state } from "../rules/state.js";

const ovenSmoke = [];
let canalFrame;
let canalWater;
let copperMine;

// Red cliffs on both sides of the dry valley that the gold road comes down, worn into steps by the wind.
// Each: along, away, how wide and how high.
const GOLD_HILLS = [
  [-7, 0.2, 2, 2.1],
  [-5.6, -2.4, 1.4, 1.4],
  [-6.6, -4.6, 1.5, 1.1],
  [6, -1.6, 1.9, 2.3],
  [7.9, 0.8, 1.7, 1.5],
  [5, -4.2, 1.2, 1.3],
  [6.4, -6.4, 1.3, 0.8],
  [-7.6, 2.8, 1.1, 0.8],
];
const HILL_COLOURS = ["#a8583a", "#bb6d48", "#c98258"];
const GREEN_HILLS = ["#a4694a", "#6f8f6a", "#b98258"]; // streaked with copper
function goldHills(spot, colours = HILL_COLOURS) {
  return GOLD_HILLS.flatMap(([along, away, width, height], i) => {
    const foot = groundHeight(spot.x + along, spot.z + away) - 0.1;
    return [0, 1, 2].map((step) => {
      const across = width * (1 - step * 0.24) * (0.92 + unevenness(i, step) * 0.16);
      const shape = paint(
        new CylinderGeometry(across * 0.78, across, height * 0.36, 7),
        colours[(i + step) % 3],
      );
      return placeShape(
        shape.scale(1.2, 1, 0.85),
        along + (unevenness(step, i) - 0.5) * 0.3 * step,
        foot + height * (0.18 + step * 0.34),
        away - step * 0.12,
        0,
        unevenness(i, step + 5) * 6,
        0,
      );
    });
  });
}

// The hills are always there. The mine is only there once somebody has found the copper.
export const showCopperMine = (found) => {
  copperMine.visible = found;
};

export function animateOvenSmoke(time) {
  const game = state;
  const spot = workSpot("ovens");
  ovenSmoke.forEach((puff, index) => {
    puff.visible = game.at.ovens > 0;
    const age = (time * 0.22 + index / 6) % 1;
    puff.position.set(spot.x - 1.1 + (index % 4) * 0.62 + age * 0.4, 0.4 + age * 1.7, spot.z + 0.7);
    puff.scale.setScalar(0.6 + age * 1.6);
  });
}

export function buildWorkplaces() {
  {
    const spot = workSpot("barracks");
    for (let i = 0; i < 6; i++) {
      addMesh(
        models.tent,
        paintedMaterial,
        spot.x - 1.9 + (i % 3) * 1.1,
        0.05,
        spot.z + 1 + Math.floor(i / 3) * 1,
        0.3,
      ).scale.setScalar(0.85);
    }
    addMesh(
      mergeGeometries([
        cylinder(0.05, 0.04, 1.7, "#7a4a26", 0, 0, 0, 6),
        box(0.7, 0.4, 0.03, RED, 0.36, 1.25, 0),
      ]),
      paintedMaterial,
      spot.x + 1.8,
      0.05,
      spot.z + 0.9,
    );
  }
  {
    const spot = workSpot("quarry");
    const parts = [];
    for (let i = 0; i < 9; i++) {
      parts.push(
        box(
          0.5 + scatter() * 0.5,
          0.35 + scatter() * 0.7,
          0.5 + scatter() * 0.4,
          i % 2 ? "#ad7460" : "#9e6450",
          ((i % 5) - 2) * 0.62,
          0,
          0.9 + Math.floor(i / 5) * 0.6 + scatter() * 0.2,
          scatter(),
        ),
      );
    }
    addMesh(mergeGeometries(parts), paintedMaterial, spot.x, 0, spot.z);
  }
  {
    const spot = workSpot("ovens");
    const parts = [box(3.2, 0.08, 1.5, "#cfa066", 0, 0, 0.55)];
    for (let i = 0; i < 4; i++) {
      parts.push(
        placeShape(
          paint(new SphereGeometry(0.34, 12, 8, 0, TAU, 0, Math.PI / 2), i % 2 ? "#c98f55" : "#d6a066"),
          -1.15 + i * 0.62,
          0.06,
          0.75,
        ),
        box(0.2, 0.18, 0.05, "#3a1c0e", -1.15 + i * 0.62, 0.06, 1.08),
      );
    }
    for (let i = 0; i < 7; i++) {
      parts.push(
        cylinder(
          0.1,
          0.13,
          0.32,
          i % 2 ? "#9e6450" : "#c9795a",
          1.25 + (i % 3) * 0.22 - 0.1,
          0.06,
          0.35 + Math.floor(i / 3) * 0.26,
          8,
        ),
      );
    }
    addMesh(mergeGeometries(parts), paintedMaterial, spot.x, 0.03, spot.z);
    const look = material("#efe2cc", {
      transparent: true,
      opacity: 0.5,
      flatShading: false,
    });
    for (let i = 0; i < 6; i++) {
      const mesh = addMesh(new IcosahedronGeometry(0.16, 1), look, spot.x, 0, spot.z);
      mesh.castShadow = false;
      mesh.visible = false;
      ovenSmoke.push(mesh);
    }
  }
  {
    const spot = workSpot("vines");
    const parts = [];
    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 4; j++) {
        const x = -1.05 + j * 0.7;
        const z = -0.25 + i * 0.62;
        parts.push(
          cylinder(0.03, 0.03, 0.55, "#6b4423", x, 0, z, 5),
          box(0.62, 0.1, 0.3, i % 2 ? "#55693a" : "#5f7540", x + 0.1, 0.5, z),
          box(0.09, 0.13, 0.09, "#5a2a6b", x - 0.06, 0.36, z + 0.08),
          box(0.09, 0.13, 0.09, "#6b2f7a", x + 0.24, 0.37, z - 0.05),
        );
      }
    }
    addMesh(mergeGeometries(parts), paintedMaterial, spot.x, 0.04, spot.z + 0.1);
  }
  {
    const spot = workSpot("mine");
    const parts = goldHills(spot);
    for (let i = 0; i < 11; i++) {
      parts.push(
        placeShape(
          rock((0.6 + scatter() * 0.55) * 0.9, i % 2 ? "#a3704f" : "#b17e59", i),
          ((i % 6) - 2.5) * 0.62,
          0.2 + (i > 5 ? 0.7 : 0),
          -1 - (i > 5 ? 0.35 : 0) + scatter() * 0.2,
          scatter() * 0.12,
          scatter() * 3,
          0,
        ),
      );
    }
    parts.push(
      box(0.62, 0.72, 0.3, "#1c1008", 0, 0, -0.52),
      box(0.1, 0.8, 0.12, "#7a4a26", -0.36, 0, -0.34),
      box(0.1, 0.8, 0.12, "#7a4a26", 0.36, 0, -0.34),
      box(0.9, 0.1, 0.14, "#7a4a26", 0, 0.8, -0.34),
      box(0.24, 0.14, 0.2, "#f0c24a", 0.9, 0, -0.1),
      box(0.18, 0.12, 0.18, "#f0c24a", 1.12, 0, 0.1),
      box(0.16, 0.1, 0.16, "#ffd45e", 0.98, 0.14, -0.02),
    );
    addMesh(mergeGeometries(parts), paintedMaterial, spot.x, 0.02, spot.z);
  }
  {
    const spot = workSpot("copper");
    addMesh(mergeGeometries(goldHills(spot, GREEN_HILLS)), paintedMaterial, spot.x, 0.02, spot.z);
    const rock = (x, y, z, size, colour) =>
      placeShape(paint(new IcosahedronGeometry(size, 0), colour), x, y, z, x, z, 0);
    const parts = [
      ...[0, 1, 2, 3, 4, 5].map((i) => rock((i - 2.5) * 0.66, 0.25, -1, 0.72, i % 2 ? "#a4694a" : "#7d9670")),
      ...[0, 1, 2, 3].map((i) => rock((i - 1.5) * 0.7, 0.95, -1.3, 0.62, i % 2 ? "#6f8f6a" : "#b07450")),
      box(0.62, 0.72, 0.3, "#1c1008", 0, 0, -0.5),
      box(0.1, 0.8, 0.12, "#7a4a26", -0.36, 0, -0.32),
      box(0.1, 0.8, 0.12, "#7a4a26", 0.36, 0, -0.32),
      box(0.9, 0.1, 0.14, "#7a4a26", 0, 0.8, -0.32),
    ];
    // The furnaces, with bars cooling beside them.
    for (const x of [-1.9, -2.6]) {
      parts.push(
        cylinder(0.2, 0.3, 0.5, "#8a5030", x, 0, 0.1, 8),
        cylinder(0.13, 0.13, 0.03, "#ff9a3c", x, 0.49, 0.1, 8),
        box(0.22, 0.06, 0.12, "#c4633a", x + 0.1, 0, 0.6),
        box(0.22, 0.06, 0.12, "#d9774a", x + 0.1, 0.06, 0.62),
      );
    }
    copperMine = addMesh(mergeGeometries(parts), paintedMaterial, spot.x, 0.02, spot.z);
    copperMine.visible = false;
  }
  canalFrame = addMesh(
    mergeGeometries([
      box(3.4, 0.16, 0.2, "#9a6a3a", 0, 0, -0.5),
      box(3.4, 0.16, 0.2, "#9a6a3a", 0, 0, 0.35),
      box(0.2, 0.16, 2.2, "#9a6a3a", -1.2, 0, -0.6),
      box(0.2, 0.16, 2.2, "#9a6a3a", 1.1, 0, -0.6),
    ]),
    paintedMaterial,
    workSpot("canals").x,
    0.05,
    workSpot("canals").z,
  );
  canalWater = addMesh(
    new PlaneGeometry(3.3, 0.55).rotateX(-Math.PI / 2),
    waterMaterial(),
    workSpot("canals").x,
    0.09,
    workSpot("canals").z - 0.07,
  );
  canalWater.castShadow = false;
}
