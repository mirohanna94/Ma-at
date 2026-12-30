// The men who go down for what's on the bottom. A reed raft comes out to the wreck with two divers and two men to pull. The
// divers swim down and tie a rope around one thing, the others haul it up and swing it onto the raft, and the raft takes it
// ashore while they dive again.
import {
  CylinderGeometry,
  Group,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  Quaternion,
  RingGeometry,
  Vector3,
} from "three";
import { jobPose, walkPose } from "../../../src/movement/poses.js";
import { boatShape, reedRaft, WATER } from "./models.js";
import { now } from "./rules.js";
import { boat, calm, PERSON, person, personAt, place } from "./scene.js";

// Where the wreck lies, from where she was tied up.
export const WRECK = { x: 6.5, y: -3.2, z: -12 };

const RAFT_TOP = WATER + 0.42;
const COMES = 2; // seconds for the raft to reach the wreck
const GOES = 1.5; // and to take something ashore, or come back from there
// Seconds after a man leaves the raft or turns over in the water.
const UNDER = 0.6;
const DOWN = 2.3;
const TIED = 3.5;
const UP = 5.1;
const HAULED = 5.9;
const ON_RAFT = 6.7;

const upwards = new Vector3(0, 1, 0);
const eased = (part) => {
  const held = Math.min(1, Math.max(0, part));
  return held * held * (3 - 2 * held);
};
const between = (time, from, to) => eased((time - from) / (to - from));

let raft;
let ropes;
let rings;
let work = null; // { since, first, starts, item ... }
let seconds = 0;
const base = new Vector3();

export const spotOfWreck = () => base.set(boat.x + WRECK.x, 0, WRECK.z);

function build() {
  raft = reedRaft();
  const rope = new MeshStandardMaterial({ color: "#c09a58", roughness: 1 });
  ropes = [0, 1].map(() => new Mesh(new CylinderGeometry(0.035, 0.035, 1, 6), rope));
  const all = new Group();
  rings = Array.from({ length: 8 }, () => {
    const ring = new Mesh(
      new RingGeometry(0.82, 1, 40).rotateX(-Math.PI / 2),
      new MeshBasicMaterial({ color: "#e6eee0", transparent: true, depthWrite: false }),
    );
    ring.visible = false;
    ring.userData.since = -9;
    all.add(ring);
    return ring;
  });
  place.add(raft, ...ropes, all);
}

function splash(x, z, wide = 1) {
  const ring = rings.reduce((oldest, one) => (one.userData.since < oldest.userData.since ? one : oldest));
  ring.position.set(x, WATER + 0.05, z);
  ring.userData = { since: seconds, wide };
}
// Something that happens once, at its moment.
function once(name, time, moment, does) {
  if (time >= moment && !work.happened[name]) {
    work.happened[name] = true;
    if (!calm) {
      does();
    }
  }
}

// `thing` is what they bring up. `lose` is called when something else slides away, and `done` once it's all over.
export function sendDown({ thing, drowns, lose, done }) {
  if (!raft) {
    build();
  }
  const first = !work;
  // A new man comes out with the raft if somebody drowned.
  const waits = work?.drowns;
  work = {
    since: seconds,
    first,
    fresh: [first, first || waits],
    starts: first ? COMES : waits ? GOES * 2 : 0.3,
    before: work?.thing,
    thing,
    from: thing.position.clone(),
    turn: thing.quaternion.clone(),
    drowns,
    lose,
    done,
    happened: {},
  };
  if (work.before) {
    work.before.visible = true;
  }
  thing.userData.hauled = true;
}
// How far the view has come closer to them, from 0 to 1.
export function diversNear() {
  if (!work) {
    return 0;
  }
  if (calm) {
    return work.home ? 0 : 1;
  }
  return work.home
    ? 1 - between(seconds - work.home, 1, 3.4)
    : work.first
      ? between(seconds - work.since, 0, COMES)
      : 1;
}
export function sendHome() {
  if (work) {
    work.home = seconds;
  }
}
export function clearDivers() {
  if (work) {
    for (const thing of [work.thing, work.before]) {
      if (thing) {
        thing.userData.hauled = false;
      }
    }
  }
  work = null;
  if (raft) {
    raft.visible = false;
    ropes.forEach((rope) => (rope.visible = false));
    rings.forEach((ring) => (ring.visible = false));
  }
}

const mooredAt = new Vector3();
function raftNow(time) {
  const { x, z } = spotOfWreck();
  mooredAt.set(x - boatShape(now.size).beam - 1.35, 0, z + 1.6);
  let away = 0;
  if (work.home) {
    away = between(calm ? 99 : seconds - work.home, 0.8, 3.4);
  } else if (work.first) {
    away = 1 - between(time, 0, COMES);
  } else {
    away = time < GOES ? eased(time / GOES) : 1 - between(time, GOES, GOES * 2);
  }
  const heavy = work.happened.landed && work.thing.userData.kind === "stone" ? 0.1 : 0;
  raft.position.set(mooredAt.x - away * 11, WATER + Math.sin(seconds * 1.4) * 0.03 - heavy, mooredAt.z);
  raft.rotation.set(Math.sin(seconds * 1.1) * 0.012, 0, Math.sin(seconds * 0.9) * 0.018);
  raft.visible = away < 0.99;
  return away;
}

