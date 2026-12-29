// The great painted Osiris that stands outside Abydos in every game, whatever the city thinks of the pharaoh.
// He's the same figure as the golden one (tools/statues/gods.py), larger, in limestone with the colours of tomb paintings.
import { Color, Group } from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { unpackFigure } from "./gods.js";
import { LIMESTONE, SANDSTONE } from "./palette.js";
import { addMesh, box, builtMaterial, cylinder, material } from "./shapes.js";
import { world } from "./stage.js";
import { wearDown } from "./worn.js";
import { GODS_MODEL } from "../assets/gods-model.js";
import { OSIRIS_SPOT } from "../map/land-spots.js";

const SIZE = 0.125;
const PLINTH_TOP = 0.42;
const IN_THE_FOLDS = new Color("#6a5238");

const LINEN = new Color("#ddd0b4");
const SKIN = new Color("#3f5f49");
const BEARD = new Color("#22292c");
const GOLD = new Color("#b98b3e");
const BLUE = new Color("#4a6472");

// Where the crook and the flail run, in the measurements of tools/statues/gods.py, where x is the god's left.
const CROOK = [
  [0.42, 11.9, 1.95],
  [0.75, 13.4, 1.9],
  [1.35, 15.1, 1.45],
  [1.65, 15.75, 1.1],
  [2.1, 15.7, 0.95],
  [2.25, 15.1, 1.05],
];
const FLAIL = [
  [-0.42, 11.9, 1.95],
  [-0.75, 13.4, 1.9],
  [-1.7, 15.5, 1.15],
  [-2.4, 14.6, 0.9],
  [-3, 12.7, 0.75],
];

function nearLine(line, place, reach) {
  return line.slice(1).some((to, i) => {
    const from = line[i];
    const along = to.map((value, axis) => value - from[axis]);
    const length = along.reduce((sum, value) => sum + value * value, 0);
    const share = along.reduce((sum, value, axis) => sum + value * (place[axis] - from[axis]), 0) / length;
    const held = Math.max(0, Math.min(1, share));
    return Math.hypot(...along.map((value, axis) => from[axis] + value * held - place[axis])) < reach;
  });
}

function colourAt(place) {
  const [x, y, z] = place;
  const across = Math.abs(x);
  if (y > 17.75) {
    if (across < 0.32 && z > 0.98 && y < 19.6) {
      return GOLD; // the cobra
    }
    return across > 1.24 || (across > 0.95 && y > 19.6) ? BLUE : LINEN;
  }
  if (y > 14.35 && across < 0.26 && z > 0.98 && y < 16.35) {
    return BEARD;
  }
  if (y > 15.55 && across < 1.45) {
    return SKIN;
  }
  if (across < 1.02 && y > 12.2 && y < 13.35 && z > 1.35) {
    return SKIN; // his hands
  }
  if (nearLine(CROOK, place, 0.24)) {
    return GOLD;
  }
  if (nearLine(FLAIL, place, across > 1.8 ? 0.55 : 0.24)) {
    return Math.floor(y / 0.8) % 2 ? GOLD : BLUE;
  }
  // The broad collar, blue with a gold edge.
  const ring = Math.hypot(x, (y - 15.9) * 1.05);
  if (z > 0.1 && ring < 1.95) {
    return ring < 1.5 ? BLUE : GOLD;
  }
  return LINEN;
}

function paintedOsiris() {
  const model = { ...GODS_MODEL.abd, size: SIZE };
  const { part } = unpackFigure(model, PLINTH_TOP, IN_THE_FOLDS);
  const shapes = [part(0, model.broken), part(model.head)];
  const { position, color } = shapes[0].attributes; // both parts share them
  const colour = new Color();
  for (let i = 0; i < position.count; i++) {
    const place = [
      -position.getX(i) / SIZE,
      (position.getY(i) - PLINTH_TOP) / SIZE,
      position.getZ(i) / SIZE + model.middle,
    ];
    colour.fromBufferAttribute(color, i).multiply(colourAt(place));
    color.setXYZ(i, colour.r, colour.g, colour.b);
  }
  return shapes;
}

// A block of stone with two steps, and in front of it what pilgrims leave: a table for bread, and two jars of water.
const plinth = () =>
  mergeGeometries([
    box(1.36, 0.12, 1.36, SANDSTONE),
    box(1.04, PLINTH_TOP - 0.12, 0.96, LIMESTONE, 0, 0.12, -0.06),
    box(1.1, 0.05, 1.02, SANDSTONE, 0, PLINTH_TOP - 0.05, -0.06),
    box(0.34, 0.14, 0.2, LIMESTONE, 0, 0.12, 0.54),
    box(0.4, 0.03, 0.24, SANDSTONE, 0, 0.26, 0.54),
    cylinder(0.05, 0.035, 0.15, "#a5623f", -0.36, 0.12, 0.54, 10),
    cylinder(0.05, 0.035, 0.15, "#a5623f", 0.36, 0.12, 0.54, 10),
  ]);

export function buildOsiris() {
  const { x, z } = OSIRIS_SPOT;
  const group = new Group();
  group.position.set(x, 0.04, z);
  world.add(group);
  addMesh(plinth(), builtMaterial, 0, 0, 0, 0, group);
  const look = wearDown(material("#ffffff", { vertexColors: true, flatShading: false }), { strength: 1 });
  for (const shape of paintedOsiris()) {
    addMesh(shape, look, 0, 0, -0.06, 0, group);
  }
}
