// What the boatmen do for the rest of the season, when nobody fights. They pull their nets and push their poles, and that much
// goes round. But everybody keeps his own pace, no pull is quite like the last, and now and then somebody stops to wipe his
// face, stretches his back, looks round or says something to his mate. Nobody plans when, so it never comes round again.
import { clamp, lerp } from "../lib/maths.js";
import { makeTracks } from "../movement/tracks.js";
import { PERSON } from "../movement/keyed-person.js";
import { LASTS, WORK_LASTS } from "./boat-fight-script.js";

const smooth = (value) => {
  const share = clamp(value, 0, 1);
  return share * share * (3 - 2 * share);
};
const MATES = { small: "mateOfSmall", mateOfSmall: "small", big: "mateOfBig", mateOfBig: "big" };
export const WORKERS = Object.keys(MATES);

// A small moment: how long it is, where he looks, and what moves. Whatever isn't named goes on with the work.
function moment(lasts, eyes, tell) {
  const named = new Set();
  const tracks = makeTracks(PERSON);
  tell((at, values) => {
    Object.keys(values).forEach((name) => named.add(name));
    tracks.key(at, values);
  });
  return { lasts, eyes, tracks, names: [...named] };
}
const LOW = { hip: [0, 0.3, 0], bend: 0.6 };
const UPRIGHT = { hip: [0, 0.368, 0], bend: 0.02, rope: 0, twist: 0 };
const HANGS = { frontHand: [0.09, -0.21, -0.11], backHand: [0.09, -0.21, 0.12] };

