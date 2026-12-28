// Linen: grown and woven by crews in their own city, and brought to the palace by felucca. The pharaoh decides once who it's
// for, and can change that on the workers' wall. The amounts are in tens of bolts. Sails for new boats come out of the same
// store (boats.js). What happens as a season ends is in linen-season.js.
import { FULL_CREW } from "./city-crews.js";
import { loadsOnTheRiver } from "./metals.js";
import { state } from "./state.js";
import { shopSkill } from "./workshops.js";

const MADE = { other: 1, good: 2, best: 3 }; // by a full crew in a season
const LESS_FLAX = 0.5; // of that, while the farmers have barley where the flax was

export const WHO_IT_IS_FOR = ["palace", "abroad", "dead"];
export const SAILS = 2; // always kept back, because a boat can't be built without it

export const round = (number) => Math.round(number * 10) / 10;

// Missing in games saved before anybody wove for the palace.
export function weaving() {
  return (state.weaving ??= { goes: "palace", given: 0, sold: 0 });
}
export const linenGoesTo = () => state.weaving?.goes || "palace";
export function sendLinenTo(goal) {
  weaving().goes = goal;
}

export const linenOnTheWay = () => loadsOnTheRiver().filter((load) => load.metal === "linen");
export const lessFlax = () => (state.weaving?.barley ?? -1) >= state.turn;

export const linenMade = (crew) =>
  round(((MADE[shopSkill(crew, "looms")] * crew.men) / FULL_CREW) * (lessFlax() ? LESS_FLAX : 1));

// A boat has come to the palace. Called from metals.js.
export function linenArrives({ n }) {
  state.linen = round((state.linen || 0) + n);
  weaving().came = 1;
}
