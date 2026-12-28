// Everyone who lives in the Two Lands, and the people who can be summoned when the workers aren't enough.
//
// The people you place are only the ones called up to work for the pharaoh. Egypt had about 2.4 to 3.6 million people in
// the time of the Ramesses pharaohs (Baer's estimate, in Butzer, Early Hydraulic Civilization in Egypt).
import { note } from "./chronicle.js";
import { doDeed } from "./feelings.js";
import { cheerEveryone } from "./moods.js";
import { state } from "./state.js";
import { MOST_TOWNSPEOPLE } from "./work.js";

const AT_FIRST = 2900; // in thousands

export function populationInThousands() {
  return state.souls || AT_FIRST;
}

export function populationText() {
  return (Math.round(populationInThousands() / 10) * 10000).toLocaleString("en");
}

// Once a year, after the harvest has been eaten or not. Returns the change, such as 0.01 for one more in a hundred.
export function populationPassYear() {
  const hungry = (state.hungryYear || 0) > 0;
  const content = state.cities.reduce((sum, city) => sum + city.folk, 0) / state.cities.length;
  const change =
    (hungry ? -0.03 : state.lastYield >= 58 ? 0.015 : state.lastYield < 38 ? -0.01 : 0.005) +
    (state.sick ? -0.01 : 0) +
    (content < 38 ? -0.01 : content > 60 ? 0.005 : 0);
  state.souls = Math.max(1200, Math.round(populationInThousands() * (1 + change)));
  state.hungryYear = 0;
  if (Math.abs(change) >= 0.015) {
    note(
      `The scribes have counted the people. There are about ${populationText()} in the Two Lands, ${change > 0 ? "more" : "fewer"} than last year.`,
      change > 0 ? "good" : "bad",
    );
  }
  return change;
}

export function callUpTownspeople(change) {
  state.called = Math.max(0, Math.min(MOST_TOWNSPEOPLE, (state.called || 0) + change));
}

// The season is over, and they go home and complain.
export function townspeopleGoHome() {
  const called = state.called || 0;
  if (!called) {
    state.calledBefore = Math.max(0, (state.calledBefore || 0) - 1);
    return;
  }
  const again = state.calledBefore > 0;
  cheerEveryone(-(again ? 13 : 9) * called);
  doDeed("You summoned people who had already done their share", {
    bread: -called,
    justice: -called,
  });
  note(
    again
      ? "You summoned people from their homes again. In every town they’re shouting at the scribes who came to fetch them."
      : "The people you summoned have gone home, and they’ve told everyone what they think of you.",
    "bad",
  );
  state.called = 0;
  state.calledBefore = 3;
}
