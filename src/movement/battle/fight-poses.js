// How bodies move in a fight. Each move goes through a few keys, and the body is somewhere between two of them.
// The numbers are in the person's own space, as in poses.js. The shield is on the first hand and the weapon in the second.
import { lerp } from "../../lib/maths.js";
import { hold, pose, smooth, stand, step } from "../poses.js";

// hip: height, forward. feet: across and forward, twice. a and b: the hands. to: which way the weapon points.
const key = (hip, bend, twist, nod, feet, a, b, to) => ({ hip, bend, twist, nod, feet, a, b, to });
const KEYS = {
  ready: key(
    [0.345, 0],
    0.16,
    -0.15,
    0,
    [-0.07, 0.12, 0.07, -0.1],
    [-0.07, 0.43, 0.17],
    [0.17, 0.55, -0.01],
    [0.12, 0.9, -0.3],
  ),
  // Over the head and down.
  high: key(
    [0.35, -0.04],
    -0.14,
    -0.6,
    0,
    [-0.07, 0.08, 0.08, -0.14],
    [-0.1, 0.42, 0.16],
    [0.15, 0.82, -0.12],
    [0.1, 0.45, -0.9],
  ),
  down: key(
    [0.3, 0.08],
    0.68,
    0.5,
    -0.25,
    [-0.06, 0.24, 0.08, -0.14],
    [-0.17, 0.4, 0],
    [0, 0.34, 0.34],
    [-0.1, -0.35, 1],
  ),
  // Round from the side.
  wide: key(
    [0.34, -0.02],
    0.05,
    -0.95,
    0,
    [-0.08, 0.06, 0.09, -0.12],
    [-0.12, 0.44, 0.14],
    [0.27, 0.58, -0.12],
    [0.75, 0.35, -0.6],
  ),
  across: key(
    [0.315, 0.06],
    0.3,
    0.9,
    -0.1,
    [-0.05, 0.22, 0.09, -0.12],
    [-0.2, 0.42, -0.02],
    [-0.1, 0.5, 0.27],
    [-0.95, 0.05, 0.4],
  ),
  // Straight in, with the whole body behind it.
  drawn: key(
    [0.33, -0.06],
    0.02,
    -0.75,
    0,
    [-0.07, 0.08, 0.08, -0.16],
    [-0.08, 0.46, 0.17],
    [0.17, 0.6, -0.2],
    [0, -0.02, 1],
  ),
  thrust: key(
    [0.29, 0.1],
    0.5,
    0.45,
    -0.3,
    [-0.05, 0.3, 0.07, -0.2],
    [-0.16, 0.42, 0.03],
    [0.07, 0.48, 0.32],
    [0, -0.06, 1],
  ),
  // With the shield, to knock somebody off their feet.
  shove: key(
    [0.31, 0.1],
    0.42,
    -0.35,
    -0.2,
    [-0.06, 0.26, 0.08, -0.18],
    [-0.02, 0.5, 0.3],
    [0.2, 0.5, -0.08],
    [0.15, 0.85, -0.5],
  ),
  block: key(
    [0.3, -0.05],
    -0.02,
    0.25,
    0.08,
    [-0.09, 0.1, 0.09, -0.15],
    [0, 0.63, 0.19],
    [0.19, 0.44, -0.06],
    [0.2, 0.9, -0.3],
  ),
  // Whatever comes down is caught over the head.
  raised: key(
    [0.29, -0.02],
    -0.08,
    0.2,
    -0.3,
    [-0.1, 0.12, 0.09, -0.16],
    [-0.02, 0.8, 0.13],
    [0.15, 0.74, 0.1],
    [-1, 0.18, 0.2],
  ),
  // Knocks a thrust out of the way with the shield, or with whatever is in the hand.
  aside: key(
    [0.32, 0.02],
    0.1,
    0.75,
    -0.05,
    [-0.1, 0.16, 0.08, -0.12],
    [0.13, 0.5, 0.27],
    [0.2, 0.56, 0.12],
    [-0.75, 0.6, 0.3],
  ),
  leansBack: key(
    [0.32, -0.13],
    -0.4,
    -0.25,
    0.15,
    [-0.08, 0.18, 0.1, -0.24],
    [-0.22, 0.52, 0.1],
    [0.24, 0.56, -0.08],
    [0.4, 0.8, -0.4],
  ),
  // Chest to chest, with a fist in the other one's clothes.
  grips: key(
    [0.31, 0.05],
    0.34,
    0.3,
    -0.15,
    [-0.09, 0.14, 0.09, -0.26],
    [-0.08, 0.62, 0.27],
    [0.13, 0.55, 0.22],
    [0.45, 0.85, -0.2],
  ),
  heaves: key(
    [0.27, 0.02],
    0.16,
    -0.4,
    -0.2,
    [-0.1, 0.2, 0.09, -0.2],
    [-0.1, 0.54, 0.26],
    [0.12, 0.66, 0.22],
    [0.6, 0.75, -0.1],
  ),
  leap: key(
    [0.42, 0.02],
    0.3,
    0.15,
    -0.25,
    [-0.07, 0.24, 0.08, -0.16],
    [-0.2, 0.68, 0.14],
    [0.2, 0.74, 0.1],
    [0.3, 0.9, -0.1],
  ),
  low: key(
    [0.23, -0.02],
    0.36,
    0.1,
    -0.35,
    [-0.08, 0.16, 0.07, -0.16],
    [-0.01, 0.4, 0.21],
    [0.17, 0.4, 0],
    [0, 0.14, 1],
  ),
  reel: key(
    [0.35, -0.07],
    -0.42,
    0.3,
    -0.3,
    [-0.1, 0.17, 0.1, -0.12],
    [-0.26, 0.66, 0.02],
    [0.27, 0.68, -0.02],
    [0.7, 0.7, -0.3],
  ),
  clutch: key(
    [0.3, 0],
    0.7,
    0.1,
    0.35,
    [-0.07, 0.05, 0.07, -0.06],
    [-0.02, 0.34, 0.13],
    [0.03, 0.33, 0.13],
    [0, 1, 0],
  ),
  throat: key(
    [0.34, -0.02],
    -0.1,
    0.15,
    -0.35,
    [-0.08, 0.08, 0.08, -0.08],
    [-0.02, 0.6, 0.09],
    [0.03, 0.6, 0.09],
    [0, 1, 0],
  ),
  knees: key(
    [0.2, -0.02],
    0.22,
    0.05,
    0.4,
    [-0.07, -0.18, 0.07, -0.2],
    [-0.12, 0.2, 0.07],
    [0.11, 0.18, 0.09],
    [0, 1, 0],
  ),
  begging: key(
    [0.2, -0.02],
    -0.1,
    0,
    -0.35,
    [-0.07, -0.18, 0.07, -0.2],
    [-0.17, 0.62, 0.17],
    [0.17, 0.62, 0.17],
    [0, 1, 0],
  ),
  crawl: key(
    [0.14, 0],
    1.25,
    0.1,
    -0.7,
    [-0.08, -0.2, 0.08, -0.3],
    [-0.1, 0.05, 0.36],
    [0.1, 0.05, 0.28],
    [0, 1, 0],
  ),
  sprawl: key(
    [0.38, 0],
    -0.05,
    0.2,
    0.1,
    [-0.13, 0.03, 0.12, -0.04],
    [-0.3, 0.6, 0.02],
    [0.25, 0.74, 0],
    [0, 1, 0],
  ),
  huddled: key(
    [0.31, 0.03],
    0.45,
    0.1,
    0.3,
    [-0.03, 0.18, 0.04, 0.08],
    [-0.05, 0.3, 0.14],
    [0.07, 0.36, 0.16],
    [0, 1, 0],
  ),
  cheer: key(
    [0.38, 0],
    -0.08,
    0.1,
    -0.3,
    [-0.08, 0.05, 0.08, -0.05],
    [-0.18, 0.62, 0.06],
    [0.17, 0.86, 0.04],
    [0.05, 1, 0],
  ),
  hail: key(
    [0.37, 0],
    -0.02,
    -0.1,
    -0.2,
    [-0.08, 0.05, 0.08, -0.05],
    [-0.1, 0.46, 0.16],
    [0.02, 0.5, 0.24],
    [0.5, 0.75, 0.3],
  ),
};

