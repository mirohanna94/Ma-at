// The copy of the game that is saved.
import { state } from "./state.js";

export function savedGame() {
  return state.q.length || state.over ? null : JSON.stringify(state);
}
