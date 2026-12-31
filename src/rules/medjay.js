// The chief of the Medjay. He lives across the river from Thebes, not at the palace, and comes to court once a year, in
// the season after the flood. While he's there, he can be sent to deal with a matter.
import { clamp } from "../lib/maths.js";
import {
  FIRST_CHIEF,
  FIRST_MEETING,
  GOODBYE,
  MEDJAY_NAMES,
  NEW_CHIEF,
  PAY,
  QUESTIONS,
  TRACKS,
  TWO_MEN,
  WELCOME,
  WHO_WAS_THAT,
} from "../text/medjay.js";
import { askAround } from "./ask-around.js";
import { rollNature } from "./sliders.js";
import { note, queueScene, recordDeed } from "./chronicle.js";
import { takeName } from "./family.js";
import { doDeed } from "./feelings.js";
import { pick, random } from "./random.js";
import { policePassSeason, whichWasRight } from "../medjay/scenes.js";
import { streets } from "../medjay/streets.js";
import { state } from "./state.js";

const VISIT_SEASON = 1;
const PAY_GRAIN = 4;
const BITTER = 40; // below this, some of his own men have begun to steal

// The first is Sermontu, a real chief of the Medjay in letters from about 1080 BC.
// Whoever comes after him finds the men as they are, with the same orders and the same school.
export function newChief() {
  const { order, manner, crime, fear, ...before } = streets();
  const kept = ["school", "asked", "visits", "spoke", "here", "guards", "spears", "threat", "raided"];
  state.pers.medjay = rollNature(pick(["soldier", "fair", "oldfashioned", "kind"]));
  state.medjay = {
    ...{ order, manner, crime, fear },
    ...Object.fromEntries(kept.filter((name) => name in before).map((name) => [name, before[name]])),
    n: state.medjay ? takeName(MEDJAY_NAMES) : takeName([FIRST_CHIEF]),
    L: 55,
    met: 0,
    last: "",
    look: { hat: "short", skin: "#6f4026", dark: "#54301c", robe: "#b5432b" },
  };
}

// Games saved before there was a chief get one the first time he is needed.
function chief() {
  if (!state.medjay) {
    newChief();
  }
  return state.medjay;
}

export function medjayPerson() {
  const { n, look } = chief();
  return { n, r: "Chief of the Medjay at Thebes", look };
}

export const medjayIsHere = () => !!state.medjay && state.medjay.here === state.turn;

/** "court", "home", or null for somebody whom the pharaoh hasn't met. */
export const chiefIsAt = () => (medjayIsHere() ? "court" : state.medjay?.met ? "home" : null);

export const pleased = (change) => {
  chief().L = clamp(chief().L + change, 0, 100);
};

const says = (text, opts, mood = "calm") => ({ who: "medjay", mood, text, ...(opts ? { opts } : {}) });

// His last words, and then he goes to wait in the outer court.
const farewell = (text, mood) => says(text, [{ t: "Go on.", f: () => says(pick(GOODBYE)) }], mood);

const ask = (text, questions, answers, mood) => askAround({ who: "medjay", mood, text }, questions, answers);

function introduction(text) {
  return ask(text, QUESTIONS, () => [
    {
      t: WELCOME,
      f: () => {
        pleased(5);
        return says(pick(GOODBYE), [{ t: "Go on.", f: whoWasThat }]);
      },
    },
  ]);
}

// Afterwards one of the children wants to know who he was.
function whoWasThat() {
  const child = state.kids.find((item) => item.at === "home" && item.age >= 5 && item.age <= 13);
  if (!child) {
    return null;
  }
  const kid = "kid" + state.kids.indexOf(child);
  const reply = ({ t, text }, love, mood) => ({
    t,
    f: () => {
      child.love = clamp(child.love + love, 0, 100);
      return { who: kid, mood, text };
    },
  });
  const wonders = () => ({
    who: kid,
    mood: "calm",
    text: WHO_WAS_THAT.wonders,
    opts: [reply(WHO_WAS_THAT.yes, 4, "pleased"), reply(WHO_WAS_THAT.no, -2, "hurt")],
  });
  const answers = () => ({
    who: "queen",
    mood: "calm",
    text: WHO_WAS_THAT.answers,
    opts: [{ t: "Go on.", f: wonders }],
  });
  return { who: kid, mood: "calm", text: WHO_WAS_THAT.asks, opts: [{ t: "Go on.", f: answers }] };
}

