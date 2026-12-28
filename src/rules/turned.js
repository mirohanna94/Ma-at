// What somebody does once they have turned against the pharaoh. It depends on their sliders, not on their job, and one
// person can do more than one thing: a devout and grasping priest preaches and steals.
// Only the high priest has ways of his own so far. Everybody else plots (see season.js).
import { faithOf } from "../gods/faith.js";
import { clamp } from "../lib/maths.js";
import { newHolder } from "./characters.js";
import { chooseSuccessor } from "./successors.js";
import { note, queueScene, shiftLoyalty } from "./chronicle.js";
import { doDeed } from "./feelings.js";
import { cheerEveryone } from "./moods.js";
import { withQuestions } from "./questions.js";
import { pick, random } from "./random.js";
import { is, lineFor } from "./sliders.js";
import { state } from "./state.js";
import { amountOf } from "../text/amounts.js";
import * as say from "../text/turned.js";

export const TURNED = 42; // below this loyalty, people act against the pharaoh
const BITTER = 25;
const THEBES = 4;
const LIES_LOW = 4; // seasons a thief behaves after being found out
const ASKS_AGAIN = 6; // seasons before somebody asks to leave again
const OFFERING = 8;

// Everything this person would do: "steals", "preaches", "plots", or only "leaves".
export function waysToTurn(person) {
  const ways = [];
  if (is(person, "grasping")) {
    ways.push("steals");
  }
  // It takes some courage to say it in front of a crowd, or a great deal of faith.
  if (
    is(person, "devout") &&
    (is(person, "brave") || (is(person, "devout", true) && !is(person, "timid", true)))
  ) {
    ways.push("preaches");
  }
  if (is(person, "brave") && (is(person, "harsh") || is(person, "grasping", true))) {
    ways.push("plots");
  }
  return ways.length ? ways : ["leaves"];
}

export function willPlot(faction) {
  return faction !== "priests" || waysToTurn(state.pers.priest).includes("plots");
}

const ask = (priest, { t, ...lines }) => ({ t, mood: "calm", text: lineFor(priest, lines) });

function steal(priest) {
  if (state.turn < priest.liesLow || (!is(priest, "grasping", true) && random() < 0.5)) {
    return;
  }
  const amount = Math.min(Math.floor(state.gold), state.fac.priests.L < BITTER ? 2 : 1);
  if (amount < 1) {
    return;
  }
  const first = !priest.taken;
  state.gold -= amount;
  priest.taken = (priest.taken || 0) + amount;
  if (first || random() < 0.5) {
    note(pick(say.THIEF_SIGNS), "odd");
  }
}

function turnTheCrowd(priest) {
  // A god whom fewer people follow has a smaller crowd to turn.
  const force = (is(priest, "harsh") ? 1.3 : 0.9) * (0.5 + faithOf(THEBES).follow / 130);
  state.cities.forEach((city, index) => {
    const near = index === THEBES ? 2 : 1;
    city.you = clamp(city.you - 7 * near * force, 0, 100);
    city.folk = clamp(city.folk - 2 * near * force, 0, 100);
  });
  const sermon = lineFor(priest, priest.sermons ? say.SERMONS.again : say.SERMONS.first);
  priest.sermons = (priest.sermons || 0) + 1;
  note("At the festival, Padiamun told the crowd that the god has turned away from you.", "bad");
  queueScene({
    who: "vizier",
    mood: "afraid",
    text: sermon,
    asks: [ask(priest, say.SERMON_ASKS.crowd), ask(priest, say.SERMON_ASKS.heart)],
    opts: [
      {
        t: "Fill the god’s tables, so that nobody can say I’ve neglected him.",
        sub: "Costs " + OFFERING + " grain",
        ok: () => state.grain >= OFFERING,
        f: () => {
          state.grain -= OFFERING;
          doDeed("You filled the god’s tables after the festival", { gods: 1 });
          shiftLoyalty("priests", 12);
          return { mood: "calm", text: lineFor(priest, say.TABLES_FILLED) };
        },
      },
      {
        t: "I’ll go to Thebes and carry the god’s boat myself.",
        sub: "Takes a month. It’s a heavy boat",
        ok: () => state.aud > 0,
        f: () => {
          state.aud--;
          const moved = random() < 0.6;
          cheerEveryone(moved ? 14 : -4);
          shiftLoyalty("priests", moved ? -4 : 0);
          return { mood: moved ? "pleased" : "hurt", text: moved ? say.BOAT_MOVED : say.BOAT_STUCK };
        },
      },
      {
        t: "Let him say what he likes. They’ll forget it.",
        f: () => ({ mood: "hurt", text: say.LET_HIM_TALK }),
      },
    ],
  });
}

