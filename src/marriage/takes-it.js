// Who sits down in the chair after a pharaoh is killed by their own wife or husband, and what became of everybody else.
import { makeNewborn } from "./newborn.js";
import { natureFrom } from "../rules/sliders.js";
import { recordDeed } from "../rules/chronicle.js";
import { pick } from "../rules/random.js";
import { state } from "../rules/state.js";
import { FATE, TAKES_IT } from "../text/marriage-her.js";
import { ours, partner, secondsChild, words } from "./store.js";

const OLDEST = 44; // so that there is a reign left

const GENTLE = 1; // the place of that slider

// The gentle keep the child, the hard send it away, and only the hardest can give the order. Somebody who has been
// bringing it up, even without meaning to, is a little softer.
export function fateOf(her, raisedIt) {
  const hardness = her.tr[GENTLE] - (raisedIt ? 1 : 0);
  return hardness <= 1 ? "kept" : hardness === 2 ? "oasis" : "dead";
}

export const whoTakesTheThrone = () => (state.king.f ? himself() : herself());

function herself() {
  const { people, raise } = ours();
  const her = partner();
  const baby = secondsChild();
  const alive = baby && !["dead", "gone"].includes(baby.at);
  const fate = alive ? fateOf(her, raise === "lied") : "none";
  const brother = people.brother;
  const f = words(baby, { new: state.consort, dead: state.king.n });
  const boy = alive
    ? { n: baby.n, f: baby.f, age: baby.age, tr: baby.tr, id: baby.id, mother: baby.mother, fate }
    : null;
  return {
    n: state.consort,
    f: true,
    tr: [...her.tr],
    age: Math.min(her.age || 34, OLDEST),
    kids: [],
    consort: brother.n,
    lines: [...TAKES_IT.wife(f), FATE[fate](f)],
    settle: () => {
      state.pers.queen = natureFrom(brother.tr, 40);
      state.fac.family.L = 76;
      state.marriage = {
        reign: state.reign,
        people: {
          brother: { ...brother, r: "Your brother" },
          second: { ...people.second, r: "Was your husband’s second wife" },
        },
        alone: 1,
        noChild: 1,
        past: { second: people.second.n, boy },
      };
      recordDeed("blood"); // she will have to answer for it herself one day
      if (fate === "dead") {
        recordDeed("kill");
      }
    },
  };
}

function himself() {
  const his = partner();
  const known = secondsChild();
  const child = known || makeNewborn(his.tr, 2);
  const f = words(child, { new: state.consort, dead: state.king.n });
  const consort = pick(["Tamit", "Henutnefret", "Sheritre", "Tabaket"]);
  return {
    n: state.consort,
    f: false,
    tr: [...his.tr],
    age: Math.min(his.age || 34, OLDEST),
    kids: [child],
    consort,
    lines: TAKES_IT.husband(f),
    settle: () => {
      state.fac.family.L = 70;
      recordDeed("blood");
    },
  };
}
