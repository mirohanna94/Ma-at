// What the pharaoh is known for: whether nobles are asked to stay the night, and whether they're safe there.
import { state } from "../rules/state.js";

const KNOWN_FOR_IT = 3; // guests can only be counted on to be asked in by a pharaoh who has done it this often
const MOST_LIKELY = 2.5; // beside the 8 for a real quarrel
const WARY_AFTER = { right: 3, wrong: 9 }; // seasons in which nobody will sleep there

// Kept for one reign, since a new pharaoh is known for nothing yet. Older saves have none.
export function evenings() {
  if (!state.evenings || state.evenings.reign !== state.reign) {
    state.evenings = {
      reign: state.reign,
      taught: (state.evenings && state.evenings.taught) || 0,
      hosted: 0, // how often nobles have stayed
      waryUntil: 0,
      attacked: 0,
      with: {}, // whom the pharaoh has sat with in the evening, and when
    };
  }
  return state.evenings;
}

// How likely it is that the next two nobles have come to kill the pharaoh, for matters/nobles.js. Once in a reign at most.
export function guestsCouldBePlotters() {
  const { hosted, attacked } = evenings();
  return hosted < KNOWN_FOR_IT || attacked || nobleGuestsAreWary()
    ? 0
    : Math.min(MOST_LIKELY, 0.7 * (hosted - KNOWN_FOR_IT + 1));
}

export const nobleGuestsAreWary = () => state.turn < evenings().waryUntil;

export function guestsWereSeized(rightly) {
  const known = evenings();
  known.waryUntil = Math.max(known.waryUntil, state.turn + WARY_AFTER[rightly ? "right" : "wrong"]);
}
