// What somebody does once they have turned against the king. It depends on who they are, not on their job.
// Only the high priest has ways of his own so far. Everybody else plots (see season.js).
import { clamp } from "../lib/maths.js";
import { note, queueScene, shiftLoyalty } from "./chronicle.js";
import { doDeed } from "./feelings.js";
import { cheerEveryone } from "./moods.js";
import { pick, random } from "./random.js";
import { state } from "./state.js";
import {
  BOAT_MOVED,
  BOAT_STUCK,
  LET_HIM_TALK,
  PREACHER_SIGNS,
  PREACHER_WATCHED,
  SERMONS,
  TABLES_FILLED,
  THIEF_BOUGHT,
  THIEF_FOUND,
  THIEF_SHAMED,
  THIEF_SIGNS,
  THIEF_WARNED,
} from "../text/turned.js";

export const TURNED = 42; // below this loyalty, people act against the king
const BITTER = 25;
const THEBES = 4;
const LIES_LOW = 4; // seasons a thief behaves after being found out
const OFFERING = 8;

const WAYS = { slimy: "steals", believer: "preaches", oldfashioned: "preaches" };

// How a faction's leader acts when turned: "steals", "preaches" or "plots".
// Officials in saves made before characters existed have no kind, and plot as they always did.
export function wayOfTurning(faction) {
  return (faction === "priests" && WAYS[state.pers.priest.kind]) || "plots";
}

function steal(priest) {
  if (state.turn < priest.liesLow) {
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
    note(pick(THIEF_SIGNS), "odd");
  }
}

function turnTheCrowd(priest) {
  state.cities.forEach((city, index) => {
    const near = index === THEBES ? 2 : 1;
    city.you = clamp(city.you - 7 * near, 0, 100);
    city.folk = clamp(city.folk - 2 * near, 0, 100);
  });
  const sermon = SERMONS[Math.min(priest.sermons || 0, SERMONS.length - 1)];
  priest.sermons = (priest.sermons || 0) + 1;
  note("At the festival, Padiamun told the crowd that the god has turned away from you.", "bad");
  queueScene({
    who: "vizier",
    mood: "afraid",
    text: sermon,
    opts: [
      {
        t: "Fill the god’s tables. All of them.",
        sub: "Costs " + OFFERING + " grain",
        ok: () => state.grain >= OFFERING,
        f: () => {
          state.grain -= OFFERING;
          doDeed("You filled the god’s tables after the festival", { gods: 1 });
          shiftLoyalty("priests", 12);
          return { mood: "calm", text: TABLES_FILLED };
        },
      },
      {
        t: "Then I’ll carry the boat myself.",
        sub: "Takes some of your time. It’s a heavy boat",
        ok: () => state.aud > 0,
        f: () => {
          state.aud--;
          const moved = random() < 0.6;
          cheerEveryone(moved ? 14 : -4);
          shiftLoyalty("priests", moved ? -4 : 0);
          return { mood: moved ? "pleased" : "hurt", text: moved ? BOAT_MOVED : BOAT_STUCK };
        },
      },
      { t: "Let him talk.", f: () => ({ mood: "hurt", text: LET_HIM_TALK }) },
    ],
  });
}

// Runs as each season ends. The great festival of Thebes is held while the river is high.
export function turnedPriestActs() {
  const { priest } = state.pers;
  const way = wayOfTurning("priests");
  if (state.fac.priests.L >= TURNED || way === "plots") {
    return;
  }
  if (way === "steals") {
    steal(priest);
  } else if (state.season === 0) {
    turnTheCrowd(priest);
  } else if (random() < 0.5) {
    note(pick(PREACHER_SIGNS), "odd");
  }
}

// What the spy finds after watching the priests, when it isn't a plot. Nothing if there is nothing to find.
export function watchTurnedPriest() {
  const { priest, eyes } = state.pers;
  if (wayOfTurning("priests") === "preaches" && state.fac.priests.L < TURNED) {
    return { mood: "calm", text: PREACHER_WATCHED };
  }
  // A dishonest spy may keep it to himself.
  if (!priest.taken || (eyes.honest < 0.4 && random() < 0.5)) {
    return null;
  }
  const { taken } = priest;
  priest.caught = 1;
  const takeItBack = () => {
    state.gold += taken;
    priest.taken = 0;
    priest.liesLow = state.turn + LIES_LOW;
  };
  return {
    mood: "afraid",
    text: THIEF_FOUND.replace("{gold}", taken),
    opts: [
      {
        t: "Take it back, and show everybody where it was.",
        sub: "Brings " + taken + " gold",
        f: () => {
          takeItBack();
          doDeed(
            "You showed Egypt what the high priest stole",
            { justice: 2, truth: 1 },
            { to: { priests: -8 } },
          );
          note("Gold from your store was found in the high priest’s bed.", "good");
          return { mood: "pleased", text: THIEF_SHAMED };
        },
      },
      {
        t: "Take it back quietly. He’ll know that I know.",
        sub: "Brings " + taken + " gold",
        f: () => {
          takeItBack();
          return { mood: "calm", text: THIEF_WARNED };
        },
      },
      {
        t: "Let him keep it. I’d like him to owe me.",
        f: () => {
          priest.taken = 0;
          shiftLoyalty("priests", 22);
          return { mood: "calm", text: THIEF_BOUGHT };
        },
      },
    ],
  };
}
