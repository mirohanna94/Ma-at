// What stands inside the walls of each of the nine cities. How rich a city was decides how grand it is: how high its
// walls and houses are, how much of it is limewashed and painted, and how big a temple it could afford.
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import {
  ball,
  column,
  cone,
  cornice,
  GOLD,
  GREEN,
  grounded,
  jar,
  LIMEWASH,
  mast,
  obelisk,
  palm,
  pylon,
  silo,
  sloping,
  townHouse,
} from "./city-parts.js";
import { BLUE, RED, SANDSTONE } from "./palette.js";
import { box, cylinder, placeShape } from "./shapes.js";
import { unevenness } from "../map/land-spots.js";

export const HALF_WIDTH = 1.75;
export const HALF_DEPTH = 1.05;
const WATER = "#3f9a97";
const GRANITE = "#b9654d";

// `wealth` runs from 1 to 5. ideas/better-cities/README.md says why each city has the one it has.
export const CITY_LOOKS = {
  wst: { wealth: 5, wall: "#e6c48d", stone: "#f0d6a2", houses: [LIMEWASH, "#f0dfb8", "#d98f74", "#e8bd77"] },
  mem: { wealth: 4, wall: "#f6efde", stone: "#f3e6c9", houses: [LIMEWASH, "#eadbb9", "#dcb57f", "#d9a08a"] },
  bub: { wealth: 3, wall: "#dcb078", stone: "#e2a78f", houses: ["#e6c48d", LIMEWASH, "#d39a78", "#d6a066"] },
  hrm: { wealth: 3, wall: "#dfbd86", stone: "#f1e6cc", houses: [LIMEWASH, "#dcb57f", "#e3c48f", "#cf9d62"] },
  her: { wealth: 3, wall: "#c9935c", stone: "#e4c390", houses: ["#d6a066", "#dcb57f", "#c98f64", LIMEWASH] },
  abd: { wealth: 2, wall: "#d8b27a", stone: "#f5eedd", houses: ["#dcb57f", "#cfa066", "#e3c48f", "#d3a468"] },
  sai: { wealth: 2, wall: "#d2a56c", stone: "#e9d3a4", houses: ["#dcb57f", "#d3a468", "#e3c48f", "#c98f55"] },
  edf: { wealth: 2, wall: "#cf9d62", stone: "#e8c68c", houses: ["#d3a468", "#c98f55", "#dcb57f", "#cfa066"] },
  ele: { wealth: 1, wall: "#c79561", stone: "#d9b98a", houses: ["#c98f55", "#d3a468", "#bf8a55", "#cfa066"] },
};

const WALL_HEIGHT = [0.42, 0.5, 0.58, 0.68, 0.74];
const GATE_HEIGHT = [0.72, 0.84, 0.98, 1.12, 1.26];
const TEMPLE_WIDTH = [0.72, 0.92, 1.12, 1.3, 1.46];
const TEMPLE_FRONT = [-0.18, -0.06, 0.04, 0.12, 0.2];
const PYLON_HEIGHT = [0.62, 0.84, 1.08, 1.36, 1.8];

export const gateHeight = (cityId) => GATE_HEIGHT[CITY_LOOKS[cityId].wealth - 1];

const pair = (make) => [-1, 1].flatMap(make);

