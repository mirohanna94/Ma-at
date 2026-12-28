// People the pharaoh has judged come back in somebody else's trouble, and they haven't forgotten how it went. Somebody who
// was wronged expects nothing. Somebody who was treated kindly finds it harder to lie. And everybody in the hall remembers
// too, which proves nothing about this time.
import { pick, random } from "../rules/random.js";
import { is, lineFor } from "../rules/sliders.js";
import * as say from "./familiar-text.js";
import { fill, learned, matterStore } from "./tools.js";

export const returning = { chance: 0.4, after: 4 }; // how likely, and how many months it takes
const REMEMBERED = 8; // hearings kept for this

// What the first matter was about, as they'd say it.
const OVER = {
  thief: "over the missing {goods}",
  quarrel: "over that {thing}",
  short: "over a cargo of {load}",
  will: "over a mother’s {estate}",
  oracle: "over a {thing} and what the god said about it",
  husband: "over a husband who came home",
  runaway: "over that business at the {place}",
};

// Which judgements went against somebody, where the kind's own `oaths` don't say so.
const AGAINST = {
  thief: { fellow: ["fellowPays", "fellowGoes"] },
  will: { left: ["stands"] },
};
const DID_IT = { thief: { fellow: ["other"] }, short: { captain: ["captain"] } };
// After these, they've lost their place there, and can't come back in it.
const GONE = { accused: ["sack"], caller: ["turn", "callerPays"], captain: ["whip"] };

// The parts that people from one matter can have in another.
const PLACES = {
  quarrel: ["caller", "other"],
  will: ["left"],
  oracle: ["owner"],
};

const pastOf = () => {
  const store = matterStore();
  store.past = store.past || [];
  return store.past;
};

// Called when the pharaoh has settled something, and again if a word alone changed how it ended.
export function rememberHearing(matter, way) {
  const { kind, truth, people, parts, id } = matter;
  if (!OVER[kind]) {
    return;
  }
  const store = matterStore();
  const { known, culprit, ending } = learned(matter);
  const entry = {
    id,
    kind,
    way,
    truth,
    people,
    parts,
    ending,
    known: Boolean(known || culprit),
    month: store.month,
  };
  store.past = [...pastOf().filter((past) => past.id !== id), entry].slice(-REMEMBERED);
}

// What became of somebody the first time: wronged, caught, spared, fooled, believed or bribed.
export function howItWent(kinds, past, role) {
  const oath = ((kinds[past.kind] || {}).oaths || {})[role];
  if (past.kind === "will" && role === "left" && !["lied", "forged"].includes(past.truth)) {
    return null; // nobody had wronged them, and they weren't lying either
  }
  const against = oath ? oath.punishedBy : (AGAINST[past.kind] || {})[role] || [];
  const didIt = (oath ? oath.lies : (DID_IT[past.kind] || {})[role] || []).includes(past.truth);
  if (oath && oath.unclear === past.truth) {
    return null;
  }
  if (against.includes(past.way)) {
    return past.ending === "bribed" ? "bribed" : !didIt ? "wronged" : past.ending ? "spared" : "caught";
  }
  return !didIt ? "believed" : past.known ? "spared" : "fooled";
}

const kept = (past, role) => past.people[role] && !(GONE[role] || []).includes(past.way);

