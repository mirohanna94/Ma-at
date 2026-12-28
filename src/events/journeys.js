// Children sent on journeys: their letters, and coming home.
import { note, queueScene, recordDeed, shiftLoyalty } from "../rules/chronicle.js";
import {
  addFavour,
  addLove,
  answer,
  giveNickname,
  hasTrait,
  shiftTraits,
  whoIs,
  writeInBook,
} from "../rules/family.js";
import { childInLove } from "../rules/marriage.js";
import { cheerEveryone, clearHeir } from "../rules/moods.js";
import { HeShe, himHer } from "../rules/pronouns.js";
import { pick, randInt, random } from "../rules/random.js";
import { state } from "../rules/state.js";

const LETTERS = [
  {
    id: "ferry",
    k: (child) =>
      hasTrait(child, 0)
        ? "Father. A crocodile took the ferryman’s oar, so I steered with a plank. Nobody told me the plank was part of the boat. We’re all alive."
        : "Father. There was a crocodile by the ferry. I went round by land. It was two days longer and I’d do it again.",
    e: (child) =>
      hasTrait(child, 0)
        ? "Pharaoh. Your " +
          (child.f ? "daughter" : "son") +
          " sank a ferry today. The villagers carried " +
          himHer(child) +
          " home on their shoulders."
        : "Pharaoh. We went round by land. There was a crocodile. It was asleep.",
    a: (child) => [
      [
        "Tell me about the plank.",
        () => {
          shiftTraits(child, -1);
          addLove(child, 5);
        },
      ],
      [
        "Be careful.",
        () => {
          addLove(child, 3);
          shiftTraits(child, hasTrait(child, 0) ? 0 : 1);
        },
      ],
    ],
  },
  {
    id: "judge",
    k: (child) =>
      "Father. Two brothers asked me to judge between them over a wall. " +
      (hasTrait(child, 4)
        ? "I listened until dark. Then I told them to take the wall down and share the garden. They looked at me as if I’d invented gardens."
        : "I told them the bigger one was right, because he was shouting less. I think it was fine."),
    e: (child) =>
      hasTrait(child, 4)
        ? "Pharaoh. " +
          HeShe(child) +
          " judged a case today, and both sides thanked " +
          himHer(child) +
          ". I have never seen that happen."
        : "Pharaoh. " + HeShe(child) + " judged a case today. We left before it got dark.",
    a: (child) => [
      [
        "What did the smaller one say?",
        () => {
          shiftTraits(child, 0, 0, 0, 0, -1);
          addLove(child, 2);
        },
      ],
      [
        "Good. Judge quickly.",
        () => {
          shiftTraits(child, 0, 0, 0, 0, 1);
          addFavour(child, 3);
        },
      ],
    ],
    after: (child) => {
      if (hasTrait(child, 4)) {
        giveNickname(child, "who took down the wall");
      }
    },
  },
  {
    id: "abydos",
    k: (child) =>
      hasTrait(child, 2)
        ? "Father. I’m at Abydos. They showed me the list of pharaohs on the wall. Seventy-six names. There’s a space at the end. I put my hand on it."
        : "Father. Abydos is a lot of wall. There are seventy-six pharaohs on it, and I asked what they all died of, and the priest shut the door.",
    e: (child) =>
      "Pharaoh. " +
      (hasTrait(child, 2)
        ? HeShe(child) + " stayed in the temple for nine days. I had to send in food."
        : "The priests at Abydos would like us to leave."),
    a: (child) => [
      [
        "Put your hand on it again. For me.",
        () => {
          shiftTraits(child, 0, 0, -1);
          addLove(child, 5);
        },
      ],
      [
        "They left some names out, you know. Ask which.",
        () => {
          shiftTraits(child, 0, -1, 0, 0, -1);
          addLove(child, 4);
        },
      ],
    ],
  },
  {
    id: "camp",
    k: (child) =>
      hasTrait(child, 0)
        ? "Father. I’m with the soldiers at the second cataract. I beat a man called the Ox at wrestling. He may have let me. I don’t think he’s clever enough to let me."
        : "Father. I’m with the soldiers. They’re kind to me. They’re so kind that I know what they’re thinking.",
    e: (child) =>
      "Pharaoh. The men " +
      (hasTrait(child, 0)
        ? "would follow " + himHer(child) + " into a well."
        : "have stopped making jokes. I thought that you would want to know that that’s worse."),
    a: (child) => [
      [
        "Stay another month with them.",
        () => {
          shiftTraits(child, hasTrait(child, 4) ? -1 : 1);
          shiftLoyalty("army", 6);
          addFavour(child, 4);
        },
      ],
      [
        "Come away from there. See the farms.",
        () => {
          shiftTraits(child, 0, 0, 0, -1);
          addLove(child, 3);
        },
      ],
    ],
  },
  {
    id: "village",
    k: (child) =>
      "Father. There’s a village here where everybody under ten has got the red eyes. They still brought me bread. " +
      (hasTrait(child, 3)
        ? "I gave them the gold cups. I’m sorry about the cups."
        : "I didn’t know what to do, so I ate it."),
    e: (child) =>
      "Pharaoh. " + (hasTrait(child, 3) ? "We have no cups." : HeShe(child) + " has not been eating."),
    a: (child) => [
      [
        "Never mind the cups.",
        () => {
          shiftTraits(child, 0, 0, 0, -1);
          addLove(child, 9);
          cheerEveryone(2);
        },
      ],
      [
        "Cups cost more than bread.",
        () => {
          shiftTraits(child, 0, 0, 0, 1);
          addLove(child, -6);
        },
      ],
      [
        "Come home before you catch it.",
        () => {
          shiftTraits(child, 1);
          addLove(child, 1);
        },
      ],
    ],
    after: (child) => {
      if (random() < 0.12) {
        child.ill = 1;
      }
    },
  },
  {
    id: "dice",
    k: (child) => "Father. I’m well. The road is long. I may need some more gold. It’s a long road.",
    e: (child) =>
      "Pharaoh. " +
      HeShe(child) +
      " lost both donkeys at senet, to a woman of about ninety. She has offered to play for the escort.",
    a: (child) => [
      [
        "Send gold.",
        () => {
          addLove(child, 5);
          shiftTraits(child, 0, 0, 0, 0, 1);
        },
        "Costs 2 gold",
        () => state.gold >= 2,
        () => (state.gold -= 2),
      ],
      [
        "Win them back.",
        () => {
          shiftTraits(child, -1);
          addLove(child, 2);
          if (hasTrait(child, 4)) {
            giveNickname(child, "who won back the donkeys");
          }
        },
      ],
    ],
  },
  {
    id: "quiet",
    k: (child) => null,
    e: (child) =>
      "Pharaoh. " +
      HeShe(child) +
      " hasn’t spoken since we passed the burned village. " +
      HeShe(child) +
      " asked me whose soldiers it was. I said I didn’t know.",
    a: (child) => [
      [
        "Tell " + himHer(child) + " the truth. They were mine.",
        () => {
          shiftTraits(child, 0, -1, 0, 0, -1);
          addLove(child, -3);
        },
      ],
      [
        "Tell " + himHer(child) + " it was raiders.",
        () => {
          shiftTraits(child, 0, 0, 0, 0, 1);
          recordDeed("lie");
        },
      ],
    ],
    ok: () => state.deeds.some((deed) => deed.k === "crush"),
  },
];

