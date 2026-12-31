// What the men on the benches of the royal barge do. They row as in the old carvings: each of them stands half up to reach
// for the water, and then falls back on his bench with all his weight on the oar. Nobody is quite in time, no stroke is quite
// like the last, and now and then somebody misses the water. Under sail, and at the quay, they rest, and every now and then one
// of them drinks, stretches, waves, or taps the man in front of him on the shoulder.
// Distances are those of a pose (poses.js): forward is towards the stern, because that's the way a rower looks, and `out` is
// towards his side of the river.
import { clamp, lerp } from "../lib/maths.js";
import { makeTracks } from "./tracks.js";

const smooth = (value) => {
  const share = clamp(value, 0, 1);
  return share * share * (3 - 2 * share);
};

/** What moves on a rower, and on his oar. `swing` is above 0 when the blade is towards the bow, and `dip` when it is down. */
const ROWER = {
  hip: [-0.1, 0.2], // forward and up
  bend: 0.2,
  twist: 0, // towards his side of the river
  nod: 0,
  look: 0, // the same way
  front: [0.2, 0.045], // the foot on his side, forward and up
  back: [0.07, 0.03],
  swing: 0,
  dip: 0,
  // How far each hand has let go of the oar, and where it goes instead: forward, up and out.
  outerFree: 0,
  outer: [0.12, 0.27, 0.12],
  innerFree: 0,
  inner: [0.12, 0.27, -0.12],
  cup: 0,
};
export const DEEP = 0.46;
const CLEAR = 0.2;

// ---- One stroke ----

export const RELEASE = 0.46; // the blade comes out at this share of a stroke. It goes in at 0
const stroke = makeTracks(ROWER);
const STROKE = [
  // Half up, stretched as far as he goes, and the blade drops in.
  [0, { hip: [0.045, 0.3], bend: 0.7, nod: -0.35, swing: 0.72, dip: 0.38 }],
  [0.05, { dip: DEEP }],
  // The water holds the blade. His weight goes back first, with straight arms.
  [0.1, { hip: [0.01, 0.278], bend: 0.5, nod: -0.1, swing: 0.6 }],
  [0.22, { hip: [-0.08, 0.215], bend: 0.12, nod: 0.12, swing: 0.17 }],
  [0.27, { hip: [-0.1, 0.197] }],
  [0.34, { bend: -0.17, nod: 0.24, swing: -0.24, dip: DEEP }],
  [0.43, { hip: [-0.105, 0.2], bend: -0.31, nod: 0.2, swing: -0.5, dip: DEEP - 0.03 }],
  // Hands down, blade out.
  [0.51, { bend: -0.27, swing: -0.52, dip: CLEAR }],
  [0.6, { hip: [-0.1, 0.2], bend: -0.05, nod: 0.05, swing: -0.4, dip: CLEAR - 0.03 }],
  [0.74, { hip: [-0.07, 0.212], bend: 0.36, nod: -0.12, swing: 0.1, dip: CLEAR }],
  [0.88, { hip: [0.02, 0.28], bend: 0.63, nod: -0.32, swing: 0.6, dip: 0.24 }],
];
for (const [at, values] of STROKE) {
  // The strokes before and after it, so that one runs into the next.
  for (const round of [-1, 0, 1]) {
    stroke.key(at + round, values);
  }
}

// ---- What a stroke does to the barge ----

// How fast she goes at each moment of a stroke. The blades bite, and she gathers speed until they come out. Then she glides,
// slower and slower, until they go in again.
const SPEEDS = makeTracks({ speed: 1 });
for (const round of [-1, 0, 1]) {
  SPEEDS.key(round + 0.05, { speed: 0.42 })
    .key(round + 0.22, { speed: 1.2 })
    .key(round + 0.42, { speed: 1.85 })
    .key(round + 0.6, { speed: 1.35 })
    .key(round + 0.8, { speed: 0.8 });
}
const STEPS = 200;
const [speeds, gained] = [[], []];
{
  for (let i = 0; i < STEPS; i++) {
    speeds.push(SPEEDS.read((i + 0.5) / STEPS).speed);
  }
  const usual = speeds.reduce((sum, speed) => sum + speed) / STEPS;
  let ahead = 0;
  for (let i = 0; i <= STEPS; i++) {
    gained.push(ahead);
    if (i < STEPS) {
      speeds[i] /= usual;
      ahead += (speeds[i] - 1) / STEPS;
    }
  }
  const middle = gained.reduce((sum, one) => sum + one) / gained.length;
  gained.forEach((one, i) => (gained[i] = one - middle));
}
/** How far she is ahead of a boat that goes at one steady speed, in strokes. After a whole stroke they are level again. */
export function surge(strokes) {
  const at = (strokes - Math.floor(strokes)) * STEPS;
  const i = Math.min(STEPS - 1, Math.floor(at));
  return lerp(gained[i], gained[i + 1], at - i);
}
/** How fast she is at that moment, where 1 is usual. */
export const speedAt = (strokes) => speeds[Math.floor((strokes - Math.floor(strokes)) * STEPS) % STEPS];

