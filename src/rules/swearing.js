// The oath. The pharaoh swears it in front of the court when the first season of the reign is over. The player doesn't choose it: it
// follows from the pharaoh's traits by then, and what was done in that first season can still tip it.
import { note, queueScene } from "./chronicle.js";
import { random } from "./random.js";
import { state } from "./state.js";
import { OATHS } from "../text/oaths.js";
import { ASKED, HEARD, SIT_DOWN, SPEECHES, STAND_UP, TAKE_THEIR_WORD } from "../text/swearing.js";

// How strongly each oath belongs to a pharaoh. Every trait runs from 0 to 3: brave to timid, gentle to harsh, devout to doubting,
// generous to grasping, open to guarded.
const FITS = {
  warrior: ([timid, harsh]) => 3 - timid + (harsh - 1.5) * 0.4,
  pious: ([, , doubting]) => 3.4 - doubting,
  giver: ([, harsh, , grasping]) => 3 - grasping + (1.5 - harsh) * 0.4,
  builder: ([, , , grasping, guarded]) => grasping * 0.9 + guarded * 0.15,
};
const HARSH = 1.5;
const TIE = 0.2; // only settles it between two that fit equally well
const LEANS = 0.5; // a trait turns at 2, so what was done counts before it does

export const traitsNow = ({ tr, lean = [] }) => tr.map((trait, at) => trait + (lean[at] || 0) * LEANS);

// Without the bit of chance below.
export const howItFits = (oath, king) => FITS[oath](traitsNow(king));

export function oathThatFits(king) {
  const fit = Object.keys(FITS).map((oath) => [oath, howItFits(oath, king) + random() * TIE]);
  return fit.reduce((best, one) => (one[1] > best[1] ? one : best))[0];
}

export function swearOath(oath) {
  const { king } = state;
  Object.assign(king, { oath, done: 0, met: 0, oathAt: state.turn });
  note("You swore: " + OATHS[oath].n, "oath");
}

// He says it as soon as he stands up, so what fits is settled there.
function swears() {
  const oath = oathThatFits(state.king);
  const manner = traitsNow(state.king)[1] >= HARSH ? "harsh" : "gentle";
  const { who, text } = HEARD[oath];
  swearOath(oath);
  return {
    who: "king",
    mood: "calm",
    text: `${SPEECHES[oath][manner]} ${OATHS[oath].n}`,
    opts: [
      {
        t: SIT_DOWN,
        f: () => ({ who, mood: "pleased", text, opts: [{ t: TAKE_THEIR_WORD, f: () => null }] }),
      },
    ],
  };
}

// As a season ends. A pharaoh who is away at war swears when he's home again, and nobody swears who has just died.
export function swearInFrontOfTheCourt() {
  const { king, away, over, q } = state;
  if (king.oath || (away && away.king) || over || q.some(({ kind }) => kind === "end" || kind === "crown")) {
    return;
  }
  queueScene({
    kind: "crown",
    who: "priest",
    room: "throne",
    mood: "calm",
    text: ASKED[state.reign === 1 ? "first" : "heir"],
    opts: [{ t: STAND_UP, f: swears }],
  });
  q.unshift(q.pop()); // before anybody else says anything
}
