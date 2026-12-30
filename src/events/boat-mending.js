// A boat comes home worn, and the master of the boatmen says so. Without boatmen nobody does, and the pharaoh hears of it when
// she sinks. Either wood mends her as well: a little cedar, or a good deal of acacia. Or she sails as she is.
import { fill, masterOf, says } from "../guilds/scenes.js";
import { guildsOf, strengthOf } from "../guilds/guilds.js";
import { boatToWarnOf, canMendWith, mendBoat, TO_MEND } from "../rules/boats.js";
import { withQuestions } from "../rules/questions.js";
import { state } from "../rules/state.js";
import { WORN } from "../text/boats.js";

// Returns whether somebody has come to say so.
export function boatNeedsMending(queue) {
  if (!state.fleet || (state.away && state.away.king)) {
    return false;
  }
  const boat = boatToWarnOf();
  if (!boat) {
    return false;
  }
  const [guild] = guildsOf("boatmen").sort((one, other) => strengthOf(other) - strengthOf(one));
  queue(boatIsWorn(boat, masterOf(guild)));
  return true;
}

export function boatIsWorn(boat, who) {
  const before = boat.warned !== undefined;
  boat.warned = state.turn;
  const mendWith = (wood) => ({
    t: WORN[wood],
    sub: `Costs ${TO_MEND[wood]} ${wood}`,
    ok: () => canMendWith(wood),
    f: () => {
      mendBoat(boat, wood);
      return says(who, "pleased", WORN.mended[wood]);
    },
  });
  return withQuestions(
    says(
      who,
      before ? "hurt" : "calm",
      fill(before ? WORN.again : WORN.open, { boat: boat.n }),
      [
        mendWith("cedar"),
        mendWith("acacia"),
        { t: WORN.risk, f: () => says(who, "hurt", WORN.risked[before ? 1 : 0]) },
      ],
      WORN.asks,
    ),
  );
}
