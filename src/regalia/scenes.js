// The royal painter with the five pots, the jeweller, and what happens to the crowns in a hungry year.
import { note, queueScene } from "../rules/chronicle.js";
import { doDeed } from "../rules/feelings.js";
import { comeBackLater, comeBackSurely, newGuest, onLater } from "../rules/later.js";
import { withQuestions } from "../rules/questions.js";
import { is } from "../rules/sliders.js";
import { state } from "../rules/state.js";
import {
  COLOURS,
  crownById,
  crowns,
  CROWNS,
  crownsLeft,
  daughters,
  goldInCrowns,
  isInherited,
  isPlain,
  PHARAOHS,
  pharaohsCrown,
  palaceColour,
  regalia,
  wifeNow,
  wifesCrown,
  tasteOfPharaoh,
} from "./store.js";
import { chooseColour, fill, leaveItPlain, round, setScenes } from "./season.js";
import {
  ATE,
  COLOUR_NAMES,
  CROWN_NAMES,
  CROWN_NOTES,
  HOUSE_PAINTER,
  HUNGRY,
  JEWELLER,
  OLD_CROWN,
  PAINTER,
  WEAR_OLD,
} from "./text.js";

const calm = (asks) => asks.map((ask) => ({ mood: "calm", ...ask }));
const lower = (text) => text[0].toLowerCase() + text.slice(1);

// The boards to choose from. `answers` is what is said about each when it's chosen.
const boards = (says, answers, plain, but) =>
  Object.keys(COLOURS)
    .filter((colour) => colour !== but)
    .map((colour) => {
      const [t, sub] = PAINTER.boards[colour];
      return {
        t,
        sub,
        f: () => {
          chooseColour(colour, plain);
          return says("pleased", answers[colour]);
        },
      };
    });
const byThePainters = Object.fromEntries(
  Object.entries(PAINTER.boards).map(([colour, [, , answer]]) => [colour, answer]),
);

/** Every pharaoh can have the walls done by somebody from the house. It costs nothing, and it looks like it. */
export function housePainterComes() {
  const who = newGuest(HOUSE_PAINTER.role, { f: 0, old: 1 });
  const old = palaceColour();
  const says = (mood, text) => ({ who, mood, text });
  return withQuestions({
    who,
    mood: "calm",
    text: old ? fill(HOUSE_PAINTER.again, { old: COLOUR_NAMES[old] }) : HOUSE_PAINTER.first,
    asks: calm(HOUSE_PAINTER.asks),
    opts: [
      ...(old
        ? [
            {
              t: PAINTER.keepOld,
              f: () => {
                chooseColour(old, isPlain());
                return says("pleased", HOUSE_PAINTER.keptOld);
              },
            },
          ]
        : []),
      ...boards(says, HOUSE_PAINTER.answers, true, old),
      { t: PAINTER.keep, f: () => says("calm", HOUSE_PAINTER.kept) },
    ],
  });
}

/** The royal painters have looked at what the house painter did. */
export function painterMendsIt() {
  const who = newGuest(PAINTER.role, { f: 0 });
  const now = palaceColour();
  const says = (mood, text) => ({ who, mood, text });
  return withQuestions({
    who,
    mood: "calm",
    text: PAINTER.sawIt,
    asks: calm([PAINTER.whoDidIt, ...PAINTER.asks]),
    opts: [
      {
        t: PAINTER.properly,
        f: () => {
          chooseColour(now);
          return says("pleased", byThePainters[now]);
        },
      },
      {
        t: PAINTER.another,
        f: () => ({
          who,
          mood: "pleased",
          text: PAINTER.showsAgain,
          opts: boards(says, byThePainters, false, now),
        }),
      },
      {
        t: PAINTER.likesIt,
        f: () => {
          leaveItPlain();
          return says("calm", PAINTER.leftIt);
        },
      },
    ],
  });
}

