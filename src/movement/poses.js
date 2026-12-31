// How a body stands, walks and works. Each pose sets the hips, hands, feet and tools for one moment.
// Distances are in the person's own space: x to their side, y up, z in front of them.
import { Vector3 } from "three";
import { clamp, lerp } from "../lib/maths.js";
import { CRAFT_JOBS, THREAD_LONG } from "./craft-poses.js";

const STANDING_HIP = 0.38;
const ANKLE = 0.03;

const pose = {
  hip: new Vector3(),
  bend: 0,
  twist: 0,
  nod: 0,
  side: 0, // how far the back leans to one side
  hipTurn: 0, // how far the hips turn, without the head
  look: 0, // how far the head turns by itself
  seated: false,
  apart: false, // carries something in both hands that somebody else draws
  hands: [new Vector3(), new Vector3()],
  elbows: [new Vector3(), new Vector3()], // which way each elbow points, or all zero for the usual way
  feet: [new Vector3(), new Vector3()],
  knees: [new Vector3(), new Vector3()],
  things: Array.from({ length: 4 }, () => ({
    name: "",
    at: new Vector3(),
    direction: new Vector3(),
    thumb: 1,
    size: 1,
    palm: null, // the hand that it lies in, 0 or 1, if it goes wherever that palm goes
  })),
  held: 0,
  time: 0,
  elbowsOut: 0, // how far the elbows point forwards and out, for arms that are folded
  fists: false, // hands that pull on something which isn't one of the things
  walk: { amount: 0, phase: 0, running: false },
  // How far the legs and arms move as in the recordings of real people, instead of going where this pose puts them.
  fromRecording: { legs: 1, arms: [1, 1] },
  usualBend: 0,
  usualTwist: 0,
};
const [handA, handB] = pose.hands;
const [footA, footB] = pose.feet;
const [kneeA, kneeB] = pose.knees;

function smooth(amount) {
  const share = clamp(amount, 0, 1);
  return share * share * (3 - 2 * share);
}

// A slow lift and a quick strike. 0 is raised, 1 is at the bottom.
function strike(time) {
  const share = (((time / 6.28) % 1) + 1) % 1;
  if (share < 0.55) {
    return 1 - smooth(share / 0.55);
  }
  if (share < 0.62) {
    return 0;
  }
  return share < 0.78 ? smooth((share - 0.62) / 0.16) : 1;
}

const strokeOf = (time) => Math.floor(time / 6.28);

// A number from -1 to 1 that is different for every stroke, and moves to its next value as the tool is raised.
function unlike(time, seed) {
  const of = (stroke) => ((Math.abs(Math.sin(stroke * 12.9 + seed * 78.2)) * 437.5) % 1) * 2 - 1;
  const stroke = strokeOf(time);
  return lerp(of(stroke - 1), of(stroke), smooth((time / 6.28 - stroke) / 0.5));
}

// `thumb` is 1 if the thumb is on the side the thing points to, and -1 on the other side.
function hold(name, x, y, z, directionX = 0, directionY = 1, directionZ = 0, thumb = 1) {
  const thing = pose.things[pose.held++];
  thing.name = name;
  thing.at.set(x, y, z);
  thing.direction.set(directionX, directionY, directionZ);
  thing.thumb = thumb;
  thing.size = 1;
  thing.palm = null;
  return thing;
}

// A small tool in a bent arm, pointing forwards and up, so that it never dangles.
function holdInHand(name, side, swing = 0) {
  const hand = pose.hands[side];
  hand.set(side ? 0.135 : -0.135, 0.43, 0.12 + swing);
  hold(name, hand.x, hand.y, hand.z, 0, 0.55, 0.85);
}

// The shield is in front of the fist that holds it, with the elbow bent and close to the body.
function holdShield(x, y, z) {
  handA.set(x, y, z);
  hold("shield", x, y, z + 0.035);
}

function holdSpearAndShield(swing = 0) {
  handB.set(0.155, 0.5, 0.13);
  hold("spear", 0.155, 0.43, 0.126, 0, 1, 0.06);
  holdShield(-0.085, 0.47 + swing, 0.17);
}

function stand() {
  pose.hip.set(0, STANDING_HIP, 0);
  pose.bend = 0.03;
  pose.twist = 0;
  pose.nod = 0;
  pose.side = pose.hipTurn = pose.look = 0;
  pose.seated = false;
  pose.held = 0;
  pose.fists = false;
  pose.apart = false;
  pose.elbowsOut = 0;
  pose.elbows.forEach((elbow) => elbow.set(0, 0, 0));
  pose.walk.amount = 0;
  footA.set(-0.05, ANKLE, 0.02);
  footB.set(0.05, ANKLE, -0.02);
  kneeA.set(-0.15, 0, 1);
  kneeB.set(0.15, 0, 1);
  handA.set(-0.125, 0.33, 0.03);
  handB.set(0.125, 0.33, 0.03);
}

function brace(spread) {
  footA.set(-0.065, ANKLE, spread);
  footB.set(0.065, ANKLE, -spread);
}

function step(phase, amount) {
  const swing = Math.sin(phase);
  const rise = Math.cos(phase);
  footA.set(-0.035, ANKLE + Math.max(0, rise) * 0.07 * amount, swing * 0.125 * amount);
  footB.set(0.035, ANKLE + Math.max(0, -rise) * 0.07 * amount, -swing * 0.125 * amount);
  pose.hip.y = STANDING_HIP - Math.abs(swing) * 0.02 * amount;
  pose.twist = -swing * 0.12 * amount;
  handA.set(-0.12, 0.35, 0.03 - swing * 0.09 * amount);
  handB.set(0.12, 0.35, 0.03 + swing * 0.09 * amount);
}

function kneel() {
  pose.seated = true;
  pose.hip.set(0, 0.17, -0.07);
  footA.set(-0.06, ANKLE, 0.1);
  kneeA.set(-0.2, 1, 0.6);
  footB.set(0.05, ANKLE + 0.01, -0.2);
  kneeB.set(0.25, -0.2, 1);
}

const onShoulder = [
  "waterYoke",
  "plank",
  "carriedStone",
  "sheaf",
  "basket",
  "grainBasket",
  "fruitBasket",
  "breadBasket",
  "fishBasket",
  "clothBasket",
  "carriedJar",
  "onHead",
  "linenBale",
  "papyrusRolls",
  "tiedRoll",
  "bowlStack",
  "goldBag",
  "potBasket",
  "spearBundle",
  "adzeBundle",
];

function carry(load) {
  if (load === "onHead") {
    // Whatever it is, somebody else draws it, on their head and held with one hand (quayside.js).
    handB.set(0.085, 0.77, 0.02);
  } else if (load === "sheaf") {
    hold(load, 0.1, 0.665, 0.0);
    handB.set(0.12, 0.62, 0.12);
  } else if (load === "carriedStone") {
    hold(load, 0.125, 0.603, 0.0);
    handB.set(0.195, 0.63, 0.07);
    handA.set(0.075, 0.6, 0.115);
  } else if (load === "waterYoke") {
    // A pole across the shoulders with a jar at each end.
    hold(load, 0, 0.605, -0.035);
    handA.set(-0.185, 0.605, -0.035);
    handB.set(0.185, 0.605, -0.035);
  } else if (["plank", "spearBundle", "adzeBundle"].includes(load)) {
    hold(load, 0.11, 0.62, 0);
    handB.set(0.13, 0.62, 0.11);
  } else {
    // Baskets ride on the head, steadied with one hand.
    hold(load, 0, 0.742, 0.0);
    handB.set(0.085, 0.77, 0.02);
  }
}

// Between standing and kneeling, without moving the feet. Every amount goes from 0 to 1.
function pray(bowed, raised, knees, toTheGround) {
  pose.hip.set(
    0,
    lerp(lerp(0.372, 0.35, bowed), lerp(0.175, 0.125, toTheGround), knees),
    knees * 0.06 - toTheGround * 0.11,
  );
  footA.set(-0.045, ANKLE + knees * 0.02, -0.02 - knees * 0.1);
  footB.set(0.045, ANKLE + knees * 0.02, -0.03 - knees * 0.1);
  kneeA.set(-0.12, 0, 1);
  kneeB.set(0.12, 0, 1);
  pose.seated = knees > 0.5;
  pose.bend = 0.03 + bowed * 1.05 + toTheGround * 1.3;
  pose.nod = -0.1 * raised + toTheGround * 0.12;
  handA.set(-0.075, 0.4, 0.12);
  handB.set(0.075, 0.4, 0.12);
  for (const [hand, side] of [
    [handA, -1],
    [handB, 1],
  ]) {
    hand.y = lerp(hand.y, 0.27, knees);
    hand.x = lerp(hand.x, side * 0.06, bowed);
    hand.y = lerp(hand.y, 0.1, bowed);
    hand.z = lerp(hand.z, 0.27, bowed);
    hand.x = lerp(hand.x, side * 0.1, raised);
    hand.y = lerp(hand.y, lerp(0.66, 0.47, knees), raised);
    hand.z = lerp(hand.z, 0.185, raised);
    hand.x = lerp(hand.x, side * 0.08, toTheGround);
    hand.y = lerp(hand.y, 0.05, toTheGround);
    hand.z = lerp(hand.z, 0.3, toTheGround);
  }
}

// A stone gets smaller under the chisel. These are beats, about three to a second.
const STONE_LASTS = 130;
const STONE_CHANGES = 0.05;
const ROUGH = 1.25;
const DRESSED = 0.9;

// How long it takes, in beats, until both have had their say about a price.
export const HAGGLE_ROUND = 14;
// When the piece that somebody weighs out drops into the pan, as a share of the round.
export const WEIGHED_AT = 0.5;
const target = new Vector3();

// Arms folded high across the chest, with each hand tucked against the other arm. People who sit have their chest lower and
// further back.
function foldArms(sits = false) {
  pose.elbowsOut = 1;
  handA.set(0.035, sits ? 0.265 : 0.56, sits ? 0.045 : 0.1);
  handB.set(-0.035, sits ? 0.24 : 0.535, sits ? 0.06 : 0.115);
}

// 1 between two moments of a round, with a soft beginning and end.
function hump(share, from, to) {
  const now = share - Math.floor(share);
  return smooth((now - from) / 0.06) * (1 - smooth((now - to) / 0.06));
}

const WAITS = 60; // in the time of a pose
const hash = (number, seed) => (Math.abs(Math.sin(number * 12.9 + seed * 78.2)) * 437.5) % 1;

// Whose turn it is to speak, what they do then, and how they listen. Each changes while the other one is seen.
function haggling(time) {
  const at = time / HAGGLE_ROUND;
  return {
    speaks: smooth(Math.sin(at * Math.PI * 2) * 2.4 + 0.5),
    offer: Math.floor(hash(Math.floor(at + 0.25), 1) * 4),
    listens: Math.floor(hash(Math.floor(at - 0.25), 2) * 4),
  };
}

const listening = [new Vector3(), new Vector3()];
// Goes from what the hands do now to what `next` makes them do. That starts from `usual`, whatever they did before.
function changeTo(amount, next, usual = { bend: 0.1, nod: 0 }) {
  listening.forEach((hand, side) => hand.copy(pose.hands[side]));
  const { bend, twist, nod, elbowsOut } = pose;
  Object.assign(pose, { elbowsOut: 0, twist: 0, ...usual });
  next();
  listening.forEach((hand, side) =>
    pose.hands[side].lerpVectors(hand, target.copy(pose.hands[side]), amount),
  );
  pose.bend = lerp(bend, pose.bend, amount);
  pose.twist = lerp(twist, pose.twist, amount);
  pose.nod = lerp(nod, pose.nod, amount);
  pose.elbowsOut = lerp(elbowsOut, pose.elbowsOut, amount);
}

