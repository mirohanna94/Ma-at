// Decides who calls out from the map this month. The old priest always does while his temple comes down. Besides him one
// person at most speaks up, somebody in trouble before anybody else, so that the map stays calm.
import { CITIES } from "../text/cities.js";
import { MAP_VOICES, QUARREL_VOICE } from "../text/map-voices.js";
import { PRIEST_PLEADS } from "../text/old-temple.js";
import { crewById } from "./city-crews.js";
import { quarrelAt } from "./quarrels.js";
import { state } from "./state.js";
import { monthNow } from "./time.js";

const HUNGRY = 14; // grain left in the store

const TRUE_NOW = {
  died: (place) => state.shortAt === place && state.turn - state.diedAt <= 1,
  hungry: () => state.grain < HUNGRY,
  fed: () => state.grain >= HUNGRY,
  low: () => state.flood === "low",
};
const TROUBLE = ["died", "hungry", "low"];

function lineAt(place) {
  return MAP_VOICES[place].find(
    ({ months, season = state.season, when }) =>
      months.includes(monthNow()) && season === state.season && (!when || TRUE_NOW[when](place)),
  );
}

function quarrelling() {
  const place = state.quarrel?.place;
  const other = place && quarrelAt(place) && crewById(state.quarrel.other);
  return other && { place, t: QUARREL_VOICE(CITIES[other.city].n) };
}

// `place` is where the speaker works, and `t` is what they say.
export function voicesNow() {
  const priest = state.at.old && PRIEST_PLEADS[monthNow() - 1];
  const voices = priest ? [{ place: "old", t: priest }] : [];
  const quarrel = quarrelling();
  if (quarrel) {
    return [...voices, quarrel];
  }
  const busy = Object.keys(MAP_VOICES).filter((place) => state.at[place] > 0 && lineAt(place));
  const inTrouble = busy.filter((place) => TROUBLE.includes(lineAt(place).when));
  const from = inTrouble.length ? inTrouble : busy;
  if (from.length) {
    // Somebody else gets a turn each season.
    const place = from[state.turn % from.length];
    voices.push({ place, t: lineAt(place).t });
  }
  return voices;
}