export function painterComes() {
  const who = newGuest(PAINTER.role, { f: 0 });
  const old = palaceColour();
  const says = (mood, text) => ({ who, mood, text });
  return withQuestions({
    who,
    mood: "pleased",
    text: old ? fill(PAINTER.again, { old: COLOUR_NAMES[old] }) : PAINTER.first,
    asks: calm(PAINTER.asks),
    opts: [
      ...(old
        ? [
            {
              t: PAINTER.keepOld,
              f: () => {
                chooseColour(old);
                return says("pleased", PAINTER.keptOld);
              },
            },
          ]
        : []),
      ...boards(says, byThePainters, false, old),
      { t: PAINTER.keep, f: () => says("calm", PAINTER.kept) },
    ],
  });
}

export function jewellerComes(kind) {
  const who = newGuest(JEWELLER.role, { f: 0, old: 1 });
  const [text, answer] = JEWELLER.asks[kind];
  const { costs } = CROWNS[kind];
  const old = crownsLeft().find((crown) => isInherited(crown) && PHARAOHS.includes(crown.kind));
  return withQuestions({
    who,
    mood: "calm",
    text,
    asks: calm(JEWELLER.questions[kind]),
    opts: [
      {
        t: JEWELLER.order,
        sub: fill(JEWELLER.orderSub, { gold: costs }),
        ok: () => state.gold >= costs && !regalia().making,
        f: () => {
          state.gold = round(state.gold - costs);
          regalia().making = kind;
          regalia().done.jewellers = 0;
          comeBackSurely("crown-is-finished", [3, 5], { kind, guest: who, heir: 1 });
          return { who, mood: "pleased", text: answer };
        },
      },
      ...(state.gold < costs && old
        ? [
            {
              t: WEAR_OLD.t,
              f: () => {
                putOn(old.id);
                askAboutOldCrown();
                return { who, mood: "calm", text: WEAR_OLD.answer };
              },
            },
          ]
        : []),
      { t: JEWELLER.notNow, f: () => ({ who, mood: "hurt", text: JEWELLER.notNowAnswer }) },
    ],
  });
}

/** A new crown on its stand, or on the head that it was made for. */
export function crownIsMade(kind) {
  const store = regalia();
  delete store.making;
  // The same stand is used again, if this pharaoh had one like it broken up.
  store.crowns = store.crowns.filter(
    (crown) => !(crown.gone && crown.kind === kind && crown.reign === state.reign),
  );
  const crown = {
    id: ++store.id,
    kind,
    reign: state.reign,
    ruler: state.king.n,
    year: state.year - state.king.start + 1,
    ...(palaceColour() ? { colour: palaceColour() } : {}),
    taste: tasteOfPharaoh(),
    ...(kind === "vulture" && wifeNow() ? { wearer: wifeNow() } : {}),
  };
  store.crowns.push(crown);
  note(fill(CROWN_NOTES.made, { crown: lower(CROWN_NAMES[kind]) }), "good");
  return crown;
}

export function giveToWife(id) {
  const crown = crownById(id);
  crown.wearer = wifeNow();
  note(fill(CROWN_NOTES.given, { wife: crown.wearer }), "good");
  doDeed("You put a crown on her head", {}, { to: { queen: 8 } });
}

export function putOn(id) {
  regalia().worn = { id, reign: state.reign };
}

