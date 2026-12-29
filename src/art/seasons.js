// How the flood, the grass and the crops change through the year.
import { Color } from "three";
import { crops, cropSpots, grassLooks } from "./fields.js";
import { flooded } from "./ground.js";
import { stamp } from "./shapes.js";
import { floodWater, shapeFlood } from "./water.js";
import { lerp } from "../lib/maths.js";
import { state } from "../rules/state.js";
import { landHasTurned, seasonPace } from "../movement/season-turn.js";
import { floodYield } from "../rules/work.js";
import { WORKPLACES } from "../text/places.js";

export const tint = new Color();
const GROWTH_SPEED = 1.1;
const plants = [];
const GRASS_COLOURS = [
  ["#8a7448", "#7a6240"],
  ["#748a48", "#80954f"],
  ["#d9b364", "#d2a957"],
];

export function animateFlood(seconds, time) {
  const game = state;
  const season = game.season;
  const floodHeight = {
    low: 0.1,
    fair: 0.105,
    good: 0.13,
    over: 0.24,
  }[game.flood];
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
    season === 0 ? floodHeight - 0.1 + Math.sin(time * 0.8) * 0.006 : -0.25,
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
    const plant = plants[index] || (plants[index] = { height: 0, ripe: 0, growing: false });
    if (landHasTurned(cropX)) {
      const hands = season === 2 ? (game.planted[field] ?? game.at[field]) : game.at[field];
      if (season) {
        plant.ripe = season === 1 ? 0 : 1;
        plant.growing = (index * 0.6180339) % 1 < hands / WORKPLACES[field].cap + 0.04;
      }
      plant.height = lerp(plant.height, cropGoal, seconds * GROWTH_SPEED);
    }
    if (!plant.growing || cropsBuiltOver.has(index) || plant.height < 0.05) {
      return;
    }
    stamp.position.set(cropX, cropY, cropZ);
    stamp.rotation.set(Math.sin(time * 1.3 + cropX) * 0.04, turn, 0);
    stamp.scale.set(size, size * plant.height, size);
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