// The mud-brick wall, with towers that stand out from it and rounded teeth along the top where a city could pay for them.
function cityWalls(cityId, { wealth, wall }) {
  const fort = cityId === "her";
  const height = WALL_HEIGHT[wealth - 1] + (fort ? 0.14 : 0);
  const thick = fort ? 0.2 : 0.15;
  const parts = [];
  const teeth = wealth > 2 || cityId === "edf";
  const stretch = (fromX, fromZ, toX, toZ) => {
    const long = Math.hypot(toX - fromX, toZ - fromZ);
    const across = fromZ === toZ;
    const x = (fromX + toX) / 2;
    const z = (fromZ + toZ) / 2;
    parts.push(
      across
        ? sloping(long, height, thick, 0.02, wall, x, 0, z)
        : sloping(thick, height, long, 0.02, wall, x, 0, z),
    );
    if (wealth > 3) {
      const band = across ? [long, 0.03, thick + 0.004] : [thick + 0.004, 0.03, long];
      parts.push(box(...band, cityId === "mem" ? "#d9c9a2" : RED, x, height * 0.8, z));
    }
    const count = Math.round(long / 0.17);
    for (let i = 0; teeth && i < count; i++) {
      const part = (i + 0.5) / count - 0.5;
      const size = across ? [0.09, 0.09, 0.06] : [0.06, 0.09, 0.09];
      parts.push(
        sloping(
          ...size,
          0.018,
          wall,
          x + (across ? part * long : 0),
          height,
          z + (across ? (Math.sign(z) * thick) / 4 : part * long),
        ),
      );
    }
  };
  const tower = (x, z, size, tall) => {
    parts.push(
      sloping(size, tall, size, 0.025, wall, x, 0, z),
      box(size - 0.02, 0.05, size - 0.02, wealth > 3 ? LIMEWASH : wall, x, tall, z),
      box(size - 0.09, 0.012, size - 0.09, "#a87b48", x, tall + 0.045, z),
    );
    if (teeth) {
      pair((sideX) =>
        pair((sideZ) => {
          parts.push(
            box(
              0.07,
              0.07,
              0.07,
              wall,
              x + sideX * (size / 2 - 0.045),
              tall + 0.04,
              z + sideZ * (size / 2 - 0.045),
            ),
          );
          return [];
        }),
      );
    }
  };
  stretch(-HALF_WIDTH, -HALF_DEPTH, HALF_WIDTH, -HALF_DEPTH);
  pair((side) => {
    stretch(side * HALF_WIDTH, -HALF_DEPTH, side * HALF_WIDTH, HALF_DEPTH);
    stretch(
      Math.min(side * 0.4, side * HALF_WIDTH),
      HALF_DEPTH,
      Math.max(side * 0.4, side * HALF_WIDTH),
      HALF_DEPTH,
    );
    pair((sideZ) => {
      tower(side * HALF_WIDTH, sideZ * HALF_DEPTH, fort ? 0.42 : 0.32, height * 1.28);
      return [];
    });
    if (wealth > 1) {
      tower(side * 0.6, -HALF_DEPTH, 0.24, height * 1.14);
      tower(side * HALF_WIDTH, 0, 0.24, height * 1.14);
    }
    if (fort) {
      tower(side * 1.08, HALF_DEPTH, 0.28, height * 1.2);
    }
    return [];
  });
  parts.push(...cityGate(cityId, wealth, wall));
  // Memphis was called White Walls, and its walls had tall narrow niches all along them.
  if (cityId === "mem") {
    for (let i = 0; i < 5; i++) {
      pair((side) => {
        parts.push(
          box(0.05, height * 0.6, 0.012, "#d9c9a2", side * (0.68 + i * 0.2), 0.04, HALF_DEPTH + 0.072),
        );
        return [];
      });
    }
  }
  // The falcon's soldiers hang their shields over the wall.
  if (cityId === "edf") {
    const hides = ["#f1e6cd", "#8a5230", "#d9b98a", "#5a3a28"];
    for (let i = 0; i < 4; i++) {
      pair((side) => {
        parts.push(
          box(
            0.13,
            0.17,
            0.025,
            hides[(i + (side > 0 ? 1 : 0)) % 4],
            side * (0.68 + i * 0.24),
            0.25,
            HALF_DEPTH + 0.08,
          ),
          ball(
            0.065,
            hides[(i + (side > 0 ? 1 : 0)) % 4],
            side * (0.68 + i * 0.24),
            0.42,
            HALF_DEPTH + 0.08,
            1,
            1,
            0.2,
          ),
        );
        return [];
      });
    }
  }
  return parts;
}

