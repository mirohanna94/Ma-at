// The living land around the canals, and around the side ditches of the one behind Edfu. Damp first, then the first shoots, then small fields with
// a low wall of earth round each. Every place has its own growth, which only ever changes slowly, so whatever happens to the
// canal, the green creeps out over the sand and is taken back from its edge.
import {
  BufferGeometry,
  Color,
  ConeGeometry,
  DataTexture,
  DoubleSide,
  Float32BufferAttribute,
  InstancedMesh,
  Mesh,
  MeshStandardMaterial,
  NearestFilter,
  RepeatWrapping,
  RGBAFormat,
  Sphere,
  Vector3,
} from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { spared } from "./detail.js";
import { grassLooks } from "./fields.js";
import { cityCovers } from "./great-city.js";
import { growingTownWasBuiltOn } from "./growing-town-marks.js";
import { landKinds } from "./land-models.js";
import { domPalm, leafLook, sycamore } from "./leafy.js";
import { papyrusClump, rushClump } from "./pool-plants.js";
import { paint, stamp } from "./shapes.js";
import { world } from "./stage.js";
import { waterClock } from "./water-look.js";
import { grainPicture } from "./worn.js";
import { TURNED, WATERED } from "../canals/making-fields.js";
import { growingTowns } from "../growing-towns/store.js";
import { clamp, lerp } from "../lib/maths.js";
import { fromCanalEnd, insideCanal } from "../map/canal-lines.js";
import { besideDitch, DITCH_CANAL, DITCH_LINES, nearDitch } from "../map/ditch-lines.js";
import { AT_RIVER, pastEdge } from "../map/mouth-lines.js";
import { CAMPS, PASTURES, YARDS } from "../map/river-life-spots.js";
import { freeLand, unevenness } from "../map/land-spots.js";
import { isDry } from "../map/waters.js";
import { riverZ } from "../map/geography.js";
import { roadZ } from "../movement/road.js";

const CELL = 0.15;
const CANAL_REACH = 2.2; // how far the green goes from the canal
const DITCH_REACH = 1.75; // and from a side ditch that has had water for years
const DAMP = 0.5; // how far the water soaks into the sand at once
const SOFT = 0.75; // the edge of the green is so wide
const GROWS = 0.16; // of full growth, in a second
const WILTS = 0.2;
const smooth = (from, to, value) => {
  const share = clamp((value - from) / (to - from), 0, 1);
  return share * share * (3 - 2 * share);
};

// ---- The small fields ----
// What grows in each is written in a picture, so that the ground and the plants on it agree.
const PLOTS = 32;
const PLOT_LONG = 1.25;
const PLOT_WIDE = 0.78;
const TURN = 0.38;
const [COS, SIN] = [Math.cos(TURN), Math.sin(TURN)];
export const CROPS = { clover: 0, wheat: 1, flax: 2, tilled: 3 };
const cropIn = (i, j) => {
  const chance = unevenness(i * 1.31 + 3, j * 2.17 + 5);
  return chance < 0.3 ? 0 : chance < 0.7 ? 1 : chance < 0.86 ? 2 : 3;
};
const wrap = (i) => ((i % PLOTS) + PLOTS) % PLOTS;
function plotAt(x, z) {
  const along = (x * COS + z * SIN + Math.sin(z * 0.9) * 0.12) / PLOT_LONG;
  const across = (z * COS - x * SIN + Math.sin(x * 0.8) * 0.1) / PLOT_WIDE;
  const row = Math.floor(across);
  const shifted = along + unevenness(wrap(row), 9) * 0.8;
  const [i, j] = [Math.floor(shifted), row];
  const edge = Math.min(
    Math.min(shifted - i, i + 1 - shifted) * PLOT_LONG,
    Math.min(across - j, j + 1 - across) * PLOT_WIDE,
  );
  return { i, j, crop: cropIn(wrap(i), wrap(j)), edge, sown: unevenness(i + 0.4, j * 1.7) };
}
function plotPicture() {
  const numbers = new Uint8Array(PLOTS * PLOTS * 4);
  for (let j = 0; j < PLOTS; j++) {
    for (let i = 0; i < PLOTS; i++) {
      numbers.set(
        [cropIn(i, j) * 60 + 20, unevenness(i, j + 0.5) * 255, unevenness(j, 9) * 255, 255],
        (j * PLOTS + i) * 4,
      );
    }
  }
  const picture = new DataTexture(numbers, PLOTS, PLOTS, RGBAFormat);
  picture.wrapS = picture.wrapT = RepeatWrapping;
  picture.magFilter = picture.minFilter = NearestFilter;
  picture.needsUpdate = true;
  return picture;
}

const seasonLook = { grass: { value: new Color("#5d7a35") }, ripe: { value: 0 } };

