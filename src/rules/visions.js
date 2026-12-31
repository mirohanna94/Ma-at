// A vision that shows the pharaoh another oath. It comes once in a reign at most, and only once what he does has made him
// somebody whom the old oath no longer fits. Nobody can ask for one. He can swear the new oath or keep to the old one.
import { doDeed } from "./feelings.js";
import { queueScene, shiftLoyalty } from "./chronicle.js";
import { comeBackLater, onLater } from "./later.js";
import { cheerEveryone } from "./moods.js";
import { state } from "./state.js";
import { howItFits, swearOath } from "./swearing.js";
import { OATHS } from "../text/oaths.js";
import { ACCEPT, DROPPED, LATER_KEPT, LATER_SWORN, REFUSE, SUPPER, VISIONS, WAKES } from "../text/visions.js";

const SEASONS_FIRST = 5; // that the old oath has been sworn for
const FITS_BETTER = 0.6; // by this much, or by anything once the old oath is broken
const COUNTS_ON = { general: "army", priest: "priests" }; // the others are ordinary people and the masons

const isBroken = ({ oath, brk }) => oath === "giver" && !!brk;

// The oath that somebody like this would swear today, if it's clearly another one.
export function oathInTheNight(king) {
  const others = Object.keys(OATHS).filter((oath) => oath !== king.oath);
  const best = others.reduce((one, other) => (howItFits(other, king) > howItFits(one, king) ? other : one));
  const better = howItFits(best, king) - howItFits(king.oath, king);
  return better > (isBroken(king) ? 0 : FITS_BETTER) ? best : null;
}

// As a season ends.
export function visionInTheNight() {
  const { king, away, over, q, turn } = state;
  if (
    !king.oath ||
    king.met ||
    king.changed ||
    turn - king.oathAt < SEASONS_FIRST ||
    over ||
    (away && away.king) ||
    q.some(({ kind }) => kind === "end" || kind === "crown")
  ) {
    return;
  }
  const oath = oathInTheNight(king);
  if (oath) {
    king.changed = 1;
    queueScene({ now: 1, ...sees(oath) });
  }
}

const sees = (oath) => ({
  who: "king",
  mood: "calm",
  text: VISIONS[oath].text,
  opts: [
    {
      t: VISIONS[oath].closer,
      f: () => ({
        mood: "calm",
        text: VISIONS[oath].saw,
        opts: [{ t: "Wake up.", f: () => wakes(oath) }],
      }),
    },
  ],
});

const wakes = (oath) => ({
  mood: "calm",
  text: `${WAKES} “${OATHS[oath].n}”`,
  opts: [
    { t: ACCEPT.t, sub: ACCEPT.sub, f: () => swearsAgain(oath) },
    {
      t: REFUSE.t,
      sub: REFUSE.sub,
      f: () => {
        doDeed("You were shown another oath in the night, and kept to the one that you’d sworn", {
          truth: 1,
        });
        comeBackLater("oath-kept", [2, 5], { oath: state.king.oath });
        return { mood: "calm", text: REFUSE.text };
      },
    },
    {
      t: SUPPER.t,
      sub: SUPPER.sub,
      only: "very doubting",
      f: () => {
        doDeed("You said that a vision came from your supper", { gods: -1 });
        return { who: "doctor", mood: "calm", text: SUPPER.text };
      },
    },
  ],
});

// Somebody had counted on the old oath, and minds.
function swearsAgain(oath) {
  const { king } = state;
  const { who, text, answers } = DROPPED[king.oath];
  swearOath(oath);
  if (oath === "giver") {
    king.fed = 1;
    king.brk = 0;
  }
  doDeed("You swore another oath, because of what you were shown in the night", { gods: 1 });
  countsOnYou(who, -4);
  comeBackLater("oath-sworn-again", [3, 7], { oath });
  return {
    who,
    mood: "hurt",
    text,
    opts: answers.map(({ t, text: reply, honest }) => ({
      t,
      f: () => {
        if (honest) {
          countsOnYou(who, 2);
        }
        return { mood: "calm", text: reply };
      },
    })),
  };
}

function countsOnYou(who, amount) {
  if (COUNTS_ON[who]) {
    shiftLoyalty(COUNTS_ON[who], amount);
  } else {
    cheerEveryone(amount / 2);
  }
}

const comesAbout = ({ who, mood, text, answers }) => ({
  who,
  mood,
  text,
  opts: answers.map(({ t, text: reply, cost = {}, did, tags }) => ({
    t,
    tags,
    ...(cost.grain ? { sub: `Costs ${cost.grain} grain`, ok: () => state.grain >= cost.grain } : {}),
    f: () => {
      state.grain -= cost.grain || 0;
      if (did) {
        doDeed(did, tags);
      }
      return { mood, text: reply };
    },
  })),
});

onLater({
  "oath-sworn-again": ({ oath }) => (state.king.oath === oath ? comesAbout(LATER_SWORN[oath]) : null),
  "oath-kept": ({ oath }) => {
    const { king } = state;
    if (king.oath !== oath || king.met || isBroken(king)) {
      return null;
    }
    countsOnYou(LATER_KEPT[oath].who, 4);
    return comesAbout(LATER_KEPT[oath]);
  },
});