export function sendOnJourney(child) {
  child.at = "journey";
  child.back = state.turn + randInt(4, 6);
  child.trip = [];
  writeInBook(
    child,
    "Sent out to see the Two Lands.",
    "Sent out to see the Two Lands. The palace is very quiet. I had not expected to mind.",
    "Sent out to see the Two Lands. The palace is quiet, at last.",
  );
  note(child.n + " set out to see the country.");
  return answer(
    hasTrait(child, 0) ? "pleased" : "afraid",
    hasTrait(child, 0) ? "All of it? As far as it goes?" : "By myself? With how many guards?",
  );
}

export function lettersArrive() {
  for (const child of state.kids) {
    if (child.at === "fields" && child.back && state.turn >= child.back) {
      child.at = "home";
      child.back = 0;
      queueScene({
        who: whoIs(child),
        mood: "pleased",
        text: "I’m back. I’ve still got straw in my hair, and I can carry two sacks. Feel that. Go on, feel it.",
        opts: [
          {
            t: "Show me the tooth.",
            f: () => {
              addLove(child, 8);
              return answer("pleased", "They want a statue of me with it. Can you put that on a statue?");
            },
          },
          {
            t: "You smell like a goat.",
            f: () => {
              addLove(child, 5);
              return answer("pleased", "You smell like nothing. It’s much worse.");
            },
          },
        ],
      });
    }
    if (child.at !== "journey") {
      continue;
    }
    if (state.turn >= child.back) {
      homeFromJourney(child);
      continue;
    }
    if (!child.girl && child.age >= 15 && !child.spouse && random() < 0.42 && child.trip.length) {
      childInLove(child);
      continue;
    }
    if ((child.love < 28 && child.tr[0] <= 1 && random() < 0.18) || random() < 0.012) {
      child.at = "gone";
      clearHeir(child);
      writeInBook(
        child,
        "Went travelling and did not come back.",
        "Went travelling and did not come back. There’s a rumour about a small boat and a blue sail. I choose to believe it.",
        "Went travelling and did not come back.",
      );
      note("There’s been no word of " + child.n + ".", "bad");
      queueScene({
        who: "vizier",
        mood: "afraid",
        letter: 1,
        text:
          "From the escort. Pharaoh, we woke at the harbour of Rhakotis and the bed was empty. There was a ship, and now there isn’t. " +
          HeShe(child) +
          " left the ring with your name on it, on top of a letter. The letter only says: I’m all right. Please don’t look.",
        opts: [
          {
            t: "Look anyway.",
            f: () => {
              addLove(child, -5);
              return answer("hurt", "We’re looking, Pharaoh. The sea is very big.");
            },
          },
          {
            t: "Let " + himHer(child) + " go.",
            f: () => {
              recordDeed("mercy", 1);
              return answer("hurt", "Yes, Pharaoh.");
            },
          },
        ],
      });
      continue;
    }
    const letters = LETTERS.filter(
      (letter) => !child.trip.includes(letter.id) && (!letter.ok || letter.ok()),
    );
    if (!letters.length || random() < 0.12) {
      if (random() < 0.5) {
        note("No letter from " + child.n + " this season.", "odd");
      }
      continue;
    }
    const choice = pick(letters);
    child.trip.push(choice.id);
    const text = choice.k(child);
    const choice2 = choice.e(child);
    if (choice.after) {
      choice.after(child);
    }
    const options = () =>
      choice
        .a(child)
        .map(([label, run, sub, ok, after]) => ({
          t: label,
          sub,
          ok,
          f: () => {
            if (after) {
              after();
            }
            run();
            return null;
          },
        }))
        .filter((item) => !item.ok || item.ok());
    queueScene({
      who: text ? whoIs(child) : "vizier",
      mood: text ? "pleased" : "afraid",
      letter: 1,
      text: text || "From the escort. " + choice2,
      opts: text
        ? [
            {
              t: "Read the escort’s letter as well.",
              f: () => ({
                who: "vizier",
                mood: "calm",
                letter: 1,
                text: choice2,
                opts: options(),
              }),
            },
            ...options(),
          ]
        : options(),
    });
  }
}

