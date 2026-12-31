// Draws the people who live along the river. They stop and look when the royal barge goes by.
import { Vector3 } from "three";
import { dockHeight } from "../art/city-models.js";
import { groundHeight } from "../art/ground.js";
import { stepSize } from "../art/small-scenes.js";
import { onTheGroundIs, putThing } from "../art/river-life-models.js";
import { stamp } from "../art/shapes.js";
import { boatHeight } from "../art/water.js";
import { unevenness } from "../map/land-spots.js";
import { facingBarge, watchAmount, watchingPose } from "./barge-watchers.js";
import { landShows, peopleShow } from "./camera.js";
import { turnBetween } from "./noticing.js";
import { childLook, womanLook, workerLook } from "./looks.js";
import { PERSON_SIZE } from "./people.js";
import { groundThing, jobPose, PICKED_UP_AT, PUT_DOWN_AT, walkPose, watchPose } from "./poses.js";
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
export const waterTop = boatHeight;

// Somebody who falls leans forwards (`tilt`) or to one side (`roll`), round their feet, or round their hips if `hips` says
// how high those are.
const sizeOf = (number, child, look) =>
  (child ? CHILD_SIZE : SIZE * look.size) * (0.94 + unevenness(number, 1) * 0.1);
/** A place in somebody's own space, as poses.js counts it, on the map: { x, y, z }. */
export function onTheMap(x, z, turn, number, look, [aside, up, ahead]) {
  const size = sizeOf(number, false, look);
  return {
    x: x + (Math.cos(turn) * aside + Math.sin(turn) * ahead) * size,
    y: standingHeight(x, z) + up * size,
    z: z + (Math.cos(turn) * ahead - Math.sin(turn) * aside) * size,
  };
}
const fromFeetToHips = new Vector3();
function draw(x, y, z, turn, pose, number, child, look, { tilt = 0, roll = 0, hips, share = 1 } = {}) {
  stamp.position.set(x, y, z);
  stamp.rotation.set(tilt, turn, roll, "YXZ");
  stamp.scale.setScalar(sizeOf(number, child, look) * share);
  if (hips !== undefined) {
    fromFeetToHips.copy(pose.hip).multiply(stamp.scale).applyQuaternion(stamp.quaternion);
    stamp.position.set(x, hips, z).sub(fromFeetToHips);
  }
  stamp.updateMatrix();
  stamp.rotation.set(0, 0, 0, "XYZ"); // as everybody else expects it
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
const WOMENS_WORK = ["grind", "winnow", "joinThread", "spin", "weaveAcross", "weaveAcrossOpposite"];
export function lookAtWork(job, number, child) {
  if (child) {
    return childLook(number);
  }
  return WOMENS_WORK.includes(job) && number % 4 ? womanLook(number) : workerLook(number);
}

// Somebody who goes from one thing to the next, without their hands jumping there.
const EASES_IN = 0.45; // seconds
export function easedPose(person, job, beat) {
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

/** Draws somebody with both hands on a thing: so far in front of them, so high above their feet, turned so far, and held so
 * wide, all of it on the map. With nothing `out` in front the arms hang down. */
export function drawHandling(x, z, turn, number, { up, out, askew = 0, half, y }) {
  const size = sizeOf(number, false, workerLook(number));
  const reach = [up / size, out / size, askew, half / size].map((one) => one.toFixed(3));
  drawAtWork(x, z, turn, `handles:${reach.join(":")}`, number, 0, {
    y,
    still: true,
    look: workerLook(number),
  });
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
    size: share = 1,
  } = {},
) {
  if (watchers[number]) {
    watchers[number].job = undefined;
  }
  if (roomForMore() && share > 0.03) {
    if (group !== undefined && !keeps) {
      [x, z] = asideOf(number, x, y, z, turn, group);
    }
    isHere(number, x, y, z, turn, group, true);
    const size = child ? CHILD_SIZE : SIZE * look.size;
    const pose = walkPose(walked / (STRIDE * size * stepSize()), amount, load, beat + number);
    draw(x, y, z, turn, pose, number, child, look, { share });
  }
}

// Somebody who isn't on their feet: in the water, in the air, or on the ground with an animal over them. The place is where
// their hips are. `pitch` tips them forward onto their face, or back below zero, and `roll` over to a side.
const HIPS = 0.38;
const hips = new Vector3();
export function drawTumbling(
  [x, y, z],
  { turn = 0, pitch = 0, roll = 0, size = 1 },
  job,
  number,
  beat,
  look = workerLook(number),
) {
  if (!roomForMore() || size < 0.03) {
    return;
  }
  const scale = SIZE * look.size * size;
  stamp.rotation.set(pitch, turn, roll, "YXZ");
  hips.set(0, HIPS * scale, 0).applyEuler(stamp.rotation);
  stamp.position.set(x, y, z).sub(hips);
  stamp.scale.setScalar(scale);
  stamp.updateMatrix();
  drawPerson(stamp.matrix, jobPose(job, beat), look, 1);
  stamp.rotation.set(0, 0, 0, "XYZ");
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
    rested: Math.max(0, since - walk),
    leftToWalk: Math.max(0, walk - since),
    since,
    back,
  };
}