const shakesHead = (time) => {
  pose.twist = Math.sin(time * 1.7) * 0.16;
};
const WAYS_TO_LISTEN = [
  // Folded arms, and no.
  (time) => {
    shakesHead(time);
    foldArms();
  },
  // A hand on the chin, thinking it over.
  (time) => {
    pose.nod = 0.06 + Math.sin(time * 0.5) * 0.03;
    handA.set(0.03, 0.45, 0.12);
    handB.set(0.02, 0.6 + Math.sin(time * 0.9) * 0.006, 0.12);
  },
  // Hands on the hips.
  (time) => {
    pose.bend = -0.02;
    pose.twist = Math.sin(time * 0.4) * 0.12;
    pose.elbowsOut = 0.6;
    handA.set(-0.105, 0.42, 0.02);
    handB.set(0.105, 0.42, 0.02);
  },
  // Looks the goods over, with a hand on the knee.
  (time) => {
    pose.bend = 0.42 + Math.sin(time * 0.4) * 0.03;
    pose.nod = 0.1;
    handA.set(-0.08, 0.27, 0.14);
    handB.set(0.06, 0.3 + Math.sin(time * 0.7) * 0.02, 0.24);
  },
];
const WAYS_TO_OFFER = [
  // Open hands.
  (_, beat) => {
    pose.nod = 0.05 + beat * 0.03;
    handA.set(-0.15, 0.43 + beat * 0.03, 0.2);
    handB.set(0.15, 0.43 + beat * 0.035, 0.2);
  },
  // Counts it out on the fingers of one hand.
  (time, beat) => {
    pose.nod = 0.12;
    handA.set(-0.035, 0.46, 0.18);
    handB.set(0.035 + beat * 0.012, 0.475 + Math.abs(Math.sin(time * 0.75)) * 0.035, 0.185);
  },
  // Points at what is wrong with it.
  (_, beat) => {
    pose.bend = 0.24;
    handA.set(-0.105, 0.42, 0.03);
    handB.set(0.08, 0.33 + beat * 0.03, 0.27);
  },
  // Throws up both hands.
  (time) => {
    pose.bend = -0.06;
    pose.nod = -0.12;
    pose.twist = Math.sin(time * 0.6) * 0.14;
    handA.set(-0.17, 0.62 + Math.sin(time * 1.2) * 0.02, 0.12);
    handB.set(0.17, 0.62 + Math.sin(time * 1.2) * 0.02, 0.12);
  },
];
const WAYS_TO_LISTEN_SITTING = [
  (time) => {
    shakesHead(time);
    foldArms(true);
  },
  // Hands in the lap, looking up at them.
  (time) => {
    pose.twist = Math.sin(time * 0.3) * 0.08;
    handA.set(-0.05, 0.15, 0.1);
    handB.set(0.05, 0.16, 0.1);
  },
  // The chin on a fist.
  (time) => {
    pose.bend = 0.3;
    pose.nod = -0.22 + Math.sin(time * 0.5) * 0.03;
    handA.set(-0.04, 0.17, 0.11);
    handB.set(0.025, 0.31, 0.15);
  },
  // Waves the offer away.
  (time) => {
    shakesHead(time);
    handA.set(-0.05, 0.15, 0.1);
    handB.set(0.13 + Math.sin(time * 1.7) * 0.05, 0.36, 0.2);
  },
];
const WAYS_TO_OFFER_SITTING = [
  (_, beat) => {
    pose.nod = -0.18 + beat * 0.03;
    handA.set(-0.17, 0.3 + beat * 0.03, 0.2);
    handB.set(0.17, 0.3 + beat * 0.035, 0.2);
  },
  (time, beat) => {
    handA.set(-0.035, 0.24, 0.17);
    handB.set(0.035 + beat * 0.012, 0.255 + Math.abs(Math.sin(time * 0.75)) * 0.035, 0.175);
  },
  // A hand on the heart: it's worth every grain of it.
  (time) => {
    pose.nod = -0.24;
    pose.twist = Math.sin(time * 0.5) * 0.1;
    handA.set(-0.15, 0.27, 0.19);
    handB.set(0.01, 0.27, 0.105);
  },
  // Holds up a finger.
  (time) => {
    handA.set(-0.05, 0.15, 0.1);
    handB.set(0.12 + Math.sin(time * 1.9) * 0.025, 0.42, 0.16);
  },
];

// Every other time, the seller lifts something off the mat and holds it out to be looked at.
function showsGoods(time, thing) {
  const at = time / HAGGLE_ROUND;
  const share = at - Math.floor(at);
  jobs.haggleSitting(time);
  if (Math.floor(at) % 2 || share > 0.56) {
    return;
  }
  const shows = smooth(share / 0.06) * (1 - smooth((share - 0.48) / 0.06));
  const lifts = smooth((share - 0.09) / 0.09) * (1 - smooth((share - 0.37) / 0.09));
  pose.bend = lerp(pose.bend, lerp(0.42, 0.12, lifts), shows);
  handB.lerp(target.set(0.07, lerp(0.1, 0.35, lifts), 0.25), shows);
  handA.lerp(target.set(-0.05, 0.15, 0.1), shows);
  if (share > 0.075 && share < 0.465) {
    // It lies on the mat until the fingers have closed round it.
    const closes = smooth((share - 0.075) / 0.02) * (1 - smooth((share - 0.445) / 0.02));
    hold(thing, handB.x, handB.y + 0.012, handB.z + lerp(0.07, 0, closes), 0, 1, 0);
  }
}

const SIDE_STEP = 0.2; // how far a wrestler gets with one step of each foot

// Takes a load off the head, bends down, puts it on the ground and stands up again, or the other way round.
// `time` goes from 0 to 1. The load leaves the hands at PUT_DOWN_AT, and is in them from PICKED_UP_AT.
export const PUT_DOWN_AT = 0.6;
export const PICKED_UP_AT = 1 - PUT_DOWN_AT;
// `high` is how far above the ground it goes, for what is put on a stack.
function lowers(time, load, high = 0) {
  const off = smooth(time / 0.28);
  const down = smooth((time - 0.2) / 0.38);
  const upAgain = smooth((time - PUT_DOWN_AT - 0.02) / 0.36);
  const low = down * (1 - upAgain) * (1 - Math.min(high, 0.5) * 1.6);
  brace(0.05 * (1 - upAgain));
  pose.hip.y = STANDING_HIP - low * 0.15;
  pose.bend = 0.03 + low * 0.85;
  const y = lerp(lerp(0.79, 0.46, off), 0.13 + high, down);
  const z = lerp(lerp(0.02, 0.2, off), 0.27, down);
  const wide = lerp(0.07, 0.095, off);
  handA.set(-wide, y, z).lerp(target.set(-0.12, 0.36, 0.04), upAgain);
  handB.set(wide, y, z).lerp(target.set(0.12, 0.36, 0.04), upAgain);
  if (time < PUT_DOWN_AT) {
    hold(load, 0, y - 0.045 * off - 0.02, z, 0, 1, 0);
  }
}

// Both hands around a block, so high above the ground and so far in front. The body bends down to it and leans out for it.
// `askew` is how far the block is turned, and `half` is from its middle to each hand.
const ROUND_A_BLOCK = 0.122;
function handles(up, out, askew = 0, half = ROUND_A_BLOCK) {
  const low = smooth(clamp((0.4 - up) / 0.32, 0, 1));
  const far = smooth(clamp((out - 0.2) / 0.26, 0, 1));
  const holds = smooth(clamp((out - 0.04) / 0.12, 0, 1));
  brace(0.05 * Math.max(low, far));
  pose.hip.y = STANDING_HIP - low * 0.13;
  pose.hip.z = -0.04 * low;
  pose.bend = 0.05 + Math.min(0.95, low * 0.7 + far * 0.45);
  const [wide, turned] = [lerp(0.12, half, holds), askew * holds];
  handA.set(-wide * Math.cos(turned), up, out + wide * Math.sin(turned));
  handB.set(wide * Math.cos(turned), up, out - wide * Math.sin(turned));
}

