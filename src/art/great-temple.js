// The temples of a city drawn at the size a city had: a small one that is pulled down and built bigger, up to a great house of
// the god with two gates, a hall full of columns, a holy lake and stores. Its front is at +z.
import { yardsOf } from "../map/district-ground.js";
import { Group } from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { column, cornice, GOLD, LIMEWASH, mast, obelisk, pylon, silo, sloping } from "./city-parts.js";
import { CITY_LOOKS, ownThings, terracedTemple } from "./city-buildings.js";
import { godShapes, goldenLook } from "./gods.js";
import { addMesh, box, builtMaterial, stoneMaterial } from "./shapes.js";
import { world } from "./stage.js";
import { carvingsOn, piecesOn } from "./temple-carvings.js";
import { addBaboons, beforeWriting, carvingsOfWriting, templeOfWriting } from "./temple-of-writing.js";
import { aged } from "./worn.js";
import { chance } from "../lib/chance.js";
import { HOUSE_SIZE } from "../map/city-plan.js";

const STONE = "#f0d6a2";
const BRICK = "#e6c48d";
const PAVING = "#ecd5a6";
const RED = "#b5482f";
const BLUE = "#2f5da0";
const HALF = 3.5; // half as wide as the walls around it
const BACK = -8.8;

function wall(x0, z0, x1, z1) {
  const long = Math.hypot(x1 - x0, z1 - z0);
  const across = z0 === z1;
  const [x, z] = [(x0 + x1) / 2, (z0 + z1) / 2];
  const parts = [
    across
      ? sloping(long, 0.62, 0.24, 0.03, BRICK, x, 0, z)
      : sloping(0.24, 0.62, long, 0.03, BRICK, x, 0, z),
  ];
  const teeth = Math.round(long / 0.24);
  for (let i = 0; i < teeth; i++) {
    const at = ((i + 0.5) / teeth - 0.5) * long;
    parts.push(
      across ? box(0.13, 0.09, 0.1, BRICK, x + at, 0.62, z) : box(0.1, 0.09, 0.13, BRICK, x, 0.62, z + at),
    );
  }
  return parts;
}

// The gates of a great temple and of a small one.
const GREAT_GATES = [
  { z: 0, width: 4, height: 2.5, depth: 0.62, fine: 1 },
  { z: -2.9, width: 3.3, height: 1.9, depth: 0.5, fine: 1 },
];
const SMALL_GATES = [{ z: 0, width: 3.2, height: 1.9, depth: 0.5, fine: 0.9 }];

function greatTemple(carved) {
  const parts = [
    ...wall(-HALF, 0, -1.9, 0),
    ...wall(1.9, 0, HALF, 0),
    ...wall(-HALF, BACK, HALF, BACK),
    ...wall(-HALF, 0, -HALF, BACK),
    ...wall(HALF, 0, HALF, BACK),
    box(7, 0.02, 8.8, PAVING, 0, 0, -4.4),
    ...GREAT_GATES.flatMap((gate) => pylon({ ...gate, stone: STONE, carved })),
  ];
  for (const side of [-1, 1]) {
    parts.push(
      ...mast(side * 0.5, 0.42, 3.05, BLUE),
      ...mast(side * 1.45, 0.42, 3.05, RED),
      ...obelisk(side * 0.72, 0.95, 2.1),
      box(0.06, 0.95, 2.3, STONE, side * 1.62, 0, -1.6),
      box(0.5, 0.07, 2.3, "#ead5a8", side * 1.4, 0.95, -1.6),
      box(0.08, 0.98, 2.2, STONE, side * 1.52, 0, -4.3),
      ...obelisk(side * 0.8, -5.5, 2.5),
    );
    for (let i = 0; i < 7; i++) {
      parts.push(...column(side * 1.2, 0.02, -0.6 - i * 0.32, 0.93, 0.055));
    }
    // The rows of sphinxes on the way from the river.
    for (let i = 0; i < 9; i++) {
      const z = 1.35 + i * 0.29;
      parts.push(
        box(0.13, 0.09, 0.32, "#e3cfa4", side * 0.42, 0, z),
        box(0.09, 0.09, 0.22, "#f0dfb8", side * 0.42, 0.09, z - 0.02),
        box(0.08, 0.1, 0.08, "#e8bd77", side * 0.42, 0.16, z + 0.1),
      );
    }
  }
  // The hall of columns. The middle of its roof is raised, to let in the light.
  for (let i = 0; i < 6; i++) {
    for (const x of [-1.25, -0.85, -0.45, 0.45, 0.85, 1.25]) {
      const middle = Math.abs(x) < 0.5;
      parts.push(...column(x, 0.02, -3.45 - i * 0.34, middle ? 1.35 : 0.98, middle ? 0.085 : 0.06));
    }
  }
  parts.push(
    box(3.1, 0.09, 2.2, STONE, 0, 1, -4.3),
    box(1.15, 0.3, 2.2, STONE, 0, 1.09, -4.3),
    ...cornice(1.15, 2.2, BLUE, 0, 1.39, -4.3),
    box(3.1, 0.98, 0.08, STONE, 0, 0, -5.4),
    // The god's own rooms, at the back.
    sloping(2.3, 0.9, 2, 0.04, STONE, 0, 0, -6.45),
    ...cornice(2.3, 2, RED, 0, 0.9, -6.45),
    box(0.8, 0.22, 0.9, GOLD, 0, 1, -6.6),
    // The holy lake.
    box(1.35, 0.04, 1.9, "#e8d2a2", 2.5, 0.01, -6.3),
    box(1.15, 0.05, 1.7, "#3f9a97", 2.5, 0.012, -6.3),
  );
  for (let i = 0; i < 4; i++) {
    for (const x of [-2.95, -2.5]) {
      parts.push(...silo(x, -5.6 - i * 0.55, 1.35));
    }
  }
  for (let i = 0; i < 3; i++) {
    parts.push(
      box(0.55, 0.38, 0.9, LIMEWASH, -2.6, 0, -1.6 - i * 1.1),
      box(0.5, 0.02, 0.85, "#a87b48", -2.6, 0.38, -1.6 - i * 1.1),
    );
  }
  return parts;
}

