// The five sliders everybody has, from the pharaoh to the leader of the smallest city. Each has four notches, 0 to 3,
// kept in `tr` in this order. There is no middle notch, so everybody leans one way.
// What somebody cares about, how honest and greedy they are, and what they do when they turn all come from here.
import { clamp } from "../lib/maths.js";
import { pick, randInt, random, rollTraits } from "./random.js";
import { KIND_SLIDERS } from "../text/characters.js";

const [BRAVE, GENTLE, DEVOUT, GENEROUS, OPEN] = [0, 1, 2, 3, 4];

// The two ends of each slider: notch 0 first, then notch 3.
export const ENDS = [
  ["brave", "timid"],
  ["gentle", "harsh"],
  ["devout", "doubting"],
  ["generous", "grasping"],
  ["open", "guarded"],
];

// What each notch makes somebody care about, from -3 to 3. The things they can care about are in text/feelings.js.
const CARES_BY_NOTCH = [
  [{ soldiers: 3 }, { soldiers: 1 }, { kin: 1 }, { kin: 3, soldiers: -1 }],
  [{ mercy: 3, bread: 1 }, { mercy: 1, kin: 1 }, { old: 1 }, { old: 2, mercy: -1 }],
  [{ gods: 3, old: 1 }, { gods: 1 }, {}, { gods: -1, old: -1 }],
  [{ bread: 2, justice: 1 }, { bread: 1 }, { wealth: 1 }, { wealth: 3 }],
  [{ truth: 2, justice: 2 }, { truth: 1 }, {}, { truth: -1, justice: -1 }],
];

// The lowest and highest that each notch can give, from 0 to 1.
const GREED_BY_NOTCH = [
  [0, 0.2],
  [0.2, 0.4],
  [0.45, 0.7],
  [0.75, 1],
];
const HONESTY_BY_NOTCH = [
  [0.85, 1],
  [0.6, 0.85],
  [0.35, 0.6],
  [0, 0.3],
];

const KINDS = Object.keys(KIND_SLIDERS);
const between = ([low, high]) => low + random() * (high - low);

export function caresFrom(sliders) {
  const cares = {};
  sliders.forEach((notch, slider) => {
    const adds = CARES_BY_NOTCH[slider][notch];
    for (const care in adds) {
      cares[care] = clamp((cares[care] || 0) + adds[care], -3, 3);
    }
  });
  return cares;
}

// The nickname that fits somebody best. It chooses what they say when you first meet them, and what they'd advise.
export function kindFrom(sliders) {
  const distance = (kind) => {
    const marks = KIND_SLIDERS[kind].map((notch, slider) =>
      notch === null ? null : Math.abs(notch - sliders[slider]),
    );
    const counted = marks.filter((mark) => mark !== null);
    return counted.reduce((sum, mark) => sum + mark, 0) / counted.length;
  };
  const nearest = Math.min(...KINDS.map(distance));
  return pick(KINDS.filter((kind) => distance(kind) === nearest));
}

// Somebody new. `kind` asks for one who fits that nickname.
export function rollNature(kind) {
  const tr = rollTraits();
  if (kind) {
    KIND_SLIDERS[kind].forEach((notch, slider) => {
      tr[slider] = notch ?? tr[slider];
    });
  }
  return natureFrom(tr, randInt(30, 52), kind);
}

// Somebody whose sliders are known already.
export function natureFrom(tr, age, kind) {
  return {
    tr,
    kind: kind || kindFrom(tr),
    honest: between(HONESTY_BY_NOTCH[tr[OPEN]]),
    greed: between(GREED_BY_NOTCH[tr[GENEROUS]]),
    age,
  };
}

const notchFor = (value, ranges) => {
  const found = ranges.findIndex(([low, high]) => value >= low && value <= high);
  return found < 0 ? 1 : found;
};

// People in games saved before everybody had sliders get the ones that fit what is known about them.
export function slidersOf(person) {
  if (!person.tr) {
    person.tr = (KIND_SLIDERS[person.kind] || [1, 1, 2, null, null]).map(
      (notch, slider) =>
        notch ??
        (slider === GENEROUS
          ? notchFor(person.greed ?? 0.5, GREED_BY_NOTCH)
          : slider === OPEN
            ? notchFor(person.honest ?? 0.5, HONESTY_BY_NOTCH)
            : 1),
    );
  }
  return person.tr;
}

// Picks the words for somebody, so that nobody has to write for all 1,024 mixes. `lines` has a line for `any`, and
// others only for the ends that matter here: { any: "...", devout: "...", guarded: "..." }.
// The slider they are furthest along wins, and the first one written breaks a tie.
export function lineFor(person, lines) {
  const sliders = slidersOf(person);
  let best = { strength: 0, line: lines.any };
  for (const word in lines) {
    const slider = ENDS.findIndex((ends) => ends.includes(word));
    if (slider < 0) {
      continue;
    }
    const steps = ENDS[slider][0] === word ? 3 - sliders[slider] : sliders[slider];
    const strength = steps - 1; // 2 at the very end, 1 when they only lean that way
    if (strength > best.strength) {
      best = { strength, line: lines[word] };
    }
  }
  return best.line;
}

// True for those who lean that way, or with `very`, only for those at the end of the slider.
export function is(person, word, very) {
  const slider = ENDS.findIndex((ends) => ends.includes(word));
  const notch = slidersOf(person)[slider];
  const steps = ENDS[slider][0] === word ? 3 - notch : notch;
  return steps >= (very ? 3 : 2);
}