const jobs = {
  hoe(time) {
    const down = strike(time);
    const angle = lerp(1.75, -0.95, down);
    const reachY = Math.sin(angle);
    const reachZ = Math.cos(angle);
    const x = unlike(time, 1) * 0.045;
    const y = lerp(0.52 + unlike(time, 2) * 0.03, 0.29, down);
    const z = lerp(0.17, 0.25, down);
    // The weight goes back as the hoe comes up, and onto the front foot as it falls.
    brace(0.1);
    pose.hip.set(x * 0.4, lerp(0.372, 0.335, down), lerp(-0.05, 0.005, down));
    pose.bend = lerp(0.12, 0.92, down);
    pose.twist = lerp(0.3, 0.02, down) - x * 2;
    pose.nod = lerp(0.18, -0.15, down);
    handA.set(x - 0.004, y + reachY * 0.075, z + reachZ * 0.075);
    handB.set(x + 0.004, y - reachY * 0.075, z - reachZ * 0.075);
    hold("hoe", x, y, z, 0, reachY, reachZ);
  },
  // Dresses the same stone that the person with the chisel is working on.
  maul(time) {
    const down = strike(time);
    const angle = lerp(2.3, -0.2, down);
    const reachY = Math.sin(angle);
    const reachZ = Math.cos(angle);
    const x = unlike(time, 3) * 0.03;
    const y = lerp(0.66 + unlike(time, 4) * 0.03, 0.32, down);
    const z = lerp(0.1, 0.22, down);
    // The far hand slides up the handle as the maul rises, and down again for the blow.
    const apart = lerp(0.1, 0.04, down);
    brace(0.095);
    pose.hip.set(x * 0.4, lerp(0.375, 0.335, down), lerp(-0.045, 0, down));
    pose.bend = lerp(-0.12, 0.72, down);
    pose.twist = lerp(0.35, -0.05, down);
    pose.nod = lerp(0.2, -0.1, down);
    handA.set(x - 0.004, y + reachY * apart, z + reachZ * apart);
    handB.set(x + 0.004, y - reachY * 0.05, z - reachZ * 0.05);
    hold("maul", x, y, z, 0, reachY, reachZ);
  },
  // Swings an axe from the side into the foot of a tree.
  chop(time) {
    const cut = strike(time);
    brace(0.1);
    pose.hip.set(lerp(0.025, -0.025, cut), lerp(0.37, 0.34, cut), lerp(-0.04, 0, cut));
    pose.bend = lerp(0.02, 0.4, cut);
    pose.twist = lerp(0.65, -0.4, cut);
    const x = lerp(0.17, -0.02, cut);
    const y = lerp(0.6 + unlike(time, 5) * 0.04, 0.33 + unlike(time, 6) * 0.015, cut);
    const z = lerp(0.03, 0.21, cut);
    const [toX, toY, toZ] = [lerp(0.5, -0.45, cut), lerp(0.8, -0.1, cut), lerp(-0.35, 0.85, cut)];
    handA.set(x - toX * 0.05, y - toY * 0.05, z - toZ * 0.05);
    handB.set(x + toX * 0.03, y + toY * 0.03, z + toZ * 0.03);
    hold("axe", x, y, z, toX, toY, toZ);
  },
  chisel(time) {
    // Every so often the stone is done. It slides away, and the next rough one takes its place.
    const share = (((time / STONE_LASTS) % 1) + 1) % 1;
    const next = clamp((share - 1 + STONE_CHANGES) / STONE_CHANGES, 0, 1);
    jobs.dress(time, 1 - smooth(next * 8) * (1 - smooth(next * 8 - 7)));
    const away = smooth(next * 2);
    if (next < 0.5) {
      hold("workedStone", away * 0.42, 0, 0.33).size = lerp(ROUGH, DRESSED, share) * (1 - away * 0.99);
    } else {
      const here = smooth(next * 2 - 1);
      hold("workedStone", (here - 1) * 0.42, 0, 0.33).size = ROUGH * Math.max(0.01, here);
    }
  },
  // Cuts a block that stands there by itself (src/movement/stone-and-clay.js).
  dress(time, amount = 1) {
    const down = strike(time * 1.7) * amount;
    kneel();
    pose.bend = 0.3 + down * 0.06;
    pose.twist = lerp(0.12, -0.04, down);
    pose.nod = 0.12;
    handA.set(-0.01, 0.27, 0.21);
    hold("chisel", -0.01, 0.27, 0.21, 0, -0.75, 0.66, -1);
    handB.set(lerp(0.11, 0.03, down), lerp(0.45, 0.375, down), lerp(0.08, 0.13, down));
    hold("mallet", handB.x, handB.y, handB.z, -0.45, lerp(0.8, -0.05, down), lerp(0.3, 0.35, down));
  },
  sickle(time) {
    const cut = (1 + Math.sin(time)) / 2;
    brace(0.1);
    pose.hip.set(lerp(0.015, -0.015, cut), 0.345, -0.05);
    pose.bend = lerp(0.98, 1.05, cut);
    pose.twist = lerp(-0.25, 0.2, cut);
    pose.nod = -0.3;
    // The other hand gathers the stalks, and pulls them away as they are cut.
    handA.set(-0.05 - cut * 0.035, 0.24 + cut * 0.02, lerp(0.28, 0.24, cut));
    handB.set(lerp(0.2, 0.02, cut), 0.2, lerp(0.2, 0.26, cut));
    hold("sickle", handB.x, handB.y, handB.z, lerp(0.1, -0.8, cut), 0.05, 0.7);
  },
  pick(time) {
    const pull = (1 + Math.sin(time * 0.8)) / 2;
    stand();
    pose.bend = -0.06;
    pose.twist = lerp(0.12, -0.12, pull);
    pose.hip.x = lerp(-0.01, 0.01, pull);
    pose.nod = -0.35;
    handA.set(-0.05, lerp(0.75, 0.66, pull), 0.13);
    handB.set(0.06, lerp(0.66, 0.76, pull), 0.14);
  },
  // Waiting in line with something to hand over.
  offerPlate(time) {
    stand();
    pose.nod = 0.12 + Math.sin(time * 0.4) * 0.1;
    pose.twist = Math.sin(time * 0.23) * 0.12;
    handA.set(-0.085, 0.45, 0.17);
    handB.set(0.085, 0.45, 0.17);
    hold("copperPlate", 0, 0.455, 0.19, 0, 1, 0.25);
  },
  offerMirror(time) {
    stand();
    pose.nod = 0.2 + Math.sin(time * 0.3) * 0.08;
    handB.set(0.05, 0.47, 0.18);
    hold("copperMirror", 0.05, 0.47, 0.18, -0.15, 1, 0.1);
  },
  guard(time) {
    stand();
    pose.nod = Math.sin(time * 0.2) * 0.08;
    handB.set(0.155, 0.52, 0.13);
    hold("spear", 0.155, 0.42, 0.126, 0, 1, 0.04); // its foot on the ground
  },
  grind(time) {
    const push = (1 + Math.sin(time * 1.1)) / 2;
    pose.seated = true;
    pose.hip.set(0, 0.16, -0.12);
    footA.set(-0.05, ANKLE, -0.2);
    footB.set(0.05, ANKLE, -0.2);
    kneeA.set(-0.15, -0.1, 1);
    kneeB.set(0.15, -0.1, 1);
    pose.bend = lerp(0.6, 0.95, push);
    pose.nod = -0.1;
    handA.set(-0.045, 0.105, lerp(0.13, 0.23, push));
    handB.set(0.045, 0.105, lerp(0.13, 0.23, push));
    hold("grindstone", 0, 0, 0.21);
  },
  sit(time) {
    pose.seated = true;
    pose.hip.set(0, 0.06, -0.08);
    footA.set(-0.05, ANKLE, 0.13);
    footB.set(0.05, ANKLE, 0.12);
    kneeA.set(-0.15, 1, 0.3);
    kneeB.set(0.15, 1, 0.3);
    pose.bend = 0.32 + Math.sin(time * 0.35) * 0.015;
    pose.nod = -0.28;
    handA.set(0.02, 0.17, 0.1);
    handB.set(-0.02, 0.185, 0.105);
  },
  // Astride a horse, with a hand in its mane. The ground is where a standing rider's feet would be.
  ride(time) {
    pose.seated = true;
    pose.hip.set(0, 0.3 + Math.max(0, Math.sin(time)) * 0.012, -0.02);
    footA.set(-0.115, 0.07, 0.03);
    footB.set(0.115, 0.07, 0.03);
    kneeA.set(-0.45, 0.3, 1);
    kneeB.set(0.45, 0.3, 1);
    pose.bend = 0.16 + Math.sin(time) * 0.03;
    pose.nod = -0.12;
    handA.set(-0.03, 0.36, 0.17);
    handB.set(0.03, 0.35, 0.18);
  },
  rideWithSpear(time) {
    jobs.ride(time);
    handB.set(0.16, 0.45, 0.08);
    hold("spear", 0.16, 0.45, 0.08, 0, 1, 0.3);
  },
  // Swims on their front, one arm after the other. Drawn lying down by drawTumbling.
  // Arms and legs in every direction: thrown through the air, or pulled along by a leg.
  flail(time) {
    footA.set(-0.12, ANKLE + 0.06, 0.1 * Math.sin(time * 1.3));
    footB.set(0.12, ANKLE + 0.04, -0.12 * Math.sin(time * 1.1 + 1));
    pose.bend = 0.12 * Math.sin(time * 0.9);
    pose.nod = -0.25;
    pose.twist = Math.sin(time * 0.8) * 0.3;
    handA.set(-0.22, 0.68 + 0.1 * Math.sin(time * 1.4), 0.09 * Math.cos(time * 1.2));
    handB.set(0.22, 0.66 + 0.1 * Math.cos(time * 1.5), 0.09 * Math.sin(time * 1.3));
  },
  // On their back with an animal over them, pushing it away with both hands.
  fendOff(time) {
    const push = Math.sin(time * 1.5) * 0.04;
    footA.set(-0.08, ANKLE + 0.1, 0.12 + push);
    footB.set(0.09, ANKLE + 0.02, 0.02 - push);
    pose.nod = 0.25;
    handA.set(-0.1, 0.52 + push, 0.22);
    handB.set(0.1, 0.5 - push, 0.23);
  },
  // Nothing moves any more.
  limp() {
    footA.set(-0.09, ANKLE, 0);
    footB.set(0.07, ANKLE + 0.05, 0.04);
    pose.nod = 0.1;
    pose.twist = 0.15;
    handA.set(-0.2, 0.6, 0.02);
    handB.set(0.18, 0.4, 0.03);
  },
  // Both hands on the spear, which goes forward and back.
  stab(time) {
    const strike = Math.max(0, Math.sin(time)) ** 3;
    brace(0.08);
    pose.fists = true;
    pose.bend = 0.18 + strike * 0.22;
    pose.twist = 0.35 - strike * 0.3;
    handA.set(-0.02, 0.42, 0.17 + strike * 0.1);
    handB.set(0.13, 0.43, 0.02 + strike * 0.12);
    hold("spear", 0.05, 0.42, 0.12 + strike * 0.12, -0.1, -0.12, 1);
  },
  // A harpoon or a spear held high, ready to throw. It leaves the hand when `time` is 0, and just before that the arm goes back.
  aim(time) {
    const back = smooth((time + 1.6) / 1);
    const throws = smooth((time + 0.18) / 0.18);
    brace(0.09);
    pose.bend = -0.08 * back + 0.3 * throws;
    pose.twist = 0.5 * back - 0.7 * throws;
    handA.set(-0.1, 0.6, 0.2);
    handB.set(0.13, lerp(0.62, 0.74, back), lerp(0.05, -0.08, back) + 0.3 * throws);
    hold("spear", handB.x, handB.y, handB.z + 0.1, 0, -0.12, 1);
  },
  // Leans back on a rope with something strong at the other end.
  holdRope(time) {
    const pull = Math.sin(time * 1.3) * 0.05;
    brace(0.1);
    pose.fists = true;
    pose.bend = -0.22 + pull;
    handA.set(-0.03, 0.44, 0.2 - pull);
    handB.set(0.04, 0.42, 0.13 - pull);
  },
  // Hauls a yard up, hand over hand, with a rope that comes down from the mast in front.
  hoist(time) {
    const pull = (1 + Math.sin(time)) / 2;
    brace(0.07);
    pose.fists = true;
    pose.hip.y = STANDING_HIP - 0.035 * Math.abs(Math.cos(time));
    pose.bend = 0.04 + 0.16 * Math.abs(Math.cos(time));
    pose.nod = -0.35;
    handA.set(-0.02, lerp(0.36, 0.72, pull), lerp(0.17, 0.2, pull));
    handB.set(0.02, lerp(0.72, 0.36, pull), lerp(0.2, 0.17, pull));
  },
  // Lets it down again, leaning back against the weight, and looks up at it.
  payOut(time) {
    const pull = (1 + Math.sin(time)) / 2;
    brace(0.1);
    pose.fists = true;
    pose.bend = -0.16 + 0.04 * Math.sin(time * 2);
    pose.nod = -0.3;
    handA.set(-0.02, lerp(0.66, 0.42, pull), 0.24);
    handB.set(0.02, lerp(0.42, 0.66, pull), 0.22);
  },
  // Lets something heavy down below the floor, or brings it up. `time` is 0 with it in front of the chest, 100 all the way down.
  reachDown(time) {
    const low = smooth(clamp(time / 100, 0, 1));
    brace(0.05);
    pose.fists = true;
    pose.hip.y = STANDING_HIP - low * 0.17;
    pose.bend = lerp(0.08, 1.05, low);
    pose.nod = -0.1;
    handA.set(-0.13, lerp(0.56, 0.05, low), lerp(0.2, 0.27, low));
    handB.set(0.13, lerp(0.56, 0.05, low), lerp(0.2, 0.27, low));
  },
  // Kneels in a small boat and paddles, now on one side and now on the other.
  paddle(time) {
    const side = Math.sin(time * 0.25) > 0 ? 1 : -1;
    const stroke = Math.sin(time * 1.2);
    jobs.sit(time);
    pose.bend = 0.35 + stroke * 0.12;
    pose.twist = side * 0.25;
    handA.set(side * 0.1 - 0.03, side < 0 ? 0.2 : 0.42, 0.16 + stroke * 0.09);
    handB.set(side * 0.1 + 0.03, side > 0 ? 0.2 : 0.42, 0.16 + stroke * 0.09);
    hold("stick", side * 0.14, 0.22, 0.17 + stroke * 0.09, side * 0.25, 1, -0.1);
  },
  // Sits with folded arms and won't get up.
  sitFolded(time) {
    jobs.sit(time);
    pose.bend = 0.06 + Math.sin(time * 0.35) * 0.015;
    pose.nod = -0.05;
    pose.twist = Math.sin(time * 0.17) * 0.12;
    foldArms(true);
  },
  // Sits, shakes their head, and waves somebody away.
  refuse(time) {
    const wave = smooth(Math.sin(time * 0.4) * 2 - 0.6);
    jobs.sitFolded(time);
    pose.twist = Math.sin(time * 2.2) * 0.2 * wave;
    pose.elbowsOut = 1 - wave;
    handB.lerp(target.set(0.2, 0.5 + Math.sin(time * 2.2) * 0.05, 0.2), wave);
  },
  // Speaks to a crowd with one arm up, and now and then both.
  speak(time) {
    const both = smooth(Math.sin(time * 0.45) * 2);
    const beat = Math.sin(time * 1.6) * 0.04;
    brace(0.04);
    pose.nod = -0.12;
    pose.twist = Math.sin(time * 0.5) * 0.15;
    handA.set(-0.17, lerp(0.42, 0.76, both) + beat, 0.12);
    handB.set(0.17, 0.78 - beat, 0.1);
  },
  // Picks mud up off the ground and throws it, once for every full turn of `time`. It leaves the hand at 0.45.
  throwMud(time) {
    const share = (((time / (Math.PI * 2)) % 1) + 1) % 1;
    const down = smooth(share / 0.12) * (1 - smooth((share - 0.18) / 0.14));
    const back = smooth((share - 0.2) / 0.16) * (1 - smooth((share - 0.4) / 0.06));
    const thrown = smooth((share - 0.4) / 0.06) * (1 - smooth((share - 0.5) / 0.14));
    brace(0.08);
    pose.hip.y = lerp(0.36, 0.27, down);
    pose.bend = lerp(0.05, 1, down) + thrown * 0.35 - back * 0.12;
    pose.twist = back * -0.45 + thrown * 0.4;
    pose.elbows[1].set(1, 0.6, -0.4);
    pose.elbows[0].set(-1, 0, -0.3);
    handA.set(-0.13, lerp(0.38, 0.45, back), 0.08 + back * 0.12);
    handB.set(
      0.12 + back * 0.05,
      lerp(0.36, 0.07, down) + back * 0.4 + thrown * 0.3,
      0.06 + down * 0.2 - back * 0.16 + thrown * 0.24,
    );
  },
  drill(time) {
    // At attention, then two thrusts together, then back.
    const share = (time / 9) % 1;
    const ready = smooth((share - 0.45) / 0.08) * (1 - smooth((share - 0.92) / 0.08));
    const thrust = ready * Math.max(0, Math.sin((share - 0.53) * 32)) ** 2;
    const angle = lerp(Math.PI / 2, -0.04, ready);
    footA.set(-0.06, ANKLE, 0.12 * ready);
    footB.set(0.06, ANKLE, -0.1 * ready);
    pose.hip.y = STANDING_HIP - 0.03 * ready;
    pose.bend = 0.18 * ready;
    pose.twist = -0.25 * ready + thrust * 0.4;
    handB.set(0.16, lerp(0.5, 0.68, ready), lerp(0.13, -0.05, ready) + thrust * 0.2);
    const lower = lerp(0.1, 0, ready); // its foot is on the ground while they stand at attention
    hold("spear", handB.x, handB.y - lower, handB.z, 0, Math.sin(angle), Math.cos(angle));
    holdShield(lerp(-0.085, -0.05, ready), lerp(0.47, 0.51, ready), lerp(0.17, 0.2, ready));
  },
  // Beats linen on a stone at the water's edge, then wrings it out.
  wash(time) {
    pose.fists = true;
    const down = strike(time * 1.2);
    kneel();
    pose.bend = lerp(0.35, 0.8, down);
    pose.nod = -0.1;
    handA.set(-0.04, lerp(0.42, 0.09, down), lerp(0.16, 0.27, down));
    handB.set(0.05, lerp(0.44, 0.09, down), lerp(0.16, 0.28, down));
  },
  // Presses mud into a mould and lifts it off again.
  mould(time) {
    const press = (1 + Math.sin(time * 0.9)) / 2;
    kneel();
    pose.bend = lerp(0.55, 0.78, press);
    pose.nod = -0.12;
    handA.set(-0.07, lerp(0.2, 0.07, press), 0.25);
    handB.set(0.07, lerp(0.2, 0.07, press), 0.25);
  },
  // Shapes a pot on the wheel in front of them. `time` is how far it has grown, from 0 to 100, so the hands rise with it.
  throwPot(time) {
    const grown = clamp(time / 100, 0, 1);
    const stroke = (1 + Math.sin(time * 0.3)) / 2;
    const high = 0.12 + lerp(0.03, 0.13, grown) * lerp(0.45, 1, stroke);
    kneel();
    pose.bend = lerp(0.6, 0.45, grown);
    pose.nod = -0.02;
    handA.set(lerp(-0.095, -0.07, grown), high, 0.27);
    handB.set(lerp(0.095, 0.07, grown), high, 0.27);
  },
  // Treads two skins of air by turns, and pulls each one open again by its string.
  tread(time) {
    pose.fists = true;
    const down = Math.sin(time * 0.9);
    const [left, right] = [Math.max(0, down), Math.max(0, -down)];
    footA.set(-0.075, ANKLE + 0.05 + left * 0.09, 0.03);
    footB.set(0.075, ANKLE + 0.05 + right * 0.09, 0.03);
    pose.hip.set(down * 0.02, STANDING_HIP + 0.02, 0);
    pose.bend = 0.16;
    pose.nod = -0.1;
    handA.set(-0.1, 0.4 + left * 0.1, 0.12);
    handB.set(0.1, 0.4 + right * 0.1, 0.12);
    for (const hand of [handA, handB]) {
      const [x, y, z] = [Math.sign(hand.x) * 0.075, 0.09, 0.09];
      const string = hold("cord", x, y, z, hand.x - x, hand.y - y, hand.z - z);
      string.size = string.direction.length() / THREAD_LONG;
    }
  },
  // Pulls a saw through an upright log. `time` is how far down the cut is, from 0 to 100, so the saw sinks as it goes.
  saw(time) {
    const depth = clamp(time / 100, 0, 1);
    const pull = (1 + Math.sin(time * 0.62)) / 2;
    const high = lerp(0.68, 0.2, depth);
    brace(0.1);
    pose.fists = true;
    pose.hip.y = lerp(STANDING_HIP, 0.27, smooth(depth));
    pose.bend = lerp(0.12, 0.6, depth);
    pose.nod = -0.15;
    pose.twist = lerp(-0.15, 0.2, pull);
    const back = lerp(0.24, 0.1, pull);
    handA.set(-0.025, high + 0.02, back + 0.035);
    handB.set(0.025, high, back);
    hold("saw", 0, high, back, 0, -0.12, 1);
  },
  // Lifts one end of something heavy. `time` is how high it is, in hundredths.
  lift(time) {
    const high = clamp(time / 100, 0, 0.6);
    pose.fists = true;
    brace(0.08);
    pose.hip.y = lerp(0.3, 0.375, Math.min(1, high * 3));
    pose.bend = lerp(0.8, 0.15, Math.min(1, high * 3));
    pose.nod = -0.1;
    handA.set(-0.12, high + 0.05, 0.2);
    handB.set(0.12, high + 0.05, 0.2);
  },
  // Throws grain up, so that the wind takes the chaff.
  winnow(time) {
    const lift = strike(time + Math.PI);
    brace(0.07);
    pose.hip.y = 0.36;
    pose.bend = lerp(0.75, -0.02, lift);
    pose.nod = lerp(-0.1, -0.3, lift);
    handA.set(-0.08, lerp(0.17, 0.74, lift), lerp(0.24, 0.17, lift));
    handB.set(0.08, lerp(0.17, 0.74, lift), lerp(0.24, 0.17, lift));
    hold("winnowFan", handA.x, handA.y, handA.z, 0.1, lerp(-0.5, 0.9, lift), 0.6);
    hold("winnowFan", handB.x, handB.y, handB.z, -0.1, lerp(-0.5, 0.9, lift), 0.6);
  },
  // Pulls the thin end of the shaduf down to the water and lets the weight bring it up.
  shaduf(time) {
    pose.fists = true;
    const down = (1 + Math.sin(time * 0.5)) / 2;
    brace(0.06);
    pose.bend = lerp(0, 0.6, down);
    pose.nod = -0.1;
    handA.set(-0.03, lerp(0.72, 0.2, down), 0.2);
    handB.set(0.03, lerp(0.63, 0.12, down), 0.2);
  },
  // Arms over the head and legs together, as somebody goes into the water.
  dive() {
    handA.set(-0.035, 0.98, 0.03);
    handB.set(0.035, 0.98, 0.03);
    pose.nod = 0.25;
    footA.set(-0.04, ANKLE, -0.02);
    footB.set(0.04, ANKLE, -0.03);
  },
  // Hand over hand with the legs kicking. Up is ahead for somebody who lies in the water.
  swim(time) {
    pose.nod = -0.75;
    [handA, handB].forEach((hand, i) => {
      const round = time + i * Math.PI;
      hand.set(i ? 0.11 : -0.11, 0.62 + Math.cos(round) * 0.32, -0.02 - Math.sin(round) * 0.17);
    });
    footA.set(-0.045, ANKLE, Math.sin(time * 2.6) * 0.07);
    footB.set(0.045, ANKLE, -Math.sin(time * 2.6) * 0.07);
  },
  // Holds up what was found, with the head out of the water.
  holdUp(time) {
    pose.nod = -0.2;
    handA.set(-0.07, 0.86, 0.1);
    handB.set(0.07, 0.86, 0.1);
    footA.set(-0.06, ANKLE + 0.03, Math.sin(time) * 0.08);
    footB.set(0.06, ANKLE + 0.03, -Math.sin(time) * 0.08);
  },
  // Fills the chest before going down.
  breathe(time) {
    const full = (1 + Math.sin(time)) / 2;
    pose.bend = -0.06 * full;
    pose.nod = -0.12 * full;
    handA.set(-0.17 - full * 0.03, 0.4 + full * 0.05, 0.04);
    handB.set(0.17 + full * 0.03, 0.4 + full * 0.05, 0.04);
  },
  // Throws a net, and pulls it in hand over hand.
  cast(time) {
    pose.fists = true;
    const share = (((time / 14) % 1) + 1) % 1;
    const thrown = smooth(share / 0.1) * (1 - smooth((share - 0.2) / 0.15));
    const pulling = smooth((share - 0.35) / 0.05) * (1 - smooth((share - 0.95) / 0.05));
    const pull = Math.sin(time * 1.6) * 0.08 * pulling;
    brace(0.07);
    pose.bend = lerp(0.35, 0.1, thrown);
    pose.twist = lerp(0.35, -0.3, thrown);
    handA.set(-0.08, lerp(0.38, 0.62, thrown), 0.18 + pull);
    handB.set(0.08, lerp(0.38, 0.66, thrown), 0.18 - pull);
  },
  // Sits with crossed legs and writes on the roll in their lap.
  write(time) {
    jobs.sit(time);
    pose.bend = 0.2;
    pose.nod = 0.25;
    handA.set(-0.06, 0.13, 0.13);
    handB.set(0.03 + Math.sin(time * 1.7) * 0.03, 0.16, 0.14);
    hold("scroll", 0, 0.115, 0.13);
  },
  // Talks with their hands.
  talk(time) {
    pose.nod = Math.sin(time * 0.7) * 0.08;
    pose.twist = Math.sin(time * 0.3) * 0.15;
    handB.set(0.13, 0.42 + Math.max(0, Math.sin(time * 0.8)) * 0.14, 0.13);
  },
  // Sits and eats bread. The loaf goes from the lap to the mouth and back.
  eat(time) {
    const share = (((time / 9) % 1) + 1) % 1;
    const up = smooth(share / 0.14) * (1 - smooth((share - 0.24) / 0.16));
    const chewing = share > 0.28 && share < 0.85 ? Math.sin(time * 5) * 0.025 : 0;
    jobs.sit(time);
    pose.bend = 0.2;
    pose.nod = -0.05 + up * 0.1 + chewing;
    pose.twist = Math.sin(time * 0.21) * 0.14 * (1 - up);
    handA.set(-0.09, 0.17, 0.1);
    handB.set(lerp(0.08, 0.002, up), lerp(0.2, 0.32, up), lerp(0.13, 0.048, up) + up * (1 - up) * 0.12);
    hold("loaf", handB.x, handB.y, handB.z, 0, 1, 0.3);
  },
  // Sits and drinks beer from a cup, with the head back for the last of it.
  drink(time) {
    const share = (((time / 11) % 1) + 1) % 1;
    const up = smooth(share / 0.14) * (1 - smooth((share - 0.42) / 0.16));
    const last = smooth((share - 0.16) / 0.14) * (1 - smooth((share - 0.4) / 0.08));
    jobs.sit(time);
    pose.bend = 0.2 - last * 0.12;
    pose.nod = -0.05 - last * 0.35;
    pose.twist = Math.sin(time * 0.19) * 0.16 * (1 - up);
    handA.set(-0.09, 0.17, 0.1);
    handB.set(
      lerp(0.09, 0, up),
      lerp(0.2, 0.325, up) + last * 0.025,
      lerp(0.13, 0.06, up) - last * 0.015 + up * (1 - up) * 0.12,
    );
    hold("cup", handB.x, handB.y, handB.z, 0, lerp(1, 0.45, up) - last * 0.35, -up * 0.75);
  },
  // Holds a jar up and pours from it.
  pourBeer(time) {
    const share = (((time / 14) % 1) + 1) % 1;
    const pours = smooth((share - 0.1) / 0.14) * (1 - smooth((share - 0.62) / 0.14));
    brace(0.04);
    pose.bend = 0.1 + pours * 0.42;
    pose.nod = 0.06;
    handA.set(-0.035, 0.42 - pours * 0.02, 0.2 + pours * 0.03);
    handB.set(0.055, 0.45 + pours * 0.03, 0.17);
    hold("beerJar", 0.012, 0.43, 0.2 + pours * 0.03, 0, lerp(1, -0.12, pours), lerp(0.1, 1, pours));
  },
  // Leans back and laughs, then folds over with a hand on the stomach.
  laugh(time) {
    const over = smooth(Math.sin(time * 0.5) * 1.4 + 0.2);
    const shake = Math.sin(time * 4.4) * 0.018;
    brace(0.03);
    pose.bend = lerp(-0.1, 0.34, over) + shake;
    pose.nod = lerp(-0.34, 0.02, over);
    pose.twist = Math.sin(time * 0.31) * 0.12;
    handA.set(-0.035, 0.42 + shake * 0.5, 0.105 + over * 0.03);
    handB.set(lerp(0.05, 0.08, over), lerp(0.46, 0.27, over), lerp(0.115, 0.13, over));
  },
  // The same, sitting down, with a slap on the knee.
  laughSitting(time) {
    const over = smooth(Math.sin(time * 0.5) * 1.4 + 0.2);
    const shake = Math.sin(time * 4.4) * 0.018;
    jobs.sit(time);
    pose.bend = lerp(0.05, 0.3, over) + shake;
    pose.nod = lerp(-0.34, 0.02, over);
    handA.set(-0.07, 0.16 + shake * 0.5, 0.09);
    handB.set(lerp(0.04, 0.09, over), lerp(0.2, 0.17, over), lerp(0.075, 0.11, over));
  },
  // Argues about a price: makes an offer, and then listens to the answer. Two people who are half a round apart
  // (HAGGLE_ROUND) take turns, and nobody makes the same offer twice running.
  haggle(time) {
    const { speaks, offer, listens } = haggling(time);
    const beat = Math.sin(time * 1.5);
    brace(0.03);
    pose.bend = 0.04 + speaks * 0.1;
    WAYS_TO_LISTEN[listens](time);
    changeTo(speaks, () => WAYS_TO_OFFER[offer](time, beat));
  },
  // The same, for somebody who sits behind their goods.
  haggleSitting(time) {
    const { speaks, offer, listens } = haggling(time);
    const beat = Math.sin(time * 1.5);
    jobs.sit(time);
    pose.bend = 0.1 + speaks * 0.1;
    pose.nod = -0.18;
    WAYS_TO_LISTEN_SITTING[listens](time);
    changeTo(speaks, () => WAYS_TO_OFFER_SITTING[offer](time, beat), { bend: 0.2, nod: -0.18 });
  },
  haggleWithBread: (time) => showsGoods(time, "loaf"),
  haggleWithFish: (time) => showsGoods(time, "soldFish"),
  haggleWithCloth: (time) => showsGoods(time, "foldedCloth"),
  haggleWithGreens: (time) => showsGoods(time, "bunchOfOnions"),
  // Sits behind their goods without a buyer: calls out, puts the goods straight, or just waits.
  waitForBuyers(time) {
    const share = time / WAITS;
    const calls = hump(share, 0.12, 0.3) * (0.8 + 0.2 * Math.sin(time * 1.1));
    const tidies = hump(share, 0.5, 0.78);
    jobs.sit(time);
    pose.bend = lerp(pose.bend, 0.05, calls) + tidies * 0.32;
    pose.nod = lerp(-0.28, -0.3, calls) + tidies * 0.2;
    pose.twist = Math.sin(time * 0.21) * 0.22 * (1 - tidies);
    handA.lerp(target.set(-0.09, 0.09, 0.25 + Math.sin(time * 0.9) * 0.02), tidies);
    handB.lerp(target.set(0.1 + Math.sin(time * 0.9) * 0.05, 0.09, 0.27), tidies);
    handB.lerp(target.set(0.07, 0.43, 0.13), calls);
  },
  // The same, with a palm leaf to keep the flies off the fish.
  fanFlies(time) {
    const swing = Math.sin(time * 1.9);
    jobs.sit(time);
    pose.bend = 0.22;
    pose.twist = Math.sin(time * 0.23) * 0.15 + swing * 0.05;
    handA.set(-0.05, 0.15, 0.1);
    handB.set(0.1 + swing * 0.05, 0.25, 0.2);
    hold("palmFan", handB.x, handB.y, handB.z, swing * 0.55, 0.35, 0.9);
  },
  // Stands with folded arms, shifts from one leg to the other, and looks round.
  foldedArms(time) {
    brace(0.02);
    pose.hip.x = Math.sin(time * 0.24) * 0.015;
    pose.twist = Math.sin(time * 0.19) * 0.16;
    foldArms();
  },
  // Ties up what lies in front of them. `time` goes from 0 to 100: the cord is brought round, crossed over and pulled tight.
  tie(time) {
    const share = clamp(time / 100, 0, 1);
    const round = Math.sin(smooth(share / 0.35) * Math.PI);
    const pulls = [0.4, 0.7].reduce(
      (most, start) => Math.max(most, Math.sin(clamp((share - start) / 0.3, 0, 1) * Math.PI)),
      0,
    );
    kneel();
    pose.fists = true;
    pose.bend = lerp(0.66, 0.42, pulls);
    pose.nod = -0.1;
    const apart = 0.03 + round * 0.12 + pulls * 0.17;
    const high = 0.17 - round * 0.09 + pulls * 0.11;
    handA.set(-apart, high, 0.25 - pulls * 0.05);
    handB.set(apart, high, 0.25 - pulls * 0.05);
  },
  // The three below go once through while `time` goes from 0 to 100.
  // Reaches over to a pile in front, and draws one thing from it towards the knees.
  takeSheet(time) {
    const share = clamp(time / 100, 0, 1);
    const out = Math.sin(smooth(share / 0.85) * Math.PI);
    kneel();
    pose.bend = lerp(0.62, 0.95, out);
    pose.nod = -0.15;
    const [y, z] = [0.1 + Math.sin(share * Math.PI * 2) * 0.012, lerp(0.24, 0.42, out)];
    handA.set(-0.1, y, z);
    handB.set(0.1, y, z);
  },
  // Rolls a long strip up along the ground, hand over hand, from one side to the middle. Below 0 it is the other side.
  rollUp(time) {
    const share = clamp(Math.abs(time) / 100, 0, 1);
    const from = Math.sign(time) * lerp(0.36, 0, smooth(share));
    const over = share * Math.PI * 12;
    kneel();
    pose.bend = 0.72;
    pose.nod = -0.15;
    pose.twist = from * 0.9;
    handA.set(from - 0.045 + Math.cos(over) * 0.022, 0.12 + Math.max(0, Math.sin(over)) * 0.035, 0.27);
    handB.set(from + 0.045 - Math.cos(over) * 0.022, 0.12 + Math.max(0, -Math.sin(over)) * 0.035, 0.24);
  },
  // Bends down to the ground in front with both hands, and stands up again.
  stoop(time) {
    const low = Math.sin(smooth(clamp(time / 100, 0, 1)) * Math.PI);
    brace(0.05 * low);
    pose.hip.y = STANDING_HIP - low * 0.14;
    pose.bend = 0.06 + low * 0.86;
    handA.set(-0.085, lerp(0.44, 0.09, low), lerp(0.19, 0.28, low));
    handB.set(0.085, lerp(0.44, 0.09, low), lerp(0.19, 0.28, low));
  },
  // Holds something out with both hands to whoever stands opposite.
  handOver(time) {
    stand();
    pose.bend = 0.14;
    pose.nod = -0.04 + Math.sin(time * 0.6) * 0.05;
    handA.set(-0.07, 0.42, 0.24);
    handB.set(0.07, 0.42, 0.24);
  },
  // Puts one piece after another into the pan of the scales in front of them, once for every full turn of `time`. It
  // leaves the hand at WEIGHED_AT.
  weighOut(time) {
    const share = (((time / (Math.PI * 2)) % 1) + 1) % 1;
    const fetches = smooth(share / 0.16) * (1 - smooth((share - 0.24) / 0.16));
    const puts = smooth((share - 0.3) / 0.16) * (1 - smooth((share - WEIGHED_AT) / 0.22));
    brace(0.05);
    pose.bend = 0.16 + puts * 0.26 + fetches * 0.1;
    pose.nod = 0.12;
    pose.twist = fetches * 0.35;
    handA.set(-0.1, 0.36, 0.16);
    handB.set(
      lerp(0.12, 0.03, puts) + fetches * 0.05,
      lerp(0.42, 0.33, Math.max(fetches, puts)),
      0.13 + puts * 0.12,
    );
    if (share > 0.18 && share < WEIGHED_AT) {
      hold("copperPiece", handB.x, handB.y - 0.012, handB.z, 0, 1, 0);
    }
  },
  // Plays a long flute, held down and to one side as in the tombs.
  flute(time) {
    const sway = Math.sin(time * 0.7);
    brace(0.03);
    pose.hip.x = sway * 0.012;
    pose.bend = 0.05 + Math.sin(time * 1.4) * 0.02;
    pose.nod = 0.1;
    pose.twist = sway * 0.12;
    handA.set(0, 0.565, 0.115);
    handB.set(0.045, 0.46, 0.16);
    hold("flute", 0.002, 0.555, 0.118, 0.22, -1, 0.35);
  },
  // Claps to the music.
  clap(time) {
    const apart = Math.abs(Math.sin(time * 1.5)) ** 0.8;
    pose.hip.x = Math.sin(time * 1.5) * 0.012;
    pose.twist = Math.sin(time * 0.75) * 0.1;
    pose.nod = -0.06;
    handA.set(-0.018 - apart * 0.06, 0.53, 0.165);
    handB.set(0.018 + apart * 0.06, 0.54, 0.165);
  },
  // Dances on the spot with the arms over the head, one foot and then the other.
  dance(time) {
    const sway = Math.sin(time * 1.5);
    const step = Math.sin(time * 1.5 + 0.6);
    footA.set(-0.05, ANKLE + Math.max(0, step) * 0.075, 0.02 + Math.max(0, step) * 0.05);
    footB.set(0.05, ANKLE + Math.max(0, -step) * 0.075, 0.02 + Math.max(0, -step) * 0.05);
    pose.hip.set(sway * 0.025, STANDING_HIP - 0.018, 0);
    pose.bend = -0.03;
    pose.twist = sway * 0.22;
    pose.nod = -0.08;
    handA.set(-0.1 + sway * 0.04, 0.79, 0.07);
    handB.set(0.1 + sway * 0.04, 0.79, 0.07);
  },
  // Two people who hold each other by the arms and push. Whoever is half a turn behind gives way.
  wrestle(time) {
    const push = Math.sin(time * 0.6) * 0.6 + Math.sin(time * 1.7) * 0.25;
    pose.fists = true;
    footA.set(-0.085, ANKLE, 0.1 + push * 0.02);
    footB.set(0.085, ANKLE, -0.15 + push * 0.02);
    pose.hip.set(push * 0.02, 0.315, -0.03 + push * 0.035);
    pose.bend = 0.72 + push * 0.1;
    pose.nod = -0.32;
    pose.twist = Math.sin(time * 0.8) * 0.14;
    handA.set(-0.1, 0.45 + push * 0.02, 0.27);
    handB.set(0.1, 0.4 - push * 0.02, 0.27);
  },
  // Goes round another wrestler with bent knees and open hands, and looks for a hold. `time` is how far they have gone to
  // their left, in steps, so that a foot on the ground stays where it is.
  circle(time) {
    const foot = (share) => {
      const now = share - Math.floor(share);
      return now < 0.5 ? [0.25 - now, 0] : [now - 0.75, Math.sin((now - 0.5) * Math.PI * 2)];
    };
    const [alongA, highA] = foot(time);
    const [alongB, highB] = foot(time + 0.5);
    const feints = smooth(Math.sin(time * 2.1) * 3 - 1.8);
    footA.set(-0.08 + alongA * SIDE_STEP, ANKLE + highA * 0.055, 0.05);
    footB.set(0.08 + alongB * SIDE_STEP, ANKLE + highB * 0.055, -0.04);
    pose.hip.set(0, 0.32 + Math.abs(Math.sin(time * Math.PI * 2)) * 0.008, -0.03);
    pose.bend = 0.42 + feints * 0.12;
    pose.nod = -0.25;
    pose.twist = -0.1 + feints * 0.3;
    handA.set(-0.13, 0.46 + Math.sin(time * 5) * 0.015, 0.22);
    handB.set(0.12 - feints * 0.05, 0.45, 0.22 + feints * 0.09);
  },
  // Three throws, of which `time` is how far each has come, from 0 to 1. This one goes over the hip and the back.
  hipThrow(time) {
    pose.fists = true;
    const under = smooth(time / 0.3);
    const over = smooth((time - 0.35) / 0.35);
    const up = smooth((time - 0.8) / 0.2);
    footA.set(-0.09, ANKLE, 0.06);
    footB.set(0.09, ANKLE, 0.02);
    pose.hip.set(0, lerp(lerp(0.315, 0.25, under), 0.37, Math.max(over * 0.6, up)), -0.02 - under * 0.03);
    pose.bend = lerp(lerp(0.7, 0.55, under), 1.2, over) * (1 - up) + up * 0.1;
    pose.twist = lerp(-0.4 * under, 0.5, over) * (1 - up);
    handA.set(-0.09, lerp(lerp(0.45, 0.6, under), 0.24, over) + up * 0.12, lerp(0.2, 0.27, over));
    handB.set(0.09, lerp(lerp(0.45, 0.62, under), 0.2, over) + up * 0.15, lerp(0.16, 0.28, over));
  },
  // This one takes both legs, lifts, and drops him.
  legLift(time) {
    pose.fists = true;
    const low = smooth(time / 0.22) * (1 - smooth((time - 0.24) / 0.2));
    const high = smooth((time - 0.24) / 0.22) * (1 - smooth((time - 0.52) / 0.18));
    const down = smooth((time - 0.52) / 0.18) * (1 - smooth((time - 0.8) / 0.2));
    const from = 1 - smooth(time / 0.2);
    footA.set(-0.09, ANKLE, 0.12);
    footB.set(0.09, ANKLE, -0.12);
    pose.hip.set(0, 0.35 - low * 0.13 - down * 0.08, 0);
    pose.bend = 0.1 + from * 0.6 + low * 0.8 - high * 0.25 + down * 0.75;
    pose.nod = -0.2 * low;
    const reach = 0.2 + low * 0.06 - high * 0.06 + down * 0.08;
    handA.set(-0.08, 0.42 - low * 0.17 + high * 0.1 - down * 0.17, reach);
    handB.set(0.08, 0.42 - low * 0.17 + high * 0.1 - down * 0.17, reach);
  },
  // And this one hooks a leg and pushes.
  tripUp(time) {
    pose.fists = true;
    const hooks = smooth(time / 0.3) * (1 - smooth((time - 0.6) / 0.3));
    const push = smooth((time - 0.2) / 0.3) * (1 - smooth((time - 0.75) / 0.25));
    const from = 1 - smooth(time / 0.25);
    footA.set(-0.07, ANKLE, -0.05);
    footB.set(0.07 - hooks * 0.05, ANKLE + hooks * 0.05, 0.02 + hooks * 0.2);
    pose.hip.set(-0.02 * hooks, 0.34, push * 0.05);
    pose.bend = 0.08 + from * 0.62 + push * 0.55;
    pose.twist = hooks * 0.3;
    handA.set(-0.09, 0.44, 0.2 + push * 0.08);
    handB.set(0.09, 0.46, 0.2 + push * 0.08);
  },
  // In the air, with arms and legs anywhere.
  tossed(time) {
    const kick = Math.sin(time * 9) * 0.05;
    pose.bend = 0.35;
    footA.set(-0.1, 0.1 + kick, 0.1);
    footB.set(0.1, 0.06 - kick, -0.06);
    handA.set(-0.2, 0.62 + kick, 0.1);
    handB.set(0.21, 0.5 - kick, 0.08);
  },
  // Flat on the back, out of breath. Whoever draws this lays them down.
  lying(time) {
    pose.bend = Math.max(0, Math.sin(time * 1.2)) * 0.05;
    pose.nod = 0.1;
    pose.twist = Math.sin(time * 0.6) * 0.08;
    footA.set(-0.08, 0.05, 0.13);
    footB.set(0.07, 0.03, 0.02);
    kneeA.set(-0.2, 0, 1);
    handA.set(-0.2, 0.42, 0.0);
    handB.set(0.05, 0.5 + Math.sin(time * 1.2) * 0.008, 0.1);
  },
  // Bends down with a hand out, and pulls somebody to their feet. `time` goes from 0 to 1.
  helpUp(time) {
    const down = smooth(time / 0.25) * (1 - smooth((time - 0.5) / 0.4));
    brace(0.08);
    pose.hip.y = 0.38 - down * 0.07;
    pose.bend = 0.05 + down * 0.75;
    handA.set(-0.1, 0.33 - down * 0.05, 0.05 + down * 0.08);
    handB.set(0.07, lerp(0.42, 0.24, down), 0.24 + down * 0.05);
  },
  // The arms round another man's shoulders, after a good fight.
  embrace() {
    pose.bend = 0.12;
    pose.nod = 0.1;
    handA.set(-0.08, 0.56, 0.2);
    handB.set(0.1, 0.5, 0.2);
  },

  // Stands in a boat and pushes it along with a pole against the bottom.
  punt(time) {
    const push = (1 + Math.sin(time * 0.7)) / 2;
    pose.fists = true;
    footA.set(-0.05, ANKLE, 0.07);
    footB.set(0.05, ANKLE, -0.08);
    pose.hip.y = 0.36;
    pose.bend = lerp(0.04, 0.4, push);
    pose.twist = 0.12;
    handA.set(0.1, lerp(0.7, 0.48, push), lerp(0.17, 0.2, push));
    handB.set(0.13, lerp(0.54, 0.3, push), lerp(0.13, 0.17, push));
    hold("longPole", 0.115, lerp(0.62, 0.39, push), lerp(0.15, 0.185, push), 0.06, -1, -0.12);
  },
  // Knocks two sticks together over the head, to frighten birds.
  clappers(time) {
    const apart = Math.abs(Math.sin(time * 2)) ** 0.8;
    pose.nod = -0.16;
    pose.twist = Math.sin(time * 0.5) * 0.25;
    handA.set(-0.03 - apart * 0.1, 0.72, 0.13);
    handB.set(0.03 + apart * 0.1, 0.72, 0.13);
    hold("clapStick", handA.x, handA.y, handA.z, 0.25 - apart * 0.5, 1, 0.1);
    hold("clapStick", handB.x, handB.y, handB.z, -0.25 + apart * 0.5, 1, 0.1);
  },
  // Writes down what goes by, standing, with the roll on one arm.
  count(time) {
    const looks = smooth(Math.sin(time * 0.4) * 2);
    pose.bend = 0.08;
    pose.nod = lerp(0.3, -0.05, looks);
    handA.set(-0.06, 0.43, 0.17);
    handB.set(0.045 + Math.sin(time * 2) * 0.02 * (1 - looks), 0.47, 0.17);
    hold("scroll", -0.02, 0.45, 0.185, 0, 1, -0.5);
  },
  watch() {},
  // Rests on the tool in the other hand, and wipes the sweat away.
  wipeBrow(time) {
    pose.nod = 0.08;
    pose.twist = Math.sin(time * 0.3) * 0.1;
    handB.set(0.035 + Math.sin(time * 1.3) * 0.035, 0.69, 0.085);
  },
  // Leans back with a hand in the small of the back.
  stretch(time) {
    const back = (1 + Math.sin(time * 0.6)) / 2;
    pose.bend = -0.05 - back * 0.16;
    pose.nod = -0.15 * back;
    handB.set(0.1, 0.44, -0.055);
  },
  // Looks up to see how the others are getting on.
  lookAbout(time) {
    pose.twist = Math.sin(time * 0.45) * 0.5;
    pose.nod = -0.05;
  },
  // Leans forward with a hand on the knee and looks from side to side. No hand goes to the brow, because that reads as a salute.
  peer(time) {
    brace(0.05);
    pose.bend = 0.3 + Math.sin(time * 0.35) * 0.05;
    pose.nod = -0.28;
    pose.look = Math.sin(time * 0.5) * 0.4;
    handA.set(-0.075, 0.27, 0.15);
    handB.set(0.13, 0.36, 0.0);
  },
  // The elbow stays low and bent, and only the forearm goes from side to side. A straight arm would be a salute.
  wave(time) {
    const swing = Math.sin(time * 3);
    pose.nod = -0.1;
    pose.side = 0.05 * swing;
    pose.elbows[1].set(1, -1, 0.1);
    handB.set(0.15 + swing * 0.055, 0.68 - Math.abs(swing) * 0.012, 0.09);
  },
  // The arms go up and down in turn, wide of the head and with bent elbows. Stiff arms, or a hand at the brow, would be a salute.
  waveBoth(time) {
    const swing = (1 + Math.sin(time * 2.4)) / 2;
    const other = (1 + Math.sin(time * 2.4 + 2)) / 2;
    pose.nod = -0.12;
    pose.hip.y -= 0.018 * swing;
    pose.side = Math.sin(time * 1.2) * 0.07;
    handA.set(lerp(-0.14, -0.2, swing), lerp(0.78, 0.6, swing), 0.06);
    handB.set(lerp(0.14, 0.2, other), lerp(0.78, 0.6, other), 0.06);
  },
  // Shrinks back behind both arms, and looks over them again and again.
  cower(time) {
    const hides = smooth(0.5 + Math.sin(time * 0.6) * 0.8);
    const shakes = Math.sin(time * 6) * 0.005;
    brace(0.07);
    pose.hip.y -= 0.035 + hides * 0.03;
    pose.bend = 0.12 + hides * 0.2;
    pose.twist = 0.3;
    pose.nod = 0.05 + hides * 0.25;
    handA.set(0.03 + shakes, lerp(0.47, 0.56, hides), 0.15);
    handB.set(-0.02 + shakes, lerp(0.42, 0.51, hides), 0.17);
  },
  // Cannot believe what they see: both hands on top of the head, with the elbows out, swaying.
  handsOnHead(time) {
    const sway = Math.sin(time * 0.5);
    brace(0.02);
    pose.bend = 0.1 + sway * 0.05;
    pose.side = sway * 0.05;
    pose.look = Math.sin(time * 0.33) * 0.25;
    pose.elbows[0].set(-1, 0.1, 0);
    pose.elbows[1].set(1, 0.1, 0);
    handA.set(-0.045, 0.7, 0.03);
    handB.set(0.045, 0.7, 0.03);
  },
  // Fights to stay above the water: the arms claw at it in turn.
  thrash(time) {
    const turns = Math.sin(time * 1.6);
    pose.twist = turns * 0.35;
    pose.side = -turns * 0.15;
    pose.nod = -0.3;
    handA.set(-0.12, 0.58 + turns * 0.12, 0.13 + Math.cos(time * 1.6) * 0.07);
    handB.set(0.12, 0.58 - turns * 0.12, 0.13 - Math.cos(time * 1.6) * 0.07);
  },
  // Draws an arrow back to the ear and lets go.
  draw(time) {
    const share = (((time / 6.28) % 1) + 1) % 1;
    const back = smooth(share / 0.6) * (1 - smooth((share - 0.7) / 0.25));
    pose.fists = true;
    brace(0.1);
    pose.twist = -0.5;
    handA.set(-0.03, 0.55, 0.27);
    handB.set(lerp(0.05, 0.065, back), lerp(0.56, 0.65, back), lerp(0.22, 0.06, back));
    pose.elbows[1].set(1, 0.3, -0.3);
    hold("bow", handA.x, handA.y, handA.z, 0, 1, 0);
  },
  // One whole visit to a god, for a full turn of `time`: puts something down in front of him, raises both hands, kneels,
  // bows to the ground twice, and gets up.
  pray(time) {
    const share = (((time / (Math.PI * 2)) % 1) + 1) % 1;
    const between = (from, to) => smooth((share - from) / (to - from));
    const bowed = between(0.02, 0.09) * (1 - between(0.11, 0.18));
    const raised = between(0.2, 0.27) * (1 - between(0.45, 0.52));
    const knees = between(0.44, 0.54) * (1 - between(0.88, 0.97));
    const toTheGround = [0.57, 0.72].reduce(
      (sum, from) => sum + between(from, from + 0.05) * (1 - between(from + 0.09, from + 0.14)),
      0,
    );
    pray(bowed, raised, knees, toTheGround);
    pose.nod += 0.25 * raised * Math.sin(share * 40) * 0.3;
  },
  // The same, with a basket of bread that they put down first, and that isn't there any more when they get up to go.
  prayWithGift(time) {
    jobs.pray(time);
    const share = (((time / (Math.PI * 2)) % 1) + 1) % 1;
    const down = smooth((share - 0.02) / 0.08);
    const gift = hold("breadBasket", 0, lerp(0.4, 0.005, down), lerp(0.17, 0.4, down));
    gift.size = Math.max(0.01, 1 - smooth((share - 0.86) / 0.1));
  },
  // Stands with both hands raised to somebody greater, as in the tombs.
  adore(time) {
    pray(0, 1, 0, 0);
    pose.nod = -0.08 + Math.sin(time * 0.3) * 0.06;
    handA.y += Math.sin(time * 0.4) * 0.015;
    handB.y += Math.sin(time * 0.4) * 0.015;
  },
  // A priest sprinkles water with one hand and holds the other up.
  bless(time) {
    const swing = Math.sin(time * 0.5);
    pose.twist = swing * 0.12;
    pose.nod = 0.1;
    handA.set(-0.13, 0.66, 0.17);
    handB.set(0.12 + swing * 0.03, 0.47 + Math.sin(time) * 0.03, 0.2);
  },
  // Mourning, as women did it in the tombs. This one stands and beats her raised hands against her forehead.
  wail(time) {
    const beat = Math.max(0, Math.sin(time * 0.9)) ** 2;
    brace(0.03);
    pose.bend = 0.1 + Math.sin(time * 0.35) * 0.07;
    pose.twist = Math.sin(time * 0.35) * 0.09;
    pose.nod = 0.16;
    handA.set(-0.075, 0.77 + beat * 0.045, 0.1 + beat * 0.03);
    handB.set(0.075, 0.77 + beat * 0.045, 0.1 + beat * 0.03);
  },
  // Kneels, scoops dust off the ground and lets it fall on her hair.
  dustOnHead(time) {
    const share = (((time / 22) % 1) + 1) % 1;
    const between = (from, to) => smooth((share - from) / (to - from));
    const down = between(0.02, 0.14) * (1 - between(0.2, 0.34));
    const up = between(0.22, 0.38) * (1 - between(0.62, 0.76));
    pray(0, 0, 1, down * 0.72);
    pose.nod = 0.22 - up * 0.1;
    for (const [hand, side] of [
      [handA, -1],
      [handB, 1],
    ]) {
      hand.x = lerp(hand.x, side * 0.035, Math.max(up, down));
      hand.y = lerp(hand.y, 0.61, up);
      hand.z = lerp(hand.z, 0.09, up);
      // Out in front of her face on the way, so that her elbows don't snap round.
      hand.x += side * 0.05 * 4 * up * (1 - up);
      hand.z += 0.09 * 4 * up * (1 - up);
    }
  },
  // Kneels with her forehead near the ground, and rocks.
  bowedDown(time) {
    pray(0, 0, 1, 0.8 + Math.sin(time * 0.45) * 0.12);
  },
  // Holds a hand over their eyes.
  weep(time) {
    pose.bend = 0.12;
    pose.nod = 0.3 + Math.sin(time * 0.8) * 0.03;
    handB.set(0.03, 0.655 + Math.sin(time * 0.8) * 0.004, 0.105);
    handA.set(-0.02, 0.44, 0.14);
  },
  // Stands with a bowed head and folded hands.
  headDown(time) {
    pose.nod = 0.32 + Math.sin(time * 0.25) * 0.04;
    handA.set(0.015, 0.36, 0.135);
    handB.set(-0.01, 0.365, 0.14);
  },
  // Both arms held out, begging somebody to stop.
  plead(time) {
    const shake = Math.sin(time * 1.4);
    brace(0.04);
    pose.bend = 0.16 + Math.max(0, shake) * 0.12;
    pose.nod = -0.25;
    handA.set(-0.12, 0.5 + shake * 0.03, 0.2);
    handB.set(0.12, 0.5 - shake * 0.02, 0.21);
  },
  protest(time) {
    const shake = Math.sin(time * 5);
    brace(0.05);
    pose.bend = 0.1;
    pose.nod = -0.2;
    handA.set(-0.13, 0.4, 0.1);
    handB.set(0.13, 0.74 + shake * 0.03, 0.07 + shake * 0.03);
  },
};

