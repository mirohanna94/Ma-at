// There's no child, so the pharaoh marries again, or doesn't. Who tells the great wife, the wedding, the birth, and who
// brings the child up. How deep her grudge is by the end decides everything in hurt.js.
import { ask, enough } from "../events/asking.js";
import { note, queueScene, shiftBond, shiftLoyalty } from "../rules/chronicle.js";
import { addLove, newRoyalChild } from "../rules/family.js";
import { doDeed } from "../rules/feelings.js";
import { nameHeir } from "../rules/heirs.js";
import { cheerEveryone } from "../rules/moods.js";
import { random } from "../rules/random.js";
import { is, lineFor } from "../rules/sliders.js";
import { state } from "../rules/state.js";
import * as say from "../text/marriage.js";
import { chooseChild } from "./adopting.js";
import { chooseHusband } from "./her-reign.js";
import { aboutPerson, brides, labelOf, makeBrother } from "./people.js";
import {
  cannotHaveChild,
  changeGrudge,
  makePeace,
  noHeir,
  ours,
  partner,
  partnerSays,
  rulesAlone,
  secondsChild,
  speakerOf,
  words,
} from "./store.js";

const MOST_ASKED = 3;
const ASKS_AGAIN = 3; // seasons
const UNTIL_BIRTH = 3;

// How deep it goes, by who told her.
const HURT = { self: 34, after: 54, you: 64 };
const LOYALTY_LOST = { self: 10, after: 20, you: 26 };

export const mayMarryAgain = () => !state.king.f && !ours().second && !state.due && noHeir();

// ---- Being asked about it

// What can be done about it. Used by the vizier and by whoever sits beside the pharaoh.
export function heirChoices() {
  return [
    ...(mayMarryAgain() ? [{ t: say.NO_HEIR.marry, f: chooseBride }] : []),
    ...(rulesAlone() ? [{ t: say.NO_HEIR.husband, f: chooseHusband }] : []),
    { t: say.NO_HEIR.adopt, f: chooseChild },
  ];
}

export function vizierAsks() {
  const story = ours();
  if (
    !noHeir() ||
    state.due ||
    story.second ||
    state.grief > 0 ||
    state.turn - state.king.t0 < 1 ||
    (story.asked || 0) >= MOST_ASKED ||
    state.turn < (story.askAt || 0)
  ) {
    return false;
  }
  const f = words();
  const text = story.asked ? say.NO_HEIR.again(f) : say.NO_HEIR.first(f);
  story.asked = (story.asked || 0) + 1;
  story.askAt = state.turn + ASKS_AGAIN;
  queueScene({
    who: "vizier",
    mood: "calm",
    text,
    asks: [
      { t: say.NO_HEIR.whatElse, mood: "calm", text: say.NO_HEIR.whatElseText },
      { t: say.NO_HEIR.wife(f), mood: "hurt", text: say.NO_HEIR.wifeText(f) },
    ],
    opts: [
      ...heirChoices(),
      ask(say.NO_HEIR.none(f), say.NO_HEIR.noneText(f), {
        does: () => {
          story.asked = MOST_ASKED;
          shiftLoyalty("family", 14);
          shiftLoyalty("gov", -7);
          shiftLoyalty("priests", -4);
          doDeed("You told the court that you wouldn’t put your wife aside", { kin: 2 });
        },
      }),
      ask(say.NO_HEIR.later, say.NO_HEIR.laterText, { does: () => shiftLoyalty("gov", -3) }),
    ],
  });
  return true;
}

// In her own rooms, one of the things to say about the family.
export function noChildOptions() {
  if (!noHeir() || state.due || ours().second || state.king.f || state.childhood) {
    return [];
  }
  const f = words();
  return [
    {
      t: say.TELL_HER_FIRST.t,
      f: () => ({
        mood: "hurt",
        text: cannotHaveChild() ? say.TELL_HER_FIRST.text(f) : say.TELL_HER_FIRST.textLost(f),
        opts: [
          ask(say.TELL_HER_FIRST.only, say.TELL_HER_FIRST.onlyText, {
            mood: "pleased",
            does: () => {
              shiftLoyalty("family", ours().saidOnly ? 1 : 10);
              ours().saidOnly = 1;
            },
          }),
          { t: say.NO_HEIR.adopt, f: chooseChild },
          { t: say.NO_HEIR.marry, f: chooseBride },
        ],
      }),
    },
  ];
}

// ---- Choosing her

export function chooseBride() {
  const list = brides();
  const back = () => ({
    who: "vizier",
    mood: "calm",
    text: say.CHOOSE.text(words()),
    opts: [
      ...list.map((bride) => ({
        t: bride.n + ".",
        sub: labelOf(bride),
        f: () => ({
          who: "vizier",
          mood: "calm",
          text: aboutPerson(bride),
          opts: [
            { t: say.CHOOSE.take(bride.n), f: () => whoTells(bride) },
            { t: say.CHOOSE.back, f: back },
          ],
        }),
      })),
      ask(say.CHOOSE.not, say.CHOOSE.notText, { does: () => shiftLoyalty("family", 4) }),
    ],
  });
  return back();
}

function whoTells(bride) {
  const tell = (how) => ({ t: say.WHO_TELLS[how], f: () => settled(bride, how) });
  return {
    who: "vizier",
    mood: "calm",
    text: say.WHO_TELLS.text(words()),
    opts: ["self", "after", "you"].map(tell),
  };
}

const GLAD = {
  governor: (bride) => {
    shiftBond(bride.city, 20);
    shiftLoyalty("gov", 8);
  },
  singer: () => shiftLoyalty("priests", 14),
  widow: () => {
    cheerEveryone(6);
    shiftLoyalty("army", 5);
    shiftLoyalty("gov", -5);
  },
};

