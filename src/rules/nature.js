// Who the king is. He starts with five traits (`tr`, see docs/STATE.md), and what he does slowly changes them, so what
// he can say later depends on what he did before.
import { clamp } from "../lib/maths.js";
import { state } from "./state.js";

const TURNS_AT = 2; // how much of one kind of thing it takes to change a trait by a step

// How each deed pulls on the traits: brave to timid, gentle to harsh, devout to doubting, generous to grasping, open to
// guarded. Deeds that touch the gods can also carry a "gods" tag, which is counted in feelings.js.
const PULLS = {
  prayed: [0, 0, -2],
  strip: [0, 0, 0.7, 0.4],
  robbers: [0, 0, 0.7, 1],
  kill: [0, 1],
  crush: [0, 1],
  blood: [0, 2],
  forced: [0, 1],
  false: [0, 0.5, 0, 0, 0.5],
  mercy: [0, -1],
  carried: [0, -1],
  fed: [0, 0, 0, -1],
  gave: [0, 0, 0, -1],
  bought: [0, 0, 0, -1],
  greed: [0, 0, 0, 1],
  gold: [0, 0, 0, 1],
  thirst: [0, 0.5, 0, 1],
  hunger: [0, 0.5, 0, 1],
  scorn: [0, 0.7, 0, 0, 0.3],
  lie: [0, 0, 0, 0, 1],
  deaf: [0, 0, 0, 0, 0.7],
  heard: [0, 0, 0, 0, -1],
  names: [0, -0.5, 0, 0, -0.5],
  leftbehind: [1],
  coup: [-1],
};

export function pullPerson(person, pulls) {
  person.lean = person.lean || [0, 0, 0, 0, 0]; // missing in older saves
  pulls.forEach((pull, trait) => {
    person.lean[trait] += pull;
    if (Math.abs(person.lean[trait]) >= TURNS_AT) {
      person.tr[trait] = clamp(person.tr[trait] + Math.sign(person.lean[trait]), 0, 3);
      person.lean[trait] = 0;
    }
  });
}

export function pullKing(pulls) {
  if (state.king && pulls) {
    pullPerson(state.king, pulls);
  }
}

export const deedPullsKing = (deed) => pullKing(PULLS[deed]);

export const pullFaith = (doubt) => pullKing([0, 0, doubt]);

// Nearly everyone believes. "doubting" takes some doing.
export const kingsFaith = () => ["faithful", "faithful", "unsure", "doubting"][state.king.tr[2]];

export const kingIsHarsh = () => state.king.tr[1] >= 2;
