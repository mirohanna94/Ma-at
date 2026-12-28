// What people say about the gods, and how they swear. {S} is whoever is asked to swear, in any matter.
//
// The oath is the real one. People swore "as Amun endures and as the pharaoh endures", and named what should be done to
// them if they lied: a hundred blows, or being sent to Kush. A workman called Neferabu had it carved in stone that he had
// sworn falsely by Ptah, and that the god had made him "see darkness by day".

export const ASK = {
  believe: "{S}, what do you believe happens to somebody who lies to a god?",
  hold: "Then tell me again, {S}, as though the god were listening.",
  swear: "Take {S} to swear to it before the god.",
  made: "What did you make of {S}’s oath?",
  go: "Let {him:S} swear.",
  before: "Before you swear, {S}, do you believe that he hears you?",
  home: "That’s enough. You don’t have to say it.",
};

// By how devout they are, from very devout to very doubting. It sounds the same whether they're lying or not.
export const BELIEFS = [
  [
    "He hears it, my lord, and he remembers it for longer than you or I will. There was a man in our village who swore falsely by Ptah over a cup, and by the next new moon he couldn’t see his own hand. I used to take him his bread when I was small, and he told me about it every time.",
    "I think that he’s listening now, my lord. My mother taught us to leave a place for him on the bench, and I still do it when I’m alone in the house. I couldn’t tell you what he does to people who lie to him, because I’ve never dared to think it through to the end.",
  ],
  [
    "I was taught that he hears an oath, my lord, and I’ve no reason to think that they taught me wrongly. I don’t suppose that he listens to every word that we say in the street, but I’d be careful of what I said in front of his door.",
    "I believe that he’d know about it, my lord. I go to the festivals, and I give what I can. When my daughter was ill I asked him for help and she got better, so I’d feel that it was a poor way to thank him.",
  ],
  [
    "I’ve sometimes wondered about that, my lord. I’ve known people who lied and got fat on it, and I’ve known a good woman who lost four children. The priests say that it’s all put right afterwards, and I hope that they know more about it than I do.",
    "I say the prayers, my lord, because the neighbours would talk if I didn’t. If he’s listening then I hope he takes it kindly. But I couldn’t tell you that I’ve ever felt anybody listening.",
  ],
  [
    "I’ll be honest with you, my lord, since you’re asking me. I once watched the priests rehearse the festival, and I saw how the god is made to nod. I’ve found it hard to be afraid of him since then.",
    "I believe that he looks after pharaohs, my lord. I’ve never seen that he took much interest in people like us. When the water took my brother’s house I asked him about it every day for a month, and I’ve stopped asking.",
  ],
];

// Asked again, once they've said what they believe. `steady` is what an honest person says, and a good liar.
export const HOLDS = {
  breaks: ["I was going to say it again, my lord, and I find that I can’t."],
  dodges: [
    "I’ve told you already, my lord. I never did anything that he’d have reason to punish me for. If people have been saying otherwise, he’ll know what sort of people they are.",
    "He knows what’s in my heart, my lord, and I’m content to leave it with him. I don’t see that saying it twice would make it any plainer to him or to you.",
  ],
  steady: [
    "I’ll say it as often as you like, my lord, and I’ll use the same words. It’s what I told you before, and it’s what I’d tell him.",
    "What I said is so, my lord. If he’s listening, then he’ll have heard it the first time, but I don’t mind saying it to him again.",
  ],
  shakes: [
    "It’s what I said, my lord. At least I believe that it is. When you ask me like that, I begin to go through everything I’ve ever done, and I think of things that I’d forgotten, and I don’t know any more which of them you’re asking me about.",
  ],
  shrugs: [
    "I’d tell him just what I’ve told you, my lord, because it’s true. I don’t feel it any more strongly for having him in the room, if that’s what you were hoping to see.",
  ],
};

// The high priest, at the temple.
export const ARRIVE = [
  "They’re all here, Pharaoh, and I’ve had the doors opened so that the god can see out. {S} is to stand on that stone, and say what is so, and name what should be done to {him:S} if it isn’t. I tell everybody the same thing before they begin, which is that nobody has to.",
  "This is the place, Pharaoh. I’ve explained the words to {S}, and {he:S} has said them over to me once without the god’s name in them. When you’re ready, I’ll uncover the shrine, and then it will count.",
];

// What {S} does while the priest is talking, by how devout they are. It says nothing about who is lying.
export const WAITS = [
  "{He:S} took off {his:S} sandals at the gate, before anybody told {him:S} to.",
  "{He:S} bowed to the shrine as {he:S} came in, and has been standing very straight ever since.",
  "{He:S} has been looking at the paintings, and at the ceiling, and hardly at all at the shrine.",
  "{He:S} asked me whether it would take long.",
];

