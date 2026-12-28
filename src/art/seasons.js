// How the flood, the grass and the crops change through the year.
import { Color } from "three";
import { crops, cropSpots, grassLooks } from "./fields.js";
import { stamp } from "./shapes.js";
import { floodWater } from "./water.js";
import { lerp } from "../lib/maths.js";
import { state } from "../rules/state.js";
import { floodYield } from "../rules/work.js";
import { WORKPLACES } from "../text/places.js";

export const tint = new Color();
const GRASS_COLOURS = [
  ["#8a7448", "#7a6240"],
  ["#7fa04c", "#8fb257"],
  ["#e6bd62", "#e0b354"],
];

export function animateFlood(seconds, time) {
  const game = state;
  const season = game.season;
  const floodHeight = {
    low: 0.03,
    fair: 0.105,
    good: 0.12,
    over: 0.2,
  }[game.flood];
  floodWater.material.opacity = lerp(floodWater.material.opacity, season === 0 ? 0.9 : 0, seconds * 1.6);
  floodWater.visible = floodWater.material.opacity > 0.02;
  floodWater.position.y = lerp(
    floodWater.position.y,
    season === 0 ? floodHeight - 0.1 + Math.sin(time * 0.8) * 0.006 : -0.25,
    seconds * 1.4,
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
      seconds * 1.6,
    ),
  );
}

// Crops that gave way to a farmhouse. src/art/living-land.js fills this in.
export const cropsBuiltOver = new Set();

export function growCrops(seconds, time) {
  const game = state;
  const season = game.season;
  const cropGoal = season === 0 ? 0 : season === 1 ? 0.55 : 1.05 * Math.min(1.15, floodYield());
  const cropGrowth = lerp(crops[1].userData.g || 0, cropGoal, seconds * 1.5);
  crops[1].userData.g = cropGrowth;
  const ripe = season === 1 ? 0 : 1;
  crops[0].visible = cropGrowth > 0.05 && !ripe;
  crops[1].visible = cropGrowth > 0.05 && !!ripe;
  const crop = crops[ripe];
  cropSpots.forEach(([cropX, cropY, cropZ, size, turn, field], index) => {
    const place = game.planted[field] ?? game.at[field];
    const room = WORKPLACES[field].cap;
    const growing = (index * 0.6180339) % 1 < (season === 2 ? place : game.at[field]) / room + 0.04;
    stamp.position.set(cropX, cropY, cropZ);
    stamp.rotation.set(Math.sin(time * 1.3 + cropX) * 0.04, turn, 0);
    stamp.scale.set(
      size,
      growing && !cropsBuiltOver.has(index) ? Math.max(0.01, size * cropGrowth) : 0.001,
      size,
    );
    stamp.updateMatrix();
    crop.setMatrixAt(index, stamp.matrix);
  });
  crop.instanceMatrix.needsUpdate = true;
  crops[0].material.color.set("#b9e07a");
  crops[1].material.color.set("#ffd98a");
}