function cityGate(cityId, wealth, wall) {
  const height = GATE_HEIGHT[wealth - 1];
  const top = wealth > 3 ? BLUE : wealth > 1 ? LIMEWASH : wall;
  const parts = pair((side) => [
    sloping(0.3, height, 0.34, 0.03, wall, side * 0.42, 0, HALF_DEPTH),
    ...cornice(0.25, 0.28, top, side * 0.42, height, HALF_DEPTH, 0.06),
    box(0.05, height * 0.6, 0.05, RED, side * 0.25, 0, HALF_DEPTH + 0.1),
  ]);
  parts.push(
    box(0.56, height * 0.12, 0.2, wealth > 1 ? LIMEWASH : wall, 0, height * 0.62, HALF_DEPTH),
    box(0.5, 0.03, 0.21, RED, 0, height * 0.62, HALF_DEPTH),
  );
  if (wealth > 2) {
    parts.push(
      ...cornice(0.56, 0.2, top, 0, height * 0.74, HALF_DEPTH, 0.05),
      ball(0.04, GOLD, 0, height * 0.69, HALF_DEPTH + 0.1, 1, 1, 0.4),
      box(0.3, 0.025, 0.012, BLUE, 0, height * 0.69 - 0.012, HALF_DEPTH + 0.105),
    );
  }
  // The doors stand open.
  pair((side) => {
    parts.push(
      box(0.03, height * 0.6, 0.2, wealth > 4 ? GOLD : "#7a4a26", side * 0.23, 0, HALF_DEPTH - 0.17),
    );
    return [];
  });
  return parts;
}

// A gate, a court with columns, a high hall and a low holy room behind, all in one line, as temples were.
function greatTemple({ wealth, stone }) {
  const width = TEMPLE_WIDTH[wealth - 1];
  const front = TEMPLE_FRONT[wealth - 1];
  const tall = PYLON_HEIGHT[wealth - 1];
  const back = -0.9;
  const long = front - back;
  const depth = 0.13 + wealth * 0.02;
  const fine = wealth / 5;
  const inner = width * 0.84;
  const hall = tall * 0.56;
  const hallFrom = back + long * 0.2;
  const hallTo = back + long * 0.58;
  const parts = [
    box(width + 0.04, 0.06, long, "#e8d2a2", 0, -0.02, (front + back) / 2),
    ...pylon({ z: front - depth / 2, width, height: tall, depth, stone, fine }),
    // The holy room.
    sloping(inner * 0.72, hall * 0.72, hallFrom - back + 0.02, 0.012, stone, 0, 0, (back + hallFrom) / 2),
    ...cornice(inner * 0.7, hallFrom - back, stone, 0, hall * 0.72, (back + hallFrom) / 2, 0.045),
    // The hall, whose middle roof stands higher to let the light in.
    sloping(inner, hall, hallTo - hallFrom, 0.015, stone, 0, 0, (hallFrom + hallTo) / 2),
    ...cornice(
      inner - 0.03,
      hallTo - hallFrom - 0.03,
      fine > 0.5 ? BLUE : stone,
      0,
      hall,
      (hallFrom + hallTo) / 2,
      0.055,
    ),
    box(inner * 0.34, 0.12, hallTo - hallFrom - 0.06, stone, 0, hall + 0.06, (hallFrom + hallTo) / 2),
    box(
      inner * 0.37,
      0.025,
      hallTo - hallFrom - 0.03,
      fine > 0.7 ? GOLD : "#e8d2a2",
      0,
      hall + 0.18,
      (hallFrom + hallTo) / 2,
    ),
    box(0.13, hall * 0.72, 0.02, "#2c1b12", 0, 0, hallTo + 0.004),
  ];
  // The open court, with a covered walk down each side.
  const courtTo = front - depth;
  const columns = wealth + 1;
  pair((side) => {
    parts.push(
      box(0.035, hall * 0.8, courtTo - hallTo, stone, side * (inner / 2), 0, (hallTo + courtTo) / 2),
      box(
        0.13,
        0.035,
        courtTo - hallTo,
        "#ead5a8",
        side * (inner / 2 - 0.05),
        hall * 0.8,
        (hallTo + courtTo) / 2,
      ),
    );
    for (let i = 0; i < columns; i++) {
      const z = hallTo + ((courtTo - hallTo) * (i + 0.5)) / columns;
      parts.push(...column(side * (inner / 2 - 0.1), 0.03, z, hall * 0.8 - 0.03, 0.017 + wealth * 0.0015));
    }
    if (wealth > 2) {
      parts.push(...column(side * inner * 0.16, 0.03, hallTo + 0.05, hall - 0.02, 0.028));
    }
    if (wealth > 3) {
      parts.push(...mast(side * (width * 0.2), front + 0.02, tall * 1.22, side > 0 ? RED : BLUE));
    }
    if (wealth > 4) {
      parts.push(...mast(side * (width * 0.4), front + 0.02, tall * 1.22, side > 0 ? BLUE : RED));
    }
    return [];
  });
  return parts;
}

