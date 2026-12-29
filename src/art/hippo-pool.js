// The hippos' pool north of Thebes: still water on a bed of mud, a short channel down to the river, and reeds and lily leaves.
import { BufferGeometry, DoubleSide, Float32BufferAttribute, Mesh } from "three";
import { addCopies, material, models } from "./shapes.js";
import { world } from "./stage.js";
import { addRibbon, waterMaterial } from "./water.js";
import { TAU } from "../lib/maths.js";
import { riverZ } from "../map/geography.js";
import { unevenness } from "../map/land-spots.js";
import { riverHalfWidth } from "../map/river-shape.js";
import { HIPPO_POOL, poolShape } from "../map/waters.js";

export const POOL_TOP = 0.112;
const MUD_TOP = 0.098;
const CHANNEL_HALF = 0.2;
const AROUND = 56;
const RINGS = [0, 0.4, 0.7, 0.88, 1.02];

// A place in the pool: which way from its middle, and how far out, where 1 is the shore.
export function inPool(turn, out) {
  const reach = out * poolShape(turn);
  const x = HIPPO_POOL.x + Math.cos(turn) * HIPPO_POOL.wide * reach;
  const bend = riverZ(x) - riverZ(HIPPO_POOL.x);
  return [x, HIPPO_POOL.z + bend + Math.sin(turn) * HIPPO_POOL.deep * reach];
}

function disc(height, bigger, look) {
  const places = [];
  const shores = [];
  const facing = [];
  const order = [];
  RINGS.forEach((ring, row) => {
    for (let i = 0; i <= AROUND; i++) {
      const [x, z] = inPool((i / AROUND) * TAU, ring * bigger);
      places.push(x, height, z);
      facing.push(0, 1, 0);
      shores.push(0, (1 - ring) * HIPPO_POOL.deep, 0.04);
      if (row && i) {
        const at = row * (AROUND + 1) + i;
        const inner = at - AROUND - 1;
        order.push(inner - 1, inner, at - 1, at - 1, inner, at);
      }
    }
  });
  const shape = new BufferGeometry();
  shape.setAttribute("position", new Float32BufferAttribute(places, 3));
  shape.setAttribute("normal", new Float32BufferAttribute(facing, 3));
  shape.setAttribute("shore", new Float32BufferAttribute(shores, 3));
  shape.setIndex(order);
  const mesh = new Mesh(shape, look);
  mesh.receiveShadow = true;
  world.add(mesh);
  return mesh;
}

export function buildHippoPool() {
  const mud = material("#7d6440", { side: DoubleSide, flatShading: false });
  const water = () =>
    waterMaterial({
      shores: true,
      shallows: 0.36,
      foam: 0.014,
      flow: 0.01,
      light: 0.08,
      // Still and green, and stirred up by the hippos.
      shallow: "#5f7d5c",
      deep: "#23483f",
      sand: "#83764e",
      weed: "#4f5c38",
    });
  // Down the river, on the side away from Thebes.
  const [mouthX, mouthZ] = inPool(Math.PI * 1.08, 0.8);
  const startX = HIPPO_POOL.x - HIPPO_POOL.wide - 0.55;
  const channel = [
    [startX - 0.15, riverZ(startX - 0.15) + riverHalfWidth(startX) - 0.15],
    [startX, riverZ(startX) + riverHalfWidth(startX) + 0.36],
    [startX + 0.2, riverZ(startX) + riverHalfWidth(startX) + 0.75],
    [startX + 0.5, mouthZ - 0.2],
    [mouthX, mouthZ],
  ];
  addRibbon(channel, CHANNEL_HALF + 0.09, MUD_TOP - 0.003, mud);
  disc(MUD_TOP, 1.13, mud);
  addRibbon(channel, CHANNEL_HALF, POOL_TOP - 0.004, water()).renderOrder = 1;
  disc(POOL_TOP, 1, water()).renderOrder = 1;

  const reeds = [];
  const lilies = [];
  for (let i = 0; i < 46; i++) {
    const turn = (i / 46) * TAU;
    const chance = unevenness(i, 17);
    // Open in front of the channel, and thin on the side that is seen from.
    const nearSide = Math.sin(turn) > 0.55;
    if (Math.abs(turn - Math.PI * 1.08) < 0.32 || chance < (nearSide ? 0.6 : 0.12)) {
      continue;
    }
    const [x, z] = inPool(turn, 1.03 + chance * 0.1);
    reeds.push([x, 0.07, z, (nearSide ? 0.4 : 0.62) + unevenness(17, i) * 0.5, chance * 40]);
  }
  for (let i = 0; i < 9; i++) {
    const [x, z] = inPool(0.2 + unevenness(i, 23) * 1.1 + (i % 3 ? 0 : 2.4), 0.8 + unevenness(23, i) * 0.13);
    lilies.push([x, POOL_TOP + 0.004, z, 0.16 + unevenness(i, 5) * 0.1, i * 1.7]);
  }
  addCopies(models.grass, material("#d9b96a", { vertexColors: true }), reeds, false);
  addCopies(models.lily, material("#ffffff", { vertexColors: true }), lilies, false);
}
