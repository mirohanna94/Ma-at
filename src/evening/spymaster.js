// Having somebody followed for one night. The spymaster stays at court and sends other people out. How true the report is
// depends on the spymaster's own sliders, and the pharaoh is never told for certain.
import { fill, words } from "../matters/tools.js";
import { pick, random } from "../rules/random.js";
import { is, lineFor } from "../rules/sliders.js";
import { state } from "../rules/state.js";
import * as say from "../text/night-spy.js";

const spymaster = () => state.pers.eyes;
export const spySays = (lines) => lineFor(spymaster(), lines);

// "true", "mis" for an honest mistake, "afraid" for bad news made to sound better, or "lied" when somebody has paid for it.
// src/army/spy.js answers in the same four words. Once both are in the game, there should be one of them.
export function spymasterIs() {
  const person = spymaster();
  const bribed = is(person, "grasping", true) ? 0.35 : is(person, "grasping") ? 0.15 : 0;
  if (random() < bribed * (is(person, "guarded") ? 1.3 : 0.5)) {
    return "lied";
  }
  if (is(person, "timid") && is(person, "guarded") && random() < (state.spymastersKilled ? 0.4 : 0.2)) {
    return "afraid";
  }
  return random() < (person.honest < 0.4 ? 0.25 : 0.1) ? "mis" : "true";
}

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

const nothing = (matter, role) => fill(matter, pick(say.NOTHING).replace(/\bS(?=\})/g, role));

// What comes back about `role`. `how` is what spymasterIs said.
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
