// The first season of a new game. Ten crews are too many to place on the first morning, so the vizier comes with a plan
// that is already finished. The pharaoh can take it, hear another one, or open the stones and choose.
import { giveOrders } from "./changed-orders.js";
import { cityCrews, cityName, crewsWorking, inAList } from "./city-crews.js";
import { followOrdersFrom } from "./orders.js";
import { withQuestions } from "./questions.js";
import { state } from "./state.js";
import { inWords } from "../text/childhood.js";
import { BECAUSE, FIRST_PLAN, SENT_TO } from "../text/first-plan.js";

export const firstPlanIsDue = () =>
  state.turn === 0 &&
  state.reign === 1 &&
  !state.childhood &&
  !state.planHeard &&
  state.put !== state.turn &&
  !!state.king.oath;

// "the crews from Sais and Edfu to clear the canals, and the crew from Thebes to cut stone at Aswan"
function whoGoesWhere() {
  const places = Object.keys(SENT_TO).filter((place) => crewsWorking().some((crew) => crew.place === place));
  const parts = places.map((place) => {
    const crews = crewsWorking().filter((crew) => crew.place === place);
    const cities = [...new Set(crews.map(cityName))];
    const who = crews.length === 1 ? "the crew" : cities.length === 1 ? "both crews" : "the crews";
    return `${who} from ${inAList(cities)} ${SENT_TO[place]}`;
  });
  const why = Object.keys(BECAUSE).find((place) => places.includes(place));
  return { plan: parts.join(", and "), why: BECAUSE[why] };
}

function planOf(adviser) {
  followOrdersFrom(adviser);
  const facts = { crews: inWords(cityCrews().length), ...whoGoesWhere() };
  const { mood, text } = FIRST_PLAN[adviser];
  return { who: adviser, mood, text: text.replace(/\{(\w+)\}/g, (whole, name) => facts[name]) };
}

const take = (t, adviser) => ({
  t,
  f: () => {
    if (state.advice !== adviser) {
      followOrdersFrom(adviser);
    }
    giveOrders();
    return null;
  },
});

// `chooseMyself` is called if the pharaoh wants to open the stones. The vizier's plan is on them, ready to be changed.
export function firstPlan(chooseMyself) {
  state.planHeard = 1;
  const scene = planOf("vizier");
  if (!crewsWorking().length) {
    return null;
  }
  return withQuestions({
    ...scene,
    asks: FIRST_PLAN.asks,
    opts: [
      take(FIRST_PLAN.vizier.yes, "vizier"),
      {
        t: FIRST_PLAN.vizier.no,
        f: () => ({
          ...planOf("general"),
          opts: [
            take(FIRST_PLAN.general.yes, "general"),
            take(FIRST_PLAN.first, "vizier"),
            {
              t: FIRST_PLAN.myself,
              f: () => {
                followOrdersFrom("vizier");
                chooseMyself();
                return null;
              },
            },
          ],
        }),
      },
    ],
  });
}
