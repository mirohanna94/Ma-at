// When there isn't enough grain, the vizier would like the people of the guilds to grow some. They aren't sent home without a word,
// like the farmers: the vizier comes to ask for them by name, and they go back once there's enough. What other people want them for is asked in the
// scribe's room (src/scribe/court.js).
import { queueScene, note } from "./chronicle.js";
import { cityCrews, cityName, crewsFeel, inAList, MARCHING, tradeOf } from "./city-crews.js";
import { doDeed } from "./feelings.js";
import { placeEveryone, sendCrew, spareGrain } from "./orders.js";
import { isSpecialist } from "./own-trade.js";
import { keepHomeForNow, planNow } from "./placed-by-pharaoh.js";
import { state } from "./state.js";
import { crewCost } from "./work.js";
import { NO_BREAD, VIZIER_ASKS } from "../text/asks-for-specialists.js";

const QUIET = 3; // seasons before the vizier asks again, once you've said no

const fill = (text, facts) => text.replace(/\{(\w+)\}/g, (whole, name) => facts[name] ?? whole);
const nameOf = (crew) => `${tradeOf(crew).n} of ${cityName(crew)}`;

// Whoever eats most is asked first, and nobody more than it takes. Looks only, and moves nobody.
export function whoShouldGrowGrain() {
  const working = cityCrews()
    .filter((crew) => crew.place && crew.place !== MARCHING && isSpecialist(crew))
    .sort((one, other) => crewCost(other.place) - crewCost(one.place));
  const [places, at] = [working.map(({ place }) => place), { ...state.at }];
  const asked = [];
  for (const crew of working) {
    if (spareGrain() >= 0) {
      break;
    }
    crew.place = null;
    placeEveryone();
    asked.push(crew);
  }
  working.forEach((crew, index) => (crew.place = places[index]));
  state.at = at;
  return asked;
}

export function vizierAsksForSpecialists() {
  if (state.childhood || state.turn - (planNow().refused ?? -QUIET) < QUIET) {
    return;
  }
  const crews = whoShouldGrowGrain();
  if (crews.length) {
    queueScene(thereIsNoBread(crews));
  }
}

export function thereIsNoBread(crews) {
  // Not always about the same people, if there are several of them.
  const first = crews[state.turn % crews.length];
  const others = crews.filter((crew) => crew !== first);
  const text =
    fill(NO_BREAD[tradeOf(first).trade], { people: nameOf(first) }) +
    VIZIER_ASKS[state.season === 0 ? "flood" : "fields"] +
    (others.length ? fill(VIZIER_ASKS.others, { others: inAList(others.map(nameOf)) }) : "");
  return {
    kind: "no-bread",
    who: "vizier",
    mood: "afraid",
    text,
    asks: [{ t: VIZIER_ASKS.question, mood: "calm", text: VIZIER_ASKS.answer }],
    opts: [
      {
        t: VIZIER_ASKS.yes,
        sub: VIZIER_ASKS.yesSub,
        f: () => {
          for (const crew of crews) {
            sendCrew(crew, null);
            keepHomeForNow(crew);
            crewsFeel(crew, -2);
          }
          note(fill(VIZIER_ASKS.note, { people: inAList(crews.map(nameOf)) }));
          doDeed("You sent craftsmen to the fields so that there’d be enough to eat", { bread: 1 });
          return { mood: "pleased", text: VIZIER_ASKS.agreed };
        },
      },
      {
        t: VIZIER_ASKS.no,
        sub: VIZIER_ASKS.noSub,
        f: () => {
          planNow().refused = state.turn;
          crews.forEach((crew) => crewsFeel(crew, 2));
          return { mood: "hurt", text: VIZIER_ASKS.refused };
        },
      },
    ],
  };
}
