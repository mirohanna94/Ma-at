// Who the king is. He starts with five traits (`tr`, see docs/STATE.md), and what he does slowly changes them, so what
// he can say later depends on what he did before.
import { clamp } from "../lib/maths.js";
import { state } from "./state.js";

const TURNS_AT = 2; // how much of one kind of thing it takes to change a trait by a step

// How each deed pulls on the traits: brave to timid, gentle to harsh, devout to doubting, generous to grasping, open to
// guarded. Most of what he does also has tags (doDeed in feelings.js), and those pull on him as well: see TAG_PULLS.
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
  // These aren't judged at the weighing. They only say something about him.
  leads: [-1.4],
  trains: [-1.4],
  hunts: [-1],
  carriesAShield: [-0.6],
  worksBesideThem: [0, -0.4, 0, 0, -0.5],
  facesThem: [-0.7],
  marchesOut: [-0.6],
  letsOthersGo: [0.4],
  staysBehindWalls: [0.5],
  waits: [0.4],
  backsDown: [0.9],
  doublesTheGuard: [0.7],
  paysThemOff: [1],
  leavesCity: [1.4],
  tasted: [0.8, 0, 0, 0, 0.4],
  ownSupper: [-0.8, 0, 0, 0, -0.4],
  disguised: [-0.6, 0, 0, 0, -0.2],
  spied: [0, 0, 0, 0, 0.5],
  sentAwayUnheard: [0, 0, 0, 0, 0.4],
  offered: [0, 0, -0.7],
};

// The tags of a deed go from -3 to 3. This is what one point of each does. "old" and "kin" say nothing about him.
const TAG_PULLS = {
  mercy: [0, -0.25],
  gods: [0, 0, -0.35],
  bread: [0, 0, 0, -0.35],
  wealth: [0, 0, 0, 0.35],
  truth: [0, 0, 0, 0, -0.2],
  justice: [0, 0, 0, 0, -0.08],
  soldiers: [-0.3],
};
// Most answers are honest and respectful, so the other kind says more about him.
const WHEN_LESS = { gods: 1.5, truth: 1.6, justice: 1.6 };

// What he did long ago counts for less. Only somebody who goes on doing the same kind of thing turns into it.
const KEPT_EACH_SEASON = 0.9;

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

// What somebody else decides in his name says nothing about who he is.
let othersDecide = 0;
export function whileOthersDecide(decide) {
  othersDecide++;
  try {
    return decide();
  } finally {
    othersDecide--;
  }
}

export function pullKing(pulls) {
  const { king } = state;
  if (!king || !pulls || othersDecide) {
    return;
  }
  const before = [...king.tr];
  pullPerson(king, pulls);
  king.tr.forEach((notch, trait) => {
    if (notch !== before[trait] && notch >= 2 !== before[trait] >= 2) {
      rememberChange(king, trait, notch >= 2 ? 1 : 0);
    }
  });
}

export const deedPullsKing = (deed) => pullKing(PULLS[deed]);

export function pullsOf(tags) {
  const pulls = [0, 0, 0, 0, 0];
  for (const tag in tags) {
    const size = tags[tag] * (tags[tag] < 0 ? WHEN_LESS[tag] || 1 : 1);
    (TAG_PULLS[tag] || []).forEach((pull, trait) => (pulls[trait] += pull * size));
  }
  return pulls;
}

export const tagsPullKing = (tags) => pullKing(pullsOf(tags));

export function deedsFade() {
  const { king } = state;
  king.lean = king.lean?.map((lean) => lean * KEPT_EACH_SEASON);
}

// He has become somebody else, and people notice (noticed.js). `end` is 0 or 1, the side of the slider he leans to now.
function rememberChange(king, trait, end) {
  const { became } = king;
  if (became && became.trait === trait && became.end !== end && !became.heard && !became.told) {
    king.became = null; // he is back to who he was before anybody noticed
  } else {
    king.became = { trait, end };
  }
}

// Nearly everyone believes. "doubting" takes some doing.
export const kingsFaith = () => ["faithful", "faithful", "unsure", "doubting"][state.king.tr[2]];

export const kingIsHarsh = () => state.king.tr[1] >= 2;
