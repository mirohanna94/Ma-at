// Plagues in the land.
import { breaksOutNow, isBrewing, physiciansSeeIt } from "../guilds/spreading.js";
import { comeBackLater } from "./later.js";
import { note, queueScene, recordDeed } from "./chronicle.js";
import { crewsOf } from "./city-crews.js";
import { remembers, standingCities } from "./city-moods.js";
import { peopleDie, someDead } from "./deaths.js";
import { answer } from "./family.js";
import { cheerEveryone } from "./moods.js";
import { pick, random } from "./random.js";
import { state } from "./state.js";

const PLAGUES = {
  fields: [
    "the river sickness",
    "The farmers are pissing blood, Pharaoh. I think that it gets into them from the shallow water, because the ones who stand in it all day have it worst. They haven’t stopped working, but they have to sit down between one row and the next.",
    "It started below the new ditch, Pharaoh, where the water stands still. The people above it drink from the river itself, and hardly any of them have it. I’ve told the others to fetch their water from higher up, but it’s a long way to carry it, and they’re already tired.",
  ],
  build: [
    "the stone cough",
    "The builders are coughing, Pharaoh, and I can’t tell you whether it’s the dust in the day or the cold at night. They get halfway up the ramp with a stone, and then they have to put it down until they’ve got their breath back.",
    "It started with the ones who cut the stone, Pharaoh, and not with the ones who pull it. They work with their faces close to it all day, and when they come home their wives say that they’re as white as bakers. That’s why I think it’s the dust, although I can’t prove it to you.",
  ],
  army: [
    "the camp fever",
    "There’s fever in the barracks, Pharaoh. It began in the tent nearest the well, and it’s gone to the next one every night since then, so I can tell you who’ll have it tomorrow, but I can’t stop it.",
    "It started with a man who’d been home to see his mother, Pharaoh, and she had it before he did. He’s one of the strongest I’ve got, and he’s been asking everybody to forgive him. I’ve told them all to boil the well water, and I’ve had his tent moved.",
  ],
  all: [
    "the spotted sickness",
    "It’s the spotted sickness, Pharaoh, and it came up the river with the boats. I’ve only seen it once before, when I was a child. There were nine of us in the house when it came, and two when it left.",
    "It came in on a boat from the coast, Pharaoh. The captain knew that two of his rowers had it, and he tied up at the quay and said nothing, because he had figs to sell. By the time that anybody told me, half the city had been down there to buy some.",
  ],
};

// The towns whose crews were there. If it was everybody, or the farmers, then all of them.
function everyTownRemembers(why, liked) {
  const place = whereTheyWork(state.sick.g);
  const theirs = place ? crewsOf(place).map(({ city }) => city) : standingCities();
  new Set(theirs).forEach((city) => remembers(city, why, liked));
}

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
  // After a warning from the physicians, it comes in the next season or not at all.
  const seen = breaksOutNow();
  if (
    state.sick ||
    (!seen &&
      (isBrewing() ||
        state.q.length > 1 ||
        state.turn < 4 ||
        random() > 0.055 + (state.season === 1 ? 0.03 : 0)))
  ) {
    return;
  }
  const choice = seen ?? (random() < 0.1 ? "all" : pick(["fields", "fields", "build", "army"]));
  if (!seen && physiciansSeeIt(choice)) {
    return;
  }
  if (seen || !(choice === "army" && state.at.barracks < 1)) {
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
        " Until it passes, they’ll do about " +
        Math.round(state.sick.eff * 100) +
        " parts in a hundred of the work that they did before.",
      asks: [
        { t: "Where did it start?", mood: "calm", text: PLAGUES[choice][2] },
        {
          t: "What would you do?",
          mood: "hurt",
          text:
            state.doc.skill > 0.5
              ? "I’d let them rest, Pharaoh. I know what it costs you, but when they go on working, they give it to whoever’s standing beside them, and we end up with two seasons of it where we might have had one."
              : "I’d feed them, Pharaoh, if we can spare the grain. I don’t know how to drive it out of them, and I won’t pretend to, but I’ve noticed that the ones who eat well get up again before the others do.",
        },
      ],
      opts: [
        {
          t: "Feed them properly. Garlic, bread and beer, every day.",
          unlike: "very grasping",
          sub: "Costs 8 grain",
          ok: () => state.grain >= 8,
          f: () => {
            state.grain -= 8;
            state.sick.eff += 0.13;
            recordDeed("fed", 1);
            cheerEveryone(3);
            return answer(
              "pleased",
              "It won’t cure them, but the ones who’ve been eating are the ones who get up again. I’ll have it carried to the houses, because some of them can’t walk as far as the store.",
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
            everyTownRemembers("restedSick", 1);
            return answer(
              "calm",
              "Nobody has ever told them to rest before, and some of them didn’t believe it, so they went and stood beside the work in case it was a trick. I’ve sent their own foremen round to tell them to go home.",
            );
          },
        },
        {
          t: "They’ll have to work through it.",
          f: () => {
            comeBackLater("foreman-counts-his-men", 1, { sickness: state.sick.n });
            cheerEveryone(-4);
            everyTownRemembers("workedSick", 0);
            state.sick.left++;
            const dead = peopleDie(
              choice === "all" ? someDead(60, 140) : someDead(20, 60),
              whereTheyWork(choice),
            );
            if (dead) {
              note(dead + " people died of " + state.sick.n + ".", "bad");
            }
            recordDeed("worked");
            return answer(
              "hurt",
              "Yes, Pharaoh. I’ll tell them, but some of them won’t get up again, and I’d like you to know that before it happens and not afterwards.",
            );
          },
        },
      ].filter((item) => !item.ok || item.ok()),
    });
  }
}
