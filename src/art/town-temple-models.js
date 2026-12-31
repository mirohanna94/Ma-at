// The temple that a far town builds for its own god, in three parts that stand behind each other, and the god beside the gate. The
// nine gods who have a city are the golden figures from those cities, only smaller. Hathor and Anubis have none, so theirs are here:
// her horns with the sun between them, and the black jackal who lies on a chest, as he was found in Tutankhamun's tomb.
import { CITIES } from "../text/cities.js";
import { GOD_OF_HOME } from "../text/god-facets.js";
import { godShapes, goldenLook } from "./gods.js";
import { ball, cone } from "./round-shapes.js";
import { box, cylinder, placeShape } from "./shapes.js";

const STONE = "#ecd9b0";
const EDGE = "#dcc28e";
const ROOF = "#d8bd8a";
const DARK = "#3d2719";
const WOOD = "#7a4a26";
const RED = "#c22f22";
const BLUE = "#2f6f9f";
const GOLD = "#d9a83f";
const TURQUOISE = "#2fa39a";
const JACKAL = "#26211f";

const sides = (make) => [-1, 1].flatMap(make);
const walls = (wide, high, deep) => [
  box(wide + 0.14, 0.1, deep + 0.12, EDGE, 0, -0.05, 0),
  box(wide, high, deep, STONE, 0, 0.03, 0),
  box(wide + 0.09, 0.07, deep + 0.09, EDGE, 0, high, 0),
  box(wide - 0.06, 0.02, deep - 0.06, ROOF, 0, high + 0.06, 0),
];
const door = (wide, high, z) => [
  box(wide + 0.12, high + 0.07, 0.03, BLUE, 0, 0.03, z),
  box(wide, high, 0.04, DARK, 0, 0.03, z + 0.002),
];

// Low walls between the pillars, and a roof on top. `head` is what each pillar carries.
const pillared = (head) => [
  box(1.4, 0.1, 0.84, EDGE, 0, -0.05, 0),
  box(1.3, 0.72, 0.36, STONE, 0, 0.03, -0.2),
  ...sides((side) => box(0.1, 0.72, 0.5, STONE, side * 0.6, 0.03, 0.12)),
  ...sides((side) => box(0.3, 0.3, 0.05, STONE, side * 0.36, 0.03, 0.32)),
  ...door(0.24, 0.5, -0.02),
  ...[-0.42, -0.17, 0.17, 0.42].flatMap((x) => [
    cylinder(0.05, 0.06, 0.6, "#f3e8d2", x, 0.03, 0.32, 9),
    ...head(x, 0.6, 0.32),
  ]),
  box(1.4, 0.1, 0.86, EDGE, 0, 0.77, 0),
  box(1.24, 0.02, 0.72, ROOF, 0, 0.86, 0),
];

const WALLS = {
  townShrine: () => [
    ...walls(0.86, 0.66, 0.6),
    ...door(0.22, 0.42, 0.305),
    box(0.2, 0.09, 0.03, GOLD, 0, 0.57, 0.31),
  ],
  townTempleHall: () =>
    pillared((x, y, z) => [
      cone(0.1, 0.13, "#5f8f4a", x, y + 0.03, z, 9),
      box(0.13, 0.06, 0.13, BLUE, x, y + 0.12, z),
    ]),
  // Her face is on the top of every pillar, looking out to both sides.
  townTempleHathor: () =>
    pillared((x, y, z) => [
      box(0.17, 0.17, 0.13, TURQUOISE, x, y, z),
      box(0.09, 0.12, 0.16, "#d9a06a", x, y + 0.02, z),
    ]),
  townTempleGate: () => [
    ...sides((side) => [
      placeShape(cylinder(0.33, 0.44, 1.18, STONE, 0, 0, 0, 4), side * 0.47, -0.03, 0, 0, Math.PI / 4),
      box(0.56, 0.09, 0.56, EDGE, side * 0.47, 1.13, 0),
      cylinder(0.018, 0.024, 1.62, WOOD, side * 0.47, 0, 0.36, 6),
      box(0.22, 0.13, 0.015, side < 0 ? RED : BLUE, side * 0.47 + 0.11, 1.46, 0.36),
    ]),
    box(0.4, 0.2, 0.34, STONE, 0, 0.62, 0),
    box(0.46, 0.06, 0.4, EDGE, 0, 0.8, 0),
    box(0.3, 0.06, 0.02, GOLD, 0, 0.7, 0.18),
  ],
};

const plinth = () => box(0.5, 0.2, 0.5, "#e6cb95", 0, 0, 0);
const golden = (city) => ({
  parts: () => {
    const { body, head } = godShapes(city);
    return [body, head];
  },
  look: () => goldenLook,
});

export const TOWN_TEMPLE_WALLS = Object.keys(WALLS);
export const TOWN_GODS = [...GOD_OF_HOME, "hathor", "anubis"].map((god) => "townGod-" + god);
export const TOWN_TEMPLE_MODELS = {
  ...WALLS,
  ...Object.fromEntries(GOD_OF_HOME.map((god, home) => ["townGod-" + god, golden(CITIES[home].id)])),
  "townGod-hathor": () => [
    plinth(),
    cylinder(0.07, 0.09, 0.55, "#f3e8d2", 0, 0.2, 0, 10),
    box(0.3, 0.26, 0.2, TURQUOISE, 0, 0.75, 0),
    box(0.17, 0.2, 0.23, "#d9a06a", 0, 0.78, 0),
    ball(0.13, RED, 0, 1.22, 0),
    ...sides((side) => placeShape(cone(0.04, 0.4, GOLD, 0, 0, 0, 7), side * 0.12, 1, 0, 0, 0, -side * 0.24)),
  ],
  "townGod-anubis": () => [
    plinth(),
    box(0.42, 0.26, 0.62, GOLD, 0, 0.2, 0),
    box(0.47, 0.05, 0.67, DARK, 0, 0.45, 0),
    box(0.17, 0.17, 0.44, JACKAL, 0, 0.5, -0.06),
    ...sides((side) => box(0.05, 0.06, 0.3, JACKAL, side * 0.07, 0.5, 0.22)),
    placeShape(box(0.12, 0.3, 0.13, JACKAL, 0, 0, 0), 0, 0.58, 0.13, 0.2),
    box(0.12, 0.12, 0.15, JACKAL, 0, 0.84, 0.2),
    box(0.07, 0.07, 0.17, JACKAL, 0, 0.84, 0.33),
    ...sides((side) => cone(0.035, 0.17, JACKAL, side * 0.045, 0.94, 0.16, 4)),
    box(0.14, 0.04, 0.15, GOLD, 0, 0.76, 0.17),
  ],
};