// Abydos: no towers, but two terraces with a ramp up the middle and a row of square white pillars along each.
function terracedTemple({ stone }) {
  const parts = [];
  const terrace = (width, from, to, floor, height) => {
    const depth = to - from;
    parts.push(
      box(width, floor, depth + 0.16, "#e6dcc4", 0, 0, (from + to) / 2 + 0.08),
      box(width, height, depth - 0.12, stone, 0, floor, (from + to) / 2 - 0.06),
      box(width + 0.02, 0.05, depth + 0.02, stone, 0, floor + height, (from + to) / 2),
      ...cornice(width, 0.05, stone, 0, floor + height + 0.03, to, 0.05),
    );
    for (let i = 0; i < 8; i++) {
      const x = ((i + 0.5) / 8 - 0.5) * width;
      parts.push(
        box(0.05, height, 0.05, stone, x, floor, to - 0.02),
        box(0.034, height * 0.5, 0.012, i % 2 ? RED : BLUE, x, floor + height * 0.2, to + 0.008),
      );
    }
    parts.push(box(0.12, height * 0.8, 0.02, "#2c1b12", 0, floor, to - 0.118));
  };
  terrace(1.0, -0.4, -0.06, 0.1, 0.36);
  terrace(0.94, -0.9, -0.4, 0.34, 0.44);
  for (let i = 0; i < 4; i++) {
    parts.push(box(0.2, 0.1 - i * 0.022, 0.06, "#f0e7d2", 0, 0, 0.13 + i * 0.06));
  }
  return parts;
}

// ---- The creatures and figures that belong to each god ----

function cat(x, z, size) {
  const at = (radius, colour, y, forward, ...stretch) =>
    ball(radius * size, colour, x, y * size, z + forward * size, ...stretch);
  const fur = "#3a4653";
  return [
    box(0.3 * size, 0.14 * size, 0.42 * size, SANDSTONE, x, 0, z),
    at(0.13, fur, 0.3, -0.03, 0.95, 1.3, 1.15),
    at(0.1, fur, 0.44, 0.05, 0.85, 1.4, 0.8),
    at(0.085, fur, 0.65, 0.08, 1.05, 0.95, 1),
    at(0.035, fur, 0.63, 0.165),
    ...pair((side) => [
      cone(0.036 * size, 0.1 * size, fur, x + side * 0.05 * size, 0.7 * size, z + 0.06 * size, 4),
      cylinder(
        0.022 * size,
        0.028 * size,
        0.26 * size,
        fur,
        x + side * 0.045 * size,
        0.14 * size,
        z + 0.13 * size,
        6,
      ),
    ]),
    cylinder(0.075 * size, 0.09 * size, 0.045 * size, GOLD, x, 0.53 * size, z + 0.065 * size, 10),
  ];
}

function baboon(x, z, size) {
  const fur = "#e0c9a0";
  const at = (radius, colour, y, forward, ...stretch) =>
    ball(radius * size, colour, x, y * size, z + forward * size, ...stretch);
  return [
    box(0.32 * size, 0.16 * size, 0.34 * size, SANDSTONE, x, 0, z),
    at(0.16, fur, 0.4, 0, 1, 1.4, 0.85),
    at(0.12, fur, 0.66, 0.01, 1.15, 1, 1),
    at(0.06, "#b98a68", 0.63, 0.12, 0.85, 0.75, 1.3),
    at(0.075, GOLD, 0.84, 0, 1, 1, 0.5),
    ...pair((side) => [
      ball(0.055 * size, fur, x + side * 0.1 * size, 0.24 * size, z + 0.12 * size, 1, 1.4, 1.2),
      ball(0.035 * size, "#b98a68", x + side * 0.1 * size, 0.33 * size, z + 0.16 * size),
    ]),
  ];
}