Object.assign(jobs, CRAFT_JOBS({ pose, hold, kneel, brace, strike, unlike }));

// Limbs that a job leaves where they were move as in the recordings.
const untouched = [handA, handB, footA, footB].map(() => new Vector3());
function rememberLimbs() {
  [handA, handB, footA, footB].forEach((limb, index) => untouched[index].copy(limb));
  pose.usualBend = pose.bend;
  pose.usualTwist = pose.twist;
}
function findRecordedLimbs() {
  const same = [handA, handB, footA, footB].map((limb, index) => limb.equals(untouched[index]));
  pose.fromRecording.arms[0] = same[0] ? 1 : 0;
  pose.fromRecording.arms[1] = same[1] ? 1 : 0;
  pose.fromRecording.legs = same[2] && same[3] ? 1 : 0;
}

// Heavy work with one of these tools stops for two strokes in every eleven, to get their breath back.
const TOOL_OF_WORK = { hoe: "hoe", maul: "maul", chop: "axe" };
const BREATHERS = ["wipeBrow", "lookAbout", "stretch"];
const STROKES = 11;
const BREATHER = 2;

function breatherAt(time) {
  const stroke = strokeOf(time);
  const turn = Math.floor(stroke / STROKES);
  const into = time / 6.28 - turn * STROKES - (STROKES - BREATHER);
  if (into <= 0) {
    return null;
  }
  const amount = smooth(into / 0.35) * (1 - smooth((into - BREATHER + 0.35) / 0.35));
  return { job: BREATHERS[((turn % 3) + 3) % 3], amount };
}

