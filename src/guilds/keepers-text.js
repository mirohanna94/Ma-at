// Words for the keepers of the dead when something goes wrong.
export const ROBBED = {
  role: "A keeper of the dead",
  open: "I’ve been trying to find a good way to say this since I left {city}, Pharaoh, and there isn’t one. Somebody has been into a tomb. It wasn’t a stranger. The knots had been tied again afterwards, and tied properly, and nobody but us can do that. It was {thief}. I taught him that knot when he was ten.",
  asks: [
    {
      t: "Whose tomb was it?",
      text: "A grain merchant’s, Pharaoh, from my grandfather’s time. He isn’t anybody whom you’d know. I don’t think that it makes a difference, and I can see that you don’t either. There was a collar on him, and three rings, and {thief} took those and left the gold on his face. He says that he couldn’t touch the face.",
    },
    {
      t: "Why did he do it?",
      text: "Because there was a tomb full of gold behind him and an empty pot in front of him, Pharaoh, every day for a year. I’m not excusing him. But I went without as well, all of us did, and we all walked past that door in the evenings. He’s the one who went in.",
    },
  ],
  bring: "Bring him to me.",
  quiet: "Put it all back, and don’t speak of it.",
  quietAnswer:
    "The rings are gone, Pharaoh, so there isn’t much to put back. I’ll shut the door again and I’ll say nothing. But the others know, and they’ll look at me every morning to see whether anybody minded.",
  thief:
    "I won’t say that it wasn’t me, Pharaoh. I asked him first. I stood there in the dark and I explained it to him, and I said that I’d put it back when the linen came, and that he’d have done the same. I don’t suppose that he heard me. My little girl’s well again. I thought that you should know what it was spent on.",
  mercy: "Go back to your work, and look after that tomb for the rest of your life.",
  mercyAnswer:
    "I will, Pharaoh. I’ll take him bread every day, and I’ll start with my own. I don’t know what I’ll say to him when it’s my turn and I meet him there. I’ve got some years to think about it, now.",
  punish: "He robbed the dead. He’ll be punished as the law says.",
  punishAnswer:
    "Yes, Pharaoh. I brought him here, so I knew that you might say it. When it’s done I’ll wrap him myself, and I’ll use the good linen, if somebody can find me any.",
  gold: "Where is what’s left of the gold? Bring that to the palace.",
  goldAnswer:
    "He gave it back to me, Pharaoh, and I brought it here so that you could tell me to return it. I didn’t expect to be going home without it. You’ll have to forgive me if I don’t say anything more.",
  later: {
    spared: {
      open: "I said that I’d tell you how {thief} got on, Pharaoh. He’s there every morning before the sun is, with his bread. He talks to the man. The boys used to laugh at it, and then one of them went in and sat down with him. They’ve found out who the merchant’s family are, and there’s a great-granddaughter in the next town who never knew where he was buried. She’d like to thank somebody. She doesn’t know the rest of it.",
      yes: "Tell her the truth, and let her thank him anyway.",
      yesAnswer:
        "I thought that you’d want it kept quiet, Pharaoh. No, you’re right. She’ll be angry for a day. I’ve met her, and I don’t think that it’ll be longer than that.",
      no: "Let her thank him, and leave the rest out.",
      noAnswer:
        "Then he’ll have to stand there and be thanked, Pharaoh. I’m not sure that it isn’t the harder of the two.",
    },
    punished: {
      open: "It’s about {thief}, Pharaoh, or it’s about his wife. She’s come to work with us. Nobody asked her to. She ties the knots better than he did, and she doesn’t speak to anybody. The others want to know whether his daughter may learn the trade as well, because there’s a rule about the children of thieves, and none of us can remember who made it.",
      yes: "Let her learn it. She didn’t rob anybody.",
      yesAnswer:
        "I’ll tell them that the rule’s been forgotten, Pharaoh, by somebody who’s allowed to forget it.",
      no: "The rule was made for a reason.",
      noAnswer:
        "I’m sure that it was, Pharaoh. I’ll have to be the one who tells her, and I’ll have to think of what the reason is.",
    },
  },
};

export const PRIEST = {
  role: "New priest at {city}",
  open: "{city} prays to {god} now, Pharaoh, and I’ve been glad to see it. But when somebody dies, it’s still the old keepers who come to the door, and they still say the old words over them, because they’ve never learned any others. I’ve got people of my own who could do it. They’re young, and they aren’t as good with the linen yet. They’d say the right name, though.",
  asks: [
    {
      t: "What do the families want?",
      text: "The young ones ask for {god}, Pharaoh, and the old ones ask for whoever did it for their mothers. I sat with a man last week who wanted both. He was dying, so I didn’t argue with him.",
    },
    {
      t: "What would happen to the old keepers?",
      text: "I’d keep any who’ll learn the new words, Pharaoh. About half of them, I think. The others would be too proud, and I wouldn’t force them. I don’t want anybody saying a god’s name as if it tasted of something.",
    },
  ],
  his: "Then let your own people do it.",
  hisAnswer:
    "Thank you, Pharaoh. I’ll tell the old ones myself. They ought to hear it from the person who wanted it.",
  old: "The old keepers stay. The dead don’t need new words.",
  oldAnswer:
    "Perhaps they don’t, Pharaoh. I was thinking of the living. I’ll go on standing beside the old people while they do it, and I’ll say the other name quietly.",
  both: "Let the old hands do the work, and pay your people to say the words.",
  bothAnswer:
    "Two sets of people at every grave, Pharaoh? The poor have never been so well attended. I think that {god} would laugh. I’ll try it.",
  away: {
    open: "Half of us were sent home, Pharaoh, and I haven’t come to complain about that. I’ve come because of a woman who was buried last week. The young ones did it. They said everything beautifully, and then the wrapping came loose while they were carrying her, in front of her sons. Those of us who’d been sent home were standing in the crowd. We had to stand there.",
    back: "Come back, and teach them the knots.",
    backAnswer:
      "We’ll teach them the knots, Pharaoh, and they can teach us the words. I said that to the others on the way here, and I was told that I was dreaming.",
    no: "They’ll learn. Everybody has to begin.",
    noAnswer: "Yes, Pharaoh. I only wish that they could begin on somebody who wasn’t anybody’s mother.",
  },
};