function homeFromJourney(child) {
  child.at = "home";
  child.back = 0;
  addFavour(child, 8);
  shiftTraits(child, -1);
  writeInBook(
    child,
    "Came home from the journey.",
    "Came home. Taller. Asked me how my knees were.",
    "Came home, with opinions.",
  );
  note(child.n + " is home.", "good");
  queueScene({
    who: whoIs(child),
    mood: child.love > 45 ? "pleased" : "calm",
    text:
      child.love > 45
        ? "It’s so big, father. You never said how big it was. There are people out there who’ve got a name for every kind of mud."
        : "I’m back. I saw it all. Some of it’s yours, they tell me.",
    opts: [
      {
        t: "Tell me everything. Start with the mud.",
        f: () => {
          addLove(child, 10);
          shiftTraits(child, 0, 0, 0, 0, -1);
          return answer("pleased", "There’s one that’s only good for cups.");
        },
      },
      {
        t: "And what would you change?",
        f: () => {
          addLove(child, 5);
          shiftTraits(child, 0, 0, 0, hasTrait(child, 3) ? -1 : 0, -1);
          addFavour(child, 4);
          return answer(
            "calm",
            hasTrait(child, 3)
              ? "The bread. All of it. You wouldn’t believe the bread."
              : "I’d have more roads, and fewer cousins.",
          );
        },
      },
      {
        t: "Wash. The court wants to see you.",
        f: () => {
          addFavour(child, 6);
          addLove(child, -5);
          return answer("hurt", "I’ve been gone a year and a half.");
        },
      },
    ],
  });
}
