// What becomes of somebody who has been put aside: the great wife when there is a second one, or the husband of a woman who
// killed her last one. It can be noticed three times, and it can be mended in between. If nobody does, they come at night.
import { ask, enough } from "../events/asking.js";
import { familyHears } from "../families/kinship.js";
import { note, queueScene, recordDeed, shiftBond, shiftLoyalty } from "../rules/chronicle.js";
import { doDeed } from "../rules/feelings.js";
import { comeBackLater, onLater } from "../rules/later.js";
import { random } from "../rules/random.js";
import { is, lineFor, natureFrom } from "../rules/sliders.js";
import { state } from "../rules/state.js";
import * as hers from "../text/marriage-her.js";
import * as say from "../text/marriage.js";
import { makeNewborn } from "./newborn.js";
import { changeGrudge, guarded, inDanger, makePeace, ours, partner, secondsChild, words } from "./store.js";

const BETWEEN_SIGNS = 2; // seasons
const EACH_SEASON = { seen: -3, alone: 3 };
const LAST_SIGN = 3;
const BEFORE_LAST_SIGN = 72; // the plot waits here until there has been a chance to find the letter
const MENDED = 38; // below this, they have forgiven it
const GIFT = 4;

const isHusband = () => !!state.king.f;
const signsFor = () => (isHusband() ? [sandals, hisChild, hisLetter] : [dinner, promotion, herLetter]);
const eases = (change) => () => changeGrudge(-change);

// ---- Each season

export function grudgePassesSeason() {
  const story = ours();
  if (story.peace || (!story.wed && !story.husband)) {
    return false;
  }
  changeGrudge(state.fac.family.seen <= 1 ? EACH_SEASON.seen : EACH_SEASON.alone);
  const { family } = state.fac;
  if (!inDanger()) {
    if (story.signs && story.grudge < MENDED) {
      makePeace();
    }
    if (!story.signs && state.turn >= story.signAt + 1) {
      queueScene(goodNews());
      makePeace();
      return true;
    }
    return false;
  }
  const signs = story.signs || 0;
  if (signs) {
    // On top of whatever their loyalty makes of it.
    const men = story.brother === "far" || story.brother === "gone" ? 0.6 : 1;
    family.plot += (9 + story.grudge * 0.12) * men;
    if (signs < LAST_SIGN) {
      family.plot = Math.min(family.plot, BEFORE_LAST_SIGN);
    }
  }
  if (signs < LAST_SIGN && state.turn >= story.signAt) {
    story.signs = signs + 1;
    story.signAt = state.turn + BETWEEN_SIGNS;
    queueScene(signsFor()[signs]());
    return true;
  }
  return false;
}

function goodNews() {
  const lines = isHusband() ? hers.HIS_WARM : say.WARM;
  const f = words();
  const noChild = !isHusband() && !secondsChild();
  return {
    who: "queen",
    mood: "pleased",
    text: (noChild ? lines.textNoChild : lines.text)(f),
    opts: ["a", "b"].map((key) =>
      ask(lines[key], lines[key + "Text"], { mood: "pleased", does: () => shiftLoyalty("family", 8) }),
    ),
  };
}

// ---- The signs of a wife

function dinner() {
  note(say.DINNER.noticed, "odd");
  const f = words();
  const mends = [
    ask(say.DINNER.mat, say.DINNER.matText, {
      mood: "pleased",
      does: () => {
        changeGrudge(-14);
        shiftLoyalty("family", 5);
      },
    }),
    ask(say.DINNER.others, say.DINNER.othersText(f), { does: eases(6) }),
  ];
  const quiet = { t: say.DINNER.leave, f: () => (changeGrudge(4), null) };
  return {
    who: "queen",
    mood: "calm",
    text: say.DINNER.text(f),
    opts: [
      {
        t: say.DINNER.what,
        f: () =>
          guarded()
            ? { mood: "calm", text: say.DINNER.whatGuarded, opts: [mends[1], quiet] }
            : { mood: "hurt", text: say.DINNER.whatOpen(f), opts: [mends[0], quiet] },
      },
      mends[1],
      quiet,
    ],
  };
}

