// How the wife, the children and the priests take it when the king turns on an earlier king's building.
import { queueScene, shiftLoyalty } from "./chronicle.js";
import { addLove, shiftTraits } from "./family.js";
import { doDeed, loyaltyOf } from "./feelings.js";
import { comeBackLater } from "./later.js";
import { state } from "./state.js";
import {
  CHILD_ASKS,
  CHILD_HEARS,
  PRIEST_SAYS,
  PRIEST_TELLS,
  PRIEST_THANKS,
  WIFE_SAYS,
  WIFE_TELLS,
} from "../text/legacy.js";

const FRAUGHT = 40; // priests this cold at the end of a reign still hold it against that king
const DISHONEST = 0.4;

// Did the priests end that king's reign on bad terms? Reigns that ended before this was written down count as fine.
export function priestsResented(name) {
  const reign = state.ends.find((ending) => ending.king === name);
  return !!reign && reign.priests != null && reign.priests < FRAUGHT;
}

// Wives in older saves have no character yet, so their ambition decides it.
export function wifeIsAmbitious() {
  const nature = state.pers.queen;
  return nature && nature.kind ? ["climber", "slimy"].includes(nature.kind) : state.fac.family.amb > 1.15;
}

// `aim` is "legacy" when the king carves himself over them, and "loot" when it's for the gold and the stone.
export function forebearDefaced(name, aim, { temple, did }) {
  const grudge = priestsResented(name);
  const ambitious = wifeIsAmbitious();
  const tags = { old: -2 };
  if (aim === "loot") {
    tags.wealth = 1;
  }
  if (temple && !grudge) {
    tags.gods = -2;
  }
  doDeed(did, tags, {
    to: {
      priests: grudge ? 18 : -10,
      family: ambitious ? (aim === "legacy" ? 10 : 5) : -7,
      ...(aim === "legacy" ? { folk: 3 } : {}),
    },
  });
  theySpeak(name, aim, grudge, ambitious);
}

export function forebearRestored(name) {
  doDeed(
    "You gave " + name + "’s walls their colours back",
    { old: 2 },
    {
      to: { priests: priestsResented(name) ? -6 : 6, family: wifeIsAmbitious() ? -2 : 5 },
    },
  );
}

// Each of them has their say once in a reign, so that a king with a lot of walls isn't told off all day.
function theySpeak(name, aim, grudge, ambitious) {
  if (state.king.toldOff) {
    return;
  }
  state.king.toldOff = 1;
  const say = (line) => line.replaceAll("{name}", name);
  const listen = (who, mood, line, [question, reply], answers = []) =>
    queueScene({
      who,
      mood,
      text: say(line),
      asks: [{ t: say(question), mood, text: say(reply) }],
      opts: [...answers, { t: "I’ve heard you.", f: () => null }],
    });

  const hiding = (state.pers.priest || { honest: 1 }).honest < DISHONEST;
  listen(
    "priest",
    grudge ? "pleased" : hiding ? "calm" : "angry",
    PRIEST_SAYS[grudge ? "grudge" : hiding ? "hiding" : "angry"],
    PRIEST_TELLS[grudge ? "grudge" : hiding ? "hiding" : "angry"],
    grudge || hiding ? [] : [leaveOnePlace(name)],
  );
  listen(
    "queen",
    ambitious ? "pleased" : loyaltyOf("family") < 45 ? "angry" : "hurt",
    WIFE_SAYS[ambitious ? "ambitious" : "uneasy"][aim],
    WIFE_TELLS[ambitious ? "ambitious" : "uneasy"],
  );
  childAsks(say);
}

function leaveOnePlace(name) {
  return {
    t: "Leave one place where the name can still be read.",
    f: () => {
      shiftLoyalty("priests", 4);
      comeBackLater("one-place-to-read-it", 3, { name });
      return { mood: "calm", text: PRIEST_THANKS };
    },
  };
}

function natureOf({ tr: [, harshness, doubt] }) {
  return doubt >= 2 ? "doubting" : harshness >= 2 ? "harsh" : doubt === 0 ? "devout" : "gentle";
}

// How much more or less each kind of child loves the king for each answer.
const LOVE = {
  you: { devout: 5, doubting: -4, harsh: 4, gentle: 6 },
  kind: { devout: 4, doubting: 7, harsh: -2, gentle: 3 },
  stone: { devout: -7, doubting: 2, harsh: 4, gentle: -5 },
};

function childAsks(say) {
  const child = state.kids
    .filter((item) => item.at === "home" && item.age >= 6)
    .sort((one, other) => other.age - one.age)[0];
  if (!child) {
    return;
  }
  const nature = natureOf(child);
  queueScene({
    who: "kid" + state.kids.indexOf(child),
    mood: nature === "harsh" ? "calm" : "hurt",
    text: say(CHILD_ASKS[nature]),
    opts: Object.keys(CHILD_HEARS).map((key) => ({
      t: CHILD_HEARS[key].ask,
      f: () => {
        const love = LOVE[key][nature];
        addLove(child, love);
        if (key === "stone") {
          shiftTraits(child, 0, 0, 1);
        }
        return { mood: love > 0 ? "calm" : "hurt", text: say(CHILD_HEARS[key][nature]) };
      },
    })),
  });
}