// Puts somebody from an earlier hearing into a new matter, whose people and parts it changes. Returns what is said to open
// it, if that has to be different.
export function bringBack(kinds, matter) {
  const store = matterStore();
  const waiting = store.due.map(({ id }) => id);
  const ready = pastOf().filter(
    (past) => store.month - past.month >= returning.after && !waiting.includes(past.id) && !past.back,
  );
  const choices = ready.flatMap((past) => {
    if (past.kind === matter.kind) {
      const role = { thief: "accused", short: "captain" }[past.kind];
      return role && kept(past, role) ? [{ past, from: role, to: role }] : [];
    }
    return Object.keys(PLACES[matter.kind] ? past.people : {})
      .filter((role) => kinds[past.kind].oaths[role] || (AGAINST[past.kind] || {})[role])
      .map((from) => ({ past, from, to: pick(PLACES[matter.kind]) }));
  });
  const taken = ({ to, person }) =>
    Object.entries(matter.people).some(([role, other]) => role !== to && other.n === person.n);
  const able = choices.filter(
    ({ past, from, to }) => howItWent(kinds, past, from) && !taken({ to, person: past.people[from] }),
  );
  if (!able.length || random() > returning.chance) {
    return null;
  }
  const { past, from, to } = pick(able);
  past.back = 1; // only once, so that the same people don't fill the hall
  matter.people[to] = { ...past.people[from] };
  matter.familiar = { role: to, how: howItWent(kinds, past, from), over: fill(past, OVER[past.kind]) };
  if (past.kind !== matter.kind) {
    matter.people[to].r = "Has stood here before";
    return to === "caller" ? say.COMPLAINS_AGAIN : null;
  }
  if (matter.kind === "thief") {
    const { caller } = past.people;
    const same = kept(past, "caller") && !Object.values(matter.people).some(({ n }) => n === caller.n);
    matter.parts = { ...past.parts };
    if (same) {
      matter.people.caller = { ...caller };
    }
    matter.familiar.again = 1;
    return say.STORE_AGAIN[same ? "same" : "new"];
  }
  return say.BOAT_AGAIN;
}

const about = ({ familiar }, text) =>
  text.replace(/\bX(?=\})/g, familiar.role).replace(/\{OVER\}/g, familiar.over);

// What the pharaoh can say to them about it. `tell` goes on to the other questions, `plain` doesn't.
export function familiarQuestions(kind, matter, { tell, plain, cameOut }) {
  const { familiar } = matter;
  const { reminded, known, culprit } = learned(matter);
  if (!familiar || reminded || known || culprit) {
    return [];
  }
  const { role, how } = familiar;
  const person = matter.people[role];
  const { lies = [], owns = {} } = (kind.oaths || {})[role] || {};
  const lying = lies.includes(matter.truth);

  // Being treated well, or being told that you were wronged, is hard to lie to unless somebody is harsh and doubts the god.
  const lean = (words) => () => {
    if (!lying) {
      return tell(role, "familiar", about(matter, lineFor(person, words.honest)));
    }
    if (is(person, "harsh") || is(person, "doubting", true)) {
      return tell(role, "familiar", about(matter, words.holds[how] || words.holds.any || words.holds));
    }
    cameOut(role);
    return tell(
      role,
      "familiar",
      (words.breaks[how] || words.breaks.any || words.breaks) + " " + (owns[matter.truth] || owns.any),
      "afraid",
    );
  };
  const answer = (name, f) => ({ name, t: about(matter, say.LEAN[name]), f });
  return [
    {
      name: "familiar",
      role,
      t: about(matter, say.KNOW_YOU),
      f: () => {
        learned(matter).reminded = 1;
        return {
          ...plain(
            role,
            "familiar",
            about(matter, lineFor(person, say.REMEMBERS[how])),
            how === "wronged" ? "hurt" : "calm",
          ),
          opts: [
            how === "wronged" ? answer("sorry", lean(say.SORRY)) : answer("trust", lean(say.TRUST)),
            answer("apart", () =>
              tell(role, "familiar", how === "wronged" ? say.APART.wronged : say.APART.any),
            ),
          ],
        };
      },
    },
  ];
}

// What everybody is thinking before a judgement, or nothing.
export function reminder(matter) {
  const { familiar } = matter;
  if (!familiar) {
    return null;
  }
  const { how } = familiar;
  const heard = { wronged: "bad", caught: "bad", spared: "lenient", bribed: "lenient" }[how] || "good";
  return say.REMINDS[heard].map((line) => about(matter, line));
}

// In private, somebody punished for a second time says so.
export function secondTime(matter, role, guilty) {
  const { familiar } = matter;
  if (!familiar || familiar.role !== role || !["wronged", "caught"].includes(familiar.how)) {
    return null;
  }
  const honestBefore = familiar.how === "wronged";
  return honestBefore === guilty ? null : about(matter, say.TWICE[guilty ? "guilty" : "honest"]);
}
