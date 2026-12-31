// The pyramids, old and new.
import { BufferAttribute, BufferGeometry, Color, ConeGeometry } from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { drifts, hills, plain } from "./breaking.js";
import { blocksOf, COURSE, cutStone } from "./cut-stone.js";
import { addMesh, box, material } from "./shapes.js";
import { GIZA_SHIFT, riverZ, WIDER } from "../map/geography.js";

export const goldLook = material("#ffc23a", {
  roughness: 0.38,
  metalness: 0.25,
  emissive: "#8a5200",
  emissiveIntensity: 0.55,
});

export const GIZA_Z = riverZ(-11 + GIZA_SHIFT) - WIDER;

function steppedPyramid(width, steps) {
  return mergeGeometries(
    Array.from({ length: steps }, (_, i) => {
      const wide = width * (1 - i / steps);
      return box(wide, COURSE, wide, i % 2 ? CASING : "#e9d8b4", 0, COURSE * i, 0);
    }),
  );
}

const CASING = "#f3e7cc";
const CORE = "#d2b17c";

// The same number from 0 to 1 every time for the same place.
function chanceAt(x, y, z = 0) {
  const value = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453;
  return value - Math.floor(value);
}

/**
 * A pyramid in its smooth white casing, block by block. The lowest `baseRows` are of `baseColour`. `lost` says how likely it is
 * that a block of the casing has gone, from 0 to 1, for a height from 0 at the foot to 1 at the top. Where it has, the steps
 * behind it are seen. Blocks go in patches, and those at the corners first.
 */
export function smoothPyramid(height, width, baseColour, baseRows = 0, lost = () => 0, seed = 1) {
  const rows = Math.ceil((height * 0.885) / COURSE);
  const places = [];
  const colours = [];
  const colour = new Color();
  const half = (y) => (width / 2) * (1 - y / height);
  // Each side is made as the one that looks along +z, and then turned round to its own place.
  const triangles = (turns, shade, ...corners) => {
    colour.set(shade);
    for (let [x, y, z] of corners) {
      for (let i = 0; i < turns; i++) {
        [x, z] = [z, -x];
      }
      places.push(x, y, z);
      colours.push(colour.r, colour.g, colour.b);
    }
  };
  const flat = (turns, shade, a, b, c, d) => triangles(turns, shade, a, b, c, a, c, d);
  for (let row = 0; row < rows; row++) {
    const low = row * COURSE;
    const high = low + COURSE;
    const [out, back] = [half(low), half(high)];
    const shade = row < baseRows ? baseColour : CASING;
    const risk = lost(row / rows);
    const { length, shift } = blocksOf(row);
    for (let turns = 0; turns < 4; turns++) {
      // The blocks are counted along x or z on the model, which runs the other way on two of the sides.
      const way = turns === 0 || turns === 3 ? 1 : -1;
      const meets = [];
      for (let n = Math.ceil(-back / length + shift); (n - shift) * length < back; n++) {
        const u = (n - shift) * length * way;
        if (Math.abs(u) < back - 0.04) {
          meets.push(u);
        }
      }
      meets.sort((one, next) => one - next);
      const count = meets.length + 1;
      const gone = Array.from({ length: count }, (_, i) => {
        // Both sides have to agree about the block at their corner.
        const corner = i === 0 ? turns + 3 : i === count - 1 ? turns : -1;
        if (corner >= 0) {
          const both = i === 0 && count === 1 ? 0 : 1.5;
          return risk > 0 && chanceAt(corner % 4, row, seed) < risk * both;
        }
        const patch =
          hills(meets[i] * 1.3 + turns * 5, low * 2.1, seed) * 0.7 + chanceAt(i, row, turns + seed) * 0.3;
        return patch < risk;
      });
      const at = (i, y) => (i === 0 ? -half(y) : i === count ? half(y) : meets[i - 1]);
      for (let from = 0, to; from < count; from = to) {
        for (to = from + 1; to < count && gone[to] === gone[from]; to++);
        const [left, right, leftUp, rightUp] = [at(from, low), at(to, low), at(from, high), at(to, high)];
        if (!gone[from]) {
          flat(
            turns,
            shade,
            [left, low, out],
            [right, low, out],
            [rightUp, high, back],
            [leftUp, high, back],
          );
          continue;
        }
        flat(
          turns,
          CORE,
          [leftUp, low, back],
          [rightUp, low, back],
          [rightUp, high, back],
          [leftUp, high, back],
        );
        flat(turns, CORE, [left, low, out], [right, low, out], [rightUp, low, back], [leftUp, low, back]);
        if (from > 0) {
          triangles(turns, shade, [left, low, out], [left, low, back], [left, high, back]);
        }
        if (to < count) {
          triangles(turns, shade, [right, low, back], [right, low, out], [right, high, back]);
        }
      }
    }
  }
  const [top, edge] = [rows * COURSE, half(rows * COURSE)];
  flat(0, CORE, [-edge, top, edge], [edge, top, edge], [edge, top, -edge], [-edge, top, -edge]);
  const shape = new BufferGeometry();
  shape.setAttribute("position", new BufferAttribute(new Float32Array(places), 3));
  shape.setAttribute("color", new BufferAttribute(new Float32Array(colours), 3));
  shape.computeVertexNormals();
  return shape;
}