function askToGo(priest) {
  if (state.turn < priest.askAgain) {
    return;
  }
  priest.askAgain = state.turn + ASKS_AGAIN;
  queueScene({
    who: "priest",
    mood: "hurt",
    text: lineFor(priest, say.ASKS_TO_GO),
    asks: [{ ...ask(priest, say.WHY_GO), mood: "hurt" }],
    opts: [
      {
        t: "Go home, then. You’ve served long enough.",
        sub: "Somebody new becomes high priest",
        f: () => ({
          mood: "calm",
          text: say.LET_GO,
          opts: [
            {
              t: "I wish you well.",
              f: () => {
                newHolder("priest");
                doDeed("You let the high priest go home in peace", { mercy: 1, justice: 1 });
                note("The high priest asked to go home, and you let him.", "odd");
                return chooseSuccessor("priest");
              },
            },
          ],
        }),
      },
      {
        t: "Stay, and tell me when you think I’m wrong.",
        f: () => {
          shiftLoyalty("priests", 14);
          return { mood: "calm", text: say.ASKED_TO_STAY };
        },
      },
      {
        t: "Nobody leaves until I say so.",
        f: () => {
          shiftLoyalty("priests", -6);
          return { mood: "afraid", text: say.TOLD_TO_STAY };
        },
      },
    ],
  });
}

// Runs as each season ends. The great festival of Thebes is held while the river is high.
export function turnedPriestActs() {
  const { priest } = state.pers;
  if (state.fac.priests.L >= TURNED) {
    return;
  }
  const ways = waysToTurn(priest);
  if (ways.includes("steals")) {
    steal(priest);
  }
  if (ways.includes("preaches")) {
    if (state.season === 0) {
      turnTheCrowd(priest);
    } else if (random() < 0.5) {
      note(pick(say.PREACHER_SIGNS), "odd");
    }
  }
  if (ways.includes("leaves")) {
    askToGo(priest);
  }
}

// What the spy finds after watching the priests, when it isn't a plot. Nothing if there is nothing to find.
export function watchTurnedPriest() {
  const { priest, eyes } = state.pers;
  // A dishonest spy may keep the gold to himself.
  if (priest.taken && !(eyes.honest < 0.4 && random() < 0.5)) {
    return thiefFound(priest);
  }
  if (state.fac.priests.L < TURNED && waysToTurn(priest).includes("preaches")) {
    return { mood: "calm", text: lineFor(priest, say.PREACHER_WATCHED) };
  }
  return null;
}

function thiefFound(priest) {
  const { taken } = priest;
  priest.caught = 1;
  const takeItBack = () => {
    state.gold += taken;
    priest.taken = 0;
    priest.liesLow = state.turn + LIES_LOW;
  };
  return withQuestions({
    who: "eyes",
    mood: "afraid",
    text: say.THIEF_FOUND.replace("{gold}", amountOf("gold", taken)),
    asks: [ask(priest, say.THIEF_ASKS.why), ask(priest, say.THIEF_ASKS.sure)],
    opts: [
      {
        t: "Take it back, and let everybody see where it was.",
        sub: "Brings " + taken + " gold",
        f: () => {
          takeItBack();
          doDeed(
            "You showed Egypt what the high priest stole",
            { justice: 2, truth: 1 },
            { to: { priests: -8 } },
          );
          note("Gold from your treasury was found in the high priest’s bed.", "good");
          return { mood: "pleased", text: lineFor(priest, say.THIEF_SHAMED) };
        },
      },
      {
        t: "Take it back quietly, so that only he knows.",
        sub: "Brings " + taken + " gold",
        f: () => {
          takeItBack();
          return { mood: "calm", text: say.THIEF_WARNED };
        },
      },
      {
        t: "Let him keep it, and let him know that I know.",
        f: () => {
          priest.taken = 0;
          shiftLoyalty("priests", 22);
          return { mood: "calm", text: say.THIEF_BOUGHT };
        },
      },
    ],
  });
}
