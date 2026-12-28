// What happens when the grain runs out.
import { clamp } from "../lib/maths.js";
import { queueScene, recordDeed } from "./chronicle.js";
import { doDeed } from "./feelings.js";
import { state } from "./state.js";
import { fitWorkers } from "./work.js";

// Ships from the coast cost 4 gold for up to 12 grain, and 1 more for every 3 grain past that.
export function grainShipsPrice(missing) {
  return Math.max(4, Math.ceil(missing / 3));
}

export function askWhoGoesHungry(missing) {
  const price = grainShipsPrice(missing);
  state.famR = state.reign;
  state.king.fed = 0;
  queueScene({
    who: "vizier",
    mood: "afraid",
    text:
      "The stores are swept clean, Pharaoh, and we are short by " +
      missing +
      ". Behold, cattle are left straying; there is none gathering them together. Somebody has to go without. Tell me who." +
      (state.gold < price ? " The grain ships want " + price + " gold, and we don’t have it." : ""),
    opts: [
      {
        t: "The villages.",
        sub: "Costs " + Math.max(1, Math.round(missing / 9)) + "00 people",
        f: () => {
          recordDeed("hunger");
          doDeed(
            "You kept the stores and cut the villages’ bread",
            { bread: -3, justice: -1 },
            { to: { gov: -10 } },
          );
          state.people = Math.max(
            6,
            (state.away ? state.away.n : 0) + 3,
            state.people - Math.max(1, Math.round(missing / 9)),
          );
          fitWorkers();
          return {
            mood: "hurt",
            text: "I will not write down how many. You should know that I could.",
          };
        },
      },
      {
        t: "The priests. Take it from the gods’ tables.",
        f: () => {
          recordDeed("tables");
          doDeed("You took the bread off the gods’ tables", { gods: -3, old: -1 }, { to: { priests: -5 } });
          return {
            mood: "afraid",
            text: "They sealed the doors behind us when we left. I heard them do it.",
          };
        },
      },
      {
        t: "The soldiers and the builders.",
        sub: state.site ? "The monument loses 2 stone of work" : "",
        f: () => {
          doDeed(
            "You let the soldiers and builders go hungry",
            { soldiers: -3, justice: -1 },
            { to: { army: -5 } },
          );
          state.training = clamp(state.training - 0.25, 0, 1);
          if (state.site) {
            state.site.p = Math.max(0, state.site.p - 2);
          }
          return {
            mood: "calm",
            text: "The builders have put down their tools and gone to sit behind the temple. They say they will wait.",
          };
        },
      },
      ...(state.gold >= price
        ? [
            {
              t: "Nobody. Buy grain from the coast.",
              sub: "Costs " + price + " gold, for " + missing + " grain",
              f: () => {
                state.gold -= price;
                recordDeed("bought", 1);
                doDeed("You bought grain so that nobody went hungry", { bread: 2 });
                state.king.fed = 1;
                state.fedSave = 1;
                return {
                  mood: "pleased",
                  text: "Ships from Byblos, by the full moon. They robbed us, of course. But the ovens are lit.",
                };
              },
            },
          ]
        : []),
    ],
  });
  if (state.king.oath === "giver") {
    state.king.brk = 1;
  }
}
