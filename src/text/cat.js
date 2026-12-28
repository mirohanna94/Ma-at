// The palace cat. {cat} is its name, {child} whose it is, {dish} something on the king's plate.

export const CAT_NAMES = ["Miu", "Nedjem", "Bread", "Grandfather", "Sandal", "Onion"];

export const DISHES = ["fish", "duck", "beef", "goat cheese"];

export const FOLLOWED_ME =
  "It followed me home from the harbour. I carried it for some of the way, but only because it was tired. Its name is {cat}, and it knows its name already, so it would be cruel to send it back now.";
export const CAT_STAYS =
  "{cat} is really pleased. You can’t tell from the face, but if you look at the tail you can see it.";
export const CAT_IN_KITCHEN =
  "But that’s where all the food is! {cat}, listen to me, you’re going to live in the kitchen with the food!";
export const NO_CAT = "But I already promised it that it could stay, and it believed me.";
export const CAT_SENT_BACK =
  "I did. It walked with me as far as the gate, and then it sat down and watched me go back in without it.";

// Small sights around the palace.
export const LOVES = [
  "{cat} the cat stole a whole piece of {dish} from your plate at supper, and didn’t trouble to run away.",
  "Somebody left some {dish} out, and {cat} the cat found it first and has been lying in the shade ever since.",
  "{cat} the cat sat outside the kitchen all day, because there was {dish} inside it.",
];
export const HATES = [
  "{child} saved {cat} the cat some {dish} from supper, and it was found under a cushion the next day.",
  "{cat} the cat smelled the {dish} and left the room, as it does every time.",
  "There was {dish} at supper, so {cat} the cat sat with its back to the table until it was over.",
];
export const JUST_A_CAT = [
  "{cat} the cat went to sleep on the tax records, and the vizier did the rest of the accounts from memory.",
  "{cat} the cat brought you half a mouse this morning and laid it on your sandals.",
  "{cat} the cat slept on the throne all afternoon, and nobody liked to move it.",
];

// How each kind of child takes the death. q: what they say. The three answers are the truth, a comfort, and being told to
// be strong: r is what they say back, tr how it changes them (see docs/STATE.md), love how they feel about it, and book
// what the scribe writes. next names what you can say after that, from follow-ups.js.
export const GRIEF = {
  doubting: {
    q: "The priest told me that {cat} is in the Field of Reeds. I asked him if he’d ever been there, and he said no, so I asked him if he knew anybody who had been there and come back. He told me to go and find my tutor.",
    truth: {
      r: "Everybody else says that they know. You’re the first person who’s told me that you don’t. I think I like it better, even though it’s worse.",
      tr: [0, 0, 1],
      love: 8,
      book: "Asked where the cat went, was told that nobody knows, and never stopped asking.",
    },
    comfort: {
      r: "You said that very quickly, as if you’d got it ready before I came in.",
      tr: [0, 0, 1, 0, 1],
      love: -3,
      book: "Was told the cat was in the Field of Reeds, and didn’t believe it.",
    },
    strong: {
      r: "I’m not crying. I only asked you where it went, and you haven’t told me.",
      tr: [0, 0, 0, 0, 1],
      love: -5,
      book: "The cat died. Asked one question about it, and then no more.",
    },
  },
  devout: {
    q: "I’ve packed some things for {cat} to take. There’s a mouse, and some string, and I copied out the spell on a piece of broken pot, but I had to leave out the long words. Will Anubis mind that it’s for a cat?",
    truth: {
      r: "You shouldn’t say that in here, because {cat} might still be able to hear you.",
      tr: [0, 0, 1],
      love: -4,
      book: "Packed for the dead cat’s journey, and was told that nobody knows if there is one.",
    },
    comfort: {
      r: "Then I want to do it properly, with all the words, even the long ones. Will you hold the string while I tie it?",
      tr: [0, 0, -1],
      love: 9,
      book: "Buried the cat with a mouse, some string and the right spell.",
    },
    strong: {
      r: "I was being strong. I was being strong and packing at the same time.",
      tr: [0, 0, 0, 0, 1],
      love: -5,
      book: "Packed for the dead cat’s journey alone.",
    },
  },
  guarded: {
    q: "The cat’s dead. I thought that somebody should tell you, and I’ve told you now, so I’m going to my lessons.",
    truth: {
      r: "I know that. ... Could I sit here with you for a while? You don’t have to say anything.",
      tr: [0, 0, 0, 0, -1],
      love: 9,
      next: "catSittingTogether",
      book: "Said nothing about the cat, and sat with the pharaoh until dark.",
    },
    comfort: {
      r: "If you say so, then I suppose that it is.",
      tr: [0, 0, 0, 0, 0],
      love: 1,
      book: "Said nothing about the cat.",
    },
    strong: {
      r: "I am being strong. That’s why I’m going to my lessons.",
      tr: [0, 1, 0, 0, 1],
      love: -4,
      book: "The cat died, and lessons went on. Everyone remarked on how well it was taken.",
    },
  },
  timid: {
    q: "{cat} was perfectly all right yesterday, and ate all its supper, and then it died. You look all right today as well. Are you going to be all right tomorrow?",
    truth: {
      r: "But it won’t be soon, will it? I’d like you to say that it won’t be soon. ... All right. But I’m going to come and look at you at night, to make sure.",
      tr: [-1],
      love: 7,
      book: "Learned from a cat that pharaohs die too, and checked on the pharaoh every night after.",
    },
    comfort: {
      r: "Is there enough room there for all of us? You, and Mother, and the cat, and everybody who works here? Then I think it’s all right.",
      tr: [0, 0, -1],
      love: 7,
      book: "Slept with a lamp lit for a month after the cat died.",
    },
    strong: {
      r: "I’m trying to be. I stop, and then I think about the cushion, and it starts again.",
      tr: [1],
      love: -6,
      book: "Was told to be strong about the cat, and has been afraid of the dark since.",
    },
  },
  harsh: {
    q: "Somebody should have been watching {cat}, and nobody was. I want to know who was meant to be doing it, and I want them to be punished.",
    truth: {
      r: "But if it was nobody’s fault, then who am I supposed to be angry with? It’s a stupid way to arrange things.",
      tr: [0, -1],
      love: 5,
      next: "catNobodysFault",
      book: "Wanted somebody punished for the cat, and learned that there was nobody.",
    },
    comfort: {
      r: "Good. I hope that it’s still got its claws, because some of the things there have got teeth.",
      tr: [0],
      love: 3,
      book: "Hoped aloud that the dead cat still had its claws.",
    },
    strong: {
      r: "I am strong. You can ask the boy who was supposed to feed it.",
      tr: [0, 1],
      love: -1,
      book: "Blamed the kitchen boy for the cat, and hit him.",
    },
  },
  gentle: {
    q: "{cat} won’t wake up. I took the good cushion away to see, and {cat} didn’t even get cross with me.",
    truth: {
      r: "Does everybody? Then I think that we should all be a lot nicer to each other, because we don’t know how long we’ve got.",
      tr: [0, -1, 0, -1],
      love: 7,
      book: "Learned from a cat that everyone dies, and was kinder after.",
    },
    comfort: {
      r: "Are some of the ducks slow ones? {cat} was never very fast, and I wouldn’t want it to be hungry there.",
      tr: [0, 0, -1],
      love: 8,
      book: "Asked for slow ducks in the Field of Reeds, for the cat.",
    },
    strong: {
      r: "I’ll try. ... Did you manage to stop, when it was your father?",
      tr: [0, 0, 0, 0, 1],
      love: -7,
      next: "catFathersDeath",
      book: "Was told not to cry over the cat, and stopped where people could see.",
    },
  },
};

