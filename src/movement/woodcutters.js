// The people who work in the acacia woods. While they cut, a tree comes down each month, is dragged to their yard and
// chopped up there (tree-felling.js), and the logs are carried down to the river. While they plant, they dig holes and carry water out to the young trees.
import { groundHeight } from "../art/ground.js";
import { LOGS_IN_TREE } from "../art/acacia-models.js";
import { putThing } from "../art/river-life-models.js";
import { felledSoFar, treeSize, treeTurn } from "../art/acacia-marks.js";
import { clamp } from "../lib/maths.js";
import { riverZ } from "../map/geography.js";
import { fieldEdge } from "../map/river-shape.js";
import { GROWING_SPOTS } from "../map/growing-town-spots.js";
import { WOODS, woodSpot } from "../map/wood-spots.js";
import { GROWN, placesToPlant, treesAt, treesToCut, woodWork } from "../rules/acacia.js";
import { crewsOf } from "../rules/city-crews.js";
import { workAt } from "./river-clock.js";
import { tendingOf } from "../growing-towns/tending.js";
import { livingGrowingTowns, wayOf } from "../growing-towns/store.js";
import { drawAtWork, drawCarrier, drawWalking, landShows, peopleShow } from "./river-people.js";
import { skillShown } from "./skill-shown.js";
import { chopTree, logPlace, TREE_TAKES, treeBecomesLogs } from "./tree-felling.js";

const A_MONTH = 60; // seconds that they need for a month's work while the pharaoh looks on
const FIRST_NUMBER = 3100;
const EACH = 14;
const FALLS_IN = 1.7; // seconds
const LIES_UNTIL = 9;
const PACE = 0.5;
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

// The logs of the month before go down to the river, one to each carrier, and are stacked there.
function logsGoToTheRiver(logs, edge, number, now) {
  logs.forEach(([x, z, lift], i) => {
    const to = [edge[0] + 0.3 + (i % 4) * 0.02, edge[1] + (i % 4) * 0.092];
    const far = Math.hypot(to[0] - x, to[1] - z);
    const begins = 2 + i * 4;
    const share = clamp(((now - begins) * PACE) / far, 0, 1);
    const [atX, atZ] = [x + (to[0] - x) * share, z + (to[1] - z) * share];
    const turn = Math.atan2(to[0] - x, to[1] - z);
    if (share > 0 && share < 1) {
      drawWalking(atX, atZ, turn, share * far, number + i, { load: "inHands" });
      const [handX, handZ] = [atX + Math.sin(turn) * 0.2, atZ + Math.cos(turn) * 0.2];
      putThing("acaciaLog", handX, groundHeight(atX, atZ) + 0.37, handZ, turn);
    } else {
      putThing("acaciaLog", atX, groundHeight(atX, atZ) + (share ? 0.05 : lift), atZ);
      const [standX, standZ] = share ? [atX + 0.35, atZ + 0.1 * i] : [x + 0.45 + 0.2 * i, z + 0.3];
      drawAtWork(standX, standZ, share ? -Math.PI / 2 : Math.PI, "watch", number + i, now * 3 + i);
    }
  });
}

function cutting(wood, spots, edge, number, time, { month, age }, count, { pace, children }) {
  const beat = time * 3 * pace + number;
  const places = treesToCut(wood).slice(0, count);
  const felled = felledSoFar(wood);
  const standing = places.slice(felled.length).map((place) => spots[place]);
  // Beside the wood, towards the river: every tree is dragged here and chopped up.
  const yard = yardFor(spots[places[0]]);
  yards.push(yard);
  const fresh = felled.length === month - 1 && felled.length > 0;
  const before = month - 3; // the tree whose logs are carried off this month
  const share = clamp(age / TREE_TAKES, 0, 1);
  felled.forEach((place, order) => {
    const newest = fresh && order === felled.length - 1;
    const taken = order <= before ? LOGS_IN_TREE : 0;
    treeBecomesLogs(spots[place], newest ? share : 1, yard, number + 4, {
      order: order % 2,
      taken,
      alone: !newest,
    });
  });
  if (felled[before] !== undefined) {
    const logs = Array.from({ length: LOGS_IN_TREE }, (_, log) => logPlace(yard, before % 2, log));
    logsGoToTheRiver(logs, edge, number + (fresh ? 700 : 4), age);
  }
  for (let i = 0; i < Math.min(before, felled.length) * LOGS_IN_TREE; i++) {
    const [x, z] = [edge[0] + 0.8 + Math.floor(i / 4) * 0.35, edge[1] + (i % 4) * 0.092];
    put("acaciaLog", x, z, 0, 1);
  }
  // While one tree is seen to, two more people are at the next. In the first month there is none on the ground yet.
  const near = standing.filter((tree) => Math.hypot(tree.x - standing[0].x, tree.z - standing[0].z) < 4);
  near.slice(0, month > 1 ? 1 : 2).forEach((tree, i) => {
    chopTree(tree, number + (i ? 4 : 0), beat + i * 2, clamp(age / A_MONTH, 0.05, 1));
  });
  // Their children try it on a branch, once there's something to learn.
  for (let i = 0; i < children; i++) {
    const [x, z] = [yard.x - 0.75 + i * 0.36, yard.z + 0.95 + (i % 2) * 0.12];
    put("acaciaLog", x, z - 0.2, 0.4 + i, 0.45);
    drawAtWork(x, z, Math.PI, "maul", FIRST_CHILD + number + 1 + i, (time - i * 0.4) * 2.2, { child: true });
  }
  const scraps = spots[felled.at(-1)] ?? standing[0];
  const child = FIRST_CHILD + number;
  drawCarrier([scraps.x + 0.25, scraps.z + 0.3], [yard.x - 0.9, yard.z + 0.5], child, time, "basket", {
    child: true,
    speed: 0.4,
    rest: 3,
  });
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

// The people of a town beside a wood. They cut a tree now and then, and plant and water young ones all the year round. What they
// cut goes to the town, and not to the river.
function townsTend(time) {
  livingGrowingTowns()
    .filter((id) => wayOf(id) === "wood")
    .forEach((id, index) => {
      const { wood, cut, planted } = tendingOf(id);
      const spots = WOODS[wood];
      const middle = spots[0];
      if (!landShows(middle.x) || !peopleShow(middle.x, 8)) {
        return;
      }
      const town = GROWING_SPOTS[id];
      const [awayX, awayZ] = [town.x - middle.x, town.z - middle.z];
      const share = 1 - 3.3 / Math.hypot(awayX, awayZ);
      const edge = [middle.x + awayX * share, middle.z + awayZ * share]; // between the trees and the houses
      const number = FIRST_NUMBER + 700 + index * EACH * 2;
      const crewCuts = crewsOf("wood").some((crew) => woodWork(crew).wood === wood && woodWork(crew).cut);
      if (cut.length && !crewCuts) {
        cutting(wood, spots, edge, number, time + index * 7, workAt(middle.x), cut.length, {
          pace: 1,
          children: 1,
        });
      }
      if (planted.length) {
        planting(planted, spots, treesAt(wood), edge, number, time + index * 5);
      }
    });
}

export function animateWoodcutters(time) {
  yards = [];
  newWoods(time);
  townsTend(time);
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
      cutting(wood, spots, edge, number, time + index * 7, workAt(middle.x), cut, skillShown(crew));
    }
    if (planted) {
      const places = placesToPlant(wood).slice(0, Math.max(2, planted));
      planting(places, spots, trees, edge, number, time + index * 7);
    }
  });
}
