// Children sent on journeys: their letters, and coming home.
import { ask, enough } from "./asking.js";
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
        ? "Father. I’m writing to say that I’m well, in case you hear about the ferry from somebody else. A crocodile took the ferryman’s oar, and we were going round in circles, so I pulled up a plank and steered with that. Nobody had told me that the plank was part of the boat. We’re all alive, and the ferryman has nearly forgiven me."
        : "Father. I’m writing to say that I’m well. There was a crocodile lying beside the ferry, so I said that we’d go round by land, and it took us two days longer. The men think that I was afraid. I was, and I’d do it again, and I thought that I’d better tell you before they did.",
    e: (child) =>
      hasTrait(child, 0)
        ? "Pharaoh. Your " +
          (child.f ? "daughter" : "son") +
          " has sunk a ferry. I should explain that everybody got to the bank, and that it was " +
          (child.f ? "she" : "he") +
          " who went back in for the old woman and her hens. The villagers have carried " +
          himHer(child) +
          " home on their shoulders, and I’ve paid for the boat."
        : "Pharaoh. We went round by land, because of a crocodile. It was asleep when we came, and it was still asleep when we left. I didn’t say so at the time, since I’d sooner explain to you a late arrival than the other thing.",
    a: (child) => [
      [
        "Write and tell me everything about the plank.",
        () => {
          shiftTraits(child, -1);
          addLove(child, 5);
        },
      ],
      [
        "I’m glad that you’re well. Please be careful.",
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
      "Father. Two brothers have asked me to judge between them, because one of them has built a wall across their garden. I told them that I wasn’t old enough, and they said that everybody older had already tried. " +
      (hasTrait(child, 4)
        ? "I listened to them until it was dark. Then I said that they should take down the wall and share the garden, and they looked at me as though nobody had ever thought of it. I don’t know whether they’ll do it. They did both help me to find my shoes."
        : "I told them that the bigger one was right, because he was shouting less than the other one was. I think that it was fine. The smaller one had stopped talking by then."),
    e: (child) =>
      hasTrait(child, 4)
        ? "Pharaoh. " +
          HeShe(child) +
          " was asked to judge a quarrel today, and afterwards both sides thanked " +
          himHer(child) +
          ". I’ve been taking young people round Egypt for twenty years, and I’ve never seen that happen."
        : "Pharaoh. " +
          HeShe(child) +
          " was asked to judge a quarrel today. I thought it best that we should leave before it got dark, and we’ve camped a good way down the road.",
    a: (child) => [
      [
        "What did the smaller one say, before he stopped talking?",
        () => {
          shiftTraits(child, 0, 0, 0, 0, -1);
          addLove(child, 2);
        },
      ],
      [
        "You did well. It’s better to judge quickly than to be afraid of it.",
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
        ? "Father. I’m at Abydos, and they’ve shown me the wall with the names of all the pharaohs on it. There are seventy-six of them. The priest read them aloud to me, and it took so long that the lamp had to be filled. At the end there’s some stone with nothing on it yet. I put my hand there. I don’t know why I’m telling you that, but I wanted you to know."
        : "Father. We’re at Abydos, where there’s a very long wall with the names of seventy-six pharaohs on it. The priest read all of them to me. I asked him what each of them had died of, because he’d left that out, and he said that it was time to shut the door.",
    e: (child) =>
      "Pharaoh. " +
      (hasTrait(child, 2)
        ? HeShe(child) +
          " has been inside the temple for nine days, and I’ve had to send food in. The priests tell me that there’s been no trouble, and that they’ve never had anybody of that age who asked to be left alone with the names."
        : "The priests at Abydos have asked me, very politely, how long we were thinking of staying. I believe that it’s about the questions. I’ve told them that we’ll be gone in the morning."),
    a: (child) => [
      [
        "Put your hand on it again, for me.",
        () => {
          shiftTraits(child, 0, 0, -1);
          addLove(child, 5);
        },
      ],
      [
        "They left some of the names out, you know. Ask him which.",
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
        ? "Father. I’m staying with the soldiers at the second cataract, and it’s so hot that they cook on the stones. I’ve beaten a man whom they call the Ox at wrestling. I did wonder afterwards whether he’d let me win. I asked him, and he thought about it for so long that I don’t believe he can have."
        : "Father. I’m staying with the soldiers at the second cataract. They’re very kind to me. They carry my things, and they stop talking when I come in, and somebody always gives me the seat by the fire. They’re so kind that I know just what they think of me.",
    e: (child) =>
      "Pharaoh. The men " +
      (hasTrait(child, 0)
        ? "have taken to " +
          himHer(child) +
          ", and I believe that they’d go down a well if they were asked to by the right person. I heard two of them arguing over who’d stand guard outside the tent."
        : "made jokes about it at first, as they always do. They’ve stopped now. I thought that you’d want to be told, because in my experience that’s worse, and I didn’t want to be the only one who knew it."),
    a: (child) => [
      [
        "Stay with them for another month.",
        () => {
          shiftTraits(child, hasTrait(child, 4) ? -1 : 1);
          shiftLoyalty("army", 6);
          addFavour(child, 4);
        },
      ],
      [
        "Come away from there, and go and see the farms.",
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
      "Father. We’ve come to a village where all of the small children have got a sickness in their eyes, and some of them can’t see at all now. They’d heard that I was coming, and they’d baked for me, and one of them led me in by the hand, and I didn’t understand until we got to the door that she was blind. " +
      (hasTrait(child, 3)
        ? "I’ve given them the gold cups, to pay for a doctor. I know that they were grandfather’s. I’m sorry about the cups."
        : "I didn’t know what I ought to do, so I sat down and ate the bread. I keep thinking that there must have been something else."),
    e: (child) =>
      "Pharaoh. " +
      (hasTrait(child, 3)
        ? "I have to report that we have no cups. I’d meant to say more about it, but I was there, and I find that I’ve nothing to add."
        : HeShe(child) +
          " hasn’t been eating since we left the last village, and gives it all to whoever we pass on the road. I’ve let it go on for now."),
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
        "Those cups cost more than all of the bread in that village.",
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
    k: (child) =>
      "Father. I’m well, and I hope that you’re well too. The road is longer than I’d expected, and things on it cost more than one would think. I wondered whether you might be able to send a little more gold. I’ll explain about the donkeys when I see you. I hope that everybody at home is well.",
    e: (child) =>
      "Pharaoh. " +
      HeShe(child) +
      " has lost both of the donkeys at senet, to a woman of about ninety, who told us that she’d hardly ever played before. She was very sorry about it. She’s offered to play again tomorrow for the tents, and I’ve had to forbid the men to go near her.",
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
        "You’d better go and win them back.",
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
      " hasn’t spoken since yesterday, when we came through the village that was burned. There’s nobody living there now, and somebody has left bowls out along the wall. " +
      HeShe(child) +
      " asked me last night whose soldiers had done it, and I said that I didn’t know. I don’t think that I was believed. I’d be grateful if you’d tell me what I ought to say.",
    a: (child) => [
      [
        "Tell " + himHer(child) + " the truth. They were my soldiers.",
        () => {
          shiftTraits(child, 0, -1, 0, 0, -1);
          addLove(child, -3);
        },
      ],
      [
        "Tell " + himHer(child) + " that it was raiders.",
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
    hasTrait(child, 0)
      ? "All of it, as far as it goes? I’ve had a bag under my bed since I was eight, in case you ever said that. I’ll need bigger shoes. When can I leave, and does it have to be with a cook?"
      : "All by myself? How many guards would there be, and would they know that I’m not very good at being outside? I’m not saying no. I’d just like to know what happens if I don’t like it.",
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
        text: "I’m back, and I’ve still got straw in my hair, and I’ve kept it there so that you’d see. I can carry two sacks now, one on each side. They didn’t believe that I’d last until the new moon. Feel my arm. No, that one, that’s the one I use.",
        opts: [
          {
            t: "What’s happened to your tooth?",
            f: () => {
              addLove(child, 8);
              return answer(
                "pleased",
                "It was the bread. There’s sand in it, from the grinding stone, and you’re meant to chew slowly and nobody told me. The farmer’s wife cried, and then all of them showed me theirs, and they’ve all got one. They said that I could come back whenever I liked. Do I have to have it covered up?",
                {
                  opts: [
                    ask(
                      "No. You earned it.",
                      "That’s what the farmer said. He said that he’d never seen anybody from the palace with a mouth like his. I think that he was being nice.",
                      { mood: "pleased", does: () => addLove(child, 3) },
                    ),
                    ask(
                      "Does it hurt?",
                      "Only when I breathe in. Or drink. Or laugh. Stop it, I mean it, stop making me laugh.",
                      {
                        mood: "pleased",
                      },
                    ),
                  ],
                },
              );
            },
          },
          {
            t: "You smell like a goat.",
            f: () => {
              addLove(child, 5);
              return answer(
                "pleased",
                "It’s two goats, and they were called Mut and Little Mut, and they slept on my feet. You smell of flowers. I’d forgotten that everybody here does. It gave me a headache when I came in.",
              );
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
          "From the escort. Pharaoh, I don’t know how to write this to you. We slept at the harbour of Rhakotis, and when we woke up the bed was empty. There had been a ship tied up there the night before, and it had gone out before it was light. " +
          HeShe(child) +
          " left behind the ring with your name on it, on top of a letter. The letter says: I’m all right. Please don’t look for me.",
        opts: [
          {
            t: "Look all the same.",
            f: () => {
              addLove(child, -5);
              return answer(
                "hurt",
                "We’ve sent boats out to the north and the east, Pharaoh, and I’ve written to every harbour that we trade with. I’ll go on with it for as long as you like. I ought to tell you that it’s a very big sea, and that we’re looking for somebody who asked us not to.",
              );
            },
          },
          {
            t: "Let " + himHer(child) + " go.",
            unlike: "very harsh",
            f: () => {
              recordDeed("mercy", 1);
              return answer(
                "hurt",
                "Yes, my lord. I’ll call the boats back. I’ve kept the ring for you. It’s here, whenever you’d like to have it.",
              );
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
        ? "You never told me how big it was, father. We’d go on for days, and I’d think that we must have come to the end of it, and there’d be another village, and they’d all know your name. I met some people who’ve got a different word for every kind of mud. I wrote them all down for you."
        : "I’m back, then. I’ve seen all of it, from one end to the other. They kept telling me that it belonged to you, and I kept looking round for some sign of it.",
    opts: [
      {
        t: "Tell me everything. You can begin with the mud.",
        f: () => {
          addLove(child, 10);
          shiftTraits(child, 0, 0, 0, 0, -1);
          return answer(
            "pleased",
            "There’s one that’s only good for cups, and one that’s only good for bricks. There’s one that you put on burns. And there’s one that comes just after the flood, and smells so good that people go out and stand in it with nothing on their feet, and they don’t do anything, they only stand there. I did it too. I thought about you, because I didn’t think that you’d ever done it.",
            {
              opts: [
                ask(
                  "No, I never have. Will you show me?",
                  "Next time that the river goes down? You’d have to get up very early, and you’d have to leave everybody behind, and take your sandals off. I’ll hold them for you. You’re not allowed to say that you’re busy.",
                  { mood: "pleased", does: () => addLove(child, 4) },
                ),
                ask(
                  "What was the worst part of it?",
                  "The nights at the beginning. I’d never heard it be quiet. After a while I liked it, and now I’m going to have trouble sleeping here, with everybody walking up and down outside in case we’re murdered.",
                ),
              ],
            },
          );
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
              ? "I’d change the bread. You wouldn’t believe what some of them are eating. There’s a village where they put chopped straw into it, so that it’ll look like more, and the mother told me about it as if it were a clever recipe. I ate it, and I said that it was nice. I’ve been angry ever since, and I don’t know whom to be angry with. It might be us."
              : "I’d build more roads, because half of what goes wrong seems to go wrong while somebody is waiting for a letter. And I’d have fewer cousins. Every place that I went to was being run by somebody’s cousin, and most of them turned out to be mine.",
          );
        },
      },
      {
        t: "Wash. The court wants to see you.",
        f: () => {
          addFavour(child, 6);
          addLove(child, -5);
          return answer(
            "hurt",
            "I’ve been away for a year and a half, and I’ve thought about walking in here nearly every day of it, and about what you’d say. I hadn’t thought of that one. I’ll go and wash.",
          );
        },
      },
    ],
  });
}
