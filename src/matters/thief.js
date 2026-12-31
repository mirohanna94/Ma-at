// "This one's stealing." Somebody accuses somebody of taking something from the stores, and it's for the pharaoh to find
// out whether it's so. Every answer leaves more to ask, until the pharaoh gives judgement. The words are in
// thief-text.js. What anybody says depends on what is true and on what kind of person they are.
import { comesToMind } from "../rules/what-you-would-say.js";
import { yourOwnWays } from "./only-from-you.js";
import { pick } from "../rules/random.js";
import { nature, sideOf } from "./asking.js";
import { familiarQuestions, reminder } from "./familiar.js";
import { HEARD_AGAIN } from "./familiar-text.js";
import { lookQuestions } from "./looking.js";
import { oathQuestions, wordsIfSworn } from "./oath.js";
import { wishQuestions } from "./pleading.js";
import * as say from "./thief-text.js";
import { draw, learned, stranger } from "./tools.js";

const SHORT = ["greedy", "hungry", "framed", "other"]; // the cases in which something really is missing
const GUILTY = {
  greedy: "accused",
  hungry: "accused",
  framed: "caller",
  other: "fellow",
  miscount: "nobody",
  spite: "nobody",
};

const manner = ({ brave, open }) => (open ? (brave ? "argues" : "babbles") : brave ? "stands" : "looksDown");
const isShort = (matter) => SHORT.includes(matter.truth);

// A guilty person has their own words, and everybody innocent shares the same ones.
const heartOf = (matter) => (["greedy", "hungry"].includes(matter.truth) ? matter.truth : "innocent");

function nowKnown(matter, more = {}) {
  Object.assign(
    learned(matter),
    { culprit: GUILTY[matter.truth], hungry: matter.truth === "hungry" ? 1 : 0 },
    more,
  );
}

// Everything that can be asked at this point. `tell` makes a scene from a line, and goes on to what can be asked next.
const QUESTIONS = {
  hear: {
    t: "{accused}, what do you say to this?",
    when: ({ counted, culprit }) => !counted && !culprit,
    ask(matter, tell) {
      const how = manner(matter.people.accused);
      const again = matter.familiar && matter.familiar.again;
      const answer = () => {
        if (matter.truth === "hungry") {
          nowKnown(matter);
        }
        if (again) {
          return tell("accused", "hear.again", HEARD_AGAIN[heartOf(matter)], "afraid");
        }
        return tell(
          "accused",
          "hear." + how + "." + heartOf(matter),
          say.HEARD[how][heartOf(matter)],
          "afraid",
        );
      };
      // Some people wait to be asked, and an honest one can look guilty while they do.
      return matter.people.accused.open || again
        ? answer()
        : {
            ...tell("vizier", "silent." + how, say.SILENT[how]),
            opts: [{ name: "hear", t: "I’m asking you myself, {accused}. Did you take it?", f: answer }],
          };
    },
  },
  how: {
    t: "{caller}, how do you know that it was {accused}?",
    when: ({ counted, culprit }) => !counted && !culprit,
    ask: (matter, tell) => tell("caller", "how." + matter.truth, say.HOW[matter.truth]),
  },
  count: {
    t: "Have the {goods} counted again, while we all wait.",
    when: ({ watched, culprit }) => !watched && !culprit,
    ask(matter, tell) {
      learned(matter).counted = isShort(matter) ? "short" : "right";
      if (!isShort(matter)) {
        nowKnown(matter);
      }
      return tell("vizier", "count." + learned(matter).counted, say.COUNT[learned(matter).counted]);
    },
  },
  forward: {
    t: "Does anybody here know more than I’ve been told?",
    when: ({ counted, hinted, culprit }) => (counted === "short" || hinted) && !culprit,
    ask(matter, tell) {
      const { fellow } = matter.people;
      if (matter.truth === "other" && !fellow.brave) {
        return {
          ...tell("vizier", "hides", say.HIDES),
          opts: [
            {
              name: "forward",
              t: "{fellow}, come and stand where I can see you.",
              f: () => {
                nowKnown(matter);
                return tell("fellow", "forward.other", say.FORWARD.other, "afraid");
              },
            },
          ],
        };
      }
      nowKnown(matter);
      return tell("fellow", "forward." + matter.truth, say.FORWARD[matter.truth], "afraid");
    },
  },
  press: {
    t: "Some of it is gone, {accused}. What do you know about that?",
    when: ({ counted, culprit }) => counted === "short" && !culprit,
    ask(matter, tell) {
      const brave = matter.people.accused.brave ? "brave" : "timid";
      if (matter.truth === "hungry" || (matter.truth === "greedy" && brave === "timid")) {
        nowKnown(matter);
      }
      const lines = say.PRESSED[matter.truth];
      return tell("accused", "press." + matter.truth + brave, lines[brave] || lines, "afraid");
    },
  },
  keys: {
    t: "{caller}, who else goes in there?",
    when: ({ counted, culprit }) => counted === "short" && !culprit,
    ask: (matter, tell) => tell("caller", "keys." + matter.truth, say.KEYS[matter.truth], "afraid"),
  },
  why: {
    t: "Nothing is missing, {caller}. Why did you say that it was?",
    when: ({ culprit, evaded, told }) => culprit === "nobody" && (!evaded || told),
    ask(matter, tell) {
      if (matter.truth === "miscount") {
        return tell("caller", "why", say.WHY.miscount, "afraid");
      }
      if (matter.people.caller.open || learned(matter).told) {
        return tell("caller", "why", "{admits}", "afraid");
      }
      learned(matter).evaded = 1;
      learned(matter).why = 0; // it can be asked again, once you've heard the other side
      return tell("caller", "why", say.WHY.evades, "afraid");
    },
  },
  told: {
    t: "{accused}, why would {caller} say this about you?",
    when: ({ culprit }) => culprit === "nobody" || culprit === "caller",
    ask: (matter, tell) => tell("accused", "told." + matter.truth, say.TOLD[matter.truth]),
  },
};

