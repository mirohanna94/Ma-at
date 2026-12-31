// Who comes to talk about buildings that are falling down, and about the pieces of Osiris.
import { queueScene } from "../rules/chronicle.js";
import { lostTemple, untoldTemple } from "./lost-temple.js";
import { newGuest } from "../rules/later.js";
import { state } from "../rules/state.js";
import {
  canMend,
  cityStatuesPassSeason,
  howWorn,
  keepPeopleAt,
  mend,
  mendingCost,
  monumentsPassSeason,
  osiris,
} from "../rules/upkeep.js";
import { CARE, CRUMBLES, nameOfMonument, PIECES } from "../text/upkeep.js";

const QUIET = 5; // seasons before anybody comes about another one

const answer = ({ t, text, unlike }, mood, does, more = {}) => ({
  t,
  unlike,
  ...more,
  f: () => {
    does?.();
    return { mood, text };
  },
});

export function itCrumbles(thing) {
  const look = CARE.looks[thing.type || "osiris"][howWorn(thing)];
  const words = thing.type ? (thing.r === state.reign ? CRUMBLES.own : CRUMBLES.others) : CRUMBLES.osiris;
  const cost = { sub: "Costs " + mendingCost(thing) + " stone", ok: () => canMend(thing) };
  const priest = thing.type ? null : newGuest("Priest of Osiris, from Abydos", { f: 0 });
  return {
    who: priest || "vizier",
    mood: "hurt",
    text: words.replace("{thing}", nameOfMonument(thing)).replace("{look}", look),
    asks: [{ ...CRUMBLES.ask, mood: "calm" }],
    opts: [
      answer(CRUMBLES.mend, "pleased", () => mend(thing), cost),
      answer(
        CRUMBLES.mendAndKeep,
        "pleased",
        () => {
          mend(thing);
          keepPeopleAt(thing);
        },
        { ...cost, sub: cost.sub + ", and 1 stone at every flood" },
      ),
      answer(CRUMBLES.leave, "hurt"),
    ],
  };
}

// Once Abydos is free again.
export function piecesOfOsiris() {
  const thing = osiris();
  queueScene({
    who: newGuest("Sweeps the temple at Abydos", { f: 1 }),
    mood: "hurt",
    text: PIECES.text,
    asks: [{ ...PIECES.ask, mood: "calm" }],
    opts: [
      answer(PIECES.raise, "pleased", () => mend(thing), {
        sub: "Costs " + mendingCost(thing) + " stone",
        ok: () => canMend(thing),
      }),
      answer(PIECES.later, "calm"),
    ],
  });
}

export function upkeepPassesSeason() {
  const crumbling = monumentsPassSeason();
  cityStatuesPassSeason();
  const lost = !state.away?.king && untoldTemple();
  if (lost) {
    queueScene(lostTemple(lost));
    return;
  }
  if (crumbling.length && !state.away?.king && state.turn >= (state.upkeepQuiet || 0)) {
    state.upkeepQuiet = state.turn + QUIET;
    queueScene(itCrumbles(crumbling[0]));
  }
}
