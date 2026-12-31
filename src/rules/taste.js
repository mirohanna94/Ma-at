// What somebody makes of a jar of wine. Some love it, some are offended to be offered any, and some would rather have had gold.
// Everybody at court and in the cities has a taste of their own, which stays the same and is never shown. It leans a little on
// what they are like, but not enough to guess it from that: the pharaoh has to ask those who pour for them.
import { random } from "./random.js";
import { is } from "./sliders.js";

export const TASTES = ["likes", "offended", "gold"];

const leaning = (person) => ({
  likes: 4 + (is(person, "generous") ? 1 : 0) + (is(person, "open") ? 1 : 0),
  offended: 2 + (is(person, "devout", true) ? 1 : 0) + (is(person, "harsh", true) ? 1 : 0),
  gold: 2 + (is(person, "grasping") ? 2 : 0),
});

/** `cup` is decided the first time that anybody asks. */
export function tasteOf(person) {
  if (!person.cup) {
    const weights = leaning(person);
    let left = random() * TASTES.reduce((sum, taste) => sum + weights[taste], 0);
    person.cup = TASTES.find((taste) => (left -= weights[taste]) < 0) ?? "likes";
  }
  return person.cup;
}

const LIKES_IT = { 1: -6, 2: 12, 3: 20 }; // by how good the wine really is, and not by what's written on it
const WORTH = { offended: -9, gold: 3 };
const GOLD_WORTH = { likes: 9, offended: 9, gold: 18 };
const AGAIN = 3; // seasons in which a second gift counts for half
const LABEL_HELPS = 1.25;

/** How much more, or less, they think of whoever gave it. */
export function giftMoves(person, gift, turn, { quality = 2, labelled } = {}) {
  const taste = tasteOf(person);
  const change =
    gift === "gold"
      ? GOLD_WORTH[taste]
      : taste === "likes"
        ? LIKES_IT[quality] * (labelled && quality > 1 ? LABEL_HELPS : 1)
        : WORTH[taste];
  const again = turn - (person.given ?? -99) < AGAIN;
  return change > 0 && again ? change / 2 : change;
}
