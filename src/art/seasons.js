// How the flood, the grass and the crops change through the year.
import { Color, Quaternion, Vector3 } from "three";
import { crops, cropSpots, grassLooks } from "./fields.js";
import { flooded } from "./ground.js";
import { stamp } from "./shapes.js";
import { FLOATS, FLOOD_HEIGHT, floodWater, RIVER_HEIGHT, shapeFlood } from "./water.js";
import { clamp, lerp } from "../lib/maths.js";
import { state } from "../rules/state.js";
import { landHasTurned, seasonPace } from "../movement/season-turn.js";
import { fallen } from "../movement/strokes.js";
import { floodYield } from "../rules/work.js";
import { WORKPLACES } from "../text/places.js";

export const tint = new Color();
const GROWTH_SPEED = 1.1;
// `worked` is how long ago each plant was sown or cut, in seconds, 0 if nobody has got to it, and below 0 if it is about to fall (src/movement/great-fields.js).
export const plants = [];
const SPROUTS_IN = 25; // seconds
const STANDING = { tilt: 0, size: 1 };
const falling = new Quaternion();
const level = new Vector3();
const smoothly = (share) => clamp(share, 0, 1) ** 2 * (3 - 2 * clamp(share, 0, 1));
const GRASS_COLOURS = [
  ["#8a7448", "#7a6240"],
  ["#748a48", "#80954f"],
  ["#d9b364", "#d2a957"],
];

// How high the water stands in the fields once the flood has come up.
const FLOOD_TOPS = { low: 0.1, fair: 0.105, good: 0.13, over: 0.24 };
const floodTop = () => FLOOD_TOPS[state.flood] ?? FLOOD_TOPS.good;
/** How high boats will lie this season, for those that are placed before the river has risen or fallen. */
export const boatHeightThisSeason = () => (state.season === 0 ? floodTop() : RIVER_HEIGHT) + FLOATS;

export function animateFlood(seconds, time) {
  const game = state;
  const season = game.season;
  // It only changes as it begins, and drains away the way that it came.
  if (season === 0) {
    shapeFlood(game.flood);
  }
  floodWater.material.opacity = lerp(
    floodWater.material.opacity,
    season === 0 ? 0.9 : 0,
    seconds * 1.6 * seasonPace(),
  );
  flooded.value = floodWater.material.opacity;
  floodWater.visible = floodWater.material.opacity > 0.02;
  floodWater.position.y = lerp(
    floodWater.position.y,
    season === 0 ? floodTop() - FLOOD_HEIGHT + Math.sin(time * 0.8) * 0.006 : -0.25,
    seconds * 1.4 * seasonPace(),
  );
}

export function colourGrass(seconds) {
  const game = state;
  const season = game.season;
  grassLooks.forEach((item, index) =>
    item.color.lerp(
      tint.set(
        game.flood === "low" && season ? ["", "#8a7a3a", "#c9a050"][season] : GRASS_COLOURS[season][index],
      ),
      seconds * 1.6 * seasonPace(),
    ),
  );
}

// Crops that gave way to a farmhouse. src/art/living-land.js fills this in.
export const cropsBuiltOver = new Set();

// Each plant keeps its own height, because the fields near the barge change before the fields far away.
export function growCrops(seconds, time) {
  const game = state;
  const season = game.season;
  const cropGoal = season === 0 ? 0 : season === 1 ? 0.55 : 1.05 * Math.min(1.15, floodYield());
  const shown = [0, 0];
  // The height of the crops as a whole, for anything else that grows with them.
  crops[1].userData.g = lerp(crops[1].userData.g || 0, cropGoal, seconds * GROWTH_SPEED);
  cropSpots.forEach((spot, index) => {
    const [cropX, cropY, cropZ, size, turn, field] = spot;
    const plant =
      plants[index] || (plants[index] = { height: 0, ripe: 0, growing: false, worked: 0, left: 0 });
    if (landHasTurned(cropX)) {
      const hands = season === 2 ? (game.planted[field] ?? game.at[field]) : game.at[field];
      if (season) {
        plant.ripe = season === 1 ? 0 : 1;
        plant.growing = (index * 0.6180339) % 1 < hands / WORKPLACES[field].cap + 0.04;
      }
      if (plant.season !== season) {
        // What was cut last year is gone, and nothing is sown yet. What was sown is all up by the harvest.
        plant.height = season === 2 ? plant.height : plant.worked && plant.season === 2 ? 0 : plant.height;
        plant.worked = plant.cleared = 0;
        plant.sheafTaken = false;
        plant.season = season;
      }
      const sown = season === 1 ? smoothly(plant.worked / SPROUTS_IN) : 1;
      plant.height = lerp(plant.height, cropGoal * sown, seconds * GROWTH_SPEED);
      plant.tilled = season === 1;
      // Stubble and turned earth, from 0 to 1.
      plant.left = lerp(
        plant.left,
        plant.worked > 0 && plant.growing ? 1 - (plant.cleared || 0) : 0,
        Math.min(1, seconds * 5),
      );
    }
    if (plant.worked) {
      plant.worked += seconds;
    }
    const down = season === 2 && plant.worked > 0 ? fallen(plant.worked) : STANDING;
    if (!plant.growing || cropsBuiltOver.has(index) || plant.height < 0.05 || !down) {
      return;
    }
    stamp.position.set(cropX, cropY, cropZ);
    stamp.rotation.set(Math.sin(time * 1.3 + cropX) * 0.04, turn, 0);
    if (down.tilt) {
      // It falls away from whoever cut it.
      const way = plant.turn ?? turn;
      stamp.quaternion.premultiply(
        falling.setFromAxisAngle(level.set(Math.cos(way), 0, -Math.sin(way)), down.tilt),
      );
    }
    const wide = size * down.size;
    stamp.scale.set(wide, wide * plant.height, wide);
    stamp.updateMatrix();
    crops[plant.ripe].setMatrixAt(shown[plant.ripe]++, stamp.matrix);
  });
  crops.forEach((crop, ripe) => {
    crop.count = shown[ripe];
    crop.visible = shown[ripe] > 0;
    crop.instanceMatrix.needsUpdate = true;
  });
  crops[0].material.color.set("#a9b873");
  crops[1].material.color.set("#ffd98a");
}