const AT_THE_NET = {
  wipesHisFace: moment(2.9, "water", (k) => {
    k(0, { ...LOW, ...HANGS, rope: 0 });
    k(0.55, UPRIGHT);
    k(0.5, { frontHand: [0.12, -0.1, -0.09] });
    k(0.85, { frontHand: [0.09, 0.11, -0.05], nod: 0.15 });
    k(1.25, { frontHand: [0.08, 0.12, 0.05], twist: 0.14 });
    // Flicks the sweat off his fingers.
    k(1.45, { frontHand: [0.15, 0.0, -0.1], twist: -0.05 });
    k(1.58, { frontHand: [0.16, -0.12, -0.17] });
    k(2.1, { ...UPRIGHT, ...HANGS });
    k(2.9, LOW);
  }),
  stretches: moment(3.7, "far", (k) => {
    const onHisBack = { frontHand: [-0.06, -0.16, -0.075], backHand: [-0.06, -0.16, 0.075] };
    k(0, { ...LOW, ...HANGS, rope: 0, lean: 0 });
    k(0.7, { ...UPRIGHT, ...onHisBack });
    k(1.35, { hip: [0.04, 0.37, 0], bend: -0.2 });
    k(1.75, { lean: 0.12, bend: -0.17 });
    k(2.25, { lean: -0.12, bend: -0.15 });
    k(2.65, { ...UPRIGHT, ...onHisBack, lean: 0 });
    k(3.05, HANGS);
    k(3.7, LOW);
  }),
  talks: moment(4.2, "mate.head", (k) => {
    k(0, { ...LOW, ...HANGS, rope: 0, lean: 0 });
    k(0.6, { ...UPRIGHT, twist: 0.35 });
    k(1.0, { backHand: [0.17, -0.06, 0.13] });
    k(1.25, { backHand: [0.19, 0.0, 0.17], bend: 0.09 });
    k(1.5, { backHand: [0.17, -0.09, 0.14], bend: 0.03 });
    k(1.8, { backHand: [0.2, 0.01, 0.19], bend: 0.1 });
    k(2.3, { ...HANGS, twist: 0.3, bend: 0.02 });
    k(3.0, { bend: 0.0, lean: 0.06 });
    k(3.5, { ...UPRIGHT, ...HANGS, lean: 0 });
    k(4.2, LOW);
  }),
  looksForFish: moment(3.0, "far", (k) => {
    // One hand over his eyes against the light.
    k(0, { ...LOW, ...HANGS, rope: 0 });
    k(0.55, { hip: [0.01, 0.35, 0.02], bend: 0.2, rope: 0, twist: 0.1 });
    k(0.7, { frontHand: [0.1, 0.13, -0.03] });
    k(1.4, { twist: 0.3, bend: 0.26 });
    k(2.1, { twist: -0.1, frontHand: [0.1, 0.13, -0.03] });
    k(2.5, { ...HANGS, twist: 0 });
    k(3.0, LOW);
  }),
};
const AT_THE_POLE = {
  wipesHisFace: moment(2.5, "water", (k) => {
    k(0, { backHand: [0.13, -0.1, 0.12], backFree: 1, bend: 0.08, hip: [0, 0.36, 0.01], fist: 0.6 });
    k(0.5, { backHand: [0.09, 0.11, 0.06] });
    k(0.95, { backHand: [0.08, 0.12, -0.03], bend: 0.12 });
    k(1.2, { backHand: [0.13, 0.0, 0.13], bend: 0.06 });
    k(1.35, { backHand: [0.14, -0.13, 0.18] });
    k(2.5, { backHand: [0.12, -0.08, 0.13], bend: 0.08, hip: [0, 0.36, 0.01] });
  }),
  leansOnIt: moment(5.2, "far", (k) => {
    const rests = { hip: [0.0, 0.35, 0.035], lean: -0.12, bend: 0.1, twist: 0.15, pole: [0, 1.5] };
    k(0, { hip: [0, 0.36, 0.01], lean: 0, bend: 0.08, twist: 0.3, grip: [0.13, 0.03, 0.12], pole: [0, 1.5] });
    k(0.9, { ...rests, grip: [0.12, 0.08, 0.09] });
    k(2.6, { ...rests, hip: [0.0, 0.352, 0.03], bend: 0.13 });
    k(4.3, { ...rests, grip: [0.12, 0.08, 0.09] });
    k(5.2, { hip: [0, 0.36, 0.01], lean: 0, bend: 0.08, twist: 0.3, grip: [0.13, 0.03, 0.12] });
  }),
  looksRound: moment(3.2, "player", (k) => {
    k(0, { bend: 0.08, hip: [0, 0.36, 0.01], twist: 0.35 });
    k(0.8, { bend: 0.0, hip: [0, 0.37, 0.01], twist: 0.6 });
    k(2.2, { bend: 0.02, twist: 0.5 });
    k(3.2, { bend: 0.08, hip: [0, 0.36, 0.01], twist: 0.35 });
  }),
};
// What a mate does when he's spoken to.
const nods = moment(2.6, "mate.head", (k) => {
  k(0, { bend: 0.08, hip: [0, 0.36, 0.01] });
  k(0.7, { bend: 0.02 });
  k(0.92, { bend: 0.16 });
  k(1.15, { bend: 0.03 });
  k(1.35, { bend: 0.12 });
  k(2.6, { bend: 0.08, hip: [0, 0.36, 0.01] });
});
const laughs = moment(3.0, "mate.head", (k) => {
  k(0, { bend: 0.08, hip: [0, 0.36, 0.01] });
  k(0.45, { bend: -0.08 });
  for (let i = 0; i < 12; i++) {
    const strong = 1 - i / 14;
    const up = i % 2 ? 1 : -1;
    k(0.6 + i * 0.13, {
      bend: 0.1 + (Math.sin(i * 0.6) * 0.1 + up * 0.03) * strong,
      hip: [0, 0.356 + up * 0.005 * strong, 0.01],
    });
  }
  k(3.0, { bend: 0.08, hip: [0, 0.36, 0.01] });
});
const ANSWERS = [nods, laughs];
export const MOMENTS = { AT_THE_NET, AT_THE_POLE, ANSWERS };

const COMES = 0.35; // seconds in which a moment takes over from the work
const GOES = 0.5;
const LATEST = 1.4; // seconds that somebody can be ahead of the others or behind them
const TOGETHER = 2.5; // seconds to get back in step before a fight

