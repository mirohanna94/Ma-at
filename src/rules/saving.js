// The copy of the game that is saved.
import { clearLine, line } from "../audience/waiting-list.js";
import { leaveTo } from "../audience/stand-in.js";
import { SEEN_TO } from "../audience/text.js";
import { remember } from "../audience/what-if.js";
import { note } from "./chronicle.js";
import { nameOfPost } from "./people-names.js";
import { state } from "./state.js";

export function savedGame() {
  if (state.q.length || state.over || state.childhood) {
    return null;
  }
  if (!line.length) {
    return JSON.stringify(state);
  }
  // What people are waiting to say can't be saved. In the saved copy somebody else has already seen to them.
  const putBack = remember(state, line);
  try {
    [...line].forEach((visitor) => leaveTo(visitor));
    note(SEEN_TO.whileAway.replace("{by}", nameOfPost("vizier")));
    state.q = []; // a battle that would follow from it isn't fought
    clearLine();
    return JSON.stringify(state);
  } finally {
    putBack();
  }
}
