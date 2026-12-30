// Gold has been put on a worn boat, and the harbour master likes the pharaoh well enough to say so before she leaves.
import { boatOf, canMendWith, goalName, mendBoat, seasonsOld, TO_MEND } from "../rules/boats.js";
import {
  harbourMasterComes,
  harbourMasterIs,
  harbourMasterLikes,
  harbourMasterSpeaks,
} from "../rules/harbour-master.js";
import { canSplit, goldOn, splitTheGold } from "../rules/loading.js";
import { withQuestions } from "../rules/questions.js";
import { state } from "../rules/state.js";
import { GOLD } from "../text/harbour-master.js";

const fill = (text, facts) => text.replace(/\{(\w+)\}/g, (whole, name) => facts[name] ?? whole);

export function goldOnAWornBoat(boat) {
  const who = harbourMasterComes();
  const how = harbourMasterIs();
  const gold = goldOn(boat);
  const facts = {
    boat: boat.n,
    gold: Math.round(gold.reduce((sum, { n }) => sum + n, 0) * 10) / 10,
    city: goalName(gold[0].to),
    years: Math.floor(seasonsOld(boat) / 3),
  };
  const say = (mood, text) => ({ who, mood, text: fill(text[how], facts) });
  boat.warned = state.turn;
  boat.warnedBy = "harbour"; // so that others don't say that they've said it before
  // She may have left while the scene was waiting to be heard.
  const stillHere = () => goldOn(boat).some((load) => boatOf(load) === boat);
  const mend = (wood) => ({
    t: GOLD.mend[wood],
    sub: `Costs ${TO_MEND[wood]} ${wood}`,
    ok: () => stillHere() && canMendWith(wood),
    f: () => {
      mendBoat(boat, wood);
      harbourMasterLikes(8);
      return say("pleased", GOLD.mended);
    },
  });
  return withQuestions({
    ...say("calm", GOLD.open),
    asks: GOLD.asks.map((ask) => ({ t: ask.t, mood: "calm", text: fill(ask[how], facts) })),
    opts: [
      mend("cedar"),
      mend("acacia"),
      {
        t: GOLD.split,
        ok: () => stillHere() && canSplit(boat),
        f: () => {
          const moved = splitTheGold(boat);
          harbourMasterLikes(moved ? 4 : 0);
          return say("calm", moved ? GOLD.divided : GOLD.noRoom);
        },
      },
      {
        t: GOLD.send,
        f: () => {
          harbourMasterLikes(-5);
          return say("hurt", GOLD.sent);
        },
      },
    ],
  });
}
