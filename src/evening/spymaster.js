// Having somebody followed for one night. The spymaster stays at court and sends other people out. How true the report is
// depends on the spymaster's own sliders, and the pharaoh is never told for certain.
import { fill, words } from "../matters/tools.js";
import { pick } from "../rules/random.js";
import { lineFor } from "../rules/sliders.js";
import { state } from "../rules/state.js";
import * as say from "../text/night-spy.js";

const spymaster = () => state.pers.eyes;
export const spySays = (lines) => lineFor(spymaster(), lines);

// The two people in a matter who are worth following: whoever the case is really about.
const WHO = {
  thief: ["caller", "accused"],
  quarrel: ["caller", "other"],
  short: ["captain", "sailor"],
  will: ["left", "heir"],
  oracle: ["caller", "owner"],
  husband: ["caller", "wife"],
  runaway: ["caller", "runner"],
  favour: ["relation"],
  nobles: ["caller", "other"],
};
export const worthFollowing = (matter) => WHO[matter.kind];

// Whether there is something to see at the house of `role`, which nobody likes to have to tell the pharaoh.
export const isTheOne = (matter, role) => say.REPORTS[matter.kind][matter.truth].who === role;

const nothing = (matter, role) => fill(matter, pick(say.NOTHING).replace(/\bS(?=\})/g, role));

// What comes back about `role`. `how` is what spymasterIs (src/army/spy.js) said.
export function reportOn(matter, role, how) {
  const reports = say.REPORTS[matter.kind];
  const right = reports[matter.truth];
  if (how === "true") {
    return right.who === role ? words(matter, "spy", right.text) : nothing(matter, role);
  }
  // A mistake or a lie sounds just like the truth: it's what would have been seen if something else were so. Whoever is
  // afraid, or paid by the one who was followed, says that there was nothing to see.
  const others = Object.keys(reports).filter(
    (truth) => truth !== matter.truth && reports[truth].who === role,
  );
  // Nobody makes up a plot against the pharaoh.
  const wrong = others.filter((truth) => truth !== "plot");
  if ((right.who === role && how !== "mis") || !wrong.length) {
    return nothing(matter, role);
  }
  return fill(matter, reports[pick(wrong)].text);
}

export const wasWrong = (matter, { role, how }) =>
  how !== "true" && (say.REPORTS[matter.kind][matter.truth].who === role || how !== "afraid");
