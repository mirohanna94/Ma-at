// The people who work in the acacia woods. While they cut, a tree comes down each month, and the logs are trimmed, stacked and
// carried down to the river. While they plant, they dig holes and carry water out to the young trees.
import { groundHeight } from "../art/ground.js";
import { putThing } from "../art/river-life-models.js";
import { felledSoFar, treeSize, treeTurn } from "../art/acacia-marks.js";
import { clamp } from "../lib/maths.js";
import { riverZ } from "../map/geography.js";
import { fieldEdge } from "../map/river-shape.js";
import { WOODS, woodSpot } from "../map/wood-spots.js";
import { GROWN, placesToPlant, treesAt, treesToCut, woodWork } from "../rules/acacia.js";
import { crewsOf } from "../rules/city-crews.js";
import { workAt } from "./river-clock.js";
import { drawAtWork, drawCarrier, landShows, peopleShow } from "./river-people.js";

const A_MONTH = 60; // seconds that they need for a month's work while the pharaoh looks on
const FIRST_NUMBER = 3100;
const EACH = 14;
const FALLS_IN = 1.7; // seconds
const LIES_UNTIL = 9;
const CHIPS_GONE = 40;
const FIRST_CHILD = 4200;

const put = (name, x, z, turn = 0, size = 1) => putThing(name, x, groundHeight(x, z) + 0.02, z, turn, size);
const face = (x, z, goal) => Math.atan2(goal.x - x, goal.z - z);

// The tree that has just been cut through comes down, lies there, and is cut up.
export function fallingTree(tree, age, seasons, bigger = 1) {
  if (age < LIES_UNTIL) {
    const tilt = Math.PI * 0.47 * Math.min(1, age / FALLS_IN) ** 2.4;
    const size = treeSize(seasons, tree) * clamp((LIES_UNTIL - age) / 1.5, 0.01, 1) * bigger;
    putThing("acacia", tree.x, groundHeight(tree.x, tree.z), tree.z, treeTurn(tree), size, tilt);
  }
}

// Two with axes at one tree, one on each side of it.
export function chopAt(tree, number, beat, out = 0.3) {
  for (const side of [-1, 1]) {
    const x = tree.x + side * out;
    const z = tree.z + out * 0.4;
    drawAtWork(x, z, face(x, z, tree), "chop", number + (side + 1) / 2, beat + side * 1.6);
  }
}

const yardFor = ({ x, z, side }) => ({ x: x + 0.2, z: z - side * 1.15 });

// The brickmakers and potters go somewhere else while the wood beside them is being cut.
let yards = [];
export const woodcuttersStandOn = (x, z) =>
  yards.some((yard) => Math.abs(yard.x - x) < 2.7 && Math.abs(yard.z - z) < 3);

