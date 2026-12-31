// The first morning of a new game. The player looks around Egypt until they go to the palace. There the vizier has the season's
// work written out already, and before it's sealed somebody else comes in who wants it done differently.
// {people} and {more} are two groups, for example "the farmers of Edfu". {goes} is the work that they'd be sent to.

export const WAITING = {
  vizier: "Your vizier is waiting for you at the palace with the season’s orders.",
  seal: "The season’s orders are still waiting for your seal.",
  noBoat: "Your vizier is expecting you at the palace",
  palace: "Your palace",
};

// ---------- the vizier ----------
export const VIZIER = {
  comes: {
    skipped:
      "I’m glad that you’ve come, Pharaoh. Your father and I sat in this room at the start of every season, and now it’s yours. Everybody who works for you is written down on these five scrolls. Each of those seals is a group of two hundred people, and none of them goes anywhere until your own seal is on the season’s work.",
    grewUp:
      "I’m glad that you’ve come, Pharaoh. The last time you sat here, your father was standing behind you, and I’m sorry that it’s only me today. They’re the same scrolls and the same seals, but from now on none of these people goes anywhere until your own seal is on the season’s work.",
  },
  whatNow: "What have you written on them?",
  plan: "Not very much, because whoever is sent away has to be fed, and I don’t want to open the season with an empty store. The guilds are at their own work already, and nobody has to tell them to be. Besides those, I’d send {people} to clear the canals and leave everybody else at home. Clean canals carry the water further, so we’ll see the good of it at the harvest.",
  change: "And if I’d like it done differently?",
  howToChange:
    "Then you touch a seal, Pharaoh, and after that the work that you want for those people, and the scribe writes it down. If you’d like to know why I’ve put somebody somewhere, just ask me. I won’t be offended.",
  sounds: "That sounds sensible.",
  leaves:
    "Then it only needs your seal, and you don’t need me for that. You must have other matters to attend to, Pharaoh. Half of the court has been standing in the hall since sunrise, and all of them would like to be the first to talk to you.",
  goodbye: "Tell them I’m coming.",
};

// ---------- somebody else ----------
export const RIVALS = {
  general: {
    place: "barracks",
    asks: "Forgive me for walking in, Pharaoh, but I’ve heard what you’re about to put your seal on. Every camp in Libya knows by now that the old pharaoh is dead, and I haven’t got enough men to stand at all the doors of this palace. Don’t send {people} to dig mud. Give them to me, and {more} as well, and they’ll know how to hold a spear before the river goes down.",
    question: "What happens to the canals, then?",
    answer:
      "They’ll fill up a little, and next year somebody will have to dig for longer. I won’t pretend that it costs nothing. But my captains are waiting to see whom you listen to first, Pharaoh, and I’d like to be able to tell them that it was us.",
    yes: "Thank you, Pharaoh. I’ll tell the captains myself, before the vizier hears of it.",
    no: "As you wish, Pharaoh. I’ll tell the captains that the mud came first. They’ll laugh about it tonight, and tomorrow I’ll have to think of something else to say to them.",
  },
  priest: {
    place: "quarry",
    asks: "Before you press that down, Pharaoh, would you spare a thought for the god? One corner of Amun’s storehouse has been standing on a ship’s mast since last winter, because there isn’t a block of stone left to put under it. If {people} went to Aswan instead of into the mud, and {more} went with them, then there’d be enough for the god, and for whatever you mean to build yourself.",
    question: "Couldn’t it wait until the canals are clean?",
    answer:
      "It could, Pharaoh, and it has waited for your father as well. The river rises because the god allows it, so I’d have thought of him before I thought of the canals. And people look at that mast whenever they bring an offering, and they ask us whether the palace has forgotten where we are.",
    yes: "Then your name will be spoken at the offering tomorrow morning, Pharaoh, and I’ll see to it that they don’t mumble.",
    no: "Then the mast will have to hold for a while longer, Pharaoh. I’ll explain to the god that you had a great deal to think about this morning. It’s the others that I’m less sure about.",
  },
  governor: {
    place: "mine",
    asks: "Great lord, I’m so relieved that I’ve caught you in time. He’s sending people out to shovel mud, when there’s gold lying in the desert and hardly anything in your treasury. Send {people} to the mine instead, and {more} along with them. The governors would be glad to lend you the donkeys.",
    question: "What do the governors get for their donkeys?",
    answer:
      "A little of whatever comes home on them, great lord, as we always have. I’d sooner that you heard it from me than from your vizier, who’ll also tell you that it’s hot out there, and that it isn’t a kind place to work. Both of those things are true. But you won’t find any gold in a canal.",
    yes: "You won’t be sorry, great lord. The donkeys will be at the gate by this evening, and I’ll make sure that everybody knows whose idea it was.",
    no: "Of course, great lord. It’s your seal. I only hope that nobody asks me at dinner what your treasury is for, because I wouldn’t know where to look.",
  },
};
export const ANSWERS = {
  yes: "Send them where you want them.",
  no: "No. We’ll do what the vizier wrote.",
};
export const DEEDS = {
  general: {
    yes: "You gave the army its men on your first morning",
    no: "You kept the army waiting on your first morning",
  },
  priest: {
    yes: "You sent for the god’s stone on your first morning",
    no: "You left the god’s storehouse standing on a mast",
  },
  governor: {
    yes: "You listened to the governors on your first morning",
    no: "You turned the governors away on your first morning",
  },
};

