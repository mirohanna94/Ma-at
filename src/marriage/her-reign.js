// Playing on as the wife who took the throne. What becomes of the child whom she spared, whether she marries or rules
// alone, and a husband who, sooner or later, wants what the last one wanted.
import { ask } from "../events/asking.js";
import { setFate } from "../families/families.js";
import { note, queueScene, shiftBond, shiftLoyalty } from "../rules/chronicle.js";
import { doDeed } from "../rules/feelings.js";
import { cheerEveryone } from "../rules/moods.js";
import { is, lineFor, natureFrom } from "../rules/sliders.js";
import { state } from "../rules/state.js";
import { heirsAlive } from "../rules/family.js";
import { himHer, heShe } from "../rules/pronouns.js";
import * as say from "../text/marriage-her.js";
import { adoptTheBoy, boyWords, chooseChild } from "./adopting.js";
import { bringHisChild } from "./hurt.js";
import { aboutPerson, labelOf, suitors } from "./people.js";
import { changeGrudge, guarded, noHeir, ours, partner, rulesAlone, speakerOf, words } from "./store.js";

const COURT_WORRIES = 3; // seasons between one worried governor and the next
const MOST_ASKED = 4;
const WANTS_AFTER = 3; // seasons after the wedding
const UNTIL_BIRTH = 3;

export function herReignPassesSeason() {
  const story = ours();
  if (!state.king.f || state.turn - state.king.t0 < 1) {
    return false;
  }
  if (story.past?.boy && !story.past.asked) {
    story.past.asked = 1;
    queueScene(aboutTheBoy());
    return true;
  }
  if (story.husband) {
    return husbandPassesSeason(story);
  }
  return courtWorries(story);
}

// ---- The child of the husband whom she had killed

function aboutTheBoy() {
  const f = boyWords();
  const { fate } = ours().past.boy;
  if (fate === "kept") {
    return {
      who: speakerOf("second"),
      mood: "afraid",
      text: say.BOY.kept(f),
      asks: [{ t: say.BOY.why, mood: "hurt", text: say.BOY.whyText(f) }],
      opts: [
        ask(say.BOY.adopt(f), say.BOY.adoptText(f), { mood: "hurt", does: adoptTheBoy }),
        ask(say.BOY.home(f), say.BOY.homeText(f), {
          mood: "pleased",
          does: () => {
            ours().past.boy.fate = "home";
            doDeed("You let your dead husband’s child go home", { mercy: 2 });
          },
          unlike: "very harsh",
        }),
        ask(say.BOY.stay, say.BOY.stayText(f), { mood: "afraid" }),
      ],
    };
  }
  if (fate === "oasis") {
    return {
      who: "vizier",
      mood: "calm",
      text: say.BOY.oasis(f),
      opts: [
        ask(say.BOY.oasisSend, say.BOY.oasisSendText, {
          mood: "pleased",
          does: () => doDeed("You sent a teacher to the oasis", { mercy: 1 }),
        }),
        ask(say.BOY.oasisBurn, say.BOY.oasisBurnText, { mood: "hurt" }),
      ],
    };
  }
  return {
    who: "queen",
    mood: "hurt",
    text: say.BOY.dead(f),
    opts: [
      ask(say.BOY.deadOwn, say.BOY.deadOwnText, { does: () => shiftLoyalty("family", 4) }),
      ask(say.BOY.deadBlame, say.BOY.deadBlameText, {
        mood: "hurt",
        does: () => shiftLoyalty("family", -10),
      }),
    ],
  };
}

// ---- Ruling alone

const choices = () => [
  ...(rulesAlone() ? [{ t: "Then find me a husband.", f: chooseHusband }] : []),
  { t: "Then I’ll bring up somebody else’s child as my own.", f: chooseChild },
];

function courtWorries(story) {
  if (!noHeir() || state.due || state.grief > 0 || state.turn < (story.askAt || 0)) {
    return false;
  }
  story.askAt = state.turn + COURT_WORRIES;
  story.asked = (story.asked || 0) + 1;
  shiftLoyalty("gov", -4);
  shiftLoyalty("priests", -4);
  if (story.asked > MOST_ASKED) {
    return false;
  }
  const f = words();
  queueScene({
    who: "vizier",
    mood: "calm",
    text: story.asked === 1 && story.past ? say.ALONE.first(f) : say.ALONE.again(f),
    asks: rulesAlone() ? [{ t: say.ALONE.why, mood: "calm", text: say.ALONE.whyText }] : [],
    opts: [
      ...choices(),
      story.past
        ? ask(say.ALONE.alone, say.ALONE.aloneText, { does: () => shiftLoyalty("army", 5) })
        : ask("Not yet.", "Yes, my lord. I’ll tell them that you’re thinking about it."),
    ],
  });
  return true;
}

