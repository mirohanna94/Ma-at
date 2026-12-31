// How people at the festival of drunkenness hold themselves: with a cup, a jar, a drum or a lamp, on the way down to the ground and
// up again. They are the poses of src/movement/poses.js with other hands. `age` is how long they have been at it, in seconds.
import { clamp, lerp } from "../lib/maths.js";
import { jobPose, walkPose } from "../movement/poses.js";
import { BEAT } from "./festival-script.js";
import { smooth } from "./way-of-a-guest.js";

function hands(pose, left, right) {
  [left, right].forEach((at, side) => {
    if (at) {
      pose.hands[side].set(...at);
      pose.fromRecording.arms[side] = 0;
    }
  });
  return pose;
}
function hold(pose, name, at, direction = [0, 1, 0], size = 1) {
  const thing = pose.things[pose.held++];
  thing.name = name;
  thing.at.set(...at);
  thing.direction.set(...direction);
  thing.thumb = 1;
  thing.size = size;
  return pose;
}
/** Up from one moment to the next, and down again between the other two. */
const there = (age, up, upUntil, down, downUntil) =>
  smooth((age - up) / (upUntil - up)) * (1 - smooth((age - down) / (downUntil - down)));

const stands = (clock) => jobPose("watch", clock);
const sits = (clock) => jobPose("sit", clock);

/** Where a hand holds a lamp, for the light that comes from it. */
export const LAMP_HELD = [0.075, 0.45, 0.19];
const LAMP_LOW = [0.05, 0.16, 0.36];
const LAMP_SITTING = [0.1, 0.05, 0.27];
const CUP_SITTING = [0.09, 0.2, 0.14];

const KEEPS = 6.8; // seconds from one mouthful to the next
export const DOWN_TO_THE_LAMP = [0, 0.45, 0.8, 1.2]; // and where the flame is passed on

function withDrum(pose, plays, age, walks) {
  const step = age / BEAT;
  const into = step % 1;
  // Two with the flat hand, and a quick one between.
  const strikes = plays ? Math.max(0, 1 - into * 3.2) + Math.max(0, 1 - Math.abs(into - 1) * 6) : 0;
  hands(
    pose,
    [-0.1, 0.45, 0.13],
    [lerp(0.13, 0.035, strikes), 0.5 + (1 - strikes) * 0.03, 0.2 - strikes * 0.015],
  );
  if (plays && !walks) {
    pose.hip.x = Math.sin(step * Math.PI) * 0.016;
    pose.twist = Math.sin(step * Math.PI) * 0.09;
    pose.nod = 0.05 + strikes * 0.05;
  }
  return hold(pose, "frameDrum", [-0.035, 0.48, 0.16], [-0.15, 1, 0.1]);
}
const inPalm = (pose, at) => hold(hands(pose, null, at), "lampInHand", at);
const withJar = (pose) =>
  hold(hands(pose, [-0.05, 0.33, 0.14], [0.055, 0.4, 0.14]), "beerJar", [0.005, 0.38, 0.15], [0, 1, 0.1]);

function withCup(pose, up, tips) {
  const at = [
    lerp(CUP_SITTING[0], 0, up),
    lerp(CUP_SITTING[1], 0.325, up) + tips * 0.025,
    lerp(CUP_SITTING[2], 0.06, up) - tips * 0.015 + up * (1 - up) * 0.12,
  ];
  hands(pose, [-0.09, 0.17, 0.1], at);
  return hold(pose, "cup", at, [0, lerp(1, 0.45, up) - tips * 0.35, -up * 0.75]);
}

const stoops = (pose, low) => {
  pose.hip.y -= low * 0.15;
  pose.bend = 0.05 + low * 0.95;
  return pose;
};

