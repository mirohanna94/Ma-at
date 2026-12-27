// Models of the people, their tools and what they carry.
import { Color, ConeGeometry, InstancedMesh, SphereGeometry, TorusGeometry } from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { box, cylinder, paint, paintedMaterial, placeShape } from "./shapes.js";
import { world } from "./stage.js";
import { TAU } from "../lib/maths.js";

const SKIN = "#a9683c";

const bodyShape = mergeGeometries([
  cylinder(0.05, 0.045, 0.13, SKIN, -0.06, 0, 0, 6),
  cylinder(0.05, 0.045, 0.13, SKIN, 0.06, 0, 0, 6),
  cylinder(0.14, 0.095, 0.17, "#fff8e8", 0, 0.1, 0, 9),
  box(0.05, 0.14, 0.02, "#f0d9a8", 0, 0.11, 0.125),
  cylinder(0.09, 0.115, 0.17, SKIN, 0, 0.26, 0, 9),
  cylinder(0.035, 0.03, 0.17, SKIN, -0.145, 0.25, 0.03, 6),
  placeShape(paint(new SphereGeometry(0.135, 12, 10), SKIN), 0, 0.53, 0),
  placeShape(
    paint(new SphereGeometry(0.146, 12, 8, 0, TAU, 0, Math.PI * 0.47), "#1c1512"),
    0,
    0.555,
    -0.026,
    -0.18,
  ),
  placeShape(paint(new TorusGeometry(0.139, 0.012, 5, 18), "#f6ead0"), 0, 0.575, -0.02, Math.PI / 2 - 0.18),
  box(0.27, 0.12, 0.1, "#1c1512", 0, 0.45, -0.1),
  box(0.028, 0.035, 0.02, "#1c1512", -0.05, 0.52, 0.125),
  box(0.028, 0.035, 0.02, "#1c1512", 0.05, 0.52, 0.125),
]);

const WOOD = "#7a4a26";

const toolShapes = {
  hoe: withHand([
    placeShape(cylinder(0.014, 0.014, 0.5, WOOD, 0, 0, 0, 5), 0, -0.12, 0.1, 1.1),
    box(0.12, 0.03, 0.09, "#8a8f98", 0, 0.08, 0.5),
  ]),
  sickle: withHand([
    cylinder(0.014, 0.014, 0.2, WOOD, 0, -0.12, 0.1, 5),
    placeShape(paint(new TorusGeometry(0.1, 0.014, 4, 9, Math.PI), "#e8c25a"), 0, 0.12, 0.1, 0, Math.PI / 2),
  ]),
  hammer: withHand([
    placeShape(cylinder(0.014, 0.014, 0.36, WOOD, 0, 0, 0, 5), 0, -0.12, 0.08, 0.5),
    box(0.1, 0.09, 0.17, "#6d6a68", 0, 0.16, 0.25),
  ]),
  basket: withHand([
    placeShape(cylinder(0.1, 0.13, 0.13, "#b98a4e", 0, 0, 0, 8), -0.1, -0.12, 0.2),
    placeShape(cylinder(0.1, 0.1, 0.04, "#6b4a2c", 0, 0, 0, 8), -0.1, 0, 0.2),
  ]),
  spear: withHand([
    cylinder(0.013, 0.013, 0.95, WOOD, 0.02, -0.38, 0.06, 5),
    placeShape(paint(new ConeGeometry(0.035, 0.12, 4), "#dcd6c6"), 0.02, 0.62, 0.06),
    box(0.24, 0.34, 0.03, "#efe2c0", -0.26, -0.22, 0.13),
    box(0.09, 0.09, 0.034, "#a3341c", -0.26, -0.09, 0.13),
  ]),
};

export const TOOL_FOR_PLACE = {
  delta: ["hoe", "hoe", "sickle"],
  middle: ["hoe", "hoe", "sickle"],
  thebes: ["hoe", "hoe", "sickle"],
  canals: "basket",
  ovens: "basket",
  vines: "basket",
  mine: "hammer",
  site: "hammer",
  quarry: "hammer",
  old: "hammer",
  barracks: "spear",
};

const loadShape = box(0.42, 0.26, 0.3, "#f0dcb4", 0, 0, 0.55);
export const MOST_PEOPLE = 244;
export let bodies;
export let loads;
export const tools = {};

function withHand(parts) {
  parts.push(cylinder(0.035, 0.03, 0.17, SKIN, 0, -0.15, 0.03, 6));
  return mergeGeometries(parts);
}

function addPeopleCopies(shape) {
  const copies = new InstancedMesh(shape, paintedMaterial, MOST_PEOPLE);
  copies.castShadow = true;
  copies.frustumCulled = false;
  copies.count = 0;
  world.add(copies);
  return copies;
}

export function buildPeople() {
  bodies = addPeopleCopies(bodyShape);
  loads = addPeopleCopies(loadShape);
  for (const key in toolShapes) {
    tools[key] = addPeopleCopies(toolShapes[key]);
  }
  for (let i = 0; i < MOST_PEOPLE; i++) {
    bodies.setColorAt(i, new Color().setHSL(0.08, 0.25, 0.82 + 0.18 * ((i * 0.618) % 1)));
  }
}
