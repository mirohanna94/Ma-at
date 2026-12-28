// The pharaoh can put off a judgment until the morning, and talk it over at home in the evening. There's no record of a
// queen giving advice during a hearing, so it happens in private.
import { adviceFrom } from "../matters/matters.js";
import {
  ASK,
  DOUBT,
  EVENING,
  MORNING,
  NOT_TONIGHT,
  PUT_OFF,
  SLEEP_ON_IT,
  STANDS_BY_IT,
} from "../text/evening-talk.js";
import { doDeed, loyaltyShown } from "./feelings.js";
import { pick } from "./random.js";

const TOOK_ADVICE = 3;
const WENT_AGAINST_IT = -2;

function warmth() {
  const shown = loyaltyShown("family");
  return shown >= 60 ? "warm" : shown >= 35 ? "polite" : "cold";
}

const isHearing = (scene) => !!(scene && scene.opts && scene.opts.some((option) => option.way));

// Adds the evening to a hearing, once, and notices afterwards whether the advice was taken.
export function withEvening(matter, scene) {
  let advice = null;
  let talked = false;
  return follow(scene);

  function follow(current) {
    if (!isHearing(current)) {
      return current;
    }
    const opts = current.opts.map((option) => ({ ...option, f: () => choose(option) }));
    const judge = opts.findIndex((option) => option.way === "judge");
    if (!talked && judge >= 0 && adviceFrom(matter, "queen")) {
      opts.splice(judge, 0, { ...PUT_OFF, f: () => evening(current) });
    }
    return { ...current, opts };
  }

  function choose(option) {
    const next = option.f();
    if (advice && option.way) {
      if (option.way === advice.way) {
        doDeed("You took the advice you were given at home", {}, { to: { family: TOOK_ADVICE } });
        advice = null;
      } else if (!advice.isQuestion && option.way !== "watch" && !isHearing(next)) {
        doDeed(
          "You asked for advice at home and did something else",
          {},
          { to: { family: WENT_AGAINST_IT } },
        );
        advice = null;
      }
    }
    return follow(next);
  }

  function evening(current) {
    talked = true;
    const how = warmth();
    const morning = () => follow({ who: "vizier", mood: "calm", text: pick(MORNING), opts: current.opts });
    const mood = { warm: "pleased", polite: "calm", cold: "hurt" }[how];
    return {
      who: "queen",
      mood,
      text: pick(EVENING[how]),
      opts: [
        {
          t: ASK[how],
          f: () => {
            const given = adviceFrom(matter, "queen");
            // Some advice is to find out more. Nobody minds if that isn't done.
            advice = { way: given.way, isQuestion: current.opts.some((option) => option.way === given.way) };
            return {
              ...given,
              opts: [
                { t: SLEEP_ON_IT, f: morning },
                {
                  t: DOUBT,
                  f: () => ({
                    who: "queen",
                    mood,
                    text: pick(STANDS_BY_IT[how]),
                    opts: [{ t: SLEEP_ON_IT, f: morning }],
                  }),
                },
              ],
            };
          },
        },
        { t: NOT_TONIGHT, f: morning },
      ],
    };
  }
}
