// People in a scene that is placed by hand (tracks.js). First everybody's back, hips and legs go where the scene puts them.
// Then the long poles are aimed at where the others really are, and last the arms follow the poles.
// Everything is told from the side of whoever looks: forward is the way somebody faces at the start, up is up, and `out` is
// towards the player. So two people who face each other are each other's mirror image.
import { Matrix4, Vector3, Euler } from "three";
import { clamp, lerp } from "../lib/maths.js";
import { BODY_SCALE, places, poseBody } from "./body-poses.js";
import { BONES } from "./bones.js";
import { ownPose } from "./poses.js";
import { drawPerson } from "./skeleton.js";

export const POLE_LONG = 1.05;
const POLE_BEHIND = 0.32; // how much of the pole's shape is behind the place where it is put
const ARM = 0.262;
const SHORTEST_ARM = 0.09;

/** What moves on somebody. Forward, up and out, in that order, wherever there are three numbers. */
export const PERSON = {
  hip: [0, 0.37, 0],
  bend: 0.05,
  lean: 0, // the back, out
  twist: 0,
  hipTurn: 0,
  nod: 0,
  look: 0,
  front: [0.05, 0.03, -0.045],
  back: [-0.05, 0.03, 0.045],
  // The pole: where the front hand holds it, seen from the middle of the shoulders, which way it points (round to the player, and
  // up), how much of it is in front of the front hand, and how far behind that the other hand is.
  grip: [0.2, -0.1, 0.07],
  pole: [0, 0.1],
  reach: 0.73,
  apart: 0.22,
  // How far each hand has let go, and where it goes instead, seen from the middle of the shoulders.
  frontFree: 0,
  frontHand: [0.04, -0.27, -0.12],
  backFree: 0,
  backHand: [0.02, -0.27, 0.12],
  fist: 0,
  // How much they have a rope, and where each hand is on it: from close by (0) to as far as they reach (1), above it, and beside it.
  rope: 0,
  frontRope: [1, 0, 0],
  backRope: [0, 0, 0],
  root: [0, 0, 0],
  face: 0, // the whole body turns to the player
  fall: 0, // the whole body tips over towards the player, round the feet
  dive: 0, // and forwards
  aim: 0, // how much the pole is held to its target
  eyes: 1, // how much the head follows what the scene says they look at
};

const front = new Vector3();
const rear = new Vector3();
const way = new Vector3();
const toTarget = new Vector3();
const shoulders = [new Vector3(), new Vector3()];
const pushed = new Vector3();
const back = new Matrix4();
const euler = new Euler();
const step = new Vector3();

const boneAt = (bone, out) =>
  out.set(places[bone * 3], places[bone * 3 + 1], places[bone * 3 + 2]).multiplyScalar(BODY_SCALE);

/** Somebody in the scene. `mirror` is 1 for whoever has the player at their left hand, and -1 for whoever has them at their right. */
export function makeKeyedPerson({ tracks, mirror, look, scale = 1, seed = 0 }) {
  const person = {
    tracks,
    mirror,
    look,
    scale,
    seed,
    now: {},
    at: new Matrix4(),
    head: new Vector3(),
    chest: new Vector3(),
    belly: new Vector3(),
    neck: new Vector3(),
    feet: [new Vector3(), new Vector3()],
    middle: new Vector3(), // of the shoulders, in their own space
    shoulders: [new Vector3(), new Vector3()],
    hands: [new Vector3(), new Vector3()],
    pole: { front: new Vector3(), way: new Vector3(), tip: new Vector3(), end: new Vector3() },
    has: 1, // how much of the pole is in their hands, while they take it or let go
  };
  return person;
}

const sideOf = (person, which) => (person.mirror > 0 ? which : 1 - which); // 0 is the front hand and foot

function fillBody(person, pose) {
  const { now, mirror } = person;
  const put = (vector, [forward, up, out]) => vector.set(mirror * out, up, forward);
  put(pose.hip, now.hip);
  pose.bend = now.bend;
  pose.side = -mirror * now.lean;
  pose.twist = mirror * now.twist;
  pose.hipTurn = mirror * now.hipTurn;
  pose.nod = now.nod;
  pose.look = mirror * now.look;
  for (const [which, foot] of [now.front, now.back].entries()) {
    const side = sideOf(person, which);
    put(pose.feet[side], foot);
    // Knees point the way the hips do, and a little outwards.
    pose.knees[side].set((side ? 0.18 : -0.18) + mirror * now.hipTurn * 0.7, 0, 1);
  }
}