// {claim} is what they swear to.
export const SWEARS = {
  breaks: [
    "As Amun endures, and as the pharaoh endures. No, please cover him up again. I can’t say it in front of him.",
  ],
  dodges: [
    "As Amun endures, and as the pharaoh endures, nobody can say that they saw me do anything wrong. May I have a hundred blows if anybody can say so. That’s what I swear, and I think that it covers everything.",
  ],
  steady: [
    "As Amun endures, and as the pharaoh endures, whose power is worse than death, I swear that {claim}. If I’ve lied, may I be given a hundred blows and be sent to Kush, and may nobody bring me home.",
    "As Amun endures, and as the pharaoh endures, I swear that {claim}. If it’s found to be otherwise, let me be put to work in the quarries for as long as I live. I’ve said it, and I’ll stand by it.",
  ],
  shakes: [
    "As Amun endures, and as the pharaoh endures. I’m sorry, my lord, I’ve lost the words. May I begin again? As Amun endures, I swear that {claim}, and if I’ve lied then may I be sent to Kush. Is that right? I’ve been so afraid of saying it wrongly that I don’t know what I’ve said.",
  ],
  shrugs: [
    "As Amun endures, and as the pharaoh endures, I swear that {claim}, and I’ll take the hundred blows if I’m lying. It’s true, my lord, but it was just as true in your hall, and I don’t feel that it’s become any truer on the way here.",
  ],
};

// What the high priest thought of it.
export const MADE_OF = {
  dodges: [
    "I listened to the words, Pharaoh, and they weren’t the ones that I’d given {him:S}. I’ve known people to change them because they were nervous. I’ve also known people to change them because they’d thought about it for the whole of the walk here.",
  ],
  steady: [
    "I couldn’t fault it, Pharaoh. The voice was clear, and {he:S} looked at the shrine while {he:S} said it. For somebody who fears the god, that would be enough for me. You’d have to tell me whether {he:S} does.",
    "It was as good an oath as I’ve heard this year, Pharaoh. I’d only say that the worst man I ever knew had a very fine speaking voice. It depends on what {he:S} believes will happen afterwards.",
  ],
  shakes: [
    "I’ve seen guilty people shake like that, Pharaoh, but I’ve seen it more often in the ones who truly believe that he’s looking at them. Somebody who doesn’t mind lying to a god has nothing to be frightened of.",
  ],
  shrugs: [
    "I didn’t like the way that it was said, Pharaoh, and I’ll have a word with {him:S} about it. But if I wanted to deceive you, I believe that I’d have taken care to sound more devout than that.",
  ],
};

// Let off before the oath.
export const EXCUSED = {
  honest: [
    "I’d have said it, my lord. I’d been ready for it since we left the palace, and now I’m afraid that you’ll think I was glad to be stopped.",
  ],
  lying: ["Thank you, my lord. Thank you. I hadn’t expected you to be so kind about it. May we go back now?"],
};

// Before a judgement, when somebody has sworn and nothing has come out.
export const JUDGE_SWORN = [
  "{S} has sworn to it before the god, my lord. If you find against {him:S} now, you’ll be saying that {he:S} lied to Amun, and people will ask you how you know. That doesn’t mean that you’d be wrong.",
];

// What comes back months later.
export const OATH_ECHOES = {
  // They swore to the truth, and were punished for it.
  wronged: {
    months: [2, 6],
    who: "priest",
    mood: "hurt",
    text: "You’ll remember {S}, Pharaoh, who swore to you by Amun. It has come out since then that every word of it was true. Three people have refused to swear for me this month, because they say that it did {S} no good at all, and I haven’t known what to answer them.",
    opts: [
      {
        t: "Tell them that the oath was good, and that I was wrong.",
        did: "You said that {S} had sworn truly, and that you’d been wrong",
        tags: { truth: 2, gods: 2, justice: 1 },
        text: "I’ll say it at the gate of the temple, Pharaoh, on a day when it’s full. I’d like {S} to be standing next to me, and I’ll go myself to ask {him:S}.",
      },
      {
        t: "Anybody can say some words in front of a statue.",
        did: "You said that an oath to a god is only words",
        tags: { gods: -3, truth: -1 },
        text: "I’ll try to forget that you said that to me, Pharaoh. I’d ask you not to say it again where the younger priests can hear you.",
      },
    ],
  },
  // They swore falsely, and it was believed.
  falsely: {
    months: [3, 9],
    who: "S",
    mood: "afraid",
    text: "You won’t know me with this cloth over my eyes, my lord. I’m {S}, and I swore to you by Amun that {claim}. It was a lie, and I told it easily, because I didn’t believe that anybody was listening. Since the last new moon I’ve seen darkness by day. I’ve come to say it properly, if you’ll let me.",
    opts: [
      {
        t: "Then go and say it to him. I won’t punish you twice.",
        did: "You forgave {S}, who had sworn falsely and gone blind",
        tags: { gods: 2, mercy: 2 },
        text: "I’ll have it cut in a stone, my lord, and set up where people go past, so that they’ll know what I did. The doctor says that it may only be dust and bad water. I’d like to believe him, but I find that I don’t.",
      },
      {
        t: "You named your own punishment when you swore, and you’ll have it.",
        did: "You held {S} to a false oath",
        tags: { gods: 1, justice: 2, mercy: -2 },
        text: "I did, my lord, and I remember thinking how well it sounded. Somebody will have to lead me there, because I can’t see the road.",
      },
    ],
  },
};
