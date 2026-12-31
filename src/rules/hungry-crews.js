// Crews are paid in food, so now and then one of them finishes it early, and its foreman comes to ask for more.
import { crewsFeel, crewsWorking, foremanOf } from "./city-crews.js";
import { note, queueScene } from "./chronicle.js";
import { doDeed } from "./feelings.js";
import { sendCrew } from "./orders.js";
import { lendForNow } from "./placed-by-pharaoh.js";
import { pick, random } from "./random.js";
import { state } from "./state.js";
import { CREW_GRAIN } from "./work.js";
import { HUNGRY_ANSWERS, HUNGRY_CREWS, HUNGRY_QUESTION, WHERE_IT_WENT } from "../text/hungry-crews.js";

export const CHANCE_OF_ASKING = 0.05; // for each crew, each season

const moreGrain = (place) => Math.ceil(CREW_GRAIN[place] / 2);

// At most one crew asks in a season, so that the court isn't full of foremen.
export function crewsAskForMore() {
  if (state.childhood) {
    return;
  }
  const asking = crewsWorking().find(() => random() < CHANCE_OF_ASKING);
  if (asking) {
    queueScene(foremanAsks(asking));
  }
}

export function foremanAsks(crew) {
  const { place } = crew;
  const grain = moreGrain(place);
  const answer = (mood, text) => ({ mood, text });
  return {
    kind: "hungry-crew",
    who: foremanOf(crew),
    mood: "hurt",
    text: HUNGRY_CREWS[place],
    asks: [{ t: HUNGRY_QUESTION, mood: "afraid", text: pick(WHERE_IT_WENT) }],
    opts: [
      {
        t: HUNGRY_ANSWERS.give,
        sub: `Costs ${grain} grain`,
        ok: () => state.grain >= grain,
        f: () => {
          state.grain -= grain;
          crewsFeel(crew, 6);
          doDeed("You sent more food to a crew that had run out", { bread: 1 });
          return answer("pleased", HUNGRY_ANSWERS.gave);
        },
      },
      {
        t: HUNGRY_ANSWERS.refuse,
        sub: HUNGRY_ANSWERS.refuseSub,
        f: () => {
          crew.hungry = state.turn;
          crewsFeel(crew, -8);
          doDeed("You let a crew work on without enough to eat", { bread: -1, mercy: -1 });
          return answer("hurt", HUNGRY_ANSWERS.refused);
        },
      },
      {
        t: HUNGRY_ANSWERS.home,
        sub: HUNGRY_ANSWERS.homeSub,
        f: () => {
          sendCrew(crew, null);
          lendForNow(crew);
          note("A crew that had run out of food went home.");
          return answer("calm", HUNGRY_ANSWERS.sentHome);
        },
      },
    ],
  };
}