// ---- Rests and small moments ----

// On their oars, with the blades out over the water like wings.
const ON_THE_OAR = { hip: [-0.09, 0.198], bend: 0.38, nod: 0.05, swing: 0.05, dip: 0.02 };
// At the quay the oars lie along the side, and hands lie on knees.
export const ALONGSIDE = 1.5;
const AT_THE_QUAY = {
  hip: [-0.1, 0.198],
  bend: 0.24,
  swing: ALONGSIDE,
  dip: -0.03,
  outerFree: 1,
  outer: [0.09, 0.265, 0.085],
  innerFree: 1,
  inner: [0.09, 0.265, -0.085],
};

function moment(lasts, tell) {
  const named = new Set();
  const tracks = makeTracks(ROWER);
  tell((at, values) => {
    Object.keys(values).forEach((name) => named.add(name));
    tracks.key(at, values);
  });
  return { lasts, tracks, names: [...named] };
}
const LAP = { innerFree: 1, inner: [0.1, 0.265, -0.085] };
const OUTER_LAP = { outerFree: 1, outer: [0.1, 0.265, 0.085] };

export const MOMENTS = {
  wipesHisFace: moment(2.8, (k) => {
    k(0, { ...LAP, bend: 0.32, nod: 0.05 });
    k(0.5, { inner: [0.08, 0.46, -0.06], bend: 0.16 });
    k(0.75, { inner: [0.09, 0.515, -0.05], nod: 0.12 });
    k(1.2, { inner: [0.085, 0.52, 0.045] });
    // Flicks the sweat away.
    k(1.45, { inner: [0.16, 0.42, -0.1], nod: 0 });
    k(1.6, { inner: [0.17, 0.31, -0.17] });
    k(2.8, { ...LAP, bend: 0.32, nod: 0.05 });
  }),
  stretches: moment(4, (k) => {
    k(0, { ...LAP, ...OUTER_LAP, bend: 0.3, nod: 0, twist: 0 });
    k(0.9, { inner: [0.06, 0.58, -0.09], outer: [0.06, 0.58, 0.09], bend: 0.02 });
    k(1.5, { inner: [-0.03, 0.64, -0.08], outer: [-0.03, 0.64, 0.08], bend: -0.24, nod: -0.25 });
    k(2, { twist: 0.25, bend: -0.2 });
    k(2.5, { twist: -0.2, inner: [-0.03, 0.63, -0.08], outer: [-0.03, 0.63, 0.08] });
    k(3.1, { inner: [0.08, 0.42, -0.17], outer: [0.08, 0.42, 0.17], bend: 0, nod: 0, twist: 0 });
    k(4, { ...LAP, ...OUTER_LAP, bend: 0.3 });
  }),
  drinks: moment(4.6, (k) => {
    k(0, { ...LAP, bend: 0.32, nod: 0.05, cup: 0 });
    // The jar stands under his bench.
    k(0.7, { inner: [0.02, 0.12, -0.13], bend: 0.5, nod: 0.25, look: -0.4, cup: 0 });
    k(0.9, { inner: [0.02, 0.12, -0.13], cup: 1 });
    k(1.7, { inner: [0.115, 0.47, -0.02], bend: 0.08, nod: -0.1, look: 0 });
    k(2.1, { inner: [0.1, 0.49, -0.01], nod: -0.38 });
    k(2.9, { inner: [0.1, 0.495, -0.01], nod: -0.45, bend: 0 });
    k(3.3, { inner: [0.13, 0.4, -0.05], nod: 0.05, bend: 0.15 });
    k(3.9, { inner: [0.02, 0.12, -0.13], bend: 0.5, nod: 0.25, look: -0.4, cup: 1 });
    k(4.0, { cup: 0 });
    k(4.6, { ...LAP, bend: 0.32, nod: 0.05, look: 0 });
  }),
  waves: moment(3.6, (k) => {
    k(0, { ...OUTER_LAP, bend: 0.28, twist: 0, look: 0, nod: 0 });
    k(0.35, { look: 0.75 });
    k(0.7, { outer: [0.03, 0.6, 0.17], bend: 0.05, twist: 0.4 });
    for (let i = 0; i < 6; i++) {
      k(0.95 + i * 0.27, { outer: [0.03, 0.645 - (i % 2) * 0.025, i % 2 ? 0.11 : 0.23] });
    }
    k(2.6, { outer: [0.05, 0.56, 0.16], twist: 0.35, look: 0.7 });
    k(3.6, { ...OUTER_LAP, bend: 0.28, twist: 0, look: 0 });
  }),
  // Leans over and taps the man in front of him.
  taps: moment(3.2, (k) => {
    k(0, { ...LAP, bend: 0.3, hip: [-0.09, 0.198], nod: 0 });
    k(0.6, { inner: [0.26, 0.42, -0.07], bend: 0.55, hip: [-0.05, 0.203], nod: -0.3 });
    k(0.8, { inner: [0.31, 0.41, -0.08] });
    k(0.95, { inner: [0.27, 0.44, -0.07] });
    k(1.1, { inner: [0.315, 0.41, -0.08], nod: -0.35 });
    k(1.5, { inner: [0.2, 0.42, -0.13], bend: 0.4 });
    k(1.8, { inner: [0.21, 0.46, -0.18] });
    k(2.1, { inner: [0.18, 0.39, -0.14], hip: [-0.09, 0.198] });
    k(3.2, { ...LAP, bend: 0.3, nod: 0 });
  }),
  // The one who was tapped looks round and laughs.
  turnsRound: moment(3.2, (k) => {
    k(0, { bend: 0.3, twist: 0, look: 0, nod: 0 });
    k(0.45, { twist: -0.75, look: -0.9, bend: 0.1 });
    for (let i = 0; i < 6; i++) {
      k(1 + i * 0.15, { bend: i % 2 ? 0.05 : 0.13, nod: i % 2 ? -0.15 : 0.03 });
    }
    k(2.2, { twist: -0.6, look: -0.8 });
    k(3.2, { bend: 0.3, twist: 0, look: 0, nod: 0 });
  }),
  looksRound: moment(3.8, (k) => {
    k(0, { bend: 0.3, look: 0, twist: 0, nod: 0 });
    k(0.7, { bend: 0.16, look: 0.95, twist: 0.3 });
    k(1.7, { look: 0.8, twist: 0.35, nod: -0.08 });
    k(2.7, { look: 0.25, twist: 0.05 });
    k(3.8, { bend: 0.3, look: 0, twist: 0, nod: 0 });
  }),
};
const dozes = moment(11, (k) => {
  k(0, { bend: 0.26, nod: 0.05 });
  k(2.2, { bend: 0.42, nod: 0.42 });
  k(6.5, { bend: 0.5, nod: 0.58 });
  // His head drops too far, and that wakes him.
  k(7, { bend: 0.56, nod: 0.72 });
  k(7.25, { bend: 0.1, nod: -0.12 });
  k(8.4, { bend: 0.14, nod: 0 });
  k(11, { bend: 0.26, nod: 0.05 });
});
const UNDER_SAIL = ["wipesHisFace", "stretches", "drinks", "waves", "waves", "taps", "looksRound"];
const IN_PORT = ["stretches", "drinks", "taps", "looksRound", "wipesHisFace", "dozes"];
const ALL = { ...MOMENTS, dozes };