function smallTemple(stone, carved) {
  const parts = [
    box(4.6, 0.02, 6, PAVING, 0, 0, -2.2),
    ...SMALL_GATES.flatMap((gate) => pylon({ ...gate, stone, carved })),
    box(2.6, 0.95, 1.7, STONE, 0, 0, -2.9),
    ...cornice(2.6, 1.7, BLUE, 0, 0.95, -2.9),
    box(1.7, 0.7, 1.1, STONE, 0, 0, -4.2),
    sloping(4.6, 0.55, 0.18, 0.02, BRICK, 0, 0, -5.2),
  ];
  for (const side of [-1, 1]) {
    parts.push(
      ...obelisk(side * 0.8, 0.8, 1.6),
      ...mast(side * 0.8, 0.36, 2.4, side > 0 ? RED : BLUE),
      sloping(0.18, 0.55, 6, 0.02, BRICK, side * 2.25, 0, -2.2),
    );
    for (let i = 0; i < 5; i++) {
      parts.push(...column(side, 0.02, -0.55 - i * 0.32, 0.85, 0.06));
    }
  }
  return parts;
}

const shapes = {};
const STONES = [STONE, "#f1e6cc", "#e2a78f"];
// Gods of one kind have the same kind of temple, whatever city they live in. The ids are of the cities that the gods come from.
const WRITING = ["hrm"];
const WRITING_SIZE = { small: 1, great: 1.25 };
// `kind` is "small" or "great", and `city` the id of the city it stands in, which decides its stone. `god` is the id of the city that its
// god comes from: what the temple looks like and what stands in front of it go with the god.
export function buildTemple(kind, number = 0, city = "wst", god = city) {
  const own = city !== "wst";
  const carved = yardsOf(city).length > 0;
  const name = kind + (kind === "small" ? number % 3 : "") + (own ? city + god : "");
  const isOfWriting = WRITING.includes(god);
  if (!shapes[name]) {
    const stone = own ? CITY_LOOKS[city].stone : STONES[number % 3];
    const parts = isOfWriting
      ? resized(templeOfWriting(stone), WRITING_SIZE[kind], 0)
      : kind === "small"
        ? god === "abd"
          ? stepsOfOsiris()
          : smallTemple(stone, carved)
        : greatTemple(carved);
    if (own) {
      parts.push(...(isOfWriting && carved ? beforeWriting() : inFront(god, kind === "small" ? 1.5 : 1.9)));
    }
    // A town that you walk into has a landing and paving of its own (stone-quay.js).
    if (!carved && (own || kind === "great")) {
      parts.push(...landing(kind));
    }
    const trees = parts.filter(({ userData }) => userData.isTree);
    shapes[name] = {
      // Sharp light would show every bend in the walls of a town that you walk into, and every crack between their pieces.
      built: aged(
        mergeGeometries(parts.filter(({ userData }) => !userData.isTree)),
        carved ? { much: 0 } : {},
      ),
      trees: trees.length ? aged(mergeGeometries(trees)) : null,
    };
  }
  const group = new Group();
  const { built, trees } = shapes[name];
  addMesh(built, carved ? stoneMaterial : builtMaterial, 0, 0, 0, 0, group);
  if (trees) {
    addMesh(trees, builtMaterial, 0, 0, 0, 0, group).userData.isTree = true;
  }
  if (carved && isOfWriting) {
    const size = WRITING_SIZE[kind];
    addBaboons(group, size);
    piecesOn(
      group,
      "thoth",
      carvingsOfWriting().map((one) => ({ ...one, at: one.at.map((far) => far * size), z: one.z * size })),
    );
  } else if (carved && god !== "abd") {
    carvingsOn(group, kind === "small" ? SMALL_GATES : GREAT_GATES, god === "mem");
  }
  return group;
}