const mix = (one, other, share) => one.map((value, i) => lerp(value, other[i], share));

function between(from, to, share, weapon, shield) {
  const [one, other] = [KEYS[from], KEYS[to]];
  stand();
  const [hipY, hipZ] = mix(one.hip, other.hip, share);
  pose.hip.set(0, hipY, hipZ);
  for (const turn of ["bend", "twist", "nod"]) {
    pose[turn] = lerp(one[turn], other[turn], share);
  }
  const feet = mix(one.feet, other.feet, share);
  pose.feet[0].set(feet[0], 0.03, feet[1]);
  pose.feet[1].set(feet[2], 0.03, feet[3]);
  pose.hands[0].set(...mix(one.a, other.a, share));
  pose.hands[1].set(...mix(one.b, other.b, share));
  const { x, y, z } = pose.hands[1];
  if (weapon) {
    const [toX, toY, toZ] = mix(one.to, other.to, share);
    hold(weapon, x, y, z, toX, toY, toZ);
  }
  if (shield) {
    const hand = pose.hands[0];
    hold(shield, hand.x, hand.y + 0.02, hand.z + 0.03);
  }
  return pose;
}

// Goes through [when, key] pairs. A blow is quick, and everything else is smooth.
function through(steps, share, weapon, shield) {
  let i = 0;
  while (i < steps.length - 2 && share >= steps[i + 1][0]) {
    i++;
  }
  const [from, to] = [steps[i], steps[i + 1]];
  const part = (share - from[0]) / (to[0] - from[0]);
  return between(from[1], to[1], smooth(part), weapon, shield);
}

