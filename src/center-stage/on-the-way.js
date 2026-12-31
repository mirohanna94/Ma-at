// What the pharaoh has ordered and hasn't been shown yet. The map leaves it out, or as it was, until it can be watched. This file
// imports nothing from the game, because the files that draw the map ask it.

/** Cities whose golden god hasn't come ashore yet. */
export const godsToCome = new Set();
/** Names of things on the land (src/art/living-land.js) that wait. */
export const thingsToCome = new Set();
/** And names of those that nobody may see until then, not even lying on the ground. */
export const unseenThings = new Set();
/** While somebody looks at one small place from close by, no bird flies past right in front of them. */
export const sky = { clear: false };
/** Buildings that wait, whether they are to be finished or taken down: type and place, as in `buildingName`. */
export const buildingsToCome = new Set();
export const buildingName = ({ type, at }) => type + "." + at;
/** Cities where everybody is at a festival, so that nobody is out on an errand. */
export const celebrating = new Set();
