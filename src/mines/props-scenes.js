// The foreman and the woodcutters' timber: whether to dig out the pillars of a dying mine, and what happens when a prop begins to
// creak some months later. The rules are in props.js, and the words in props-text.js.
import { calmAsks, fill, says } from "../guilds/scenes.js";
import { note } from "../rules/chronicle.js";
import { peopleDie, someDead } from "../rules/deaths.js";
import { doDeed } from "../rules/feelings.js";
import { comeBackLater, comeBackSurely, onLater } from "../rules/later.js";
import { withQuestions } from "../rules/questions.js";
import { random } from "../rules/random.js";
import { state } from "../rules/state.js";
import { isDry, minesNow, PLACE_OF } from "./mines.js";
import { CREAKS, FELL, HELD, PROPS } from "./props-text.js";
import {
  canBePropped,
  couldUseProps,
  hasTimber,
  minersSetProps,
  PROPS_TAKE,
  propUp,
  roofFalls,
  woodcuttersCutProps,
} from "./props.js";

const ROOF_FALLS = { guild: 0.2, others: 0.5 }; // if they go on under a prop that has cracked
const how = () => (minersSetProps() ? "guild" : "others");

function timberGoesOut(who, metal) {
  propUp(metal);
  note(fill(PROPS.note, { metal }), "good");
  comeBackLater("prop-creaks", [6, 11], { metal, id: minesNow().at[metal], guest: who });
  return says(who, "pleased", PROPS.yesAnswer);
}

// One more thing for the pharaoh to say when told that a seam is getting thin.
export const propIt = (who, metal) =>
  canBePropped(metal)
    ? [
        {
          t: PROPS.yes,
          sub: fill(PROPS.sub, { acacia: PROPS_TAKE }),
          ok: hasTimber,
          f: () => timberGoesOut(who, metal),
        },
      ]
    : [];
export const aboutProps = (metal) =>
  couldUseProps(metal)
    ? [{ t: PROPS.ask.t, text: fill(PROPS.ask[woodcuttersCutProps() ? "guild" : "none"], { metal }) }]
    : [];

export const propsAreAskedFor = (who, metal) =>
  says(who, "calm", fill(PROPS.open, { metal, how: PROPS[minersSetProps() ? "miners" : "noMiners"] }), [
    ...propIt(who, metal),
    { t: PROPS.no, f: () => says(who, "calm", PROPS.noAnswer) },
  ]);

// ---- Months later ----

const stillThere = ({ metal, id }) =>
  minesNow().at[metal] === id && !isDry(metal) && !!state.at[PLACE_OF[metal]];

onLater({
  "prop-creaks": (facts) => {
    if (!stillThere(facts)) {
      return null;
    }
    const { guest, metal } = facts;
    return withQuestions(
      says(
        guest,
        "afraid",
        CREAKS.open,
        [
          {
            t: CREAKS.more,
            sub: CREAKS.moreSub,
            ok: () => (state.acacia || 0) >= 1,
            f: () => {
              state.acacia = Math.round((state.acacia - 1) * 10) / 10;
              doDeed("You brought the miners out until there was new timber over their heads", { mercy: 2 });
              return says(guest, "pleased", CREAKS.moreAnswer);
            },
          },
          {
            t: CREAKS.leave,
            f: () => {
              const seam = minesNow().seams[facts.id];
              seam.left = Math.round(seam.left * 80) / 100;
              return says(guest, "calm", CREAKS.leaveAnswer);
            },
          },
          {
            t: CREAKS.on,
            f: () => {
              const falls = random() < ROOF_FALLS[how()];
              comeBackSurely(falls ? "roof-fell" : "roof-held", 1, { guest, metal, id: facts.id });
              return says(guest, "calm", CREAKS.onAnswer);
            },
          },
        ],
        calmAsks([{ t: CREAKS.how.t, text: CREAKS.how[how()] }]),
      ),
    );
  },
  "roof-held": (facts) =>
    stillThere(facts) ? says(facts.guest, "pleased", HELD.open, [{ t: HELD.ok, f: () => null }]) : null,
  "roof-fell": (facts) => {
    if (!stillThere(facts)) {
      return null;
    }
    const { guest, metal } = facts;
    const dead = someDead(10, 30);
    peopleDie(dead, PLACE_OF[metal]);
    roofFalls(metal);
    note(fill(FELL.note, { metal, dead }), "bad");
    doDeed("You had people dig on under a roof that was coming down", { mercy: -3 });
    return says(guest, "hurt", fill(FELL.open, { dead }), [
      {
        t: FELL.families,
        sub: FELL.familiesSub,
        ok: () => state.grain >= 3,
        f: () => {
          state.grain -= 3;
          doDeed("You fed the families of the miners who died", { mercy: 2, bread: 1 });
          return says(guest, "calm", FELL.familiesAnswer);
        },
      },
      {
        t: FELL.sorry,
        f: () => {
          doDeed("You took the blame for the roof that fell in", { truth: 2 });
          return says(guest, "hurt", FELL.sorryAnswer);
        },
      },
      { t: FELL.on, f: () => says(guest, "hurt", FELL.onAnswer) },
    ]);
  },
});