export function goldTip(height, width) {
  const shape = new ConeGeometry((width / Math.SQRT2) * 0.13, height * 0.13, 4);
  shape.rotateY(Math.PI / 4);
  shape.translate(0, height * 0.937, 0);
  return shape;
}

// The court round a pyramid, paved with limestone, and sand that has blown against its foot.
function surroundings(width, seed) {
  const court = [box(width + 0.7, 0.05, width + 0.7, "#e6d5b0", 0, -0.02, 0)];
  const heaps = Array.from({ length: 7 }, (_, i) => {
    const along = (chanceAt(i, seed) - 0.5) * width * 0.6;
    const long = 0.45 + chanceAt(i, seed, 1) * 0.6;
    const high = 0.07 + chanceAt(i, seed, 2) * 0.05;
    const side = [0, 1, 3, 0, 2, 1, 3][i];
    const away = width / 2 - 0.02;
    const [x, z] = [
      [along, away],
      [away, along],
      [along, -away],
      [-away, along],
    ][side];
    return side % 2 ? [x, z, 0.42, high, long] : [x, z, long, high, 0.42];
  });
  return mergeGeometries([...court, ...drifts(heaps)].map(plain));
}

function addPyramid(height, width, x, z, { baseColour, baseRows, lost, seed }) {
  x += GIZA_SHIFT;
  const shape = smoothPyramid(height, width, baseColour, baseRows, lost, seed);
  addMesh(mergeGeometries([shape, surroundings(width, seed)].map(plain)), cutStone, x, 0.05, z, 0.02);
  addMesh(goldTip(height, width), goldLook, x, 0.05, z, 0.02);
}

const GRANITE = "#b56a50";

export function buildPyramids() {
  // They are fifteen hundred years old when the game begins. The casing is whole but for a few blocks.
  addPyramid(3.5, 5, -12.6, GIZA_Z - 10, { seed: 3, lost: (up) => 0.17 - up * 0.05 });
  addPyramid(3.3, 4.7, -7, GIZA_Z - 11.2, {
    baseColour: GRANITE,
    baseRows: 2,
    seed: 8,
    lost: (up) => (up > 0.07 ? 0.15 : 0),
  });
  addPyramid(1.75, 2.6, -2.7, GIZA_Z - 11.2, {
    baseColour: GRANITE,
    baseRows: 5,
    seed: 5,
    lost: (up) => (up > 0.32 ? 0.13 : 0),
  });
  for (let i = 0; i < 3; i++) {
    addMesh(steppedPyramid(0.75, 5), cutStone, -3.7 + GIZA_SHIFT + i * 0.95, 0.05, GIZA_Z - 9.2, 0.02);
  }
}