const NAMES = "varying vec2 landAt;\nvarying vec4 landLife;\n";
const PLOT_WORK = `
uniform sampler2D grainPicture, plotPicture;
uniform vec3 grassColour;
uniform float ripeNow;
float plotEdge(vec2 p, out vec2 cell, out vec2 inPlot) {
  vec2 at = vec2(p.x * ${COS.toFixed(4)} + p.y * ${SIN.toFixed(4)} + sin(p.y * 0.9) * 0.12,
                 p.y * ${COS.toFixed(4)} - p.x * ${SIN.toFixed(4)} + sin(p.x * 0.8) * 0.1)
            / vec2(${PLOT_LONG}, ${PLOT_WIDE});
  float row = floor(at.y);
  at.x += texture2D(plotPicture, vec2(0.5, row + 0.5) / ${PLOTS}.0).b * 0.8;
  cell = floor(at);
  inPlot = (at - cell) * vec2(${PLOT_LONG}, ${PLOT_WIDE});
  vec2 other = vec2(${PLOT_LONG}, ${PLOT_WIDE}) - inPlot;
  return min(min(inPlot.x, other.x), min(inPlot.y, other.y));
}
// How high the soil stands: the little walls round the plots, the furrows, and clods.
float soilHeight(vec2 p) {
  vec2 cell, inPlot;
  float edge = plotEdge(p, cell, inPlot);
  float kind = texture2D(plotPicture, (cell + 0.5) / ${PLOTS}.0).r;
  float furrows = sin(inPlot.y * 62.0) * 0.0045 * smoothstep(0.05, 0.1, edge) * (kind > 0.2 ? 1.0 : 0.25);
  float clods = (texture2D(grainPicture, p * 1.7).g - 0.5) * 0.05;
  return smoothstep(0.075, 0.02, edge) * 0.028 + furrows + clods;
}
`;
const COLOUR = `#include <color_fragment>
{
  vec2 cell, inPlot;
  float edge = plotEdge(landAt, cell, inPlot);
  vec4 plot = texture2D(plotPicture, (cell + 0.5) / ${PLOTS}.0);
  float kind = floor(plot.r * 255.0 / 60.0 + 0.01);
  float cloud = texture2D(grainPicture, landAt * 0.21).r - 0.5;
  float mottle = texture2D(grainPicture, landAt * 0.83 + 0.31).g - 0.5;
  float fine = texture2D(grainPicture, landAt * 3.1).g - 0.5;
  float speck = texture2D(grainPicture, landAt * 4.7).b - 0.5;
  float growth = landLife.x, damp = landLife.y, wilt = landLife.z, water = landLife.w;
  float worked = smoothstep(0.45, 0.6, water);
  // The first shoots come up in patches, and the patches join.
  float patchy = growth + (cloud * 0.7 + mottle * 0.8 + fine * 0.5 + speck * 0.12) * 1.1 * (1.0 - growth * 0.75);
  float cover = smoothstep(0.24, 0.52, patchy) * smoothstep(0.02, 0.16, growth);
  // Bare wet mud at the edge of the water, which the grass reaches in some places and not in others.
  float shore = water + (mottle * 0.9 + fine * 0.5) * 0.22;
  cover *= smoothstep(0.17, 0.25, shore);
  float lush = smoothstep(0.45, 0.95, growth + mottle * 0.4);
  float wall = smoothstep(0.078, 0.03, edge + fine * 0.02) * worked;
  float tilled = max(growth, damp * 0.8);
  float soaked = damp + (mottle * 0.8 + fine * 0.5) * 0.7 * step(0.01, damp) * (1.0 - damp);
  vec3 dry = vec3(0.50, 0.335, 0.17), wet = vec3(0.175, 0.105, 0.055);
  vec3 soil = mix(dry, wet, clamp(max(soaked, growth * 0.72) , 0.0, 1.0)) * (1.0 + fine * 0.5 + mottle * 0.35) * (0.62 + 0.38 * smoothstep(0.1, 0.4, shore));
  // Each crop has its own green, and the grass between them its own again.
  vec3 young = vec3(0.34, 0.40, 0.09);
  vec3 grass = grassColour * vec3(1.0, 1.06, 0.85);
  vec3 clover = grassColour * vec3(0.62, 0.92, 0.62);
  vec3 wheat = mix(vec3(0.27, 0.39, 0.075), vec3(0.62, 0.40, 0.11), ripeNow);
  vec3 flax = mix(vec3(0.17, 0.30, 0.13), vec3(0.42, 0.33, 0.14), ripeNow);
  float rows = 0.5 + 0.5 * sin(inPlot.y * 62.0);
  vec3 crop = kind < 0.5 ? clover : kind < 1.5 ? wheat : kind < 2.5 ? flax : grass;
  float seen = 1.0 - smoothstep(0.5, 1.6, fwidth(inPlot.y * 62.0));
  crop = kind < 0.5 ? crop : mix(crop, soil, rows * 0.55 * seen);
  crop = kind > 2.5 ? mix(soil, grass, 0.12) * (1.0 - rows * 0.18 * seen) : crop;
  vec3 green = mix(grass, crop, worked * smoothstep(0.35, 0.75, growth));
  green = mix(young, green, lush) * (0.86 + plot.g * 0.24) * (1.0 + mottle * 0.55 + fine * 0.5 + speck * 0.25);
  green = mix(green, vec3(0.46, 0.33, 0.13) * (1.0 + mottle * 0.7 + fine * 0.5), wilt * 0.9);
  soil *= 1.0 - rows * 0.22 * seen * worked * (1.0 - wall) * smoothstep(0.1, 0.5, damp);
  vec3 all = mix(soil, green, cover);
  all = mix(all, soil * 1.25, wall * smoothstep(0.35, 0.7, tilled) * 0.9);
  diffuseColor.rgb = all;
  diffuseColor.a = clamp(max(max(cover, smoothstep(0.06, 0.5, soaked)), smoothstep(0.12, 0.5, growth + mottle * 0.4) * 0.8), 0.0, 1.0);
}`;
const NORMAL = `#include <normal_fragment_begin>
{
  const float step = 0.012;
  float here = soilHeight(landAt);
  float slopeX = (soilHeight(landAt + vec2(step, 0.0)) - here) / step;
  float slopeZ = (soilHeight(landAt + vec2(0.0, step)) - here) / step;
  float near = (1.0 - smoothstep(0.02, 0.07, fwidth(landAt.x) + fwidth(landAt.y))) * smoothstep(0.1, 0.5, max(landLife.x, landLife.y));
  normal = normalize((viewMatrix * vec4(normalize(vec3(-slopeX * near, 1.0, -slopeZ * near)), 0.0)).xyz);
}`;