const resized = (parts, size, z) => parts.map((part) => part.scale(size, size, size).translate(0, 0, z));
const inFront = (city, size) => resized(ownThings(city), size, 0.35);
// The temple of Abydos climbs the slope in steps, and has no gate.
const stepsOfOsiris = () => [
  box(4.6, 0.02, 6, PAVING, 0, 0, -2.2),
  ...resized(terracedTemple(CITY_LOOKS.abd), 3.4, 0),
];
// The paved way to the river, and the quay of a great temple.
const landing = (kind) =>
  kind === "great"
    ? [
        box(0.62, 0.025, 3.9, PAVING, 0, 0, 2.2),
        box(1.7, 0.14, 1, "#e6cb95", 0, -0.03, 4.25),
        box(1.9, 0.09, 0.3, "#dcbb84", 0, -0.03, 4.8),
      ]
    : [box(0.7, 0.025, 2.6, PAVING, 0, 0, 1.8)];

// A brick wall around the whole city, open towards the river.
// { group, parts: [{ side, whole, broken }] }, where side is 0 for its back and -1 or 1 for its ends, as in city-harm.js.
export function buildCityWall({ wall: { wide, deep }, toMap, facing }, floor) {
  const at = toMap(0, 0);
  const group = new Group();
  group.position.set(at.x, floor, at.z);
  group.rotation.y = facing;
  group.scale.setScalar(HOUSE_SIZE);
  world.add(group);
  const tower = (x, z) => sloping(0.7, 1.05, 0.7, 0.05, BRICK, x, 0, z);
  const ends = (x) => [
    ...wall(x, -deep, x, -0.6),
    ...[0.66, 0.36, 0.06].map((share) => tower(x, -deep * share - 0.4)),
  ];
  const back = [
    ...wall(-wide, -deep, wide, -deep),
    ...[-wide, -wide / 2, 0, wide / 2, wide].map((x) => tower(x, -deep)),
  ];
  const sides = [
    [0, back, (share) => [(share - 0.5) * 2 * wide, -deep]],
    [-1, ends(-wide), (share) => [-wide, -deep + share * (deep - 0.6)]],
    [1, ends(wide), (share) => [wide, -deep + share * (deep - 0.6)]],
  ];
  const parts = sides.map(([side, shape, along]) => ({
    side,
    whole: addMesh(aged(mergeGeometries(shape)), builtMaterial, 0, 0, 0, 0, group),
    broken: addMesh(aged(mergeGeometries(brokenWall(along, side))), builtMaterial, 0, 0, 0, 0, group),
  }));
  return { group, parts };
}

// Stumps with gaps between them, and what has fallen at their feet.
function brokenWall(along, side) {
  const dice = chance(41 + side);
  return Array.from({ length: 34 }, (_, i) => {
    const [x, z] = along((i + 0.5) / 34);
    const middle = 1 - Math.abs(i / 17 - 1);
    const high = Math.max(0.05, 0.62 - middle * 0.55 + (dice() - 0.5) * 0.45);
    const fallen = [dice() - 0.5, dice() - 0.5];
    return [
      box(side ? 0.32 : 0.5, high, side ? 0.4 : 0.32, i % 3 ? BRICK : "#5b4231", x, 0, z),
      box(0.17, 0.11, 0.14, BRICK, x + fallen[0], 0, z + fallen[1] * 1.2, dice() * 3),
    ];
  }).flat();
}

// There is room for a sledge between here, the gate and the obelisk.
export const GOD_STANDS = { x: 1.15, z: 0.64 };
// The golden god on both sides of the gate, once the pharaoh has given the city its statue. Without heads, if they've been cut off.
export function buildTempleGods(city) {
  const { body, head } = godShapes(city);
  const group = new Group();
  const figures = [-1, 1].map((side) => {
    const one = new Group();
    one.position.set(side * GOD_STANDS.x, 0.02, GOD_STANDS.z);
    one.scale.setScalar(1.15);
    group.add(one);
    addMesh(box(0.5, 0.2, 0.5, "#e6cb95"), builtMaterial, 0, 0, 0, 0, one);
    return [body, head].map((shape) => addMesh(shape, goldenLook, 0, 0, 0, 0, one));
  });
  return { group, figures, heads: figures.map(([, own]) => own) };
}
