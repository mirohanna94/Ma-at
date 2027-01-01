// The country along the Nile, at a size that fits its great cities. What people do at one place (a yard, a farm, a camp) is
// made up of people, animals and things that belong together. Here the whole of it is drawn smaller, around one point, and
// there's room for more of it in the same place.
import { groundHeight } from "./ground.js";
import { roadRise } from "./road-tops.js";
import { boatHeight } from "./water.js";
import { riverZ } from "../map/geography.js";
import { roundRubble } from "../map/rubble.js";

export const COUNTRY = 0.42; // as big as people outside the cities are now, next to what they were
let frame = null;

const land = (x, z) => Math.max(groundHeight(x, z), boatHeight());

/** Where something is drawn, and how big: on top of a road if there is one, and smaller while a small scene is being drawn.
 * Changes `spot` ({ x, y, z, size }). */
export function fitScene(spot) {
  if (frame) {
    shrink(spot);
  }
  spot.y += roadRise(spot.x, spot.z, land);
  return spot;
}
function shrink(spot) {
  const { x, z } = spot;
  if (frame.x !== undefined) {
    spot.x = frame.toX + (x - frame.x) * frame.size;
    spot.z = frame.toZ + (z - frame.z) * frame.size;
  }
  spot.y = land(spot.x, spot.z) + (spot.y - land(x, z)) * frame.size + (frame.raised ?? 0);
  spot.size *= frame.size;
}
/** Moves a place on the land to one side, if somebody who looks this way would walk into a heap there. */
export function goRoundRubble(spot, turn) {
  const [x, z] = roundRubble(spot.x, spot.z, turn);
  if (x !== spot.x || z !== spot.z) {
    spot.y += groundHeight(x, z) - groundHeight(spot.x, spot.z);
    Object.assign(spot, { x, z });
  }
}

/** From a place in the scene that is being drawn to the place on the land, and back, and how big things are drawn now. */
export const onTheLand = ([x, z]) =>
  frame && frame.x !== undefined
    ? [frame.toX + (x - frame.x) * frame.size, frame.toZ + (z - frame.z) * frame.size]
    : [x, z];
export const inTheScene = ([x, z]) =>
  frame && frame.x !== undefined
    ? [frame.x + (x - frame.toX) / frame.size, frame.z + (z - frame.toZ) / frame.size]
    : [x, z];
/** Which height to give for something at this place in the scene, for it to be drawn exactly this high on the map. A scene that
 * lies partly on the water needs it, because the land under a place and under where it's drawn isn't the same there. */
export function asHigh(x, z, height) {
  if (!frame) {
    return height;
  }
  const [drawnX, drawnZ] = onTheLand([x, z]);
  return land(x, z) + (height - land(drawnX, drawnZ)) / frame.size;
}
/** The other way round: how high on the map something is drawn that has this height at this place in the scene. */
export function asDrawn(x, z, height) {
  if (!frame) {
    return height;
  }
  const [drawnX, drawnZ] = onTheLand([x, z]);
  return land(drawnX, drawnZ) + (height - land(x, z)) * frame.size;
}
export const sceneSize = () => frame?.size ?? 1;
/** Whether the scene stands on the open ground of a city that has grown over the place, such as its quay. */
export const inOpenCity = () => !!frame?.openCity;

/** How long people's steps are now. In a scene that shrinks around its middle the way they go shrinks too. */
export const stepSize = () => (frame && frame.x === undefined ? frame.size : 1);

function within(next, draw) {
  const before = frame;
  frame = next;
  try {
    draw();
  } finally {
    frame = before;
  }
}

/** Everybody in it stays where they are, and is only smaller. */
export const drawSmall = (draw, size = COUNTRY) => within({ size }, draw);

/** The whole scene shrinks around its own middle. `copies` says how far along the river and away from it each more of them lies. */
/** `raised` is how much higher than the land the floor is there. */
export function drawScene({ x, z, side = 1, openCity, raised }, draw, copies = [[0, 0]], size = COUNTRY) {
  copies.forEach(([along, away], number) => {
    const toX = x + along;
    const toZ = z + riverZ(toX) - riverZ(x) + side * away;
    within({ x, z, toX, toZ, size, openCity, raised }, () => draw(number));
  });
}

/** The same for what stands on the land. Gives back a `mark` for land-marks.js that puts everything where it belongs. */
export function smallMark(mark, { x, z, side = 1 }, copies = [[0, 0]], size = COUNTRY) {
  return (name, kind, atX, atZ, much = 1, turn = 0, lift = 0) =>
    copies.forEach(([along, away], number) => {
      const toX = x + along;
      const toZ = z + riverZ(toX) - riverZ(x) + side * away;
      const own = number ? name + "~" + number : name;
      mark(
        own,
        kind,
        toX + (atX - x) * size,
        toZ + (atZ - z) * size,
        (much ?? 1) * size,
        turn + number * 0.7 * (/^palm|^cow|^goat|^donkey/.test(kind) ? 1 : 0),
        lift * size,
      );
    });
}