/** Once the pharaoh has a crown on that was somebody else's, the vizier wants to know what to say about it. Only once in a reign. */
export function askAboutOldCrown() {
  const crown = pharaohsCrown();
  if (!crown || !isInherited(crown) || crown.told === state.reign) {
    return;
  }
  crown.told = state.reign;
  const words = OLD_CROWN.vizier;
  const say = (text, mood = "calm") => ({ who: "vizier", mood, text });
  queueScene({
    now: 1,
    who: "vizier",
    mood: "calm",
    text: words.text,
    opts: [
      {
        t: crown.from === "nobody" ? words.honourNobody : words.honour,
        f: () => {
          doDeed("You wore an old crown, and said whose it was", { old: 2, truth: 1 });
          note(OLD_CROWN.noteHonour, "good");
          comeBackLater("knows-the-old-crown", [1, 4], { honest: 1 });
          return say(words.honoured, "pleased");
        },
      },
      {
        t: words.claim,
        sub: words.claimSub,
        f: () => {
          doDeed(
            "You had a new crown made",
            {},
            {
              to: { folk: 4 },
              lie: { witnesses: ["priests"], tags: { truth: -2 }, found: FOUND },
            },
          );
          note(OLD_CROWN.noteClaim);
          comeBackLater("saw-the-new-crown", [1, 3]);
          comeBackSurely("knows-the-old-crown", [3, 7], { heir: 1 });
          return say(words.claimed);
        },
      },
      {
        t: words.silent,
        f: () => {
          comeBackLater("saw-the-new-crown", [1, 3]);
          return say(words.wasSilent);
        },
      },
    ],
  });
}
const FOUND = "Found out that your new crown was an old one";

export const takeOff = () => delete regalia().worn;

export function giveToDaughter(id, child) {
  crownById(id).wearer = child.n;
  note(fill(CROWN_NOTES.givenGirl, { girl: child.n }), "good");
  doDeed("You gave her a circlet of gold flowers", {}, { to: { ["kid" + child.id]: 10 } });
}

function breakUp(crown, why) {
  Object.assign(crown, { gone: why, broke: state.king.n });
  delete crown.wearer;
  state.gold = round(state.gold + CROWNS[crown.kind].melts);
}

const mindsLosing = () => is(state.pers.queen, "grasping");

/** From the room, for the gold alone. */
export function breakOne(id) {
  const crown = crownById(id);
  const hers = crown === wifesCrown();
  const girl = crown.kind === "circlet" && daughters().find((child) => child.n === crown.wearer);
  breakUp(crown, "gold");
  note(fill(CROWN_NOTES.melted.split(". ")[0] + ".", { crowns: lower(CROWN_NAMES[crown.kind]) }), "bad");
  const left = isInherited(crown);
  doDeed(
    left ? "You melted down a crown that wasn’t yours" : "You broke up a crown for its gold",
    { old: left ? -2 : -1 },
    {
      to: {
        ...(left ? { priests: -12 } : {}),
        ...(hers ? { queen: -14 } : {}),
        ...(girl ? { ["kid" + girl.id]: -12 } : {}),
      },
    },
  );
}

/** What a hungry year can ask of the pharaoh: all of the crowns, for a shipload of grain. Nothing, if they wouldn't be enough or
 * aren't needed. */
export function crownsForGrain(price, buyGrain) {
  const gold = goldInCrowns();
  const enough = () => crownsLeft().length > 0 && state.gold < price && state.gold + goldInCrowns() >= price;
  if (!enough()) {
    return null;
  }
  return {
    t: HUNGRY.choice,
    sub: fill(HUNGRY.sub, { gold, price }),
    ok: enough,
    f: () => {
      const hers = !!wifesCrown();
      const minds = hers && mindsLosing();
      const priests = crownsLeft().some(isInherited) ? { priests: -6 } : {};
      const names = [...new Set(crownsLeft().map((crown) => lower(CROWN_NAMES[crown.kind])))];
      crownsLeft().forEach((crown) => breakUp(crown, "bread"));
      note(fill(CROWN_NOTES.melted, { crowns: names.join(", ").replace(/, ([^,]*)$/, " and $1") }), "good");
      const answer = buyGrain(price);
      doDeed(
        "You broke up your own crowns to buy bread",
        { bread: 2, justice: 1, old: -1 },
        { to: { ...priests, ...(hers ? { queen: minds ? -10 : 4 } : {}) } },
      );
      comeBackLater("ate-the-crowns", [5, 9]);
      return {
        ...answer,
        mood: "hurt",
        text: hers ? (minds ? HUNGRY.grudging : HUNGRY.gladly) : HUNGRY.nobody,
      };
    },
  };
}

