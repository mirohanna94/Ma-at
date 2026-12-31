// How people move at the old crafts, after the painted workshops (ideas/how-crafts-were-done): weaving, spinning, pulling flax,
// smithing with a stone in the fist, and pounding. They are added to the other work in poses.js, which says what a pose is.
// Where two people work together, or a thing lies in front of them, the scene asks here where the hands are.
import { clamp, lerp } from "../lib/maths.js";

export const THREAD_LONG = 0.3; // how long the model of a thread is, which is made larger or smaller to fit

const ANKLE = 0.03;
const TURN = Math.PI * 2;

const smooth = (amount) => {
  const share = clamp(amount, 0, 1);
  return share * share * (3 - 2 * share);
};
const between = (share, from, to) => smooth((share - from) / (to - from));
// Up from `from`, there from `there`, and back again between `leaves` and `to`.
const during = (share, from, there, leaves, to) =>
  between(share, from, there) * (1 - between(share, leaves, to));
const roundOf = (time, lasts) => {
  const round = Math.floor(time / lasts);
  return { round, share: time / lasts - round };
};

// ---- Weaving. The thread goes across, is beaten down, the gap is changed, and it comes back. In beats, three to a second ----

const A_THREAD = 21;
const HANDS_OVER = 0.2;
const BEATS_FROM = 0.42;
const BEATS_UNTIL = 0.84;
const BLOWS = 2;
const REACHES_OVER = 0.35;

// How far the beater has come to the cloth, from 0 to 1.
function beaten(share) {
  const now = (share - BEATS_FROM) / (BEATS_UNTIL - BEATS_FROM);
  if (now <= 0 || now >= 1) {
    return 0;
  }
  const blow = (now * BLOWS) % 1;
  return blow < 0.38 ? smooth(blow / 0.38) ** 2 : 1 - smooth((blow - 0.38) / 0.62);
}
/** Where the beater is on a ground loom, measured from its middle towards the threads that aren't woven yet. */
export const beaterAt = (time, cloth) => lerp(0.24, cloth + 0.012, beaten(roundOf(time, A_THREAD).share));
/** How far from the middle of the ground loom each of the two sits. */
export const LOOM_SEAT = REACHES_OVER + 0.01;

// ---- Smithing ----

// The tongs, in the space of whoever holds them: where the hand is, and which way they point from there to the piece.
const TONGS_REACH = 0.2;
export const TONGS_SIZE = 0.85; // so that they end inside the edge of the piece
const holds = (hand, way) => ({ hand, way });
const CARRIED = holds([-0.06, 0.41, 0.19], [0.05, -0.06, 0.18]);
const LYING = holds([-0.03, 0.055, 0.18], [0.03, 0.01, 0.19]);
const AT_MOULD = holds([-0.03, 0.17, 0.215], [0.03, -0.1, 0.16]);
const LAID = holds([-0.04, 0.335, 0.225], [0.04, -0.085, 0.175]);
const AT_REST = holds([-0.1, 0.36, 0.13], [0.03, 0.03, 0.19]);
const ON_ANVIL = holds([-0.06, 0.335, 0.145], [0.06, -0.085, 0.175]);
const AT_COALS = holds([-0.23, 0.28, 0.06], [-0.14, -0.14, -0.03]);
function goes(from, to, share, lift = 0) {
  const up = Math.sin(share * Math.PI) * lift;
  const way = from.way.map((one, i) => lerp(one, to.way[i], share));
  const long = Math.hypot(...way);
  return holds(
    from.hand.map((one, i) => lerp(one, to.hand[i], share) + (i === 1 ? up : 0)),
    way.map((one) => (one / long) * TONGS_REACH),
  );
}
export const REHEATS = { out: 0.24, back: 0.78 }; // the parts of heatPiece after which the piece is on the coals, and off them
export const piecesWay = (share) => during(share, 0.04, REHEATS.out, REHEATS.back, 0.98);
export const TONGS = { taken: 0.35, closed: 0.55, laid: 0.5 }; // the parts of a movement
const TONGS_IN = {
  // Picks the tongs up from the ground, takes the piece out of the mould, and stands up with it.
  tongsLift: (share) =>
    share < TONGS.taken
      ? goes(CARRIED, LYING, between(share, 0, TONGS.taken))
      : share < TONGS.closed
        ? goes(LYING, AT_MOULD, between(share, TONGS.taken, TONGS.closed))
        : goes(AT_MOULD, CARRIED, between(share, TONGS.closed, 1)),
  carries: () => CARRIED,
  tongsLay: (share) => goes(CARRIED, LAID, during(share, 0, TONGS.laid - 0.04, TONGS.laid + 0.08, 1)),
  reachStone: (share) => goes(AT_REST, ON_ANVIL, between(share, 0.55, 0.95)),
  hammerSitting: () => ON_ANVIL,
  heatPiece: (share) => goes(ON_ANVIL, AT_COALS, piecesWay(share), 0.09),
};
/** Where the piece is that the tongs hold, in the space of whoever holds it. `share` of a movement goes from 0 to 1. */
export function inTheTongs(job, share = 0) {
  const { hand, way } = goes(TONGS_IN[job](share), CARRIED, 0);
  return hand.map((one, i) => one + way[i]);
}