function landLook() {
  const look = new MeshStandardMaterial({ roughness: 0.96, transparent: true, depthWrite: false });
  look.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, {
      grainPicture: { value: grainPicture() },
      plotPicture: { value: plotPicture() },
      grassColour: seasonLook.grass,
      ripeNow: seasonLook.ripe,
    });
    shader.vertexShader =
      "attribute vec4 life;\n" +
      NAMES +
      shader.vertexShader.replace(
        "#include <begin_vertex>",
        "#include <begin_vertex>\nlandAt = position.xz;\nlandLife = life;",
      );
    shader.fragmentShader =
      NAMES +
      PLOT_WORK +
      shader.fragmentShader
        .replace("#include <color_fragment>", () => COLOUR)
        .replace("#include <normal_fragment_begin>", () => NORMAL);
  };
  look.customProgramCacheKey = () => "green-land";
  return look;
}

// ---- What grows on it ----

function wheatTuft() {
  const parts = [];
  for (let i = 0; i < 9; i++) {
    const turn = i * 2.4;
    const out = 0.017 * Math.sqrt(i);
    const high = 0.15 + unevenness(i, 3) * 0.05;
    const stalk = paint(new ConeGeometry(0.0075, high, 3, 1, true), "#b9c98a");
    stalk.translate(0, high / 2, 0).rotateX(0.1 + i * 0.012);
    const ear = paint(new ConeGeometry(0.012, 0.055, 4, 1), "#fff3b8");
    ear.translate(0, high + 0.008, 0).rotateX(0.13 + i * 0.012);
    for (const part of [stalk, ear]) {
      parts.push(part.rotateY(turn).translate(Math.cos(turn) * out, 0, Math.sin(turn) * out));
    }
  }
  return mergeGeometries(parts);
}
function grassTuft(tip = "#ffffff") {
  const parts = [];
  for (let i = 0; i < 8; i++) {
    const turn = i * 2.4;
    const high = 0.055 + unevenness(i, 13) * 0.05;
    const blade = paint(new ConeGeometry(0.009, high, 3, 1, true), i % 3 ? "#cfd6a8" : tip);
    blade.translate(0, high / 2, 0).rotateX(0.35 + (i % 3) * 0.14);
    parts.push(blade.rotateY(turn).translate(Math.cos(turn) * 0.012, 0, Math.sin(turn) * 0.012));
  }
  return mergeGeometries(parts);
}
function flaxTuft() {
  const parts = [grassTuft("#d6dfb0").scale(0.8, 1.7, 0.8)];
  for (let i = 0; i < 4; i++) {
    const turn = i * 1.7;
    const flower = paint(new ConeGeometry(0.011, 0.01, 5, 1), "#7f9dff");
    parts.push(
      flower
        .rotateX(Math.PI)
        .translate(Math.cos(turn) * 0.035, 0.13 + (i % 2) * 0.02, Math.sin(turn) * 0.035),
    );
  }
  return mergeGeometries(parts);
}

