// The wind that shows once the view is as close as it gets: gusts that come down from the north, through clothes and hair
// (people-bodies.js) and over the sand (blown-sand.js). Everything asks the same gusts, so a robe fills as the sand
// that passes it does.
import { clamp } from "../lib/maths.js";
import { waterClock } from "./water-look.js";

const ALL_OF_IT = 7.5; // how near the view has to be for the whole wind
const NONE = 10.5;

export const wind = { windTime: waterClock, windShows: { value: 0 } };

export const windAt = (distance) => {
  const near = clamp((NONE - distance) / (NONE - ALL_OF_IT), 0, 1);
  return near * near * (3 - 2 * near);
};

export function showWind(distance) {
  wind.windShows.value = windAt(distance);
}

// On the map x grows towards the south, so that is where the wind goes, and a little to one side.
export const WIND = `
  uniform float windTime, windShows;
  const vec3 downwind = vec3(0.966, 0.0, 0.259);
  // How hard it blows at a place on the map, from 0 to 1. The gusts travel with the wind.
  float gustAt(vec2 at) {
    float along = dot(at, downwind.xz), across = dot(at, vec2(-0.259, 0.966));
    float front = sin(along * 0.62 - windTime * 1.35 + 1.3 * sin(across * 0.45 + windTime * 0.21));
    float slow = sin(along * 0.17 - windTime * 0.53 + across * 0.23);
    return smoothstep(-0.55, 1.35, front * 0.75 + slow * 0.6);
  }`;
