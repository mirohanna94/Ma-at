// The woodcutters' timber at a dying mine (src/mines/props.js). Donkeys bring it up the road from the river, it's laid down in front
// of the shaft, and two people set it up: four posts, two beams across them and a roof of planks. What is left over stays there.
import { groundHeight } from "../art/ground.js";
import { lyingStill, putThing } from "../art/river-life-models.js";
import { clamp } from "../lib/maths.js";
import { SEAMS, SHAFTS } from "../map/mine-spots.js";
import { minesNow, PLACE_OF } from "../mines/mines.js";
import { craftSize, craftSizeOf } from "../rules/land.js";
import { state } from "../rules/state.js";
import { riverZ } from "../map/geography.js";
import { view } from "./camera.js";
import { measured, onPath } from "./caravans.js";
import { carryOn, drawCarrying, drawWhatLies, newCarrying } from "./block-carriers.js";
import { night, settles } from "./night-clock.js";
import { drawHandling, drawWalking, landShows, peopleShow } from "./river-people.js";
import { drawHand, goesTo, goesWith, newHand } from "./steady-crew.js";

const NUMBERS = 36600;
// Which shafts get a frame, and the way there from the end of the road, between the rocks and the huts. In a big camp the
// newest ones hide the first ones.
const AT_THE_FIRST = [
  { shaft: 0, round: [] },
  { shaft: 1, round: [] },
];
const AT_THE_NEWEST = [
  {
    shaft: 4,
    round: [
      [-0.9, -2.2],
      [-0.6, -0.3],
      [1.45, 1.7],
      [2.35, 2.75],
      [2.4, 3.6],
    ],
  },
  {
    shaft: 5,
    round: [
      [-1.1, -2.2],
      [-1.1, -1],
      [-1.8, -0.2],
      [-3.7, 0.8],
      [-4.3, 2.1],
      [-3.9, 3.4],
    ],
  },
];
const whichShafts = (many) =>
  AT_THE_FIRST.map((first, i) => (AT_THE_NEWEST[i].shaft < many ? AT_THE_NEWEST[i] : first)).filter(
    ({ shaft }) => shaft < many,
  );
const PACE = 0.72;
const BEHIND = 0.75; // between one donkey and the next
const ON_A_DONKEY = 6;
const LIFTS = 1; // seconds, for two people with one timber
const SETS = 1.4;
const ROOF = 0.5;

const POST = [0.52, 0.08, 0.08];
const BEAM = [0.74, 0.08, 0.1];
const PLANK = [0.62, 0.035, 0.17];
const UPRIGHT = Math.PI / 2;
// In the order in which they go up. x and z are from the shaft, y is the middle of the timber.
const FRAME = [
  ...[
    [-0.29, 0.42],
    [0.29, 0.42],
    [-0.29, 0.7],
    [0.29, 0.7],
  ].map(([x, z]) => ({ size: POST, x, z, y: 0.25, lean: UPRIGHT })),
  ...[0.42, 0.7].map((z) => ({ size: BEAM, x: 0, z, y: ROOF + 0.04 })),
  ...[-0.22, 0, 0.22].map((x) => ({ size: PLANK, x, z: 0.55, y: ROOF + 0.1, turn: Math.PI / 2 })),
];
const LEFT_OVER = 3;
const TIMBERS = [...FRAME.map(({ size }) => size), ...Array(LEFT_OVER).fill(POST)];

const PILE_AWAY = 0.85; // beside the way into the shaft
const DONKEYS_STOP = 3.3; // in front of the shaft
const BEFORE_IT = 0.3; // from the front of the pile, or of the frame, to somebody's feet
const HOLDS = { up: 0.37, out: 0.2, half: 0.09 };
const HANGS = { up: 0.36, out: 0.04, half: 0.09 };

let game = null;
let before = 0;
let sites = new Map(); // of each mine that has been propped up

const smooth = (share) => share * share * (3 - 2 * share);
const lay = (size, { x, y, z, turn = 0, lean = 0 }) => putThing("timber", x, y, z, turn, size, 0, lean);