/** The back, the head and the legs. `x`, `y` and `z` are where they stand, and `floor` how high the deck is under each place. */
export function placeBody(person, time, x, y, z, floor) {
  const { now, mirror } = person;
  const [forward, up, out] = now.root;
  const turn = mirror * (now.face - Math.PI / 2);
  euler.set(now.dive, turn, -mirror * now.fall, "YXZ");
  person.at.makeRotationFromEuler(euler).scale(step.setScalar(person.scale));
  person.at.setPosition(x - mirror * forward, y + up, z + out);
  if (floor) {
    for (const foot of [now.front, now.back]) {
      foot[1] += floor(foot[0], foot[2]);
    }
  }
  poseBody(
    ownPose(time + person.seed, (pose) => fillBody(person, pose)),
    person.look.body,
  );
  boneAt(BONES.head, person.head);
  person.head.y += 0.035;
  person.head.z += 0.01;
  boneAt(BONES.neck, person.neck);
  boneAt(BONES.chest, person.chest).lerp(person.neck, 0.45);
  boneAt(BONES.spine, person.belly);
  boneAt(BONES.rightFoot, person.feet[0]);
  boneAt(BONES.leftFoot, person.feet[1]);
  boneAt(BONES.rightArm, person.shoulders[0]);
  boneAt(BONES.leftArm, person.shoulders[1]);
  person.middle.copy(person.shoulders[0]).add(person.shoulders[1]).multiplyScalar(0.5);
  for (const part of [person.head, person.chest, person.belly, person.neck, ...person.feet]) {
    part.applyMatrix4(person.at);
  }
}

// Turns the head to a place on the map, as far as a neck goes.
export function lookAt(person, target, amount) {
  if (amount <= 0) {
    return;
  }
  const { now, mirror } = person;
  toTarget.copy(target).applyMatrix4(back.copy(person.at).invert());
  toTarget.sub(step.copy(person.middle).setY(person.middle.y + 0.09));
  const flat = Math.hypot(toTarget.x, toTarget.z);
  if (flat < 0.02) {
    return;
  }
  const turned = now.twist * 0.65;
  const turn = clamp(mirror * Math.atan2(toTarget.x, toTarget.z) - turned, -1.25, 1.25);
  const down = clamp(Math.atan2(-toTarget.y, flat) - now.bend, -1.15, 0.6);
  now.look = lerp(now.look, turn, amount);
  now.nod = lerp(now.nod, down, amount);
}

const poleWay = ([round, up], mirror) =>
  way.set(mirror * Math.sin(round) * Math.cos(up), Math.sin(up), Math.cos(round) * Math.cos(up));

// Keeps a hand where its arm can get to, by moving `pull` along.
const away = new Vector3();
function tooFar(hand, shoulder, pull) {
  away.copy(shoulder).sub(hand);
  const far = away.length();
  if (far > ARM) {
    pull.addScaledVector(away, (far - ARM) / far);
  } else if (far < SHORTEST_ARM) {
    pull.addScaledVector(away, (far - SHORTEST_ARM) / Math.max(far, 0.01));
  }
}

// Finds where the pole can be, within reach of both arms. With `meets`, it's also turned until it goes through that place, or
// touches it.
function solvePole(person, meets) {
  const { now, mirror } = person;
  poleWay(now.pole, mirror);
  front.set(mirror * now.grip[2], now.grip[1], now.grip[0]).add(person.middle);
  let { reach, apart } = now;
  for (let round = 0; round < 14; round++) {
    if (meets) {
      // Turn round the hand behind until the pole goes through the target.
      rear.copy(front).addScaledVector(way, -apart);
      step.copy(toTarget).sub(rear);
      const far = step.length();
      way.copy(step).divideScalar(far);
      front.copy(rear).addScaledVector(way, apart);
      if (meets.touches) {
        // The pole slides through the hands, and then the arms go along.
        const missing = far - apart - reach;
        const slides = clamp(missing, -0.05, 0.05);
        reach += slides * 0.5;
        front.addScaledVector(way, missing - slides * 0.5);
      }
    }
    pushed.set(0, 0, 0);
    if (now.frontFree < 0.5) {
      tooFar(front, shoulders[0], pushed);
    }
    if (now.backFree < 0.5) {
      tooFar(rear.copy(front).addScaledVector(way, -apart), shoulders[1], pushed);
    }
    const least = pushed.length();
    if (least < 1e-4 && !meets) {
      break;
    }
    front.addScaledVector(pushed, 0.55);
    if (round > 6 && least > 0.004) {
      apart = Math.max(0.1, apart - 0.008);
    }
  }
  return { reach, apart };
}

