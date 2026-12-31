// People notice when what the pharaoh does has made somebody else of him. Nobody ever sees a number: there's talk in the
// news once, and whoever is closest to him says something the next time he comes. Who he has become is kept in nature.js.
import { CLOSEST, TALK } from "../text/you-have-changed.js";
import { rulesAlone } from "../marriage/store.js";
import { note } from "./chronicle.js";
import { state } from "./state.js";

const QUIET_FOR = 3; // seasons before there's talk again

export function changeIsNoticed() {
  const { king } = state;
  const { became } = king;
  if (!became || became.heard || state.turn < (king.talkedUntil || 0)) {
    return;
  }
  became.heard = 1;
  king.talkedUntil = state.turn + QUIET_FOR;
  note(TALK[became.trait][became.end], "odd");
}

// Nothing if there's nothing new to say.
export function closestNotices() {
  const { became } = state.king;
  if (!became || became.told || rulesAlone()) {
    return null;
  }
  became.told = 1;
  return CLOSEST[became.trait][became.end];
}