function falcon(x, z, size) {
  const feather = "#6d7a86";
  const at = (radius, colour, y, forward, ...stretch) =>
    ball(radius * size, colour, x, y * size, z + forward * size, ...stretch);
  return [
    box(0.28 * size, 0.16 * size, 0.42 * size, SANDSTONE, x, 0, z),
    at(0.13, feather, 0.42, -0.01, 0.95, 1.7, 1.05, -0.25),
    at(0.1, "#e8dcc0", 0.42, 0.05, 0.8, 1.6, 0.8, -0.2),
    at(0.088, feather, 0.69, 0.06, 1, 1, 1.05),
    placeShape(cone(0.03 * size, 0.09 * size, GOLD, 0, 0, 0, 5), x, 0.66 * size, z + 0.15 * size, 2.1),
    placeShape(box(0.16 * size, 0.3 * size, 0.03 * size, "#4a5661"), x, 0.2 * size, z - 0.16 * size, -0.35),
    cylinder(0.075 * size, 0.088 * size, 0.08 * size, RED, x, 0.76 * size, z + 0.04 * size, 9),
    ball(0.055 * size, LIMEWASH, x, 0.9 * size, z + 0.04 * size, 1, 1.9, 1),
  ];
}

// A lion's body with a ram's head, lying beside the road to a temple.
function ramSphinx(x, z, size, stone = "#eccf98") {
  const at = (radius, colour, side, y, forward, ...stretch) =>
    ball(radius * size, colour, x + side * size, y * size, z + forward * size, ...stretch);
  return [
    box(0.24 * size, 0.12 * size, 0.62 * size, SANDSTONE, x, 0, z),
    at(0.1, stone, 0, 0.21, -0.06, 0.95, 0.9, 2.2),
    at(0.085, stone, 0, 0.36, 0.17, 0.85, 1.25, 1),
    at(0.06, stone, 0, 0.4, 0.26, 0.8, 0.8, 1.2),
    ...pair((side) => [
      at(0.05, GOLD, side * 0.085, 0.38, 0.17, 0.5, 1.2, 1.2),
      box(0.05 * size, 0.05 * size, 0.24 * size, stone, x + side * 0.06 * size, 0.12 * size, z + 0.2 * size),
    ]),
  ];
}

// A stone pharaoh on his throne, hands on his knees.
function seatedPharaoh(x, z, size, stone) {
  const block = (width, height, depth, colour, side, y, forward) =>
    box(width * size, height * size, depth * size, colour, x + side * size, y * size, z + forward * size);
  return [
    block(0.36, 0.08, 0.46, SANDSTONE, 0, 0, 0),
    block(0.3, 0.3, 0.26, stone, 0, 0.08, -0.08),
    block(0.26, 0.09, 0.32, LIMEWASH, 0, 0.36, 0.04),
    sloping(0.24 * size, 0.3 * size, 0.15 * size, -0.02 * size, stone, x, 0.42 * size, z - 0.08 * size),
    ball(0.075 * size, stone, x, 0.8 * size, z - 0.06 * size, 0.95, 1.15, 1),
    sloping(0.24 * size, 0.18 * size, 0.1 * size, 0.045 * size, BLUE, x, 0.71 * size, z - 0.1 * size),
    cylinder(0.07 * size, 0.09 * size, 0.09 * size, RED, x, 0.88 * size, z - 0.07 * size, 9),
    ball(0.055 * size, LIMEWASH, x, 1.03 * size, z - 0.07 * size, 1, 1.9, 1),
    ...pair((side) => [
      block(0.09, 0.32, 0.09, stone, side * 0.075, 0.08, 0.15),
      block(0.07, 0.25, 0.09, stone, side * 0.15, 0.44, -0.07),
    ]),
  ];
}

