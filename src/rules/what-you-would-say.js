// Which answers the pharaoh can give. Somebody timid never thinks of the bold answer, so the player doesn't see it, and
// some answers only come to a certain kind of pharaoh. Three fields on an answer decide it:
//   only: "devout"            nobody else thinks of it
//   unlike: "very gentle"     somebody like this would never say it
//   tags: { mercy: -2 }       the same tags that doDeed takes. What is unlike whom follows from them.
// "gentle" is everybody who leans that way, and "very gentle" only those at the end of the slider. Several are written
// with a comma. The mild answers stay for everybody, so a pharaoh can still turn into somebody else, a step at a time.
import { pullsOf } from "./nature.js";
import { ENDS, is } from "./sliders.js";
import { state } from "./state.js";

const FAR = 0.75; // a deed that pulls this hard is out of reach for all who lean the other way
const SOME = 0.45; // and this hard, for those at the very end
const REAL_CHOICES = 2; // left in every scene that had them

// [word, whether only the end of the slider counts]
const wordsIn = (list = "") =>
  list
    .split(",")
    .map((word) => word.trim())
    .filter(Boolean)
    .map((word) => [word.replace("very ", ""), word.startsWith("very ")]);

const fits = (list) => wordsIn(list).some(([word, very]) => is(state.king, word, very));

export const comesToMind = ({ only }) => !only || !state.king?.tr || fits(only);

// How far an answer is from who the pharaoh is: 0 if they might well say it.
function distance({ unlike, tags }) {
  const far = (word, very) => (is(state.king, word, very) ? (very ? 1 : 2) : 0);
  const written = wordsIn(unlike).map(([word, very]) => far(word, very));
  const followed = pullsOf(tags).map((pull, slider) => {
    const opposite = ENDS[slider][pull > 0 ? 0 : 1];
    const size = Math.abs(pull) + 0.001;
    return size >= FAR ? far(opposite, false) : size >= SOME ? far(opposite, true) : 0;
  });
  return Math.max(0, ...written, ...followed);
}

const canBePaid = (option) => !option.ok || option.ok();

// The answers to show. There are always two real ones left if there were two before, and questions don't count. If too
// few are left, the least unlikely come back.
export function offered(options) {
  const possible = options.filter((option) => canBePaid(option) && comesToMind(option));
  if (!state.king?.tr) {
    return possible;
  }
  const isReal = (option) => !option.asking;
  const kept = new Set(possible.filter((option) => !distance(option)));
  const wanted = Math.min(REAL_CHOICES, possible.filter(isReal).length);
  const next = possible
    .filter((option) => !kept.has(option))
    .sort((one, other) => distance(one) - distance(other));
  while ([...kept].filter(isReal).length < wanted) {
    kept.add(next.shift());
  }
  return possible.filter((option) => kept.has(option));
}
