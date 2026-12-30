// The desert far from the river: the places where people settle when Egypt does well, and the track to the gold mine.
import { fromRiver, riverZ, stretchX, VALLEY_MOUTH, WIDER, workSpot } from "./geography.js";
import { fieldEdge } from "./river-shape.js";

// How far the desert has come to life at one place: a well, then trees and a hut, then a garden, then all of it.
export const DESERT_STAGES = 4;

// In the order they are settled, so that both sides of the river come to life together.
// Later places are only added at the end, because saved games count along this list.
export const DESERT_PLACES = [
  { x: 27, z: 20, kind: "wells" },
  { x: 29, z: -26, kind: "oasis" },
  { x: 68, z: 20.5, kind: "medjay" },
  { x: 46, z: -24.5, kind: "wells" },
  { x: 8, z: 20.5, kind: "medjay" },
  { x: 63, z: -26.5, kind: "oasis" },
  { x: 86, z: 19.5, kind: "traders" },
  { x: -9, z: -22.5, kind: "wells" },
  { x: 80, z: -24.5, kind: "medjay" },
  { x: 95, z: 9, kind: "traders" },
].map((place) => {
  const side = Math.sign(place.z - riverZ(place.x));
  return { ...place, z: place.z + side * WIDER, side };
});

// The way from a place to where the fields begin, with a bend in it.
export function wayToFields({ x, z, side }, bend = 3, edge = fieldEdge) {
  const goalX = x > stretchX(27) - 3 ? stretchX(27) - 5 : x + (x % 2 ? 3 : -3);
  const goalZ = riverZ(goalX) + side * (edge(goalX) + 10);
  const points = [];
  for (let i = 0; i <= 10; i++) {
    const share = i / 10;
    points.push([
      x + (goalX - x) * share + Math.sin(share * Math.PI) * bend,
      z + side * -1.1 * Math.min(1, share * 4) + (goalZ - z + side * 1.1) * share,
    ]);
  }
  return points;
}

// From behind the red rocks, where the donkeys are loaded, down the dry valley to the river.
const mine = workSpot("mine");
const mouthZ = riverZ(VALLEY_MOUTH[0]) + VALLEY_MOUTH[1];
export const MINE_WELL = { x: mine.x + 1.5, z: mine.z - 5.2 };
export const MINE_FAR_WELL = { x: mine.x - 2, z: mine.z - 10 };
export const MINE_DEPOT = { x: VALLEY_MOUTH[0], z: mouthZ };
export const MINE_TRACK = [
  [mine.x - 2.1, mine.z - 2.3],
  [mine.x - 0.8, mine.z - 3.4],
  [mine.x + 0.5, mine.z - 5],
  [mine.x + 0.3, mine.z - 6.8],
  [mine.x - 1.2, mine.z - 8.6],
  [mine.x - 0.9, mine.z - 10.6],
  [mine.x + 0.4, mine.z - 12.4],
  [mine.x - 0.3, mine.z - 14],
  [mine.x - 1.5, mouthZ - 0.4],
  [mine.x - 2.3, mouthZ - 2.4],
];

// The road that builders can lay over it begins at the north side of Thebes (src/map/road-lines.js), which leaves it room.
export const MINE_ROAD = [[52.7, 4.4], [51.2, 6.2], ...[...MINE_TRACK].reverse().slice(2)];
const HALF_STREET = 0.5;
export const nearMineRoad = (x, z) =>
  MINE_ROAD.slice(1).some(([toX, toZ], i) => {
    const [fromX, fromZ] = MINE_ROAD[i];
    const [dx, dz] = [toX - fromX, toZ - fromZ];
    const share = Math.max(0, Math.min(1, ((x - fromX) * dx + (z - fromZ) * dz) / (dx * dx + dz * dz)));
    return Math.hypot(x - fromX - dx * share, z - fromZ - dz * share) < HALF_STREET;
  });

// The copper mine is found later, in the hills on the way to the Red Sea. Its track keeps clear of the farms.
const copper = workSpot("copper");
const copperLanding = 15.8;
export const COPPER_WELL = { x: copper.x + 1.5, z: copper.z - 5 };
export const COPPER_DEPOT = { x: copperLanding, z: riverZ(copperLanding) + fromRiver(7) };
export const COPPER_TRACK = [
  [copper.x - 1.8, copper.z - 1.8],
  [copper.x - 1.2, copper.z - 3.4],
  [copper.x + 0.4, copper.z - 5],
  [copper.x - 0.2, copper.z - 7],
  [copper.x - 1.4, copper.z - 9],
  [copperLanding, copper.z - 11],
  [copperLanding, COPPER_DEPOT.z - 0.4],
  [copperLanding, COPPER_DEPOT.z - 1.6],
];

// Points along a line of points, evenly spaced, each with the way ahead.
export function alongTrack(points, apart) {
  const found = [];
  let left = 0;
  for (let i = 1; i < points.length; i++) {
    const [fromX, fromZ] = points[i - 1];
    const dx = points[i][0] - fromX;
    const dz = points[i][1] - fromZ;
    const length = Math.hypot(dx, dz);
    let walked = left;
    for (; walked < length; walked += apart) {
      found.push({ x: fromX + (dx * walked) / length, z: fromZ + (dz * walked) / length, dx, dz });
    }
    left = walked - length;
  }
  return found;
}

// Red cliffs on both sides of the dry valley that the gold road comes down, and of the copper valley, worn into steps by the wind.
// Each: along, away, how wide and how high.
export const MINE_HILLS = [
  [-7, 0.2, 2, 2.1],
  [-5.6, -2.4, 1.4, 1.4],
  [-6.6, -4.6, 1.5, 1.1],
  [6, -1.6, 1.9, 2.3],
  [7.9, 0.8, 1.7, 1.5],
  [5, -4.2, 1.2, 1.3],
  [6.4, -6.4, 1.3, 0.8],
  [-7.6, 2.8, 1.1, 0.8],
];
