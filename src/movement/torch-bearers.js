// Those who set a growing city on fire: raiders in the clothes of their own country, or in a revolt the people who live there.
// They run through the streets, throw their torches onto the roofs and run back. Who goes where is in src/map/torch-ways.js.
import { InstancedMesh, MeshBasicMaterial, Object3D, Vector3 } from "three";
import { nightOf } from "../art/city-harm.js";
import { enemyThings } from "../art/enemy-models.js";
import { grownCities, houseTop, STREET_LEVEL } from "../art/great-city.js";
import { groundHeight } from "../art/ground.js";
import { world } from "../art/stage.js";
import { clamp, lerp } from "../lib/maths.js";
import { CITIZEN_SIZE } from "../map/city-plan.js";
import { placeOnWay } from "../map/city-ways.js";
import { unevenness } from "../map/land-spots.js";
import { DRAWS_BACK, FLIES, RUN } from "../map/torch-ways.js";
import { view } from "./camera.js";
import { COSTUMES } from "./enemy-clothes.js";
import { townLook } from "./looks.js";
import { jobPose, walkPose } from "./poses.js";
import { dressedAs, drawTownsperson } from "./skeleton.js";

const MOST = 70;
const STRIDE = 0.15; // of a running step, for somebody of size 1
const CORNER = 0.04;
const TOO_HIGH_TO_SEE = 95;
const NUMBERS = 41000;
const GROWS = 0.8; // seconds, far out in the open where they come from
const HOLDS_AT = new Vector3(0.175, 0.55, 0.14);
const LOOT = ["basket", "carriedJar", undefined, "breadBasket", undefined];
const BIGGER = 1.35; // a torch in the air, so that it can be followed

let flying;
const place = new Object3D();
const hand = new Vector3();
const point = new Vector3();
const UP = new Vector3(0, 1, 0);

const smooth = (value) => {
  const share = clamp(value, 0, 1);
  return share * share * (3 - 2 * share);
};

export function buildTorches() {
  flying = new InstancedMesh(enemyThings.torch, new MeshBasicMaterial({ vertexColors: true }), MOST);
  flying.frustumCulled = false;
  flying.count = 0;
  world.add(flying);
}

function giveThing(pose, name, at, x, y, z) {
  const thing = pose.things[pose.held++];
  thing.name = name;
  thing.at.copy(at);
  thing.direction.set(x, y, z);
  thing.thumb = thing.size = 1;
}

// The torch is held high and a little forwards, with the elbow bent.
function holdTorch(pose, wave) {
  const [, right] = pose.hands;
  right.copy(HOLDS_AT);
  right.y += wave * 0.03;
  right.z += wave * 0.02;
  pose.fromRecording.arms[1] = 0;
  giveThing(pose, "torch", right, 0.05, 1, 0.25);
}

function holdShield(pose) {
  const [left] = pose.hands;
  left.set(-0.085, 0.47, 0.17);
  pose.fromRecording.arms[0] = 0;
  giveThing(pose, "shield", point.set(-0.085, 0.47, 0.205), 0, 1, 0);
}

// Shakes a fist before the chest. No hand ever comes near the forehead, because that looks like a salute.
function shakeFist(pose, time) {
  const [left] = pose.hands;
  const shake = Math.sin(time * 9);
  left.set(-0.12, 0.47 + shake * 0.04, 0.17 + shake * 0.03);
  pose.fromRecording.arms[0] = 0;
}

