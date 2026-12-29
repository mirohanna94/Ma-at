// The high wall that the builders' guild puts round a city: as thick as a street, twice as high as the old one, laid in
// lengths with towers between them. Drawn after the brick walls that still stand at el-Kab and el-Hiba.
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { CITY_LOOKS, HALF_DEPTH, HALF_WIDTH } from "./city-buildings.js";
import { cornice, LIMEWASH, sloping } from "./city-parts.js";
import { box } from "./shapes.js";
import { aged } from "./worn.js";

const THICK = 0.36;
const LEAN = 0.05;
const TOWER = 0.46;
const GATE_HALF = 0.62; // the old gate stays, between two new towers
const HEIGHTS = [0.8, 0.84, 0.92, 1, 1.06]; // by how rich the city is
const PATH = "#c08f58";

export function highWallShape(cityId) {
  const { wall, wealth } = CITY_LOOKS[cityId];
  const tall = HEIGHTS[wealth - 1];
  const parts = [];
  const stretch = (fromX, fromZ, toX, toZ, outX, outZ) => {
    const across = fromZ === toZ;
    const long = Math.abs(across ? toX - fromX : toZ - fromZ);
    const [x, z] = [(fromX + toX) / 2, (fromZ + toZ) / 2];
    const size = (width, height, depth) => (across ? [width, height, depth] : [depth, height, width]);
    parts.push(
      sloping(...size(long, tall, THICK), LEAN, wall, x, 0, z),
      box(...size(long, 0.05, THICK - 0.062), LIMEWASH, x, tall * 0.8, z),
      box(...size(long, 0.02, THICK - 0.13), PATH, x, tall, z),
    );
    // Rounded teeth along the outer edge, and none on the inside, where people come up.
    const teeth = Math.round(long / 0.19);
    for (let i = 0; i < teeth; i++) {
      const along = ((i + 0.5) / teeth - 0.5) * long;
      parts.push(
        sloping(
          ...size(0.12, 0.13, 0.07),
          0.022,
          wall,
          x + (across ? along : outX * 0.09),
          tall,
          z + (across ? outZ * 0.09 : along),
        ),
      );
    }
  };
  const tower = (x, z, size = TOWER, more = 0.24) => {
    const top = tall + more;
    parts.push(
      sloping(size, top, size, LEAN, wall, x, 0, z),
      ...cornice(size - LEAN * 2, size - LEAN * 2, LIMEWASH, x, top, z, 0.05),
    );
    for (const [sideX, sideZ] of [
      [-1, -1],
      [-1, 1],
      [1, -1],
      [1, 1],
      [0, 1],
      [0, -1],
      [1, 0],
      [-1, 0],
    ]) {
      const out = size / 2 - LEAN - 0.03;
      parts.push(sloping(0.09, 0.11, 0.09, 0.016, wall, x + sideX * out, top + 0.06, z + sideZ * out));
    }
  };
  const [wide, deep] = [HALF_WIDTH, HALF_DEPTH];
  stretch(-wide, -deep, wide, -deep, 0, -1);
  for (const side of [-1, 1]) {
    stretch(side * wide, -deep, side * wide, deep, side, 0);
    stretch(side * GATE_HALF, deep, side * wide, deep, 0, 1);
    tower(side * wide, -deep);
    tower(side * wide, 0, TOWER - 0.06, 0.14);
    tower(side * wide, deep);
    tower(side * GATE_HALF, -deep, TOWER - 0.06, 0.14);
    tower(side * (GATE_HALF + 0.12), deep, TOWER - 0.04, 0.34);
  }
  return aged(mergeGeometries(parts));
}