/** `chance` gives a number from 0 to 1. */
export function makeWork(chance = Math.random) {
  const between = (from, to) => lerp(from, to, chance());
  const men = Object.fromEntries(
    WORKERS.map((name, i) => [
      name,
      {
        late: 0,
        wants: 0, // to be so late
        wait: between(1, 5) + i,
        moment: null,
        since: 0,
        lately: [],
        own: [between(0, 6), between(0, 6), between(0, 6)],
        moved: [0, 0],
      },
    ]),
  );
  let apart = 0; // how much everybody goes his own way: 0 in a fight
  let clock = 0;

  const starts = (man, what, soon = 0) => Object.assign(man, { moment: what, since: -soon });
  function choose(name) {
    const man = men[name];
    const all = Object.values(name.startsWith("mate") ? AT_THE_POLE : AT_THE_NET);
    const fresh = all.filter((one) => !man.lately.includes(one));
    const one = fresh[Math.floor(chance() * fresh.length) % fresh.length];
    man.lately = [one, ...man.lately].slice(0, 2);
    starts(man, one);
    const mate = men[MATES[name]];
    if (one === AT_THE_NET.talks && !mate.moment) {
      starts(mate, ANSWERS[Math.floor(chance() * ANSWERS.length) % ANSWERS.length], 1.3);
    }
  }

  return {
    men,
    /** Time goes by. With `called`, they finish what they are doing and get in step, because a fight is coming. */
    goOn(passed, called) {
      clock += passed;
      apart = clamp(apart + (called ? -passed : passed) / TOGETHER, 0, 1);
      for (const [name, man] of Object.entries(men)) {
        if (Math.abs(man.wants - man.late) < 0.01) {
          man.wants = between(-LATEST, LATEST);
        }
        const wants = called ? 0 : man.wants;
        const fastest = passed * (called ? 0.45 : 0.14);
        man.late += clamp(wants - man.late, -fastest, fastest);
        if (man.moment) {
          man.since += passed;
          if (man.since >= man.moment.lasts) {
            man.moment = null;
            man.wait = between(2.5, 10);
          }
        } else if (!called) {
          man.wait -= passed;
          if (man.wait <= 0 && Object.values(men).filter(({ moment: busy }) => busy).length < 2) {
            choose(name);
          }
        }
      }
    },
    /** Everybody is in step, so a fight can begin. */
    inStep: () => apart === 0 && Object.values(men).every((man) => !man.moment && Math.abs(man.late) < 1e-6),
    /** The second in the round of work where this man is, when the others are at `second`. */
    secondOf(name, second) {
      return LASTS + ((((second + men[name].late - LASTS) % WORK_LASTS) + WORK_LASTS) % WORK_LASTS);
    },
    /** Changes what he does at this moment, and says where he looks and how much. */
    change(name, now) {
      const man = men[name];
      const [a, b, c] = man.own;
      const slowly = (one, two) => (Math.sin(clock * one + a) + Math.sin(clock * two + b)) * 0.5 * apart;
      now.bend += slowly(0.41, 0.67) * 0.09;
      now.twist += slowly(0.53, 0.29) * 0.1;
      now.look += slowly(0.37, 0.83) * 0.12;
      const [forward, , out] = now.hip;
      now.hip[2] += Math.sin(clock * 0.31 + c) * 0.012 * apart;
      const { moment: one, since } = man;
      const share = one ? smooth(since / COMES) * smooth((one.lasts - since) / GOES) : 0;
      if (share > 0) {
        const goal = one.tracks.read(since, {}, one.names);
        for (const part of one.names) {
          if (Array.isArray(goal[part])) {
            goal[part].forEach((value, i) => {
              now[part][i] = lerp(now[part][i], value, share);
            });
          } else {
            now[part] = lerp(now[part], goal[part], share);
          }
        }
      }
      man.moved = [now.hip[0] - forward, now.hip[2] - out];
      man.looks = { at: one?.eyes.replace("mate", MATES[name]), much: smooth(since / 0.5) * share };
    },
  };
}
