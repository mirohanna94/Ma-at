// Caravans and what they bring home.
import { note, queueScene, recordDeed, shiftLoyalty } from "./chronicle.js";
import { FACTIONS } from "./factions.js";
import { answer } from "./family.js";
import { pick, random } from "./random.js";
import { wetQuays } from "./river.js";
import { state } from "./state.js";
import { FACTION_NAMES } from "../text/people.js";

const CARAVAN_GOODS = {
  grain: [10, "grain"],
  stone: [6, "stone"],
  gold: [3, "gold"],
  wine: [3, "wine"],
};

export function visitTrader() {
  return state.caravan
    ? {
        who: "trader",
        mood: "calm",
        text: "They aren’t back yet. When they’re late it’s bad, or it’s very good. My mother used to say that about my father.",
        opts: [
          {
            t: "Tell me about the road.",
            f: () =>
              answer(
                "pleased",
                pick([
                  "On the way to Byblos there’s a prince who keeps you waiting on the beach for twenty-nine days and then asks what you’re doing on his beach.",
                  "In Kush they weigh the gold twice, in front of you, and then they give you supper. I wish that everyone did it like that.",
                  "There’s a well six days out where every caravan leaves one good pot behind. Nobody ever takes them. I don’t know why. I’ve never taken one.",
                ]),
              ),
          },
        ],
      }
    : {
        who: "trader",
        mood: "pleased",
        text: "Life, health and so on. I’ve got forty donkeys eating their heads off. What have you got too much of?",
        opts: [
          ...Object.keys(CARAVAN_GOODS)
            .filter((item) => state[item] >= CARAVAN_GOODS[item][0])
            .map((item) => ({
              t:
                item === "gold"
                  ? "Gold. Not too much of it, but some."
                  : item[0].toUpperCase() + item.slice(1) + ".",
              sub: "Costs " + CARAVAN_GOODS[item][0] + " " + item,
              f: () => ({
                mood: "calm",
                text: "And what do you want for it?",
                opts: Object.keys(CARAVAN_GOODS)
                  .filter((item2) => item2 !== item)
                  .map((item2) => ({
                    t: item2[0].toUpperCase() + item2.slice(1) + ".",
                    sub:
                      "About " +
                      (CARAVAN_GOODS[item2][0] + 1) +
                      " " +
                      item2 +
                      ", in two seasons, if they come back",
                    f: () => {
                      state[item] -= CARAVAN_GOODS[item][0];
                      state.caravan = {
                        k: item2,
                        n: CARAVAN_GOODS[item2][0] + 1,
                        t: 2,
                        from: item,
                      };
                      return answer("pleased", "Done. If I’m not back, my wife gets the lame one.");
                    },
                  })),
              }),
            })),
          {
            t: "Nothing. Has anyone asked you about me?",
            f: () => {
              const faction = FACTIONS.slice().sort(
                (faction2, otherFaction) => state.fac[otherFaction].plot - state.fac[faction2].plot,
              )[0];
              return answer(
                "calm",
                state.fac[faction].plot > 30
                  ? "Somebody’s buying rope and lamp oil and paying double so that I’ll forget. I’ve forgotten. But it was " +
                      FACTION_NAMES[faction] +
                      "."
                  : "Only the usual. Are you tall. Do you really have a gold bed.",
              );
            },
          },
        ],
      };
}

export function caravansReturn() {
  const caravan = state.caravan;
  if (!caravan || --caravan.t > 0) {
    return;
  }
  state.caravan = null;
  const chance = random();
  const quays = wetQuays();
  if (chance < 0.2 - Math.min(0.15, quays * 0.05)) {
    queueScene({
      who: "trader",
      mood: "hurt",
      text: pick([
        "Robbed. Nine days out. They left us the donkeys and one sandal each. All left feet.",
        "There was a storm and then there was no road. I’m sorry. I’ve got nothing. I brought you a nice rock.",
      ]),
      opts: [
        {
          t: "You came back. That’ll do.",
          f: () => answer("calm", "Nobody’s ever said that to me before."),
        },
        {
          t: "Then what use are you?",
          f: () => {
            recordDeed("scorn");
            return answer("hurt", "About forty donkeys’ worth. Usually.");
          },
        },
      ],
    });
    return;
  }
  const trouble = chance > 0.82;
  const brought = caravan.n + (trouble ? Math.ceil(caravan.n * 0.6) : 0);
  state[caravan.k] += brought;
  note("The caravan came home with " + brought + " " + caravan.k + ".", "good");
  if (trouble && !state.know.sieve && random() < 0.5) {
    state.know.sieve = 1;
    queueScene({
      who: "trader",
      mood: "pleased",
      text: "And I brought you this. It’s a sieve! No, look how fine it is. A woman in Byblos makes them out of horsehair. You could have bread without the sand in it. Think of everybody’s teeth!",
      opts: [
        {
          t: "Show it to the bakers.",
          f: () => {
            note("The bakers have a finer sieve. There’s less sand in the bread.", "good");
            shiftLoyalty("priests", -3);
            return answer(
              "pleased",
              "The priests won’t like it. They’ll say if the gods hadn’t wanted sand in the bread they wouldn’t have put it there.",
            );
          },
        },
      ],
    });
  }
}