const at = new Vector3();
const goal = new Vector3();
const enter = new Vector3();
const way = new Vector3();
const head = new Quaternion();
const other = new Quaternion();
const body = new Matrix4();
const middle = new Matrix4().makeTranslation(0, -0.4, 0);
const size = new Vector3().setScalar(PERSON);
const EAST = new Quaternion().setFromAxisAngle(upwards, Math.PI / 2);

function swimmer(pose, number) {
  body.compose(at, head, size).multiply(middle);
  personAt(body, pose, number);
}
// Arms stretched past the head, and legs that kick.
function swimPose(time, stretched) {
  const pose = walkPose(time * 9, 1.1);
  pose.bend = 0;
  pose.twist = 0;
  pose.nod = -0.2;
  const reach = Math.sin(time * 5) * 0.03;
  pose.hands[0].set(-0.07, stretched ? 0.82 + reach : 0.42, stretched ? 0.06 : 0.16);
  pose.hands[1].set(0.07, stretched ? 0.82 - reach : 0.36, stretched ? 0.06 : 0.17);
  return pose;
}
function treadPose(time) {
  const pose = walkPose(time * 4, 0.8);
  pose.bend = 0.1;
  pose.nod = -0.25;
  const sweep = Math.sin(time * 2.6);
  pose.hands[0].set(-0.24 - sweep * 0.05, 0.5, 0.1);
  pose.hands[1].set(0.24 + sweep * 0.05, 0.5, 0.1);
  return pose;
}

function drawDiver(which, time, away) {
  const side = which ? 1 : -1;
  const number = which ? 7 : 2;
  const { starts } = work;
  const past = time - starts;
  enter.set(mooredAt.x + 2.15, WATER - 0.68, mooredAt.z + side * 1.5);
  goal.set(work.from.x + side * 0.55, work.from.y + 1.15, work.from.z + side * 0.5);
  if (goal.y > WATER - 0.7) {
    goal.y = WATER - 0.7;
  }
  const standing = () =>
    at.set(raft.position.x + 0.55, RAFT_TOP + 0.4 * PERSON, raft.position.z + side * 1.15);

  if (work.home) {
    const out = calm ? 1 : eased((seconds - work.home) / 0.8);
    if (away > 0.99 || (which && work.drowns)) {
      return;
    }
    standing();
    at.lerpVectors(enter, at, out);
    at.y += Math.sin(out * Math.PI) * 0.7;
    head.copy(EAST);
    swimmer(jobPose("watch", seconds + number), number);
    return;
  }
  if (past < 0) {
    if (work.fresh[which]) {
      if (raft.visible) {
        standing();
        head.copy(EAST);
        swimmer(jobPose("watch", seconds + number), number);
      }
      return;
    }
    at.copy(enter);
    at.y += Math.sin(seconds * 2 + which) * 0.06;
    head.copy(EAST);
    swimmer(treadPose(seconds + which), number);
    return;
  }
  way.subVectors(goal, enter).normalize();
  if (past < UNDER) {
    // Off the raft head first, or over in the water.
    const part = past / UNDER;
    if (work.fresh[which]) {
      standing();
    } else {
      at.copy(enter);
    }
    at.lerp(enter, part);
    at.y += Math.sin(part * Math.PI) * (work.fresh[which] ? 0.9 : 0.25);
    head.copy(EAST).slerp(other.setFromUnitVectors(upwards, way), eased(part));
    swimmer(swimPose(seconds + which, true), number);
    once(`in${which}`, past, UNDER * 0.7, () => splash(enter.x, enter.z, 1.5));
    return;
  }
  if (past < TIED) {
    at.lerpVectors(enter, goal, between(past, UNDER, DOWN));
    head.setFromUnitVectors(upwards, way);
    if (past > DOWN) {
      at.x += Math.sin(seconds * 3 + which) * 0.05;
    }
    swimmer(swimPose(seconds + which, past < DOWN), number);
    return;
  }
  if (which && work.drowns) {
    // He doesn't come up.
    const gone = (past - TIED) / 4;
    if (gone < 1) {
      at.copy(goal);
      at.y -= gone * gone * 3.6;
      at.x += gone * 0.8;
      head
        .setFromUnitVectors(upwards, way)
        .slerp(other.setFromUnitVectors(upwards, goal.set(0.3, -0.15, 1).normalize()), eased(gone * 1.6));
      const pose = jobPose("watch", 0);
      pose.hands[0].set(-0.2, 0.62, 0.12);
      pose.hands[1].set(0.18, 0.7, 0.1);
      swimmer(pose, number);
    }
    return;
  }
  const rising = between(past, TIED, UP);
  at.lerpVectors(goal, enter, rising);
  way.negate();
  head
    .setFromUnitVectors(upwards, way.lerp(upwards, 0.4).normalize())
    .slerp(EAST, between(past, UP - 0.5, UP));
  if (past > UP) {
    at.y += Math.sin(seconds * 2 + which) * 0.06;
  }
  swimmer(past < UP - 0.3 ? swimPose(seconds + which, true) : treadPose(seconds + which), number);
  once(`out${which}`, past, UP - 0.25, () => splash(enter.x, enter.z, 1.2));
}