// When in a blow it lands, as a share of the whole blow.
export const LANDS = 0.46;

const BLOWS = {
  overhead: [
    [0, "ready"],
    [0.32, "high"],
    [LANDS, "down"],
    [0.62, "down"],
    [1, "ready"],
  ],
  sweep: [
    [0, "ready"],
    [0.3, "wide"],
    [LANDS + 0.04, "across"],
    [0.64, "across"],
    [1, "ready"],
  ],
  stab: [
    [0, "ready"],
    [0.3, "drawn"],
    [LANDS, "thrust"],
    [0.6, "thrust"],
    [1, "ready"],
  ],
  grapple: [
    [0, "ready"],
    [0.18, "grips"],
    [0.36, "heaves"],
    [0.52, "grips"],
    [0.68, "heaves"],
    [0.82, "shove"],
    [1, "ready"],
  ],
  ram: [
    [0, "ready"],
    [0.28, "low"],
    [LANDS, "shove"],
    [0.6, "shove"],
    [1, "ready"],
  ],
};
const ANSWERS = {
  raises: [
    [0, "ready"],
    [0.36, "raised"],
    [0.6, "raised"],
    [1, "ready"],
  ],
  aside: [
    [0, "ready"],
    [0.3, "block"],
    [LANDS + 0.02, "aside"],
    [0.66, "aside"],
    [1, "ready"],
  ],
  leansBack: [
    [0, "ready"],
    [LANDS - 0.04, "leansBack"],
    [0.6, "leansBack"],
    [1, "ready"],
  ],
  grapple: [
    [0, "ready"],
    [0.18, "heaves"],
    [0.36, "grips"],
    [0.52, "heaves"],
    [0.68, "grips"],
    [0.86, "reel"],
    [1, "ready"],
  ],
  duck: [
    [0, "ready"],
    [0.38, "low"],
    [0.62, "low"],
    [1, "ready"],
  ],
  givesWay: [
    [0, "ready"],
    [0.4, "block"],
    [LANDS + 0.08, "reel"],
    [1, "ready"],
  ],
};

export const blow = (kind, share, weapon, shield) => through(BLOWS[kind], share, weapon, shield);
export const answer = (kind, share, weapon, shield) => through(ANSWERS[kind], share, weapon, shield);
// Shifts from foot to foot and watches the other one.
export function onGuard(time, weapon, shield, kind = "ready") {
  const sway = (1 + Math.sin(time * 5)) / 2;
  return between(kind, kind === "ready" ? "block" : "ready", sway * 0.22, weapon, shield);
}
export const cheers = (time, weapon, shield) =>
  between("ready", "cheer", 0.55 + 0.45 * Math.sin(time * 7), weapon, shield);
// Beats on the shield with the weapon.
export const beatsShield = (time, weapon, shield) =>
  between("ready", "hail", Math.max(0, Math.sin(time * 9)) ** 0.5, weapon, shield);

// In the air between two roofs.
export const leaping = (share, weapon, shield) =>
  between("low", "leap", Math.sin(Math.PI * Math.min(1, share * 1.1)) ** 0.6, weapon, shield);

