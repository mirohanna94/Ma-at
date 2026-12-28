// The boats of the Nile. The wooden one follows the model boats from the tomb of Meketre in New York: a round hull with
// high ends, a cabin of matting, one mast with a square sail, and a steering oar. The small one is bundles of papyrus.
import {
  BufferAttribute,
  BufferGeometry,
  Color,
  CylinderGeometry,
  PlaneGeometry,
  SphereGeometry,
} from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { paint } from "./paint.js";

const PLANKS = ["#8a5c38", "#7d5231", "#94663f", "#80543a"];
const DECK = "#a98254";
const SPAR = "#6b4427";
const LINEN = "#d9c9a4";
const SEAM = "#c3b088";
const MAT = "#b08f58";
const MAT_EDGE = "#8a6a3c";
const REED = ["#a99a5c", "#9a8c50", "#b5a566"];
const ROPE = "#6f5a34";

function shapeOf(places, colours) {
  const shape = new BufferGeometry();
  shape.setAttribute("position", new BufferAttribute(new Float32Array(places), 3));
  shape.setAttribute("color", new BufferAttribute(new Float32Array(colours), 3));
  shape.computeVertexNormals();
  return shape;
}

// A hull from cross-sections: `beam` and `foot` and `rim` say how wide, how low and how high it is at each place along it.
function hull({ from, to, steps, beam, foot, rim, colourAt, deck }) {
  const places = [];
  const colours = [];
  const strakes = 5;
  const section = (step) => {
    const part = step / steps;
    const z = from + (to - from) * part;
    const wide = beam(part);
    const low = foot(part);
    const high = rim(part);
    return Array.from({ length: strakes + 1 }, (_, i) => {
      const angle = (i / strakes) * (Math.PI / 2);
      return [Math.sin(angle) * wide, high - (high - low) * Math.cos(angle), z];
    });
  };
  const face = (corners, colour) => {
    for (const corner of corners) {
      places.push(...corner);
      colours.push(colour.r, colour.g, colour.b);
    }
  };
  const mirrored = ([x, y, z]) => [-x, y, z];
  for (let step = 0; step < steps; step++) {
    const here = section(step);
    const next = section(step + 1);
    for (let i = 0; i < strakes; i++) {
      const colour = new Color(colourAt(i, step));
      const right = [here[i], here[i + 1], next[i + 1], here[i], next[i + 1], next[i]];
      face(right, colour);
      face(right.map(mirrored).toReversed(), colour);
    }
    const top = [here[strakes], next[strakes]].map(([x, y, z]) => [x * 0.93, y - deck.sink, z]);
    const planks = new Color(step % 2 ? deck.colour : deck.other);
    face([top[0], mirrored(top[0]), top[1], mirrored(top[0]), mirrored(top[1]), top[1]], planks);
  }
  return shapeOf(places, colours);
}

const bar = (thick, long, colour, sides = 6) =>
  paint(new CylinderGeometry(thick, thick, long, sides), colour);

// A square sail full of wind, sewn from strips of linen, on its two yards.
function sail() {
  const width = 1.9;
  const height = 2.2;
  const cloth = new PlaneGeometry(width, height, 8, 6);
  const place = cloth.attributes.position;
  for (let i = 0; i < place.count; i++) {
    const across = place.getX(i) / width;
    const up = place.getY(i) / height;
    place.setZ(i, 0.42 * Math.cos(across * Math.PI) * Math.cos(up * Math.PI * 0.9));
  }
  const flat = paint(cloth, LINEN);
  const colour = flat.attributes.color;
  const seam = new Color(SEAM);
  for (let i = 0; i < colour.count; i++) {
    if (Math.floor(i / 6) % 2) {
      colour.setXYZ(i, seam.r, seam.g, seam.b);
    }
  }
  const back = flat.clone();
  const order = back.attributes.position;
  for (let i = 0; i < order.count; i += 3) {
    const first = [order.getX(i), order.getY(i), order.getZ(i)];
    order.setXYZ(i, order.getX(i + 1), order.getY(i + 1), order.getZ(i + 1));
    order.setXYZ(i + 1, ...first);
  }
  back.translate(0, 0, -0.012);
  return [
    flat,
    back,
    ...[-1, 1].map((end) =>
      bar(0.035, width + 0.3, SPAR)
        .rotateZ(Math.PI / 2)
        .translate(0, (end * height) / 2, 0),
    ),
  ];
}

export function woodenBoat() {
  const middle = (part) => 2 * part - 1;
  const rim = (part) => 0.62 + 0.72 * Math.abs(middle(part)) ** 3.2;
  const parts = [
    hull({
      from: -1.95,
      to: 1.95,
      steps: 14,
      beam: (part) => 0.6 * Math.max(0.03, 1 - Math.abs(middle(part)) ** 2.4),
      foot: (part) => 0.02 + 1.12 * Math.abs(middle(part)) ** 3,
      rim,
      colourAt: (strake, step) =>
        strake === 4 ? "#5e3c24" : PLANKS[(strake * 3 + Math.floor(step / 3)) % 4],
      deck: { sink: 0.05, colour: DECK, other: "#9d774b" },
    }),
    // The cabin of matting, behind the mast.
    paint(new CylinderGeometry(0.36, 0.36, 0.95, 10, 1, false, 0, Math.PI), MAT)
      .rotateZ(Math.PI / 2)
      .rotateY(Math.PI / 2)
      .translate(0, 0.72, -0.78),
    ...[-0.45, 0, 0.45].map((z) =>
      paint(new CylinderGeometry(0.375, 0.375, 0.04, 10, 1, false, 0, Math.PI), MAT_EDGE)
        .rotateZ(Math.PI / 2)
        .rotateY(Math.PI / 2)
        .translate(0, 0.72, -0.78 + z),
    ),
    bar(0.05, 3.5, SPAR, 7).translate(0, 2.2, 0.42),
    ...sail().map((shape) => shape.translate(0, 2.55, 0.52)),
    // Ropes to both ends.
    ...[-1, 1].map((end) =>
      bar(0.012, end > 0 ? 3.05 : 3.6, ROPE, 4)
        .rotateX(end > 0 ? -0.46 : 0.68)
        .translate(0, 2.55, end > 0 ? 1.1 : -0.68),
    ),
    // The steering oar and its post.
    bar(0.035, 0.75, SPAR).translate(0.2, 1.05, -1.42),
    bar(0.03, 1.9, SPAR).rotateX(0.95).translate(0.27, 0.95, -1.75),
    paint(new SphereGeometry(0.12, 6, 5), "#5e3c24")
      .scale(0.25, 2.2, 1)
      .rotateX(0.95)
      .translate(0.27, 0.32, -2.6),
  ];
  // It rides high enough that its side still shows above the water when it is drawn small.
  return mergeGeometries(parts).translate(0, 0.18, 0);
}

// Long, low and tied every hand's breadth, with both ends curling up.
export function reedBoat() {
  const middle = (part) => 2 * part - 1;
  const parts = [
    hull({
      from: -0.62,
      to: 0.62,
      steps: 16,
      beam: (part) => 0.15 * Math.max(0.12, 1 - Math.abs(middle(part)) ** 2.6),
      foot: (part) => -0.05 + 0.24 * Math.abs(middle(part)) ** 3.4,
      rim: (part) => 0.075 + 0.23 * Math.abs(middle(part)) ** 3.4,
      colourAt: (strake, step) => (step % 3 === 2 ? "#8b7c45" : REED[(strake + step) % 3]),
      deck: { sink: 0.012, colour: "#a5965a", other: "#998a50" },
    }),
  ];
  return mergeGeometries(parts);
}