// Whether somebody with a heavy tool is getting their breath back.
export const isResting = (job, time) => !!(TOOL_OF_WORK[job] && breatherAt(time));

// "putDown:basket" and "pickUp:basket" work with everything that people carry, and "putDown:basket:0.2" puts it on a stack.
export function jobPose(job, time) {
  const breather = TOOL_OF_WORK[job] && breatherAt(time);
  stand();
  pose.time = time;
  rememberLimbs();
  // While they rest, the tool waits where the last stroke ended.
  if (job in jobs) {
    jobs[job](breather ? strokeOf(time) * 6.28 : time);
  } else if (/^(putDown|pickUp):/.test(job)) {
    const [what, load, high = 0] = job.split(":");
    lowers(what === "putDown" ? time : 1 - time, load, +high);
  } else if (job.startsWith("handles:")) {
    handles(...job.split(":").slice(1).map(Number));
  }
  findRecordedLimbs();
  return breather ? watchPose(pose, breather.job, time, breather.amount, TOOL_OF_WORK[job]) : pose;
}

// Moves something heavy: leans into a rope over the shoulder, or pushes with straight arms. The feet push from behind the body.
// With an `effort` near 0 they have stopped, and pant with their hands on their knees.
function strain(tool, phase, effort, time) {
  const pulls = smooth(effort / 0.45);
  const hard = clamp((effort - 0.5) * 2, 0, 1);
  const swing = Math.sin(phase);
  const rise = Math.cos(phase);
  const shakes = Math.sin(time * 5.3) * 0.004 * hard;
  const breath = Math.sin(time * 1.5);
  const back = tool === "haul" ? -0.105 : -0.115;
  pose.fists = tool === "haul" && pulls > 0.5;
  pose.twist = -swing * 0.1 * pulls;
  pose.hip.set(0, lerp(0.35, 0.325 - hard * 0.015, pulls), lerp(-0.05, 0.01 + hard * 0.02, pulls));
  pose.bend = lerp(0.72 + breath * 0.05, (tool === "haul" ? 0.92 : 0.86) + hard * 0.16, pulls) + shakes;
  pose.nod = lerp(-0.12 + breath * 0.05, -0.45 + hard * 0.35, pulls);
  const lifts = 0.055 * pulls;
  footA.set(-0.055, ANKLE + Math.max(0, rise) * lifts, lerp(0.04, back + swing * 0.09, pulls));
  footB.set(0.055, ANKLE + Math.max(0, -rise) * lifts, lerp(-0.03, back - swing * 0.09, pulls));
  if (tool === "haul") {
    handA.set(lerp(-0.07, -0.02, pulls), lerp(0.24, 0.41, pulls) + shakes, lerp(0.1, 0.27, pulls));
    handB.set(lerp(0.07, 0.05, pulls), lerp(0.24, 0.35, pulls) + shakes, lerp(0.09, 0.22, pulls));
  } else {
    handA.set(lerp(-0.07, -0.09, pulls), lerp(0.24, 0.36, pulls) + shakes, lerp(0.1, 0.36, pulls));
    handB.set(lerp(0.07, 0.09, pulls), lerp(0.24, 0.36, pulls) + shakes, lerp(0.09, 0.36, pulls));
  }
}

