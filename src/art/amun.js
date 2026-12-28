// The golden Amun at Thebes, after a real gold statue of about 945-721 BC. tools/statues/amun.py makes the model.
import { BufferAttribute, BufferGeometry, Color } from "three";
import { decodeBytes, material } from "./shapes.js";
import { AMUN_MODEL } from "../assets/amun-model.js";

const SIZE = 0.078;
const PLINTH_TOP = 0.2;
// His feet are far apart, so his middle is a little in front of his standing leg.
const MIDDLE = 1.75;
const CLEAN = new Color("#ffffff");
const IN_THE_FOLDS = new Color("#6b3a10");

// The body, the head, and the broken neck that shows once the head is gone. He stands on top of the plinth.
export function amunShapes() {
  const packed = new Uint16Array(decodeBytes(AMUN_MODEL.p).buffer);
  const normals = new Int8Array(decodeBytes(AMUN_MODEL.n).buffer);
  const shades = decodeBytes(AMUN_MODEL.c);
  const corners = new Uint16Array(decodeBytes(AMUN_MODEL.i).buffer);
  const positions = new Float32Array(packed.length);
  const colours = new Float32Array(packed.length);
  const colour = new Color();
  // The whole map is drawn mirrored, so he is turned the other way round here. Then the sword is in his right hand.
  for (let i = 0; i < packed.length; i += 3) {
    const [x, y, z] = [0, 1, 2].map((axis) => packed[i + axis] * AMUN_MODEL.s + AMUN_MODEL.lo[axis]);
    positions.set([-x * SIZE, PLINTH_TOP + y * SIZE, (z - MIDDLE) * SIZE], i);
    normals[i] = -normals[i];
    colour.lerpColors(IN_THE_FOLDS, CLEAN, shades[i / 3] / 255).toArray(colours, i);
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
  return {
    body: part(0, AMUN_MODEL.broken),
    neck: part(AMUN_MODEL.broken, AMUN_MODEL.head),
    head: part(AMUN_MODEL.head),
  };
}

// Gold over pale stone, like the big statues of the time. The stone shows where he has been hacked.
export function brokenStoneLook() {
  return material("#efe0c2");
}

export function amunLook() {
  return material("#ffc845", {
    vertexColors: true,
    flatShading: false,
    metalness: 0.35,
    roughness: 0.36,
    emissive: "#5a3a00",
    emissiveIntensity: 0.45,
  });
}