function cutting(wood, spots, edge, number, time, { month, age }, count) {
  const beat = time * 3 + number;
  const done = clamp(age / A_MONTH, 0.05, 1);
  const places = treesToCut(wood).slice(0, count);
  const felled = felledSoFar(wood);
  const standing = places.slice(felled.length).map((place) => spots[place]);
  const now = standing[0] ?? spots[places[places.length - 1]];
  const lastDown = spots[felled[felled.length - 1]];
  if (felled.length === month - 1 && lastDown) {
    fallingTree(lastDown, age, treesAt(wood)[felled[felled.length - 1]]);
    // A child gathers the chips for the ovens at home.
    const chips = clamp((CHIPS_GONE - age) / (CHIPS_GONE - LIES_UNTIL), 0, 1);
    if (chips) {
      put("woodChips", lastDown.x, lastDown.z + 0.16, treeTurn(lastDown), chips);
    }
  }
  const near = standing.filter((tree) => Math.hypot(tree.x - now.x, tree.z - now.z) < 4).slice(0, 2);
  near.forEach((tree, i) => {
    chopAt(tree, number + i * 2, beat + i * 2);
    // The chips pile up at its foot as they get through it.
    put("woodChips", tree.x, tree.z + 0.16, treeTurn(tree), 0.3 + 0.7 * done);
  });
  // Beside the wood, towards the river: a tree that has come down, and what has been made of others.
  const { side } = now;
  const yard = yardFor(now);
  yards.push(yard);
  put("fallenAcacia", yard.x - 0.6, yard.z, 0.2);
  drawAtWork(yard.x - 0.95, yard.z + 0.34, Math.PI * 0.95, "chop", number + 4, beat + 1);
  drawAtWork(yard.x - 0.35, yard.z + 0.42, Math.PI, "mould", number + 5, beat + 3);
  // Whoever has no tree left helps with the logs.
  for (let i = near.length * 2; i < 4; i++) {
    const x = yard.x - 1.15 + (i % 2) * 0.75;
    const z = yard.z - 0.34 - Math.floor(i / 2) * 0.1;
    drawAtWork(x, z, 0.1, i % 2 ? "mould" : "chop", number + i, beat + i * 2);
  }
  const heaps = Math.ceil(done * 2) + Math.min(2, month - 1);
  for (let i = 0; i < heaps; i++) {
    put("logHeap", yard.x + 0.55 + (i % 2) * 0.62, yard.z + side * -0.35 * Math.floor(i / 2));
  }
  const scraps = lastDown ?? now;
  const child = FIRST_CHILD + number;
  drawCarrier([scraps.x + 0.25, scraps.z + 0.3], [yard.x + 0.2, yard.z + 0.5], child, time, "basket", {
    child: true,
    speed: 0.4,
    rest: 3,
  });
  for (let i = 0; i < 3; i++) {
    drawCarrier([yard.x + 0.8, yard.z - side * 0.3], edge, number + 6 + i, time + i * 5, "plank");
  }
}

function planting(places, spots, trees, edge, number, time) {
  const beat = time * 3 + number;
  const holes = places.map((place) => spots[place]);
  holes.slice(0, 4).forEach((hole, i) => {
    const x = hole.x + 0.3;
    drawAtWork(x, hole.z, face(x, hole.z, hole), i % 2 ? "mould" : "hoe", number + 9 + i, beat + i * 2);
  });
  const young = spots.find((spot, i) => trees[i] > 0 && trees[i] < GROWN) ?? holes[0];
  if (young) {
    drawCarrier(edge, [young.x - 0.3, young.z], number + 13, time, "waterYoke");
  }
}

// Some of them are out in a dry valley with a new wood.
function newWoods(time) {
  crewsOf("wood").forEach((crew, index) => {
    const { newWood } = woodWork(crew);
    const spots = newWood && WOODS[newWood.id];
    if (spots && landShows(spots[0].x) && peopleShow(spots[0].x, 8)) {
      const { x, z } = spots[0];
      const tent = [x, z - Math.sign(z - riverZ(x)) * 3]; // where the donkeys leave the water
      const first = FIRST_NUMBER + index * EACH + 400;
      planting(newWood.places, spots, treesAt(newWood.id), tent, first, time + index * 5);
    }
  });
}

export function animateWoodcutters(time) {
  yards = [];
  newWoods(time);
  crewsOf("wood").forEach((crew, index) => {
    const { wood, cut, planted } = woodWork(crew);
    const spots = WOODS[wood];
    const middle = woodSpot(wood);
    if (!landShows(middle.x) || !peopleShow(middle.x, 8)) {
      return;
    }
    const trees = treesAt(wood);
    const number = FIRST_NUMBER + index * EACH;
    const x = spots[0].x;
    // Where the fields end, on the way to the river.
    const edge = [x, riverZ(x) + middle.side * (fieldEdge(x) + 0.6)];
    if (cut) {
      cutting(wood, spots, edge, number, time + index * 7, workAt(middle.x), cut);
    }
    if (planted) {
      const places = placesToPlant(wood).slice(0, Math.max(2, planted));
      planting(places, spots, trees, edge, number, time + index * 7);
    }
  });
}
