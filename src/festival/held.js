// Tells the rest of the game that a festival has been held, and asks it the few things that a festival needs to know about the
// gods. It imports nothing but the state, so that anybody can listen without the two needing each other.
//
//   onFestival(({ god, city, size, turn }) => ...)     `size` is 1 for one city, and 2 for all of Egypt. `city` is null then
//   askAboutGods({ isBanned, followersOf, letsSlip })  answers instead of the plain ones below. `letsSlip(city)` gives what
//                                                      somebody at a lamp says who names their own god, or null. It has the
//                                                      same shape as the others in slips.js: { who, mood, text, answers }
import { state } from "../rules/state.js";

const listeners = [];
export const onFestival = (listener) => listeners.push(listener);

// Until somebody knows better: no god is banned, half of every city follows her, and nobody gives their own god away.
const plain = { isBanned: () => false, followersOf: () => 50, letsSlip: () => null };
const answers = { ...plain };
export const askAboutGods = (better) => Object.assign(answers, better);
export const isBanned = (god) => answers.isBanned(god);
export const followersOf = (god, city) => answers.followersOf(god, city);
export const letsSlip = (city) => answers.letsSlip(city);

/** Missing until the winemakers have spoken of one. docs/STATE.md says what is in it. */
export const festivalStore = () => (state.festival ??= { count: 0 });
export const lastFestival = () => state.festival?.last ?? null;

export function festivalIsHeld(god, city, size) {
  const facts = { god, city, size, turn: state.turn };
  const store = festivalStore();
  store.last = { ...facts };
  store.count++;
  listeners.forEach((listener) => listener({ ...facts }));
  return facts;
}