// Among the things to say to her brother, or to a husband.
export const herHeirOptions = () =>
  state.king.f && noHeir() && !state.due && !state.childhood
    ? [
        {
          t: "There’s nobody to come after me.",
          f: () => ({
            mood: "calm",
            text: "No, there isn’t. I’ve heard them asking each other about it on the stairs. What do you want to do?",
            opts: [...choices(), { t: "Nothing, tonight.", f: () => null }],
          }),
        },
      ]
    : [];

// ---- Marrying again

export function chooseHusband() {
  const list = suitors();
  const back = () => ({
    who: "vizier",
    mood: "calm",
    text: say.SUITORS.text(),
    opts: [
      ...list.map((man) => ({
        t: man.n + ".",
        sub: labelOf(man),
        f: () => ({
          who: "vizier",
          mood: "calm",
          text: aboutPerson(man),
          opts: [
            { t: say.SUITORS.take(man.n), f: () => marry(man) },
            { t: say.SUITORS.back, f: back },
          ],
        }),
      })),
      ask(say.SUITORS.not, say.SUITORS.notText),
    ],
  });
  return back();
}

const GLAD = {
  officer: () => shiftLoyalty("army", 14),
  governor: (man) => {
    shiftLoyalty("gov", 12);
    shiftBond(man.city, 18);
  },
  harpist: () => {
    cheerEveryone(8);
    shiftLoyalty("gov", -4);
  },
};

function marry(man) {
  const story = ours();
  GLAD[man.kind](man);
  Object.assign(story, {
    alone: 0,
    husband: 1,
    noChild: 1,
    peace: 0,
    signs: 0,
    said: {},
    child: 0,
    brother: "gone", // back in Kush, with a bigger house
    grudge: 26 + (is(man, "timid") ? 8 : 0) + (is(man, "guarded") ? 6 : 0),
    wantsAt: state.turn + WANTS_AFTER,
    signAt: state.turn + WANTS_AFTER + 2,
    wanted: 0,
    suitors: null,
  });
  setFate("queen", "away"); // the brother, who goes back to his archers
  state.consort = man.n;
  state.pers.queen = natureFrom(man.tr, man.age);
  Object.assign(state.fac.family, { L: 62, plot: 0, clue: 0, exposed: 0, seen: 0 });
  note("You married " + man.n + ".", "good");
  return {
    who: "queen",
    room: "yours",
    mood: is(man, "brave") ? "pleased" : "calm",
    text: lineFor(man, say.SUITORS.wedding)(words()),
    opts: [
      ask(say.SUITORS.promise, say.SUITORS.promiseText, { does: () => changeGrudge(-6) }),
      ask(say.SUITORS.joke, say.SUITORS.jokeText, { mood: "afraid", does: () => changeGrudge(8) }),
    ],
  };
}

function husbandPassesSeason(story) {
  if (story.birthAt && state.turn >= story.birthAt) {
    story.birthAt = 0;
    queueScene(hisChildComes());
    return true;
  }
  if (!story.wanted && state.turn >= story.wantsAt) {
    story.wanted = 1;
    queueScene(heWantsAnHeir());
    return true;
  }
  return false;
}

function heWantsAnHeir() {
  const heir = heirsAlive()[0];
  const story = ours();
  const lines = say.WANTS_HEIR;
  changeGrudge(14);
  return {
    who: "queen",
    mood: "hurt",
    text: heir
      ? lines.textHeir({ heir: heir.n, heirHim: himHer(heir), heirHe: heShe(heir) })
      : lines.text(words()),
    opts: [
      {
        t: lines.known,
        f: () => {
          changeGrudge(-4);
          return { mood: "hurt", text: lines.knownText, opts: answers() };
        },
      },
      ...answers(),
    ],
  };

  function answers() {
    return [
      ask(lines.allow, lines.allowText, {
        mood: guarded() ? "calm" : "pleased",
        does: () => {
          story.birthAt = state.turn + UNTIL_BIRTH;
          changeGrudge(-20);
          shiftLoyalty("family", 14);
        },
      }),
      ...(heir
        ? []
        : [
            {
              t: lines.adopt,
              f: () => {
                changeGrudge(-6);
                return {
                  mood: "calm",
                  text: lines.adoptText,
                  opts: [{ t: "Let’s go and ask.", f: chooseChild }],
                };
              },
            },
          ]),
      ask(lines.no, lines.noText, { mood: guarded() ? "calm" : "hurt", does: () => changeGrudge(26) }),
    ];
  }
}

function hisChildComes() {
  const baby = bringHisChild(0);
  const f = words(baby);
  return {
    who: "queen",
    mood: "pleased",
    text: say.HIS_CHILD.text(f),
    opts: [
      ask(say.HIS_CHILD.hold(f), say.HIS_CHILD.holdText(f), {
        mood: "pleased",
        does: () => {
          baby.love += 8;
          changeGrudge(-18);
        },
      }),
      ask(say.HIS_CHILD.far, say.HIS_CHILD.farText(f), { mood: "hurt", does: () => changeGrudge(20) }),
    ],
  };
}
