// The gold mine. There is no fixed limit on who can work there. The desert is the limit: all the food and water is
// carried in, so past the first two hundred every hundred eats more than the last, and people start to die.
import { note, queueScene, recordDeed } from "./chronicle.js";
import { doDeed } from "./feelings.js";
import { state } from "./state.js";
import { fitWorkers } from "./work.js";
import { WORKPLACES } from "../text/places.js";

const SAFE = WORKPLACES.mine.safe;

// Gold a season: 1 for each of the first two hundred, then 2 for every hundred after. Going for broke pays. The price
// is paid in people.
export function mineGold(hands) {
  return hands + Math.max(0, hands - SAFE);
}

// Extra grain a season for this many hundreds: 1 each for the first two, then 2 for the third, 3 for the fourth...
export function mineGrain(hands) {
  return hands <= SAFE ? hands : SAFE + (hands * (hands - 1)) / 2 - 1;
}

// People who die in a season: 10 with three hundred there, 30 with four, 60 with five, 100 with six...
export function mineDeaths(hands) {
  const over = Math.max(0, hands - SAFE);
  return 5 * over * (over + 1);
}

// What the player is told before they send anyone.
export function mineCost(hands) {
  const deaths = mineDeaths(hands);
  return deaths ? `Eats ${mineGrain(hands)} extra grain. About ${deaths} will die of thirst` : "";
}

export function desertTakesItsShare(hands) {
  const deaths = mineDeaths(hands);
  if (!deaths) {
    return;
  }
  note(`${deaths} people died of thirst and heat at the gold mine. Their families have heard.`, "bad");
  const anger = deaths < 30 ? 1 : deaths < 100 ? 2 : 3;
  doDeed("You sent people out to the gold mine, and the desert killed them", {
    mercy: -anger,
    justice: -anger,
    wealth: 1,
  });
  recordDeed("thirst");

  // People are counted in hundreds, so the dead add up until a hundred are gone.
  const dead = (state.thirst || 0) + deaths;
  state.thirst = dead % 100;
  const fewest = Math.max(6, (state.away ? state.away.n : 0) + 3);
  const lost = Math.min(Math.floor(dead / 100), Math.max(0, state.people - fewest));
  state.people -= lost;
  state.at.mine = Math.max(0, state.at.mine - lost);
  fitWorkers();

  if (!state.TK.thirst) {
    state.TK.thirst = 1; // once a reign
    queueScene(wordFromTheMine());
  }
}

function wordFromTheMine() {
  const answer = (mood, text) => ({ mood, text });
  return {
    who: "folk",
    mood: "afraid",
    text: "My brother carries water to the gold mine, Pharaoh. It’s so far out that he and the donkeys drink half of it on the way. There used to be enough left. Now there’s a queue, and he says that some of them are only standing because the queue is holding them up.",
    opts: [
      {
        t: "Bring them back. Two hundred can stay, and no more.",
        f: () => {
          state.at.mine = Math.min(SAFE, state.at.mine);
          // By now everyone is home for the new season, so "the same as last time" must not send them out again.
          for (const plan of Object.values(state.last)) {
            plan.mine = Math.min(SAFE, plan.mine || 0);
          }
          fitWorkers();
          doDeed("You brought people home from the gold mine", { mercy: 2, justice: 1 });
          return answer(
            "pleased",
            "I’ll tell him. He’ll want to run all the way there. I’ll tell him not to.",
          );
        },
      },
      {
        t: "Send bread to the families of the dead.",
        sub: "Costs 4 grain",
        ok: () => state.grain >= 4,
        f: () => {
          state.grain -= 4;
          doDeed("You fed the families of the dead miners", { bread: 1, justice: 1 });
          return answer("hurt", "That’s good of you, Pharaoh. They’ll eat it. They’ll have to, won’t they?");
        },
      },
      {
        t: "The gold is out there, so that’s where they have to be.",
        f: () => {
          doDeed("You heard about the thirst at the mine and did nothing", { mercy: -2, justice: -1 });
          return answer("hurt", "Yes, Pharaoh. He said that you’d say that. I told him you wouldn’t.");
        },
      },
    ],
  };
}