// His blade skips over the water, and there's nothing to hold him. In strokes, from the one that he misses.
const MISS_LASTS = 1.94;
const misses = makeTracks(ROWER);
{
  const k = (at, values) => misses.key(at, values);
  k(0, { hip: [0.045, 0.3], bend: 0.7, nod: -0.35, twist: 0, look: 0 });
  k(0, { swing: 0.72, dip: 0.37, front: [0.2, 0.045], back: [0.07, 0.03] });
  k(0.09, { dip: 0.3, swing: 0.45 });
  k(0.2, { hip: [-0.11, 0.21], bend: -0.15, swing: -0.35, dip: 0.2, back: [0.09, 0.05] });
  k(0.33, { hip: [-0.15, 0.2], bend: -0.72, nod: 0.5, swing: -0.62, dip: 0.02 });
  k(0.36, { front: [0.25, 0.17], back: [0.2, 0.11] });
  k(0.5, { hip: [-0.15, 0.2], bend: -0.78, nod: 0.6, swing: -0.6, dip: 0.0, front: [0.24, 0.2] });
  k(0.75, { front: [0.2, 0.05], back: [0.07, 0.03], bend: -0.35, nod: 0.2 });
  k(0.95, { hip: [-0.1, 0.2], bend: 0.12, nod: 0.05, swing: -0.2, dip: 0.08, look: 0 });
  // Did anybody see that?
  k(1.12, { look: 0.8, twist: 0.2 });
  k(1.35, { look: -0.7, twist: -0.2 });
  k(1.55, { look: 0, twist: 0, bend: 0.2, swing: 0.05, dip: 0.15 });
  k(1.94, { hip: [0.035, 0.293], bend: 0.68, nod: -0.33, swing: 0.7, dip: 0.3 });
}

