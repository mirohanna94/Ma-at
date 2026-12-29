// The four stones in the palace court where the season's work is given out. They stand in a row along the left side, with the
// people who want something looking out from behind them. What is on them is drawn by src/ui/stones-visit.js.
import { ExtrudeGeometry, Group, Mesh, Shape } from "three";
import { COURT, COURT_WALL, STONES_SIDE } from "../map/palace-spot.js";
import { clearSheet, paintedWall, putOnSheet } from "./court-wall.js";
import { material } from "./shapes.js";
import { stage } from "./stage.js";

const THICK = 0.13;
const FACE = STONES_SIDE.face - STONES_SIDE.wall;

let row; // seen from in front, x goes to the right along the row and z comes towards you
let slabs;
let front;
let behind;

// A stone one unit wide and high. `round` is how much of its height the curve at the top takes.
function slabShape(round) {
  const outline = new Shape();
  outline.moveTo(-0.5, 0);
  outline.lineTo(0.5, 0);
  outline.lineTo(0.5, 1 - round);
  outline.absellipse(0, 1 - round, 0.5, round, 0, Math.PI, false, 0);
  outline.lineTo(-0.5, 0);
  return new ExtrudeGeometry(outline, { depth: THICK, bevelEnabled: false, curveSegments: 28 });
}

export function buildCourtStones() {
  row = new Group();
  row.position.set(
    COURT_WALL.x + STONES_SIDE.wall,
    COURT_WALL.y,
    COURT_WALL.z - COURT.back + STONES_SIDE.middle,
  );
  row.rotation.y = Math.PI / 2;
  const wall = paintedWall(2.62, COURT.wallHeight, -0.1);
  wall.position.set(STONES_SIDE.middle + 1.79, COURT.wallHeight / 2, 0);
  const look = material("#cf9f62");
  slabs = [...Array(4)].map(() => {
    const slab = new Mesh(slabShape(0.14), look);
    slab.castShadow = slab.receiveShadow = true;
    return slab;
  });
  behind = clearSheet();
  front = clearSheet();
  row.add(wall, behind, front, ...slabs);
  stage.add(row);
  placeStones(
    slabs.map((_, index) => ({ across: (index - 1.5) * 0.57, width: 0.5, height: 0.8 })),
    0.14,
  );
}

// Where each stone stands, measured from the middle of the row.
export function placeStones(places, round) {
  const shape = slabShape(round);
  slabs[0].geometry.dispose();
  slabs.forEach((slab, index) => {
    const { across, width, height } = places[index];
    slab.geometry = shape;
    slab.scale.set(width, height, 1);
    slab.position.set(across, 0, FACE - THICK);
  });
}

// Drawings of what is on the stones, and of the people behind them, each with its place on the row.
export function drawStones(onStones, people) {
  for (const [sheet, { canvas, across, up, width, height }, away] of [
    [front, onStones, FACE + 0.002],
    [behind, people, (FACE - THICK) / 2],
  ]) {
    putOnSheet(sheet, canvas);
    sheet.scale.set(width, height, 1);
    sheet.position.set(across, up, away);
  }
}

// While you stand in front of them, the page shows them, so that they can be used.
export function showCourtStones(shown) {
  for (const part of [front, behind, ...slabs]) {
    part.visible = shown;
  }
}