// The backbone of Osiris: a green pillar with four bars across the top.
function backbone(x, z, size) {
  const parts = [
    box(0.3 * size, 0.1 * size, 0.3 * size, SANDSTONE, x, 0, z),
    cylinder(0.09 * size, 0.06 * size, 0.62 * size, GREEN, x, 0.1 * size, z, 9),
  ];
  for (let i = 0; i < 4; i++) {
    parts.push(cylinder(0.13 * size, 0.13 * size, 0.035 * size, GOLD, x, (0.62 + i * 0.075) * size, z, 10));
    parts.push(
      cylinder(
        0.065 * size,
        0.065 * size,
        0.045 * size,
        i % 2 ? RED : BLUE,
        x,
        (0.65 + i * 0.075) * size,
        z,
        9,
      ),
    );
  }
  return parts;
}

// What makes each city look like no other.
const OWN_THINGS = {
  // Water ran down both sides of the cat goddess's temple, with trees along it.
  bub: () => [
    ...pair((side) => [
      box(0.13, 0.05, 1.0, WATER, side * 0.7, -0.02, -0.4),
      box(0.025, 0.07, 1.0, LIMEWASH, side * 0.625, -0.02, -0.4),
      palm(side * 0.7, 0.2, 0.62, "palmB", side),
      palm(side * 0.72, -0.72, 0.66, "palmA", 2 + side),
      ...cat(side * 0.36, 0.34, 0.62),
    ]),
  ],
  mem: () => [
    ...pair((side) => seatedPharaoh(side * 0.36, 0.42, 0.62, "#d99a7c")),
    ...[0, 1, 2].map((i) => box(0.15, 0.1, 0.12, "#f7efdc", 1.22 + (i % 2) * 0.17, i > 1 ? 0.1 : 0, 0.8)),
    ...pair((side) => [
      sloping(0.13, 0.22, 0.13, 0.025, "#a8653f", -1.35 + side * 0.12, 0, 0.82),
      box(0.05, 0.012, 0.05, "#ff9a3c", -1.35 + side * 0.12, 0.22, 0.82),
    ]),
  ],
  her: () => [
    ...pair((side) => [
      ...ramSphinx(side * 0.26, 0.36, 0.7),
      palm(side * 0.72, -0.8, 0.6, "palmB", side),
      ...silo(side * 1.5, 0.78, 0.9),
    ]),
  ],
  hrm: () => [
    ...pair((side) => [...baboon(side * 0.36, 0.36, 0.72), palm(side * 1.5, 0.76, 0.6, "palmA", side)]),
    // The black pillar of the scribes: a pen case set on end, with its two cakes of ink.
    box(0.1, 0.62, 0.05, "#2b211c", 0.78, 0, 0.72),
    ball(0.028, RED, 0.76, 0.52, 0.748, 1, 1, 0.4),
    ball(0.028, "#0d0a08", 0.8, 0.52, 0.748, 1, 1, 0.4),
  ],
  wst: () => [
    ...pair((side) => [
      ...obelisk(side * 0.36, 0.36, 1.5),
      ...ramSphinx(side * 0.2, 0.56, 0.5),
      ...ramSphinx(side * 0.2, 0.84, 0.5),
      palm(side * 0.86, 0.32, 0.6, "palmB", side),
    ]),
  ],
  sai: () => [
    ...pair((side) => [
      cylinder(0.07, 0.09, 0.09, "#b5634c", side * 0.42, 0, 0.3, 9),
      cylinder(0.065, 0.065, 0.02, side > 0 ? "#6a3f8f" : BLUE, side * 0.42, 0.08, 0.3, 9),
      cylinder(0.07, 0.09, 0.09, "#b5634c", side * 0.42, 0, 0.48, 9),
      cylinder(0.065, 0.065, 0.02, side > 0 ? RED : "#e0ab35", side * 0.42, 0.08, 0.48, 9),
    ]),
    // The shield and crossed arrows of Neith.
    box(0.05, 0.5, 0.05, "#7a4a26", 0, 0, 0.18),
    ball(0.13, "#8a5a9c", 0, 0.6, 0.18, 0.8, 1.2, 0.3),
    placeShape(box(0.025, 0.46, 0.02, GOLD), 0, 0.6, 0.225, 0, 0, 0.75),
    placeShape(box(0.025, 0.46, 0.02, GOLD), 0, 0.6, 0.235, 0, 0, -0.75),
  ],
  abd: () => [
    ...pair((side) => backbone(side * 0.34, 0.34, 0.78)),
    palm(-0.72, 0.1, 0.62),
    palm(0.72, 0.12, 0.6, "palmB"),
  ],
  edf: () => [...pair((side) => falcon(side * 0.34, 0.26, 0.78))],
  // An island of grey-red rock, with steps down to where the flood is measured.
  ele: () => [
    ...ramSphinx(0, 0.2, 0.6, "#d9a184"),
    ...[
      [-1.95, 0.9, 0.3],
      [-1.98, 0.3, 0.22],
      [1.98, -0.5, 0.32],
      [1.95, 0.35, 0.24],
      [-1.2, -1.35, 0.3],
      [0.9, -1.35, 0.26],
    ].map(([x, z, size], i) => ball(size, i % 2 ? GRANITE : "#a5604b", x, 0.02, z, 1.1, 0.75, 0.9)),
    ...[0, 1, 2, 3, 4].map((i) =>
      box(0.3, 0.3 - i * 0.055, 0.075, i % 2 ? GRANITE : "#cb7a60", -0.72, 0, -0.05 + i * 0.075),
    ),
    palm(0.7, 0.3, 0.6, "palmB"),
    palm(-1.45, 0.75, 0.56, "palmA", 2),
  ],
};

