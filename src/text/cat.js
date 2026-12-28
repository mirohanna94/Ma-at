// The palace cat. {cat} is its name, {child} whose it is, {dish} something on the king's plate.

export const CAT_NAMES = ["Miu", "Nedjem", "Bread", "Grandfather", "Sandal", "Onion"];

export const DISHES = ["fish", "duck", "beef", "goat cheese"];

export const FOLLOWED_ME =
  "It followed me home. It did. All the way from the harbour, in my arms. Its name’s {cat}. It’s already got a name, so you can’t send it back.";
export const CAT_STAYS = "{cat} says thank you. {cat} doesn’t say it out loud. You have to look at the tail.";
export const CAT_IN_KITCHEN =
  "That’s where the food is! {cat}, listen, you’re going to live where the food is!";
export const NO_CAT = "But I already told it yes.";

// Small sights around the palace.
export const LOVES = [
  "{cat} the cat stole a whole piece of {dish} off your plate and looked you in the eye.",
  "Somebody left {dish} out. {cat} the cat found it first, and can’t walk.",
  "{cat} the cat sat outside the kitchen all day. There was {dish}.",
];
export const HATES = [
  "{child} offered {cat} the cat some {dish}. {cat} buried it under a cushion.",
  "{cat} the cat smelled the {dish} and left the room, as usual.",
  "There was {dish} at supper. {cat} the cat sat with its back to it.",
];
export const JUST_A_CAT = [
  "{cat} the cat slept on the tax records. The vizier worked around it.",
  "{cat} the cat brought you half a mouse. You’re not sure who got the rest.",
  "{cat} the cat has decided that the throne is warm.",
];

// How each kind of child takes the death. q: what they say. The three answers are the truth, a comfort, and being told to
// be strong: r is what they say back, tr how it changes them (see docs/STATE.md), love how they feel about it, and book
// what the scribe writes.
export const GRIEF = {
  doubting: {
    q: "The priest says {cat} is in the Field of Reeds. I asked if he’d been there. He hasn’t. I asked if he knew anybody who had.",
    truth: {
      r: "Nobody knows. ... You’re the first person who’s said that. I think I like it better.",
      tr: [0, 0, 1],
      love: 8,
      book: "Asked where the cat went, was told that nobody knows, and never stopped asking.",
    },
    comfort: {
      r: "You said that very quickly.",
      tr: [0, 0, 1, 0, 1],
      love: -3,
      book: "Was told the cat was in the Field of Reeds, and didn’t believe it.",
    },
    strong: {
      r: "I’m not crying. I’m asking.",
      tr: [0, 0, 0, 0, 1],
      love: -5,
      book: "The cat died. Asked one question about it, and then no more.",
    },
  },
  devout: {
    q: "I’ve packed for {cat}. There’s a mouse, and some string, and I wrote the spell on a bit of pot. Will Anubis mind that it’s a cat?",
    truth: {
      r: "Don’t say that. {cat} might hear you.",
      tr: [0, 0, 1],
      love: -4,
      book: "Packed for the dead cat’s journey, and was told that nobody knows if there is one.",
    },
    comfort: {
      r: "Then I’ll do it properly. Hold the string.",
      tr: [0, 0, -1],
      love: 9,
      book: "Buried the cat with a mouse, some string and the right spell.",
    },
    strong: {
      r: "I was. I was being strong and packing.",
      tr: [0, 0, 0, 0, 1],
      love: -5,
      book: "Packed for the dead cat’s journey alone.",
    },
  },
  guarded: {
    q: "The cat’s dead. I’ve got lessons.",
    truth: {
      r: "I know. ... Can I sit here for a bit? You don’t have to talk.",
      tr: [0, 0, 0, 0, -1],
      love: 9,
      book: "Said nothing about the cat, and sat with the pharaoh until dark.",
    },
    comfort: {
      r: "If you say so.",
      tr: [0, 0, 0, 0, 0],
      love: 1,
      book: "Said nothing about the cat.",
    },
    strong: {
      r: "I am. That’s why I’ve got lessons.",
      tr: [0, 1, 0, 0, 1],
      love: -4,
      book: "The cat died, and lessons went on. Everyone remarked on how well it was taken.",
    },
  },
  timid: {
    q: "{cat} was fine yesterday. You’re fine today. ... Are you going to be fine tomorrow?",
    truth: {
      r: "But not soon. Say not soon. ... All right. I’m going to check on you, though.",
      tr: [-1],
      love: 7,
      book: "Learned from a cat that pharaohs die too, and checked on the pharaoh every night after.",
    },
    comfort: {
      r: "Is there room there? For all of us? All right. All right.",
      tr: [0, 0, -1],
      love: 7,
      book: "Slept with a lamp lit for a month after the cat died.",
    },
    strong: {
      r: "I’m trying. It keeps coming up.",
      tr: [1],
      love: -6,
      book: "Was told to be strong about the cat, and has been afraid of the dark since.",
    },
  },
  harsh: {
    q: "Somebody should have been watching {cat}. Who was watching? They should be sorry. I want them to be sorry.",
    truth: {
      r: "Nobody? Then who do I hit? ... That’s stupid. That’s a stupid way to do it.",
      tr: [0, -1],
      love: 5,
      book: "Wanted somebody punished for the cat, and learned that there was nobody.",
    },
    comfort: {
      r: "Good. I hope it’s got claws there.",
      tr: [0],
      love: 3,
      book: "Hoped aloud that the dead cat still had its claws.",
    },
    strong: {
      r: "I am strong. Ask the boy who feeds it.",
      tr: [0, 1],
      love: -1,
      book: "Blamed the kitchen boy for the cat, and hit him.",
    },
  },
  gentle: {
    q: "{cat} won’t wake up. I moved the good cushion, and {cat} didn’t even get cross.",
    truth: {
      r: "Everyone? ... Then we should be nicer. We should all be a lot nicer.",
      tr: [0, -1, 0, -1],
      love: 7,
      book: "Learned from a cat that everyone dies, and was kinder after.",
    },
    comfort: {
      r: "With ducks? Slow ones? {cat} was never very fast.",
      tr: [0, 0, -1],
      love: 8,
      book: "Asked for slow ducks in the Field of Reeds, for the cat.",
    },
    strong: {
      r: "Oh. ... Did you stop? When it was your father?",
      tr: [0, 0, 0, 0, 1],
      love: -7,
      book: "Was told not to cry over the cat, and stopped where people could see.",
    },
  },
};

