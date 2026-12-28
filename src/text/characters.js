// The kinds of people who turn up at court and in the cities. Who gets which job is chance, so a high priest can be
// devout, or slimy and only after gold.

// cares: see text/feelings.js. honest and greed: the lowest and highest this kind of person rolls, from 0 to 1.
// hello: what they say the first time they stand in front of the king.
export const CHARACTERS = {
  believer: {
    cares: { gods: 3, old: 1, truth: 1 },
    honest: [0.5, 1],
    greed: [0, 0.4],
    hello:
      "I asked the god whether I should come to you, Pharaoh, and he said that I should. I’ll ask him again whenever you give me something hard to do, so I hope you won’t mind if I’m sometimes a day late with an answer.",
  },
  slimy: {
    cares: { wealth: 3, truth: -1, justice: -1 },
    honest: [0, 0.3],
    greed: [0.7, 1],
    hello:
      "I’ve never stood in such a beautiful room, Pharaoh. My father told me that the doors here were covered with real gold, and I said that he was making it up. I want you to know that whatever you need from me, I’m sure that we can come to an arrangement.",
  },
  soldier: {
    cares: { soldiers: 3, truth: 1, justice: 1 },
    honest: [0.4, 0.9],
    greed: [0.2, 0.7],
    hello:
      "I’ve been in four battles, Pharaoh, and we only won one of them, so I know a good deal about what goes wrong. If you tell me where I’m to stand and who I answer to, I’ll begin today.",
  },
  kind: {
    cares: { mercy: 3, bread: 2 },
    honest: [0.5, 1],
    greed: [0, 0.4],
    hello:
      "There was a boy at your gate with no shoes, Pharaoh, and the stones there are hot by noon, so I gave him mine. I’m sorry to come before you with bare feet. I’d meant to arrive looking better than this.",
  },
  oldfashioned: {
    cares: { old: 3, gods: 1, justice: -1 },
    honest: [0.4, 0.9],
    greed: [0.3, 0.7],
    hello:
      "My family has done this work for nine generations, Pharaoh, and each of us was taught it by the one before. I mean to do it as I was shown, and if you’d like it done differently, I’d ask you to tell me why.",
  },
  fair: {
    cares: { justice: 3, truth: 2 },
    honest: [0.7, 1],
    greed: [0, 0.3],
    hello:
      "I should tell you before I begin that there will be days when I say no to you, Pharaoh. I lost my last post for it. I thought that you ought to know that now, while it’s still easy to choose somebody else.",
  },
  climber: {
    cares: { wealth: 2, soldiers: 1, old: -1 },
    honest: [0.1, 0.5],
    greed: [0.6, 1],
    hello:
      "I’m grateful for this, Pharaoh, and you’ll find that I work hard. I started out carrying ink for a man who carried ink, so I know how to wait, but I’d be lying if I told you that I meant to stop here.",
  },
  homebody: {
    cares: { kin: 3, bread: 1, mercy: 1 },
    honest: [0.4, 0.9],
    greed: [0.3, 0.7],
    hello:
      "I have seven children, Pharaoh, and my wife’s mother lives with us as well. I’ll work late whenever you ask me to, but if one of them is ill I’ll have to go home, and I’d rather that you heard it from me now.",
  },
};

// What a job adds to whoever holds it.
export const JOB_CARES = {
  priest: { gods: 1 },
  general: { soldiers: 1 },
  governor: { wealth: 1 },
  queen: { kin: 2 },
};

// What the spy adds about the thing someone cares about most.
export const AFTER = {
  bread:
    "What that one can’t bear is to see people go hungry. If you give bread to the poor, you’ll have a friend there for a year.",
  gods: "That one prays at night when there’s nobody there to be impressed by it, so I take it to be real.",
  truth:
    "That one can’t bear to be lied to, even about small things, and remembers each time that it happens.",
  justice:
    "That one keeps an account of who has been treated unjustly and by whom, so I’d be careful to be seen to be fair.",
  mercy: "That one can’t watch anybody being punished, and goes home early on the days when it’s done.",
  soldiers: "That one spends the evenings with the soldiers, and knows most of them by their fathers’ names.",
  wealth: "That one cares about gold a good deal more than anything that was said to me about duty.",
  old: "That one wants everything to be done as it was in the grandfathers’ time, and takes any change as an insult to them.",
  kin: "That one thinks about family before anything else, so whatever you do to one of them, you do to all of them.",
};

// What people say when they are sent away.
export const PARTING = {
  dismiss: [
    "I see. I had some letters from the Delta to show you today, and I suppose that somebody else will have to answer them now. Who should I give them to?",
    "Then I’ll go, Pharaoh. I’d like to take my chair with me, if you’ll allow it, because I brought it here from my father’s house and it isn’t on the palace list.",
    "I’ll go, since you order it. But I’d ask you to have it written down that I left everything in order, because whoever comes after me will certainly tell you that I didn’t.",
  ],
  exile: [
    "Out of Egypt? I’m not young, Pharaoh, and if I die among strangers, who will bury me properly and say the words over me? I’d ask you to think about that, even if you don’t change your mind.",
    "How far away do I have to go, Pharaoh? I have a cousin in Byblos who trades in cedar, and he might take me in, if he hasn’t heard about this before I get there.",
    "I’ll go. I would like to write to you now and then to tell you that I’m alive, and you needn’t answer. I only want somebody in Egypt to know where I am.",
  ],
  execute: [
    "Then will you see that somebody feeds my cat? She won’t come to strangers, so they’ll have to leave the food by the door and go away again.",
    "If I’ve done something wrong, Pharaoh, then tell me what it was, and I’ll swear before any god you choose that I’ll never do it again. I have children who are expecting me at supper.",
    "Then I ask one thing of you. When it’s done, have somebody say my name aloud, so that I’m not lost altogether.",
  ],
};

export const DEATHS = [
  " went to bed after supper last night, Pharaoh, and seemed quite well, and asked to be woken early. When the servant went in at dawn, there was nobody to wake.",
  " died this morning, Pharaoh. We had all been sent for in the night, so the family was there, and it was peaceful at the end.",
  " died in the night, Pharaoh. We’d heard that cough all winter, until we stopped noticing it, and I’m ashamed to say that nobody sent for the doctor.",
];