function promotion() {
  const story = ours();
  const f = words();
  const place = (where, army, grudge) => () => {
    story.brother = where;
    shiftLoyalty("army", army);
    changeGrudge(grudge);
  };
  return {
    who: "general",
    mood: "pleased",
    text: say.BROTHER.text(f),
    asks: [
      { t: say.BROTHER.who, mood: "calm", text: say.BROTHER.whoText(f) },
      { t: say.BROTHER.men, mood: "calm", text: say.BROTHER.menText(f) },
    ],
    opts: [
      ask(say.BROTHER.yes, say.BROTHER.yesText, { mood: "pleased", does: place("near", 5, -2) }),
      ask(say.BROTHER.delta, say.BROTHER.deltaText, { does: place("far", 2, 3) }),
      ask(say.BROTHER.far, say.BROTHER.farText(f), { does: place("far", -2, 6) }),
    ],
  };
}

const confronted = (text) => ({
  who: "queen",
  room: isHusband() ? "yours" : "room",
  mood: guarded() ? "calm" : "hurt",
  text,
  opts: [...mendOptions(1), enough("Leave the letter on the table, and go.")],
});

function herLetter() {
  const story = ours();
  const f = words();
  return {
    who: "eyes",
    mood: "hurt",
    text: say.LETTER.text(f),
    asks: [
      { t: say.LETTER.sure, mood: "hurt", text: say.LETTER.sureText },
      ...(secondsChild() ? [{ t: say.LETTER.child(f), mood: "afraid", text: say.LETTER.childText(f) }] : []),
    ],
    opts: [
      {
        t: say.LETTER.confront,
        f: () => {
          changeGrudge(-10);
          state.fac.family.plot = Math.max(0, state.fac.family.plot - 25);
          return confronted(lineFor(partner(), say.LETTER.confrontText)(f));
        },
      },
      watched(say.LETTER.watch, say.LETTER.watchText),
      ask(say.LETTER.seize(f), say.LETTER.seizeText(f), {
        mood: "hurt",
        does: () => {
          story.brother = "gone";
          state.fac.family.plot = Math.max(0, state.fac.family.plot - 45);
          changeGrudge(16);
          shiftLoyalty("army", -7);
          doDeed("You sent your wife’s brother to the quarries", { mercy: -1, soldiers: -1 });
        },
      }),
    ],
  };
}

const watched = (t, text) => ask(t, text, { mood: "hurt", does: () => (state.fac.family.exposed = 1) });

// ---- The signs of a husband

function sandals() {
  note(hers.HIS_SIGNS.sandalsSee, "odd");
  const lines = hers.HIS_SIGNS;
  const open = !guarded();
  const after = [
    ask(lines.calm, lines.calmText, { does: eases(12) }),
    ask(lines.threat, lines.threatText, { mood: "afraid", does: () => changeGrudge(16) }),
  ];
  return {
    who: "queen",
    mood: "calm",
    text: lines.sandals(words()),
    opts: [
      {
        t: lines.who,
        f: () => ({
          mood: open ? "afraid" : "calm",
          text: open ? lines.whoOpen(words()) : lines.whoGuarded,
          opts: after,
        }),
      },
      { t: lines.quiet, f: () => null },
    ],
  };
}

// A child whom he has had with somebody else, before anybody allowed it.
function hisChild() {
  const story = ours();
  const lines = hers.HIS_SIGNS;
  if (story.child) {
    return hisLetterSoon();
  }
  return {
    who: "eyes",
    mood: "calm",
    text: lines.child(words()),
    opts: [
      ask(lines.bring, lines.bringText(words()), {
        does: () => {
          bringHisChild(1);
          changeGrudge(-26);
        },
      }),
      ask(lines.sendOff, lines.sendOffText, {
        mood: "afraid",
        does: () => {
          changeGrudge(30);
          doDeed("You sent a woman and her child to Kush", { mercy: -2, kin: -1 });
        },
        unlike: "very gentle",
      }),
      ask(lines.watch, lines.watchText, { does: () => (state.fac.family.clue = 1) }),
    ],
  };
}

function hisLetterSoon() {
  ours().signs = LAST_SIGN;
  return hisLetter();
}