// What the king can say depends on who he is by now (see src/rules/nature.js). `say` is what the player picks. A child who asks about the gods has an
// answer of their own to it, in `replies`.
export const TRUTH = {
  faithful: {
    say: "Everything dies. I will too. Then Osiris opens the door, and we go in.",
    replies: {
      doubting: {
        r: "You’re really sure. ... I wish I was. Can I borrow it until I am?",
        tr: [0, 0, -1],
        love: 6,
        book: "Asked where the cat went, and borrowed the pharaoh’s faith until there was some to spare.",
      },
      devout: {
        r: "I knew it. I’ll leave the lid loose, then, so {cat} can get out.",
        tr: [0, 0, -1],
        love: 8,
        book: "Buried the cat with the lid loose, so that it could get out on the other side.",
      },
    },
  },
  unsure: {
    say: "Everything dies. I think there’s something after. Most days, I think so.",
    replies: {
      doubting: {
        r: "What do you think on the other days? ... No, tell me. I won’t tell the priest.",
        tr: [0, 0, 0, 0, -1],
        love: 9,
        book: "Heard that the pharaoh isn’t always sure about the gods, and kept it secret.",
      },
      devout: {
        r: "I’ll believe it for you on the other days.",
        tr: [0],
        love: 6,
        book: "Promised to believe in the gods on the days when the pharaoh couldn’t.",
      },
    },
  },
  doubting: {
    say: "Everything dies. Even pharaohs. Nobody knows what comes after.",
    replies: {},
  },
};

export const COMFORT = {
  faithful: { say: "You’ll see {cat} again in the Field of Reeds. There are ducks there." },
  unsure: { say: "They say {cat}’s in the Field of Reeds by now, chasing ducks." },
  doubting: {
    say: "The high priests would tell you that {cat}’s in the Field of Reeds, chasing ducks.",
    replies: {
      doubting: {
        r: "I know what they’d tell me. What would you tell me? ... Oh.",
        tr: [0, 0, 1],
        love: 5,
        book: "Asked where the cat went, and saw that the pharaoh didn’t know either.",
      },
      timid: {
        r: "Would they be right? ... You can just say yes.",
        tr: [0],
        love: 2,
        book: "Asked if the priests were right about the dead, and noticed how long the pharaoh took to answer.",
      },
    },
  },
};

export const STRONG = {
  harsh: { say: "Be strong. A pharaoh’s child doesn’t cry over a cat." },
  gentle: { say: "Can you be strong for me? Just until everyone’s gone." },
};

export const WHERE = "Where do we put {cat}?";
export const BURIED_LIKE_A_PRINCE =
  "A real coffin? With the name on? And a duck for the journey, only a stone one, so it lasts.";
export const BURIED_BY_WALL =
  "By the wall, where it’s warm. ... You dug it yourself. You’ve got mud on your crown.";
export const SERVANTS_DO_IT = "They won’t know which cushion.";
