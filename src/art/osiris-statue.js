// The great painted Osiris that stands outside Abydos in every game, whatever the city thinks of the pharaoh.
// He's the same figure as the golden one (tools/statues/gods.py), larger, in limestone with the colours of tomb paintings.
import { Box3, Color, Group, Mesh, Vector3 } from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { breakOnce } from "./break-once.js";
import { breakDown, chunkOf, drifts, plain, rubble } from "./breaking.js";
import { fadeInto } from "./fading.js";
import { unpackFigure } from "./gods.js";
import { LIMESTONE, SANDSTONE } from "./palette.js";
import { addMesh, box, builtMaterial, cylinder, material } from "./shapes.js";
import { world } from "./stage.js";
import { wearDown } from "./worn.js";
import { GODS_MODEL } from "../assets/gods-model.js";
import { riverZ } from "../map/geography.js";
import { OSIRIS_SPOT } from "../map/land-spots.js";
import { clearRubble, layRubble, outlineOf } from "../map/rubble.js";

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

function lyingIn(shape, x, y, z, turn, roll) {
  shape
    .rotateY(roll)
    .rotateX(Math.PI / 2)
    .rotateY(turn)
    .translate(x, y, z);
  return shape;
}

// Every way he can look while he stands, made when it is first needed. 0 is new, and 1 to 3 is wear.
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

// ---- Pulled over by an enemy. He breaks another way each time, and what lies there afterwards is one still shape.

const LEDGE = [0.54, 0.5]; // half the width and depth of the top of his plinth
const TOWARDS_THE_ROPES = [-Math.PI / 2];
// No stone of his may roll into the river or among the houses. If one does, he breaks in the next way instead.
const IN_REACH = new Box3(new Vector3(-4.7, -1, -2.2), new Vector3(1.5, 2, 1.9));
const TRIES = 6;
const SPREAD = 1.3;
const MOST_HEAPS = 3;
const heaps = new Map(); // by seed and wear

function fallOf(seed, worn) {
  const { smooth, rough } = osirisLooking(worn);
  const figure = plain((smooth ?? rough).clone()).translate(0, -PLINTH_TOP, -FEET);
  figure.computeBoundingBox();
  return breakOnce(figure, {
    seed,
    pieces: 15 + (seed % 9),
    raw: RAW,
    foot: PLINTH_TOP,
    ledge: LEDGE,
    ways: TOWARDS_THE_ROPES,
  });
}

// The heap he ends up as, and how many seconds after he begins to go he hits the ground.
function heapOf(seed, worn) {
  const key = seed + "," + worn;
  if (!heaps.has(key)) {
    if (heaps.size === MOST_HEAPS) {
      heaps.delete(heaps.keys().next().value);
    }
    let chosen = seed;
    let fall;
    let shape;
    do {
      fall = fallOf(chosen, worn);
      shape = fall.still();
      shape.computeBoundingBox();
    } while (!IN_REACH.containsBox(shape.boundingBox) && ++chosen < seed + TRIES);
    // His stones lie so far apart that an oval of the usual size leaves the outer ones out.
    const { x, z, long, wide } = outlineOf(shape, fall.side);
    const outline = { x, z: z + FEET, long: long * SPREAD, wide: wide * SPREAD, side: fall.side };
    heaps.set(key, { shape, lands: fall.landed, chosen, outline });
  }
  return heaps.get(key);
}

// People and cattle go round the stones.
function keepClear(seed, worn) {
  const { outline } = heapOf(seed, worn);
  const [x, z] = [OSIRIS_SPOT.x + outline.x, OSIRIS_SPOT.z + outline.z];
  const out = { x: 0, z: Math.sign(OSIRIS_SPOT.z - riverZ(OSIRIS_SPOT.x)) };
  layRubble("osiris", { ...outline, x, z, out, share: 1 });
}

const plinthOf = (worn) => osirisLooking(worn)[worn ? "ground" : "rough"];

function brokenOsiris(pieces, worn) {
  const group = new Group();
  pieces.position.z = FEET;
  group.add(pieces);
  addMesh(plinthOf(worn), builtMaterial, 0, 0, 0, 0, group);
  return group;
}

let osiris;
let smoothLook;
let shown = null;
let finishFade = () => {};

const paintedLook = () =>
  (smoothLook ??= wearDown(material("#ffffff", { vertexColors: true, flatShading: false }), { strength: 1 }));

/** Gives a model of him, for the map and for pictures. `how` is 0 to 3, or "down", with a seed and how worn he was before. */
export function osirisModel(how, seed = 1, worn = 0) {
  paintedLook();
  if (how === "down") {
    const heap = new Mesh(heapOf(seed, worn).shape, smoothLook);
    heap.castShadow = heap.receiveShadow = true;
    return brokenOsiris(heap, worn);
  }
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

let falling = null; // { fall, group } while he comes down

export function showOsiris(how, { seed, worn } = {}) {
  const name = how === "down" ? how + seed + "," + worn : how;
  if (name === shown || (falling && how === "down")) {
    return;
  }
  falling = null;
  clearRubble("osiris");
  if (how === "down") {
    keepClear(seed, worn);
  }
  const old = osiris.children.at(-1);
  // He fades as he wears and as he is mended. When he comes down with a crash, he is down.
  const fades = shown !== null && how !== "down" && old;
  shown = name;
  finishFade();
  osiris.clear();
  const next = osirisModel(how, seed, worn);
  if (fades) {
    osiris.add(old, next);
    finishFade = fadeInto(osiris, old, next, OSIRIS_SPOT.x);
  } else {
    osiris.add(next);
  }
}

// Everything that happens while they pull at him. `rock` is how far he leans before he goes, and `since` is how many seconds
// ago he went. Gives back where a place on him, this high above his feet, is now.
const LATEST = 2; // seconds after which it is too late to see him begin to fall
export function pullOsiris({ rock, since, seconds, seed, worn, high }) {
  if (since >= 0 && since < LATEST && !falling && typeof shown === "number") {
    const fall = fallOf(heapOf(seed, worn).chosen, worn);
    const pieces = fall.group(paintedLook());
    finishFade();
    osiris.clear();
    osiris.add(brokenOsiris(pieces, worn));
    falling = { fall, pieces };
    shown = "down" + seed + "," + worn;
  }
  if (falling) {
    const { fall, pieces } = falling;
    fall.step(seconds);
    if (fall.done) {
      falling = null;
      osiris.clear();
      osiris.add(osirisModel("down", seed, worn));
      keepClear(seed, worn);
    }
    const [first] = pieces.children; // until he lands they all move as one
    return new Vector3(0, high, 0).applyQuaternion(first.quaternion).add(first.position);
  }
  if (typeof shown === "number") {
    // He turns on the edge of the plinth, and not on the ground under it.
    const [figure] = osiris.children.at(-1).children;
    figure.rotation.z = rock;
    figure.position.set(PLINTH_TOP * Math.sin(rock), PLINTH_TOP * (1 - Math.cos(rock)), 0);
  }
  return new Vector3(-high * Math.sin(rock), PLINTH_TOP + high * Math.cos(rock), 0);
}

/** `lands` is how long he takes, from when he begins to go until he hits the ground, and `outline` where he lies then. */
export const osirisFall = (seed, worn) => heapOf(seed, worn);