// Runs at somebody with the weapon up.
export function charging(phase, weapon, shield, high = true) {
  stand();
  step(phase, 1.55);
  pose.bend = 0.3;
  pose.nod = -0.25;
  const beat = Math.sin(phase) * 0.03;
  if (shield) {
    pose.hands[0].set(-0.08, 0.47 + beat, 0.17);
    hold(shield, -0.08, 0.49 + beat, 0.2);
  }
  if (weapon) {
    const [y, z] = high ? [0.76 + beat, 0.02] : [0.5 + beat, 0.02];
    pose.hands[1].set(0.17, y, z);
    if (high) {
      hold(weapon, 0.17, y, z, 0.1, 0.95, 0.05);
    } else {
      hold(weapon, 0.17, y, z, 0, 0.05, 1);
    }
  }
  return pose;
}

// Runs for their life, looking back now and then.
export function running(phase, back = 0) {
  stand();
  step(phase, 1.5);
  pose.bend = 0.26;
  pose.twist += back * 0.7;
  pose.nod = -0.1;
  return pose;
}

// Puts an arrow on the string, draws it to the ear and lets go at 0.7.
export function shooting(share, kneels) {
  const back = share < 0.7 ? smooth((share - 0.15) / 0.45) : 0;
  stand();
  pose.feet[0].set(-0.05, 0.03, 0.14);
  pose.feet[1].set(0.06, 0.03, kneels ? -0.2 : -0.1);
  pose.hip.set(0, kneels ? 0.22 : 0.36, 0);
  pose.bend = -0.04 - back * 0.06;
  pose.twist = -0.55;
  pose.nod = -0.12;
  const y = kneels ? 0.44 : 0.6;
  pose.hands[0].set(-0.03, y + 0.06, 0.27);
  pose.hands[1].set(0.05, y, lerp(0.22, -0.02, back));
  hold("bow", -0.03, y + 0.06, 0.27, 0, 1, -0.25);
  if (share < 0.7) {
    hold("arrow", 0.01, y + 0.03, lerp(0.3, 0.12, back), 0, 0.2, 1);
  }
  return pose;
}

const ease = (share) => 1 - (1 - Math.min(1, share)) ** 2;
const clampShare = (share) => Math.min(1, Math.max(0, share));