// Baskets and yokes go back with whoever brought them, and so do weapons, which never leave the hand.
const VESSELS = [
  "basket",
  "breadBasket",
  "grainBasket",
  "fruitBasket",
  "fishBasket",
  "clothBasket",
  "waterYoke",
];
const WEAPONS = ["spear", "stick"];
const PUTS_DOWN = 0.9; // seconds
const COMES = 1.5; // in which something is made ready, or taken away by others
const YOKE_HANGS = 0.25;
const REACHES = 0.27;
const eased = (share) => share * share * (3 - 2 * share);
const part = (share) => eased(Math.max(0, Math.min(1, share)));

// Somebody who carries things from one place to another and comes back for more. What they carry is put down and picked up
// before your eyes.
export function drawCarrier(
  from,
  to,
  number,
  time,
  load,
  { speed = 0.5, rest = 1.6, child = false, look = child ? childLook(number) : workerLook(number) } = {},
) {
  const at = goBetween(from, to, time, speed * look.pace, rest, unevenness(number, 5));
  const vessel = VESSELS.includes(load);
  const loaded = at.back && !vessel && !WEAPONS.includes(load) ? undefined : load;
  const handles = load && !WEAPONS.includes(load);
  if (!at.resting) {
    drawWalking(at.x, at.z, at.turn, at.walked, number, {
      load: loaded,
      child,
      look,
      beat: time * 3,
      group: number,
    });
  }
  const takes = Math.min(PUTS_DOWN, rest / 2);
  const down = at.rested / takes;
  const up = 1 - (rest - at.rested) / takes;
  const puts = vessel || !at.back; // at this end
  const lifts = vessel || at.back;
  const high = load === "waterYoke" ? YOKE_HANGS : 0;
  if (at.resting) {
    const name = `${load}:${high}`;
    const more = { child, look };
    if (handles && puts && down < 1) {
      drawAtWork(at.x, at.z, at.turn, `putDown:${name}`, number, down, { ...more, still: true });
    } else if (handles && lifts && up > 0) {
      drawAtWork(at.x, at.z, at.turn, `pickUp:${name}`, number, up, { ...more, still: true });
    } else {
      drawAtWork(at.x, at.z, at.turn, at.back ? "talk" : "watch", number, time * 3, more);
    }
  }
  if (!handles) {
    return;
  }
  const lies = ([x, z], turn, size) => {
    if (size > 0.02) {
      const big = child ? CHILD_SIZE : SIZE * look.size;
      const [thereX, thereZ] = [x + Math.sin(turn) * REACHES * big, z + Math.cos(turn) * REACHES * big];
      const lift = (0.065 + high) * big;
      putThing(onTheGroundIs(load), thereX, standingHeight(x, z) + lift, thereZ, turn, size * big);
    }
  };
  const ahead = Math.atan2(to[0] - from[0], to[1] - from[1]);
  const isDown = !puts || down > PUT_DOWN_AT;
  const isUp = lifts && up > PICKED_UP_AT;
  if (vessel) {
    if (at.resting && isDown && !isUp) {
      lies([at.x, at.z], at.turn, 1);
    }
    return;
  }
  // At the far end each load lies there until they have gone for the next one, and that one is ready when they come for it.
  const brought = at.back ? 1 : at.resting ? (isDown ? 1 : 0) : 1 - part(at.since / COMES);
  const ready = !at.back ? 0 : at.resting ? (isUp ? 0 : 1) : part(1 - at.leftToWalk / COMES);
  lies(to, ahead, brought);
  lies(from, ahead + Math.PI, ready);
}
