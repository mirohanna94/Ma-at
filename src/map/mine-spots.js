// Where gold and copper can be found in the eastern desert, and the ways between those places. Each game only finds a few of them,
// and one place can be gold in one game and copper in another. This file knows the land. Which are found, and how much is left in
// them, is in src/mines/mines.js.
import { alongTrack, COPPER_DEPOT, COPPER_TRACK, COPPER_WELL } from "./desert-spots.js";
import { MINE_DEPOT, MINE_FAR_WELL, MINE_TRACK, MINE_WELL } from "./desert-spots.js";
import { fromRiver, riverZ, workSpot } from "./geography.js";

// The ways are [x, how far from the river], worked out so that they keep clear of cities, towns, farms, woods and the sea.
const land = ([x, away]) => [x, riverZ(x) + fromRiver(away)];

const FOUND_AT = {
  west: {
    at: [36, 21.85],
    way: [
      [33.9, 19.6],
      [35, 18.3],
      [36, 16.3],
      [36, 14.3],
      [35, 12.3],
      [33, 10.5],
      [31.5, 9.2],
      [30.5, 7.9],
      [30, 6],
      [30, 5],
    ],
  },
  near: {
    at: [53.5, 28.94],
    way: [
      [51.4, 27.1],
      [52.5, 25.6],
      [51, 26.3],
      [49, 26.4],
      [47.5, 25.8],
      [45.5, 24.4],
      [43.5, 21.9],
      [42.5, 19.6],
      [42, 17],
      [42.5, 14.6],
      [43.5, 13.4],
      [44.5, 11.7],
      [44.5, 9.7],
      [44, 7.5],
      [42.5, 5.6],
      [41.5, 4.8],
    ],
  },
  thebes: {
    wellAt: [2, -3.5],
    at: [63, 24.68],
    way: [
      [60.9, 22.9],
      [62, 21.4],
      [64, 22],
      [66, 21.9],
      [68, 21.5],
      [70, 21.4],
      [71.5, 20.3],
      [73, 18.8],
      [74, 17.1],
      [76, 15.7],
      [77.5, 14.1],
      [78, 12.2],
      [79, 10.4],
      [79.5, 8.9],
      [79.5, 6.4],
      [79.5, 4.9],
    ],
  },
  south: {
    at: [76, 25.73],
    way: [
      [73.9, 22.8],
      [75, 21.9],
      [76.5, 20.4],
      [77, 19],
      [77, 17],
      [77.5, 15.1],
      [77.5, 13.1],
      [78.5, 11.3],
      [79.5, 9.4],
      [79.5, 7.4],
      [79.5, 5.4],
      [79.5, 4.9],
    ],
  },
  hills: {
    at: [84, 28.32],
    way: [
      [81.9, 26.2],
      [83, 24.9],
      [83, 22.9],
      [83, 20.9],
      [82.5, 19.5],
      [82, 18],
      [81.5, 15.5],
      [80.5, 13.5],
      [80.5, 11],
      [80, 9.5],
      [80, 7.5],
      [79.5, 5.4],
      [79.5, 4.9],
    ],
  },
  kush: {
    at: [93, 24.06],
    way: [
      [90.9, 22],
      [92, 20.7],
      [92, 18.2],
      [92, 16.2],
      [91.5, 13.7],
      [91.5, 11.7],
      [91, 10.3],
      [90.5, 8.4],
      [90, 6],
      [90, 5],
    ],
  },
  far: {
    at: [102, 22.06],
    way: [
      [99.9, 19.1],
      [101, 18.2],
      [101.5, 16.4],
      [101.5, 14.4],
      [101.5, 12.4],
      [100.5, 10.1],
      [100, 7.4],
      [99, 5.1],
    ],
  },
};
// From one mine to another, for a road that is carried on.
const BETWEEN = {
  "first-west": [
    [48, 18.3],
    [46, 19.5],
    [44, 20],
    [42.5, 20.1],
    [40.5, 19.6],
    [38, 19.1],
    [36.5, 18.4],
    [35, 18.3],
  ],
  "first-near": [
    [48, 18.3],
    [48, 20.3],
    [49, 22.4],
    [50.5, 23.9],
    [52.5, 25.6],
  ],
  "first-thebes": [
    [48, 18.3],
    [49.5, 18.9],
    [51.5, 19.7],
    [53.5, 20.8],
    [55.5, 20.2],
    [57.5, 20.5],
    [59.5, 21.2],
    [61, 21.2],
    [62, 21.4],
  ],
  "copper-west": [
    [16.5, 17.7],
    [18.5, 18.2],
    [21, 19.1],
    [23, 19],
    [25, 18.7],
    [27, 17.3],
    [29, 16.8],
    [31, 17.3],
    [33, 18.5],
    [35, 18.3],
  ],
  "west-near": [
    [35, 18.3],
    [37, 19.4],
    [39, 20.7],
    [41.5, 21.8],
    [43.5, 23.9],
    [45, 24.8],
    [47.5, 25.8],
    [49, 26.4],
    [51.5, 26.2],
    [52.5, 25.6],
  ],
  "near-thebes": [
    [52.5, 25.6],
    [54.5, 25.1],
    [56.5, 23.9],
    [58.5, 22.6],
    [60.5, 21.9],
    [62, 21.4],
  ],
  "thebes-south": [
    [62, 21.4],
    [64, 22],
    [66, 21.9],
    [68, 21.5],
    [70, 21.4],
    [72, 21],
    [74, 21.6],
    [75, 21.9],
  ],
  "south-hills": [
    [75, 21.9],
    [76.5, 22.9],
    [78.5, 24.3],
    [80.5, 24.5],
    [83, 24.9],
  ],
  "south-kush": [
    [75, 21.9],
    [77, 23],
    [79, 23.9],
    [81, 24],
    [83, 23.4],
    [85, 23.1],
    [87, 22.7],
    [89, 22.2],
    [91, 21.3],
    [92, 20.7],
  ],
  "hills-kush": [
    [83, 24.9],
    [84.5, 25.2],
    [86.5, 24.8],
    [88.5, 23.9],
    [90.5, 22.4],
    [92, 20.7],
  ],
  "hills-far": [
    [83, 24.9],
    [85, 24.6],
    [87.5, 23.6],
    [89, 22.2],
    [90.5, 20.4],
    [92.5, 19.6],
    [94.5, 19.5],
    [97, 19.7],
    [99, 19.1],
    [101, 18.2],
  ],
  "kush-far": [
    [92, 20.7],
    [94, 20.5],
    [96, 20.1],
    [98, 19.4],
    [100, 18.9],
    [101, 18.2],
  ],
};