onLater({
  "saw-the-new-crown"() {
    const words = OLD_CROWN.potter;
    const who = newGuest(words.role, { f: 0 });
    const say = (mood, text) => ({ who, mood, text });
    return {
      who,
      mood: "calm",
      text: words.text,
      opts: [
        {
          t: words.better,
          f: () => {
            doDeed("You said that times were getting better", {}, { to: { folk: 2 } });
            return say("pleased", words.betterAnswer);
          },
        },
        { t: words.wait, f: () => say("calm", words.waitAnswer) },
      ],
    };
  },

  "knows-the-old-crown"({ honest }) {
    const words = OLD_CROWN.polisher;
    const who = newGuest(words.role, { f: 0, old: 1 });
    const say = (mood, text) => ({ who, mood, text });
    if (honest) {
      return {
        who,
        mood: "calm",
        text: words.honest,
        opts: [
          { t: words.forgive, f: () => say("pleased", words.forgiven) },
          { t: words.mend, f: () => say("calm", words.mended) },
        ],
      };
    }
    return {
      who,
      mood: "pleased",
      text: words.text,
      opts: [
        { t: words.work, f: () => say("pleased", words.workAnswer) },
        {
          t: words.pay,
          sub: fill(JEWELLER.orderSub, { gold: 1 }),
          ok: () => state.gold >= 1,
          f: () => {
            state.gold = round(state.gold - 1);
            return say("calm", words.paid);
          },
        },
        {
          t: words.dare,
          f: () => {
            doDeed(FOUND, { truth: -1 }, { to: { folk: -4 } });
            note(OLD_CROWN.noteFound, "bad");
            return say("pleased", words.dared);
          },
        },
      ],
    };
  },

  "crown-is-finished"({ kind, guest }) {
    // What was ordered for a wife who is gone, or for a pharaoh who has none, waits on its stand.
    const crown = crownIsMade(kind);
    const [seeHer, putAway, finest] = JEWELLER.doneOpts;
    const [seen, stands, proud] = JEWELLER.doneAnswers;
    const onHer = !!crown.wearer;
    const say = (mood, text) => ({ who: guest, mood, text });
    if (onHer) {
      doDeed("You had a crown made for her", {}, { to: { queen: 10 } });
    }
    return {
      who: guest,
      mood: "pleased",
      text:
        kind === "vulture" && !onHer
          ? JEWELLER.doneAnswers[1]
          : fill(JEWELLER.done[kind], { wife: crown.wearer }),
      opts: [
        ...(onHer ? [{ t: seeHer, f: () => say("pleased", seen) }] : []),
        ...(kind === "circlet" ? daughters().slice(0, 3) : []).map((child) => ({
          t: fill(JEWELLER.giveGirl, { girl: child.n }),
          f: () => {
            giveToDaughter(crown.id, child);
            return say("pleased", JEWELLER.gaveGirl);
          },
        })),
        ...(onHer || kind === "vulture" ? [] : [{ t: putAway, f: () => say("calm", stands) }]),
        { t: finest, f: () => say("pleased", proud) },
      ],
    };
  },

  "ate-the-crowns"() {
    if (!crowns().some((crown) => crown.gone === "bread")) {
      return null;
    }
    const who = newGuest(ATE.role, { f: 1 });
    return withQuestions({
      who,
      mood: "calm",
      text: ATE.text,
      asks: calm(ATE.asks),
      opts: ATE.opts.map((t, index) => ({
        t,
        f: () => ({ who, mood: index === 1 ? "hurt" : "pleased", text: ATE.answers[index] }),
      })),
    });
  },
});

setScenes({ housePainterComes, painterComes, painterMendsIt, jewellerComes });
