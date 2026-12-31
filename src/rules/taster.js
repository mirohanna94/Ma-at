// Somebody to eat the king's food first. It keeps poison away from the king, and nobody likes a king who needs it.
import { note, queueScene, recordDeed, shiftLoyalty } from "./chronicle.js";
import { FACTIONS } from "./factions.js";
import { takeName } from "./family.js";
import { doDeed } from "./feelings.js";
import "../events/later-court.js";
import { comeBackLater } from "./later.js";
import { cheerEveryone } from "./moods.js";
import { deedPullsKing } from "./nature.js";
import { pick, random } from "./random.js";
import { isCold, isWarm, kitchenKilled } from "./staff.js";
import { state } from "./state.js";
import { FACTION_NAMES } from "../text/people.js";
import {
  BACK_TO_WORK,
  BOY_KILLED,
  BOY_PUNISHED,
  BOY_SENT_HOME,
  DEAD_AT_TABLE,
  HIRED,
  KITCHEN_KILLED,
  KITCHEN_SILENT,
  KITCHEN_TALKS,
  LET_GO,
  NOBODY_CAME_IN,
  OFFER,
  SOMEBODY_CAME_IN,
  TAKES_THE_RISK,
  TASTER_BURIED,
  TASTER_NAMES,
} from "../text/taster.js";

const PRICE = 2;
const WORRYING = 1; // how clear the signs of a plot must be before anyone suggests a taster
const ALARMING = 2;
const REMEMBERS = 0.35; // how often asking again brings back somebody who came into the kitchen

const signsOfPlot = () =>
  Math.max(...FACTIONS.map((faction) => (state.fac[faction].exposed ? ALARMING : state.fac[faction].clue)));

function hireTaster() {
  state.gold -= PRICE;
  state.taster = { n: takeName(TASTER_NAMES) };
  deedPullsKing("tasted");
  comeBackLater("tastersWage", [1, 3], { name: state.taster.n });
  doDeed("You paid somebody to die in your place", { mercy: -1, justice: -1 });
  note(state.taster.n + " eats your food before you do now.", "odd");
  return { mood: "calm", text: state.taster.n + pick(HIRED) };
}

// What the vizier can do about it, for the list of things to ask.
export function tasterOptions() {
  if (state.taster) {
    const { n: name } = state.taster;
    return [
      {
        t: "Let " + name + " go. I’ll eat my own supper.",
        unlike: "very timid",
        f: () => {
          state.taster = null;
          deedPullsKing("ownSupper");
          doDeed("You ate your own supper again", { mercy: 1 });
          return { mood: "pleased", text: name + LET_GO };
        },
      },
    ];
  }
  return [
    {
      t: "Find somebody to taste my food.",
      unlike: "very brave",
      sub: "Costs " + PRICE + " gold. People won’t like it",
      ok: () => signsOfPlot() >= WORRYING && state.gold >= PRICE,
      f: hireTaster,
    },
  ];
}

// Being watched while you cook wears on everyone. When the signs are bad, the spy suggests a taster, once a reign.
export function tasterPassesSeason() {
  if (state.taster) {
    FACTIONS.forEach((faction) => shiftLoyalty(faction, -0.7));
    cheerEveryone(-0.4);
    return;
  }
  if (state.tasterOffered || signsOfPlot() < ALARMING || state.gold < PRICE) {
    return;
  }
  state.tasterOffered = 1;
  queueScene({
    who: "eyes",
    mood: "afraid",
    text: OFFER,
    opts: [
      {
        t: "Hire them.",
        unlike: "very brave",
        sub: "Costs " + PRICE + " gold. People won’t like it",
        ok: () => state.gold >= PRICE,
        f: hireTaster,
      },
      { t: "I’ll eat what I like.", f: () => ({ mood: "hurt", text: TAKES_THE_RISK }) },
    ],
  });
}

