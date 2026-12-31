// Where a canal, a channel or an arm leaves the Nile. It lies on the land, higher than the river, so between the two there is a
// mouth: the banks curve away to both sides until they are the banks of the river, the water widens and runs down with them,
// and its colour goes over into the river's own a little way out. Only how it's drawn: the lines themselves stay as they are.
import { BufferGeometry, Color, DoubleSide, Float32BufferAttribute, Mesh } from "three";
import { material } from "./shapes.js";
import { world } from "./stage.js";
import { wearDown } from "./worn.js";
import { lerp } from "../lib/maths.js";
import { AT_RIVER, axisOf, currentAt, opensTo, smooth } from "../map/mouth-lines.js";

const ROWS = 46;
const ACROSS = 17;
export const MOUTH_WATER = 0.106; // how high such water lies on the land
// How high the bank of the river is this far from its edge (buildBanks in water.js).
const BANK = [
  [-0.06, -0.27],
  [0.07, -0.12],
  [0.2, 0.03],
  [0.33, 0.085],
];
function bankHeight(past) {
  const i = BANK.findIndex(([far]) => past < far);
  if (i < 1) {
    return i ? BANK.at(-1)[1] : BANK[0][1];
  }
  const [[from, low], [to, high]] = [BANK[i - 1], BANK[i]];
  return lerp(low, high, (past - from) / (to - from));
}

// `turned` is for a grid that goes the other way across, so that its upper side is still the one that takes the light.
function grid(rows, across, each, turned = false) {
  const [places, colours, shores, currents, order] = [[], [], [], [], []];
  for (let i = 0; i < rows; i++) {
    for (let j = 0; j < across; j++) {
      const {
        place,
        colour,
        shore = [0, 0, 0],
        current = [0, 0, 0, 1],
      } = each(i / (rows - 1), j / (across - 1));
      places.push(...place);
      colours.push(...colour);
      shores.push(...shore);
      currents.push(...current);
      if (i && j) {
        const at = i * across + j;
        const [a, b, c, d] = [at - across - 1, at - 1, at - across, at];
        order.push(...(turned ? [a, c, b, c, d, b] : [a, b, c, c, b, d]));
      }
    }
  }
  const shape = new BufferGeometry();
  shape.setAttribute("position", new Float32BufferAttribute(places, 3));
  shape.setAttribute("color", new Float32BufferAttribute(colours, 4));
  shape.setAttribute("shore", new Float32BufferAttribute(shores, 3));
  shape.setAttribute("current", new Float32BufferAttribute(currents, 4));
  const upwards = places.map((_, i) => (i % 3 === 1 ? 1 : 0));
  shape.setAttribute("normal", new Float32BufferAttribute(upwards, 3));
  shape.setIndex(order);
  return shape;
}

let mudLook;
const MUD = new Color("#8f7546");
const DRY = new Color("#a5835a");
const WET = new Color("#5f4a30");
const mixed = new Color();

/** The water and the two banks of mud where such a line leaves the river: `half` is how wide its water is further on, `edge` how
 * much further the mud reaches, `look` its water, and `at` what it leaves (mouth-lines.js). `along` tells how far along its line it is, this far from the edge. */
export function makeMouth(line, { half, edge = 0.13, look, at = AT_RIVER, along = (past) => past }) {
  const { past: pastEdge, join, out: reach, arm, bends = 0 } = at;
  const straight = axisOf(line, at);
  // Out in the river its middle bends up the river, where its water comes from.
  const middle = (past) => {
    const { x, z } = straight(past);
    return [x + bends * Math.max(0, -past) ** 2, z];
  };
  const axis = (past) => {
    const [x, z] = middle(past);
    return { x, z, side: straight(past).side };
  };
  const water = grid(ROWS, ACROSS, (down, over) => {
    const past = lerp(join + 0.02, -reach, down);
    const { x, z, side } = axis(past);
    const wide = opensTo(past, half, at);
    const way = over * 2 - 1;
    const place = [x + side[0] * way * wide, z + side[1] * way * wide];
    const here = pastEdge(place);
    // It follows the bank down, and lies just above the river where it's in it.
    const high = arm ? MOUTH_WATER + 0.0015 : Math.max(-0.1, Math.min(MOUTH_WATER, bankHeight(here) + 0.045));
    const out = arm ? smooth(0.02, -0.14, here) : smooth(0.12, -0.25, here);
    const clear = 1 - (arm ? smooth(-reach * 0.1, -reach * 0.95, here) : smooth(-0.45, -reach * 0.95, here));
    // None of it comes up on the bank beside the mouth.
    const onBank = arm ? 0 : smooth(0.05, -0.15, past) * smooth(0, 0.1, here);
    const sides = (1 - out * smooth(0.4, 1, Math.abs(way))) * (1 - onBank);
    // Out there is no shore any more, and so no foam, and it's as deep as the river.
    const deep = wide + (arm ? smooth(0.12, -0.12, here) * 0.2 : smooth(0.14, -0.6, here) * 1.7);
    return {
      place: [place[0], high, place[1]],
      colour: [1, 1, 1, clear * sides],
      shore: [way * wide, deep, 0],
      // Its waves draw together as they come in from the river.
      current: currentAt(along(past), way * lerp(half, wide, 0.6), wide, !arm),
    };
  });
  const waterMesh = new Mesh(water, look);
  waterMesh.renderOrder = 0.6;

  mudLook ??= wearDown(
    material("#ffffff", { vertexColors: true, transparent: true, side: DoubleSide, flatShading: false }),
    { strength: 0.8 },
  );
  const banks = [-1, 1].map((way) =>
    grid(
      ROWS,
      5,
      (down, over) => {
        const past = lerp(join + 0.02, 0.02, down);
        const { x, z, side } = axis(past);
        const wide =
          opensTo(past, half, at) - 0.05 + over * (edge + 0.05) * (1 + smooth(0.7, 0.1, past) * 0.9);
        const place = [x + side[0] * way * wide, z + side[1] * way * wide];
        const here = pastEdge(place);
        const high = arm ? 0.0955 : Math.min(0.094, bankHeight(here) + 0.012);
        const wet = smooth(0.09, -0.1, high);
        const bank = smooth(0.7, 0.3, here);
        mixed
          .copy(DRY)
          .lerp(WET, wet)
          .lerp(MUD, 1 - bank);
        // Its outer edge goes over into the bank.
        const solid = 1 - smooth(0.55, 1, over) * smooth(0.55, 0.2, past);
        return { place: [place[0], high, place[1]], colour: [mixed.r, mixed.g, mixed.b, solid] };
      },
      way < 0,
    ),
  );
  const meshes = [waterMesh, ...banks.map((shape) => new Mesh(shape, mudLook))];
  for (const mesh of meshes) {
    mesh.receiveShadow = true;
    world.add(mesh);
  }
  return meshes;
}