export function bringHisChild(age) {
  const baby = makeNewborn(partner().tr, age);
  baby.adopted = "husband";
  ours().child = baby.id;
  state.kids.push(baby);
  note(baby.n + ", your husband’s child, has come to live in the palace.", "good");
  return baby;
}

function hisLetter() {
  const lines = hers.HIS_SIGNS;
  return {
    who: "eyes",
    mood: "hurt",
    text: lines.letter(words()),
    opts: [
      {
        t: say.LETTER.confront,
        f: () => {
          changeGrudge(-10);
          state.fac.family.plot = Math.max(0, state.fac.family.plot - 25);
          return confronted(lineFor(partner(), hers.HIS_MEND.text));
        },
      },
      watched(say.LETTER.watch, say.LETTER.watchText),
    ],
  };
}

// ---- Mending it

const WAYS = {
  oath: { works: (her) => is(her, "harsh") || is(her, "devout"), little: 14 },
  truth: { works: (her) => is(her, "open") || is(her, "gentle"), little: 6 },
  gift: { works: (her) => is(her, "grasping") || is(her, "timid"), little: 4 },
};

// The right words take most of it away. Somebody very guarded keeps some of it back.
const whatItEases = () => (30 + ours().grudge * 0.3) * (is(partner(), "guarded", true) ? 0.75 : 1);

// Each of the three can be said once. The wrong ones only help a little.
function mendOptions(late) {
  const story = ours();
  const lines = isHusband() ? hers.HIS_MEND : say.MEND;
  const f = words();
  story.said ||= {};
  return Object.entries(WAYS)
    .filter(([way]) => !story.said[way])
    .map(([way, { works, little }]) =>
      ask(lines[way], lines[way + "Text"][works(partner()) ? "works" : "not"], {
        mood: works(partner()) ? "pleased" : "hurt",
        sub: way === "gift" ? lines.giftSub : way === "oath" ? lines.oathSub(f) : undefined,
        ok: way === "gift" ? () => state.gold >= GIFT : undefined,
        does: () => {
          story.said[way] = 1;
          changeGrudge(-(works(partner()) ? whatItEases() : little) + (late ? 4 : 0));
          shiftLoyalty("family", works(partner()) ? 14 : 3);
          if (way === "gift") {
            state.gold -= GIFT;
          }
          if (way === "oath") {
            swearInCourt();
          }
          if (story.grudge < MENDED) {
            makePeace();
          }
        },
      }),
    );
}

function swearInCourt() {
  const { second } = ours().people;
  if (isHusband()) {
    shiftLoyalty("priests", -8);
  } else if (second) {
    if (second.kind === "governor") {
      shiftBond(second.city, -14);
    }
    shiftLoyalty(second.kind === "singer" ? "priests" : "gov", -8);
  }
}

// Among the things to say in the evening.
export function mendingOptions() {
  const story = ours();
  if (story.peace || (!story.wed && !story.husband) || story.sorryAt === state.turn) {
    return [];
  }
  const lines = isHusband() ? hers.HIS_MEND : say.MEND;
  const ways = mendOptions();
  return [
    ...(ways.length
      ? [
          {
            t: lines.t,
            f: () => {
              story.sorryAt = state.turn;
              return {
                mood: guarded() ? "calm" : "hurt",
                text: lines.text[guarded() ? "guarded" : "any"],
                opts: [...ways.filter((way) => !way.ok || way.ok()), enough(lines.leave)],
              };
            },
          },
        ]
      : []),
    ...(isHusband() ? [] : [partFromHer()]),
  ];
}

// ---- Sending her away

function partFromHer() {
  const f = words();
  return {
    t: say.PART.t,
    f: () => ({
      mood: "hurt",
      text: say.PART.text(f),
      opts: [
        ask(say.PART.sure, say.PART.sureText[guarded() ? "guarded" : "any"](f), {
          mood: "hurt",
          opts: [{ t: "Watch the boat leave.", f: () => (sheLeaves(), null) }],
        }),
        ask(say.PART.no, say.PART.noText, { mood: "hurt", does: () => changeGrudge(14) }),
      ],
    }),
  };
}

