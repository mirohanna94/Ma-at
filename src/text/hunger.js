// What is said in a hungry year: on the wall where you choose whose grain to take, straight after, and months later.
// In the order they stand on the wall.
export const WHO = {
  villages: "The villages",
  gods: "The gods’ tables",
  soldiers: "The soldiers and builders",
  palace: "Your own palace",
};

export const STORE = "The empty store";
export const basketMeans = (sacks) =>
  `One basket is about ${sacks.toLocaleString("en")} sacks of grain`;

// How the vizier begins. NO_SHIPS is added when the ships can't be paid for.
export const EMPTY =
  "The stores are swept clean, Pharaoh, and the next harvest is a long way off. Everybody on this wall still has some grain put by. Whatever the store is missing has to come from them, so take it from whoever you think can bear it.";
export const NO_SHIPS = "The grain ships want more gold than we have.";

// What he says as you take a basket: the first from somebody, more of them, and the last one they have.
export const TAKING = {
  villages: [
    "The villages have already eaten what they could spare, Pharaoh. If I take this one, then {dead} won’t live to see the harvest, and most of them will be very old or very young.",
    "It’ll be {dead} by now, Pharaoh, if I take that one as well. I’m only telling you because nobody will write it on the wall.",
    "There’s a village in the marshes that has already given twice, and I’d have to go back to it. It would come to {dead} in all, as far as I can tell.",
    "I’ve started to hear of families going down to the coast to look for work, Pharaoh, and of others who are too weak to go. That would be {dead}.",
    "That’s all that they have, Pharaoh. I’d expect {dead} to die, and I’d expect the ones who are left to remember it.",
  ],
  gods: [
    "I can send for it tonight, but the priests will stand in the doorway, and they’ll say that it’s the god’s bread and not yours.",
    "The morning offering will have to be done with half a loaf, Pharaoh. The people who sweep the temple eat what the god leaves, so they’ll feel it before he does.",
    "Then there’ll be nothing on the table at all when the doors are opened in the morning. I don’t know of a pharaoh who has done that and been spoken of kindly afterwards.",
  ],
  soldiers: [
    "They’ll grumble, and the commander will grumble for them. They can still work on it, although I wouldn’t ask them to carry much.",
    "The drill will have to stop, Pharaoh, because men faint when they stand in the sun without breakfast. The builders will put down their ropes too.",
    "Then neither of them has anything. You’d be asking hungry men with spears to guard a storehouse, and I’d like you to think about that for a moment.",
  ],
  palace: [
    "From your own kitchen? It can be done, Pharaoh. The cook will tell her sister about it, and by the end of the month everybody will have heard that you went without.",
    "Then there’s nothing left for your table but onions and what the gardeners can find. Your family will feel it, and so will everybody who cooks and sweeps for you.",
  ],
};
export const GIVING_BACK =
  "I’ll have it carried back to them, Pharaoh. Then it has to come from somebody else.";
export const FULL =
  "That’s everything that the store was missing, Pharaoh. If you’re sure of it, then I’ll have it carved.";
export const TOO_MANY =
  "The store has all that it was missing, Pharaoh. If you’d rather take it from them, then give a basket back to somebody first.";

// What he says when it is done. The worst hit is spoken of first, and you can ask about the others.
export const DONE = {
  villages:
    "They brought it in before dark. At one house a woman had already filled the basket and was sitting beside it when we came, so that we wouldn’t have to go in and see how little was behind her.",
  gods: "The priests sealed the doors behind us when we left, Pharaoh, and I heard them do it. The youngest of them had carried the baskets out to us himself, and he was crying, although I think that he was angrier than he was sad.",
  soldiers:
    "The builders have put down their tools, Pharaoh, and gone to sit in the shade behind the temple. The soldiers handed over their grain in good order, and they counted it out loud while they did it, so that everybody would know how much it was.",
  palace:
    "Your own kitchen was the first to give, Pharaoh, and I saw to it that the baskets went out through the front gate in daylight. People stopped to look. An old man asked me whose it was, and when I told him he took hold of the basket and helped to carry it.",
};

export const ASK = {
  villages: [
    "How many will we lose in the villages?",
    "I think {dead}, Pharaoh. I won’t write the number down unless you order me to, but I’ve asked for their names, because you may want them one day, and nobody will be able to tell you if I don’t ask now.",
    "hurt",
  ],
  gods: [
    "What did the priests say to you?",
    "They asked me who’d be hungry next year, when the god had forgotten us. I said that people were hungry this year, and that was all either of us could think of to say.",
    "afraid",
  ],
  soldiers: [
    "Will the soldiers hold?",
    "They’ll hold while they can see that their captains are hungry as well. I looked into the captains’ tent on my way out, Pharaoh, and there wasn’t any food in it, so I think that we have until the harvest.",
    "calm",
  ],
  palace: [
    "How is my own house taking it?",
    "The cook has made something out of lentils, and she’s asked me not to tell you what else is in it. Nobody has complained in front of me, although it did go very quiet when I came in.",
    "calm",
  ],
  notPalace: [
    "Does anybody ask what I’m eating?",
    "They do, Pharaoh. They can smell the kitchen from the road when the wind is in the north. I told them that you’d hardly touched your food, and I hope that it was true.",
    "afraid",
  ],
};
export const LET_IT_STAND = "Then let it stand, and wake me if anything changes.";

// How it is remembered.
export const DEEDS = {
  villages: "You kept the stores and cut the villages’ bread",
  gods: "You took the bread off the gods’ tables",
  soldiers: "You let the soldiers and builders go hungry",
  palace: "You went hungry with everybody else",
  notPalace: "You took other people’s bread and kept your own",
};

// Months later.
export const LATER = {
  villagesShared:
    "I’m from one of the villages that you took the grain from, Pharaoh. My father died of it. He used to say that he didn’t mind, because he’d heard that the baskets had gone out of your own gate too, and I’ve walked here because I want to know whether that was true or whether somebody only told him so.",
  villagesAlone:
    "I’m from one of the villages that you took the grain from, Pharaoh. My father died of it, and my brother’s little girl. We could see the smoke from your kitchen on the way here, and I’ve been wondering for two days what I’d say to you, and now I’m standing here I find that I only want to know who chose us.",
  gods: "I’ve kept the god’s house since I was a boy, Pharaoh, and this was the first year in which I opened the doors in the morning with nothing in my hands. I told him why. I’ve come because people have begun to ask me whether he’s still there, and I’d like to be able to tell them that you’ve asked the same thing.",
  soldiers:
    "The men are eating again, Pharaoh, and I can’t say that they’ve forgotten. Eleven of them went home in the hungry months and didn’t ask me first. Nine have come back by themselves. They’re sitting outside with their hands on their heads, because they expect to be beaten, and I said that I’d ask you.",
  palace:
    "There’s something that I thought you should hear, Pharaoh. A woman at the market was selling onions this morning and she called them the pharaoh’s dinner, and everybody laughed, but it wasn’t unkind. One of them asked me whether you’d got any thinner.",
  seed: "You gave us seed when I came to you in the hungry year, Pharaoh. This is the first loaf from it. My mother baked it, and she’s told me to stand here until I’ve seen you eat some, because she says that a pharaoh who doesn’t get a proper breakfast makes bad decisions.",
};