// Shouting in the crowd. Some thrust their torch into the air again and again, some stamp and lean forwards with it, and some
// swing it from side to side. Everybody keeps to a beat of their own.
function shoutPose(number, time) {
  const pose = jobPose("watch", time);
  const [left, right] = pose.hands;
  const beat = time * (5 + unevenness(number, 13) * 2);
  const thrust = Math.max(0, Math.sin(beat)) ** 0.7;
  pose.fromRecording.arms[0] = pose.fromRecording.arms[1] = pose.fromRecording.legs = 0;
  pose.nod = -0.18;
  pose.feet[0].set(-0.075, 0.03, 0.05);
  pose.feet[1].set(0.075, 0.03, -0.06);
  left.set(-0.13, 0.4 + thrust * 0.04, 0.12);
  if (number % 3 === 0) {
    right.set(0.13, 0.5 + thrust * 0.3, 0.16 - thrust * 0.04);
    pose.hip.y += thrust * 0.012;
    pose.bend = 0.1 - thrust * 0.12;
    giveThing(pose, "torch", right, 0.1, 1, 0.5 - thrust * 0.45);
  } else if (number % 3 === 1) {
    right.set(0.13, 0.47 + thrust * 0.07, 0.17 + thrust * 0.05);
    left.set(-0.11, 0.42 + thrust * 0.05, 0.14 + thrust * 0.05);
    pose.feet[1].y += Math.max(0, -Math.sin(beat)) * 0.06;
    pose.bend = 0.12 + thrust * 0.14;
    giveThing(pose, "torch", right, 0.05, 1, 0.3 + thrust * 0.5);
  } else {
    const swing = Math.sin(beat * 0.6);
    right.set(0.1 + swing * 0.08, 0.56, 0.18);
    pose.twist = swing * 0.3;
    pose.bend = 0.08;
    giveThing(pose, "torch", right, swing * 0.7, 1, 0.3);
  }
  return pose;
}

// Draws the arm back, steps into it and throws. `since` is in seconds, and the torch has gone after DRAWS_BACK.
function throwPose(since, time, shield) {
  const pose = jobPose("watch", time);
  const back = smooth(since / (DRAWS_BACK * 0.65));
  const swing = smooth((since - DRAWS_BACK * 0.65) / (DRAWS_BACK * 0.35));
  const after = smooth((since - DRAWS_BACK) / 0.35);
  const [left, right] = pose.hands;
  right.set(
    lerp(lerp(HOLDS_AT.x, 0.18, back), lerp(0.1, -0.02, after), swing),
    lerp(lerp(HOLDS_AT.y, 0.7, back), lerp(0.8, 0.45, after), swing),
    lerp(lerp(HOLDS_AT.z, -0.13, back), lerp(0.2, 0.22, after), swing),
  );
  left.set(-0.14, 0.5 - swing * 0.12, lerp(0.2, 0.04, swing));
  pose.fromRecording.arms[0] = pose.fromRecording.arms[1] = pose.fromRecording.legs = 0;
  pose.twist = lerp(-0.55 * back, 0.4, swing);
  pose.bend = lerp(-0.12 * back, 0.24, swing) * (1 - after * 0.5);
  pose.nod = -0.25;
  pose.hip.y -= 0.02;
  pose.feet[0].set(-0.07, 0.03, 0.13);
  pose.feet[1].set(0.07, 0.03 + swing * 0.02, -0.11 + swing * 0.03);
  if (shield) {
    holdShield(pose);
  }
  if (since < DRAWS_BACK) {
    giveThing(
      pose,
      "torch",
      right,
      0.1,
      lerp(1, 0.55, back) + swing * 0.3,
      lerp(0.25, -0.7, back) + swing * 1.2,
    );
  }
  return pose;
}

const facing = ([fromX, fromZ], [toX, toZ]) => Math.atan2(toX - fromX, toZ - fromZ);

// Where somebody is on the way, `gone` far along it, and which way they look.
function onTheWay(way, gone, homeward) {
  const at = clamp(gone, 0, way.long);
  const behind = placeOnWay(way, Math.max(0, at - CORNER));
  const ahead = placeOnWay(way, Math.min(way.long, at + CORNER));
  return { at: placeOnWay(way, at), turn: homeward ? facing(ahead, behind) : facing(behind, ahead) };
}

function heightAt(city, [x, z]) {
  return city.plan.coveredFrom(x, z) < city.size
    ? STREET_LEVEL
    : Math.max(STREET_LEVEL - 0.03, groundHeight(x, z) + 0.02);
}

function draw(city, { at: [x, z], turn }, size, pose, look) {
  place.position.set(x, heightAt(city, [x, z]), z);
  place.rotation.set(0, turn, 0);
  place.scale.setScalar(size);
  place.updateMatrix();
  drawTownsperson(place.matrix, pose, look);
}

