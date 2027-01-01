// The temple of a god of the sky and of the pharaoh, like Horus's at Edfu: the highest gate of all, with a sun with wings over the
// door, four masts, and two great falcons of dark stone. Behind it a court with columns all round, and a high hall.
import { ball, column, cornice, GOLD, mast, pylon, sloping } from "./city-parts.js";
import { godShapes } from "./gods.js";
import { box, cylinder } from "./shapes.js";
import { carvingsOn, piecesOn } from "./temple-carvings.js";
import { addGiants, inTwoColours } from "./town-statues.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

const PAVING = "#ecd5a6";
const BRICK = "#e6c48d";
const RED = "#b5482f";
const BLUE = "#2f5da0";
const SHADE = "#4a3626";

const GATE = { z: 0, width: 4.2, height: 2.75, depth: 0.62, fine: 1 };
const SUN = { y: 2.42, z: 0.2 };
const HALL = { front: -2.55, back: -4.9, high: 1.5, wide: 3.1 };

function build(stone) {
  const middle = (HALL.front + HALL.back) / 2;
  const deep = HALL.front - HALL.back;
  const parts = [
    box(4.6, 0.02, 6, PAVING, 0, 0, -2.2),
    ...pylon({ ...GATE, stone, carved: true }),
    // The sun hangs on a stone between the towers.
    box(0.44, 0.62, 0.36, stone, 0, 2.08, 0.02),
    ...cornice(0.44, 0.36, RED, 0, 2.7, 0.02),
    ball(0.15, "#c8452c", 0, SUN.y, SUN.z + 0.01, 1, 1, 0.35),
    ball(0.115, "#e2653d", 0, SUN.y, SUN.z + 0.03, 1, 1, 0.35),
    // The hall, whose front is a row of columns with low walls between them.
    box(HALL.wide, HALL.high, deep - 0.5, stone, 0, 0, middle - 0.25),
    box(HALL.wide, 0.24, deep, stone, 0, HALL.high, middle),
    ...cornice(HALL.wide, deep, BLUE, 0, HALL.high + 0.24, middle),
    box(0.5, 1.15, 0.03, SHADE, 0, 0, HALL.front - 0.49),
    box(1.5, 0.3, 1.1, stone, 0, HALL.high + 0.28, middle - 0.3),
    ...cornice(1.5, 1.1, RED, 0, HALL.high + 0.58, middle - 0.3),
    sloping(4.6, 1, 0.2, 0.02, BRICK, 0, 0, -5.2),
  ];
  for (const side of [-1, 1]) {
    parts.push(
      ...mast(side * 0.3, 0.38, 3.5, BLUE),
      ...mast(side * 2, 0.38, 3.5, RED),
      sloping(0.2, 1, 5, 0.02, BRICK, side * 2.2, 0, -2.7),
      // The court.
      box(0.5, 0.08, 2.1, "#ead5a8", side * 1.72, 1, -1.45),
    );
    for (let i = 0; i < 6; i++) {
      parts.push(...column(side * 1.5, 0.02, -0.55 - i * 0.36, 0.98, 0.07));
    }
    for (const x of [0.5, 0.95, 1.4]) {
      parts.push(
        ...column(side * x, 0.02, HALL.front - 0.12, HALL.high - 0.04, 0.1),
        box(0.28, 0.72, 0.06, "#ead5a8", side * (x + 0.22), 0, HALL.front - 0.12),
      );
    }
  }
  return parts;
}

// Low altars, where the living falcon of the temple was shown to the people.
const before = () =>
  [-1, 1].flatMap((side) => [
    box(0.5, 0.19, 0.62, "#8a827c", side * FALCONS_AT.x, 0, FALCONS_AT.z),
    box(0.24, 0.3, 0.24, "#e3cfa4", side * 1.72, 0, 1.15),
    cylinder(0.13, 0.08, 0.05, GOLD, side * 1.72, 0.3, 1.15, 12),
  ]);

const GRANITE = { stone: "#77706c", top: GOLD };
const FALCONS_AT = { x: 0.72, z: 1.3, size: 0.95 };
let falcon;
function adorn(group, size) {
  if (!falcon) {
    const { body, neck, head } = godShapes("edf");
    falcon = inTwoColours(mergeGeometries([body, neck, head]), { ...GRANITE, from: 1.02 });
  }
  addGiants(group, falcon, FALCONS_AT, size);
  carvingsOn(group, [GATE], "horus", size);
  const wing = [0, 0, 1024, 1024];
  const [left, top, right, bottom] = wing;
  piecesOn(
    group,
    "wing",
    [-1, 1].map((side) => ({
      at: side > 0 ? [0.1, SUN.y - 0.15, 0.94, SUN.y + 0.2] : [-0.94, SUN.y - 0.15, -0.1, SUN.y + 0.2],
      z: SUN.z + 0.02,
      from: side > 0 ? wing : [right, top, left, bottom],
    })),
    size,
  );
}

/** One of the kinds in temples-by-god.js. */
export const ofTheSky = { size: { small: 1, great: 1.2 }, build, before, adorn };
