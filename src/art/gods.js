// The golden gods that stand outside the cities, each after a real statue. tools/statues makes the models.
import { BufferAttribute, BufferGeometry, Color } from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { breakDown, chunkOf, hills, plain } from "./breaking.js";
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

// What is left when people who are no stonecutters have been at a god with axes: no clean cut anywhere, the gold pulled off
// in strips as high as they could reach, and the head lying where it fell. `headGone` is for a crowd that has sold it.
export function tornGod(cityId, headGone) {
  const model = MODELS[cityId];
  const { part } = unpackFigure(model, 0, IN_THE_FOLDS);
  const figure = mergeGeometries([part(0, model.broken), part(model.head)].map(plain));
  const headShape = part(model.head);
  headShape.computeBoundingBox();
  figure.computeBoundingBox();
  const height = figure.boundingBox.max.y;
  // Only the corners that the head really uses tell where the neck is.
  const at = headShape.attributes.position;
  let neck = height;
  for (const corner of headShape.index.array) {
    neck = Math.min(neck, at.getY(corner));
  }
  neck = Math.min(neck / height, 0.86);
  const how = { seed: cityId.charCodeAt(0) % 9, jag: 0.2, dent: 0.03, bare: 0, grain: 4, raw: RAW_STONE };
  const body = breakDown(figure, { ...how, level: height, low: neck - 0.2, high: neck + 0.03, keep: -1 });
  const { gold, stone } = strip(body.shape, body.cut, how.seed);
  const shapes = { gold: gold.translate(0, PLINTH_TOP, 0), stone: [stone.translate(0, PLINTH_TOP, 0)] };
  if (!headGone) {
    const head = chunkOf(figure, height, neck, 1.02, { ...how, seed: how.seed + 4 });
    const lying = strip(head, null, how.seed + 2);
    for (const shape of [lying.gold, lying.stone]) {
      shape.rotateZ(1.9).rotateY(0.7).translate(0.4, 0.09, 0.36);
    }
    shapes.gold = mergeGeometries([shapes.gold, lying.gold]);
    shapes.stone.push(lying.stone);
  }
  return { gold: shapes.gold, stone: mergeGeometries(shapes.stone) };
}

const RAW_STONE = new Color("#d9c7a2");

// Takes the gold off in patches. What is under it is pale, and a little lower.
function strip(shape, cut, seed) {
  const { position, color } = shape.attributes;
  const sides = { gold: [[], []], stone: [[], []] };
  for (let i = 0; i < position.count; i += 3) {
    const [x, y, z] = ["getX", "getY", "getZ"].map(
      (get) => (position[get](i) + position[get](i + 1) + position[get](i + 2)) / 3,
    );
    const taken = (hills((x + z) * 7, y * 3.4, seed) + hills(x * 15 - z * 9, y * 12, seed + 1) * 0.5) / 1.5;
    const side = cut?.[i / 3] || taken > 0.53 ? sides.stone : sides.gold;
    for (let k = i; k < i + 3; k++) {
      side[0].push(position.getX(k), position.getY(k), position.getZ(k));
      side[1].push(color.getX(k), color.getY(k), color.getZ(k));
    }
  }
  return Object.fromEntries(
    Object.entries(sides).map(([name, [places, colours]]) => {
      const part = new BufferGeometry();
      part.setAttribute("position", new BufferAttribute(new Float32Array(places), 3));
      part.setAttribute("color", new BufferAttribute(new Float32Array(colours), 3));
      part.computeVertexNormals();
      return [name, part];
    }),
  );
}

// Gold over pale stone, like the big statues of the time. The stone shows where somebody has pulled the gold off.
export const brokenStoneLook = material("#e6d6b4", { vertexColors: true });

export const goldenLook = material("#ffc845", {
  vertexColors: true,
  flatShading: false,
  metalness: 0.35,
  roughness: 0.36,
  emissive: "#5a3a00",
  emissiveIntensity: 0.45,
});
