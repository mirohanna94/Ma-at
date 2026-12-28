// Birds. Flocks cross all of Egypt while it does well, and vultures turn above the towns where people have given up.
import { cityModels } from "../art/city-models.js";
import { putThing } from "../art/river-life-models.js";
import { TAU } from "../lib/maths.js";
import { riverZ } from "../map/geography.js";
import { unevenness } from "../map/land-spots.js";
import { successOf } from "../rules/desert.js";
import { landMemory } from "../rules/land.js";
import { state } from "../rules/state.js";
import { view } from "./camera.js";

const MOST_FLOCKS = 7;
const FLY_FROM = -22;
const FLY_TO = 100;
const DESPAIR = 30;

// From high up a bird would be too small to see, so it is drawn a little larger.
const birdSize = () => Math.min(2.4, 1 + Math.max(0, view.d - 40) / 70);

function flock(number, time) {
  const length = FLY_TO - FLY_FROM;
  const flown = (time * (1.5 + unevenness(number, 2) * 0.7) + unevenness(number, 4) * length) % length;
  const north = number % 2;
  const x = north ? FLY_TO - flown : FLY_FROM + flown;
  const size = birdSize();
  const swing = Math.sin(time * 0.11 + number * 2) * 4;
  const middle = riverZ(x) + (unevenness(number, 6) - 0.5) * 24 + swing;
  const height = 4.2 + unevenness(number, 8) * 2;
  const birds = 5 + Math.floor(unevenness(number, 9) * 6);
  for (let i = 0; i < birds; i++) {
    const row = Math.ceil(i / 2);
    const across = row * (i % 2 ? 1 : -1) * 0.34 * size;
    const back = row * 0.36 * size * (north ? 1 : -1);
    const beat = Math.sin(time * 7 + i * 0.9 + number);
    putThing(
      "ibisFlying",
      x + back,
      height + Math.sin(time * 1.3 + i) * 0.06,
      middle + across,
      north ? Math.PI : 0,
      [size, size * (0.45 + beat), size],
    );
  }
}

function vultures({ x, z }, number, time) {
  const size = birdSize() * 1.5;
  for (let i = 0; i < 5; i++) {
    const angle = time * 0.35 + (i * TAU) / 5 + number;
    const reach = 1.8 + unevenness(i, number) * 1.4;
    putThing(
      "vulture",
      x + Math.cos(angle) * reach,
      3 + i * 0.35,
      z + Math.sin(angle) * reach,
      -angle - Math.PI / 2,
      size,
    );
  }
}

export function animateSky(time) {
  const flocks = Math.round(1 + successOf(landMemory()) * (MOST_FLOCKS - 1));
  for (let i = 0; i < flocks; i++) {
    flock(i, time);
  }
  state.cities.forEach((city, index) => {
    if (city.dead || city.folk < DESPAIR) {
      const { x, z } = cityModels[index];
      if (x !== undefined) {
        vultures({ x, z }, index, time);
      }
    }
  });
}