// Everything soft leans with the wind, each a little later than the one beside it.
function swaying(options = {}) {
  const look = new MeshStandardMaterial({
    vertexColors: true,
    side: DoubleSide,
    roughness: 0.9,
    ...options,
  });
  look.onBeforeCompile = (shader) => {
    shader.uniforms.swayTime = waterClock;
    shader.vertexShader =
      "uniform float swayTime;\n" +
      shader.vertexShader.replace(
        "#include <begin_vertex>",
        `#include <begin_vertex>
        {
          vec2 root = instanceMatrix[3].xz;
          float gust = 0.6 + 0.4 * sin(swayTime * 0.7 - root.x * 0.5 + root.y * 0.2);
          float wave = sin(swayTime * 2.1 - root.x * 1.9 + root.y * 0.8) * 0.13 + sin(swayTime * 3.7 + root.x * 7.0 + root.y * 5.0) * 0.05;
          transformed.x += position.y * wave * gust;
          transformed.z += position.y * wave * gust * 0.5;
        }`,
      );
  };
  look.customProgramCacheKey = () => "sways";
  return look;
}

const TINTS = {
  wheat: ["#86a53a", "#e0a83c", "#b79350"],
  flax: ["#6f9a55", "#a58a48", "#a58a55"],
  grass: ["#7d9c3f", "#a39a45", "#b9974f"],
  clover: ["#5f9138", "#7f8f3c", "#a98f4c"],
  rush: ["#ffffff", "#f0e2b0", "#d9b878"],
  papyrus: ["#ffffff", "#f4ecc4", "#d9b878"],
  palmA: ["#ffffff", "#ffffff", "#d9b06a"],
  palmB: ["#ffffff", "#ffffff", "#d9b06a"],
  figA: ["#ffffff", "#ffffff", "#d9b06a"],
  figB: ["#ffffff", "#ffffff", "#d9b06a"],
};
for (const kind in TINTS) {
  TINTS[kind] = TINTS[kind].map((colour) => new Color(colour));
}
TINTS.papyrus[0].setRGB(0.8, 1.35, 0.75); // its heads are green until they ripen

// Every plant there could ever be: { x, z, turn, size, from }, where it shows once its place has grown so far.
const FULL = 2.1; // so far from the water every field is sown, and further out only some
// People who work or camp out there have trodden the ground bare, and nobody sows where the animals graze.
const NEAR_WATER = 1.8; // nobody works closer to a canal (river-yards.js)
const roomBetween = (list, x, z) =>
  Math.min(9, ...list.map((spot) => Math.hypot((spot.x - x) / 1.25, (spot.z - z) / 1.45)));
// The road along the river stays free, and its earth is trodden.
const offRoad = (x, z) => Math.abs(z - roadZ(x, z > riverZ(x) ? 1 : -1));
const bareAt = (workers, x, z, wanders) => smooth(0.85, 1.25, roomBetween(workers, x, z) + wanders * 0.5);

