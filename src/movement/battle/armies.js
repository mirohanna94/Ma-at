// The three armies that come, and the guard that meets them. Nobody could take one for another: each has its own
// clothes (src/art/people-models.js), its own weapons, and its own way to come at a city and to fight.
import { Color } from "three";

export const ARMIES = {
  // A wild charge. They come running as fast as they can and jump at the line with axes.
  libya: {
    costume: {
      skin: new Color(1.14, 1.08, 1.02),
      head: "libyanHead",
      chest: "libyanCloak",
      kilt: "libyanKilt",
      far: new Color(0.95, 0.35, 0.28),
    },
    comes: "charge",
    weapons: ["axe", "axe", "axe", "sword"],
    shields: 0.35, // the share of them who carry one
    blows: ["overhead", "sweep", "overhead"],
    deaths: ["thrown", "spins", "staggers", "folds", "crawls"],
  },
  // Kush was called the Land of the Bow. They stop, shoot until the line has holes in it, and only then run in.
  kush: {
    costume: {
      skin: new Color(0.5, 0.42, 0.38),
      head: "kushHead",
      chest: "kushSash",
      kilt: "kushKilt",
      far: new Color(0.8, 0.4, 0.2),
    },
    comes: "arrows",
    weapons: ["club", "spear", "spear"],
    shields: 0,
    blows: ["sweep", "stab", "overhead"],
    spearBlows: ["stab"],
    deaths: ["folds", "begs", "staggers", "thrown", "topples"],
  },
  // Close together behind their round shields, beating on them, and then they push the whole line over.
  coast: {
    costume: {
      skin: new Color(1.04, 0.98, 0.94),
      head: "coastHead",
      chest: "coastCorslet",
      kilt: "coastKilt",
      far: new Color(0.65, 0.45, 0.85),
    },
    comes: "wall",
    weapons: ["sword"],
    shields: 1,
    blows: ["ram", "sweep", "stab"],
    deaths: ["thrown", "folds", "spins", "crawls", "begs"],
  },
};
for (const { costume } of Object.values(ARMIES)) {
  costume.shield = "roundShield";
}

export const GUARD = {
  blows: ["stab", "ram", "stab", "sweep"],
  deaths: ["folds", "staggers", "topples", "thrown", "spins"],
};

export const armyNow = (foe) => ARMIES[foe] ?? ARMIES.libya;
