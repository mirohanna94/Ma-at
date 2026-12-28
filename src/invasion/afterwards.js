// The people who come back months after an invasion. Imported once, by march.js.
import { comeBackLater, onLater } from "../rules/later.js";
import { recordDeed, shiftLoyalty } from "../rules/chronicle.js";
import { addBond, addTrust } from "../rules/cities.js";
import { inTheirNames } from "../rules/people-names.js";
import { state } from "../rules/state.js";
import { clamp } from "../lib/maths.js";
import { COURT } from "../text/people.js";
import { AFTERWARDS } from "./afterwards-text.js";

// Everything is filled in from the facts, because somebody else may be marching by now.
const fillFrom = (text, facts) => {
  const words = { general: COURT.general.n, ...facts };
  for (const word of Object.keys(words)) {
    words[word[0].toUpperCase() + word.slice(1)] ??= String(words[word]).replace(/^./, (letter) =>
      letter.toUpperCase(),
    );
  }
  return inTheirNames(text.replace(/\{(\w+)\}/g, (whole, word) => words[word] ?? whole));
};

// `does` holds what each answer changes, and `ok` whether it can be given, in the order of the answers.
function story(who, mood, { open, ask, opts }, facts, does, ok = []) {
  return {
    who,
    mood,
    text: fillFrom(open, facts),
    asks: [{ t: ask.t, mood: "calm", text: fillFrom(ask.text, facts) }],
    opts: opts.map((option, index) => ({
      t: fillFrom(option.t, facts),
      ...(option.sub ? { sub: option.sub } : {}),
      ...(ok[index] ? { ok: ok[index] } : {}),
      f: () => {
        does[index]?.();
        return { mood: "calm", text: fillFrom(option.text, facts) };
      },
    })),
  };
}

const standing = ({ place }) => !state.cities[place].dead && !state.cities[place].held;

onLater({
  "settlers-first-harvest": (facts) =>
    standing(facts)
      ? story(facts.guest, "pleased", AFTERWARDS.settlersHarvest, facts, [
          () => {
            recordDeed("just", 1);
            addTrust(state.cities[facts.place], 4);
          },
          () => {
            state.training = clamp(state.training + 0.08, 0, 1);
            shiftLoyalty("army", 4);
            comeBackLater("settlers-son", 6, facts);
          },
        ])
      : null,

  "settlers-son": (facts) =>
    state.away
      ? null
      : story("general", "pleased", AFTERWARDS.settlersSon, facts, [
          () => shiftLoyalty("army", 6),
          () => shiftLoyalty("army", 4),
        ]),

  "heard-that-you-pay": (facts) =>
    story(
      "vizier",
      "calm",
      AFTERWARDS.heardThatYouPay,
      facts,
      [
        () => {
          state.stone -= 2;
          state.towers = 1;
          state.easyMark = null;
        },
      ],
      [() => state.stone >= 2],
    ),

  "bow-from-the-chief": (facts) =>
    story(
      "vizier",
      "pleased",
      AFTERWARDS.bowFromChief,
      facts,
      [
        () => {
          state.lastMarch = state.turn; // it buys more years of peace
          shiftLoyalty("army", 3);
        },
        () => {
          state.lastMarch = state.turn + 6;
          state.gold -= 1;
        },
      ],
      [null, () => state.gold >= 1],
    ),

  "the-leader-you-doubted": (facts) =>
    standing(facts) && state.cities[facts.place].noble.n === facts.leader2
      ? story("noble" + facts.place, "hurt", AFTERWARDS.leaderYouDoubted, facts, [
          () => {
            recordDeed("humble", 1);
            addBond(state.cities[facts.place], 16);
          },
          () => addBond(state.cities[facts.place], -4),
        ])
      : null,

  "she-told-you-of-the-supper": (facts) =>
    story(
      facts.guest,
      facts.guilty ? "hurt" : "calm",
      { ...AFTERWARDS.theBaker, open: AFTERWARDS.theBaker[facts.guilty ? "guilty" : "innocent"] },
      facts,
      [() => recordDeed("heard", 1)],
    ),
});
