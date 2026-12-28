// What people ask for once a thing is known or decided. {W} was wronged, {L} did the wrong, and {P} is being punished.
// Where there's a choice of lines, the words name an end of one of the five sliders, and the person gets the line for the
// slider they're furthest along (see lineFor in rules/sliders.js).

// "What would you like me to do about it?"
export const WANT = "{W}, what would you like me to do about it?";
export const WANTS = {
  any: "I hadn’t thought about it, my lord. I’d only got as far as being believed. I think that I’d like you to say it aloud, in front of people, and after that I’ll be content with whatever you decide.",
  gentle:
    "I’d ask you not to be hard on {L}, my lord. I’ve lain awake being angry with {him:L}, and now that {he:L}’s standing there I can see that {he:L} hasn’t been sleeping either.",
  harsh:
    "I’d have {him:L} beaten, my lord, and I’d like to be there when it’s done. I know that it isn’t a pretty thing to say. But nobody made {him:L} do this to me, and I don’t see why I should be the one to be generous about it.",
  devout:
    "I’ve left it with the god, my lord. I told him about it before I ever told you, and I said that I’d be content with whatever came of it. So I think that I’d better not ask you for anything now.",
  timid:
    "I have to go home past {his:L} door, my lord. Whatever you decide on, I’d ask you to think of what it will be like for me on the day after, when you aren’t there.",
  grasping:
    "I’d like to be paid for it, my lord. I’ve lost two days’ work by coming here, and a pair of sandals, and people have been saying things about me in the street. I’ve made a list, if anybody would care to see it.",
  generous:
    "Whatever {he:L} has to pay, my lord, I’d like some of it to go to somebody who needs it. I’ve managed without it for this long, and I’d feel strange if I grew fat on it now.",
};

// Said to somebody who has just been punished.
export const ALONE = "Wait. Is there something that you’d tell me if nobody else were here?";
export const GO = "That’s all. You may go.";
export const STANDS = "I’ve heard you, and my word stands.";
export const TAKE = "Bring it to me tonight, and we’ll say no more about it.";

// In private, by somebody who did it.
export const PLEAS = {
  any: "There’s my family, my lord. I didn’t tell them where I was going this morning. I said that I’d be home before supper. I’m not saying that I didn’t earn it, but I’d give a good deal to have something else to tell them.",
  devout:
    "I’ve brought him something at every new moon since I was a child, my lord, and I know that he watched me do this as well. I don’t ask you to forget it. I’d only like to know whether I’ll still be allowed to come to the festival.",
  timid:
    "I’m no good at speaking, my lord. I’ve been trying to find the words since they brought me in here, and I thought that if you ever asked me I’d have them ready. I’m frightened. I don’t think that there’s any more to it than that.",
  brave:
    "I’ll tell you what I wouldn’t say in front of them, my lord. I did it, and you were right to punish it, and I think that you’ve gone further than you needed to. I’d sooner be in worse trouble for saying so than go home wishing that I had.",
  harsh:
    "I’d have done the same to me if I’d been sitting there, my lord. I’ve sent people away myself, in my time. I used to tell myself that they’d find something else, and I never once went to look whether they had.",
  gentle:
    "It isn’t for myself, my lord. There’s an old man in our lane who eats with us, because he can’t see to cook, and he’s too proud to tell anybody. If I’m to be punished, could you have somebody look in on him?",
  grasping:
    "I’ve some gold that nobody has asked me about, my lord. It isn’t much to you. It could be in this room by tonight, and then I don’t see why we’d need to trouble the scribes with any of this.",
  guarded:
    "There is something, my lord. It would make you think better of me, I believe, and it would ruin somebody else, and I promised that I’d keep it to myself. So I’ll take what you’ve given me, and I’ll thank you for asking.",
};

// In private, by somebody who told the truth.
export const TRUE_PLEAS = {
  any: "Only that I’ve told you the truth, my lord. I’ve told it to you in every way that I could think of, and I watched your face while I did it. I don’t know what else a person can bring you. I won’t say it again after this.",
  devout:
    "The god knows what I did and what I didn’t do, my lord, and he’ll have to be enough for me. I’m not angry with you. I’m only sorry for whoever has to tell you, when it comes out.",
  timid:
    "I thought that I’d explained it badly, my lord. I always do. I went over it on the way here, and it was so clear, and then I saw all the people. It was the truth, though. I only said it badly.",
  brave:
    "Yes, my lord, since we’re alone. You’ve made a mistake. I don’t think that you’re an unjust person, or I wouldn’t trouble to tell you. But somebody will be very pleased with what you’ve decided today, and I’d ask you to watch who it is.",
  grasping:
    "If I’d taken anything, my lord, I’d offer you some of it now, and I expect that you’d let me go. It’s a strange thing to have to be sorry that one has nothing to give you.",
};

