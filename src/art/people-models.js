// Models of what the people hold and carry, and of the small plain figures they are from high up. The bodies themselves are in src/art/people-bodies.js.
// Their tools follow the painted workers in the Theban tombs.
import {
  Color,
  ConeGeometry,
  DodecahedronGeometry,
  InstancedMesh,
  LatheGeometry,
  SphereGeometry,
  TorusGeometry,
  Vector2,
} from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { enemyClothes, enemyThings } from "./enemy-models.js";
import { CARRIED_BUILDERS, goodsMaterial } from "./carried-goods.js";
import { CRAFT_TOOLS } from "./craft-models.js";
import { PACKED_BUILDERS } from "./packed-models.js";
import { PAPYRUS_BUILDERS } from "./papyrus-models.js";
import { smallCrowns } from "./small-crowns.js";
import { box, cylinder, material, paint, placeShape } from "./shapes.js";
import { world } from "./stage.js";

const SKIN = "#9c5530";
const LINEN = "#f3ead6";
const LINEN_SHADE = "#dccfb2";
const HAIR = "#17110f";
const WOOD = "#7a4a26";
const COPPER = "#b06a3a";
const REED_DARK = "#7d5630";
const STONE = "#e2cda3";

export const MOST_TOOLS = 430; // of each kind
export const MOST_FAR_PEOPLE = 3000;

const smoothMaterial = material("#ffffff", { vertexColors: true, flatShading: false });
const facetedMaterial = material("#ffffff", { vertexColors: true });

// A rounded shape turned around the upright line, from [radius, height] pairs.
function turned(profile, colour, sides = 9, depth = 1) {
  const points = profile.map(([radius, height]) => new Vector2(radius, height));
  return paint(new LatheGeometry(points, sides).scale(1, 1, depth), colour);
}

function ball(width, height, depth, colour, x, y, z, around = 8, down = 6) {
  return placeShape(paint(new SphereGeometry(1, around, down).scale(width, height, depth), colour), x, y, z);
}

function roundedShield(width, height, depth, colour, z) {
  return mergeGeometries([
    box(width, height - width / 2, depth, colour, 0, -height / 2, z),
    placeShape(
      paint(cylinder(width / 2, width / 2, depth, colour, 0, -depth / 2, 0, 14).rotateX(Math.PI / 2), colour),
      0,
      height / 2 - width / 2,
      z,
    ),
  ]);
}

// Cut stalks tied in the middle, ears to the front, fanning out at both ends.
function sheafShape() {
  const stalks = [];
  for (let i = 0; i < 14; i++) {
    const around = i * 2.4;
    const out = 0.012 * Math.sqrt(i);
    const x = Math.cos(around) * out;
    const y = Math.sin(around) * out;
    const stalk = cylinder(0.006, 0.006, 0.36, i % 3 ? "#d9ad4a" : "#c4953a", 0, -0.18, 0, 4);
    const ear = cylinder(0.011, 0.005, 0.07, "#ecc968", 0, 0.16, 0, 5);
    stalks.push(placeShape(mergeGeometries([stalk, ear]), x, y, 0, Math.PI / 2 - y * 4, 0, -x * 4));
  }
  stalks.push(placeShape(cylinder(0.05, 0.05, 0.022, REED_DARK, 0, -0.011, 0, 9), 0, 0, 0, Math.PI / 2));
  return mergeGeometries(stalks);
}

const packed = (name) => mergeGeometries({ ...PACKED_BUILDERS, ...PAPYRUS_BUILDERS }[name].parts());

