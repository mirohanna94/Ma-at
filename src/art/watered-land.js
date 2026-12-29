// What grows and stands along the arms of the Nile, in the Fayum and at the oases, and the earth crossings on the road.
import { CircleGeometry } from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { addCopies, addMesh, box, builtMaterial, material, models, paintedMaterial } from "./shapes.js";
import { groundHeight } from "./ground.js";
import { waterMaterial } from "./water.js";
import { lerp, TAU } from "../lib/maths.js";
import { riverZ } from "../map/geography.js";
import { freeLand, unevenness } from "../map/land-spots.js";
import { fieldEdge } from "../map/river-shape.js";
import { SETTLEMENT_SPOTS } from "../map/settlement-spots.js";
import { coastAt, FAYUM_LAKE, isDry, OASES, STREAMS } from "../map/waters.js";
import { woodStandsOn } from "../map/wood-spots.js";

const nearTown = (x, z) =>
  Object.values(SETTLEMENT_SPOTS).some((town) => Math.hypot(town.x - x, town.z - z) < 3.6);
const open = (x, z) =>
  isDry(x, z, 0.2) &&
  freeLand(x, z, 0.4) &&
  !nearTown(x, z) &&
  !woodStandsOn(x, z) &&
  Math.abs(z - riverZ(x)) > fieldEdge(x) + 2;

export function plantWateredLand() {
  const palms = [];
  const reeds = [];
  const plant = (x, z, size) => {
    palms.push([x, groundHeight(x, z), z, size * (0.75 + unevenness(x, z) * 0.4), unevenness(z, x) * TAU]);
  };
  for (const { line, half } of STREAMS) {
    for (let i = 1; i < line.length; i++) {
      const [fromX, fromZ] = line[i - 1];
      const [toX, toZ] = line[i];
      const length = Math.hypot(toX - fromX, toZ - fromZ);
      for (let step = 0; step < length; step += 0.45) {
        for (const side of [-1, 1]) {
          const chance = unevenness(fromX + step, fromZ * side);
          const away = half + (chance < 0.4 ? 0.1 : 0.7 + chance * 0.6);
          const x = lerp(fromX, toX, step / length) - ((toZ - fromZ) / length) * side * away;
          const z = lerp(fromZ, toZ, step / length) + ((toX - fromX) / length) * side * away;
          if (x < coastAt(z) + 1.5) {
            continue;
          }
          if (chance < 0.4) {
            reeds.push([x, 0.05, z, 0.35 + chance * 0.8, chance * 40]);
          } else if (chance > 0.84 && open(x, z)) {
            plant(x, z, 0.85);
          }
        }
      }
    }
  }
  for (let i = 0; i < 46; i++) {
    const turn = (i / 46) * TAU;
    const out = 1.12 + unevenness(i, 3) * 0.12;
    const x = FAYUM_LAKE.x + Math.cos(turn) * FAYUM_LAKE.wide * out;
    const z = FAYUM_LAKE.z + Math.sin(turn) * FAYUM_LAKE.deep * out;
    if (i % 3) {
      reeds.push([x, 0, z, 0.45 + unevenness(i, 5) * 0.3, i]);
    } else if (open(x, z)) {
      plant(x + Math.cos(turn) * 0.5, z + Math.sin(turn) * 0.5, 0.85);
    }
  }
  buildOases(plant);
  for (const [i, name] of ["palmA", "palmB", "palmC"].entries()) {
    addCopies(
      models[name],
      paintedMaterial,
      palms.filter((_, at) => at % 3 === i),
    );
  }
  addCopies(models.grass, material("#d9b96a", { vertexColors: true }), reeds, false);
  buildCrossings();
}

const MUD_WALLS = ["#b98d5c", "#c49a68", "#ad8252"];

// A village of mud brick beside the palms, and a pool where a spring comes up.
function buildOases(plant) {
  const houses = [];
  for (const { x, z, wide, deep, pool, small } of OASES) {
    const count = Math.round(wide * 5);
    for (let i = 0; i < count; i++) {
      const turn = i * 2.4;
      const far = 0.35 + 0.6 * Math.sqrt((i + 0.5) / count);
      const palmX = x + Math.cos(turn) * far * wide * 0.95;
      const palmZ = z + Math.sin(turn) * far * deep * 0.95;
      if (!small || i % 2) {
        plant(palmX, palmZ, 0.9);
      }
    }
    if (pool) {
      const water = new CircleGeometry(pool, 18).rotateX(-Math.PI / 2).scale(1.3, 1, 0.55);
      addMesh(water, waterMaterial(), x - wide * 0.25, groundHeight(x, z) + 0.09, z + deep * 0.1).castShadow =
        false;
    }
    for (let i = 0; !small && i < 5; i++) {
      const houseX = x + wide * 0.42 + ((i % 3) - 1) * 0.5;
      const houseZ = z - 0.25 + Math.floor(i / 3) * 0.5;
      const tall = 0.24 + unevenness(i, x) * 0.2;
      houses.push(
        box(0.42, tall, 0.36, MUD_WALLS[i % 3], houseX, groundHeight(houseX, houseZ) - 0.02, houseZ),
      );
    }
  }
  addMesh(mergeGeometries(houses), builtMaterial);
}

// Where the road meets an arm of the river, earth has been heaped up for people and donkeys to cross.
function buildCrossings() {
  const parts = [];
  for (const { line, half } of STREAMS) {
    for (let i = 1; i < line.length; i++) {
      const gap = ([x, z]) => Math.abs(z - riverZ(x)) - fieldEdge(x) - 1.02;
      if (gap(line[i - 1]) < 0 !== gap(line[i]) < 0) {
        const [x, z] = line[i];
        parts.push(box(half * 2 + 0.7, 0.13, 0.62, "#b8935f", x, 0.02, z));
      }
    }
  }
  addMesh(mergeGeometries(parts), paintedMaterial).castShadow = false;
}
