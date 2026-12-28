// The pharaoh's time in a season. The last of it goes to one more audience or a trip by boat, never both.
import { state } from "./state.js";

const atWar = () => !!(state.away && state.away.king);

// Whether the choice between the boat and one more audience is still open.
export function boatReady() {
  return state.barge > 0 && !atWar();
}

export function audiencesLeft() {
  return atWar() ? 0 : state.aud + (boatReady() ? 1 : 0);
}

// Whether the next audience is the one that keeps the boat at its dock.
export function lastAudience() {
  return state.aud <= 0 && boatReady();
}

export function useAudience() {
  if (state.aud > 0) {
    state.aud--;
  } else {
    state.barge = 0;
  }
}

export function spendWholeSeason() {
  state.aud = 0;
  state.barge = 0;
}