// Tools lie along the upright line, with the hand at 0 and the working end up.
export const toolShapes = {
  ...smallCrowns,
  hoe: mergeGeometries([
    cylinder(0.0095, 0.0095, 0.42, WOOD, 0, -0.09, 0, 6),
    placeShape(box(0.075, 0.17, 0.014, "#8d6236"), 0, 0.335, 0, Math.PI - 0.75),
    placeShape(box(0.075, 0.04, 0.016, "#5a3c20"), 0, 0.236, 0.108, Math.PI - 0.75),
    placeShape(cylinder(0.005, 0.005, 0.11, "#cdb380", 0, 0, 0, 4), 0, 0.2, 0.005, 0.75),
  ]),
  sickle: mergeGeometries([
    cylinder(0.01, 0.01, 0.1, WOOD, 0, -0.04, 0, 6),
    placeShape(
      paint(new TorusGeometry(0.075, 0.009, 4, 10, Math.PI * 0.95), WOOD),
      0,
      0.13,
      0.0,
      0,
      Math.PI / 2,
      -Math.PI / 2,
    ),
  ]),
  maul: mergeGeometries([
    cylinder(0.011, 0.011, 0.29, WOOD, 0, -0.09, 0, 6),
    placeShape(paint(new DodecahedronGeometry(0.047), "#6a625b"), 0, 0.22, 0),
  ]),
  axe: mergeGeometries([
    cylinder(0.01, 0.01, 0.36, WOOD, 0, -0.09, 0, 6),
    box(0.016, 0.09, 0.085, COPPER, 0, 0.19, 0.045),
  ]),
  // Held out to the soldier who collects them.
  copperPlate: mergeGeometries([
    cylinder(0.1, 0.06, 0.022, COPPER, 0, 0, 0, 14),
    cylinder(0.082, 0.082, 0.004, "#e08e55", 0, 0.021, 0, 14),
  ]),
  copperMirror: mergeGeometries([
    cylinder(0.011, 0.011, 0.12, "#6b4423", 0, -0.04, 0, 6),
    placeShape(cylinder(0.075, 0.075, 0.012, "#e08e55", 0, 0, 0, 14), 0, 0.15, -0.006, Math.PI / 2),
  ]),
  // Held level: the blade runs out from the fists, its teeth down.
  saw: mergeGeometries([
    cylinder(0.012, 0.01, 0.13, WOOD, 0, -0.05, 0, 6),
    box(0.006, 0.46, 0.05, COPPER, 0, 0.07, 0),
  ]),
  mallet: mergeGeometries([
    cylinder(0.01, 0.01, 0.09, WOOD, 0, -0.03, 0, 6),
    cylinder(0.024, 0.036, 0.09, "#8d6236", 0, 0.05, 0, 9),
  ]),
  chisel: cylinder(0.009, 0.007, 0.13, COPPER, 0, -0.045, 0, 6),
  spear: mergeGeometries([
    cylinder(0.0085, 0.0085, 0.92, WOOD, 0, -0.4, 0, 6),
    placeShape(paint(new ConeGeometry(0.022, 0.11, 4), COPPER), 0, 0.57, 0),
  ]),
  // Two curved arms and the string, held upright.
  bow: mergeGeometries([
    ...[-1, 1].flatMap((end) => [
      placeShape(cylinder(0.009, 0.009, 0.17, WOOD, 0, -0.085, 0, 5), 0, end * 0.08, -0.008, end * -0.12),
      placeShape(cylinder(0.008, 0.008, 0.17, WOOD, 0, -0.085, 0, 5), 0, end * 0.235, -0.045, end * -0.38),
    ]),
    cylinder(0.0025, 0.0025, 0.62, "#e8dcc0", 0, -0.31, -0.08, 3),
  ]),
  shield: mergeGeometries([
    // The handle, inside the fist.
    box(0.012, 0.13, 0.012, WOOD, 0, -0.065, -0.035),
    box(0.012, 0.012, 0.035, WOOD, 0, 0.055, -0.018),
    box(0.012, 0.012, 0.035, WOOD, 0, -0.067, -0.018),
    roundedShield(0.23, 0.37, 0.016, "#5b3a22", 0),
    roundedShield(0.205, 0.345, 0.016, "#eadcc0", 0.006),
    placeShape(cylinder(0.045, 0.045, 0.02, "#7a4526", 0, -0.01, 0, 7), 0.035, 0.04, 0.006, Math.PI / 2),
    placeShape(cylinder(0.032, 0.032, 0.02, "#7a4526", 0, -0.01, 0, 7), -0.05, -0.07, 0.006, Math.PI / 2),
    placeShape(cylinder(0.028, 0.028, 0.02, "#7a4526", 0, -0.01, 0, 7), 0.05, -0.12, 0.006, Math.PI / 2),
  ]),
  // Baskets and jars, the same as on the ground.
  ...Object.fromEntries(
    Object.entries(CARRIED_BUILDERS).map(([name, { parts }]) => [name, mergeGeometries(parts())]),
  ),
  // Finished goods on their way to a boat, the same as in the yards and on board.
  linenBale: packed("linenBale"),
  papyrusRolls: packed("papyrusRolls"),
  tiedRoll: packed("tiedRoll"),
  bowlStack: packed("bowlStack"),
  goldBag: packed("goldBag"),
  potBasket: packed("potBasket"),
  spearBundle: packed("spearBundle"),
  adzeBundle: packed("adzeBundle"),
  seedBag: mergeGeometries([
    ball(0.05, 0.055, 0.035, LINEN_SHADE, 0, 0, 0),
    placeShape(box(0.012, 0.25, 0.006, LINEN_SHADE), 0.03, 0.02, -0.02, 0, 0, 0.55),
  ]),
  sheaf: sheafShape(),
  carriedStone: box(0.13, 0.1, 0.21, STONE, 0, 0, 0),
  waterYoke: mergeGeometries([
    placeShape(cylinder(0.009, 0.009, 0.5, WOOD, 0, -0.25, 0, 5), 0, 0, 0, 0, 0, Math.PI / 2),
    ...[-0.23, 0.23].flatMap((x) => [
      cylinder(0.003, 0.003, 0.16, "#cdb380", x, -0.16, 0, 4),
      ball(0.048, 0.062, 0.048, "#9e6450", x, -0.2, 0, 7, 5),
      cylinder(0.026, 0.022, 0.03, "#c77a55", x, -0.15, 0, 7),
    ]),
  ]),
  plank: box(0.055, 0.022, 0.72, "#b98a55", 0, 0, 0),
  stick: cylinder(0.007, 0.008, 0.66, WOOD, 0, -0.38, 0, 5),
  cudgel: cylinder(0.009, 0.013, 0.43, WOOD, 0, -0.07, 0, 7), // for a fight in the street
  winnowFan: box(0.07, 0.17, 0.02, "#8d6236", 0, 0.02, 0),
  // What people eat, drink and play with (src/daily-life/).
  loaf: ball(0.034, 0.026, 0.026, "#c98d4a", 0, 0.004, 0, 8, 6),
  soldFish: mergeGeometries([
    ball(0.055, 0.022, 0.012, "#b9c7cc", 0, 0.004, 0, 10, 6),
    box(0.02, 0.036, 0.004, "#93a5ac", 0.062, -0.014, 0),
  ]),
  foldedCloth: box(0.1, 0.03, 0.075, "#f3ead2", 0, -0.008, 0),
  bunchOfOnions: mergeGeometries([
    cylinder(0.012, 0.022, 0.12, "#6f9a48", 0, 0.01, 0, 7),
    ball(0.02, 0.018, 0.02, "#efe6cf", 0, -0.004, 0, 8, 6),
  ]),
  palmFan: mergeGeometries([
    cylinder(0.005, 0.005, 0.16, "#8a6238", 0, -0.02, 0, 5),
    box(0.1, 0.12, 0.004, "#b8a24e", 0, 0.12, 0),
  ]),
  cup: mergeGeometries([
    cylinder(0.016, 0.027, 0.045, "#b8623c", 0, -0.02, 0, 9),
    cylinder(0.022, 0.022, 0.003, "#d9a650", 0, 0.021, 0, 9),
  ]),
  beerJar: mergeGeometries([
    ball(0.05, 0.068, 0.05, "#a8603f", 0, -0.02, 0, 9, 7),
    cylinder(0.024, 0.03, 0.06, "#a8603f", 0, 0.03, 0, 9),
    cylinder(0.028, 0.024, 0.012, "#c77a55", 0, 0.088, 0, 9),
  ]),
  // For the festival of drunkenness: a round drum of skin on a hoop, a lamp in the palm of a hand, and the rattle of Hathor.
  frameDrum: mergeGeometries([
    placeShape(cylinder(0.105, 0.105, 0.026, "#8d3b26", 0, -0.013, 0, 18), 0, 0.05, 0, Math.PI / 2),
    placeShape(cylinder(0.097, 0.097, 0.03, "#f0dfbd", 0, -0.015, 0, 18), 0, 0.05, 0, Math.PI / 2),
  ]),
  lampInHand: mergeGeometries([
    cylinder(0.022, 0.036, 0.02, "#b8623c", 0, -0.01, 0, 10),
    box(0.012, 0.01, 0.02, "#b8623c", 0, 0.002, 0.036),
  ]),
  sistrum: mergeGeometries([
    cylinder(0.008, 0.008, 0.1, "#d8a63c", 0, -0.03, 0, 7),
    ball(0.02, 0.022, 0.012, "#e7bb52", 0, 0.08, 0),
    ...[-1, 1].map((side) => box(0.006, 0.075, 0.012, "#d8a63c", side * 0.024, 0.09, 0)),
    box(0.054, 0.007, 0.012, "#d8a63c", 0, 0.162, 0),
    ...[0.11, 0.135].map((y) => box(0.072, 0.004, 0.004, "#8a6238", 0, y, 0)),
  ]),
  copperPiece: box(0.045, 0.02, 0.028, COPPER, 0, 0, 0),
  flute: cylinder(0.0065, 0.0065, 0.5, "#b98a4e", 0, -0.13, 0, 6),
  longPole: cylinder(0.008, 0.01, 1.05, "#c9a266", 0, -0.32, 0, 6),
  clapStick: cylinder(0.009, 0.007, 0.17, "#e8dcc0", 0, -0.02, 0, 6),
  scroll: box(0.13, 0.008, 0.09, "#efe0b4", 0, 0, 0),
  // Things that stay on the ground in front of the person using them.
  workedStone: mergeGeometries([
    box(0.28, 0.2, 0.2, STONE, 0, 0, 0),
    box(0.05, 0.025, 0.04, "#cbb287", 0.12, 0, -0.17, 0.5),
    box(0.035, 0.02, 0.045, "#cbb287", -0.09, 0, -0.16, 0.9),
  ]),
  grindstone: mergeGeometries([
    placeShape(box(0.12, 0.05, 0.26, "#a89a88"), 0, 0.0, 0, 0.14),
    placeShape(cylinder(0.018, 0.018, 0.13, "#8d8072", 0, -0.065, 0, 7), 0, 0.075, -0.02, 0, 0, Math.PI / 2),
  ]),
  ...CRAFT_TOOLS,
  ...enemyThings,
  ...enemyClothes,
};

