// The golden gods that stand outside the cities, each after a real statue. tools/statues makes the models.
import { BufferAttribute, BufferGeometry, Color } from "three";
import { decodeBytes, material } from "./shapes.js";
import { AMUN_MODEL } from "../assets/amun-model.js";
import { GODS_MODEL } from "../assets/gods-model.js";

const PLINTH_TOP = 0.2;
const CLEAN = new Color("#ffffff");
const IN_THE_FOLDS = new Color("#6b3a10");

// `size` is how big a god is in the game, and `middle` is what part of him stands over the middle of the plinth.
// Amun's feet are far apart, so his middle is a little in front of his standing leg.
const MODELS = { ...GODS_MODEL, wst: { ...AMUN_MODEL, size: 0.078, middle: 1.75 } };

// Unpacks a figure made by tools/statues, standing with its feet at `floor`. `folds` is the colour of the dirt in them.
// `part(from, to)` gives some of its triangles, and `depth` is how much room the feet need.
export function unpackFigure(model, floor, folds) {
  const packed = new Uint16Array(decodeBytes(model.p).buffer);
  const normals = new Int8Array(decodeBytes(model.n).buffer);
  const shades = decodeBytes(model.c);
  const corners = new Uint16Array(decodeBytes(model.i).buffer);
  const positions = new Float32Array(packed.length);
  const colours = new Float32Array(packed.length);
  const colour = new Color();
  let depth = 0;
  // The whole map is drawn mirrored, so they are turned the other way round here. Then each thing is in the right hand.
  for (let i = 0; i < packed.length; i += 3) {
    const [x, y, z] = [0, 1, 2].map((axis) => packed[i + axis] * model.s + model.lo[axis]);
    positions.set([-x * model.size, floor + y * model.size, (z - model.middle) * model.size], i);
    normals[i] = -normals[i];
    colour.lerpColors(folds, CLEAN, shades[i / 3] / 255).toArray(colours, i);
    if (y < 1) {
      depth = Math.max(depth, 2 * Math.abs(positions[i + 2]));
    }
  }
  for (let i = 0; i < corners.length; i += 3) {
    [corners[i], corners[i + 1]] = [corners[i + 1], corners[i]];
  }
  const part = (from, to) => {
    const shape = new BufferGeometry();
    shape.setAttribute("position", new BufferAttribute(positions, 3));
    shape.setAttribute("normal", new BufferAttribute(normals, 3, true));
    shape.setAttribute("color", new BufferAttribute(colours, 3));
    shape.setIndex(new BufferAttribute(corners.slice(from, to), 1));
    return shape;
  };
  return { part, depth };
}

// The body, the head, and the broken neck that shows once the head is gone. The feet are on top of the plinth.
export function godShapes(cityId) {
  const model = MODELS[cityId];
  const { part, depth } = unpackFigure(model, PLINTH_TOP, IN_THE_FOLDS);
  return { body: part(0, model.broken), neck: part(model.broken, model.head), head: part(model.head), depth };
}

// Gold over pale stone, like the big statues of the time. The stone shows where somebody has been hacked.
export const brokenStoneLook = material("#efe0c2");

export const goldenLook = material("#ffc845", {
  vertexColors: true,
  flatShading: false,
  metalness: 0.35,
  roughness: 0.36,
  emissive: "#5a3a00",
  emissiveIntensity: 0.45,
});
