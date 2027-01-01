// Where the people of a scene wait until it begins, and how they walk to it and back. They stay on the open ground beside the
// city, because people in its streets are drawn smaller than people outside: whoever came out of a street would have to grow
// on the way. They stand there before it begins, and stay when it's over, so that nobody appears out of nothing.
import { cityCovers } from "../art/great-city.js";
import { COUNTRY } from "../art/small-scenes.js";
import { lerp } from "../lib/maths.js";
import { blockedAround } from "../movement/town-ways.js";

const FROM_THE_CITY = 0.03;
const SIDE_BY_SIDE = 0.1; // how far from the middle of the way people walk
const FAR = [3, 3.5, 2.5, 2.1, 1.8];
const ASIDE = [0.2, 0.7, -0.4, 1.1, -0.8, 1.4, -1.1];
const STEEP = 0.6; // people who walk side by side get in each other's way if they have to go too much to one side
// Where the others stand, next to whoever comes first: how far back, and how far to the side.
const OTHERS = [
  [0, 0],
  [0.3, 0.28],
  [0.36, -0.14],
  [0.04, -0.28],
  [0.62, 0.14],
];
// Those who carry the god go on from where the others stop, straight on if there's room.
const ON = [
  [1.6, 0],
  [1.3, 0.9],
  [1.3, -0.9],
  [0.7, 1.4],
  [0.7, -1.4],
];

/** The ways from both sides: { left, right, beyond }. The first two go from where somebody waits to the edge of the scene, and
 * `beyond` is how much further to the right there's room for a procession. */
export function openGroundWays(place, name) {
  const around = blockedAround(place, [name]);
  const spotOf = ([x, z]) => [place.x + x * COUNTRY, place.z + z * COUNTRY];
  const inTheCity = (at) => cityCovers(...spotOf(at), FROM_THE_CITY);
  const inTheWay = (at) => (inTheCity(at) ? 1000 : around(...spotOf(at)) ? 1 : 0);
  const count = (spots) => spots.reduce((sum, at) => sum + inTheWay(at), 0);

  const wayFrom = (side) => {
    const to = [side * 1.05, 0.12];
    let best = null;
    let least = Infinity;
    for (const z of ASIDE) {
      for (const far of FAR) {
        if (Math.abs(z - to[1]) > (far - 1.05) * STEEP) {
          continue;
        }
        const start = [side * far, z];
        const stands = [
          ...OTHERS.map(([back, aside]) => [start[0] + side * back, z + aside]),
          [start[0], z - 0.55],
          [start[0] + side * 0.75, z],
        ];
        const walks = stands.flatMap(([fromX, fromZ]) =>
          Array.from({ length: 16 }, (_, i) => [lerp(fromX, to[0], i / 15), lerp(fromZ, to[1], i / 15)]),
        );
        const beside = walks.flatMap(([x, atZ]) =>
          [-SIDE_BY_SIDE, SIDE_BY_SIDE].map((aside) => [x, atZ + aside]),
        );
        const much = count(stands) * 40 + count(walks) + count(beside);
        if (much < least) {
          least = much;
          best = [start, to];
        }
      }
    }
    return best;
  };
  const right = wayFrom(1);
  const [[x, z]] = right;
  const along = ON.map(([more, aside]) => {
    const line = Array.from({ length: 12 }, (_, i) => [x + (more * i) / 11, z + (aside * i) / 11]);
    return count(line) + count(line.map(([atX, atZ]) => [atX, atZ + SIDE_BY_SIDE]));
  });
  const beyond = ON[along.indexOf(Math.min(...along))];
  return { left: wayFrom(-1), right, beyond: [x + beyond[0], z + beyond[1]] };
}
