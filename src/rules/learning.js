// What scholars can discover, and what it changes.
import { canBeStudied } from "../guilds/secrets.js";
import { note, queueScene } from "./chronicle.js";
import { answer } from "./family.js";
import { pick, random } from "./random.js";
import { state } from "./state.js";

const INVENTIONS = {
  sieve: [
    "A finer flour sieve",
    "Less sand in the bread, and everybody works a little better",
    "The sieve works. I ate a whole loaf and I didn’t hear a single crunch.",
  ],
  canal: [
    "A better sluice gate",
    "Canals hold through bad floods",
    "It opens with one hand! They’ve named it after a man called Hori, who isn’t dead. He’s very embarrassed.",
  ],
  bow: [
    "A stronger bow",
    "The army fights better",
    "Horn and wood and glue, all bent the wrong way. Yuput shot it through a door. It was his own door.",
  ],
  press: [
    "A new wine press",
    "More wine from each harvest",
    "It’s a bag, and you twist it with sticks. Why did that take us two thousand years?",
  ],
};

// The House of Life has to ask somebody too: a trade's secrets stay with its guild.
const leftToFind = () =>
  Object.keys(INVENTIONS).filter((invention) => !state.know[invention] && canBeStudied(invention));

export function inventionsCome() {
  const inventions = leftToFind();
  if (!inventions.length) {
    return;
  }
  const study = inventions.includes(state.study) ? state.study : pick(inventions);
  if (
    random() <
    (state.study ? 0.05 : 0.022) * (1 + (state.life || 0) * 0.35) * (state.cities[3].bond > 55 ? 1.4 : 1)
  ) {
    state.know[study] = 1;
    state.study = null;
    note("The House of Life has found something: " + INVENTIONS[study][0].toLowerCase() + ".", "good");
    queueScene({
      who: "scribe",
      mood: "pleased",
      text: INVENTIONS[study][2],
      opts: [
        {
          t: "Write that down.",
          f: () => answer("pleased", "I already have. Twice. Once for us, and once for the wall."),
        },
      ],
    });
  }
}

export function studyMenu() {
  const inventions = leftToFind();
  return inventions.length
    ? {
        t: "What should the House of Life be working on?",
        f: () => ({
          mood: "calm",
          text: state.study
            ? "At the moment it’s " +
              INVENTIONS[state.study][0].toLowerCase() +
              ". They argue about it at lunch."
            : "At the moment they’re working on whatever they feel like. One of them is counting beetles.",
          opts: [
            ...inventions.map((item) => ({
              t: INVENTIONS[item][0] + ".",
              sub: INVENTIONS[item][1] + ", if they manage it",
              f: () => {
                state.study = item;
                return answer(
                  "pleased",
                  "I’ll tell them. They’ll complain, and then they’ll be up all night.",
                );
              },
            })),
            {
              t: "Let them be.",
              f: () => {
                state.study = null;
                return answer("pleased", "You’re a wise pharaoh. The beetle man will cry.");
              },
            },
          ],
        }),
      }
    : null;
}