// A pose from somewhere else, such as a scene that is placed by hand (keyed-people.js). `fill` gets a body that stands still,
// and a way to put things in its hands.
export function ownPose(time, fill) {
  stand();
  pose.time = time;
  rememberLimbs();
  fill(pose, hold);
  pose.fromRecording.legs = 0;
  pose.fromRecording.arms[0] = pose.fromRecording.arms[1] = 0;
  return pose;
}

const DRAWN_APART = ["inHands", "onHead", "lowInHands", "blockOnShoulder", "blockInHands"];

export function walkPose(phase, amount, tool, time = 0, running = false) {
  stand();
  pose.time = time;
  pose.walk.phase = phase;
  pose.walk.amount = amount;
  pose.walk.running = running;
  step(phase, amount);
  pose.bend = 0.03 + 0.09 * amount;
  rememberLimbs();
  pose.apart = DRAWN_APART.includes(tool);
  if (onShoulder.includes(tool)) {
    carry(tool);
  } else if (tool === "seedBag") {
    // Sowing: a handful from the bag, then a wide throw.
    const cast = (1 + Math.sin(time * 0.9)) / 2;
    hold("seedBag", -0.075, 0.4, 0.075);
    handA.set(-0.1, 0.4, 0.09);
    handB.set(lerp(-0.02, 0.22, cast), lerp(0.43, 0.5, cast), lerp(0.13, 0.17, cast));
  } else if (tool === "plough") {
    // Leans on the handles behind the cows.
    pose.fists = true;
    pose.bend = 0.42;
    handA.set(-0.06, 0.33, 0.2);
    handB.set(0.06, 0.33, 0.2);
  } else if (tool === "haul" || tool === "push") {
    strain(tool, phase, amount, time);
  } else if (tool === "blockOnShoulder") {
    pose.fists = true;
    pose.bend = 0.12;
    handA.set(0.06, 0.6, 0.115);
    handB.set(0.185, 0.62, 0.07);
  } else if (tool === "lowInHands") {
    // It hangs from the arms and pulls the back round.
    pose.fists = true;
    pose.bend = 0.3;
    pose.nod = -0.2;
    handA.set(-0.085, 0.29, 0.19);
    handB.set(0.085, 0.29, 0.19);
  } else if (tool === "blockInHands") {
    pose.bend = 0.04;
    handA.set(-ROUND_A_BLOCK, 0.37, 0.2);
    handB.set(ROUND_A_BLOCK, 0.37, 0.2);
  } else if (tool === "inHands") {
    // Holds something in front of them with both hands.
    pose.bend = 0.06;
    handA.set(-0.075, 0.44, 0.19);
    handB.set(0.075, 0.44, 0.19);
  } else if (tool === "tongs") {
    jobs.carryTongs();
  } else if (tool === "chatting") {
    // Talks with one hand on the way.
    pose.twist += Math.sin(time * 0.3) * 0.18;
    pose.nod = Math.sin(time * 0.7) * 0.07;
    handB.set(0.14, 0.42 + Math.max(0, Math.sin(time * 0.8)) * 0.12, 0.15);
  } else if (tool === "laughing") {
    const shake = Math.sin(time * 4.4) * 0.016;
    pose.bend = -0.04 + shake;
    pose.nod = -0.26;
    handA.set(-0.045, 0.42 + shake * 0.5, 0.125);
  } else if (tool === "stick") {
    handB.set(0.15, 0.47, 0.13 + Math.sin(phase) * 0.03);
    hold("stick", 0.15, 0.4, handB.z - 0.014, 0, 1, 0.2);
  } else if (tool === "spear") {
    holdSpearAndShield(Math.abs(Math.sin(phase)) * 0.008 * amount);
  } else if (["hoe", "maul", "axe"].includes(tool)) {
    handB.set(0.1, 0.5, 0.13);
    hold(tool, 0.1, 0.51, 0.13, 0, 0.5, -0.87);
  } else if (tool) {
    holdInHand(tool, 1, Math.sin(phase) * 0.035 * amount);
  }
  findRecordedLimbs();
  return pose;
}

