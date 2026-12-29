// Thebes as a plan that other things can read, such as a battle in its streets: where people can walk, stand and hide. Every
// city that is drawn at its true size gives one in this same form. All numbers are metres. x goes east, away from the river,
// z goes south, and y is up.
//
//   streets   { x0, z0, x1, z1, wide }: the middle of each street, from end to end. They all run along x or along z
//   roofs     { x, z, y, wide, deep, turn }: a flat roof, with y at its floor and `wide` along x before the turn
//   gates     { name, x, z, wide, turn, tall }: an opening in a wall. `turn` is the way you face when you go in
//   walls     { x0, z0, x1, z1, tall, thick }: what stops people. There is no way through except at a gate
//   squares   { name, x, z, wide, deep }: open ground where many people have room
//   places    { temple, granary, quay, house, market }: { x, z, wide, deep, door: [x, z] }
//   comesFrom where an enemy can arrive: { river: [[x, z]], desert: [[x, z]] }
//   road      { from: [x, z], to: [x, z], wide }: the great road, from the quay to the temple gate
//   guard     [x, z]: where the guard stands, across the road
//   wallLine  { x0, z0, x1, z1 }: where a city wall crosses, or would if the city had one
//   behind    { x, z, wide, deep }: the first room behind the temple gate
//   bins      [[x, z]]: the granary's bins, each 9 metres square
//   wayRound  [[x, z]]: from the river to the granary without using the great road
//   blocks    { x, z, wide, deep }: whatever nobody can walk through, apart from the houses, which are under the roofs
//   ground    (x, z) => y
import { height, HOMES, river } from "./land.js";
import { townPlan } from "./houses.js";
import { GROUND } from "./quarters.js";
import { chance } from "./tools.js";

const EAST = -Math.PI / 2; // facing east, towards the temple
const SOUTH = 0;
const NORTH = Math.PI;
const GARDEN = 9;
const HOUSE = 9.8;
// The floor of the lowest roof of each kind of house (houses.js), before it is stretched.
const roofFloor = Array.from({ length: GARDEN }, (_, kind) => chance(100 + kind * 13).between(3, 3.8));

let plan;
export function thebesPlan() {
  if (plan) {
    return plan;
  }
  const { plots, streets } = townPlan();
  const quarterGate = (side) => {
    const { x, z, turn } = GROUND[side];
    const near = turn ? 1 : -1;
    return { name: side, x, z: z + near * 83, wide: 13, turn: turn ? NORTH : SOUTH, tall: 6.4 };
  };
  const wall = (x0, z0, x1, z1, tall, thick) => ({ x0, z0, x1, z1, tall, thick });
  plan = {
    streets: [...streets, { x0: -232, z0: 0, x1: -2, z1: 0, wide: 21 }],
    roofs: plots
      .filter((plot) => plot.kind !== GARDEN && !plot.guild)
      .map((plot) => ({
        x: plot.x,
        z: plot.z,
        y: plot.y + roofFloor[plot.kind] * plot.sy,
        wide: HOUSE * plot.sx,
        deep: HOUSE * plot.sz,
        turn: plot.turn,
      })),
    gates: [
      { name: "temple", x: 7, z: 0, wide: 8, turn: EAST, tall: 20 },
      quarterGate("south"),
      quarterGate("north"),
    ],
    walls: [
      wall(7, -49, 7, -4, 32, 13),
      wall(7, 4, 7, 49, 32, 13),
      wall(84, -46, 284, -46, 11, 2),
      wall(84, 46, 284, 46, 11, 2),
      wall(284, -46, 284, 46, 11, 2),
      wall(-27, 33, -27, 79, 3, 1),
      wall(-57.5, 33.5, -26.5, 33.5, 3, 1),
      wall(-57.5, 78.5, -26.5, 78.5, 3, 1),
    ],
    squares: [
      { name: "market", x: -178, z: 70, wide: 116, deep: 88 },
      { name: "before the temple", x: -80, z: 0, wide: 130, deep: 21 },
      { name: "neighbourhood", x: HOMES.x, z: HOMES.z, wide: 44, deep: 36 },
      { name: "south", x: GROUND.south.x, z: GROUND.south.z - 14, wide: 64, deep: 14 },
      { name: "north", x: GROUND.north.x, z: GROUND.north.z + 14, wide: 64, deep: 14 },
    ],
    places: {
      temple: { x: 146, z: 0, wide: 278, deep: 98, door: [-3, 0] },
      granary: { x: -42, z: 56, wide: 31, deep: 45, door: [-60, 56] },
      quay: { x: river(66) + 142, z: 66, wide: 10, deep: 60, door: [river(66) + 150, 66] },
      house: { x: -62, z: 5.5, wide: 8, deep: 8, door: [-66, 3] },
      market: { x: -178, z: 70, wide: 116, deep: 88, door: [-178, 24] },
    },
    comesFrom: {
      river: [-300, -120, 60, 240, 420].map((z) => [river(z) + 142, z]),
      desert: [
        [250, -820],
        [820, -300],
        [900, 200],
        [250, 900],
      ],
    },
    road: { from: [-236, 0], to: [-2, 0], wide: 21 },
    guard: [-150, 0],
    wallLine: { x0: -250, z0: -620, x1: -250, z1: 700 },
    behind: { x: 42, z: 0, wide: 54, deep: 100 },
    bins: Array.from({ length: 6 }, (_, k) => [-35 - (k % 2) * 11, 43 + Math.floor(k / 2) * 13]),
    wayRound: [
      [-440, 121.4],
      [-323.4, 121.4],
      [-323.4, 113.8],
      [-220.7, 113.8],
      [-118, 113.8],
      [-90, 84],
      [-62, 56],
    ],
    blocks: [
      { x: 146, z: -48, wide: 278, deep: 4 },
      { x: 146, z: 48, wide: 278, deep: 4 },
      { x: 7, z: -26.5, wide: 13, deep: 45 },
      { x: 7, z: 26.5, wide: 13, deep: 45 },
      { x: -34, z: -72, wide: 30, deep: 13 }, // the House of Life
    ],
    ground: height,
  };
  return plan;
}