const CLUMPS = 4; // of reeds, along one piece of a canal
function layPlants(land, keepsClear) {
  const plants = Object.fromEntries(Object.keys(TINTS).map((kind) => [kind, []]));
  const add = (kind, x, z, size, from, chance, ditch) => {
    const cell = land.cellAt(x, z);
    // Whatever would stand in the way of a ditch has never been sown.
    const inTheWay = ditch === undefined && land.toDitch(cell) < 0.5;
    if (
      cell >= 0 &&
      !inTheWay &&
      !keepsClear(x, z, 0.12) &&
      isDry(x, z, 0.03) &&
      offRoad(x, z) > (kind === "papyrus" || kind === "rush" ? 0.6 : 0.3)
    ) {
      plants[kind].push({ x, z, y: land.heightAt(cell), size, from, turn: chance * 6.283, cell, ditch });
    }
  };
  const [startX, startZ, endX, endZ] = land.box;
  // Rows of wheat and flax in their plots, clover in others, and wild grass wherever nobody has made a field.
  const APART = 0.108;
  for (let i = 0; i * APART < endX - startX; i++) {
    for (let j = 0; j * APART < endZ - startZ; j++) {
      const [one, two] = [unevenness(i, j), unevenness(j + 0.3, i + 0.7)];
      const x = startX + (i + (one - 0.5) * 0.7) * APART;
      const z = startZ + (j + (two - 0.5) * 0.7) * APART;
      const cell = land.cellAt(x, z);
      if (cell < 0 || land.toWater(cell) < 0.2) {
        continue;
      }
      const { crop, edge, sown } = plotAt(x, z);
      const outside = land.toWater(cell) - FULL;
      if (roomBetween(PASTURES, x, z) < 0.9) {
        continue;
      }
      if (outside > 0 && (sown > 0.5 - outside * 0.06 || !freeLand(x, z, 0.25))) {
        continue;
      }
      const field = land.isField(cell) && edge > 0.08;
      const size = 0.8 + one * 0.45;
      if (field && crop === CROPS.wheat) {
        add("wheat", x, z, size, 0.42 + two * 0.2, one);
      } else if (field && crop === CROPS.flax) {
        add("flax", x, z, size, 0.42 + two * 0.2, one);
      } else if (field && crop === CROPS.clover) {
        if (two < 0.6) {
          add("clover", x, z, size * 0.75, 0.35 + two * 0.3, one);
        }
      } else if (!field && two < 0.42) {
        add("grass", x, z, size, 0.16 + one * 0.4, two * 2);
      }
    }
  }
  // Reeds at the water's edge, in clumps, and palms where their roots reach it.
  const alongWater = (point, i, seed, half, ditch) => {
    for (const way of [-1, 1]) {
      const chance = unevenness(i * 1.3 + seed, way * 2.1 + seed);
      const clump = unevenness(Math.floor(i / 6) + seed, way + 7);
      if (clump > 0.35 && chance < 0.85) {
        const off = way * (half + 0.03 + chance * 0.09);
        const kind = clump > 0.72 ? "papyrus" : "rush";
        const size = (kind === "rush" ? 0.95 : 0.62) + chance * 0.5;
        const from = 0.3 + chance * 0.4;
        add(kind, point.x + point.side[0] * off, point.z + point.side[1] * off, size, from, chance, ditch);
      }
    }
  };
  land.canal.forEach((piece, i) => {
    const next = land.canal[i + 1];
    for (let part = 0; next && i > 3 && part < CLUMPS; part++) {
      const share = part / CLUMPS;
      const point = { ...piece, x: lerp(piece.x, next.x, share), z: lerp(piece.z, next.z, share) };
      alongWater(point, i * CLUMPS + part, 31, 0.35 + piece.pond);
    }
  });
  land.lines.forEach((line, index) => {
    line.forEach((point, i) => i > 3 && alongWater(point, i, 50 + index * 9, 0.2, index));
    for (const [share, off] of PALMS) {
      const lean = unevenness(share * 40, index + off) - 0.5;
      const { x, z } = besideDitch(index, share + lean * 0.09, off + lean * 0.22);
      const size = 0.42 + (lean + 0.5) * 0.24;
      add(lean > 0 ? "palmA" : "palmB", x, z, size, 0.32 + Math.abs(lean) * 0.3, lean + 0.5, index);
    }
  });
  land.canal.forEach((piece, i) => {
    for (const way of [-1, 1]) {
      const chance = unevenness(i * 1.7, way + 4);
      const beside = (off, along = 0) => [
        piece.x + way * piece.side[0] * (off + piece.pond) - piece.side[1] * along,
        piece.z + way * piece.side[1] * (off + piece.pond) + piece.side[0] * along,
      ];
      const tree = (kind, [x, z], ...rest) => keepsClear(x, z, 0.3) || add(kind, x, z, ...rest);
      if (i <= 5) {
        continue;
      }
      if (chance > 0.86) {
        // A few palms together, each its own height.
        for (const [out, along, size] of [
          [0.7, 0, 0.6],
          [1.0, 0.3, 0.47],
          [0.82, -0.36, 0.52],
        ]) {
          tree(
            out > 0.9 ? "palmB" : "palmA",
            beside(out + chance * 0.2, along),
            size,
            0.4,
            (chance * 7 + out * 3) % 1,
          );
        }
      } else if (chance > 0.7) {
        tree(
          chance > 0.78 ? "figA" : "figB",
          beside(0.95 + (chance - 0.7) * 5),
          0.52 + (chance - 0.7) * 1.6,
          0.42,
          (chance * 9) % 1,
        );
      }
    }
  });
  return plants;
}
/** The palms of a ditch: how far along it, and how far to one side. */
export const PALMS = [
  [0.2, 0.86],
  [0.27, 0.98],
  [0.45, -0.9],
  [0.72, 0.84],
  [0.8, -0.95],
  [0.86, -0.82],
  [0.99, 0.5],
];

