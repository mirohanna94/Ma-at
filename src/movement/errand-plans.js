// Plans what somebody does step by step: walks somewhere, picks something up, takes it along and puts it down. Drawn in errands.js.
// Nothing is imported here, so that a plan can be made while the other files are still loading.
export const PACE = 0.52;
export const apart = (from, to) => Math.hypot(to[0] - from[0], to[1] - from[1]);

const listOf = (one) => (one === undefined ? [] : Array.isArray(one) ? one : [one]);

// A step is { to } for a walk, or { does, lasts, faces } for work in one place, with `faces` as [along, away] from the
// person. With `until` it ends at that moment. `takes` picks something up and `puts` puts it down:
// { thing, from or to, size, turned, lift, across, over }. In between they carry it, unless a step has `busy` because their hands are
// needed. Work that `loops` goes on for as long as it lasts, by the `clock` given to drawErrand. `carries` is a list of [thing, turn, lift, size, across]. Gives every step its beginning and its end.
export function errand(start, steps, begin = 0) {
  let [here, begins, facing, holds] = [start, begin, null, []];
  const planned = steps.map((step) => {
    const far = step.to ? apart(here, step.to) : 0;
    const lasts = step.until !== undefined ? step.until - begins : step.to ? far / PACE : step.lasts;
    const faces =
      step.to && far > 0.01 ? [step.to[0] - here[0], step.to[1] - here[1]] : (step.faces ?? facing);
    const [takes, puts] = [listOf(step.takes), listOf(step.puts)];
    holds = holds.filter(([thing]) => !puts.some((put) => put.thing === thing));
    const carries = [...(step.carries ?? []), ...(step.busy ? [] : holds)];
    const whole = {
      ...step,
      ...{ takes, puts, carries, from: here, begins, ends: begins + Math.max(0, lasts), faces },
      faced: facing ?? faces,
    };
    holds = [
      ...holds,
      ...takes.map(({ thing, turned, lift, size, across }) => [thing, turned, lift, size, across]),
    ];
    here = step.to ?? here;
    begins = whole.ends;
    facing = faces;
    return whole;
  });
  return {
    steps: planned,
    lasts: begins,
    named: Object.fromEntries(planned.map((step) => [step.name, step])),
  };
}