const LANDED = new Quaternion();
const hand = new Vector3();
const beside = new Vector3();
const landed = new Vector3();
function moveItem(past) {
  const { thing, before } = work;
  landed.set(raft.position.x - 0.15, RAFT_TOP - 0.02 + (raft.position.y - WATER), raft.position.z);
  if (before) {
    before.position.copy(landed);
    before.quaternion.copy(LANDED);
    before.visible = calm ? false : seconds - work.since < GOES && raft.visible;
  }
  beside.set(mooredAt.x + 1.7, WATER + 0.15, mooredAt.z);
  thing.scale.setScalar(1);
  thing.visible = past < 99 || !work.home || raft.visible;
  if (past < TIED) {
    thing.position.copy(work.from);
    thing.quaternion.copy(work.turn);
  } else if (past < HAULED) {
    const part = between(past, TIED, HAULED);
    thing.position.lerpVectors(work.from, beside, part);
    thing.position.y += Math.sin(part * Math.PI) * 0.3;
    thing.quaternion.copy(work.turn).slerp(LANDED, part);
    thing.rotateY(Math.sin(part * 9) * 0.12 * (1 - part));
  } else {
    const part = between(past, HAULED, ON_RAFT);
    thing.position.lerpVectors(beside, landed, part);
    thing.position.y += Math.sin(part * Math.PI) * 0.9;
    thing.quaternion.copy(LANDED);
    if (work.home) {
      thing.visible = raft.visible;
    }
  }
  once("breaks", past, HAULED - 0.3, () => splash(beside.x, beside.z, 2));
  ropes.forEach((rope, i) => {
    const pulling = past > DOWN && past < ON_RAFT;
    rope.visible = pulling && !calm;
    if (pulling) {
      hand.set(raft.position.x + 0.75, RAFT_TOP + 1.05, raft.position.z + (i ? 2.35 : -2.35));
      goal.copy(thing.position);
      goal.y += 0.7;
      way.subVectors(goal, hand);
      const long = way.length();
      rope.scale.set(1, long, 1);
      rope.position.copy(hand).addScaledVector(way, 0.5);
      rope.quaternion.setFromUnitVectors(upwards, way.normalize());
    }
  });
}

// Every frame, before the scene is drawn.
export function moveDivers(now) {
  seconds = now;
  if (!work) {
    return;
  }
  const time = calm ? 99 : seconds - work.since;
  raftNow(time);
  const past = time - work.starts;
  moveItem(past);
  if (past >= TIED + 0.6 && !work.happened.lost) {
    work.happened.lost = true;
    work.lose();
  }
  if (past >= ON_RAFT && !work.happened.landed) {
    work.happened.landed = true;
    work.done();
  }
  for (const ring of rings) {
    const { since, wide } = ring.userData;
    const part = (seconds - since) / 1.7;
    ring.visible = part < 1;
    ring.scale.setScalar(0.3 + part * wide * 1.3);
    ring.material.opacity = 0.75 * (1 - part);
  }
}

// And with the people.
export function drawDivers() {
  if (!work || !raft) {
    return;
  }
  const time = calm ? 99 : seconds - work.since;
  const past = time - work.starts;
  const away = raftNow(time);
  if (raft.visible) {
    const pulls = !calm && past > TIED - 0.4 && past < ON_RAFT && !work.home;
    for (const i of [0, 1]) {
      const pose = jobPose("watch", seconds + i * 3);
      if (pulls) {
        const pull = Math.sin(seconds * 5 + i) * 0.07;
        pose.bend = 0.28;
        pose.nod = 0.2;
        pose.hands[0].set(-0.05, 0.42, 0.2 + pull);
        pose.hands[1].set(0.05, 0.42, 0.2 - pull);
        pose.feet[0].z = 0.09;
        pose.feet[1].z = -0.09;
      } else if (past > 0) {
        pose.nod = 0.35; // They look down into the water.
      }
      person(
        raft.position.x + 0.15,
        RAFT_TOP + raft.position.y - WATER,
        raft.position.z + (i ? 2.35 : -2.35),
        Math.PI / 2,
        pose,
        i ? 13 : 8,
      );
    }
  }
  drawDiver(0, time, away);
  drawDiver(1, time, away);
}