const A_LITTLE = 0.15; // seconds between one step of growing and the next
const SMALLEST = 9; // corners. Whatever is left of a field at the edge isn't worth making
/** The small fields beside a canal, in the order in which people make them, from the water outward and along with the canal. */
function plotsOf(cells, canal) {
  // Water is fetched where the banks of the canal are straight, and not from its mouth or the river.
  const banks = canal.filter(({ x, z }) => pastEdge([x, z]) > AT_RIVER.join);
  const known = new Map();
  for (const cell of cells) {
    if (cell.byDitch || cell.water < 0.45 || !(cell.inside || cell.far < CANAL_REACH)) {
      continue;
    }
    const { i, j } = plotAt(cell.x, cell.z);
    const key = i + "," + j;
    if (!known.has(key)) {
      known.set(key, { cells: [], stage: 1 });
    }
    known.get(key).cells.push(cell);
    cell.plot = known.get(key);
  }
  const plots = [];
  const left = [];
  for (const plot of known.values()) {
    const { cells: mine } = plot;
    const mean = (of) => mine.reduce((sum, cell) => sum + of(cell), 0) / mine.length;
    if (mine.length < SMALLEST || mean((cell) => cell.bank) < 0.4) {
      left.push(...mine);
      continue;
    }
    const [x, z, water] = [mean((cell) => cell.x), mean((cell) => cell.z), mean((cell) => cell.water)];
    const nearest = canal.reduce((best, piece) =>
      Math.hypot(piece.x - x, piece.z - z) < Math.hypot(best.x - x, best.z - z) ? piece : best,
    );
    const from = banks.reduce((best, piece) =>
      Math.hypot(piece.x - x, piece.z - z) < Math.hypot(best.x - x, best.z - z) ? piece : best,
    );
    const way = (x - nearest.x) * nearest.side[0] + (z - nearest.z) * nearest.side[1] > 0 ? 1 : -1;
    const off = way * (0.46 + from.pond);
    plots.push(
      Object.assign(plot, {
        ...{ x, z, way },
        ahead: [COS, SIN],
        bank: [from.x + from.side[0] * off, from.z + from.side[1] * off],
        order: water * 1.2 + mean((cell) => cell.share) * 7 + unevenness(x, z) * 0.9,
      }),
    );
  }
  // Whatever is left over goes with the field next to it.
  for (const cell of left) {
    const far = (plot) => Math.hypot(plot.x - cell.x, plot.z - cell.z);
    cell.plot = plots.reduce((best, plot) => (!best || far(plot) < far(best) ? plot : best), undefined);
  }
  return plots.sort((one, other) => one.order - other.order);
}

/** `id` is which canal, `canal` its pieces, each with how much wider the water is there (`pond`), and `over(x, z)` how high the land lies. `keepsClear(x, z, margin)` says where something
 * else stands. */