// The stone or grindstone somebody is working on, which stays on the ground when they stand up.
export function groundThing(current) {
  return current.things.slice(0, current.held).find((thing) => onTheGround.includes(thing.name));
}

const onTheGround = ["workedStone", "grindstone"];
export const staysOnTheGround = ({ name }) => onTheGround.includes(name);

const LIES_LONG =
  /^(hoe|maul|axe|adze|spear|stick|mallet|chisel|sickle|saw|plank|sheaf|flail|bow|pole|rope|tiedRoll|papyrusRolls|tongs)$|Bundle$/;
const AHEAD = 0.27;
/** Bends down in the middle of whatever somebody is doing, with what they hold: 0 is not at all, and 1 with it on the ground. */
export function bendDown(current, share) {
  const down = smooth(share);
  current.hip.y = lerp(current.hip.y, Math.min(current.hip.y, STANDING_HIP - 0.15), down);
  current.bend = lerp(current.bend, current.seated ? 0.5 : 0.88, down);
  current.twist *= 1 - down;
  current.hands.forEach((hand, side) => {
    hand.lerp(target.set(side ? 0.095 : -0.095, 0.12, AHEAD), down);
    current.fromRecording.arms[side] *= 1 - down;
  });
  current.elbowsOut *= 1 - down;
  current.things.slice(0, current.held).forEach((thing, index) => {
    if (staysOnTheGround(thing)) {
      return;
    }
    const isLong = LIES_LONG.test(thing.name);
    const high = thing.name === "waterYoke" ? 0.315 : isLong || thing.name === "shield" ? 0.03 : 0.065;
    thing.at.lerp(target.set((index % 2 ? -0.1 : 0.1) * Math.min(1, current.held - 1), high, AHEAD), down);
    if (isLong) {
      thing.direction.lerp(target.set(1, 0, 0.25 + index * 0.2), down);
    } else if (thing.name === "shield") {
      thing.direction.lerp(target.set(0, 0, 1), down);
    } else {
      thing.direction.lerp(target.set(0, 1, 0), down);
    }
  });
  return current;
}
// Which way an elbow points, also if nobody said so. As in body-poses.js.
const usualElbow = new Vector3();
const ownElbow = (elbow, side) =>
  elbow.lengthSq() ? elbow : usualElbow.set(side ? 0.75 : -0.75, -0.7, -0.5);
