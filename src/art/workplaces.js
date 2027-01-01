// What always stands at the barracks, quarry, ovens and mines.
import { CylinderGeometry, IcosahedronGeometry, SphereGeometry } from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { smokePuff } from "./round-shapes.js";
import { RED } from "./palette.js";
import { addMesh, box, cylinder, material, models, paint, paintedMaterial, placeShape } from "./shapes.js";
import { rock } from "./rock-model.js";
import { clamp, TAU } from "../lib/maths.js";
import { farFromTownCanals } from "../map/canal-lines.js";
import { roadMayPass } from "../map/road-lines.js";
import { SEAMS } from "../map/mine-spots.js";
import { outInRedSea } from "../map/waters.js";
import { minesNow } from "../mines/mines.js";
import { copperFound } from "../rules/metals.js";
import { unevenness } from "../map/land-spots.js";
import { groundHeight } from "./ground.js";
import { mayBeCity } from "../map/growing-cities.js";
import { GROWING_SPOTS } from "../map/growing-town-spots.js";
import { workSpot } from "../map/geography.js";
import { MINE_HILLS as GOLD_HILLS } from "../map/desert-spots.js";
import { YARDS } from "../map/river-life-spots.js";
import { scatter } from "../map/scatter.js";
import { state } from "../rules/state.js";
import { monthNow } from "../rules/time.js";

const ovenSmoke = [];
const mouths = {};

// The red cliffs beside the mines, worn into steps by the wind.
const HILL_COLOURS = ["#a8583a", "#bb6d48", "#c98258"];
const GREEN_HILLS = ["#a4694a", "#6f8f6a", "#b98258"]; // streaked with copper
// Where one of them would stand on a road or in a city, there is another a little further round.
const MORE_HILLS = [
  ...GOLD_HILLS,
  ...GOLD_HILLS.map(([along, away, width, height]) => [-along, away + 0.6, width * 0.85, height * 0.9]),
  ...GOLD_HILLS.map(([along, away, width, height]) => [along * 0.9, -away - 5.5, width * 0.8, height * 0.8]),
  ...GOLD_HILLS.map(([along, away, width, height]) => [along * 1.35, away - 1.5, width * 0.9, height]),
  ...GOLD_HILLS.map(([along, away, width, height]) => [along, away, width * 0.55, height * 0.6]),
];
// Two of the places are close together, and nobody could see into a mine with a hill of the other one in front of it.
const beforeAnotherMine = (x, z, here) =>
  Object.values(SEAMS).some(
    (seam) => seam.id !== here.id && Math.abs(seam.x - x) < 6.6 && Math.abs(seam.z + 2.5 - z) < 4.5,
  );
// Nor does one stand where people thresh and make bricks. The cows would walk through the rock.
const onAYard = (x, z, width) =>
  YARDS.some((yard) => Math.abs(yard.x - x) < width * 1.2 + 1.3 && Math.abs(yard.z - z) < width * 0.85 + 1.3);
// Nor where a town may grow by itself.
const onATown = (x, z, width) =>
  Object.values(GROWING_SPOTS).some((town) => Math.hypot(town.x - x, town.z - z) < width * 1.1 + 3);
function goldHills(spot, colours = HILL_COLOURS) {
  const free = [];
  for (const hill of MORE_HILLS) {
    const [along, away, width] = hill;
    const [x, z] = [spot.x + along, spot.z + away];
    const clear = !mayBeCity(x, z) && !roadMayPass(x, z, width * 1.15 + 0.25) && outInRedSea(x, z) < -2.5;
    if (
      clear &&
      !beforeAnotherMine(x, z, spot) &&
      !onAYard(x, z, width) &&
      !onATown(x, z, width) &&
      farFromTownCanals(x, z) > width * 1.2 + 0.7 &&
      (away < -2 || Math.abs(along) - width * 1.2 > 3.6) &&
      free.length < GOLD_HILLS.length &&
      free.every((other) => Math.hypot(along - other[0], away - other[1]) > (width + other[2]) * 0.55)
    ) {
      free.push(hill);
    }
  }
  return free.flatMap(([along, away, width, height], i) => {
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

export function animateOvenSmoke(time) {
  const game = state;
  const spot = workSpot("ovens");
  const baking = monthNow() === 3;
  ovenSmoke.forEach((puff, index) => {
    puff.visible = game.at.ovens > 0 && (index < 2 || baking);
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
      spot.x + 2.75,
      0.05,
      spot.z - 0.2,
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
      opacity: 0.22,
      depthWrite: false,
      flatShading: false,
    });
    for (let i = 0; i < 6; i++) {
      const mesh = addMesh(smokePuff(1.6), look, spot.x, 0, spot.z);
      mesh.castShadow = false;
      mesh.visible = false;
      ovenSmoke.push(mesh);
    }
  }
  for (const [id, seam] of Object.entries(SEAMS)) {
    const hills = goldHills(seam, id === "copper" ? GREEN_HILLS : HILL_COLOURS);
    if (hills.length) {
      addMesh(mergeGeometries(hills), paintedMaterial, seam.x, 0.02, seam.z);
    }
  }
  mouths.gold = goldMouth();
  mouths.copper = copperMouth();
}

// The way into a gold mine, in the rock.
function goldMouth() {
  const parts = [];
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
  );
  return mergeGeometries(parts);
}

function copperMouth() {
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
  return mergeGeometries(parts);
}

// A mine is only there once somebody has found it, and it stays when it's empty. It opens slowly while you watch.
const OPENS = 2.5; // seconds
const opened = new Map();
let openedIn = null;
export function showMines(seconds) {
  const { at, seams } = minesNow();
  const atOnce = openedIn !== state;
  openedIn = state;
  const wanted = new Map(Object.entries(seams).map(([id, { metal }]) => [id, metal]));
  if (!state.mines) {
    wanted.set(at.gold, "gold");
    if (copperFound()) {
      wanted.set(at.copper, "copper");
    }
  }
  for (const [id, metal] of wanted) {
    // What has been found but never dug looks like any other hill.
    if ((at[metal] !== id && !seams[id]?.work) || (metal === "copper" && !copperFound())) {
      wanted.delete(id);
    }
  }
  for (const [id, metal] of wanted) {
    if (opened.get(id)?.metal !== metal) {
      opened.get(id)?.mesh.removeFromParent();
      const { x, z } = SEAMS[id];
      opened.set(id, { metal, share: 0, mesh: addMesh(mouths[metal], paintedMaterial, x, 0.02, z) });
    }
  }
  for (const [id, mouth] of opened) {
    const there = wanted.has(id);
    mouth.share = atOnce ? Number(there) : clamp(mouth.share + ((there ? 1 : -1) * seconds) / OPENS, 0, 1);
    mouth.mesh.visible = mouth.share > 0;
    mouth.mesh.scale.setScalar(Math.max(0.01, mouth.share));
  }
}