function settled(bride, how) {
  const story = ours();
  const loved = state.fac.family.L;
  story.people.second = bride;
  Object.assign(story, { second: 1, told: how, weddingAt: state.turn + 1, grudge: 0, brides: null });
  makeBrother();
  GLAD[bride.kind](bride);
  changeGrudge(
    HURT[how] +
      (is(partner(), "harsh") ? 9 : -5) +
      (is(partner(), "guarded") ? 6 : 0) +
      (loved >= 70 ? 6 : loved < 45 ? 10 : 0), // it hurts most when there was a lot to lose, or nothing left
  );
  shiftLoyalty("family", -LOYALTY_LOST[how]);
  note("You are going to marry " + bride.n + ".", "odd");
  const guarded = is(partner(), "guarded");
  const reply = (key, does) =>
    ask(say.TOLD[key], say.TOLD[key + "Text"][guarded ? "guarded" : "any"], {
      mood: guarded ? "calm" : "hurt",
      does,
    });
  return {
    who: "queen",
    room: "room",
    mood: guarded ? "calm" : is(partner(), "harsh") && how === "self" ? "angry" : "hurt",
    text: partnerSays(say.TOLD[how], words()),
    opts: [
      reply("sorry", () => changeGrudge(-4)),
      reply("stay", () => changeGrudge(guarded ? 2 : -2)),
      enough(say.TOLD.nothing),
    ],
  };
}

// ---- The wedding and the birth

const secondSays = (lines, f) => lineFor(ours().people.second, lines)(f);

function wedding() {
  const story = ours();
  const f = words();
  const second = speakerOf("second");
  story.wed = state.turn;
  story.birthAt = state.turn + UNTIL_BIRTH;
  story.signAt = state.turn + 2;
  note("You married " + f.second + ".", "good");
  queueScene({
    who: second,
    mood: is(story.people.second, "timid") ? "afraid" : "calm",
    text: secondSays(say.WEDDING.text, f),
    asks: [
      {
        t: say.WEDDING.wife,
        mood: "calm",
        text: story.grudge >= 50 ? say.WEDDING.wifeCold(f) : say.WEDDING.wifeWarm(f),
      },
      { t: say.WEDDING.home, mood: "hurt", text: say.WEDDING.homeText(f) },
    ],
    opts: [
      ask(say.WEDDING.kind, say.WEDDING.kindText, { mood: "pleased", does: () => (story.fond = 1) }),
      ask(say.WEDDING.plain, say.WEDDING.plainText),
    ],
  });
}

function birth() {
  const story = ours();
  const baby = newRoyalChild(state.king.tr, 0, random() < 0.45);
  baby.mother = story.people.second.n;
  baby.book[0].t = "Born to the pharaoh and " + baby.mother + ". Healthy.";
  story.birthAt = 0;
  story.child = baby.id;
  state.kids.push(baby);
  cheerEveryone(4);
  ["gov", "priests"].forEach((faction) => shiftLoyalty(faction, 6));
  changeGrudge(6);
  note("A child was born: " + baby.n + ".", "good");
  const f = words(baby);
  const decide = [
    {
      t: say.BIRTH.hers(f),
      f: () => ({
        mood: "calm",
        text: say.BIRTH.hersText(f),
        opts: [{ t: "I’ll go now.", f: askHerToRaise }],
      }),
    },
    ask(say.BIRTH.mine, say.BIRTH.mineText(f), {
      mood: "pleased",
      does: () => {
        story.raise = "mother";
        changeGrudge(6);
      },
    }),
    ask(say.BIRTH.heir(f), say.BIRTH.heirText(f), {
      mood: "afraid",
      does: () => {
        story.raise = "mother";
        nameHeir(baby);
        changeGrudge(18);
      },
    }),
  ];
  queueScene({
    who: speakerOf("second"),
    mood: "pleased",
    text: say.BIRTH.text(f),
    opts: [
      {
        t: say.BIRTH.hello(f),
        f: () => {
          addLove(baby, 8);
          return { mood: "calm", text: say.BIRTH.helloText(f), opts: decide };
        },
      },
    ],
  });
}

// She says yes either way. Whether she means it depends on what she's like, and on how much she's been hurt.
export function wouldMeanIt() {
  const her = partner();
  const { grudge } = ours();
  const score =
    (is(her, "gentle") ? 2 : 0) +
    (is(her, "open") ? 1 : 0) +
    (grudge < 40 ? 2 : grudge < 60 ? 1 : 0) +
    (state.fac.family.L > 55 ? 1 : 0);
  return score >= 3;
}

function askHerToRaise() {
  const story = ours();
  const baby = secondsChild();
  const f = words(baby);
  return {
    who: "queen",
    room: "room",
    mood: "calm",
    text: say.RAISE.ask(f),
    opts: [
      {
        t: say.RAISE.asks(f),
        f: () => {
          const means = wouldMeanIt();
          story.raise = means ? "meant" : "lied";
          if (means) {
            makePeace();
            shiftLoyalty("family", 18);
            addLove(baby, 10);
          }
          return {
            mood: means ? "hurt" : "pleased",
            text: say.RAISE[story.raise](f),
            opts: [enough(means ? say.RAISE.meantLast(f) : say.RAISE.liedLast)],
          };
        },
      },
    ],
  };
}

// Once a season, until the child is there. Returns whether something has happened.
export function weddingAndBirth() {
  const story = ours();
  if (!story.second) {
    return false;
  }
  if (!story.wed && state.turn >= story.weddingAt) {
    wedding();
    return true;
  }
  if (story.birthAt && state.turn >= story.birthAt) {
    birth();
    return true;
  }
  return false;
}
