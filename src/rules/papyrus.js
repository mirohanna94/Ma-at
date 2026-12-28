// Papyrus: made beside the river by crews in their own city, taken to the palace by boat, and used up by the scribes who
// keep the count of the stores. Without it nobody writes anything down, so the pharaoh only hears guesses, and people who
// can reach the stores begin to help themselves. The amounts are in hundreds of rolls. Who is good at making it is in
// workshops.js, the boats are in metals.js, and what happens as a season ends is in papyrus-season.js.
import { FULL_CREW } from "./city-crews.js";
import { loadsOnTheRiver } from "./metals.js";
import { state } from "./state.js";
import { shopSkill } from "./workshops.js";

export const SCRIBES_USE = 1; // a season
const FATHER_LEFT = 5;
const MADE = { other: 1.6, good: 2.8, best: 4 }; // by a full crew in a season

export const round = (number) => Math.round(number * 10) / 10;

// Missing in games saved before the scribes ran out of anything.
export function papyrus() {
  return (state.papyrus ??= { n: FATHER_LEFT, short: 0, gone: { grain: 0, gold: 0 } });
}
const look = () => state.papyrus || { n: FATHER_LEFT, short: 0, gone: { grain: 0, gold: 0 } };

export const seasonsOfPapyrus = () => Math.floor(look().n / SCRIBES_USE);
export const papyrusOnTheWay = () => loadsOnTheRiver().filter((load) => load.metal === "papyrus");

// Whether somebody still writes down what goes in and out of the stores.
export const storesAreCounted = () => !look().short;

export const papyrusMade = (crew) => round((MADE[shopSkill(crew, "scrolls")] * crew.men) / FULL_CREW);

// What the pharaoh is told there is, when nobody has counted it. `shown` is the amount in the unit on the screen. The guess
// stays the same all season, and gets worse with each season that passes.
export function guessAt(thing, shown) {
  if (storesAreCounted() || shown <= 0) {
    return shown;
  }
  const seed =
    Math.sin((state.turn + 1) * 12.9898 + thing.length * 78.233 + thing.charCodeAt(1)) * 43758.5453;
  const lean = (seed - Math.floor(seed)) * 2 - 1;
  const wrong = 1 + lean * Math.min(0.35, 0.1 + look().short * 0.05);
  return Math.max(1, Number((shown * wrong).toPrecision(shown < 100 ? 1 : 2)));
}

// A boat has come to the palace. Called from metals.js.
export function papyrusArrives({ n }) {
  papyrus().n = round(papyrus().n + n);
}
