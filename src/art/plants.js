// Palms, reeds and tufts of grass.
import { SEAMS } from "../map/mine-spots.js";
import { addCopies, material, models, paintedMaterial } from "./shapes.js";
import { TAU } from "../lib/maths.js";
import {
  CITY_SPOTS,
  EAST_EDGE,
  fromRiver,
  GIZA_SHIFT,
  PALACE_QUAY_X,
  RIVER_END,
  riverZ,
  workSpot,
} from "../map/geography.js";
import { siteSpot } from "../map/site-spots.js";
import { SITES } from "../map/sites.js";
import { roadMayPass } from "../map/road-lines.js";

import { lotsOf, sizeNear } from "../map/growing-cities.js";
import { OSIRIS_SPOT } from "../map/land-spots.js";
import { CAMPS, PASTURES, YARD_HALF_DEPTH, YARD_HALF_WIDTH, YARDS } from "../map/river-life-spots.js";
import { hidesAnAttack } from "../map/attack-fields.js";
import { byAMemorial } from "../map/memorial-spots.js";
import { hidesPeoplePraying } from "../map/praying-spots.js";
import { fieldEdge, riverHalfWidth } from "../map/river-shape.js";
import { scatter } from "../map/scatter.js";
import { onTheLanding } from "../map/stone-landing.js";
import { fayumGreen, isDry } from "../map/waters.js";
import { GROWING_SPOTS } from "../map/growing-town-spots.js";
import { remember } from "../map/wild-things.js";

const palmSpots = [[], [], []];

// Places along the fields' edge where work goes on that palms would hide: half as long, and how far each way.
const KEPT_CLEAR = [
  ["canals", 3.1, 1.3],
  ["old", 2.5, 1.9],
  ["border", 2.4, 2.4],
];
// The camera flies through here to the court.
const beforeThePalace = (x, z) => Math.abs(x - PALACE_QUAY_X) < 1.3 && z < riverZ(x);
const byAWorkplace = (x, z) =>
  Object.values(SEAMS).some((seam) => Math.hypot(x - seam.x, z - seam.z) < 4.5) ||
  KEPT_CLEAR.some(([place, long, deep]) => {
    const spot = workSpot(place);
    return Math.abs(x - spot.x) < long && Math.abs(z - spot.z) < deep;
  });

// The places where cities have statues, and the ground in front of each, as the pharaoh sees it.
const hidesAStatue = (x, z) =>
  CITY_SPOTS.some((city, index) =>
    lotsOf(index).statues.some((lot) => Math.abs(lot.x - x) < 0.8 && z - lot.z > -0.5 && z - lot.z < 1.2),
  );
const hidesPrayers = (x, z) => CITY_SPOTS.some((city, index) => hidesPeoplePraying(x, z, index));
const hidesOsiris = (x, z) =>
  Math.abs(x - OSIRIS_SPOT.x) < 1.1 && z - OSIRIS_SPOT.z > -0.9 && z - OSIRIS_SPOT.z < 2.6;

// Room for a temple to be built, the greater one too, and for those who come to pray before it.
const TEMPLE_SITES = SITES.filter(({ k }) => k.includes("temple")).map(({ id }) => id);
const hidesATemple = (x, z) =>
  TEMPLE_SITES.some((id) => {
    const [siteX, siteZ] = siteSpot(id);
    return Math.abs(x - siteX) < 2.4 && z - siteZ > -2.8 && z - siteZ < 3.6;
  });

const inTheWay = (x, z, size) =>
  YARDS.some(
    (yard) =>
      Math.abs(yard.x - x) < YARD_HALF_WIDTH + 0.5 + size * 0.4 &&
      Math.abs(yard.z - z) < YARD_HALF_DEPTH + 0.3 + size * 0.4,
  ) ||
  [...PASTURES, ...CAMPS].some((spot) => Math.hypot(spot.x - x, spot.z - z) < 1.7 + size * 0.4) ||
  Object.values(GROWING_SPOTS).some((spot) => Math.hypot(spot.x - x, spot.z - z) < 3.1 + size * 0.6);