// A dishonest spy may have the wrong people blamed.
function whoTheyBlame(guilty) {
  return state.pers.eyes.honest < 0.4 && random() < 0.5
    ? pick(FACTIONS.filter((faction) => faction !== guilty))
    : guilty;
}

function whatAboutTheBoy() {
  const sendHome = {
    t: "Let the boy go home. It wasn’t his fault.",
    f: () => {
      comeBackLater("kitchenBoy", [5, 9]);
      doDeed("You sent the kitchen boy home to his mother", { mercy: 1 });
      return { mood: "calm", text: BOY_SENT_HOME };
    },
  };
  const kill = {
    t: "I still want it. He took the ring.",
    unlike: "gentle",
    f: () => {
      recordDeed("kill");
      comeBackLater("kitchenBoysMother", [1, 1]);
      doDeed("You had the kitchen boy put to death", { mercy: -3, justice: -2 });
      note("A boy of nine from the kitchen was put to death.", "bad");
      return { mood: "hurt", text: BOY_KILLED };
    },
  };
  return [
    sendHome,
    {
      t: "He took the ring, so he’ll die for it.",
      f: () => ({ mood: "hurt", text: BOY_PUNISHED, opts: [sendHome, kill] }),
    },
  ];
}

function askAgain(guilty) {
  return [
    {
      t: "Ask them who else has been in that kitchen.",
      f: () => {
        if (random() < REMEMBERS) {
          const blamed = whoTheyBlame(guilty);
          state.fac[blamed].exposed = 1;
          return { mood: "afraid", text: SOMEBODY_CAME_IN.replace("{faction}", FACTION_NAMES[blamed]) };
        }
        return { mood: "hurt", text: NOBODY_CAME_IN };
      },
    },
    { t: "Then let them go back to their work.", f: () => ({ mood: "hurt", text: BACK_TO_WORK }) },
  ];
}

// The plotters try the king's food. True if a taster died of it instead. Soldiers don't bother with poison.
export function tasterDiesInstead(faction) {
  if (!state.taster || faction === "army") {
    return false;
  }
  const { n: name } = state.taster;
  const plotters = state.fac[faction];
  state.taster = null;
  plotters.plot = 45;
  plotters.exposed = 0;
  note(name + " tasted your supper, and died of it.", "bad");
  queueScene({
    who: "vizier",
    mood: "afraid",
    text: pick(DEAD_AT_TABLE).replaceAll("{taster}", name),
    opts: [
      {
        t: "Kill everyone who works in the kitchen.",
        unlike: "gentle",
        f: () => {
          recordDeed("kill");
          recordDeed("false");
          doDeed("You killed the whole kitchen", { mercy: -3, justice: -2 });
          kitchenKilled();
          note("Eleven people from the kitchen were put to death.", "bad");
          if (random() < 0.4) {
            plotters.plot = 5;
          }
          return { mood: "afraid", text: KITCHEN_KILLED };
        },
      },
      {
        t: "Question them, one at a time.",
        f: () => {
          doDeed("You questioned the kitchen and let them live", { justice: 1 });
          // A cook who has heard bad news from home doesn’t remember much.
          if (random() < (isCold("cook") ? 0.7 : isWarm("cook") ? 0.15 : 0.4)) {
            return { mood: "hurt", text: KITCHEN_SILENT, opts: askAgain(faction) };
          }
          const blamed = whoTheyBlame(faction);
          state.fac[blamed].exposed = 1;
          return {
            mood: "afraid",
            text: KITCHEN_TALKS.replace("{faction}", FACTION_NAMES[blamed]),
            opts: whatAboutTheBoy(),
          };
        },
      },
      {
        t: "Bury " + name + " like one of my own. Leave the kitchen alone.",
        unlike: "very harsh",
        f: () => {
          doDeed("You buried your taster like family", { mercy: 2, kin: 1 });
          return { mood: "hurt", text: TASTER_BURIED };
        },
      },
    ],
  });
  return true;
}