// What the king can say depends on who he is by now (see src/rules/nature.js). `say` is what the player picks. A child who asks about the gods has an
// answer of their own to it, in `replies`.
export const TRUTH = {
  faithful: {
    say: "Everything dies, and one day I will too. But then Osiris opens the door to us and we go in, and that isn’t the end.",
    replies: {
      doubting: {
        r: "You’re really sure about it, aren’t you? I’m not. Could I use yours until I’ve got some of my own?",
        tr: [0, 0, -1],
        love: 6,
        book: "Asked where the cat went, and borrowed the pharaoh’s faith until there was some to spare.",
      },
      devout: {
        r: "That’s what I thought. So I’m going to leave the lid loose, so that {cat} can push it open from the inside.",
        tr: [0, 0, -1],
        love: 8,
        book: "Buried the cat with the lid loose, so that it could get out on the other side.",
      },
    },
  },
  unsure: {
    say: "Everything dies. I believe that there’s something after it, though I’ll be honest with you, there are days when I’m not certain.",
    replies: {
      doubting: {
        r: "What do you think about on the days when you’re not certain? You can tell me, and I won’t say anything to the priest.",
        tr: [0, 0, 0, 0, -1],
        love: 9,
        next: "catUncertainDays",
        book: "Heard that the pharaoh isn’t always sure about the gods, and kept it secret.",
      },
      devout: {
        r: "Then I’ll believe it for you on those days, and you can have it back afterwards.",
        tr: [0],
        love: 6,
        book: "Promised to believe in the gods on the days when the pharaoh couldn’t.",
      },
    },
  },
  doubting: {
    say: "Everything dies, even pharaohs, and the truth is that nobody knows what comes after.",
    replies: {},
  },
};

export const COMFORT = {
  faithful: {
    say: "You’ll see {cat} again in the Field of Reeds, and there are more ducks there than any cat could catch.",
  },
  unsure: { say: "They say that {cat} is in the Field of Reeds by now, chasing the ducks." },
  doubting: {
    say: "The high priests would tell you that {cat} is in the Field of Reeds by now, chasing the ducks.",
    replies: {
      doubting: {
        r: "I know what they’d tell me, because I’ve already asked them. I wanted to know what you would tell me. ... You don’t know either, do you?",
        tr: [0, 0, 1],
        love: 5,
        book: "Asked where the cat went, and saw that the pharaoh didn’t know either.",
      },
      timid: {
        r: "And would they be right about it? You can just say yes, if you want to.",
        tr: [0],
        love: 2,
        next: "catPriestsRight",
        book: "Asked if the priests were right about the dead, and noticed how long the pharaoh took to answer.",
      },
    },
  },
};

export const STRONG = {
  harsh: { say: "You must be strong. A pharaoh’s child doesn’t cry over a cat." },
  gentle: { say: "Could you be strong for me, just until everybody else has gone?" },
};

export const WHERE = "Where should we put {cat}?";
export const BURIED_LIKE_A_PRINCE =
  "A real one, with a lid, and the name written on it? Then I want to put a duck in as well, but a stone one, so that it lasts.";
export const BURIED_BY_WALL =
  "Can it be by the wall where the sun comes first? {cat} would like it there. You’ve got mud all over your hands, and you didn’t call anybody to do it for you.";
export const SERVANTS_DO_IT = "But they won’t know which cushion to put in.";