// Once it's clear who did it, there's still something to ask them.
const LAST_WORDS = {
  accused: {
    who: "accused",
    t: ({ hungry }) =>
      hungry ? "Why didn’t you come to me and ask?" : "What did you do with it, {accused}?",
  },
  caller: { who: "caller", t: () => "And what do you say now, {caller}?" },
  fellow: { who: "accused", t: () => "{accused}, why didn’t you tell me that it was {fellow}?" },
};
QUESTIONS.last = {
  t: (known) => LAST_WORDS[known.culprit].t(known),
  when: ({ culprit }) => culprit in LAST_WORDS,
  ask: (matter, tell) =>
    tell(LAST_WORDS[learned(matter).culprit].who, "last." + matter.truth, say.LAST[matter.truth], "afraid"),
};

const questionsLeft = (matter) =>
  Object.keys(QUESTIONS).filter((name) => !learned(matter)[name] && QUESTIONS[name].when(learned(matter)));

// Who can be taken to swear, and when. The accuser is only asked to once the accused has sworn.
const canSwear = (matter) => {
  const { hear, press, culprit, oaths = {} } = learned(matter);
  if (culprit || !(hear || press)) {
    return [];
  }
  return oaths.accused && oaths.accused.sworn ? ["accused", "caller"] : ["accused"];
};