const PALMS = 0.62; // as big as they are next to the houses

export const ROCK_SPOTS = []; // [x, y, z, size, turn], once they have been put on the sand

export function plantPalmsAndReeds() {
  for (let x = -22; x < RIVER_END; x += 0.95) {
    for (const side of [-1, 1]) {
      if (scatter() < 0.55) {
        const away = fieldEdge(x) + 0.25 + scatter() * 0.8;
        palmSpots[Math.floor(scatter() * 3)].push([
          x + scatter() * 0.5,
          0.05,
          riverZ(x) + side * away,
          (0.75 + scatter() * 0.45) * Math.min(sizeNear(x, 0.5), PALMS),
          scatter() * TAU,
        ]);
      }
    }
  }
  ["palmA", "palmB", "palmC"].forEach((item, index) =>
    addCopies(
      models[item],
      paintedMaterial,
      remember(
        "palm",
        palmSpots[index].filter(
          ([x, , z]) =>
            !(x > 9.2 && x < 14.6 && z < riverZ(x)) &&
            !byAWorkplace(x, z) &&
            !beforeThePalace(x, z) &&
            isDry(x, z, 0.25) &&
            !hidesAStatue(x, z) &&
            !hidesAnAttack(x, Math.sign(z - riverZ(x))) &&
            !hidesOsiris(x, z) &&
            !hidesATemple(x, z) &&
            !hidesPrayers(x, z) &&
            !onTheLanding(x, z) &&
            // Room for the way down to each city's dock.
            !CITY_SPOTS.some((city) => Math.abs(city.x - x) < 0.75 && z > riverZ(x) === city.s > 0),
        ),
      ),
    ),
  );
  {
    const parts = [];
    const tuftSpots = [[], [], []];
    for (let x = -25; x < RIVER_END + 2; x += 0.55) {
      for (const side of [-1, 1]) {
        if (scatter() < 0.35) {
          parts.push([
            x,
            0,
            riverZ(x) + side * (riverHalfWidth(x) + 0.28),
            0.5 + scatter() * 0.35,
            scatter() * 6,
          ]);
        }
      }
    }
    addCopies(
      models.grass,
      // The model is a cold mint green, and this warms it to the green of reeds.
      material("#d9b96a", {
        vertexColors: true,
      }),
      parts,
      false,
    );
    for (let i = 0; i < 70; i++) {
      const x = 0 + scatter() * (EAST_EDGE - 4);
      const side = scatter() < 0.5 ? -1 : 1;
      const away = fromRiver(6.5) + scatter() * 7;
      const spot = [x, 0.1, riverZ(x) + side * away, 0.5 + scatter() * 1.1, scatter() * 6];
      if (
        Math.hypot(x + 5.5 - GIZA_SHIFT, spot[2] - riverZ(-11 + GIZA_SHIFT) + fromRiver(6.5)) > 3.6 &&
        !(
          Math.abs(x + 7 - GIZA_SHIFT) < 9 &&
          spot[2] < riverZ(x) &&
          spot[2] < riverZ(-11 + GIZA_SHIFT) - fromRiver(7)
        ) &&
        x > 3 &&
        !roadMayPass(x, spot[2]) &&
        !fayumGreen(x, spot[2])
      ) {
        tuftSpots[i % 3].push(spot);
      }
    }
    // Nobody works, threshes or pitches a tent on top of a rock.
    const clear = tuftSpots.map((spots) =>
      spots.filter(([x, , z, size]) => !byAMemorial(x, z) && !inTheWay(x, z, size)),
    );
    ROCK_SPOTS.push(...clear.flat());
    ["rockA", "rockB", "rockC"].forEach((item, index) =>
      addCopies(models[item], paintedMaterial, remember("rock", clear[index])),
    );
  }
}
