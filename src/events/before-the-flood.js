// Before the harvest, when the river is at its lowest, the master of the boatmen comes about the stone that is waiting at Aswan. Dragging
// it down to the bank costs grain now, and the boats bring more of it once the water has risen. Builders do it better.
import { calmAsks, fill, masterOf, says } from "../guilds/scenes.js";
import { guildsOf, isWholeGuild, strengthOf } from "../guilds/guilds.js";
import { fleet, isWorn, sailIsTorn } from "../rules/boats.js";
import { note, queueScene } from "../rules/chronicle.js";
import { withQuestions } from "../rules/questions.js";
import { state } from "../rules/state.js";
import { dragToTheBank, floodLeavesBehind, isAtTheBank, waitingAtQuarry } from "../rules/stone-boats.js";
import { handsAt, stoneFrom } from "../rules/work.js";
import { RISING } from "../text/before-the-flood.js";

const [FLOOD, BEFORE_IT] = [0, 2]; // seasons
const WORTH_IT = 1; // stone that the boats would still leave behind in the flood
const QUIET = 17; // seasons, because the pharaoh can order it for every year
const DRAGGING = 3; // grain

const strongest = (trade) =>
  guildsOf(trade)
    .filter((guild) => isWholeGuild(guild) && strengthOf(guild) > 0)
    .sort((one, other) => strengthOf(other) - strengthOf(one))[0];

// As a season ends, after the next one has begun.
export function stoneWaitsForTheFlood() {
  if (state.season === FLOOD && isAtTheBank()) {
    note(RISING.rose, "good");
  }
  const guild = strongest("boatmen");
  const quiet = state.turn - (state.stoneAsked ?? -QUIET - 1) <= QUIET;
  if (state.season !== BEFORE_IT || !guild || (state.away && state.away.king)) {
    return;
  }
  if (floodLeavesBehind(stoneFrom(handsAt("quarry"))) >= WORTH_IT) {
    if (state.stoneYearly === state.reign) {
      drag();
      return;
    }
    if (quiet) {
      return;
    }
    state.stoneAsked = state.turn;
    queueScene(stoneOnTheBank(masterOf(guild)));
  }
}

const canPay = () => state.grain >= DRAGGING;
const draggers = () => (strongest("builders") ? "guild" : "others");
function drag() {
  if (canPay()) {
    state.grain -= DRAGGING;
    dragToTheBank(draggers());
    note(RISING.note);
  }
}

function howTheBoatsAre() {
  const { boats } = fleet();
  const { none, worn, torn, good } = RISING.asks.boats;
  const tired = boats.find(isWorn);
  const ragged = boats.find(sailIsTorn);
  return !boats.length
    ? none
    : tired
      ? fill(worn, { boat: tired.n })
      : ragged
        ? fill(torn, { boat: ragged.n })
        : good;
}

export function stoneOnTheBank(who) {
  const by = draggers();
  const order = (t, sub, yearly) => ({
    t,
    sub: fill(sub, { grain: DRAGGING }),
    ok: canPay,
    f: () => {
      drag();
      if (yearly) {
        state.stoneYearly = state.reign;
      }
      return says(who, "pleased", RISING.dragAnswer[by]);
    },
  });
  const { why, boats } = RISING.asks;
  return withQuestions(
    says(
      who,
      "calm",
      fill(RISING.open, { things: `${Math.round(waitingAtQuarry() * 100)} blocks` }),
      [
        order(RISING.drag, RISING.sub),
        order(RISING.yearly, RISING.yearlySub, true),
        { t: RISING.leave, f: () => says(who, "calm", RISING.leaveAnswer) },
      ],
      calmAsks([why, { t: boats.t, text: howTheBoatsAre() }]),
    ),
  );
}