// ---- The whole crew ----

export const BENCHES = 6;
const LONGEST_STROKE = 2.1; // seconds, while she's heavy
const USUAL_STROKE = 1.5;
const PULLS_OUT = 3.6; // seconds of rowing before the sail does the work
const BRINGS_IN = 4; // and before the quay
const SHIPS = 1.35; // the oars are out of the way of the quay so many seconds before she gets there

/** Whether they row, rest on their oars, or have them alongside. `lasts` is the whole trip in seconds. */
export function whatToDo({ moving, sails, since = 0, lasts = 0 }) {
  const left = lasts - since;
  if (!moving || left < SHIPS) {
    return "quay";
  }
  const short = lasts < PULLS_OUT + BRINGS_IN + 2.5;
  return !sails || short || since < PULLS_OUT || left < BRINGS_IN ? "row" : "sail";
}

const between = (chance, from, to) => lerp(from, to, chance());
const mix = (now, goal, share, names = Object.keys(goal)) => {
  for (const name of names) {
    if (Array.isArray(goal[name])) {
      goal[name].forEach((value, i) => (now[name][i] = lerp(now[name][i], value, share)));
    } else {
      now[name] = lerp(now[name], goal[name], share);
    }
  }
};
const nowhere = () => makeTracks(ROWER).read(0);
const restAt = (values) => ({ ...nowhere(), ...values });
const RESTS = { sail: restAt(ON_THE_OAR), quay: restAt(AT_THE_QUAY) };

