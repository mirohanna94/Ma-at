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

// What is left when people who are no stonecutters have been at a god with axes, stones and ropes. A crowd and an enemy do
// it alike, and it comes out differently each time: he still stands but is battered all over, or he lies beside his plinth,
// or he is in pieces. There is no clean cut anywhere, and the gold has been pulled off in strips.
export const BROKEN_LOOKS = ["toppled", "battered", "pieces"];

export function tornGod(cityId, look) {
  const model = MODELS[cityId];
  const { part } = unpackFigure(model, 0, IN_THE_FOLDS);
  const figure = mergeGeometries([part(0, model.broken), part(model.head)].map(plain));
  figure.computeBoundingBox();
  const height = figure.boundingBox.max.y;
  const seed = cityId.charCodeAt(0) % 9;
  const how = { seed, jag: 0.2, dent: 0.03, bare: 0, grain: 4, raw: RAW_STONE };
  const standing = (low, high, more) =>
    breakDown(figure, { ...how, level: height, low, high, keep: -1, ...more });
  const gold = [];
  const stone = [];
  const add = (shape, cut, number, bare, place) => {
    const stripped = strip(shape, cut, seed + number, bare);
    for (const [name, list] of Object.entries({ gold, stone })) {
      place(stripped[name]);
      list.push(stripped[name]);
    }
  };
  const onPlinth = (shape) => shape.translate(0, PLINTH_TOP, 0);
  // Lays a piece on the ground. `turn` is which way it points, and [x, z] is where its middle is.
  const lay = (from, to, number, turn, x, z) => {
    const chunk = chunkOf(figure, height, from, to, { ...how, jag: 0.12, seed: seed + number });
    chunk.rotateY(0.6).rotateZ(-Math.PI / 2 + 0.07);
    chunk.rotateY(turn);
    chunk.computeBoundingBox();
    const down = -chunk.boundingBox.min.y - 0.02;
    add(chunk, null, number, 0.53, (shape) => shape.translate(x, down, z));
  };
  if (look === "battered") {
    const { shape, cut } = standing(1.3, 1.3, { dent: 0.018 });
    throwMud(batterFace(shape, height), seed);
    add(shape, cut, 0, 0.47, onPlinth);
  } else if (look === "toppled") {
    const { shape, cut } = standing(0.06, 0.14, { jag: 0.1 });
    add(shape, cut, 0, 0.5, onPlinth);
    const far = 0.3 + height / 2;
    lay(0.1, 1.03, 3, -0.45, Math.cos(0.45) * far, Math.sin(0.45) * far);
  } else {
    const { shape, cut } = standing(0.24, 0.42, {});
    add(shape, cut, 0, 0.5, onPlinth);
    lay(0.36, 0.7, 4, -0.5, 0.52, 0.3);
    lay(0.72, 1.03, 7, 2.3, -0.42, 0.46);
  }
  return { gold: mergeGeometries(gold), stone: mergeGeometries(stone) };
}

// Stones and hammers have been at the front of the head, so there is no nose and no smile left.
function batterFace(shape, height) {
  const { position } = shape.attributes;
  for (let i = 0; i < position.count; i++) {
    const [x, y, z] = [position.getX(i), position.getY(i), position.getZ(i)];
    const near = Math.min(1, Math.max(0, (y / height - 0.68) * 8));
    const blow = Math.max(0, hills(x * 11, y * 11, 3) - 0.25) * 1.33 * near;
    position.setXYZ(i, x * (1 - blow * 0.12), y, z - Math.max(0, z) * blow * 0.55);
  }
  shape.computeVertexNormals();
  return shape;
}

const MUD = new Color("#4a3320");

function throwMud(shape, seed) {
  const { position, color } = shape.attributes;
  const shade = new Color();
  for (let i = 0; i < position.count; i++) {
    const splash = hills(position.getX(i) * 11 + 3, position.getY(i) * 9, seed + 12);
    shade.fromBufferAttribute(color, i).lerp(MUD, Math.min(0.9, Math.max(0, (splash - 0.6) * 7)));
    color.setXYZ(i, shade.r, shade.g, shade.b);
  }
}

const RAW_STONE = new Color("#d9c7a2");

// Takes the gold off in patches: the lower `bare` is, the more of it. What is under it is pale.
function strip(shape, cut, seed, bare) {
  const { position, color } = shape.attributes;
  const sides = { gold: [[], []], stone: [[], []] };
  for (let i = 0; i < position.count; i += 3) {
    const [x, y, z] = ["getX", "getY", "getZ"].map(
      (get) => (position[get](i) + position[get](i + 1) + position[get](i + 2)) / 3,
    );
    const taken = (hills((x + z) * 7, y * 3.4, seed) + hills(x * 15 - z * 9, y * 12, seed + 1) * 0.5) / 1.5;
    const side = cut?.[i / 3] || taken > bare ? sides.stone : sides.gold;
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
