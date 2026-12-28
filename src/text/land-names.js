// The names on the map of the lands around the valley, and where each one stands. Nothing happens when you tap them.
// We use the names people know today, as with the cities.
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
  { n: "The Fayum", x: FAYUM_LAKE.x + 3.4, z: FAYUM_LAKE.z + 3.6 },
  { n: "The Qattara Depression", x: QATTARA.x, z: QATTARA.z },
  ...OASES.map(({ id, x, z, deep }) => ({ n: OASIS_NAMES[id], x, z: z + deep + 1.3 })),
];
