// Lets a choice come back months later, as often as you like. A story is registered once, by name, with a function that
// gets the facts it was left with and returns a scene, or null if there's nothing to say any more. The save keeps only
// the name, the month and the facts, so facts must be plain values: names, numbers and ids, never functions.
//
//   story("calf-boy", ({ boy }) => ({ who: "folk", mood: "pleased", text: boy + " has been to see him.", opts: [...] }));
//   later("calf-boy", [2, 4], { boy: "Pay" });
//
// A story's choices may call later() again, so one decision can come back after 1 month, then 3, then 9.
import { queueScene } from "./chronicle.js";
import { randInt } from "./random.js";
import { state } from "./state.js";

const TOO_LATE = 12; // months after which nobody would bother to mention it
const STORIES = {};

export const story = (name, tell) => (STORIES[name] = tell);
export const storyNames = () => Object.keys(STORIES);

// Saves made before this existed have none.
const waiting = () => (state.later = state.later || { month: 0, due: [] });

// `wait` is a number of months, or [fewest, most].
export function later(name, wait, facts = {}) {
  const store = waiting();
  const months = Array.isArray(wait) ? randInt(...wait) : wait;
  store.due.push({ story: name, at: store.month + months, reign: state.reign, facts });
}

// Call once a month. Pass true if somebody has already come back this month: then the rest wait for the next one.
// Returns whether anybody has spoken.
export function laterPassMonth(spokenAlready) {
  const store = waiting();
  store.month++;
  let spoken = spokenAlready;
  const due = store.due
    .filter((item) => item.reign === state.reign && store.month - item.at <= TOO_LATE)
    .sort((one, other) => one.at - other.at);
  store.due = due.filter((item) => {
    if (spoken || item.at > store.month) {
      return true;
    }
    const scene = STORIES[item.story] && STORIES[item.story](item.facts);
    if (scene) {
      queueScene(scene);
      spoken = true;
    }
    return false;
  });
  return !!spoken;
}