// The last to be used lies lowest.
function inPile({ x, z, side }, n) {
  const up = TIMBERS.length - 1 - n;
  const [pileX, pileZ] = [x + side * PILE_AWAY, z + 1.55 + (up % 4) * 0.12];
  return {
    x: pileX,
    y: groundHeight(pileX, pileZ) + 0.06 + Math.floor(up / 4) * 0.085,
    z: pileZ,
    turn: 0,
    lean: 0,
  };
}
const inFrame = ({ x, z }, n) => {
  const { x: right, z: ahead, y, turn = 0, lean = 0 } = FRAME[n];
  return { x: x + right, y: groundHeight(x, z + 0.55) + y, z: z + ahead, turn, lean };
};

// Nobody watches them walk all the way from the river. They set out where the road leaves the picture.
const outOfSight = ({ x, z }) =>
  Math.hypot(x - view.x, z - view.z - riverZ(view.x) * 0.6) > view.d * 1.15 + 2;
function startOf(way) {
  let walked = way.length;
  while (walked > 0 && !outOfSight(onPath(way, walked))) {
    walked -= 0.5;
  }
  return Math.max(0, walked);
}

function newSite(seam, { shaft, round }, i, done) {
  const [along, away] = SHAFTS[shaft];
  const [x, z] = [seam.x + along, seam.z + away];
  const way = measured([
    ...[...seam.track].reverse(),
    ...round.map(([right, ahead]) => [seam.x + right, seam.z + ahead]),
    [x + 0.05, z + DONKEYS_STOP],
  ]);
  return {
    x,
    z,
    side: shaft % 2 ? -1 : 1, // away from the huts
    way,
    phase: done ? "stands" : "comes",
    walked: startOf(way) - i * BEHIND * 2.4,
    set: done ? FRAME.length : 0,
    down: done ? TIMBERS.length : 0,
    since: 0,
    hands: [0, 1, 2].map((n) =>
      newHand(NUMBERS + i * 10 + n + ((seam.x % 7) | 0) * 100, ...Object.values(onPath(way, 0)).slice(0, 2)),
    ),
  };
}

// Where a donkey is, and what it still carries: the first six timbers from the top of the pile are on the first one.
const donkeyAt = (site, d) => {
  const walked = Math.max(0, site.walked - d * BEHIND);
  const { x, z, dx, dz } = onPath(site.way, walked);
  return { x, z, turn: Math.atan2(dx, dz), walked };
};
function onDonkey(site, d, n, back) {
  const { x, z, turn } = donkeyAt(site, d);
  const facing = turn + (back ? Math.PI : 0);
  const k = n % ON_A_DONKEY;
  const side = (k % 2 ? 1 : -1) * 0.13;
  return {
    x: x + Math.cos(facing) * side,
    y: groundHeight(x, z) + 0.2 + Math.floor(k / 2) * 0.085,
    z: z - Math.sin(facing) * side,
    turn: facing - Math.PI / 2,
    lean: 0,
  };
}
// The lowest of the pile comes off first, so timbers are counted from the end.
const nth = (k) => TIMBERS.length - 1 - k;