export const SOFTENED = {
  guilty: {
    any: "I don’t know what to say to you, my lord. I’d got myself ready for the other thing. I’ll do it, and I’ll do it properly, and if you ever hear that I haven’t, then you needn’t send for me. I’ll come by myself.",
    brave:
      "Then I was wrong about you, my lord, and I’ll say so in the same loud voice that I used for the rest. You won’t be sorry for it.",
    guarded:
      "You haven’t asked me what it was, my lord. I noticed that. I think that I’ll remember it for longer than the punishment.",
  },
  honest: {
    any: "Thank you, my lord. I’d sooner have been believed than let off. But I’ll take what you’re able to give me, and I’ll hope that the rest of it comes later.",
  },
};

export const FIRM = {
  guilty: {
    any: "Yes, my lord. I thought that it would. I’m glad that you asked me, all the same, because I’d have wondered about it.",
    brave:
      "Then we both know what we think, my lord, and there’s no harm in that. I’ll go out by the front, if it’s allowed.",
  },
  honest: {
    any: "Then I’ll go, my lord. When you find out, I’d like you to remember that you asked me, and that I told you.",
  },
};

export const TAKEN = [
  "I knew that we’d understand each other, my lord. It’ll come in a basket, with some onions on the top of it. If anybody should ask you, then you’ve always been fond of onions.",
];

// What comes back months later.
export const PLEA_ECHOES = {
  // Somebody guilty, let off with less.
  guilty: {
    months: [3, 9],
    who: "P",
    mood: "calm",
    text: "You called me back when you’d already punished me, my lord, and you made it less than it was. I’ve told nobody about that, because I thought that you might not want it known. But there’s a boy outside who’s done what I did, or something very like it. He came to me first, because he’d heard that I know what it’s like, and I’ve said that I’d stand beside him.",
  },
  // Somebody honest, let off with less, though they'd done nothing.
  honest: {
    months: [2, 7],
    who: "vizier",
    mood: "hurt",
    text: "It’s about {P}, my lord, whom you punished, and then called back. It has come out since then that {he:P} had told you the truth from the beginning. I went to tell {him:P} so, and {he:P} said that you’d half known it already, and that {he:P} had seen it in your face.",
    opts: [
      {
        t: "I had. Give back whatever {he:P} lost, and say that it’s from me.",
        did: "You made it up to {P}, who had told you the truth",
        tags: { justice: 2, truth: 2 },
        text: "I’ll go again this afternoon, my lord. I think that it’s the first part that {he:P}’ll want to hear, about your having known it.",
      },
      {
        t: "I let {him:P} off lightly. That will have to do.",
        did: "You left {P} half punished for nothing",
        tags: { justice: -2 },
        text: "It was lighter than it might have been, my lord. I’ll put it to {him:P} in that way, although I don’t expect to be offered a seat.",
      },
    ],
  },
  bribed: {
    months: [2, 6],
    who: "vizier",
    mood: "afraid",
    text: "Six baskets of onions have come for you this month, my lord, from people who are waiting to be judged. The cook opened one of them, and there was gold underneath. I’m told that {P} has been giving advice in the street on how these things are done, and has begun to charge for it.",
    opts: [
      {
        t: "Send them all back, and tell {P} to close the shop.",
        did: "You sent back the gold that people had hidden in onions",
        tags: { justice: 2, truth: 1 },
        text: "I’ll have it done today, my lord. The cook has asked whether we might keep the onions, because she’s already begun to peel them.",
      },
      {
        t: "I’ve always been fond of onions.",
        did: "You let it be known that your judgements could be bought",
        tags: { justice: -3, truth: -2, wealth: 2 },
        gain: { gold: 1 },
        text: "Yes, my lord. I’ll have a shelf put up. I’ve served in this house for a long time, and I should like to say that I never thought I’d have to ask you which of them you’d like me to hear first.",
      },
    ],
  },
};
