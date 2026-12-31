// Standing with the workers for a day.
import { mattersPassMonth } from "../matters/matters.js";
import { shiftLoyalty } from "./chronicle.js";
import { catchIllness } from "./doctor.js";
import { cheerEveryone } from "./moods.js";
import { deedPullsKing } from "./nature.js";
import { random } from "./random.js";
import { state } from "./state.js";
import { monthsLeft, spendMonth } from "./time.js";
import { kindOfWork } from "./work.js";

export function standWith(place) {
  if (monthsLeft() <= 0 || state.stand) {
    return null;
  }
  spendMonth();
  mattersPassMonth();
  state.stand = place;
  cheerEveryone(2.5);
  const z = place === "barracks";
  const chance = random();
  if (z) {
    shiftLoyalty("army", 9);
  }
  deedPullsKing(z ? "carriesAShield" : "worksBesideThem");
  state.king.left += 0;
  const disaster = chance < 0.05;
  const accident = chance < 0.05 + (state.sick && state.sick.g === kindOfWork(place) ? 0.22 : 0.05);
  const lines = {
    delta:
      "You’re holding it wrong, Pharaoh. It’s a hoe, it isn’t going to bite you. There. There! That’s it!",
    middle:
      "Every one of us has been told off by the governor today. Would you mind standing just here, where he can see you?",
    thebes: "My mother won’t believe this. She’s right there, and she won’t believe it.",
    canals: "Careful, it’s deeper than it looks. ... It’s all right. We’ve all done that.",
    site: "We’ve cut your name about nine hundred times. It’s good to put a face to it.",
    quarry: "Pull when I shout. Not before. PULL!",
    old: "My grandfather’s grandfather could have built this. It feels wrong, taking it down. You feel it too, don’t you?",
    barracks: "The pharaoh carried a shield, all day. Did you see that? All day.",
    ovens:
      "Bread and beer, Pharaoh. That’s Egypt. The rest of it’s just somewhere to put the bread and beer. Try this one.",
    vines:
      "You tread it like this. No, you’ve got to mean it. Now you’ll have purple feet for a week, like the rest of us.",
    copper:
      "Stand on this side of the fire, Pharaoh, or it’ll have your eyebrows. There. That’s it running out now. It looks like the sun going down, doesn’t it? I’ve seen it every day for a year, and I still stop.",
    mine: "Nobody comes out here. Nobody. The last pharaoh who came out here did it as a statue.",
  }[place];
  if (disaster) {
    catchIllness("wound");
    return {
      who: z ? "general" : "folk",
      mood: "afraid",
      text: "Get it off him! Lift, LIFT! ... It’s only the arm, Pharaoh. It’s only the arm. Keep looking at me.",
    };
  }
  if (accident) {
    catchIllness(
      ["canals", "delta", "middle", "thebes"].includes(place)
        ? "worm"
        : place === "site" || place === "quarry" || place === "mine" || place === "copper"
          ? "cough"
          : "fever",
    );
  }
  return {
    who: z ? "general" : "folk",
    mood: "pleased",
    text: lines,
    opts: [
      {
        t: "Work until it’s dark.",
        sub: "Everyone here works a fifth harder this season",
        f: () => null,
      },
    ],
  };
}
