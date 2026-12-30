// Where the towns stand that come up by themselves, and what stands where in them.
// They take over land that farms may already be on, because the farms are what they grow out of.
import { riverZ } from "./geography.js";
import { DITCH_SPOTS, houseSpots } from "./land-spots.js";
import { fieldEdge } from "./river-shape.js";

// x, which bank (-1 is the west), and how far beyond the fields.
const PLACES = {
  buto: [-23.9, -1, 4.6],
  mendes: [-15, 1, 4.6],
  busiris: [-11.2, -1, 11.2], // behind the palace
  heliopolis: [-4.2, 1, 8.6],
  crocodilopolis: [24.2, -1, 9.4], // in the Fayum, beyond the band of desert
  hardai: [40, 1, 7],
  nekheb: [67.6, 1, 5.8],
  ombos: [72.2, 1, 6.4],
};
const REACH = 3.1;
const WIDER = { mendes: 3.6 }; // an arm of the river takes some of its ground
// No more than these are ever dug (MOST_DITCHES in src/rules/land.js).
export const DITCHES_MINDED = 10;
const ditches = DITCH_SPOTS.slice(0, DITCHES_MINDED);
// The middle is kept for the temple, and the street before it stays open.
const TEMPLE_HALF_WIDTH = 1;
const TEMPLE_HALF_DEPTH = 0.85;

// The crocodiles' lake lies between their town and the river.
const [lakeX, lakeSide, lakeAway] = PLACES.crocodilopolis;
export const LAKE = {
  x: lakeX - 0.2,
  z: riverZ(lakeX) + lakeSide * (fieldEdge(lakeX) + lakeAway) + 3.1,
  reach: 1.25,
};
const inLake = (x, z, room) => Math.hypot(x - LAKE.x, z - LAKE.z) < LAKE.reach + room;

export const SETTLEMENT_SPOTS = Object.fromEntries(
  Object.entries(PLACES).map(([id, [x, side, away]]) => {
    const z = riverZ(x) + side * (fieldEdge(x) + away);
    const houses = houseSpots(x, z, side, TEMPLE_HALF_WIDTH, TEMPLE_HALF_DEPTH, WIDER[id] ?? REACH).filter(
      (house) =>
        !inLake(house.x, house.z, 0.5) &&
        !ditches.some((ditch) => ditch.side === side && Math.abs(ditch.x - house.x) < 0.6),
    );
    return [id, { x, z, side, houses }];
  }),
);

// The place for what the pharaoh said should be built, in front of the temple and a little to the side.
export const openPlace = ({ x, z }) => ({ x: x + 1.3, z: z + 1.35 });

export function insideSettlement(id, houses, x, z) {
  const spot = SETTLEMENT_SPOTS[id];
  if (id === "crocodilopolis" && inLake(x, z, 0.7)) {
    return true;
  }
  const last = spot.houses[Math.min(Math.ceil(houses), spot.houses.length) - 1];
  const reach = Math.max(1.6, last ? last.far : 0) + 0.8;
  return Math.hypot(x - spot.x, z - spot.z) < reach;
}
