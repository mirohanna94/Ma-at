// Words for a farming area that can't feed its own towns.
export const FARMLAND_LINES = {
  delta: {
    short:
      "The Delta hasn’t brought in enough to feed its own towns, Pharaoh. They’ve written from Bubastis to ask whether you’ll send grain down to them, and it’s an odd letter to get, because in most years they’re the ones who send it to us.",
    send: "Send grain down to the Delta.",
    sent: "The boats will be loaded by tomorrow night. I’ll send a scribe with them to see that it all arrives, and another one to watch the scribe.",
    refused:
      "Then I’ll write back and say that the store has none to spare. They’ll know that it isn’t true, because half of what’s in there came from them.",
    deed: "You let the towns of the Delta go hungry",
    news: "{number} people starved in the Delta.",
  },
  middle: {
    short:
      "The middle country is short, Pharaoh. The governor at Herakleopolis has counted every sack twice, and he says that there isn’t enough there to take his towns through to the next harvest unless you send some from the store.",
    send: "Send grain to the middle towns.",
    sent: "I’ll tell him today. He’ll want to count it again when it gets there, so I’ll make sure that the number on the jar is the right one.",
    refused:
      "I’ll tell him, Pharaoh. He asked me to say, if you refused, that he would like you to come and count them yourself. I think he meant the people.",
    deed: "You let the towns of the middle country go hungry",
    news: "{number} people starved in the middle country.",
  },
  thebes: {
    short:
      "The south can’t feed itself this year, Pharaoh. They’ve planted every strip they have between the river and the cliffs, and it hasn’t been enough, so Thebes and Aswan are asking for grain from your store before the river gets too low for the boats.",
    send: "Send grain up to the south.",
    sent: "It’ll go tomorrow, while there’s wind for it. The priests at Thebes will say that Amun sent it, and I suppose that somebody there will thank you as well.",
    refused:
      "Then I’ll keep the boats here. The last time that happened, the men who cut the tombs put down their tools and sat behind the temple until somebody fed them. I don’t think they’ve forgotten how it’s done.",
    deed: "You let the towns of the south go hungry",
    news: "{number} people starved in the south.",
  },
};