const FACETED_TOOLS = ["maul", "carriedStone", "workedStone", "hoe"];

export const tools = {};
export let farPeople;
export let farWomen;

// One whole person in a few plain shapes, in the middle of a step.
function farPersonShape() {
  return mergeGeometries([
    placeShape(box(0.05, 0.36, 0.055, SKIN), -0.04, 0, 0.07, -0.19),
    placeShape(box(0.05, 0.36, 0.055, SKIN), 0.04, 0, -0.07, 0.19),
    cylinder(0.085, 0.1, 0.2, LINEN, 0, 0.2, 0, 6),
    box(0.17, 0.2, 0.1, SKIN, 0, 0.38, 0),
    placeShape(box(0.045, 0.25, 0.05, SKIN), -0.11, 0.33, 0.03, -0.25),
    placeShape(box(0.045, 0.25, 0.05, SKIN), 0.11, 0.33, 0.03, -0.25),
    box(0.095, 0.1, 0.1, SKIN, 0, 0.59, 0.01),
    box(0.12, 0.065, 0.12, HAIR, 0, 0.66, -0.015),
  ]);
}

// The same for a woman: a long dress, and hair to her shoulders.
function farWomanShape() {
  return mergeGeometries([
    cylinder(0.085, 0.075, 0.5, LINEN, 0, 0.05, 0, 6),
    placeShape(box(0.04, 0.24, 0.045, SKIN), -0.095, 0.32, 0.03, -0.25),
    placeShape(box(0.04, 0.24, 0.045, SKIN), 0.095, 0.32, 0.03, -0.25),
    box(0.09, 0.1, 0.1, SKIN, 0, 0.57, 0.012),
    box(0.13, 0.17, 0.11, HAIR, 0, 0.54, -0.025),
  ]);
}

function farMesh(shape) {
  const mesh = new InstancedMesh(shape, facetedMaterial, MOST_FAR_PEOPLE);
  mesh.setColorAt(0, new Color(1, 1, 1)); // makes room for a colour for each of them
  mesh.castShadow = true;
  mesh.frustumCulled = false;
  mesh.count = 0;
  world.add(mesh);
  return mesh;
}

export function buildPeople() {
  farPeople = farMesh(farPersonShape());
  farWomen = farMesh(farWomanShape());
  for (const name in toolShapes) {
    const isGoods = name in CARRIED_BUILDERS || name in PACKED_BUILDERS || name in PAPYRUS_BUILDERS;
    const look = isGoods ? goodsMaterial : FACETED_TOOLS.includes(name) ? facetedMaterial : smoothMaterial;
    const copies = new InstancedMesh(toolShapes[name], look, MOST_TOOLS);
    copies.name = name;
    copies.castShadow = true;
    copies.receiveShadow = isGoods; // as it does on the ground
    copies.frustumCulled = false;
    copies.count = 0;
    world.add(copies);
    tools[name] = copies;
  }
}