const looseFront = new Vector3();
const looseWay = new Vector3();
/** Where the pole is and what the hands do. `target` is a place on the map that the pole has to touch or cross. */
export function placePole(person, target) {
  const { now, mirror } = person;
  shoulders[0].copy(person.shoulders[sideOf(person, 0)]);
  shoulders[1].copy(person.shoulders[sideOf(person, 1)]);
  let { reach, apart } = solvePole(person, null);
  if (target && now.aim > 0) {
    looseFront.copy(front);
    looseWay.copy(way);
    toTarget.copy(target.at).applyMatrix4(back.copy(person.at).invert());
    const aimed = solvePole(person, target);
    front.lerpVectors(looseFront, front, now.aim);
    way.lerpVectors(looseWay, way, now.aim).normalize();
    reach = lerp(reach, aimed.reach, now.aim);
    apart = lerp(apart, aimed.apart, now.aim);
  }
  reach = Math.min(reach, POLE_LONG - (now.backFree < 0.5 ? apart + 0.03 : 0.03));
  person.apart = apart;
  person.reach = reach;
  const { pole, hands } = person;
  pole.front.copy(front);
  pole.way.copy(way);
  for (const which of [0, 1]) {
    const free = which ? now.backFree : now.frontFree;
    const own = which ? now.backHand : now.frontHand;
    const hand = hands[which].copy(front).addScaledVector(way, which ? -apart : 0);
    step.set(mirror * own[2], own[1], own[0]).add(person.middle);
    pushed.set(0, 0, 0);
    tooFar(step, shoulders[which], pushed);
    hand.lerp(step.add(pushed), 1 - (1 - free) * person.has);
  }
  pole.tip.copy(front).addScaledVector(way, reach).applyMatrix4(person.at);
  pole.end
    .copy(front)
    .addScaledVector(way, reach - POLE_LONG)
    .applyMatrix4(person.at);
}

const CLOSE = new Vector3(0, 0.31, 0.125); // where a rope comes to them
const ROPE_ARM = 0.17; // how far out along it they take hold
/** Puts the hands of whoever pulls on a rope that goes to `far`. Says in `close` where it comes to them. */
export function holdRope(person, far, close) {
  const { now, hands, mirror } = person;
  way.copy(far).applyMatrix4(back.copy(person.at).invert()).sub(CLOSE).normalize();
  for (const which of [0, 1]) {
    const [along, above, aside] = which ? now.backRope : now.frontRope;
    step.copy(CLOSE).addScaledVector(way, along * ROPE_ARM);
    step.x += mirror * aside;
    step.y += above;
    pushed.set(0, 0, 0);
    tooFar(step, person.shoulders[sideOf(person, which)], pushed);
    hands[which].lerp(step.add(pushed), now.rope);
  }
  close.copy(CLOSE).applyMatrix4(person.at);
}

/** The middle of the pole as somebody holds it, and its way, on the map. */
export function heldPole(person, middle, along) {
  const { front: from, way: goes } = person.pole;
  middle.copy(from).addScaledVector(goes, person.reach - POLE_LONG / 2);
  middle.applyMatrix4(person.at);
  along.copy(goes).transformDirection(person.at);
}

const spot = new Vector3();
/** Draws somebody who has been placed. `held` puts other things in their hands. */
export function drawKeyedPerson(person, time, held) {
  const { now, hands, pole } = person;
  const pose = ownPose(time + person.seed, (free, hold) => {
    fillBody(person, free);
    for (const which of [0, 1]) {
      const side = sideOf(person, which);
      free.hands[side].copy(hands[which]);
      free.elbows[side].set(side ? 1 : -1, -0.75, -0.35);
    }
    free.fists = now.fist > 0.5 || (person.has > 0.5 && now.frontFree < 0.5 && now.backFree < 0.5);
    if (person.has === 1) {
      const from = spot.copy(pole.front).addScaledVector(pole.way, person.reach - POLE_LONG + POLE_BEHIND);
      hold("longPole", from.x, from.y, from.z, pole.way.x, pole.way.y, pole.way.z);
    }
    held?.(free, hold, person);
  });
  person.pose = pose;
  drawPerson(person.at, pose, person.look);
}
