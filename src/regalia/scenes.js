// The royal painter with the five pots, the jeweller, and what happens to the crowns in a hungry year.
import { note } from "../rules/chronicle.js";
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
  goldInCrowns,
  palaceColour,
  regalia,
  wifeNow,
  wifesCrown,
} from "./store.js";
import { chooseColour, fill, round, setScenes } from "./season.js";
import { ATE, COLOUR_NAMES, CROWN_NAMES, CROWN_NOTES, HUNGRY, JEWELLER, PAINTER } from "./text.js";

const calm = (asks) => asks.map((ask) => ({ mood: "calm", ...ask }));
const lower = (text) => text[0].toLowerCase() + text.slice(1);

export function painterComes() {
  const who = newGuest(PAINTER.role, { f: 0 });
  const old = palaceColour();
  const says = (mood, text) => ({ who, mood, text });
  const facts = { old: COLOUR_NAMES[old] };
  return withQuestions({
    who,
    mood: "pleased",
    text: old ? fill(PAINTER.again, facts) : PAINTER.first,
    asks: calm(PAINTER.asks),
    opts: [
      ...(old
        ? [
            {
              t: fill(PAINTER.keepOld, facts),
              f: () => {
                chooseColour(old);
                return says("pleased", PAINTER.keptOld);
              },
            },
          ]
        : []),
      ...Object.keys(COLOURS)
        .filter((colour) => colour !== old)
        .map((colour) => {
          const [t, sub, answer] = PAINTER.pots[colour];
          return {
            t,
            sub,
            f: () => {
              chooseColour(colour);
              return says("pleased", answer);
            },
          };
        }),
      { t: PAINTER.keep, f: () => says("calm", PAINTER.kept) },
    ],
  });
}

export function jewellerComes(kind) {
  const who = newGuest(JEWELLER.role, { f: 0, old: 1 });
  const [text, answer] = JEWELLER.asks[kind];
  const { costs } = CROWNS[kind];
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
      { t: JEWELLER.notNow, f: () => ({ who, mood: "hurt", text: JEWELLER.notNowAnswer }) },
    ],
  });
}

/** A new crown on its stand, or on the head that it was made for. */
export function crownIsMade(kind) {
  const store = regalia();
  delete store.making;
  // The same stand is used again, if the last one like it was broken up.
  store.crowns = store.crowns.filter((crown) => crown.kind !== kind);
  const crown = {
    id: ++store.id,
    kind,
    reign: state.reign,
    ruler: state.king.n,
    year: state.year - state.king.start + 1,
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
  breakUp(crown, "gold");
  note(fill(CROWN_NOTES.melted.split(". ")[0] + ".", { crowns: lower(CROWN_NAMES[crown.kind]) }), "bad");
  doDeed("You broke up a crown for its gold", { old: -1 }, hers ? { to: { queen: -14 } } : {});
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
      const names = crownsLeft().map((crown) => lower(CROWN_NAMES[crown.kind]));
      crownsLeft().forEach((crown) => breakUp(crown, "bread"));
      note(
        fill(CROWN_NOTES.melted, { crowns: names.join(", ").replace(/, ([^,]*)$/, " and $1") }),
        "good",
      );
      const answer = buyGrain(price);
      doDeed(
        "You broke up your own crowns to buy bread",
        { bread: 2, justice: 1, old: -1 },
        hers ? { to: { queen: minds ? -10 : 4 } } : {},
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

setScenes({ painterComes, jewellerComes });
