// Lights that are somewhere else in each picture, such as a camp fire or a torch in somebody's hand. town-lamps.js draws them.
// It imports nothing, so that everybody can use it.
export const MOST_MOVING = 240;
export const movingLights = [];

/** A light for this picture alone. */
export function shineAt(x, y, z, size) {
  if (movingLights.length < MOST_MOVING) {
    movingLights.push([x, y, z, size]);
  }
}