export function makeGreenLand(id, canal, over, keepsClear) {
  const lines = id === DITCH_CANAL ? DITCH_LINES : [];
  const workers = [...YARDS, ...CAMPS].filter((spot) =>
    canal.every((piece) => Math.hypot(piece.x - spot.x, piece.z - spot.z) - piece.pond > NEAR_WATER),
  );
  const every = [...canal, ...lines.flat()];
  const xs = every.map(({ x }) => x);
  const zs = every.map(({ z }) => z);
  const startX = Math.min(...xs) - 3;
  const startZ = Math.min(...zs) - 3;
  const endX = Math.max(...xs) + 3;
  const endZ = Math.max(...zs) + 3;
  const across = Math.ceil((endX - startX) / CELL);
  const deep = Math.ceil((endZ - startZ) / CELL);
  const cells = []; // what each corner is near to
  const numbers = new Int32Array((across + 1) * (deep + 1)).fill(-1);
  const ditchCount = lines.length;
  for (let j = 0; j <= deep; j++) {
    for (let i = 0; i <= across; i++) {
      const [x, z] = [startX + i * CELL, startZ + j * CELL];
      let far = Infinity;
      let nearest = 0;
      canal.forEach((piece, at) => {
        const away = Math.hypot(piece.x - x, piece.z - z) - piece.pond;
        if (away < far) {
          [far, nearest] = [away, at];
        }
      });
      const ditches = lines.map((_, index) => nearDitch(index, x, z));
      const inside = insideCanal(id, x, z);
      const nearestDitch = Math.min(...ditches.map((one) => one.far));
      if (
        pastEdge([x, z]) < 0.26 ||
        (!inside && far > CANAL_REACH + 1.2 && nearestDitch > DITCH_REACH + 1.2)
      ) {
        continue;
      }
      // The edge wanders, in long bays and small ones.
      const wanders =
        Math.sin(x * 1.7 + z * 0.8) * 0.2 +
        Math.sin(z * 2.3 - x * 1.1) * 0.17 +
        (unevenness(i, j) - 0.5) * 0.16;
      numbers[j * (across + 1) + i] = cells.length;
      cells.push({
        ...{ x, z, far, share: nearest / (canal.length - 1), ditches, inside, wanders },
        bank:
          smooth(0.28, 0.6, pastEdge([x, z])) *
          (0.12 + 0.88 * smooth(0.13, 0.27, offRoad(x, z) + wanders * 0.12)) *
          bareAt(workers, x, z, wanders) *
          (far > CANAL_REACH ? smooth(0, 0.9, fromCanalEnd(id, x) + wanders * 0.8) : 1),
        water: Math.min(far - 0.2, nearestDitch),
        ditch: nearestDitch,
        byDitch: nearestDitch < DITCH_REACH,
      });
    }
  }
  const count = cells.length;
  const plots = plotsOf(cells, canal);
  const life = new Float32Array(count * 4);
  const places = new Float32Array(count * 3);
  cells.forEach(({ x, z, water }, at) => {
    places.set([x, over(x, z), z], at * 3);
    life[at * 4 + 3] = Math.min(9, water); // fields begin behind the bank
  });
  const order = [];
  for (let j = 0; j < deep; j++) {
    for (let i = 0; i < across; i++) {
      const at = j * (across + 1) + i;
      const [a, b, c, d] = [at, at + 1, at + across + 1, at + across + 2].map((one) => numbers[one]);
      if (a >= 0 && b >= 0 && c >= 0 && d >= 0) {
        order.push(a, c, b, b, c, d);
      }
    }
  }
  const shape = new BufferGeometry();
  shape.setAttribute("position", new Float32BufferAttribute(places, 3));
  const upwards = new Float32Array(count * 3).map((_, i) => (i % 3 === 1 ? 1 : 0));
  shape.setAttribute("normal", new Float32BufferAttribute(upwards, 3));
  const lives = new Float32BufferAttribute(life, 4);
  lives.array = life;
  shape.setAttribute("life", lives);
  shape.setIndex(order);
  const mesh = new Mesh(shape, landLook());
  mesh.receiveShadow = true;
  mesh.renderOrder = -0.5;
  world.add(mesh);

  const land = {
    canal,
    lines,
    box: [startX, startZ, endX, endZ],
    cellAt(x, z) {
      const [i, j] = [Math.round((x - startX) / CELL), Math.round((z - startZ) / CELL)];
      return i < 0 || j < 0 || i > across || j > deep ? -1 : numbers[j * (across + 1) + i];
    },
    heightAt: (cell) => places[cell * 3 + 1] - 0.012,
    toDitch: (cell) => cells[cell]?.ditch,
    toWater: (cell) => cells[cell].water,
    isField: (cell) => cells[cell].water > 0.55,
    growthAt(x, z) {
      const cell = this.cellAt(x, z);
      return cell < 0 ? 0 : life[cell * 4];
    },
  };

  const plants = layPlants(land, keepsClear);
  const soft = swaying();
  const shapes = {
    wheat: wheatTuft(),
    flax: flaxTuft(),
    grass: grassTuft(),
    clover: grassTuft("#e9efc6").scale(1.5, 0.75, 1.5),
    rush: rushClump(),
    papyrus: papyrusClump(1),
    figA: sycamore(1),
    figB: domPalm(5),
  };
  const leafy = leafLook();
  const looks = { figA: leafy, figB: leafy };
  const meshes = {};
  const around = new Sphere(
    new Vector3((startX + endX) / 2, 0, (startZ + endZ) / 2),
    Math.hypot(endX - startX, endZ - startZ) / 2 + 1,
  );
  for (const kind in plants) {
    const model = landKinds[kind];
    const crowd = new InstancedMesh(
      shapes[kind] ?? model.shape,
      looks[kind] ?? (shapes[kind] ? soft : model.look),
      Math.max(1, plants[kind].length),
    );
    crowd.count = 0;
    crowd.boundingSphere = around; // so that a canal out of sight costs nothing
    crowd.castShadow = !["grass", "clover"].includes(kind);
    crowd.receiveShadow = true;
    crowd.setColorAt(0, TINTS[kind][0]);
    world.add(crowd);
    meshes[kind] = crowd;
  }

  // A town that grows over the fields takes them, and they go back to earth under it.
  const townsNow = () =>
    JSON.stringify(Object.entries(growingTowns()).map(([id, { size, most }]) => [id, size, most]));
  let towns = "";
  function townsTakeFields() {
    const now = townsNow();
    if (now === towns) {
      return;
    }
    towns = now;
    for (const cell of cells) {
      cell.built = growingTownWasBuiltOn(cell.x, cell.z);
    }
    for (const plot of plots) {
      plot.built = growingTownWasBuiltOn(plot.x, plot.z);
    }
  }

  const goalAt = (cell, shown) => {
    if (cell.built) {
      return [0, 0];
    }
    const [growth, damp] = byItself(cell, shown);
    if (!cell.plot) {
      return [growth, damp];
    }
    // Out in the fields nothing grows before somebody has made one.
    const { stage } = cell.plot;
    const turned =
      Math.min(1, growth * 1.4) * (0.45 * smooth(0, 0.25, stage) + 0.55 * smooth(TURNED, WATERED, stage));
    return [growth * smooth(0.85, 1, stage), Math.max(damp * stage, turned)];
  };
  const byItself = ({ far, share, ditches, inside, wanders, bank }, shown) => {
    const { canal: dug, wet } = shown;
    // The canal's own land, as soon as the water has come past.
    const came = smooth(0, 0.05, dug >= 1 ? 1 : dug - share - 0.05) * wet;
    const reach = CANAL_REACH * (0.55 + 0.45 * came) + wanders * 1.4;
    let growth = came * (inside ? 1 : smooth(0, SOFT, reach - far));
    let damp = came * (1 - smooth(DAMP * 0.6, DAMP * 1.5, far - 0.2));
    for (let i = 0; i < ditchCount; i++) {
      const ditch = shown.ditches[i];
      if (!ditch) {
        continue;
      }
      const { far: away, share: along } = ditches[i];
      const arrived = smooth(0, 0.1, ditch.water * 1.1 - along) * wet;
      const wide = ditch.green * (DITCH_REACH + SOFT * 0.6 + wanders * 1.6);
      growth = Math.max(growth, arrived * smooth(0, SOFT, wide - away));
      damp = Math.max(damp, arrived * (1 - smooth(DAMP * 0.5, DAMP * 1.3 + wanders * 0.4, away)));
    }
    return [growth * bank, damp * bank];
  };

  const colour = new Color();
  let lately = "";
  let settling = 0;
  let first = true;
  let waited = 0;
  return {
    ...land,
    plots,
    /** `shown` is how far everything has come now: { canal, wet, ditches: [{ water, green }], season }. */
    animate(seconds, shown) {
      seasonLook.grass.value.copy(grassLooks[0].color);
      const ripe = shown.season === 2 ? 1 : 0;
      const before = seasonLook.ripe.value;
      seasonLook.ripe.value += clamp(ripe - before, -seconds * 0.4, seconds * 0.4);
      townsTakeFields();
      const stages = plots.reduce((sum, plot) => sum + plot.stage, 0);
      const now = JSON.stringify([shown, ripe, stages, towns, spared.on]);
      settling = now === lately ? settling - seconds : 9;
      lately = now;
      const away = shown.canal <= 0;
      mesh.visible = !away;
      waited += seconds;
      if ((settling < 0 || waited < A_LITTLE) && !first) {
        return;
      }
      seconds = waited;
      waited = 0;
      for (let at = 0; at < count; at++) {
        const [growth, damp] = goalAt(cells[at], shown);
        const i = at * 4;
        const fades = growth < life[i] - 0.02;
        if (first) {
          life[i] = growth;
          life[i + 1] = damp;
        } else {
          // What dies goes yellow first, and only then thin.
          life[i + 2] += clamp((fades ? 1 : 0) - life[i + 2], -seconds * 0.5, seconds * 0.5);
          const dies = WILTS * life[i + 2];
          life[i] += clamp(growth - life[i], -dies * seconds, GROWS * seconds);
          life[i + 1] += clamp(damp - life[i + 1], -0.2 * seconds, 0.4 * seconds);
        }
      }
      first = false;
      lives.needsUpdate = true;
      for (const kind in plants) {
        drawPlants(kind, plants[kind], meshes[kind], shown);
      }
    },
  };

  function drawPlants(kind, list, crowd, { canal: dug, ditches }) {
    const [green, gold, straw] = TINTS[kind];
    let shownNow = 0;
    const isTree = /^(palm|fig)/.test(kind);
    if (dug > 0) {
      for (const plant of list) {
        const i = plant.cell * 4;
        // What drinks from a ditch waits for its water.
        const drinks = plant.ditch === undefined ? 1 : smooth(0, 0.6, ditches[plant.ditch]?.green ?? 0);
        const share = smooth(plant.from, plant.from + 0.42, life[i]) * drinks;
        // A tree that has grown stays where it is, and only dries up.
        plant.grown = isTree && !cells[plant.cell].built ? Math.max(plant.grown ?? 0, share) : share;
        const leftOut = spared.on && !isTree && (plant.turn * 5.1) % 1 < 0.5;
        if (leftOut || plant.grown < 0.03 || cityCovers(plant.x, plant.z)) {
          continue;
        }
        const size = plant.size * lerp(0.12, 1, plant.grown);
        stamp.position.set(plant.x, plant.y, plant.z);
        stamp.rotation.set(0, plant.turn, 0);
        stamp.scale.set(size * lerp(0.6, 1, plant.grown), size, size * lerp(0.6, 1, plant.grown));
        stamp.updateMatrix();
        crowd.setMatrixAt(shownNow, stamp.matrix);
        colour
          .copy(green)
          .lerp(gold, seasonLook.ripe.value)
          .lerp(straw, isTree ? 1 - share / plant.grown : life[i + 2]);
        colour.multiplyScalar(0.86 + ((plant.turn * 7.3) % 1) * 0.28);
        crowd.setColorAt(shownNow++, colour);
      }
    }
    crowd.count = shownNow;
    crowd.instanceMatrix.needsUpdate = true;
    crowd.instanceColor.needsUpdate = true;
  }
}
