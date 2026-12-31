// The woodcutters' timber at a dying mine (src/mines/props.js). Donkeys bring it up the road from the river, it's laid down in front
// of the shaft, and two people set it up: four posts, two beams across them and a roof of planks. What is left over stays there.
import { groundHeight } from "../art/ground.js";
import { putThing } from "../art/river-life-models.js";
import { clamp } from "../lib/maths.js";
import { SEAMS, SHAFTS } from "../map/mine-spots.js";
import { minesNow, PLACE_OF } from "../mines/mines.js";
import { craftSize, craftSizeOf } from "../rules/land.js";
import { state } from "../rules/state.js";
import { riverZ } from "../map/geography.js";
import { view } from "./camera.js";
import { measured, onPath } from "./caravans.js";
import { moves } from "./errands.js";
import { landShows, peopleShow } from "./river-people.js";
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
const LIFTS = 1.3;
const SETS = 1.6;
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

let game = null;
let before = 0;
let sites = new Map(); // of each mine that has been propped up

const lay = (size, { x, y, z, turn = 0, lean = 0 }) => putThing("timber", x, y, z, turn, size, 0, lean);

// The last to be used lies lowest.
function inPile({ x, z }, n) {
  const up = TIMBERS.length - 1 - n;
  const [pileX, pileZ] = [x + 0.05, z + 1.35 + (up % 4) * 0.12];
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
    [x + 0.05, z + 2.15 + i * 0.1],
  ]);
  return {
    x,
    z,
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
    const round = (Math.floor(site.down / 2) * 2) / 2;
    const ready = [0, 1].every((d) => {
      const { x, z } = donkeyAt(site, d);
      return goesTo(site.hands[d], [x + 0.32, (z + site.z + 1.5) / 2], seconds);
    });
    site.does = "handOver";
    if (!ready && !site.since) {
      return false;
    }
    site.since += seconds;
    site.down = Math.min(TIMBERS.length, round * 2 + Math.floor(site.since / LIFTS) * 2);
    if (site.since >= LIFTS) {
      site.since = 0;
    }
    return site.down >= TIMBERS.length && "builds";
  },
  builds(site, seconds) {
    const size = TIMBERS[site.set];
    const reach = size[0] / 2 + 0.06;
    const from = inPile(site, site.set);
    const to = inFrame(site, site.set);
    const front = Math.max(to.z, site.z + 0.7) + 0.2;
    const ends = (x, z) => [
      [x - reach, z],
      [x + reach, z],
    ];
    const [one, two] = site.hands;
    const go = (places) => [one, two].map((hand, i) => goesTo(hand, places[i], seconds)).every(Boolean);
    site.step ??= "fetch";
    if (site.step === "fetch" && go(ends(from.x, from.z + 0.04))) {
      Object.assign(site, { step: "lift", since: 0 });
    } else if (site.step === "lift" && (site.since += seconds) > 0.7) {
      site.step = "carry";
    } else if (site.step === "carry" && go(ends(to.x, front))) {
      Object.assign(site, { step: "set", since: 0 });
    } else if (site.step === "set" && (site.since += seconds) > SETS) {
      Object.assign(site, { step: "fetch", since: 0, set: site.set + 1 });
    }
    site.does = site.step === "set" ? "handOver" : "stoop";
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

function draw(site, time, seconds, people) {
  const { down, set, since } = site;
  for (let n = 0; n < set; n++) {
    lay(TIMBERS[n], inFrame(site, n));
  }
  if (site.phase !== "stands" && !site.gone) {
    for (const d of [0, 1]) {
      const { x, z, turn } = donkeyAt(site, d);
      putThing("donkey", x, groundHeight(x, z) + 0.03, z, turn + (site.back ? Math.PI : 0) - Math.PI / 2);
    }
  }
  const held = site.phase === "builds" && ["lift", "carry", "set"].includes(site.step);
  for (let k = 0; k < TIMBERS.length; k++) {
    const n = nth(k);
    const size = TIMBERS[n];
    const d = k % 2; // one from each donkey in turn
    const load = onDonkey(site, d, Math.floor(k / 2));
    if (n < set || (held && n === set)) {
      continue;
    }
    if (k < down) {
      lay(size, inPile(site, n));
    } else if (site.phase === "unloads" && k < down + 2) {
      moves("timber", { ...load, size }, { ...inPile(site, n), size }, since / LIFTS, 1, 0.15);
    } else {
      lay(size, load);
    }
  }
  if (held) {
    const size = TIMBERS[set];
    const [one, two] = site.hands;
    const inHands = {
      x: (one.x + two.x) / 2,
      y: groundHeight(one.x, one.z) + 0.4,
      z: (one.z + two.z) / 2 - 0.04,
      turn: Math.atan2(one.z - two.z, two.x - one.x),
      lean: 0,
      size,
    };
    if (site.step === "lift") {
      moves("timber", { ...inPile(site, set), size }, inHands, since / 0.7);
    } else if (site.step === "set") {
      moves("timber", inHands, { ...inFrame(site, set), size }, since / SETS, 1, 0.12);
    } else {
      lay(size, inHands);
    }
  }
  if (people && site.phase !== "stands") {
    site.hands.forEach((hand, i) => {
      const inTheMine = i < 2 && site.phase === "goIn" && !hand.walks;
      if (!inTheMine && !(i === 2 && site.gone)) {
        const load = held && i < 2 ? "inHands" : undefined;
        const resting = i === 2 ? "watch" : site.does;
        drawHand(hand, { does: resting, turn: Math.PI, load, time, seconds });
      }
    });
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
