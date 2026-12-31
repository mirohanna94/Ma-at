// Puts a scene about the enemy in the queue. Only one waits at a time, so that nothing is said about a march that is over.
import { queueScene } from "../rules/chronicle.js";
import { withQuestions } from "../rules/questions.js";
import { state } from "../rules/state.js";
import { fill } from "./enemies.js";
import { ENDS, is, lineFor } from "../rules/sliders.js";

export const queueMarch = (scene) => queueScene({ ...scene, march: 1 });
export const marchWaits = () => state.q.some((scene) => scene.march);

export const speak = (who, mood, text, { asks = [], opts, more, ...rest } = {}) =>
  withQuestions({ who, mood, text: fill(text, more), asks, ...(opts ? { opts } : {}), ...rest });

// A question with one answer.
export const asked = ({ t }, text, { mood = "calm", who, more, does } = {}) => ({
  t: fill(t, more),
  mood,
  text: fill(text, more),
  ...(who ? { who } : {}),
  ...(does ? { does } : {}),
});

// An order. `does` runs first, and what it gives back takes the place of the answer.
export const order = (
  { t, sub, text, unlike },
  does,
  { mood = "calm", who, ok, more, says = text } = {},
) => ({
  t: fill(t, more),
  unlike,
  ...(sub ? { sub: fill(sub, more) } : {}),
  ...(ok ? { ok } : {}),
  f: () => {
    const next = does ? does() : undefined;
    return next !== undefined ? next : { mood, text: fill(says, more), ...(who ? { who } : {}) };
  },
});

// Like lineFor, but only somebody at the very end of a slider stands out. Everybody else says what anybody would.
export const byNature = (person, lines) =>
  lineFor(
    person,
    Object.fromEntries(
      Object.entries(lines).filter(
        ([word]) => word === "any" || !ENDS.flat().includes(word) || is(person, word, true),
      ),
    ),
  );