// Every way to go down. Each gives where the body is `t` seconds after the blow: `back` is away from whoever struck,
// `up` is off the ground, `pitch` is over backwards when it's below 0, and `lands` is when the ground is hit.
const QUARTER = Math.PI / 2;
const DEATHS = {
  // Off his feet and through the air.
  thrown: {
    lands: 0.62,
    at(t) {
      const share = clampShare(t / 0.62);
      const bounce = t > 0.62 ? Math.max(0, Math.sin(clampShare((t - 0.62) / 0.26) * Math.PI)) * 0.07 : 0;
      return {
        back: ease(t / 0.95) * 1.25,
        up: 0.42 * 4 * share * (1 - share) + bounce,
        pitch: -QUARTER * ease(share),
      };
    },
    pose: (t) =>
      through(
        [
          [0, "ready"],
          [0.12, "reel"],
          [0.7, "sprawl"],
          [1, "sprawl"],
        ],
        clampShare(t),
      ),
  },
  // Holds his belly, goes to his knees, and falls on his face.
  folds: {
    lands: 1.55,
    at: (t) => ({ back: ease(t / 0.4) * 0.12, up: 0, pitch: QUARTER * clampShare((t - 1.1) / 0.45) ** 2 }),
    pose: (t) =>
      through(
        [
          [0, "ready"],
          [0.14, "clutch"],
          [0.3, "clutch"],
          [0.46, "knees"],
          [0.66, "knees"],
          [0.9, "huddled"],
          [1, "huddled"],
        ],
        clampShare(t / 1.7),
      ),
  },
  // Struck from the side: goes round on one foot and down.
  spins: {
    lands: 0.8,
    at: (t) => ({
      back: ease(t / 0.8) * 0.45,
      up: 0,
      turn: 3.9 * ease(t / 0.75),
      pitch: QUARTER * clampShare((t - 0.3) / 0.5) ** 1.6,
    }),
    pose: (t) =>
      through(
        [
          [0, "ready"],
          [0.2, "reel"],
          [0.75, "sprawl"],
          [1, "sprawl"],
        ],
        clampShare(t / 0.95),
      ),
  },
  // Staggers backwards step by step and then sits down into it.
  staggers: {
    lands: 1.5,
    at: (t) => ({
      back: ease(t / 1.3) * 0.95,
      up: 0,
      sway: Math.sin(t * 9) * 0.07 * (1 - clampShare(t / 1.2)),
      pitch: -QUARTER * clampShare((t - 1) / 0.5) ** 2,
    }),
    pose: (t) =>
      through(
        [
          [0, "ready"],
          [0.1, "reel"],
          [0.3, "clutch"],
          [0.55, "reel"],
          [0.8, "throat"],
          [1, "sprawl"],
        ],
        clampShare(t / 1.5),
      ),
  },
  // An arrow in the throat: a moment upright, and then straight over like a tree.
  topples: {
    lands: 1.05,
    at: (t) => ({ back: ease(t / 0.3) * 0.08, up: 0, pitch: -QUARTER * clampShare((t - 0.45) / 0.6) ** 2.2 }),
    pose: (t) =>
      through(
        [
          [0, "ready"],
          [0.15, "throat"],
          [0.6, "throat"],
          [1, "sprawl"],
        ],
        clampShare(t / 1.1),
      ),
  },
  // Shot while running: over his own feet, and along the ground.
  tumbles: {
    lands: 0.42,
    at(t) {
      const share = clampShare(t / 0.42);
      return { back: -ease(t / 0.9) * 1.35, up: 0.2 * 4 * share * (1 - share), pitch: QUARTER * ease(share) };
    },
    pose: (t) =>
      through(
        [
          [0, "ready"],
          [0.2, "clutch"],
          [0.6, "sprawl"],
          [1, "sprawl"],
        ],
        clampShare(t / 0.7),
      ),
  },
  // Head over heels.
  somersaults: {
    lands: 0.75,
    at(t) {
      const share = clampShare(t / 0.75);
      return {
        back: -ease(t / 1.1) * 1.5,
        up: 0.36 * 4 * share * (1 - share),
        pitch: (QUARTER + Math.PI) * share,
      };
    },
    pose: (t) =>
      through(
        [
          [0, "ready"],
          [0.25, "huddled"],
          [0.7, "huddled"],
          [1, "sprawl"],
        ],
        clampShare(t / 0.85),
      ),
  },
  // Down but not dead: drags himself away, and then lies still.
  crawls: {
    lands: 0.6,
    at: (t) => ({
      back: ease(t / 0.3) * 0.15 + clampShare((t - 0.9) / 2.2) * 0.55,
      up: 0,
      turn: Math.PI * clampShare(t / 0.6),
      pitch: 0,
      drop: clampShare((t - 3) / 0.5),
    }),
    pose(t) {
      const down = through(
        [
          [0, "ready"],
          [0.35, "clutch"],
          [0.8, "crawl"],
          [1, "crawl"],
        ],
        clampShare(t / 0.7),
      );
      if (t > 0.7 && t < 3.1) {
        const reach = Math.sin((t - 0.7) * 6) * 0.09;
        down.hands[0].z += reach;
        down.hands[1].z -= reach;
        down.feet[0].z -= reach * 0.6;
        down.feet[1].z += reach * 0.6;
      }
      return down;
    },
  },
  // On his knees with his hands up, until the second blow.
  begs: {
    lands: 1.75,
    at: (t) => ({
      back: ease(t / 0.4) * 0.2 + ease((t - 1.35) / 0.4) * (t > 1.35 ? 0.35 : 0),
      up: 0,
      pitch: -QUARTER * clampShare((t - 1.35) / 0.4) ** 1.4,
    }),
    pose: (t) =>
      through(
        [
          [0, "ready"],
          [0.2, "knees"],
          [0.36, "begging"],
          [0.74, "begging"],
          [0.85, "reel"],
          [1, "sprawl"],
        ],
        clampShare(t / 1.8),
      ),
  },
};
export const DEATH_KINDS = Object.keys(DEATHS);
export const landsAfter = (kind) => DEATHS[kind].lands;
export const fallAt = (kind, t) => ({
  back: 0,
  up: 0,
  turn: 0,
  pitch: 0,
  sway: 0,
  drop: 0,
  ...DEATHS[kind].at(Math.max(0, t)),
});
export const fallPose = (kind, t) => DEATHS[kind].pose(Math.max(0, t));
