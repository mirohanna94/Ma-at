// A child whom nobody at court has heard of yet.
import { newRoyalChild } from "../rules/family.js";
import { random } from "../rules/random.js";
import { state } from "../rules/state.js";

export function makeNewborn(parent, age) {
  const child = newRoyalChild(parent, age, random() < 0.45);
  child.book = [
    {
      y: state.year - age,
      r: state.reign,
      t: "Born in a house behind the rope makers, and not at the palace.",
    },
  ];
  return child;
}
