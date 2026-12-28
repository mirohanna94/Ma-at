// Asking somebody what they believe, and taking them to swear before the god. It works in any matter: a kind says in
// `oaths` who can be asked, when they'd be lying, what they'd swear to, and what they say if they can't go through with it.
//
// Whether somebody holds up depends on how devout they are, and on how brave. Somebody devout can't lie to a god, and
// somebody who doubts can do it easily. An honest person can shake so much that they look guilty. So an oath is worth
// only as much as what the swearer believes, and that is what the pharaoh has to find out.
import * as say from "./oath-text.js";
import { learned } from "./tools.js";

const DEVOUT = 2; // its place among the five sliders: 0 is very devout, and 3 is very doubting
const devoutOf = ({ tr }) => (tr ? tr[DEVOUT] : 1); // people in older saves have none

// Puts the person's own part in the matter in place of S: "{he:S}" becomes "{he:accused}".
const named = (role, line) =>
  Array.isArray(line) ? line.map((one) => named(role, one)) : line.replace(/\bS(?=\})/g, role);

export function holdsUp(person, lying) {
  const doubt = devoutOf(person);
  if (lying) {
    if (doubt === 0 || (doubt === 1 && !person.brave)) {
      return "breaks";
    }
    return doubt === 1 || (doubt === 2 && !person.brave) ? "dodges" : "steady";
  }
  if (doubt === 0 && !person.brave) {
    return "shakes";
  }
  return doubt === 3 ? "shrugs" : "steady";
}

const oathOf = (matter, role) => {
  const known = learned(matter);
  known.oaths = known.oaths || {};
  return (known.oaths[role] = known.oaths[role] || {});
};
const sworn = (matter, role) => (learned(matter).oaths || {})[role]?.sworn;

// Everything that can still be asked of `role`. `tell` makes a scene that goes on to the next questions, `plain` makes
// one that doesn’t, and `cameOut` marks the truth as known.
export function oathQuestions(kind, matter, role, { tell, plain, cameOut }) {
  const person = matter.people[role];
  const { lies, claim, owns, adds } = kind.oaths[role];
  const oath = oathOf(matter, role);
  const lying = lies.includes(matter.truth);
  const does = holdsUp(person, lying);
  const line = (text) => named(role, text);
  const key = (name) => "oath." + name; // shared, so that two people in one matter don’t say the same

  const believe = () => {
    oath.believed = 1;
    return [role, key("believe" + devoutOf(person)), line(say.BELIEFS[devoutOf(person)]), "calm"];
  };
  const upsets = { breaks: "afraid", shakes: "afraid" };
  const answer = (lines, name) => {
    let after = "";
    if (does === "breaks") {
      cameOut();
      after = " " + (owns[matter.truth] || owns.any);
    } else if (adds && adds.truth === matter.truth && devoutOf(person) < 2 && name === "swear") {
      learned(matter).hinted = 1;
      after = " " + adds.text;
    }
    const full = line(lines[does]).map((one) => one.replace("{claim}", claim) + after);
    return tell(role, key(name + does), full, upsets[does] || "calm");
  };
  const swear = () => {
    oath.sworn = does;
    return answer(say.SWEARS, "swear");
  };
  const atTemple = (spoken) => ({
    ...plain(...spoken),
    opts: [
      { name: "go", t: line(say.ASK.go), f: swear },
      ...(oath.believed ? [] : [{ name: "before", t: line(say.ASK.before), f: () => atTemple(believe()) }]),
      {
        name: "home",
        t: say.ASK.home,
        f: () => {
          oath.sworn = "excused";
          return tell(role, key("excused" + lying), say.EXCUSED[lying ? "lying" : "honest"], "calm");
        },
      },
    ],
  });

  const questions = [];
  if (!oath.believed) {
    questions.push({ name: "believe", t: line(say.ASK.believe), f: () => tell(...believe()) });
  } else if (!oath.held && !oath.sworn) {
    questions.push({
      name: "hold",
      t: line(say.ASK.hold),
      f: () => {
        oath.held = 1;
        return answer(say.HOLDS, "hold");
      },
    });
  }
  if (!oath.sworn) {
    questions.push({
      name: "swear",
      t: line(say.ASK.swear),
      f: () =>
        atTemple([
          "priest",
          key("arrive"),
          line(say.ARRIVE.map((one) => one + " " + say.WAITS[devoutOf(person)])),
        ]),
    });
  } else if (!oath.asked && say.MADE_OF[oath.sworn]) {
    questions.push({
      name: "made",
      t: line(say.ASK.made),
      f: () => {
        oath.asked = 1;
        return tell("priest", key("made" + oath.sworn), line(say.MADE_OF[oath.sworn]));
      },
    });
  }
  return questions.map((question) => ({ ...question, role }));
}

// The vizier's words before a judgement, once `role` has sworn and nothing has come out.
export const wordsIfSworn = (matter, role) =>
  sworn(matter, role) && sworn(matter, role) !== "excused" ? named(role, say.JUDGE_SWORN) : null;

// Every other time, what comes back is the oath itself: somebody who swore truly and was punished for it, or somebody who
// swore falsely and was believed.
export function oathEcho(kind, matter, way) {
  for (const role in kind.oaths || {}) {
    const oath = sworn(matter, role);
    if (!oath || ["excused", "breaks"].includes(oath) || matter.id % 2) {
      continue;
    }
    const { lies, unclear, claim, punishedBy } = kind.oaths[role];
    const punished = punishedBy.includes(way);
    const lying = lies.includes(matter.truth);
    const knownLiar = learned(matter).known || learned(matter).culprit;
    if (punished && !lying && unclear !== matter.truth) {
      return { path: "oath.wronged", ...withName(role, claim, say.OATH_ECHOES.wronged) };
    }
    if (!punished && lying && !knownLiar && oath === "steady" && way !== "left") {
      return { path: "oath.falsely", ...withName(role, claim, say.OATH_ECHOES.falsely) };
    }
  }
  return null;
}

function withName(role, claim, echo) {
  const line = (text) => named(role, text).replace("{claim}", claim);
  return {
    ...echo,
    who: echo.who === "S" ? role : echo.who,
    text: line(echo.text),
    opts: echo.opts.map((option) => ({
      ...option,
      t: line(option.t),
      did: line(option.did),
      text: line(option.text),
    })),
  };
}