export const POSES = {
  sits,
  holdsLamp: (age, clock) => inPalm(stands(clock), LAMP_HELD),
  lights(age, clock) {
    const low = there(age, ...DOWN_TO_THE_LAMP);
    const pose = stoops(stands(clock), low * 0.95);
    pose.nod = low * -0.15;
    return inPalm(
      pose,
      LAMP_HELD.map((one, i) => lerp(one, LAMP_LOW[i], low)),
    );
  },
  sitsWithLamp: (age, clock) => inPalm(sits(clock), LAMP_SITTING),
  holdsDrum: (age, clock) => withDrum(stands(clock), false, age),
  drums: (age, clock) => withDrum(stands(clock), true, clock),
  holdsJar: (age, clock) => withJar(stands(clock)),
  holdsRattle: (age, clock) =>
    hold(hands(stands(clock), null, [0.12, 0.42, 0.13]), "sistrum", [0.12, 0.42, 0.13], [0, 1, 0.2]),
  shakesRattle(age, clock) {
    const shake = Math.sin(clock * 21) * smooth(age / 0.6);
    const pose = stands(clock);
    pose.bend = 0.3;
    pose.nod = 0.14;
    const at = [0.05 + shake * 0.022, 0.5, 0.25];
    return hold(hands(pose, [-0.1, 0.4, 0.1], at), "sistrum", at, [shake * 0.25, 1, 0.25]);
  },
  // Holds a cup out to be filled, and watches it.
  holdsOut(age, clock) {
    const pose = sits(clock);
    pose.bend = 0.24;
    pose.nod = 0.08;
    const at = [0.03, 0.25, 0.22];
    return hold(hands(pose, [-0.09, 0.17, 0.1], at), "cup", at);
  },
  // A mouthful now and then, with the head back for some of them, and no two after the same time.
  drinksUp(age, clock, seed) {
    const time = age + seed * 1.7 + 1;
    const mouthful = Math.floor(time / KEEPS);
    const late = (((mouthful * 7 + seed * 3) % 5) / 5) * 2.4;
    const into = (time % KEEPS) - late;
    const deep = (mouthful + seed) % 3 === 0 ? 1 : 0.35;
    const up = there(into, 0.3, 1.1, 2.6, 3.5);
    const tips = there(into, 1.2, 1.9, 2.3, 2.7) * deep;
    const pose = withCup(sits(clock), up, tips);
    pose.bend = 0.2 - tips * 0.12;
    pose.nod = -0.05 - tips * 0.35;
    pose.twist = Math.sin(clock * 0.21 + seed) * 0.2 * (1 - up);
    pose.side = Math.sin(clock * 0.5 + seed) * 0.05;
    return pose;
  },
  // Pours a cup full, slowly at the end, and not a drop beside it.
  pours(age, clock) {
    const pose = jobPose("pourBeer", clamp(0.1 + age * 0.12, 0.1, 0.85) * 14);
    return pose;
  },
  drinksFromJar(age, clock) {
    const up = there(age, 0.3, 1.2, 2.9, 3.7);
    const pose = stands(clock);
    pose.bend = 0.03 - up * 0.2;
    pose.nod = -up * 0.45;
    const y = lerp(0.38, 0.62, up);
    const z = lerp(0.15, 0.17, up);
    hands(pose, [-0.05, y - 0.03, z], [0.055, y + 0.02, z]);
    return hold(pose, "beerJar", [0.005, y, z], [0, lerp(1, 0.2, up), lerp(0.1, -1, up)]);
  },
  // On one foot and then the other, with the jar held up like a child.
  dancesWithJar(age, clock) {
    const pose = jobPose("dance", (clock / BEAT) * (Math.PI / 3));
    const lift = smooth(age / 0.8) * 0.2 + Math.abs(Math.sin((clock / BEAT) * (Math.PI / 2))) * 0.03;
    hands(pose, [-0.05, 0.35 + lift, 0.17], [0.055, 0.42 + lift, 0.17]);
    return hold(pose, "beerJar", [0.005, 0.4 + lift, 0.18], [Math.sin(clock * 1.7) * 0.2, 1, 0.1]);
  },
  sitsWithCloth(age, clock) {
    const pose = sits(clock);
    pose.nod = -0.05 + Math.sin(clock * 0.6) * 0.05;
    return hold(hands(pose, [-0.05, 0.17, 0.15], [0.05, 0.17, 0.15]), "foldedCloth", [0, 0.17, 0.17]);
  },
  // Bends over somebody who is asleep, and spreads a shawl. Where it goes is up to festival.js.
  covers(age, clock) {
    const low = there(age, 0.2, 1.2, 2.1, 3);
    const apart = smooth((age - 1.1) / 0.8);
    const pose = stoops(stands(clock), low);
    const at = [0, lerp(0.42, 0.13, low), lerp(0.18, 0.34, low)];
    hands(pose, [-0.05 - apart * low * 0.1, at[1], at[2]], [0.05 + apart * low * 0.1, at[1], at[2]]);
    return age < 1.2 ? hold(pose, "foldedCloth", at) : pose;
  },
  sitsAsleep(age, clock) {
    const pose = sits(clock);
    const breath = Math.sin(clock * 1.1) * 0.02;
    pose.bend = 0.62 + breath;
    pose.nod = 0.42;
    pose.side = 0.1;
    return hands(pose, [-0.05, 0.13, 0.13], [0.06, 0.12, 0.13]);
  },
  liesBack: (age, clock) => jobPose("lying", clock * 0.9),
  liesSide(age, clock) {
    const pose = jobPose("lying", clock * 0.7);
    pose.feet[0].set(-0.03, 0.1, 0.07);
    pose.feet[1].set(0.05, 0.05, 0.02);
    pose.bend = 0.28 + Math.sin(clock * 0.9) * 0.02;
    pose.nod = 0.2;
    return hands(pose, [-0.02, 0.56, 0.17], [0.06, 0.5, 0.19]);
  },
  // Comes up out of a deep sleep, and has to find out first where the head is.
  sitsUp(age, clock) {
    const pose = sits(clock);
    const rubs = there(age, 0.5, 1, 1.5, 1.9);
    pose.bend = 0.3 + rubs * 0.12;
    pose.nod = rubs * 0.2;
    const [y, z] = [lerp(0.16, 0.36, rubs), lerp(0.13, 0.115, rubs)];
    return hands(pose, [-0.05, y, z], [0.05, y + Math.sin(clock * 6) * 0.008 * rubs, z]);
  },
  clapsSitting(age, clock) {
    const pose = sits(clock);
    const into = (clock / BEAT / 2) % 1;
    const apart = Math.min(1, Math.min(into, 1 - into) * 3.4) ** 0.7;
    pose.nod = -0.12 + Math.sin((clock / BEAT) * Math.PI) * 0.05;
    pose.side = Math.sin((clock / BEAT / 2) * Math.PI) * 0.07;
    return hands(pose, [-0.018 - apart * 0.06, 0.29, 0.16], [0.018 + apart * 0.06, 0.3, 0.16]);
  },
  watchesSitting(age, clock) {
    const pose = sits(clock);
    pose.bend = 0.12;
    pose.nod = -0.2;
    return pose;
  },
  // The ground isn't where he left it.
  sways(age, clock) {
    const pose = stands(clock);
    const lost = Math.sin(age * 4.4) * 0.22;
    pose.side = lost;
    pose.bend = 0.12;
    pose.hip.x = -lost * 0.14;
    return hands(pose, [-0.24, 0.44 + lost * 0.3, 0.08], [0.24, 0.44 - lost * 0.3, 0.08]);
  },
  shoves(age, clock) {
    const push = there(age, 0.12, 0.34, 0.5, 1.1);
    const pose = stands(clock);
    pose.bend = 0.08 + push * 0.24;
    pose.hip.z = push * 0.04;
    pose.feet[0].set(-0.06, 0.03, 0.1 * push + 0.02);
    pose.fromRecording.legs = 0;
    const [y, z] = [lerp(0.46, 0.5, push), lerp(0.12, 0.27, push)];
    return hands(pose, [-0.075, y, z], [0.075, y, z]);
  },
  weepsStanding(age, clock) {
    const pose = stands(clock);
    const sob = Math.max(0, Math.sin(clock * 3.1)) * 0.03;
    pose.bend = 0.2 + sob;
    pose.nod = 0.3;
    return hands(pose, [-0.05, 0.53 + sob * 0.4, 0.15], [0.05, 0.53 + sob * 0.4, 0.15]);
  },
  setsDownJar(age, clock) {
    const low = there(age, 0, 0.6, 0.75, 1.25);
    const pose = stoops(stands(clock), low);
    if (age > 0.68) {
      return hands(pose, [-0.08, lerp(0.38, 0.14, low), 0.2], [0.08, lerp(0.4, 0.17, low), 0.2]);
    }
    const [y, z] = [lerp(0.38, 0.1, low), lerp(0.15, 0.27, low)];
    hands(pose, [-0.05, y - 0.03, z], [0.055, y + 0.03, z]);
    return hold(pose, "beerJar", [0.005, y, z], [0, 1, 0.1]);
  },
  turnsHim(age, clock) {
    const low = there(age, 0, 0.5, 1.4, 2);
    const pull = smooth((age - 0.45) / 0.8);
    const pose = stoops(stands(clock), low * 0.95);
    const z = lerp(0.16, 0.38 - pull * 0.1, low);
    const y = lerp(0.36, 0.1 + pull * 0.05, low);
    return hands(pose, [-0.09, y, z], [0.09, y, z]);
  },
  censes(age, clock) {
    const at = [0.07, 0.42 + Math.sin(clock * 1.3) * 0.02, 0.24];
    return hold(hands(stands(clock), [-0.11, 0.6, 0.18], at), "lampInHand", at, [0, 1, 0]);
  },
  carriesBehind: (age, clock) => hands(stands(clock), [-0.13, 0.3, -0.06], [0.13, 0.3, -0.06]),
  carriesLow: (age, clock) => hands(stands(clock), [-0.13, 0.3, 0.1], [0.13, 0.3, 0.1]),
};

