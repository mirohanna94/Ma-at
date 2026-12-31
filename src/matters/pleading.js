// Asking the one who was wronged what they want, and hearing in private from the one who has just been punished. Then the
// pharaoh can hold firm, soften it, or take a bribe, and each of those comes back later in its own way.
import { lineFor } from "../rules/sliders.js";
import { secondTime } from "./familiar.js";
import * as say from "./pleading-text.js";
import { learned } from "./tools.js";

// Who was wronged, and by whom, for each truth in which somebody was.
const WRONGED = {
  thief: { framed: ["accused", "caller"], spite: ["accused", "caller"], miscount: ["accused", "caller"] },
  quarrel: { caller: ["caller", "other"], other: ["other", "caller"] },
  will: { lied: ["left", "heir"], forged: ["left", "heir"] },
  oracle: { paid: ["caller", "owner"] },
  husband: { himself: ["caller", "wife"], stranger: ["wife", "caller"] },
  nobles: { caller: ["caller", "other"], other: ["other", "caller"] },
  runaway: { beaten: ["runner", "caller"], saw: ["runner", "caller"], stole: ["caller", "runner"] },
};

// The judgements that punish somebody: who, the truths in which they had earned it, and what less would be.
const PUNISHES = {
  thief: {
    sack: {
      who: "accused",
      earned: ["greedy", "hungry"],
      less: "Then you’ll keep the work, and somebody will go in with you from now on.",
    },
    turn: {
      who: "caller",
      earned: ["framed", "spite"],
      less: "Then you may go on working there, but you’ll give up the key.",
    },
    fellowGoes: {
      who: "fellow",
      earned: ["other"],
      less: "Then you may stay, and pay it back when you can.",
    },
  },
  quarrel: {
    callerPays: {
      who: "caller",
      earned: ["other", "nobody"],
      less: "Then pay half of it, and we’ll call it settled.",
    },
    otherPays: {
      who: "other",
      earned: ["caller", "nobody"],
      less: "Then pay half of it, and we’ll call it settled.",
    },
  },
  short: {
    whip: {
      who: "captain",
      earned: ["captain", "crew"],
      less: "Then nobody will be beaten. You’ll keep the boat, and pay what you can.",
    },
    replace: {
      who: "captain",
      earned: ["captain", "crew"],
      less: "Then pay half of it, and keep your sail.",
    },
  },
  will: {
    turned: {
      who: "heir",
      earned: ["lied", "forged"],
      less: "Then you may choose something of hers to keep.",
    },
  },
  oracle: {
    pays: { who: "caller", earned: ["did"], less: "Then pay half of it, and I’ll pay the rest." },
    ownerPays: {
      who: "owner",
      earned: ["paid"],
      less: "Then pay half of it, and tell them all you’re sorry.",
    },
  },
  husband: {
    away: {
      who: "caller",
      earned: ["stranger", "friend"],
      less: "Then you may stay in the town, as long as you leave her alone.",
    },
  },
  nobles: {
    callerPays: {
      who: "caller",
      earned: ["other", "both", "plot"],
      less: "Then pay half of it, and we’ll call it settled.",
    },
    otherPays: {
      who: "other",
      earned: ["caller", "both", "plot"],
      less: "Then pay half of it, and we’ll call it settled.",
    },
  },
  runaway: {
    back: {
      who: "runner",
      earned: ["stole"],
      less: "Then go back until the harvest, and after that you’re free.",
    },
    pays: {
      who: "caller",
      earned: ["beaten", "saw"],
      less: "Then pay half of it, and be kinder to the rest.",
    },
  },
};

// Puts people's own parts in the matter in place of W, L and P: "{he:P}" becomes "{he:accused}".
const named = (roles, line) =>
  Object.keys(roles).reduce(
    (text, letter) => text.replace(new RegExp("\\b" + letter + "(?=\\})", "g"), roles[letter]),
    line,
  );

export function wishQuestions(matter, tell) {
  const pair = (WRONGED[matter.kind] || {})[matter.truth];
  if (!pair || learned(matter).wished) {
    return [];
  }
  const [W, L] = pair;
  return [
    {
      name: "wish",
      t: named({ W }, say.WANT),
      f: () => {
        learned(matter).wished = 1;
        return tell(W, "wish", named({ W, L }, lineFor(matter.people[W], say.WANTS)));
      },
    },
  ];
}

// What can be said to somebody who has just been punished, or nothing if this way of settling it punishes nobody.
// `plain` makes a scene, and `change` carries out how it ended instead: softened for somebody guilty or honest, or bribed.
export function pleaOptions(matter, way, { plain, change }) {
  const punishes = (PUNISHES[matter.kind] || {})[way];
  if (!punishes) {
    return null;
  }
  const { who: P, earned, less } = punishes;
  const person = matter.people[P];
  const guilty = earned.includes(matter.truth);
  const heart = guilty ? "guilty" : "honest";
  const line = (text) => named({ P }, text);
  const pleas = guilty ? say.PLEAS : say.TRUE_PLEAS;
  const plea = secondTime(matter, P, guilty) || lineFor(person, pleas);
  // The answer has to follow from what they've just said, so it goes by the plea and not by the person.
  const said = Object.keys(pleas).find((end) => pleas[end] === plea);
  const after = (lines) => lines[said] || lines.any;
  const answer = (ending, mood, text) => () => {
    learned(matter).ending = ending;
    change(ending);
    return plain(P, "plea", line(text), mood);
  };
  return [
    {
      name: "alone",
      t: say.ALONE,
      f: () => ({
        ...plain(P, "plea", line(plea), "afraid"),
        opts: [
          { name: "soften", t: less, f: answer(heart, "pleased", after(say.SOFTENED[heart])) },
          ...(plea === say.PLEAS.grasping
            ? [
                {
                  name: "take",
                  t: say.TAKE,
                  unlike: "very generous, very open",
                  f: answer("bribed", "pleased", say.TAKEN[0]),
                },
              ]
            : []),
          {
            name: "firm",
            t: say.STANDS,
            f: () => plain(P, "plea", line(after(say.FIRM[heart])), "hurt"),
          },
        ],
      }),
    },
    { name: "go", t: say.GO, f: () => null },
  ];
}

// What people remember about it, on top of the judgement.
const DEEDS = {
  guilty: { did: "You called {P} back, and made the punishment lighter", tags: { mercy: 2, justice: -1 } },
  honest: { did: "You called {P} back, and made the punishment lighter", tags: { mercy: 1, justice: 1 } },
  bribed: {
    did: "You took gold from {P} to look away",
    tags: { justice: -3, truth: -1, wealth: 2 },
    gain: { gold: 1 },
  },
};
const punishedIn = (matter, way) => PUNISHES[matter.kind][way].who;

// Once it has been softened, that is what comes back, and not the first judgement.
export function pleaEcho(matter, way) {
  const { ending } = learned(matter);
  if (!ending) {
    return null;
  }
  const line = (text) => named({ P: punishedIn(matter, way) }, text);
  const echo = say.PLEA_ECHOES[ending];
  return {
    ...echo,
    path: "plea." + ending,
    who: echo.who === "P" ? punishedIn(matter, way) : echo.who,
    text: line(echo.text),
    ...(echo.opts
      ? {
          opts: echo.opts.map((option) => ({
            ...option,
            t: line(option.t),
            did: line(option.did),
            text: line(option.text),
          })),
        }
      : {}),
  };
}
export const pleaDeed = (matter, way, ending) => {
  const P = punishedIn(matter, way);
  return { ...DEEDS[ending], did: named({ P }, DEEDS[ending].did) };
};