const before = {
  elbows: [new Vector3(), new Vector3()],
  places: Array.from({ length: 7 }, () => new Vector3()),
  things: Array.from({ length: 4 }, () => ({
    name: "",
    at: new Vector3(),
    direction: new Vector3(),
    thumb: 1,
    size: 1,
  })),
};

// Goes from the pose somebody has now to one of the watching poses. An amount of 1 is all the way there.
export const watchPose = (current, job, time, amount, tool) =>
  blendPose(
    current,
    () => {
      jobPose(onShoulder.includes(tool) || tool === "spear" ? "watch" : job, time);
      if (onShoulder.includes(tool)) {
        carry(tool);
      } else if (tool === "spear") {
        holdSpearAndShield();
      } else if (["hoe", "maul", "axe"].includes(tool)) {
        // Leaning on it, with the head on the ground.
        handA.set(-0.13, 0.4, 0.1);
        hold(tool, -0.13, tool === "hoe" ? 0.28 : 0.27, 0.11, 0, -1, 0.05, -1);
      } else if (tool) {
        holdInHand(tool, 0);
      }
      findRecordedLimbs();
    },
    amount,
  );

/** Goes from the pose somebody has now to the one that `next` puts them in. An amount of 1 is all the way there. */
export function blendPose(current, next, amount) {
  const joints = [pose.hip, ...pose.hands, ...pose.feet, ...pose.knees];
  joints.forEach((joint, index) => before.places[index].copy(joint));
  before.things.forEach((thing, index) => {
    const { name, at, direction } = current.things[index];
    thing.name = index < current.held ? name : "";
    thing.at.copy(at);
    thing.direction.copy(direction);
    thing.thumb = current.things[index].thumb;
    thing.size = current.things[index].size;
  });
  before.bend = current.bend;
  before.twist = current.twist;
  before.nod = current.nod;
  before.side = current.side;
  before.elbowsOut = current.elbowsOut;
  before.elbows.forEach((elbow, side) => elbow.copy(ownElbow(current.elbows[side], side)));
  before.usualBend = current.usualBend;
  before.usualTwist = current.usualTwist;
  before.legs = current.fromRecording.legs;
  before.arms = [...current.fromRecording.arms];
  const step = { ...current.walk };
  const wasSeated = current.seated;
  next();
  const walks = { ...pose.walk };
  joints.forEach((joint, index) => joint.lerpVectors(before.places[index], joint, amount));
  // A tool goes with the hand to its new place.
  for (const thing of pose.things.slice(0, pose.held)) {
    const same = before.things.find((one) => one.name === thing.name);
    if (same) {
      thing.at.lerpVectors(same.at, thing.at, amount);
      thing.direction.lerpVectors(same.direction, thing.direction, amount);
      thing.thumb = lerp(same.thumb, thing.thumb, amount);
    }
  }
  pose.bend = lerp(before.bend, pose.bend, amount);
  pose.twist = lerp(before.twist, pose.twist, amount);
  pose.nod = lerp(before.nod, pose.nod, amount);
  pose.side = lerp(before.side, pose.side, amount);
  pose.elbowsOut = lerp(before.elbowsOut, pose.elbowsOut, amount);
  if ([...before.elbows, ...pose.elbows].some((elbow) => elbow.lengthSq())) {
    pose.elbows.forEach((elbow, side) =>
      elbow.lerpVectors(before.elbows[side], ownElbow(elbow, side), amount),
    );
  }
  pose.usualBend = lerp(before.usualBend, pose.usualBend, amount);
  pose.usualTwist = lerp(before.usualTwist, pose.usualTwist, amount);
  const { fromRecording } = pose;
  fromRecording.legs = lerp(before.legs, fromRecording.legs, amount);
  before.arms.forEach((share, side) => {
    fromRecording.arms[side] = lerp(share, fromRecording.arms[side], amount);
  });
  Object.assign(
    pose.walk,
    walks.amount > step.amount
      ? { ...walks, amount: lerp(step.amount, walks.amount, amount) }
      : { ...step, amount: lerp(step.amount, walks.amount, amount) },
  );
  pose.seated = amount < 0.5 ? wasSeated : pose.seated;
  return pose;
}
