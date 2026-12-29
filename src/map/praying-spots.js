// Where people pray to the golden god of a city. `turn` is the way they face.
import { cityMiddle } from "./city-lots.js";
import { RIVERSIDE_CITIES } from "./sites.js";

const BEHIND = Math.PI;

// Where a side channel runs past the god's feet, they pray beside him.
export function prayingSpot(index, at) {
  const { x, z, side } = cityMiddle(index, at);
  return at === undefined && RIVERSIDE_CITIES.includes(index) && side < 0
    ? { x: x + 2.2, z: z + 1.35, turn: -Math.PI / 2 }
    : { x: x + 1.25, z: z + 2.42, turn: BEHIND };
}

// Whether a palm here would hide the people from whoever looks at the map.
export function hidesPeoplePraying(x, z, index) {
  const spot = prayingSpot(index);
  const [left, right] = spot.turn === BEHIND ? [1.3, 1.3] : [0.5, 2.1];
  return x > spot.x - left && x < spot.x + right && z > spot.z - 0.8 && z < spot.z + 2.4;
}