/** Somebody who walks, with what they hold. `walked` is in their own size. */
const STEP = 0.093;
export function walks(holds, walked, going, clock) {
  const pose = walkPose(walked / STEP, going, undefined, clock);
  const swing = Math.sin(walked / STEP) * 0.01 * going;
  if (holds === "lamp") {
    // The other hand keeps the wind off it.
    hands(pose, [0.01, 0.47, 0.215], null);
    return inPalm(pose, LAMP_HELD);
  }
  if (holds === "jar") {
    return withJar(pose);
  }
  if (holds === "drum") {
    return withDrum(pose, true, clock, true);
  }
  if (holds === "cloth") {
    return hold(hands(pose, [-0.05, 0.42, 0.18], [0.05, 0.42, 0.18]), "foldedCloth", [0, 0.42, 0.18]);
  }
  if (holds === "rattle") {
    const at = [0.12, 0.5 + Math.sin(clock * 13) * 0.02, 0.17];
    return hold(hands(pose, null, at), "sistrum", at, [Math.sin(clock * 13) * 0.2, 1, 0.2]);
  }
  if (holds === "incense") {
    const at = [0.07, 0.42 + swing, 0.24];
    return hold(hands(pose, [-0.11, 0.6, 0.18], at), "lampInHand", at);
  }
  if (holds === "behind") {
    return hands(pose, [-0.13, 0.3 + swing, -0.06], [0.13, 0.3 + swing, -0.06]);
  }
  if (holds === "low") {
    return hands(pose, [-0.13, 0.3 + swing, 0.1], [0.13, 0.3 + swing, 0.1]);
  }
  return pose;
}
/** Under a pole of the shrine: `side` is the shoulder that it lies on. */
export function underThePole(side, walked, going, clock) {
  const pose = walkPose(walked / STEP, going, undefined, clock);
  const near = [side * 0.1, 0.57, 0.14];
  const down = [side * -0.12, 0.35, 0.03 + Math.sin(walked / STEP) * 0.08 * going];
  return side < 0 ? hands(pose, near, down) : hands(pose, down, near);
}
/** Round and round to the music, with the arms up. */
export function dancesRound(walked, going, clock) {
  const pose = walkPose(walked / STEP, going, undefined, clock);
  const sway = Math.sin((clock / BEAT) * (Math.PI / 2));
  const up = 0.35 + 0.65 * going;
  pose.side = sway * 0.12 * going;
  pose.nod = -0.1;
  return hands(
    pose,
    [-0.14 + sway * 0.04, lerp(0.4, 0.75 + sway * 0.03, up), 0.07],
    [0.14 + sway * 0.04, lerp(0.4, 0.75 - sway * 0.03, up), 0.07],
  );
}
