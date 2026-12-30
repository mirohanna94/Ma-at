// The pharaoh tells the vizier to their face that they're hiding something in the season's plan (Yousef: confront them, then forgive,
// dismiss, put them on trial, or execute them with no trial). You can say it to anybody, and the choices are always the same,
// so you may be wrong. A trial shows the truth to the whole court. Without one, it only comes out months later.
import { inUnits } from "../text/amounts.js";
import {
  AFTER_DEATH,
  CHOICES,
  CONFRONTED,
  FORGIVEN,
  NOTES,
  QUESTIONS,
  SORRY,
  TRIAL,
} from "../text/crooked-vizier.js";
import { sendOfficialAway } from "../rules/characters.js";
import { note, recordDeed } from "../rules/chronicle.js";
import { crewsAt } from "../rules/city-crews.js";
import { doDeed } from "../rules/feelings.js";
import { comeBackSurely, onLater } from "../rules/later.js";
import { formerly, nameOfPost } from "../rules/people-names.js";
import { withQuestions } from "../rules/questions.js";
import { lineFor } from "../rules/sliders.js";
import { state } from "../rules/state.js";
import { planNow, tearUpPlan, whatVizierDid } from "../rules/vizier-plan.js";

const HIDDEN_AT_LEAST = 1; // gold under the floor of somebody who has only just begun
const TRUTH_AFTER = [3, 5]; // months after a death without a trial
const GIVEN_BACK = 0.6; // of what was kept, if you only ask for it
const LETTER_FOUND = 0.6; // how much of a commander's plot is left once everybody has heard the letter

const deben = (gold) => inUnits(`${gold} gold`);
const fill = (text, facts) => text.replace(/\{(\w+)\}/g, (whole, name) => facts[name] ?? whole);
const goldKept = () => Math.max(HIDDEN_AT_LEAST, Math.round(planNow().kept || 0));

function giveBack(share) {
  const gold = Math.max(HIDDEN_AT_LEAST, Math.round(goldKept() * share));
  state.gold += gold;
  planNow().kept = 0;
  note(fill(NOTES.returned, { gold: deben(gold) }), "good");
  return gold;
}
function commanderIsKnown() {
  state.fac.army.plot *= LETTER_FOUND;
  state.fac.army.exposed = 1;
}