// The second wife takes her place at court. The brother is still there, if you let him come.
function sheLeaves() {
  const story = ours();
  const name = words().wife;
  if (story.brother === "near" || inDanger()) {
    state.fac.army.plot += story.brother === "near" ? 30 : 10;
    shiftLoyalty("army", -10);
  }
  note(name + " has left the palace, and lives at the Fayum.", "bad");
  recordDeed("scorn");
  doDeed("You sent away your great wife", { kin: -2, mercy: -1 });
  familyHears("queen", "dismiss");
  secondTakesHerPlace();
  comeBackLater("wife-writes", [3, 5], { wife: name });
}

export function secondTakesHerPlace() {
  const story = ours();
  const { second } = story.people;
  state.consort = second.n;
  state.pers.queen = natureFrom(second.tr, second.age);
  Object.assign(state.fac.family, { L: story.fond ? 68 : 58, plot: 0, clue: 0, exposed: 0, seen: 0 });
  Object.assign(story, { second: 0, noChild: 0, peace: 1, grudge: 0 });
}

onLater({
  "wife-writes": (facts) => ({
    who: "vizier",
    letter: 1,
    mood: "calm",
    text: say.PART.letter(facts),
    opts: [
      ask(say.PART.letterKind, say.PART.letterKindText, {
        mood: "pleased",
        does: () => doDeed("You wrote to the wife whom you had sent away", { kin: 1, mercy: 1 }),
      }),
      ask(say.PART.letterCold, say.PART.letterColdText, { mood: "hurt" }),
    ],
  }),
});

// ---- The night they come. War.js asks for these when it's the pharaoh's own house that attacks.

const isTheirs = () => inDanger() && !!ours().signs;

export function theirAttack() {
  if (!isTheirs()) {
    return null;
  }
  const near = ours().brother === "near";
  const f = words();
  return {
    text: isHusband() ? say.ATTACK.husband(f) : near ? say.ATTACK.wife(f) : say.ATTACK.wifeFar(f),
    more: near ? 1 : 0,
  };
}

export function theyKneel() {
  if (!isTheirs()) {
    return null;
  }
  const f = words();
  const over = (key, does) => ({
    t: say.KNEELS[key],
    f: () => {
      does();
      return { who: "vizier", unseen: 1, mood: "hurt", text: say.KNEELS[key + "Text"](f) };
    },
  });
  return {
    who: "queen",
    unseen: 1,
    mood: "hurt",
    text: say.KNEELS[isHusband() ? "husband" : "wife"](f),
    opts: [
      over("kill", () => {
        recordDeed("blood");
        note("You had " + f.wife + " put to death.", "bad");
        familyHears("queen", "execute");
        theyAreGone();
      }),
      over("exile", () => {
        recordDeed("mercy", 1);
        note(f.wife + " was sent out of Egypt.", "bad");
        familyHears("queen", "exile");
        theyAreGone();
      }),
      {
        t: say.KNEELS.forgive,
        unlike: "very harsh",
        f: () => {
          recordDeed("mercy", 1);
          const truly = !is(partner(), "guarded", true) && random() < (guarded() ? 0.5 : 0.85);
          if (truly) {
            makePeace();
            state.fac.family.L = 74;
          } else {
            // It can all begin again, from the letter.
            Object.assign(ours(), { grudge: 58, signs: LAST_SIGN - 1, signAt: state.turn + 3 });
            Object.assign(state.fac.family, { plot: 0, L: 45 });
          }
          return { unseen: 1, mood: "calm", text: say.KNEELS[truly ? "forgiveGood" : "forgiveBad"](f) };
        },
      },
    ],
  };
}

// Whoever is left sits in the empty place.
function theyAreGone() {
  const story = ours();
  if (!isHusband()) {
    secondTakesHerPlace();
    return;
  }
  const { brother } = story.people;
  Object.assign(story, { husband: 0, alone: 1, peace: 1, grudge: 0, suitors: null });
  state.consort = brother.n;
  state.pers.queen = natureFrom(brother.tr, 40);
  Object.assign(state.fac.family, { L: 66, plot: 0, clue: 0, exposed: 0, seen: 0 });
}

export const lostToTheirOwn = isTheirs;