// ---------- months later ----------
// Whoever didn't get their way hasn't forgotten it. `asks` are questions, and `opts` are how it ends.
export const REMEMBERS = {
  vizier: {
    general:
      "I walked along the canals this week, Pharaoh, as I do every year. At every place where somebody ought to have been digging, I thought of the spears that they’re holding instead. It was your decision, and I’ve told everybody that it was a good one. But the commander has been to my room twice since then, and he doesn’t ask me any more. He tells me what he’s going to ask you.",
    priest:
      "I walked along the canals this week, Pharaoh, as I do every year, and I had to climb over the mud in more places than I’d like. It was your decision, and I’ve told everybody that it was a good one. But the high priest has started to send me his wishes in writing, and at the bottom of each one it says that you’ve already agreed.",
    governor:
      "I walked along the canals this week, Pharaoh, as I do every year, and there’s a great deal of mud in them. It was your decision, and I’ve told everybody that it was a good one. But the governors gave a dinner about it, and I’m told that somebody stood up and did me, with the walk and the voice, explaining what a canal is for.",
  },
  general:
    "My captains have a name for the people who went to the canals on your first morning, Pharaoh, and I won’t repeat it in front of the scribes. They’re good men, and they’ll do as they’re told. But they asked for company and they were told that there wasn’t any, and it comes up again whenever somebody opens a jar. What would you like me to say to them?",
  priest:
    "The corner of the storehouse came down in the night, Pharaoh. There was nobody under it, thanks to the god, but there were forty jars of oil. I said nothing at the time about the stone, and I wouldn’t have said anything now. But you’ll hear of it from somebody else by this evening, and they’ll tell you that I’d asked you for it on your very first morning.",
  governor:
    "I had dinner with some of the other governors, great lord, and one of them asked me what had become of our donkeys. I had to say that you’d preferred the mud. They were very polite about it. They’ve only decided to be a little careful with you for the time being, and I thought that you’d rather hear that from a friend.",
};
export const REPLIES = {
  vizier: {
    asks: {
      t: "What did the harvest lose by it?",
      text: "I couldn’t tell you to the sack, Pharaoh, and I’d be suspicious of anybody who said that they could. A little silt doesn’t ruin anybody. It’s the second and third year of it that people notice, so I’d like to have somebody on the banks before then.",
    },
    sorry: {
      t: "I should have told you myself.",
      text: "I’d have liked that, Pharaoh. I don’t mind being wrong, and I don’t mind being overruled, but I do like to be in the room for it. Let’s say no more about it.",
    },
    firm: {
      t: "I’ll listen to whomever I like.",
      text: "So you should, Pharaoh. I’ll go on writing down what I think is best, and you’ll go on doing what you think is best, and with any luck we’ll sometimes mean the same thing.",
    },
  },
  general: {
    asks: {
      t: "What do you say to them yourself?",
      text: "That a soldier who hasn’t eaten can’t hold anything up for very long, Pharaoh, and that somebody has to dig for the bread. They know that. But it isn’t the same when it comes from me, because they know that I asked you for the men.",
    },
    kind: {
      t: "Tell them that I chose the harvest because they eat it too.",
      text: "I’ll tell them that, Pharaoh. Half of them grew up beside a canal, so they’ll grumble, but they won’t be able to say that it’s wrong.",
    },
    cold: {
      t: "Tell them that it’s none of their business.",
      text: "I’ll find some other way to put it, Pharaoh, if you’ll allow me. They’d hear that for the rest of your life.",
    },
  },
  priest: {
    asks: {
      t: "Were you waiting for it to fall?",
      text: "I prayed every evening that it wouldn’t, Pharaoh. I’ll admit that when I heard the noise, the first thing I thought of was this conversation, and I’ve asked the god to forgive me for that.",
    },
    pay: {
      t: "I’ll pay for the oil.",
      sub: "Costs 1 gold",
      text: "That’s generous of you, Pharaoh. I’ll tell them that you offered it, and that I didn’t have to ask.",
    },
    cold: {
      t: "I’d make the same choice again.",
      text: "I believe you, Pharaoh. I’ll tell the others that you’d thought about it. It’ll sound better than what they’re saying now.",
    },
  },
  governor: {
    asks: {
      t: "Which of them said it?",
      text: "I’d really rather not say, great lord, because then nobody would talk in front of me again, and you’d hear even less than you do now. But it was somebody with a lot of donkeys.",
    },
    wine: {
      t: "Send them some of my wine, and my greetings.",
      sub: "Costs 1 wine",
      text: "What a good idea, great lord. It’s remarkable how much less careful people are after the second cup, and I’ll be sitting there with my ears open.",
    },
    cold: {
      t: "Let them be careful.",
      text: "I’ll pass that on, great lord. Not in those words, I think. I’ve got to have dinner with them again.",
    },
  },
};

// ---------- the sign for your seal, if you didn't grow up first ----------
export const SEAL_SIGNS = {
  text: "Before the crown, there’s one small thing. Nothing in this country happens until it carries your seal, and you haven’t got one yet. The seal cutter has drawn three signs that nobody is using, and he’d like to know which of them is you.",
  signs: [
    { glyph: "𓇋", n: "The reed" },
    { glyph: "𓈖", n: "The water" },
    { glyph: "𓏏", n: "The loaf" },
  ],
};
