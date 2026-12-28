// Plagues in the land.
import { note, queueScene, recordDeed } from "./chronicle.js";
import { peopleDie, someDead } from "./deaths.js";
import { answer } from "./family.js";
import { cheerEveryone } from "./moods.js";
import { pick, random } from "./random.js";
import { state } from "./state.js";

const PLAGUES = {
  fields: [
    "the river sickness",
    "The farmers are pissing blood, Pharaoh. It’s in the shallow water, and they stand in it all day. They’re still working. They’re just doing it slowly.",
  ],
  build: [
    "the stone cough",
    "The builders are coughing. It’s the dust, or it’s the cold at night. They stop halfway up the ramp and sit down.",
  ],
  army: [
    "the camp fever",
    "There’s fever in the barracks. It went from one tent to the next, in order, as if it were counting them.",
  ],
  all: [
    "the spotted sickness",
    "It’s the spots. It came up the river with the boats. I’ve only seen it once before, and I was small, and there were nine of us.",
  ],
};

function whereTheyWork(group) {
  return group === "army" ? "barracks" : group === "build" ? (state.at.site ? "site" : "quarry") : null;
}

export function sicknessPasses() {
  if (state.sick && --state.sick.left <= 0) {
    note(
      PLAGUES[state.sick.g][0][0].toUpperCase() + PLAGUES[state.sick.g][0].slice(1) + " has passed.",
      "good",
    );
    state.sick = null;
  }
  if (
    state.sick ||
    state.q.length > 1 ||
    state.turn < 4 ||
    random() > 0.055 + (state.season === 1 ? 0.03 : 0)
  ) {
    return;
  }
  const choice = random() < 0.1 ? "all" : pick(["fields", "fields", "build", "army"]);
  if (!(choice === "army" && state.at.barracks < 1)) {
    state.sick = {
      g: choice,
      eff: choice === "all" ? 0.68 : 0.75,
      left: choice === "all" ? 3 : 2,
      n: PLAGUES[choice][0],
    };
    note(state.sick.n[0].toUpperCase() + state.sick.n.slice(1) + " is among the people.", "bad");
    queueScene({
      who: "doctor",
      mood: "afraid",
      text:
        PLAGUES[choice][1] +
        " They’re doing about " +
        Math.round(state.sick.eff * 100) +
        " parts in a hundred of what they did.",
      opts: [
        {
          t: "Feed them properly. Garlic, bread and beer, every day.",
          sub: "Costs 8 grain",
          ok: () => state.grain >= 8,
          f: () => {
            state.grain -= 8;
            state.sick.eff += 0.13;
            recordDeed("fed", 1);
            cheerEveryone(3);
            return answer(
              "pleased",
              "It won’t cure them. But they’ll be sick on a full belly, and that’s half of being well.",
            );
          },
        },
        {
          t: "Let them rest until it passes.",
          sub: "They stop work for a season, and it ends sooner",
          f: () => {
            state.sick.eff = 0.35;
            state.sick.left = 1;
            cheerEveryone(4);
            return answer(
              "calm",
              "Nobody’s ever let them do that. They didn’t know how to do it. Some of them went and stood by the work anyway.",
            );
          },
        },
        {
          t: "They’ll have to work through it.",
          f: () => {
            cheerEveryone(-4);
            state.sick.left++;
            const dead = peopleDie(
              choice === "all" ? someDead(60, 140) : someDead(20, 60),
              whereTheyWork(choice),
            );
            if (dead) {
              note(dead + " people died of " + state.sick.n + ".", "bad");
            }
            recordDeed("worked");
            return answer("hurt", "Yes, Pharaoh. I’ll tell them you said so. I won’t say how you said it.");
          },
        },
      ].filter((item) => !item.ok || item.ok()),
    });
  }
}