/** Everybody on the benches. `chance` gives a number from 0 to 1. */
export function makeCrew(chance = Math.random) {
  const men = [];
  for (let bench = 0; bench < BENCHES; bench++) {
    for (const side of [1, -1]) {
      men.push({
        bench, // from the stern
        side,
        now: nowhere(),
        late: between(chance, -0.02, 0.03), // in strokes
        wantsLate: 0,
        reach: between(chance, 0.93, 1.05), // how far he goes, compared to the others
        rows: 0,
        out: 0, // 0 with the oar alongside, 1 with it over the water
        breath: chance() * 6,
        moment: null,
        since: 0,
        wait: between(chance, 1, 12),
        last: null,
        missed: null,
        own: chance() * 100,
        wet: false,
      });
    }
  }
  let mode = "quay";
  let strokes = 0.6; // how many strokes the one who beats time has called
  let long = LONGEST_STROKE; // seconds that a stroke takes now
  let begun = 0; // seconds since they began to row
  let clock = 0;
  let tired = 0;
  let missesAt = Infinity;

  const starts = (man, name, soon = 0) => Object.assign(man, { moment: ALL[name], since: -soon, last: name });
  const inFront = (man) => men.find(({ bench, side }) => side === man.side && bench === man.bench - 1);
  function choose(man) {
    const names = (mode === "quay" ? IN_PORT : UNDER_SAIL).filter(
      (name) => name !== man.last && (name !== "taps" || (inFront(man) && !inFront(man).moment)),
    );
    const name = names[Math.floor(chance() * names.length) % names.length];
    starts(man, name);
    if (name === "taps") {
      starts(inFront(man), "turnsRound", 0.85);
    }
  }

  function setMode(next) {
    if (next === mode) {
      return;
    }
    if (next === "row") {
      strokes = Math.floor(strokes) + 0.55; // they begin by reaching forward
      begun = 0;
      // Not on the first strokes, when everybody is careful, and not on every trip.
      missesAt = chance() < 0.6 ? Math.floor(strokes) + 4 + Math.floor(chance() * 5) : Infinity;
    }
    mode = next;
  }

  function goOn(seconds, wanted) {
    setMode(wanted);
    clock += seconds;
    begun += seconds;
    tired = clamp(tired + (mode === "row" ? seconds / 9 : -seconds / 14), 0, 1);
    const before = strokes;
    if (mode === "row") {
      long = lerp(LONGEST_STROKE, USUAL_STROKE, smooth(begun / 5));
      strokes += seconds / long;
      if (Math.floor(strokes) > Math.floor(before) && Math.floor(strokes) === missesAt) {
        men[Math.floor(chance() * men.length) % men.length].missed = missesAt;
        missesAt = Infinity;
      }
    }
    for (const man of men) {
      // The oars go out and come in one after another, from the stern on.
      const later = man.bench * 0.07;
      man.waits = man.mode === mode ? Math.max(0, man.waits - seconds) : later;
      man.mode = mode;
      if (man.waits <= 0) {
        man.out = clamp(man.out + (mode === "quay" ? -seconds : seconds) / 0.8, 0, 1);
        const pulls = mode === "row" && man.out > 0.7;
        man.rows = clamp(man.rows + (pulls ? seconds : -seconds) / 0.55, 0, 1);
      }
      if (Math.abs(man.wantsLate - man.late) < 0.002) {
        man.wantsLate = between(chance, -0.03, 0.035);
      }
      man.late += clamp(man.wantsLate - man.late, -seconds * 0.012, seconds * 0.012);
      if (man.moment) {
        man.since += seconds * (mode === "row" ? 2.5 : 1); // he hurries back to his oar
        if (man.since >= man.moment.lasts) {
          man.moment = null;
          man.wait = mode === "quay" ? between(chance, 4, 22) : between(chance, 1, 7);
        }
      } else if (mode !== "row" && man.rows === 0) {
        man.wait -= seconds;
        const busy = men.filter(({ moment: one }) => one).length;
        if (man.wait <= 0 && busy < (mode === "quay" ? 3 : 5)) {
          choose(man);
        }
      }
      place(man);
    }
  }

  const goal = nowhere();
  function place(man) {
    const { now } = man;
    mix(now, RESTS.quay, 1);
    mix(now, RESTS.sail, smooth(man.out));
    // Out of breath after a hard pull, and calm again after a while.
    const breath = Math.sin(clock * lerp(1.5, 4.2, tired) + man.breath);
    now.bend += breath * lerp(0.012, 0.045, tired);
    now.hip[1] += breath * 0.0015;
    now.look += Math.sin(clock * 0.33 + man.own) * Math.sin(clock * 0.21 + man.own * 2) * 0.35;
    if (man.moment) {
      const { lasts, tracks, names } = man.moment;
      const share = smooth(man.since / 0.4) * smooth((lasts - man.since) / 0.5) * (1 - man.rows);
      if (share > 0) {
        mix(now, tracks.read(Math.max(0, man.since), goal, names), share, names);
      }
    }
    const at = strokes - man.late;
    let phase = at - Math.floor(at);
    man.phase = phase;
    const number = Math.floor(at);
    if (man.rows > 0) {
      const since = at - man.missed;
      if (man.missed !== null && since >= 0 && since < MISS_LASTS) {
        misses.read(since, goal);
        phase = -1;
      } else {
        stroke.read(phase, goal);
        // No stroke is quite like the last. What is different grows while the blade is out of the water.
        const own = (which) => {
          const of = (n) => ((Math.abs(Math.sin(n * 12.9 + man.own + which)) * 437.5) % 1) * 2 - 1;
          return lerp(of(number), of(number + 1), smooth((phase - 0.5) / 0.4));
        };
        const reach = man.reach * (1 + own(1) * 0.05);
        goal.swing *= reach;
        goal.bend = 0.1 + (goal.bend - 0.1) * reach + own(2) * 0.05;
        goal.hip[1] = 0.198 + (goal.hip[1] - 0.198) * (1 + own(3) * 0.14);
        goal.dip += own(4) * 0.02;
        goal.nod += own(5) * 0.08;
        goal.look = Math.sin(clock * 0.4 + man.own) * 0.12;
      }
      mix(now, goal, smooth(man.rows));
    }
    man.wet = man.rows > 0.8 && phase >= 0.01 && phase < RELEASE;
    man.missing = phase === -1 && man.rows > 0.8 && at - man.missed < 0.25;
  }
  men.forEach((man) => {
    Object.assign(man, { waits: 0, mode });
    place(man);
  });

  return {
    men,
    goOn,
    /** For whoever beats time: how many strokes he has called, and how much they row. */
    beat: () => ({ strokes, long, rows: men.reduce((sum, { rows }) => sum + rows, 0) / men.length }),
    /** For clips: somebody misses the water on the next stroke. */
    missNext: () => (missesAt = Math.floor(strokes) + 1),
  };
}
