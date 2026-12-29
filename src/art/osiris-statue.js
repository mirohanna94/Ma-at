// The great painted Osiris that stands outside Abydos in every game, whatever the city thinks of the pharaoh.
// He's the same figure as the golden one (tools/statues/gods.py), larger, in limestone with the colours of tomb paintings.
import { Color, Group } from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { breakDown, chunkOf, drifts, plain, rubble } from "./breaking.js";
import { fadeInto } from "./fading.js";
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

const RAW = new Color("#cbb48c");
const HEIGHT = 22.9 * SIZE; // from his feet to the top of the crown
const CHIPS = ["#d8bd8c", "#ddd0b4", "#c9a874", "#8f9a86"];
const FEET = -0.06; // how far behind the middle of the plinth he stands

// Time takes his colours first, then the top of the crown, and in the end everything above his arms.
const WEAR = {
  1: { seed: 3, low: 1.2, high: 1.2, bare: 0.5, dent: 0.006 },
  2: { seed: 8, low: 0.89, high: 0.95, bare: 0.88, jag: 0.12, dent: 0.014 },
  3: { seed: 5, low: 0.6, high: 0.74, bare: 1.1, jag: 0.16, dent: 0.025 },
};
const TORN = { seed: 12, bare: 0.75, jag: 0.34, dent: 0.035, soot: 0.55, raw: RAW };

function lyingIn(shape, x, y, z, turn, roll) {
  shape
    .rotateY(roll)
    .rotateX(Math.PI / 2)
    .rotateY(turn)
    .translate(x, y, z);
  return shape;
}

// Every way he can look, made when it is first needed. 0 is new, 1 to 3 is wear, and "down" is what enemies leave of him.
const known = {};
function osirisLooking(how) {
  if (known[how]) {
    return known[how];
  }
  const figure = mergeGeometries(paintedOsiris().map(plain));
  figure.translate(0, -PLINTH_TOP, 0);
  const standingOn = (shape) => shape.translate(0, PLINTH_TOP, FEET);
  const cut = (more) => breakDown(figure, { raw: RAW, level: HEIGHT, grain: 1.4, keep: -1, ...more }).shape;
  const base = plinth();
  if (!how) {
    known[how] = { smooth: figure.translate(0, PLINTH_TOP, FEET), rough: base };
  } else if (how === "down") {
    // Pulled over on to his right side, along the bank, broken where he hit the ground, and then gone over with axes.
    known[how] = {
      rough: mergeGeometries(
        [
          breakDown(base, { ...TORN, low: 0.75, high: 1.05, finer: 0.2, jag: 0.12, soot: 0.8 }).shape,
          standingOn(cut({ ...TORN, low: 0.06, high: 0.24 })),
          ...[
            lyingIn(chunkOf(figure, HEIGHT, 0.26, 0.5, TORN), 0.32, 0.2, 1.2, 0.5, 0.4),
            lyingIn(chunkOf(figure, HEIGHT, 0.52, 0.7, { ...TORN, seed: 15 }), -0.3, 0.21, 1.72, -0.35, -0.5),
            lyingIn(chunkOf(figure, HEIGHT, 0.73, 1.02, { ...TORN, seed: 18 }), 0.2, 0.13, 2.5, 1.1, 0.9),
            ...rubble(4, 46, [0.55, 1.5], CHIPS, { size: 0.11 }).map((stone) => stone.translate(0, 0, 0.75)),
          ].map((piece) => piece.rotateY(-Math.PI / 2)),
          ...drifts([[-0.6, 0.3, 0.4, 0.08]]),
        ].map(plain),
      ),
    };
  } else {
    known[how] = {
      [how === 3 ? "rough" : "smooth"]: standingOn(cut(WEAR[how])),
      ground: mergeGeometries(
        [
          breakDown(base, {
            seed: how,
            low: how > 2 ? 0.7 : 0.95,
            high: 1.1,
            finer: 0.2,
            jag: 0.04 * how,
            bare: 0.3 * how,
          }).shape,
          ...rubble(how, how * 7 - 6, [0.6, 1.1], CHIPS, { size: 0.08 }),
          ...(how === 3
            ? [
                lyingIn(
                  chunkOf(figure, HEIGHT, 0.7, 0.95, { ...WEAR[3], raw: RAW }),
                  0.7,
                  0.1,
                  0.75,
                  0.9,
                  0.7,
                ),
              ]
            : []),
          ...drifts(
            [
              [-0.6, 0.45, 0.45, 0.1],
              [0.65, -0.3, 0.6, 0.26],
              [0.55, 0.75, 0.6, 0.12],
              [-0.45, -0.45, 0.85, 0.42],
              [-0.6, 0.6, 0.6, 0.24],
            ].slice(0, [0, 1, 2, 5][how]),
          ),
        ].map(plain),
      ),
    };
  }
  return known[how];
}

let osiris;
let smoothLook;
let shown = null;
let finishFade = () => {};

// Gives a model of him, for the map and for pictures.
export function osirisModel(how) {
  smoothLook ??= wearDown(material("#ffffff", { vertexColors: true, flatShading: false }), { strength: 1 });
  const { smooth, rough, ground } = osirisLooking(how);
  const group = new Group();
  for (const [shape, look] of [
    [smooth, smoothLook],
    [rough, builtMaterial],
    [ground, builtMaterial],
  ]) {
    if (shape) {
      addMesh(shape, look, 0, 0, 0, 0, group);
    }
  }
  return group;
}

export function buildOsiris() {
  const { x, z } = OSIRIS_SPOT;
  osiris = new Group();
  osiris.position.set(x, 0.04, z);
  world.add(osiris);
  showOsiris(0);
}

export function showOsiris(how) {
  if (how === shown) {
    return;
  }
  const old = osiris.children.at(-1);
  // He fades as he wears and as he is mended. When he comes down with a crash, he is down.
  const fades = shown !== null && how !== "down" && old;
  shown = how;
  finishFade();
  osiris.clear();
  const next = osirisModel(how);
  if (fades) {
    osiris.add(old, next);
    finishFade = fadeInto(osiris, old, next, OSIRIS_SPOT.x);
  } else {
    osiris.add(next);
  }
}

// While they pull at him with ropes he leans, and then he goes, feet and all, and leaves his plinth behind. `lean` is
// from 0 to 1.
export function leanOsiris(lean) {
  const [figure] = osiris.children.at(-1).children;
  const angle = lean * 1.5;
  const off = Math.max(0, lean - 0.6) / 0.4;
  // He turns on the edge of the plinth, and not on the ground under it.
  figure.rotation.z = angle;
  figure.position.set(
    PLINTH_TOP * Math.sin(angle) - off * 0.5,
    PLINTH_TOP * (1 - Math.cos(angle)) - off * (PLINTH_TOP - 0.2),
    0,
  );
}
