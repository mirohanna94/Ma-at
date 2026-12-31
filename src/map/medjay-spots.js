// Where the Medjay live: in the sand across the river from Thebes, where the royal tombs are. Farms don't reach that far.
import { CITY_SPOTS, riverZ } from "./geography.js";
import { PALACE_SPOT } from "./palace-spot.js";

const thebes = CITY_SPOTS.find(({ id }) => id === "wst");
export const MEDJAY_POST = { x: thebes.x, z: riverZ(thebes.x) - 22.8, side: 1 };

// From the middle of the post, at the size of its own small scene (src/art/small-scenes.js). Towards the river is +z.
export const TOMBS = [
  [-1.9, -3.1],
  [0.3, -3.4],
  [2.4, -3],
];
export const TOWER = [3.7, -0.9];
// `tracks` is how far down the yard the footprints are that the children learn from.
export const YARD = { x: -0.5, z: 1.3, halfWide: 2.05, halfDeep: 1.05, tracks: 0.62 };

// On both sides of the palace gate, outside it.
export const GATE_POSTS = [-0.62, 0.62].map((along) => ({
  x: PALACE_SPOT.x + along,
  z: PALACE_SPOT.z + 0.55,
}));
