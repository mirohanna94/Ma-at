// A child the pharaoh shared bread with on a visit comes to court years later, as a successful trader. Yousef wrote the
// first speech, and it is kept close to those words.
export const BREAD = {
  looking:
    "Is that what pharaohs eat? I thought that it would be gold, or that it would have gold on it at least. My mother says that I’m not to ask anybody for food, so I’m not asking. I’m only looking at it.",
  ask: "What are you going to be when you’re grown?",
  dream:
    "I’m going to go past the end of the river and see what’s there. Everybody laughs when I say so. My uncle says that there’s only more river.",
  share: "Share your bread with {name}.",
  shared:
    "It’s the same as ours! It’s exactly the same bread! Nobody is going to believe me, so I’m keeping this piece, and then they’ll have to.",
  refuse: "It’s time that you went home.",
  refused: "Yes, Pharaoh. I was only looking.",
};

export const RETURN =
  "Great Pharaoh, {you} visited my town in my youth, and shared bread with me. After that, I knew that I would do great things. I wanted to repay it to you, with tribute from my recent journey, as I return home to {city}.";

// {you} is one of these, depending on who was pharaoh then. After that, {You} is You, He or She.
export const WHO_CAME = {
  self: "you",
  father: "your father before you",
  mother: "your mother before you",
  other: "the pharaoh {name}",
};

export const REMEMBERED = {
  t: "What do you remember of it?",
  dream:
    "I was asked what I was going to be when I was grown, and I said that I wanted to see what was past the end of the river. Everybody else had always laughed at that. {You} didn’t laugh. So when I was old enough I went, and it turns out that there’s a sea, and that they’ll pay a very good price for linen on the other side of it.",
  silent:
    "Not a word was said to me, Pharaoh. {You} broke the bread in two and gave me the larger piece, as if there were nothing strange in it. I’ve been cheated in eleven harbours since then, and I’ve always known that people could be better than that, because I’d seen it.",
};
export const DID = { self: "You", he: "He", she: "She" };

export const JOURNEYS = [
  {
    gain: { gold: 3, wine: 2 },
    sub: "3 gold and 2 wine",
    text: "I’ve come from Byblos, Pharaoh, where the cedars grow right down to the water. I went with linen and dried fish, and I waited forty days for the prince there to agree on a price, and I think that he only agreed so that I’d stop sitting outside his gate. There’s wine from his own cellar on the boat, and there’s gold.",
  },
  {
    gain: { gold: 5 },
    sub: "5 gold",
    text: "I’ve come from Kush, Pharaoh, from beyond the third cataract. You have to carry the boat past the rocks there, and on the way home you have to carry it with the gold inside. My men have asked me to say that they carried your part of it as well.",
  },
  {
    gain: { wine: 4 },
    sub: "4 wine",
    text: "I’ve come from the oases, Pharaoh, eleven days across the sand with donkeys. They press a dark wine out there that nobody on the river has tasted. I lost two jars on the way, and the donkey that was carrying them walked very happily for the rest of the day.",
  },
];
export const WHERE_FROM = "Where has your journey taken you?";

export const ACCEPT = {
  t: "I accept it gladly. Eat with me tonight.",
  text: "I’d hoped that you would say that, Pharaoh, and I’ve been afraid of it as well, because I don’t know how to eat in a palace. I did bring my own bread, in case. There’s enough of it for two.",
};
export const GIVE_BACK = {
  t: "Take it home, and use it for the children there.",
  text: "All of it? ... Then I’ll tell them where it came from, Pharaoh. There’s a little girl in my street who takes my scales apart to see why they’re honest, and I’ve been wondering who would do for her what was done for me.",
};