// The well is on the same side of the road as the river, unless there's a canal in the way.
function seamAt(id, { at, way, wellAt = [1.5, -5.2] }) {
  const [x, z] = land(at);
  const track = way.map(land);
  const [endX, endZ] = track.at(-1);
  const half = alongTrack(track, 0.5);
  const farWell = half[Math.floor(half.length * 0.55)];
  return {
    id,
    x,
    z,
    track,
    well: { x: x + wellAt[0], z: z + wellAt[1] },
    farWell: { x: farWell.x - 1.1, z: farWell.z },
    depot: { x: endX, z: endZ + 2.4 },
  };
}
const oldPlace = (id, place, track, well, farWell, depot) => {
  const { x, z } = workSpot(place);
  return { id, x, z, track, well, farWell, depot };
};

// Where a mine opens into the hill, next to its middle. The more people have dug there, the more of these there are.
export const SHAFTS = [
  [2.4, -0.7],
  [-2.5, -0.5],
  [4.1, 0.5],
  [-4.2, 0.7],
  [2.7, 2.1],
  [-2.6, 2.3],
];

// The first two are where every game had its mines before this, so saved games keep them. Never rename any of them.
export const SEAMS = {
  first: oldPlace("first", "mine", MINE_TRACK, MINE_WELL, MINE_FAR_WELL, MINE_DEPOT),
  copper: oldPlace("copper", "copper", COPPER_TRACK, COPPER_WELL, null, COPPER_DEPOT),
  ...Object.fromEntries(Object.entries(FOUND_AT).map(([id, seam]) => [id, seamAt(id, seam)])),
};
export const SEAM_IDS = Object.keys(SEAMS);

// The way from one mine to the other, or undefined if they're too far apart for a road to be carried on.
export function wayBetween(from, to) {
  const there = BETWEEN[from + "-" + to];
  return there ? there.map(land) : BETWEEN[to + "-" + from]?.map(land).reverse();
}
export const neighboursOf = (id) =>
  SEAM_IDS.filter((other) => BETWEEN[id + "-" + other] || BETWEEN[other + "-" + id]);
export const allWays = () => [
  ...SEAM_IDS.map((id) => SEAMS[id].track),
  ...Object.values(BETWEEN).map((way) => way.map(land)),
];
export const lengthOf = (way) =>
  way.slice(1).reduce((sum, [x, z], i) => sum + Math.hypot(x - way[i][0], z - way[i][1]), 0);
