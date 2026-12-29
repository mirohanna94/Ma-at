// The names on the map of the lands around the valley, and where each one stands. Only the three lands beyond Egypt can be tapped.
// We use the names people know today, as with the cities.
import {
  CANAAN_TOWNS,
  FOREIGN_LANDS,
  HOLY_MOUNTAIN,
  KUSH_LANDING,
  NUBIAN_PLACES,
  STONES_OF_ASH,
} from "../map/foreign-lands.js";
import { FOREIGN_LANDS_TEXT } from "./foreign-lands.js";
import { FAYUM_LAKE, OASES, QATTARA } from "../map/waters.js";

const OASIS_NAMES = {
  siwa: "Siwa",
  bahariya: "Bahariya",
  farafra: "Farafra",
  dakhla: "Dakhla",
  kharga: "Kharga",
};

export const LAND_NAMES = [
  { n: "The Red Sea", x: 72, z: 45, water: true },
  { n: "The Mediterranean", x: -37, z: -8, water: true },
  { n: "Sinai", x: 17, z: 45 },
  ...Object.entries(FOREIGN_LANDS).map(([land, { name }]) => ({
    n: FOREIGN_LANDS_TEXT[land].n,
    ...name,
    land,
  })),
  { n: "Napata", x: 143.4, z: NUBIAN_PLACES.napata.z - 2.6, town: true, land: "nubia" },
  { n: "Kerma", x: 129, z: NUBIAN_PLACES.kerma.z + 2.6, town: true, land: "nubia" },
  { n: "Buhen", x: 112, z: NUBIAN_PLACES.buhen.z - 2.2, town: true, land: "nubia" },
  { n: "The Holy Mountain", x: HOLY_MOUNTAIN.x, z: HOLY_MOUNTAIN.z - 3.4 },
  ...Object.entries(CANAAN_TOWNS).map(([town, { x, z }]) => ({
    n: town[0].toUpperCase() + town.slice(1),
    x,
    z: z + 3.2,
    town: true,
    land: "canaan",
  })),
  { n: "The stones of Ash", x: STONES_OF_ASH.x, z: STONES_OF_ASH.z - 1.6 },
  { n: "The ferry to Buhen", x: KUSH_LANDING.x, z: KUSH_LANDING.z + 3.2 },
  { n: "The Dead Sea", x: -26, z: 80.2 },
  { n: "The cedar mountains", x: -66, z: 76 },
  { n: "The Fayum", x: FAYUM_LAKE.x + 3.4, z: FAYUM_LAKE.z + 3.6 },
  { n: "The Qattara Depression", x: QATTARA.x, z: QATTARA.z },
  ...OASES.map(({ id, x, z, deep }) => ({ n: OASIS_NAMES[id], x, z: z + deep + 1.3 })),
];
