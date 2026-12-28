// Conversations a child can start with you, and how each answer changes them.

export const CHILD_TALK = [
  {
    id: "dark",
    young: 1,
    q: (child) =>
      "When I put out the lamp, I hear the river moving. " +
      (low(child, 0) ? "I went out to look. The guards were asleep." : "Can I sleep in your room?"),
    a: [
      {
        t: "A pharaoh’s child does not fear the dark.",
        e: (child) =>
          low(child, 0)
            ? reply("I know. That’s why I went out.", "pleased", [-1, 0, 0, 0, 0], 4)
            : reply("Yes, father. I won’t say it again.", "hurt", [1, 0, 0, 0, 1], -8),
      },
      {
        t: "I hear it too. Let’s go and listen to it together.",
        e: (child) =>
          low(child, 0)
            ? reply("Really? Now? Can we take the boat?", "pleased", [0, 0, 0, 0, -1], 10)
            : reply("It’s not so loud with you here.", "pleased", [-1, 0, 0, 0, -1], 12),
      },
      {
        t: "Say a prayer to Amun and go to sleep.",
        e: (child) =>
          low(child, 2)
            ? reply("I did already. I said one for you as well.", "calm", [0, 0, -1, 0, 0], 3)
            : reply("He never answers.", "calm", [0, 0, 1, 0, 0], -2),
      },
    ],
  },
  {
    id: "bird",
    young: 1,
    q: (child) =>
      "I hit the stable boy. " +
      (low(child, 1)
        ? "I didn’t mean to. He laughed at my reading."
        : "He laughed at my reading, so I hit him until he stopped."),
    a: [
      {
        t: "Go to him, in front of the others, and say you were wrong.",
        e: (child) =>
          low(child, 1)
            ? reply("In front of everybody? All right.", "afraid", [0, -1, 0, 0, -1], 2)
            : reply("No. He’s a stable boy!", "angry", [0, 1, 0, 0, 1], -8),
      },
      {
        t: "Good. Nobody laughs at a pharaoh.",
        e: (child) =>
          low(child, 1)
            ? reply("It didn’t feel good.", "hurt", [0, 1, 0, 1, 0], -2)
            : reply("He won’t do it twice.", "pleased", [-1, 1, 0, 1, 0], 7),
      },
      {
        t: "Then learn to read so well that nobody can laugh.",
        e: (child) =>
          reply(
            low(child, 4) ? "Will you teach me? You, not the tutor." : "The tutor is boring.",
            low(child, 4) ? "pleased" : "calm",
            [0, -1, 0, 0, low(child, 4) ? -1 : 0],
            low(child, 4) ? 8 : 0,
          ),
      },
    ],
  },
  {
    id: "loaf",
    q: (child) =>
      "There was a woman at the gate with two little ones. " +
      (low(child, 3)
        ? "I gave her my supper. The steward says I may not."
        : "The steward sent her off. Why do they come here, if we can’t feed them all?"),
    a: [
      {
        t: "I gave to the beggar, I nourished the orphan. So will you.",
        e: (child) =>
          low(child, 3)
            ? reply("Then I’ll tell the steward the pharaoh said so.", "pleased", [0, 0, 0, -1, 0], 8)
            : reply("All of them? Every day?", "calm", [0, 0, 0, -1, 0], 0),
      },
      {
        t: "Feed one and tomorrow there are a hundred.",
        e: (child) =>
          low(child, 3)
            ? reply("Then tomorrow we feed a hundred.", "angry", [0, 0, 0, 0, 1], -7)
            : reply("That’s what I thought.", "calm", [0, 0, 0, 1, 0], 3),
      },
      {
        t: "What do you think a pharaoh should do?",
        e: (child) =>
          low(child, 4)
            ? reply(
                "Store more in the good years. So nobody has to stand at the gate.",
                "calm",
                [0, -1, 0, -1, -1],
                9,
              )
            : reply("You’re the pharaoh. Why are you asking me?", "calm", [0, 0, 0, 0, 0], 2),
      },
    ],
  },
  {
    id: "brother",
    q: (child, sibling) =>
      sibling.n +
      " says " +
      (sibling.f ? "she" : "he") +
      " will be pharaoh and I’ll be sent to Thebes to shave my head. Is that true?",
    a: [
      {
        t: "I haven’t decided. Show me who you are.",
        e: (child) =>
          low(child, 0)
            ? reply("Then watch me.", "pleased", [-1, 1, 0, 0, 0], 3, {
                fam: -3,
              })
            : reply("What if I show you and it’s not enough?", "afraid", [1, 0, 0, 0, 0], -3),
      },
      {
        t: "Nobody will send you anywhere.",
        e: (child) =>
          reply("Do you swear it?", "calm", [0, -1, 0, 0, 0], 8, {
            promise: 1,
          }),
      },
      {
        t: "There are worse things than Thebes.",
        e: (child) =>
          low(child, 2)
            ? reply("I would be close to the god, at least.", "calm", [0, 0, -1, 0, 0], -2, {
                fam: -4,
              })
            : reply("I see.", "hurt", [0, 1, 0, 0, 1], -13, {
                fam: -7,
                scorn: 1,
              }),
      },
    ],
  },
  {
    id: "peasant",
    q: (child) =>
      "A farmer has talked at the court for nine days. The steward stole his donkeys over a mouthful of barley. " +
      (low(child, 1)
        ? "He talks so well that they keep him waiting just to hear more."
        : "Why don’t they just beat him and send him home?"),
    a: [
      {
        t: "Give him back his donkeys, and give him the steward’s as well.",
        e: (child) =>
          reply(
            low(child, 3) ? "I’ll take them to him myself!" : "All of them? Over barley?",
            low(child, 3) ? "pleased" : "calm",
            [0, 0, 0, -1, 0],
            low(child, 3) ? 8 : 1,
            {
              gov: -2,
              good: "heard",
            },
          ),
      },
      {
        t: "Go and listen to him. All nine days of it.",
        e: (child) =>
          low(child, 4)
            ? reply(
                "He told me: Speak not falsehood, for thou art the balances. I want to remember that.",
                "calm",
                [0, -1, 0, 0, -1],
                7,
              )
            : reply("He said the same thing nine times.", "calm", [0, 0, 0, 0, 0], -2),
      },
      {
        t: "The steward is useful to me. The farmer isn’t.",
        e: (child) =>
          reply(
            low(child, 3) ? "Then who is he supposed to ask?" : "That makes sense.",
            low(child, 3) ? "hurt" : "calm",
            [0, 0, 0, 1, 1],
            low(child, 3) ? -8 : 2,
            {
              lie: 0,
            },
          ),
      },
    ],
  },
  {
    id: "stone",
    q: (child) =>
      "I went to see the great pyramids. " +
      (low(child, 2)
        ? "I touched one. Do you think he knows that I did?"
        : "They’re just sitting there. Who even remembers what he was like?"),
    a: [
      {
        t: "You said his name. That’s what they’re for.",
        e: (child) => reply("Khufu. Khufu. Khufu.", "pleased", [0, 0, -1, 0, -1], 8),
      },
      {
        t: "He was hated for it, some say. It’s still standing.",
        e: (child) =>
          reply(
            low(child, 3) ? "I wouldn’t want one, then." : "I want a bigger one.",
            low(child, 3) ? "calm" : "pleased",
            [0, 0, 0, low(child, 3) ? -1 : 1, 0],
            3,
          ),
      },
      {
        t: "It’s stone. Look after the living.",
        e: (child) =>
          reply(
            low(child, 2) ? "You shouldn’t say that out here." : "That’s what I said.",
            low(child, 2) ? "afraid" : "pleased",
            [0, 0, 1, -1, 0],
            low(child, 2) ? -3 : 6,
          ),
      },
    ],
  },
  {
    id: "spear",
    q: (child) =>
      "Yuput let me hold a real spear. " +
      (low(child, 0)
        ? "I want to drill with the men. Every day."
        : "It was heavy. They all watched me drop it."),
    a: [
      {
        t: "Go and drill. Sleep where they sleep.",
        e: (child) =>
          low(child, 0)
            ? reply("Tonight?!", "pleased", [-1, 0, 0, 0, 0], 8, {
                army: 4,
                fav: 5,
              })
            : reply("If the pharaoh commands it.", "afraid", [child.tr[4] < 2 ? -1 : 1, 0, 0, 0, 0], -7, {
                army: 2,
                fav: 2,
              }),
      },
      {
        t: "Pick it up again. I’ll stand here with you.",
        e: (child) =>
          reply(
            low(child, 0) ? "I didn’t drop it! But stay anyway." : "My arms are shaking. I didn’t drop it.",
            "pleased",
            [-1, 0, 0, 0, -1],
            11,
          ),
      },
      {
        t: "You’ll have people to hold spears for you.",
        e: (child) =>
          reply(
            low(child, 0) ? "That’s what I’m afraid of." : "Good.",
            low(child, 0) ? "hurt" : "calm",
            [1, 0, 0, 0, 0],
            low(child, 0) ? -7 : 3,
          ),
      },
    ],
  },
  {
    id: "hungry",
    when: (child) => child.deeds.some((deed) => deed.k === "hunger" && deed.r === child.reign),
    q: (child) =>
      "We had roast goose tonight. " +
      (low(child, 3)
        ? "The cook’s sister died in her village. There was no bread there."
        : "People in the kitchen stopped talking when I came in."),
    a: [
      {
        t: "I know. I chose it, and I would tell you if I had a better way.",
        e: (child) =>
          reply(
            low(child, 4) ? "Thank you for not lying." : "Everyone says it was the river.",
            "calm",
            [0, -1, 0, 0, -1],
            6,
          ),
      },
      {
        t: "The river did that. Not I.",
        e: (child) =>
          reply(
            low(child, 4) ? "The cook says there was grain in the palace." : "I told them so.",
            low(child, 4) ? "hurt" : "calm",
            [0, 0, 0, 0, low(child, 4) ? 1 : 0],
            low(child, 4) ? -9 : 2,
            {
              lie: 1,
            },
          ),
      },
      {
        t: "Eat your goose.",
        e: (child) =>
          reply("I’m not hungry.", "hurt", [0, 1, 0, low(child, 3) ? -1 : 1, 1], -9, {
            scorn: 1,
          }),
      },
    ],
  },
  {
    id: "afterhunt",
    when: (child, sibling) => sibling.scar,
    q: (child) => "They still talk about the hippo. They go quiet when I come in, and then somebody snorts.",
    a: [
      {
        t: "Then we go back to the marsh. You and I, one boat.",
        e: (child) =>
          reply(
            low(child, 4) ? "My legs won’t stop shaking. But all right." : "You can’t make me.",
            low(child, 4) ? "afraid" : "angry",
            [low(child, 4) ? -2 : 0, 0, 0, 0, 0],
            low(child, 4) ? 12 : -3,
            {
              heal: low(child, 4),
            },
          ),
      },
      {
        t: "You lived. Most men don’t.",
        e: (child) => reply("Most men didn’t scream.", "hurt", [-1, 0, 0, 0, 0], 6),
      },
      {
        t: "Give them something else to talk about.",
        e: (child) =>
          reply(
            low(child, 1) ? "I’ll try." : "Oh, I will.",
            low(child, 1) ? "calm" : "angry",
            [0, 1, 0, 0, 0],
            1,
          ),
      },
    ],
  },
  {
    id: "die",
    old: 1,
    q: (child) => "What do I do first? When it’s me.",
    a: [
      {
        t: "Trust slowly. When thou sleepest, guard for thyself thine own heart, for a man has no people in the day of evil.",
        e: (child) =>
          reply(
            low(child, 1) ? "You sound lonely." : "Who should I start with?",
            low(child, 1) ? "hurt" : "calm",
            [0, low(child, 1) ? 0 : 1, 0, 1, 0],
            3,
          ),
      },
      {
        t: "Listen. A hearkener is one whom the god loves.",
        e: (child) =>
          reply(
            low(child, 4) ? "I’m listening now." : "You always say that.",
            low(child, 4) ? "pleased" : "calm",
            [0, -1, -1, 0, -1],
            6,
          ),
      },
      {
        t: "Bury me properly. Then feed everyone.",
        e: (child) => reply("I won’t let them forget you.", "pleased", [0, 0, -1, -1, 0], 10),
      },
    ],
  },
  {
    id: "song",
    q: (child) =>
      "I made a song about you. " +
      (low(child, 1) ? "It isn’t finished." : "The tutor said to change the part about your nose."),
    a: [
      {
        t: "Sing it. All of it, nose and all.",
        e: (child) => reply("Nobody ever let me get to the end before.", "pleased", [-1, -1, 0, 0, 0], 13),
      },
      {
        t: "Sing it to the court tomorrow.",
        e: (child) =>
          low(child, 0)
            ? reply("With drums?", "pleased", [-1, 0, 0, 0, 0], 7, {
                fav: 6,
              })
            : reply("In front of them all?", "afraid", [1, 0, 0, 0, 0], -2, {
                fav: 3,
              }),
      },
      {
        t: "I have three governors waiting.",
        e: (child) => reply("It’s short.", "hurt", [0, 0, 0, 0, 1], -10),
      },
    ],
  },
  {
    id: "traitor",
    when: (child) => child.deeds.some((deed) => deed.k === "coup" && deed.r === child.reign),
    q: (child) => "I saw the one who tried to kill you. He used to carry me on his shoulders.",
    a: [
      {
        t: "He to whom I gave my hand aroused fear therein. Remember it.",
        e: (child) => reply("I’ll remember it.", low(child, 0) ? "angry" : "afraid", [0, 1, 0, 1, 0], 1),
      },
      {
        t: "He carried you because he loved you. Both things are true.",
        e: (child) => reply(low(child, 4) ? "That’s worse." : "No, it isn’t.", "hurt", [0, -1, 0, 0, -1], 7),
      },
      {
        t: "You won’t see him again.",
        e: (child) =>
          reply("I know what that means.", low(child, 1) ? "hurt" : "pleased", [-1, 1, 0, 0, 0], -2),
      },
    ],
  },
];

function reply(say, mood, traits, love = 0, extra) {
  return {
    say,
    mood,
    d: traits,
    love,
    x: extra,
  };
}

function low(child, trait) {
  return child.tr[trait] <= 1;
}
