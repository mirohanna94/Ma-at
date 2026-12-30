// What the raiders of each country wear, and the colour of their skin.
import { Color } from "three";

// Nobody could take them for Egyptians. src/art/people-models.js says where the clothes come from.
export const COSTUMES = {
  libya: {
    skin: new Color(1.14, 1.08, 1.02),
    head: "libyanHead",
    chest: "libyanCloak",
    kilt: "libyanKilt",
    far: new Color(0.95, 0.35, 0.28),
  },
  kush: {
    skin: new Color(0.5, 0.42, 0.38),
    head: "kushHead",
    chest: "kushSash",
    kilt: "kushKilt",
    far: new Color(0.8, 0.4, 0.2),
  },
  coast: {
    skin: new Color(1.04, 0.98, 0.94),
    head: "coastHead",
    chest: "coastCorslet",
    kilt: "coastKilt",
    far: new Color(0.65, 0.45, 0.85),
  },
};
for (const costume of Object.values(COSTUMES)) {
  costume.shield = "roundShield";
}
