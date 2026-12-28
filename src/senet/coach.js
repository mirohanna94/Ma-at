// Teaches senet while it is played: says each thing once, at the moment when it matters.
import { isRepeat } from "./rules.js";

export function createCoach(words) {
  const told = new Set();
  const once = (key, now = true) => {
    if (!now || told.has(key)) {
      return null;
    }
    told.add(key);
    return words[key];
  };
  let throws = 0;
  return {
    // Before the player throws.
    throwing(match) {
      const mine = match.at[0];
      throws++;
      return (
        once("throw") ||
        once(
          "last",
          mine.some((square) => square === 26),
        ) ||
        once(
          "three",
          mine.some((square) => square === 28),
        ) ||
        once(
          "two",
          mine.some((square) => square === 29),
        ) ||
        once(
          "beauty",
          mine.some((square) => square > 19 && square < 26),
        ) ||
        once("pair", throws > 3)
      );
    },
    // When the sticks have landed and the player picks a piece.
    choosing(moves, count) {
      return (
        once("choose") ||
        once(
          "swap",
          moves.some((move) => move.swap),
        ) ||
        once("again", isRepeat(count))
      );
    },
  };
}
