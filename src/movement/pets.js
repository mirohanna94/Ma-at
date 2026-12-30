// Dogs and cats, wherever people live: in the cities, in the towns that come up, and at the threshing floors.
import { TAU } from "../lib/maths.js";
import { CITY_SPOTS } from "../map/geography.js";
import { openPlace, SETTLEMENT_SPOTS } from "../map/settlement-spots.js";
import { livingSettlements } from "../rules/settlements.js";
import { state } from "../rules/state.js";
import { hop, lying, throughTheYear } from "./herd-steps.js";
import { landShows } from "./river-people.js";
import { roadZ } from "./road.js";
import { stroll } from "./wild-steps.js";

const DOG = 1.15;
const CAT = 1.05;

// In the flood it sleeps in the shade. At planting it is out with everybody, and in the harvest it barks at the birds.
export function drawDog(kind, home, number, time) {
  const trot = (reach, every) => {
    const walk = stroll(home, number, time, { reach, every, walk: 3, stride: 0.15 });
    return { ...walk, size: DOG, swish: Math.sin(time * 9 + number) * 0.6 };
  };
  throughTheYear(
    kind,
    "dog" + number,
    home.x,
    [
      () => lying(home, number, time, DOG, -0.3),
      () => trot(0.5, 8),
      () => {
        const walk = trot(0.35, 11);
        const bark = hop((time * 1.6 + number) % 7, 4, 0.5) + hop((time * 1.6 + number) % 7, 4.7, 0.5);
        const standing = 1 - walk.moving;
        return { ...walk, neck: bark * 0.5 * standing, up: bark * 0.02 * standing };
      },
    ],
    0.15,
  );
}

// It lies curled up, goes for a walk along the wall, or, once the grain is in, hunts the mice that come for it.
export function drawCat(home, number, time) {
  const walk = (reach, every) => ({
    ...stroll(home, number, time, { reach, every, walk: 4, stride: 0.1 }),
    size: CAT,
    swish: Math.sin(time * 1.4 + number) * 0.5,
  });
  throughTheYear(
    "cat",
    "cat" + number,
    home.x,
    [
      () => lying(home, number, time, CAT, -0.3),
      () => walk(0.4, 15),
      () => {
        const every = 9;
        const now = (time + number * 1.7) % every;
        const creep = walk(0.3, 9);
        const low = now > 4.6 && now < 7 ? 0.55 : 0;
        return { ...creep, lie: low, up: hop(now, 7, 0.45) * 0.13, neck: -0.1 };
      },
    ],
    0.1,
  );
}

export function animatePets(time) {
  CITY_SPOTS.forEach(({ x, s }, index) => {
    if (state.cities[index].dead || !landShows(x)) {
      return;
    }
    for (let i = 0; i < 3; i++) {
      const at = x + [-1.7, 1.6, 0.5][i];
      const home = { x: at, z: roadZ(at, s) + s * [0.52, 0.56, 0.5][i] };
      if (i < 2) {
        drawDog(i ? "dog" : "houseDog", home, 7000 + index * 10 + i, time + index * 3);
      } else {
        drawCat(home, 7000 + index * 10 + i, time + index * 3);
      }
    }
  });
  livingSettlements().forEach((id, index) => {
    const spot = SETTLEMENT_SPOTS[id];
    if (landShows(spot.x)) {
      const open = openPlace(spot);
      const number = 7200 + index * 10;
      drawDog("houseDog", { x: open.x + 0.5, z: open.z + 0.3 }, number, time + number * TAU);
      drawCat({ x: spot.x - 1, z: spot.z + 1.35 }, number + 1, time);
    }
  });
}
