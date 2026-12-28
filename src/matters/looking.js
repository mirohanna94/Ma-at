// Going to look for yourself. There's time for two of the three things that are there, so what the pharaoh knows depends on
// what they thought of looking at. Afterwards they can tell people that they've been, and see who holds up.
// It works in any matter that has an entry in looking-text.js.
import { holdsUp } from "./oath.js";
import { BACK, LOOKS } from "./looking-text.js";
import { learned } from "./tools.js";

const ENOUGH = 2;

const byTruth = (lines, truth) => lines[truth] || lines.any;

// Everything of this sort that can be asked now. `tell` makes a scene that goes on to the next questions, `plain` makes one
// that doesn't, `next` lists those questions, and `cameOut` marks the truth as known.
export function lookQuestions(matter, { tell, plain, cameOut }) {
  const look = LOOKS[matter.kind];
  if (!look) {
    return [];
  }
  const known = learned(matter);
  const seen = (known.looked = known.looked || []);
  const faced = (known.faced = known.faced || []);

  const spots = () =>
    seen.length < ENOUGH
      ? Object.keys(look.spots)
          .filter((spot) => !seen.includes(spot))
          .map((spot) => ({ name: "spot", t: look.spots[spot].t, f: () => find(spot) }))
      : [];
  const find = (spot) => {
    seen.push(spot);
    const text = byTruth(look.spots[spot].text, matter.truth);
    const left = spots();
    return left.length
      ? { ...plain(look.who, "look." + spot, text), opts: [...left, { name: "back", t: BACK, f: goBack }] }
      : tell(look.who, "look." + spot, text);
  };
  const goBack = () => tell("vizier", "look.back", BACK_AGAIN);

  if (!seen.length) {
    return [
      {
        name: "look",
        t: look.t,
        f: () => ({ ...plain(look.who, "look.arrive", look.arrive), opts: spots() }),
      },
    ];
  }
  return Object.keys(look.faced)
    .filter((role) => !faced.includes(role))
    .map((role) => ({
      name: "face",
      role,
      t: look.faced[role].t,
      f: () => {
        faced.push(role);
        const { lying, breaks, holds, truths } = look.faced[role];
        if (!lying.includes(matter.truth)) {
          return tell(role, "faced." + role, byTruth(truths, matter.truth));
        }
        if (holdsUp(matter.people[role], true) === "steady") {
          return tell(role, "faced." + role, holds);
        }
        cameOut(role);
        return tell(role, "faced." + role, breaks[matter.truth], "afraid");
      },
    }));
}

const BACK_AGAIN = [
  "They’re all where we left them, my lord, and I don’t think that anybody has said a word while we were gone. What would you like to do now?",
];
