// A boat comes home worn, and the master of the boatmen says so. Without boatmen nobody does, and the pharaoh hears of it when
// she sinks. A little cedar mends her. So does a good deal of acacia, but only once woodcutters have cut it into pieces that fit.
// Without either, cedar can be sent for, with gold or with a guild's papyrus, and she waits at home or sails as she is.
import { fill, masterOf, says } from "../guilds/scenes.js";
import { guildsOf, strengthOf } from "../guilds/guilds.js";
import {
  boatToWarnOf,
  canMakeSail,
  canMendWith,
  canShape,
  keepAtHome,
  letHerSail,
  mendBoat,
  newSail,
  sailIsTorn,
  sailTakes,
  TO_MEND,
} from "../rules/boats.js";
import { withQuestions } from "../rules/questions.js";
import { state } from "../rules/state.js";
import {
  canSendForCedar,
  CEDAR_COSTS,
  cedarComing,
  cedarFromByblos,
  homeIn,
  sendForCedar,
} from "../rules/trade.js";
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
  const waited = !!boat.waits;
  boat.warned = state.turn;
  const mendWith = (wood) => ({
    t: WORN[wood],
    sub: `Costs ${TO_MEND[wood]} ${wood}`,
    ok: () => canMendWith(wood),
    f: () => {
      mendBoat(boat, wood);
      return says(
        who,
        "pleased",
        WORN.mended[wood],
        sailIsTorn(boat) ? [aboutHerSail(boat, who)] : undefined,
      );
    },
  });
  const wait = {
    t: WORN.keep,
    f: () => {
      keepAtHome(boat);
      return says(who, "pleased", WORN.kept);
    },
  };
  const risk = {
    t: WORN.risk,
    f: () => {
      letHerSail(boat);
      return says(who, "hurt", WORN.risked[before ? 1 : 0]);
    },
  };
  const hasWood = Object.keys(TO_MEND).some(canMendWith);
  return withQuestions(
    says(
      who,
      before && !waited ? "hurt" : "calm",
      fill(waited ? WORN.ready : before ? WORN.again : WORN.open, { boat: boat.n }),
      [
        mendWith("cedar"),
        mendWith("acacia"),
        ...(hasWood ? [] : [{ t: WORN.noWood, f: () => whereToGetWood(who, wait, risk) }]),
        risk,
      ],
      WORN.asks,
    ),
  );
}

function whereToGetWood(who, wait, risk) {
  const { none, coming, logs } = WORN.getWood;
  const unshaped = !canShape("acacia") && (state.acacia || 0) >= TO_MEND.acacia;
  const send = (goods, words) => ({
    t: words,
    sub: `Costs ${CEDAR_COSTS[goods]} ${goods}, for about ${cedarFromByblos()} cedar ${homeIn("cedar")}, if they come back`,
    ok: () => canSendForCedar(goods),
    f: () => {
      sendForCedar(goods);
      return says(who, "calm", WORN.sent, [wait, risk]);
    },
  });
  return says(who, "calm", (cedarComing() ? coming : none) + (unshaped ? logs : ""), [
    ...(cedarComing() ? [] : [send("papyrus", WORN.sendPapyrus), send("gold", WORN.sendGold)]),
    wait,
    risk,
  ]);
}

// A sail is only a matter of linen, whatever the rest of her needs.
function aboutHerSail(boat, who) {
  return {
    t: WORN.herSail,
    f: () =>
      says(who, "calm", WORN.sail, [
        {
          t: WORN.newSail,
          sub: `Costs ${sailTakes()} linen`,
          ok: canMakeSail,
          f: () => {
            newSail(boat);
            return says(who, "pleased", WORN.sailed);
          },
        },
        { t: WORN.oldSail, f: () => says(who, "calm", WORN.oldSailed) },
      ]),
  };
}