const DYES = [
  ["#8a5a9c", "#f3e9d3", "#b5432b"],
  ["#2a5ea8", "#e0ab35", "#8a5a9c"],
  ["#f3e9d3", "#8a5a9c"],
];

// Streets of houses: a back row, a middle row and a low front row, packed in on both sides of the temple.
function streets(cityId, { wealth, houses }, seed) {
  const parts = [];
  const templeSide = TEMPLE_WIDTH[wealth - 1] / 2 + (cityId === "bub" ? 0.24 : 0.1);
  const rows = [
    { z: -0.74, depth: 0.4, from: templeSide, tall: 1.2 + wealth * 0.36 },
    { z: -0.17, depth: 0.42, from: templeSide, tall: 0.8 + wealth * 0.34 },
    { z: 0.42, depth: 0.4, from: cityId === "wst" ? 0.98 : 0.6, tall: 0.6 + wealth * 0.26 },
  ];
  rows.forEach((row, rowIndex) => {
    for (const side of [-1, 1]) {
      let at = row.from;
      for (let i = 0; at < 1.36; i++) {
        const luck = (step) => unevenness(seed + rowIndex * 3.1 + side * 7.7 + i * 1.9, step * 0.37 + 0.11);
        let width = 0.28 + luck(8) * 0.16;
        if (1.62 - at - width < 0.26) {
          width = Math.min(0.5, 1.62 - at);
        }
        const fine = Math.min(1, wealth * 0.17 + luck(9) * 0.32);
        parts.push(
          ...townHouse({
            x: side * (at + width / 2),
            z: row.z + (luck(10) - 0.5) * 0.06,
            width: width - 0.015,
            depth: row.depth,
            storeys: Math.max(1, Math.min(4, Math.floor(row.tall + luck(11)))),
            wall: houses[Math.floor(luck(12) ** (0.55 + wealth * 0.18) * houses.length)],
            fine,
            luck,
            dyed: cityId === "sai" && luck(13) > 0.3 ? DYES[Math.floor(luck(14) * DYES.length)] : null,
          }),
        );
        at += width + (luck(15) > 0.75 ? 0.07 : 0);
      }
    }
  });
  return parts;
}

export function cityShape(cityId, seed) {
  const look = CITY_LOOKS[cityId];
  return grounded(
    mergeGeometries([
      box(HALF_WIDTH * 2, 0.11, HALF_DEPTH * 2, "#d9b27a", 0, -0.09, 0),
      box(0.44, 0.115, HALF_DEPTH + 0.1, "#ecd5a6", 0, -0.09, HALF_DEPTH / 2),
      ...cityWalls(cityId, look),
      ...(cityId === "abd" ? terracedTemple(look) : greatTemple(look)),
      ...streets(cityId, look, seed),
      ...OWN_THINGS[cityId](),
      jar(0.5, 0, 0.82),
      jar(0.58, 0, 0.84, 0.8),
      jar(-0.52, 0, 0.83, 0.9),
    ]),
  );
}