// From the hand onto the roof in a bow, turning over as it goes, and there it lies until the fire has caught.
function throwTorch(city, trip, age, from, turn, size) {
  const { target } = trip;
  const share = (age - trip.throws - DRAWS_BACK) / FLIES;
  if (share < 0 || share > 2.6 || flying.count === MOST) {
    return;
  }
  const flown = Math.min(1, share);
  hand.set(-0.02, 0.8, 0.2).multiplyScalar(size).applyAxisAngle(UP, turn);
  const top = STREET_LEVEL + houseTop(target.plot);
  const y = lerp(heightAt(city, from) + hand.y, top + 0.01, flown) + Math.sin(flown * Math.PI) * 0.16;
  place.position.set(
    lerp(from[0] + hand.x, target.plot.x, flown),
    y,
    lerp(from[1] + hand.z, target.plot.z, flown),
  );
  place.rotation.set(flown * 7.9, turn, 0, "YXZ");
  place.scale.setScalar(size * BIGGER * (1 - smooth((share - 1.8) / 0.8)) + 1e-4);
  place.updateMatrix();
  flying.setMatrixAt(flying.count++, place.matrix);
}

function goes(city, trip, age, time, isRaid) {
  const { way, number, starts, throws, back, comes, meets, ends, speed } = trip;
  const begins = comes ?? starts;
  if (age < begins || age > ends) {
    return;
  }
  const look = townLook(NUMBERS + number * 3 + (isRaid ? 1 : 0));
  const size = CITIZEN_SIZE * (0.96 + unevenness(number, 1) * 0.12);
  const shield = isRaid && number % 2 === 0;
  const beat = time + number * 1.7;
  const here = (person, pose, own = 1) => draw(city, person, size * own, pose, look);
  if (age < throws) {
    let gone = (age - starts) * speed + (comes === undefined ? 0 : meets);
    if (age < starts) {
      gone = Math.min((age - comes) * RUN, meets);
      if (gone >= meets) {
        // The crowd before the temple. Everybody has a place of their own there.
        const { at, turn } = onTheWay(way, meets);
        const [aside, on] = [unevenness(number, 11) - 0.5, unevenness(number, 12) - 0.5];
        const pose = shoutPose(number, beat);
        const steps = Math.min(1, (age - comes - meets / RUN) * 1.5, (starts - age) * 1.5);
        here({ at: [at[0] + aside * 0.9 * steps, at[1] + on * 0.6 * steps], turn: turn + aside }, pose);
        return;
      }
    }
    const pose = walkPose(gone / (STRIDE * size * 5), 1.3, undefined, beat, true);
    pose.bend += 0.12;
    holdTorch(pose, Math.sin(gone * 30));
    if (shield) {
      holdShield(pose);
    }
    here(onTheWay(way, gone), pose, isRaid ? smooth((age - starts) / GROWS) : 1);
    return;
  }
  const stands = placeOnWay(way, way.long);
  const turn = facing(stands, [trip.target.plot.x, trip.target.plot.z]);
  throwTorch(city, trip, age, stands, turn, size);
  if (age < back) {
    const since = age - throws;
    const pose = throwPose(since, beat, shield);
    if (since > DRAWS_BACK + FLIES && !shield) {
      shakeFist(pose, beat); // it burns
    }
    here({ at: stands, turn }, pose);
    return;
  }
  const gone = way.long - (age - back) * speed;
  const load = isRaid && !shield ? LOOT[number % LOOT.length] : undefined;
  const pose = walkPose(((age - back) * speed) / (STRIDE * size * 5), 1.3, load, beat, true);
  pose.bend += 0.1;
  if (shield) {
    holdShield(pose);
  }
  here(onTheWay(way, gone, true), pose, isRaid ? smooth((ends - age) / GROWS) : 1);
}

export function animateTorchBearers(time) {
  flying.count = 0;
  if (view.d < TOO_HIGH_TO_SEE) {
    for (const city of grownCities) {
      const night = nightOf(city);
      if (night && Math.abs(city.plan.middle.x - view.x) < city.plan.middle.reach + 6 + view.d) {
        const isRaid = !!city.harm.raid?.night;
        const all = () => night.trips.forEach((trip) => goes(city, trip, night.age, time, isRaid));
        if (isRaid) {
          dressedAs(COSTUMES[{ [-1]: "coast", 1: "kush", 0: "libya" }[city.harm.raid.side ?? 0]], all);
        } else {
          all();
        }
      }
    }
  }
  flying.visible = flying.count > 0;
  flying.instanceMatrix.needsUpdate = true;
}