export function confrontVizier() {
  const did = whatVizierDid();
  const way = did ? "crooked" : "honest";
  const person = state.pers.vizier;
  const name = nameOfPost("vizier");
  const vizier = (mood, text) => ({ who: "vizier", mood, text });

  // Everything after this is planned by somebody else, or by somebody who has been caught.
  const leave = (fate, tried) => {
    tearUpPlan();
    if (fate === "execute" && !tried) {
      comeBackSurely("truth-about-the-vizier", TRUTH_AFTER, {
        name: formerly(name),
        did,
        gold: did === "gold" ? goldKept() : 0,
      });
    }
    return sendOfficialAway("vizier", fate, !!did);
  };
  const keep = () => {
    if (did) {
      person.forgiven = state.turn;
    }
    tearUpPlan();
  };

  function forgive() {
    keep();
    if (!did) {
      doDeed("You forgave your vizier for something that never happened", { truth: -1, justice: -1 });
      return vizier("hurt", FORGIVEN.honest);
    }
    const gold = did === "gold" ? giveBack(GIVEN_BACK) : 0;
    doDeed("You let your vizier off, and nobody knows what for", { mercy: 1, justice: -1 });
    recordDeed("mercy", 1);
    note(NOTES.forgiven, "odd");
    return vizier("afraid", fill(FORGIVEN[did], { gold: deben(gold) }));
  }

  function trial() {
    const groups = crewsAt("mine");
    const gold = did === "gold" ? deben(goldKept()) : "";
    const scribe = (mood, text, opts) => ({ who: "scribe", mood, text, ...(opts ? { opts } : {}) });
    const sentence = (fate, more = {}) => ({ ...CHOICES[fate], ...more, f: () => leave(fate, true) });
    const guilty = () =>
      scribe("calm", TRIAL.guilty, [
        {
          ...TRIAL.mercy,
          f: () => {
            keep();
            doDeed("You let a vizier who had cheated you keep the place", { mercy: 2, justice: -1 });
            recordDeed("mercy", 1);
            return scribe("calm", did === "gold" ? TRIAL.mercyAnswer : TRIAL.mercyArmy);
          },
        },
        sentence("dismiss"),
        sentence("execute", { sub: "Death" }),
      ]);
    const innocent = () =>
      scribe("hurt", TRIAL.innocent, [
        {
          ...TRIAL.sorry,
          f: () => {
            keep();
            doDeed("You said in front of everybody that you had been wrong", { truth: 2, justice: 1 });
            return scribe("calm", TRIAL.sorryAnswer);
          },
        },
        sentence("dismiss"),
        sentence("execute", { sub: "Death" }),
      ]);
    return scribe("calm", TRIAL.open, [
      {
        t: TRIAL.read,
        f: () => {
          note(NOTES.tried, "odd");
          doDeed("You put your vizier on trial", did ? { justice: 2, truth: 1 } : { justice: -1 });
          if (did) {
            recordDeed("just", 1);
          }
          if (did === "army") {
            commanderIsKnown();
          }
          const words = fill(TRIAL[did ?? "honest"], { groups: groups > 2 ? "three" : "two", gold });
          if (did === "gold") {
            giveBack(1);
          }
          return scribe("calm", words, [{ t: "I’ve heard it.", f: did ? guilty : innocent }]);
        },
      },
    ]);
  }

  const { mine, soldiers } = QUESTIONS;
  const groups = crewsAt("mine") > 2 ? "three" : "two";
  const answer = (about, liar) =>
    did === liar && (liar !== "gold" || crewsAt("mine") > 1)
      ? fill(lineFor(person, { any: about[liar], timid: about.timid }), { groups })
      : about === mine && !crewsAt("mine")
        ? mine.nobody
        : about.honest;
  return withQuestions({
    ...vizier(did ? "calm" : "hurt", CONFRONTED[way]),
    asks: [
      { t: mine.t, mood: "calm", text: answer(mine, "gold") },
      { t: soldiers.t, mood: "calm", text: answer(soldiers, "army") },
    ],
    opts: [
      {
        t: CHOICES.sorry,
        f: () => {
          if (!did) {
            doDeed("You told your vizier that you had been wrong", { truth: 1 });
          }
          return vizier(did ? "pleased" : "calm", SORRY[way]);
        },
      },
      { ...CHOICES.forgive, f: forgive },
      { ...CHOICES.trial, f: trial },
      { ...CHOICES.dismiss, f: () => leave("dismiss") },
      { ...CHOICES.execute, f: () => leave("execute") },
    ],
  });
}

onLater({
  "truth-about-the-vizier"({ name, did, gold }) {
    const says = (mood, text) => ({ who: "scribe", mood, text });
    if (did === "gold") {
      state.gold += gold;
      note(fill(NOTES.returned, { gold: deben(gold) }), "good");
    } else if (did === "army") {
      commanderIsKnown();
    }
    const facts = { name, gold: deben(gold) };
    return {
      ...says(did ? "calm" : "hurt", fill(AFTER_DEATH[did ?? "honest"], facts)),
      opts: [
        {
          ...AFTER_DEATH.tellThem,
          f: () => {
            if (did) {
              doDeed("Everybody heard what your vizier had done", { justice: 1, truth: 1 });
              return says("calm", did === "gold" ? AFTER_DEATH.toldRight : AFTER_DEATH.toldArmy);
            }
            doDeed("You told Egypt that you had killed somebody who did nothing", { truth: 2, justice: -1 });
            return says("hurt", fill(AFTER_DEATH.toldWrong, facts));
          },
        },
        {
          t: AFTER_DEATH.quiet,
          f: () => {
            if (!did) {
              recordDeed("lie");
            }
            return says("calm", AFTER_DEATH.quietAnswer);
          },
        },
      ],
    };
  },
});