const A_BREATH = 11; // beats
/** How hard the goldsmith blows, from 0 to 1. */
export function blowsHard(time) {
  const { round, share } = roundOf(time, A_BREATH);
  return round % 5 === 4 ? 0 : during(share, 0.3, 0.42, 0.82, 0.95);
}

// ---- Pulling flax, once through ----

export const PULL_TAKES = 2.4; // seconds
export const FLAX_COMES_FREE = 0.5;

export const CRAFT_JOBS = (body) => {
  const { pose, hold, kneel, brace, strike, unlike } = body;
  const [handA, handB] = pose.hands;
  const [footA, footB] = pose.feet;
  const [kneeA, kneeB] = pose.knees;

  // On a low stool, with the knees up and apart.
  function onStool() {
    pose.seated = true;
    pose.hip.set(0, 0.185, -0.05);
    footA.set(-0.1, ANKLE, 0.16);
    footB.set(0.1, ANKLE, 0.16);
    kneeA.set(-0.35, 1, 0.55);
    kneeB.set(0.35, 1, 0.55);
  }
  // A thread, or a cord, from one place to another.
  function line(name, [x, y, z], [toX, toY, toZ]) {
    const long = Math.hypot(toX - x, toY - y, toZ - z);
    hold(name, x, y, z, toX - x, toY - y, toZ - z).size = long / THREAD_LONG;
  }

  // One of the two at a ground loom. `cloth` is 1 if the finished cloth is on the side of their x, and -1 on the other.
  function weaveAcross(time, cloth) {
    const { round, share } = roundOf(time, A_THREAD);
    const gives = ((round % 2) + 2) % 2 === 0;
    kneel();
    footA.set(-0.12, ANKLE, 0.06);
    footB.set(0.12, ANKLE, 0.06);
    kneeA.set(-0.6, 1, 0.5);
    kneeB.set(0.6, 1, 0.5);
    pose.hip.set(0, 0.11, -0.08);
    // Whoever has the thread leans over with it, and the other one comes to meet the hand.
    const over = gives ? during(share, 0.04, 0.16, 0.24, 0.36) : during(share, 0.06, 0.17, 0.23, 0.38);
    const beating = during(share, BEATS_FROM - 0.06, BEATS_FROM, BEATS_UNTIL, BEATS_UNTIL + 0.06);
    const lifts = during(share, 0.88, 0.93, 0.95, 1);
    const blow = beaten(share);
    const beater = -cloth * (lerp(0.24, -0.02, blow) - 0.05);
    pose.bend = 0.62 + over * 0.45 + beating * 0.14;
    pose.nod = -0.12 + Math.sin(time * 0.21) * 0.04 - during(share, 0.36, 0.4, 0.42, 0.46) * 0.16;
    pose.twist = beating * -beater * 0.5;
    const near = cloth > 0 ? handA : handB; // the one on the side of the loose threads has the beater
    const far = cloth > 0 ? handB : handA;
    const side = cloth > 0 ? -1 : 1;
    near.set(side * 0.09, 0.15, 0.2);
    near.lerp({ x: beater, y: 0.135, z: 0.2 }, beating);
    near.y += lifts * 0.05;
    far.set(-side * 0.1, 0.16, 0.17);
    far.lerp({ x: 0, y: 0.15, z: REACHES_OVER }, over);
    far.y += during(share, 0.88, 0.93, 0.95, 1) * 0.05;
    const mine = gives ? share < HANDS_OVER : share >= HANDS_OVER;
    if (mine) {
      hold("threadBall", far.x, far.y - 0.012, far.z + 0.012, 0, 1, 0);
    }
  }

  // The palm is over the stone, with the thumb towards the other hand.
  function stoneInFist(name = "handStone") {
    hold(name, handB.x, handB.y, handB.z, -1, 0, 0.35).palm = 1;
  }
  function withTongs(job, share = 0, name = "tongs") {
    const { hand, way } = TONGS_IN[job](share);
    handA.set(...hand);
    pose.elbows[0].set(-1, -0.35, -0.15);
    hold(name, ...hand, ...way).size = TONGS_SIZE;
    pose.apart = true; // the piece in them is drawn by smiths.js
  }

  function hammer(time) {
    const blows = time * 1.35;
    const down = strike(blows);
    const lift = 0.05 * unlike(blows, 5);
    pose.bend = lerp(0.24, 0.4, down);
    pose.twist = lerp(0.2, -0.08, down);
    pose.nod = 0.16;
    handB.set(
      lerp(0.18, 0.0, down) + unlike(blows, 6) * 0.012,
      lerp(0.47 + lift, 0.3, down),
      lerp(0.21, 0.31, down),
    );
    stoneInFist();
  }

  return {
    // ---- Linen ----
    // Takes hold of an armful low down, tugs twice, and it comes out of the ground with its roots. Then the soil is shaken off.
    // `time` goes from 0 to 100, and at the end they stand with the armful in front of them.
    pullUp(time) {
      pose.fists = true;
      const share = clamp(time / 100, 0, 1);
      const down = between(share, 0, 0.22);
      const tugs = during(share, 0.24, 0.31, 0.32, 0.38) * 0.5 + between(share, 0.4, FLAX_COMES_FREE + 0.03);
      const up = between(share, FLAX_COMES_FREE - 0.02, 0.72);
      const shakes = Math.sin((share - 0.7) * 95) * during(share, 0.68, 0.74, 0.84, 0.92) * 0.022;
      brace(0.09 * down * (1 - between(share, 0.85, 1)));
      pose.hip.set(0, 0.38 - down * 0.1 * (1 - up) - tugs * 0.004, -0.075 * tugs * (1 - up * 0.8));
      pose.bend = lerp(0.03, lerp(1.2, 0.12, up), down) - tugs * 0.1 * (1 - up);
      pose.nod = -0.12 * down * (1 - up) + up * 0.1;
      const y = lerp(0.36, lerp(0.15 + tugs * 0.035, 0.44, up), down) + shakes;
      const z = lerp(0.12, lerp(0.29 - tugs * 0.045, 0.19, up), down);
      handA.set(lerp(-0.12, -0.022, down), y - 0.028, z);
      handB.set(lerp(0.12, 0.022, down), y + 0.03, z);
      if (share > FLAX_COMES_FREE) {
        const lean = up * (1 - between(share, 0.85, 1)) * 0.35;
        hold("flaxPulled", 0, y, z + 0.012, lean + shakes * 5, 1, 0.1);
      }
    },
    // Kneels and rolls the ends of two strips together on the bare thigh, then draws the new piece out.
    joinThread(time) {
      const { share } = roundOf(time, 25);
      const rolls = during(share, 0.06, 0.12, 0.52, 0.58);
      const palm = Math.sin(((share - 0.06) / 0.46) * TURN * 3);
      const draws = during(share, 0.58, 0.74, 0.84, 1);
      pose.seated = true;
      pose.hip.set(0, 0.12, -0.1);
      footA.set(-0.05, ANKLE, -0.17);
      footB.set(0.05, ANKLE, -0.17);
      kneeA.set(-0.22, 0.1, 1);
      kneeB.set(0.22, 0.1, 1);
      pose.bend = 0.42 - draws * 0.14;
      pose.nod = 0.02 - draws * 0.1;
      pose.twist = -rolls * 0.08 + draws * 0.18;
      handA.set(-0.085, 0.195, 0.09).lerp({ x: -0.085, y: 0.188, z: 0.115 + palm * 0.055 }, rolls);
      handB.set(0.06, 0.24, 0.17).lerp({ x: 0.21, y: 0.33, z: 0.18 }, draws);
      line("thread", [handA.x, handA.y - 0.005, handA.z + 0.02], [handB.x, handB.y, handB.z]);
      line("thread", [handA.x, handA.y - 0.005, handA.z], [-0.23, 0.05, 0.12]);
    },
    // Threads come up out of two pots, over a raised hand and down to the spindle, which is set going and sinks as it turns.
    // The pots stand at SPINNING_POTS.
    spin(time) {
      const { share } = roundOf(time, 30);
      const flick = during(share, 0.02, 0.07, 0.08, 0.13);
      const sinks = share < 0.72 ? smooth((share - 0.06) / 0.66) : 1 - between(share, 0.76, 0.97);
      const winds = during(share, 0.68, 0.76, 0.96, 1);
      const turns = share > 0.07 && share < 0.74 ? 1 : 0.15;
      pose.twist = 0.06 + Math.sin(time * 0.2) * 0.03;
      pose.nod = 0.06 + sinks * 0.14;
      pose.bend = 0.04 + winds * (0.12 + sinks * 0.42);
      pose.hip.y -= winds * sinks * 0.03;
      pose.side = -0.03;
      handB.set(0.19, 0.64 + Math.sin(time * 0.42) * 0.006 - winds * 0.03, 0.2);
      const top = [0.07 + Math.sin(time * 2.1) * 0.004 * turns, lerp(0.44, 0.3, sinks), 0.2];
      handA.set(-0.09, 0.4, 0.14);
      handA.lerp(
        { x: 0.03 + between(share, 0.05, 0.09) * 0.04, y: top[1] - 0.02, z: 0.18 },
        Math.max(flick, winds),
      );
      const wobble = 0.09 * turns;
      hold("spindle", ...top, Math.sin(time * 5.1) * wobble, 1, Math.cos(time * 5.1) * wobble);
      const over = [handB.x, handB.y + 0.02, handB.z + 0.01];
      line("thread", top, over);
      for (const [x, z] of SPINNING_POTS) {
        line("thread", [x, 0.13, z], over);
      }
    },
    // At the ground loom, with the finished cloth on one side or the other.
    weaveAcross: (time) => weaveAcross(time, 1),
    weaveAcrossOpposite: (time) => weaveAcross(time + A_THREAD, -1),
    // On a stool in front of an upright loom. The ball goes from side to side, and the stick beats downwards.
    weaveUpright(time) {
      const { round, share } = roundOf(time, A_THREAD);
      const way = ((round % 2) + 2) % 2 ? -1 : 1;
      const passes = between(share, 0.06, 0.34);
      const blow = beaten(share);
      const beating = during(share, BEATS_FROM - 0.05, BEATS_FROM, BEATS_UNTIL, BEATS_UNTIL + 0.05);
      const lifts = during(share, 0.88, 0.93, 0.95, 1);
      onStool();
      const ballX = lerp(-0.1 * way, 0.1 * way, passes) - 0.06;
      pose.bend = 0.2 + beating * 0.07 + blow * 0.08 - lifts * 0.04;
      pose.twist = ballX * -0.5 * (1 - beating) + beating * 0.1;
      pose.nod = 0.03 + blow * 0.08;
      const threads = during(share, 0.02, 0.07, 0.33, 0.4);
      handA.set(ballX, lerp(0.33, 0.44, threads) + lifts * 0.09, lerp(0.17, 0.22, Math.max(threads, lifts)));
      hold("threadBall", handA.x, handA.y - 0.01, handA.z + 0.014, 0, 1, 0);
      handB.set(0.17, 0.27, 0.18);
      handB.lerp({ x: 0.17, y: lerp(0.525, 0.435, blow), z: 0.215 }, beating);
      hold("beater", handB.x, handB.y, handB.z, -1, lerp(0.5, 0.02, beating), lerp(-0.12, 0.02, beating));
    },
    // Sits with a long stalk from the foot up past the shoulder, and pulls the peel down off it.
    stripStalk(time) {
      const { share } = roundOf(time, 13);
      const pulls = share < 0.62 ? smooth(share / 0.62) : 1 - smooth((share - 0.62) / 0.38);
      const off = share > 0.62 ? 1 : 0;
      pose.seated = true;
      pose.hip.set(0, 0.06, -0.08);
      footA.set(-0.09, ANKLE, 0.15);
      footB.set(0.09, ANKLE, 0.13);
      kneeA.set(-0.3, 1, 0.4);
      kneeB.set(0.3, 1, 0.4);
      pose.bend = 0.3 + pulls * 0.14;
      pose.nod = 0.02;
      pose.twist = 0.1 - pulls * 0.12;
      const [bottom, top] = [
        [-0.03, 0.05, 0.27],
        [0.12, 0.56, 0.13],
      ];
      const on = (far) => bottom.map((one, i) => lerp(one, top[i], far));
      handB.set(...on(0.74));
      const [x, y, z] = on(lerp(0.6, 0.2, pulls));
      handA.set(x - off * 0.045 * Math.sin(pulls * Math.PI), y, z + off * 0.03 * Math.sin(pulls * Math.PI));
      const middle = on(0.5);
      hold("stalk", ...middle, ...bottom.map((one, i) => top[i] - one));
    },
    // ---- Metal ----
    // On a stool at the anvil: a stone in the fist, and tongs in the other hand.
    hammerSitting(time) {
      onStool();
      hammer(time);
      withTongs("hammerSitting");
    },
    // The same without a stool and tongs, for gold leaf on a low block, and for children.
    hammerOnGround(time) {
      pose.seated = true;
      pose.hip.set(0, 0.06, -0.08);
      footA.set(-0.12, ANKLE, 0.13);
      footB.set(0.12, ANKLE, 0.13);
      kneeA.set(-0.45, 1, 0.4);
      kneeB.set(0.45, 1, 0.4);
      const down = strike(time * 1.35);
      pose.bend = lerp(0.36, 0.55, down);
      pose.nod = 0.05;
      pose.twist = lerp(0.14, -0.06, down);
      handA.set(-0.075, 0.13, 0.24);
      handB.set(lerp(0.14, 0.01, down), lerp(0.37, 0.16, down), lerp(0.13, 0.27, down));
      stoneInFist();
    },
    // Puts the piece on the coals beside the stool, waits until it glows, and brings it back. `time` goes from 0 to 100.
    heatPiece(time) {
      const share = clamp(time / 100, 0, 1);
      const out = piecesWay(share);
      onStool();
      pose.bend = 0.3 + out * 0.08;
      pose.side = -out * 0.1;
      pose.twist = -out * 0.5;
      pose.look = -out * 0.35;
      pose.nod = 0.14;
      withTongs("heatPiece", share);
      handB.set(0.1, 0.27, 0.14);
      stoneInFist();
    },
    // Bends down to the mould, or over the anvil. `time` goes from 0 to 100, and back when the tongs are put down again.
    tongsLift(time) {
      const share = clamp(time / 100, 0, 1);
      const low = between(share, 0, TONGS.taken) * (1 - between(share, TONGS.taken, 1) ** 1.4);
      brace(0.05 * low);
      pose.hip.y -= low * 0.14;
      pose.bend = 0.06 + low * 1.08;
      handB.set(0.12, lerp(0.38, 0.24, low), lerp(0.06, 0.16, low));
      withTongs("tongsLift", share, share < TONGS.taken ? "heldElsewhere" : "tongs");
    },
    carryTongs: () => withTongs("carries"),
    tongsLay(time) {
      const share = clamp(time / 100, 0, 1);
      const low = during(share, 0, TONGS.laid, TONGS.laid + 0.08, 1);
      brace(0.03 * low);
      pose.bend = 0.06 + low * 0.3;
      handB.set(0.12, 0.38, 0.06);
      withTongs("tongsLay", share);
    },
    // Picks the stone up from beside the stool, or lays it down there. `time` goes from 0 to 100, or back.
    reachStone(time) {
      const share = clamp(time / 100, 0, 1);
      const low = Math.sin(smooth(share) * Math.PI);
      onStool();
      pose.bend = 0.24 + low * 0.72;
      pose.side = low * 0.16;
      pose.nod = 0.05;
      withTongs("reachStone", share);
      handB.set(lerp(0.1, STONE_LIES[0], low), lerp(0.27, 0.1, low), lerp(0.14, STONE_LIES[1], low));
      stoneInFist(share > 0.5 ? "handStone" : "emptyPalm");
    },
    // The goldsmith at the small fire: a reed at the lips, and the piece in the tongs. After every few breaths comes a look at it.
    blowPipe(time) {
      const { round, share } = roundOf(time, A_BREATH);
      const looks = round % 5 === 4 ? during(share, 0.05, 0.3, 0.75, 1) : 0;
      const breath = round % 5 === 4 ? 0 : during(share, 0.02, 0.24, 0.32, 0.9);
      onStool();
      pose.bend = 0.36 - breath * 0.05 - looks * 0.1;
      pose.nod = 0.12 + looks * 0.05;
      const mouth = PIPE.mouth.map(
        (one, i) => one + breath * [-0.004, 0.012, -0.02][i] + looks * [-0.05, -0.09, 0.05][i],
      );
      const way = [looks * -0.2, PIPE.tip[1] - PIPE.mouth[1], PIPE.tip[2] - PIPE.mouth[2]];
      hold("blowpipe", ...mouth, ...way);
      const long = Math.hypot(...way);
      handA.set(...mouth.map((one, i) => one + (way[i] / long) * 0.085));
      const turns = Math.sin(time * 0.3) * 0.02;
      handB.set(0.13, 0.31 + looks * 0.1, 0.2 - looks * 0.03);
      const tongs = [-0.11 + turns, -0.05 + looks * 0.09, 0.15];
      const far = 0.25 / Math.hypot(...tongs);
      hold("tongs", handB.x, handB.y, handB.z, ...tongs);
      const [x, y, z] = tongs.map((one) => one * far);
      hold("goldBead", handB.x + x, handB.y + y, handB.z + z, 0, 1, 0);
    },
    // ---- Stone and grain ----
    // Granite: a round stone in both hands, dropped more than swung, over and over.
    poundStone(time) {
      const down = strike(time * 1.15);
      const x = unlike(time * 1.15, 7) * 0.05;
      brace(0.09);
      pose.hip.set(x * 0.3, lerp(0.365, 0.325, down), lerp(-0.03, 0.0, down));
      pose.bend = lerp(0.3, 0.74, down);
      pose.nod = lerp(0.05, -0.12, down);
      const [y, z] = [lerp(0.52 + unlike(time * 1.15, 8) * 0.03, 0.3, down), lerp(0.17, 0.33, down)];
      handA.set(x - 0.058, y, z);
      handB.set(x + 0.058, y, z);
      hold("poundingStone", x, y, z, 0, 1, 0);
    },
    // And afterwards it's rubbed smooth with a stone and wet sand.
    rubStone(time) {
      brace(0.07);
      pose.hip.set(0, 0.345, -0.02);
      const [x, y] = [Math.sin(time * 0.95) * 0.06, 0.37 + Math.cos(time * 0.95) * 0.04];
      pose.bend = 0.74 + Math.cos(time * 0.95) * 0.03;
      pose.twist = -x * 0.9;
      pose.nod = -0.05;
      handA.set(x - 0.045, y + 0.01, 0.32);
      handB.set(x + 0.045, y, 0.32);
      hold("rubbingStone", x, y, 0.335, 0, 1, 0);
    },
    // With a long pole in a mortar. Two of them do it by turns, half a stroke apart.
    poundGrain(time) {
      const down = strike(time);
      brace(0.06);
      pose.hip.set(0, lerp(0.378, 0.35, down), -0.02);
      pose.bend = lerp(0.06, 0.34, down);
      pose.nod = lerp(0, 0.06, down);
      const y = lerp(0.72, 0.5, down);
      const z = MORTAR_AWAY - 0.03;
      handA.set(-0.018, y + 0.02, z - 0.03);
      handB.set(0.018, y - 0.13, z - 0.03);
      hold("pestle", 0, y + 0.02, z - 0.02, 0, 1, -0.04);
    },
  };
};

export const SPINNING_POTS = [
  [0.27, 0.03],
  [0.34, 0.2],
];
export const STONE_LIES = [0.18, 0.13];
export const MORTAR_AWAY = 0.27;
// The reed goes from the lips to the edge of the fire.
const PIPE = { mouth: [-0.022, 0.45, 0.118], tip: [0, 0.283, 0.31] };
export const alternates = Math.PI; // how much later the second one at the mortar strikes