export const thief = {
  id: "thief",
  weight: 5,
  title: "{caller}, about missing {goods}",

  make() {
    const goods = draw("thief.goods", say.GOODS);
    return {
      truth: { greedy: 4, hungry: 3, framed: 3, other: 3, miscount: 2, spite: 3 },
      people: {
        caller: { ...stranger(pick(say.CALLERS)), ...nature() },
        accused: { ...stranger(pick(say.ACCUSED)), ...nature() },
        fellow: { ...stranger(pick(say.FELLOWS)), ...nature() },
      },
      parts: {
        ...draw("thief.mouths", say.MOUTHS),
        ...draw("thief.grudges", say.GRUDGES),
        ...goods,
        use: goods.food ? "It goes to {mine}" : "I exchange it for bread, and the bread goes to {mine}",
      },
    };
  },

  open: { who: "caller", mood: "angry", text: say.OPENING },

  oaths: say.OATHS,
  cameOut: (matter) => nowKnown(matter),

  // The whole hearing. `table` gives { tell, settle, again }, and every scene leads on until the pharaoh gives judgement.
  hearing(matter, table) {
    const cameOut = (role) => nowKnown(matter, role === "caller" ? { why: 1 } : {});
    const oath = (role) =>
      oathQuestions(thief, matter, role, { tell, plain: table.tell, cameOut: () => cameOut(role) });
    const next = () => [
      ...familiarQuestions(thief, matter, { tell, plain: table.tell, cameOut }),
      ...questionsLeft(matter).map((name) => ({
        name,
        t: typeof QUESTIONS[name].t === "function" ? QUESTIONS[name].t(learned(matter)) : QUESTIONS[name].t,
        f: () => {
          learned(matter)[name] = learned(matter)[name] || 1;
          return QUESTIONS[name].ask(matter, tell);
        },
      })),
      ...(learned(matter).culprit
        ? wishQuestions(matter, tell)
        : lookQuestions(matter, { tell, plain: table.tell, cameOut })),
      ...canSwear(matter).flatMap(oath),
      ...(learned(matter).culprit || learned(matter).watched
        ? []
        : [
            {
              name: "watch",
              t: "Let nobody go. Have {store} watched, and come back to me in a month.",
              f: watch,
            },
          ]),
      { name: "judge", t: "I’m ready to decide.", f: judge },
    ];
    const tell = (who, key, text, mood = "calm") => ({ ...table.tell(who, key, text, mood), opts: next() });

    function watch() {
      table.again("watch", [1, 1]);
      return table.tell("vizier", "watch", say.WATCH);
    }

    function judge() {
      const { culprit, hungry, counted } = learned(matter);
      const ways = [
        "sack",
        ...(culprit && culprit !== "accused" ? [] : ["payback"]),
        ...(hungry ? ["feed"] : []),
        ...(culprit === "fellow" ? ["fellowPays", "fellowGoes"] : []),
        ...(culprit === "nobody" ? ["sorry"] : []),
        ...(culprit && culprit !== "accused" ? ["turn"] : []),
        ...(culprit === "caller" ? ["callerPays"] : []),
        ...yourOwnWays("thief").filter((way) => !culprit && comesToMind(thief.ways[way])),
      ];
      const sworn = culprit ? null : wordsIfSworn(matter, "accused") || reminder(matter);
      return {
        ...table.tell(
          "vizier",
          "judge." + (sworn ? "sworn" : culprit || counted),
          sworn || say.JUDGE[culprit || counted || "nothing"],
        ),
        opts: [
          ...ways.map((way) => ({ way, f: () => (way === "sack" ? sendAway() : table.settle(way)) })),
          ...(culprit
            ? []
            : [{ name: "blame", t: "I think that it was you who took it, {caller}.", f: blame }]),
          { way: "leave", f: () => table.settle("leave") },
        ],
      };
    }

    // The accuser is told that they're the thief, whether they are or not, and has something to say to it.
    function blame() {
      const { caller } = matter.people;
      const owns = matter.truth === "framed" && !caller.brave;
      if (owns) {
        nowKnown(matter);
      }
      const how = owns ? "owns" : ["framed", "spite"].includes(matter.truth) ? matter.truth : "honest";
      const swear = canSwear(matter).length ? oath("caller").find(({ name }) => name === "swear") : null;
      return {
        ...table.tell("caller", "blame." + how, say.BLAMED[how], owns ? "afraid" : "angry"),
        opts: [
          { way: "turn", f: () => table.settle("turn") },
          { way: "callerPays", f: () => table.settle("callerPays") },
          ...(swear ? [swear] : []),
          { name: "back", t: "I’ll hear more before I decide.", f: () => tell("vizier", "back", say.BACK) },
        ],
      };
    }

    // Sent away without a word being asked, they ask to be heard.
    function sendAway() {
      const { culprit, counted, hear, how } = learned(matter);
      if (culprit || counted || hear || how) {
        return table.settle("sack");
      }
      learned(matter).how = 1;
      return {
        ...table.tell(
          "accused",
          "unheard",
          say.UNHEARD[matter.people.accused.brave ? "brave" : "timid"],
          "hurt",
        ),
        opts: [
          { name: "hear", t: "Then I’ll hear you.", f: () => QUESTIONS.hear.ask(matter, tell) },
          { way: "sack", t: "I’ve decided. Go.", f: () => table.settle("sack") },
        ],
      };
    }

    if (matter.watching) {
      matter.watching = 0;
      nowKnown(matter, { watched: 1, how: 1 });
      return tell("vizier", "watched." + matter.truth, say.WATCHED[matter.truth]);
    }
    return { ...table.tell("caller", "", matter.text, "angry"), opts: next() };
  },

  // What somebody at court would do about it, going by what has come out so far. Somebody sly says what suits them.
  advice(matter, kind) {
    const { culprit, hungry, counted } = learned(matter);
    const stage = hungry ? "hungry" : culprit || counted || "nothing";
    const side = sideOf(kind);
    const [way, text] = say.ADVICE[stage][side];
    return { key: "advice." + stage + side, way, text };
  },

  ways: {
    sack: {
      t: "Send {accused} away.",
      style: "harsh",
      did: "You sent {accused} away over missing {goods}",
      tags: { justice: 1, mercy: -1 },
      reply: (matter) => ({
        who: "accused",
        mood: "hurt",
        text: say.SENT[heartOf(matter)][matter.people.accused.brave ? "brave" : "timid"],
      }),
    },
    payback: {
      t: "{accused} keeps the work, and pays back what is missing.",
      style: "fair",
      did: "You had {accused} pay back the missing {goods}",
      tags: { justice: 1, mercy: 1 },
      reply: (matter) => ({ who: "accused", mood: "calm", text: say.PAYS[heartOf(matter)] }),
    },
    feed: {
      t: "I’ll feed {kept} myself, and {accused} will take nothing more.",
      cost: { grain: 1 },
      did: "You fed the people that {accused} had been stealing for",
      tags: { bread: 2, mercy: 2 },
      reply: () => ({ who: "accused", mood: "pleased", text: say.FED }),
    },
    fellowPays: {
      t: "{fellow} will pay it back, and that will be the end of it.",
      did: "You let {fellow} pay back the missing {goods}",
      tags: { justice: 1, mercy: 1 },
      reply: () => ({ who: "fellow", mood: "calm", text: say.FELLOW.pays }),
    },
    fellowGoes: {
      t: "Send {fellow} away.",
      did: "You sent {fellow} away for taking {goods}",
      tags: { justice: 2, mercy: -1 },
      reply: () => ({ who: "fellow", mood: "hurt", text: say.FELLOW.goes }),
    },
    sorry: {
      t: "{caller} will tell everybody that it wasn’t true.",
      did: "You had {caller} clear {accused}’s name",
      tags: { truth: 2, justice: 1 },
      reply: (matter) => ({ who: "caller", mood: "hurt", text: say.SORRY[matter.truth] }),
    },
    turn: {
      t: "It’s {caller} who will go.",
      did: "You sent away {caller}, who had come to report a thief",
      tags: { truth: 1, justice: 1 },
      reply: (matter) => ({
        who: "caller",
        mood: "angry",
        text: say.TURNED[matter.truth] || say.TURNED.any,
      }),
    },
    callerPays: {
      t: "{caller} will pay back what is missing, and give up the key.",
      did: "You took the key from {caller}, who had come to report a thief",
      tags: { justice: 1, mercy: 1 },
      reply: (matter) => ({
        who: "caller",
        mood: "hurt",
        text: say.CALLER_PAYS[matter.truth] || say.CALLER_PAYS.any,
      }),
    },
    leave: {
      t: "Go back to your work, all of you.",
      style: "kind",
      did: "You let the matter of the missing {goods} drop",
      tags: { mercy: 1, justice: -1 },
      reply: (matter) => ({
        who: "caller",
        mood: "hurt",
        text: learned(matter).culprit === "nobody" ? say.LEFT.right : say.LEFT.short,
      }),
    },
    // Only somebody else would settle it this way, and they won't tell you.
    bribe: {
      hidden: 1,
      style: "greedy",
      reports: "sack",
      did: "{handler} settled a theft in your name",
      tags: { justice: -1 },
    },
  },

  reports: say.REPORTS,
  echoes: say.ECHOES,
};
