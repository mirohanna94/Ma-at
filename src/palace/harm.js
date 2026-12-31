// What somebody in the palace does to a pharaoh whom they hate, and the search that comes after it. How they do it follows from
// who they are: the grasping steal, the timid leave something in a cup, and the brave come with a knife.
import { ask } from "../events/asking.js";
import { sendAwayOption } from "../rules/characters.js";
import { note, queueScene } from "../rules/chronicle.js";
import { catchIllness } from "../rules/doctor.js";
import { doDeed } from "../rules/feelings.js";
import { nameOfPost } from "../rules/people-names.js";
import { random } from "../rules/random.js";
import { is } from "../rules/sliders.js";
import { state } from "../rules/state.js";
import { medjayAtTheDoor } from "../rules/plotters.js";
import { goesHome, wantsHarm, withNames } from "./lodgers.js";
import { knifeInTheNight } from "./knife.js";
import { lodgers, palace, warmTo } from "./store.js";
import * as say from "./text.js";

const OFTEN = 0.35;
const MOST_TAKEN = 4;
const FOUND = 0.75;

export function lodgerDoesHarm() {
  const post = wantsHarm();
  if (!post || palace().harmed >= state.turn - 3 || random() > OFTEN) {
    return false;
  }
  palace().harmed = state.turn;
  const person = state.pers[post];
  if (is(person, "grasping") && state.gold >= 2) {
    const taken = Math.min(MOST_TAKEN, Math.ceil(state.gold / 3));
    state.gold -= taken;
    note("Gold is missing from the chest beside your bed.", "bad");
    whoWasIt(
      post,
      "gold",
      post === "vizier" ? "eyes" : "vizier",
      say.HARM.gold[post === "vizier" ? "byVizier" : "text"],
    );
  } else if (is(person, "timid")) {
    const hurt = random() < 0.4;
    if (hurt) {
      state.king.left--;
      catchIllness("poison");
    }
    note(
      hurt
        ? "Somebody poisoned your cup, and you were ill."
        : "Somebody poisoned your cup, and you didn’t drink it.",
      "bad",
    );
    whoWasIt(post, "cup", "queen", say.HARM.cup[hurt ? "hurt" : "missed"]);
  } else {
    const { hurt, text } = knifeInTheNight(post, medjayAtTheDoor());
    if (hurt) {
      state.king.left--;
      catchIllness("wound");
    }
    note(
      hurt
        ? "Somebody came into your room with a knife, and you were hurt."
        : "Somebody came into your room with a knife, and failed.",
      "bad",
    );
    whoWasIt(post, "cup", "queen", text);
  }
  return true;
}

function whoWasIt(post, how, teller, text) {
  const facts = (who) => ({ n: nameOfPost(who) });
  const here = lodgers();
  const search = (who) => ({
    t: withNames(say.SEARCH.t, facts(who)),
    f: () => {
      if (who !== post || random() > FOUND) {
        warmTo(who, -9);
        return { mood: "hurt", text: withNames(say.SEARCH.nothing, facts(who)) };
      }
      return {
        mood: "afraid",
        text: withNames(say.SEARCH.found[how], facts(who)),
        opts: [
          ask(withNames(say.FOUND_OUT.out, facts(who)), withNames(say.FOUND_OUT.outText, facts(who)), {
            does: () => {
              doDeed("You put somebody out of your house who had tried to harm you", {
                justice: 1,
                mercy: 1,
              });
              goesHome(who, -5);
            },
          }),
          { t: withNames(say.CALL_IN, facts(who)), f: () => ({ who, ...sendAwayOption(who).f() }) },
        ],
      };
    },
  });
  queueScene({
    who: teller,
    mood: "afraid",
    text,
    asks: [
      {
        t: say.HARM_ASK.t,
        mood: "afraid",
        text: withNames(say.HARM_ASK.text, { names: here.map(nameOfPost).join(" and ") }),
      },
    ],
    opts: [...here.map(search), ask(say.LET_IT_GO, say.LET_IT_GO_TEXT)],
  });
}
