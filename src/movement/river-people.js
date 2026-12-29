// Draws the people who live along the river. They stop and look when the royal barge goes by.
import { dockHeight } from "../art/city-models.js";
import { groundHeight } from "../art/ground.js";
import { stepSize } from "../art/small-scenes.js";
import { stamp } from "../art/shapes.js";
import { boatHeight } from "../art/water.js";
import { unevenness } from "../map/land-spots.js";
import { roundRubble } from "../map/rubble.js";
import { facingBarge, watchAmount, watchingPose } from "./barge-watchers.js";
import { landShows, peopleShow } from "./camera.js";
import { turnBetween } from "./noticing.js";
import { childLook, womanLook, workerLook } from "./looks.js";
import { PERSON_SIZE } from "./people.js";
import { groundThing, jobPose, walkPose, watchPose } from "./poses.js";
import { drawPerson, drawThing, roomForMore } from "./skeleton.js";
import { drawStroke } from "./strokes.js";

const SIZE = PERSON_SIZE * 0.86;
const CHILD_SIZE = 0.74;
const CHILD_HEAD = 1.32;
const STRIDE = 0.093;

const watchers = {};
let secondsNow = 0;

export function startRiverPeople(seconds) {
  secondsNow = seconds;
}

export { landShows, peopleShow };

export function standingHeight(x, z) {
  return Math.max(groundHeight(x, z) + 0.03, dockHeight(x, z));
}

// The top of the water, on the river and over the flooded fields.
export const waterTop = boatHeight;

function clearOfRubble(x, y, z, turn) {
  const [newX, newZ] = roundRubble(x, z, turn);
  return newX === x && newZ === z
    ? [x, y, z]
    : [newX, y + groundHeight(newX, newZ) - groundHeight(x, z), newZ];
}

function draw(x, y, z, turn, pose, number, child, look) {
  stamp.position.set(x, y, z);
  stamp.rotation.set(0, turn, 0);
  stamp.scale.setScalar((child ? CHILD_SIZE : SIZE * look.size) * (0.94 + unevenness(number, 1) * 0.1));
  stamp.updateMatrix();
  drawPerson(stamp.matrix, pose, look, child ? CHILD_HEAD : 1);
}

// Somebody in the water, or on the way into it. x, y and z are the middle of the body, and `lean` is how far it has tipped
// forwards: 0 upright, a quarter turn when swimming, more with the head going down.
const MIDDLE = 0.36;
export function drawSwimmer(x, y, z, turn, lean, job, number, beat) {
  if (!roomForMore()) {
    return;
  }
  const along = Math.sin(lean) * MIDDLE * SIZE;
  stamp.position.set(
    x - Math.sin(turn) * along,
    y - Math.cos(lean) * MIDDLE * SIZE,
    z - Math.cos(turn) * along,
  );
  stamp.rotation.set(lean, turn, 0, "YXZ");
  stamp.scale.setScalar(SIZE);
  stamp.updateMatrix();
  stamp.rotation.set(0, 0, 0, "XYZ");
  drawPerson(stamp.matrix, jobPose(job, beat), workerLook(number));
}

// Women on the farms winnowed the grain, and ground it into flour.
const WOMENS_WORK = ["grind", "winnow"];
function lookAtWork(job, number, child) {
  if (child) {
    return childLook(number);
  }
  return WOMENS_WORK.includes(job) && number % 4 ? womanLook(number) : workerLook(number);
}

// Somebody who works, sits or stands in one place. `beat` is where they are in the movement of their work, and `of` is what
// flies up when their tool lands, if it isn't the usual thing (src/movement/strokes.js). Somebody `still` has no eyes for the
// royal barge.
export function drawAtWork(
  x,
  z,
  turn,
  job,
  number,
  beat,
  { y = standingHeight(x, z), child = false, of, look = lookAtWork(job, number, child), still = false } = {},
) {
  if (!roomForMore()) {
    return;
  }
  [x, y, z] = clearOfRubble(x, y, z, turn);
  const watcher = (watchers[number] ??= { x, z });
  watcher.x = x;
  watcher.z = z;
  const watching = still ? 0 : watchAmount(watcher, secondsNow, number);
  let pose = jobPose(job, beat);
  let facing = turn;
  if (watching) {
    const left = groundThing(pose);
    if (left) {
      stamp.position.set(x, y, z);
      stamp.rotation.set(0, turn, 0);
      stamp.scale.setScalar(SIZE);
      stamp.updateMatrix();
      drawThing(stamp.matrix, left);
    }
    pose = watchPose(pose, child ? "waveBoth" : watchingPose(number), beat, watching);
    facing = turnBetween(turn, facingBarge(x, z), watching);
  } else {
    drawStroke(job, beat, x, y, z, turn, SIZE, of);
  }
  draw(x, y, z, facing, pose, number, child, look);
}

// Somebody who has walked this far, and whose feet should keep time with the ground.
export function drawWalking(
  x,
  z,
  turn,
  walked,
  number,
  {
    load,
    amount = 1,
    child = false,
    y = standingHeight(x, z),
    beat = walked * 6,
    look = child ? childLook(number) : workerLook(number),
  } = {},
) {
  if (roomForMore()) {
    const size = child ? CHILD_SIZE : SIZE * look.size;
    [x, y, z] = clearOfRubble(x, y, z, turn);
    draw(
      x,
      y,
      z,
      turn,
      walkPose(walked / (STRIDE * size * stepSize()), amount, load, beat + number),
      number,
      child,
      look,
    );
  }
}

// Back and forth between two places, with a rest at each end. Gives the place, the way ahead and the distance walked.
export function goBetween([fromX, fromZ], [toX, toZ], time, speed, rest, start = 0) {
  const length = Math.hypot(toX - fromX, toZ - fromZ) || 0.01;
  const walk = length / speed;
  const round = 2 * (walk + rest);
  const now = (((time + start * round) % round) + round) % round;
  const back = now >= walk + rest;
  const since = back ? now - walk - rest : now;
  const share = Math.min(1, since / walk);
  const along = back ? 1 - share : share;
  return {
    x: fromX + (toX - fromX) * along,
    z: fromZ + (toZ - fromZ) * along,
    turn: Math.atan2((toX - fromX) * (back ? -1 : 1), (toZ - fromZ) * (back ? -1 : 1)),
    walked: share * length,
    resting: since > walk,
    back,
  };
}

// Somebody who carries things from one place to another and comes back for more.
export function drawCarrier(
  from,
  to,
  number,
  time,
  load,
  { speed = 0.5, rest = 1.6, child = false, look } = {},
) {
  const at = goBetween(
    from,
    to,
    time,
    speed * (0.9 + unevenness(number, 3) * 0.2),
    rest,
    unevenness(number, 5),
  );
  const loaded = at.back ? undefined : load;
  if (at.resting) {
    drawAtWork(at.x, at.z, at.turn, at.back ? "talk" : "watch", number, time * 3, { child, look });
  } else {
    drawWalking(at.x, at.z, at.turn, at.walked, number, { load: loaded, child, look, beat: time * 3 });
  }
}