const PHASES = {
  comes(site, seconds) {
    site.walked = Math.min(site.way.length, site.walked + seconds * PACE);
    site.hands.forEach((hand, i) => {
      const { x, z, turn } = donkeyAt(site, i === 1 ? 1 : 0);
      const [ahead, side] = [
        [0.05, 0.3],
        [0.05, 0.3],
        [0.5, 0],
      ][i];
      goesWith(
        hand,
        [
          x + Math.sin(turn) * ahead + Math.cos(turn) * side,
          z + Math.cos(turn) * ahead - Math.sin(turn) * side,
        ],
        turn,
      );
    });
    return site.walked >= site.way.length && "unloads";
  },
  // Two people, each with a donkey of their own.
  unloads(site, seconds) {
    const { side, hands } = site;
    const front = site.z + 1.91 + BEFORE_IT;
    const lanes = [0, 1].map((d) => {
      const { x, z } = donkeyAt(site, d);
      return { take: [x + side * 0.3, z], put: [site.x + side * (PILE_AWAY + (d ? -0.2 : 0.2)), front] };
    });
    if (!site.carrying) {
      site.does = "watch";
      if (!lanes.map(({ take }, d) => goesTo(hands[d], take, seconds)).every(Boolean)) {
        return false;
      }
      site.carrying = newCarrying(
        TIMBERS.length,
        (k) => onDonkey(site, k % 2, Math.floor(k / 2)),
        (k) => inPile(site, nth(k)),
        lanes,
        { draws: (k, spot) => lay(TIMBERS[nth(k)], spot), half: HOLDS.half, inOrder: true },
      );
    }
    if (!carryOn(site.carrying, hands.slice(0, 2), seconds)) {
      return false;
    }
    site.carrying = undefined;
    site.down = TIMBERS.length;
    return "builds";
  },
  // They stand side by side, each near one end of the timber, with it in front of them.
  builds(site, seconds) {
    const apart = TIMBERS[site.set][0] / 2 - 0.1;
    const from = inPile(site, site.set);
    const to = inFrame(site, site.set);
    const inFront = site.x + clamp(to.x - site.x, -0.15, 0.15); // clear of the heap beside the way in
    const go = (x, z) =>
      [-1, 1].map((end, i) => goesTo(site.hands[i], [x + end * apart, z], seconds)).every(Boolean);
    const front = site.z + 1.91 + BEFORE_IT - 0.1;
    site.step ??= "fetch";
    // The pile lies beside the way in, so they walk past its end and never over it.
    if (site.step === "back" && go(site.x, front)) {
      site.step = "fetch";
    } else if (site.step === "fetch" && go(from.x, front)) {
      Object.assign(site, { step: "lift", since: 0 });
    } else if (site.step === "lift" && (site.since += seconds) > LIFTS) {
      site.step = "past";
    } else if (site.step === "past" && go(site.x, front)) {
      site.step = "carry";
    } else if (site.step === "carry" && go(inFront, Math.max(to.z, site.z + 0.7) + BEFORE_IT)) {
      Object.assign(site, { step: "set", since: 0 });
    } else if (site.step === "set" && (site.since += seconds) > SETS) {
      Object.assign(site, { step: "back", since: 0, set: site.set + 1 });
    }
    site.does = "watch";
    return site.set >= FRAME.length && "goIn";
  },
  // They go in under their own roof.
  goIn(site, seconds) {
    const inside = [0, 1].map((i) =>
      goesTo(site.hands[i], [site.x + (i ? 0.1 : -0.1), site.z + 0.05], seconds),
    );
    return inside.every(Boolean) && site.gone && "stands";
  },
  stands: () => false,
};

// The third one takes the donkeys home again, as soon as they're empty.
function donkeysGoHome(site, seconds) {
  if (site.phase === "comes" || site.phase === "unloads" || site.gone) {
    return;
  }
  site.back = true;
  site.walked -= seconds * PACE;
  const { x, z, turn } = donkeyAt(site, 1);
  if (goesTo(site.hands[2], [x - Math.sin(turn) * 0.45, z - Math.cos(turn) * 0.45], seconds * 1.6)) {
    site.hands[2].walks = true;
  }
  site.gone = site.walked <= BEHIND || outOfSight(donkeyAt(site, 1));
}

// The frame, the donkeys, and the timber that nobody holds.
function drawWhatStands(site, held) {
  const { down, set } = site;
  for (let n = 0; n < set; n++) {
    lay(TIMBERS[n], inFrame(site, n));
  }
  if (site.phase !== "stands" && !site.gone) {
    for (const d of [0, 1]) {
      const { x, z, turn } = donkeyAt(site, d);
      putThing("donkey", x, groundHeight(x, z) + 0.03, z, turn + (site.back ? Math.PI : 0) - Math.PI / 2);
    }
  }
  if (site.carrying) {
    return;
  }
  for (let k = 0; k < TIMBERS.length; k++) {
    const n = nth(k);
    if (n >= set && !(held && n === set)) {
      lay(TIMBERS[n], k < down ? inPile(site, n) : onDonkey(site, k % 2, Math.floor(k / 2)));
    }
  }
}