function payIsLate() {
  return ask(
    PAY.open,
    [{ t: PAY.ask, text: PAY.answer }],
    () => [
      {
        t: PAY.send,
        sub: "Costs " + PAY_GRAIN + " grain",
        ok: () => state.grain >= PAY_GRAIN,
        f: () => {
          state.grain -= PAY_GRAIN;
          pleased(18);
          doDeed("You sent grain to the Medjay at Thebes", { bread: 1, justice: 1 });
          return farewell(PAY.sent, "pleased");
        },
      },
      {
        t: PAY.temple,
        unlike: "very devout",
        f: () => {
          pleased(12);
          doDeed("You made the temple at Thebes feed the Medjay", { gods: -1, justice: 1 });
          return farewell(PAY.templed, "pleased");
        },
      },
      {
        t: PAY.wait,
        f: () => {
          pleased(-20);
          return farewell(PAY.waited, "hurt");
        },
      },
    ],
    "hurt",
  );
}

function tracksInTheSand() {
  const ownMen = chief().L < BITTER;
  return ask(
    TRACKS.open,
    [{ t: TRACKS.ask, text: ownMen ? TRACKS.ownMen : TRACKS.strangers, mood: ownMen ? "hurt" : "calm" }],
    () => [
      {
        t: TRACKS.hunt,
        sub: TRACKS.huntSub,
        f: () => {
          doDeed("You had the people who robbed a royal tomb hunted down", { justice: 2, old: 1 });
          return farewell(TRACKS.hunted);
        },
      },
      {
        t: TRACKS.quiet,
        f: () => {
          doDeed("You kept it quiet that a royal tomb was robbed", { truth: -1, old: -1 });
          note(TRACKS.robbed, "bad");
          return farewell(TRACKS.quieted, "hurt");
        },
      },
      ...(ownMen
        ? [
            {
              t: TRACKS.feed,
              unlike: "very harsh",
              sub: "Costs " + PAY_GRAIN + " grain",
              ok: () => state.grain >= PAY_GRAIN,
              f: () => {
                state.grain -= PAY_GRAIN;
                pleased(35);
                doDeed("You forgave a hungry Medjay who had robbed a tomb", { mercy: 2, bread: 1 });
                return farewell(TRACKS.fed, "pleased");
              },
            },
          ]
        : []),
    ],
  );
}

// From a real letter of about 1080 BC, in which a general has two Medjay investigated for something they said.
function whatTwoMenSaid() {
  const lied = random() < 0.5;
  const judge = (known) => [
    ...(known
      ? []
      : [
          {
            t: TWO_MEN.find,
            f: () => says(lied ? TWO_MEN.liar : TWO_MEN.true, judge(true)),
          },
        ]),
    ...(known && lied
      ? [
          {
            t: TWO_MEN.keeper,
            unlike: "very guarded",
            f: () => {
              pleased(10);
              doDeed("You punished a false oath against two Medjay", { truth: 2, justice: 1 });
              return farewell(TWO_MEN.kept, "pleased");
            },
          },
        ]
      : []),
    {
      t: TWO_MEN.talk,
      unlike: "very harsh",
      f: () => {
        pleased(10);
        doDeed("You let two Medjay go who had spoken against you", { mercy: 2 });
        return farewell(TWO_MEN.talked, "pleased");
      },
    },
    {
      t: TWO_MEN.river,
      unlike: "gentle",
      sub: TWO_MEN.riverSub,
      f: () => {
        recordDeed("kill");
        if (lied) {
          recordDeed("false");
        }
        pleased(-25);
        doDeed("You had two Medjay drowned for something they said", { mercy: -3, justice: -1 });
        return farewell(known && lied ? TWO_MEN.drownedInnocent : TWO_MEN.drowned, "hurt");
      },
    },
  ];
  return ask(
    TWO_MEN.open,
    [
      { t: TWO_MEN.what, text: TWO_MEN.words, mood: "afraid" },
      { t: TWO_MEN.who, text: TWO_MEN.source },
    ],
    () => judge(false),
    "afraid",
  );
}

const BUSINESS = { pay: payIsLate, tracks: tracksInTheSand, twoMen: whatTwoMenSaid };

// Once a year, when the river has gone down. The first visit is only to meet the pharaoh.
export function medjayPassSeason() {
  policePassSeason();
  if (state.season !== VISIT_SEASON) {
    return;
  }
  const before = chief();
  if (before.met && random() < 0.06) {
    newChief();
  }
  const now = chief();
  now.here = state.turn;
  const fill = (text) => text.replaceAll("{name}", now.n).replaceAll("{old}", before.n);
  if (!now.met) {
    now.met = 1;
    queueScene(introduction(fill(now === before ? FIRST_MEETING : NEW_CHIEF)));
    return;
  }
  if (!streets().asked) {
    queueScene(whichWasRight());
    return;
  }
  now.last = pick(Object.keys(BUSINESS).filter((name) => name !== now.last));
  queueScene(BUSINESS[now.last]());
}
