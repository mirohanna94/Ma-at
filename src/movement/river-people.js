// Draws the people who live along the river. They stop and look when the royal barge goes by.
import { Vector3 } from "three";
import { dockHeight } from "../art/city-models.js";
import { groundHeight } from "../art/ground.js";
import { stamp } from "../art/shapes.js";
import { floodWater } from "../art/water.js";
import { unevenness } from "../map/land-spots.js";
import { state } from "../rules/state.js";
import { facingBarge, watchAmount, watchingPose } from "./barge-watchers.js";
import { landShows, peopleShow } from "./camera.js";
import { turnBetween } from "./noticing.js";
import { childLook, womanLook, workerLook } from "./looks.js";
import { PERSON_SIZE } from "./people.js";
import { groundThing, jobPose, walkPose, watchPose } from "./poses.js";
import { drawPerson, drawThing, roomForMore } from "./skeleton.js";
import { isHere, startSteppingAside, stepsAside } from "./step-aside.js";
import { drawStroke } from "./strokes.js";

const SIZE = PERSON_SIZE * 0.86;
const CHILD_SIZE = 0.74;
const CHILD_HEAD = 1.32;
const STRIDE = 0.093;

const watchers = {};
let secondsNow = 0;

export function startRiverPeople(seconds) {
  secondsNow = seconds;
  startSteppingAside(seconds);
}

export { landShows, peopleShow };

export function standingHeight(x, z) {
  return Math.max(groundHeight(x, z) + 0.03, dockHeight(x, z));
}

// The top of the water, on the river and over the flooded fields.
export const waterTop = () => (state.season === 0 ? Math.max(-0.1, floodWater.position.y + 0.02) : -0.1);

// Somebody who falls leans forwards (`tilt`) or to one side (`roll`), round their feet, or round their hips if `hips` says
// how high those are.
const fromFeetToHips = new Vector3();
function draw(x, y, z, turn, pose, number, child, look, { tilt = 0, roll = 0, hips } = {}) {
  stamp.position.set(x, y, z);
  stamp.rotation.set(tilt, turn, roll, "YXZ");
  stamp.scale.setScalar((child ? CHILD_SIZE : SIZE * look.size) * (0.94 + unevenness(number, 1) * 0.1));
  if (hips !== undefined) {
    fromFeetToHips.copy(pose.hip).multiply(stamp.scale).applyQuaternion(stamp.quaternion);
    stamp.position.set(x, hips, z).sub(fromFeetToHips);
  }
  stamp.updateMatrix();
  stamp.rotation.set(0, 0, 0, "XYZ"); // as everybody else expects it
  drawPerson(stamp.matrix, pose, look, child ? CHILD_HEAD : 1);
}

// Women on the farms winnowed the grain, and ground it into flour.
const WOMENS_WORK = ["grind", "winnow"];
export function lookAtWork(job, number, child) {
  if (child) {
    return childLook(number);
  }
  return WOMENS_WORK.includes(job) && number % 4 ? womanLook(number) : workerLook(number);
}

// Somebody who goes from one thing to the next, without their hands jumping there.
const EASES_IN = 0.45; // seconds
function easedPose(person, job, beat) {
  if (person.job !== job) {
    // Whoever has just come walks up with empty hands.
    Object.assign(person, { from: person.job ?? "watch", fromBeat: person.beat ?? beat, job, eased: 0 });
  }
  person.beat = beat;
  person.eased = Math.min(1, person.eased + secondsNow / EASES_IN);
  if (person.eased === 1) {
    return jobPose(job, beat);
  }
  const share = person.eased * person.eased * (3 - 2 * person.eased);
  return watchPose(jobPose(person.from, person.fromBeat), job, beat, share);
}

// Somebody who works, sits or stands in one place. `beat` is where they are in the movement of their work, and `of` is what
// flies up when their tool lands, if it isn't the usual thing (src/movement/strokes.js). Somebody `still` has no eyes for the
// royal barge. Somebody who `eases` changes from one job to another before your eyes. `falling` is for draw(). `group` is for
// people who walk about: see drawWalking().
export function drawAtWork(
  x,
  z,
  turn,
  job,
  number,
  beat,
  {
    y = standingHeight(x, z),
    child = false,
    of,
    look = lookAtWork(job, number, child),
    still = false,
    eases = false,
    falling,
    group,
    keeps = false,
  } = {},
) {
  if (!roomForMore()) {
    return;
  }
  if (group !== undefined && !keeps) {
    [x, z] = asideOf(number, x, y, z, turn, group);
  }
  isHere(number, x, y, z, turn, group);
  const watcher = (watchers[number] ??= { x, z });
  watcher.x = x;
  watcher.z = z;
  const watching = still ? 0 : watchAmount(watcher, secondsNow, number);
  let pose = eases ? easedPose(watcher, job, beat) : jobPose(job, beat);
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
  draw(x, y, z, facing, pose, number, child, look, falling);
}

function asideOf(number, x, y, z, turn, group) {
  const aside = stepsAside(number, x, y, z, turn, group);
  return [x + Math.cos(turn) * aside, z - Math.sin(turn) * aside];
}

// Somebody who has walked this far, and whose feet should keep time with the ground. With a `group`, which may be only
// themselves, they step aside for everybody who doesn't belong to it.
// Whoever `keeps` their place has been moved aside already.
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
    group,
    keeps = false,
  } = {},
) {
  if (watchers[number]) {
    watchers[number].job = undefined;
  }
  if (roomForMore()) {
    if (group !== undefined && !keeps) {
      [x, z] = asideOf(number, x, y, z, turn, group);
    }
    isHere(number, x, y, z, turn, group, true);
    const size = child ? CHILD_SIZE : SIZE * look.size;
    draw(x, y, z, turn, walkPose(walked / (STRIDE * size), amount, load, beat + number), number, child, look);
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
  { speed = 0.5, rest = 1.6, child = false, look = child ? childLook(number) : workerLook(number) } = {},
) {
  const at = goBetween(from, to, time, speed * look.pace, rest, unevenness(number, 5));
  const loaded = at.back ? undefined : load;
  if (at.resting) {
    drawAtWork(at.x, at.z, at.turn, at.back ? "talk" : "watch", number, time * 3, { child, look });
  } else {
    drawWalking(at.x, at.z, at.turn, at.walked, number, {
      load: loaded,
      child,
      look,
      beat: time * 3,
      group: number,
    });
  }
}