function draw(site, time, seconds, people) {
  const held = site.phase === "builds" && ["lift", "past", "carry", "set"].includes(site.step);
  lyingStill(() => drawWhatStands(site, held));
  if (site.carrying) {
    drawWhatLies(site.carrying);
    drawCarrying(site.carrying, site.hands, time, people);
  }
  if (held) {
    drawTogether(site, time, people);
  }
  if (people && site.phase !== "stands") {
    site.hands.forEach((hand, i) => {
      const inTheMine = i < 2 && site.phase === "goIn" && !hand.walks;
      const drawnAlready = i < 2 && (held || site.carrying);
      if (!inTheMine && !drawnAlready && !(i === 2 && site.gone)) {
        drawHand(hand, { does: i === 2 ? "watch" : site.does, turn: Math.PI, time, seconds });
      }
    });
  }
}

const mixed = (one, other, share) =>
  Object.fromEntries(Object.keys(one).map((key) => [key, one[key] + (other[key] - one[key]) * share]));

// Two people with one timber. They face the shaft, and their hands go where the timber goes.
function drawTogether(site, time, people) {
  const { step, set } = site;
  const dark = night.slept - (site.slept ?? night.slept);
  site.slept = night.slept;
  if (step === "lift" || step === "set") {
    settles(site, (step === "lift" ? LIFTS : SETS) / 2, step === "lift", dark);
  }
  const { since } = site;
  const hands = site.hands.slice(0, 2);
  const size = TIMBERS[set];
  const [one, two] = hands;
  const between = { x: (one.x + two.x) / 2, z: (one.z + two.z) / 2 };
  const ground = groundHeight(between.x, between.z);
  const carried = { x: between.x, y: ground + HOLDS.up - 0.03, z: between.z - HOLDS.out, turn: 0, lean: 0 };
  // Reaching for it, or letting go of it, takes one half of the time, and moving it the other.
  const share = since / (step === "lift" ? LIFTS : SETS);
  const [first, last] = [0, 1].map((half) => smooth(clamp(share * 2 - half, 0, 1)));
  const lies = step === "lift" ? inPile(site, set) : { turn: 0, lean: 0, ...inFrame(site, set) };
  const held =
    step === "carry" || step === "past" ? carried : mixed(lies, carried, step === "lift" ? last : 1 - first);
  lay(size, held);
  if (!people) {
    return;
  }
  for (const hand of hands) {
    hand.faces = Math.PI;
    if (step === "carry" || step === "past") {
      const { x, z, number, walked } = hand;
      drawWalking(x, z, Math.PI, walked, number, {
        load: "blockInHands",
        amount: 0.7,
        beat: time * 3 + number,
      });
      continue;
    }
    const on = { up: held.y + 0.03 - ground, out: hand.z - held.z, half: HOLDS.half };
    const reach = step === "lift" ? mixed(HANGS, on, first) : mixed(on, HANGS, last);
    drawHandling(hand.x, hand.z, Math.PI, hand.number, reach);
  }
}

export function animatePropSetters(time) {
  const opened = game !== state;
  if (opened) {
    game = state;
    before = time;
    sites = new Map();
  }
  const seconds = clamp(time - before, 0, 0.25);
  before = time;
  const { at, seams } = minesNow();
  for (const [id, seam] of Object.entries(seams)) {
    if (!seam.props) {
      continue;
    }
    const place = PLACE_OF[seam.metal];
    const shafts = at[seam.metal] === id ? craftSize(place) : craftSizeOf(seam.work ?? 0);
    if (!sites.has(id)) {
      sites.set(
        id,
        whichShafts(shafts).map((which, i) => newSite(SEAMS[id], which, i, opened)),
      );
    }
    for (const site of sites.get(id)) {
      const next = PHASES[site.phase](site, seconds);
      donkeysGoHome(site, seconds);
      if (next) {
        Object.assign(site, { phase: next, since: 0 });
      }
      if (landShows(site.x)) {
        draw(site, time, seconds, peopleShow(site.x, 4));
      }
    }
  }
}
