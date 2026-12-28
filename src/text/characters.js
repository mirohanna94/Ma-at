// The kinds of people who turn up at court and in the cities. Who gets which job is chance, so a high priest can be
// devout, or slimy and only after gold.

// cares: see text/feelings.js. honest and greed: the lowest and highest this kind of person rolls, from 0 to 1.
// hello: what they say the first time they stand in front of the king.
// question and reply: what you can ask them about it, and what they say.
export const CHARACTERS = {
  believer: {
    cares: { gods: 3, old: 1, truth: 1 },
    honest: [0.5, 1],
    greed: [0, 0.4],
    hello:
      "I asked the god whether I should come to you, Pharaoh, and he said that I should. I’ll ask him again whenever you give me something hard to do, so I hope you won’t mind if I’m sometimes a day late with an answer.",
    question: "And what if the god tells you one thing, and I tell you another?",
    reply:
      "Then I’d come and say so to you, Pharaoh, and I’d be very unhappy about it. It’s only happened to me once, and when I asked him again, it turned out that I’d misunderstood him the first time.",
  },
  slimy: {
    cares: { wealth: 3, truth: -1, justice: -1 },
    honest: [0, 0.3],
    greed: [0.7, 1],
    hello:
      "I’ve never stood in such a beautiful room, Pharaoh. My father told me that the doors here were covered with real gold, and I said that he was making it up. I want you to know that whatever you need from me, I’m sure that we can come to an arrangement.",
    question: "What kind of arrangement do you mean?",
    reply:
      "Nothing that anybody would have to write down, Pharaoh. I only mean that somebody in my position gets to hear a good deal, and some of it is worth money to the right people. You’d always be the first one I came to.",
  },
  soldier: {
    cares: { soldiers: 3, truth: 1, justice: 1 },
    honest: [0.4, 0.9],
    greed: [0.2, 0.7],
    hello:
      "I’ve been in four battles, Pharaoh, and we only won one of them, so I know a good deal about what goes wrong. If you tell me where I’m to stand and who I answer to, I’ll begin today.",
    question: "What went wrong in the other three?",
    reply:
      "In the first one, nobody had counted the water. In the second we’d been told that the river could be crossed there, and it couldn’t. In the third one I was the person who gave the order, Pharaoh, so I’d rather tell you about that when you know me better.",
  },
  kind: {
    cares: { mercy: 3, bread: 2 },
    honest: [0.5, 1],
    greed: [0, 0.4],
    hello:
      "There was a boy at your gate with no shoes, Pharaoh, and the stones there are hot by noon, so I gave him mine. I’m sorry to come before you with bare feet. I’d meant to arrive looking better than this.",
    question: "Does that boy have anybody to look after him?",
    reply:
      "He has a grandmother, Pharaoh, but she can’t see any more, so I think that he’s the one who looks after her. I’d meant to ask you if the kitchen could spare something for them. I was going to wait until I’d been here for at least a day.",
  },
  oldfashioned: {
    cares: { old: 3, gods: 1, justice: -1 },
    honest: [0.4, 0.9],
    greed: [0.3, 0.7],
    hello:
      "My family has done this work for nine generations, Pharaoh, and each of us was taught it by the one before. I mean to do it as I was shown, and if you’d like it done differently, I’d ask you to tell me why.",
    question: "What if the way that you were shown is wrong?",
    reply:
      "Then nine generations of us have been wrong, Pharaoh, and you’d think that one of us would have noticed. I don’t say that it can’t happen. My grandfather changed one thing in his whole life, and he was still worrying about it when he died.",
  },
  fair: {
    cares: { justice: 3, truth: 2 },
    honest: [0.7, 1],
    greed: [0, 0.3],
    hello:
      "I should tell you before I begin that there will be days when I say no to you, Pharaoh. I lost my last post for it. I thought that you ought to know that now, while it’s still easy to choose somebody else.",
    question: "What was it that you said no to?",
    reply:
      "They wanted me to put my seal on an account for grain that hadn’t arrived, Pharaoh. I told them that I’d seal it when I had seen the grain, and two days later they’d given my work to somebody else. As far as I know, it still hasn’t come.",
  },
  climber: {
    cares: { wealth: 2, soldiers: 1, old: -1 },
    honest: [0.1, 0.5],
    greed: [0.6, 1],
    hello:
      "I’m grateful for this, Pharaoh, and you’ll find that I work hard. I started out carrying ink for a man who carried ink, so I know how to wait, but I’d be lying if I told you that I meant to stop here.",
    question: "And where do you mean to stop?",
    reply:
      "I’ve never got far enough to find out, Pharaoh. My mother washed clothes at the river, and she wanted me to have work that I could do sitting down. I’ve got that now, and I find that I’d still like to know what’s behind the next door.",
  },
  homebody: {
    cares: { kin: 3, bread: 1, mercy: 1 },
    honest: [0.4, 0.9],
    greed: [0.3, 0.7],
    hello:
      "I have seven children, Pharaoh, and my wife’s mother lives with us as well. I’ll work late whenever you ask me to, but if one of them is ill I’ll have to go home, and I’d rather that you heard it from me now.",
    question: "Is one of them ill now?",
    reply:
      "The smallest one has a cough, Pharaoh, but she had it last week as well, and she was running about with it. Thank you for asking me. I worked for the last man for eleven years, and I don’t think that he knew I had any children.",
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

// What somebody says when you ask if they are working against you. How they say it is the only sign of the truth.
export const ACCUSED = {
  guiltyHonest:
    "I won’t lie to you, Pharaoh. People have been coming to my house at night to talk about who might sit in that chair after you. I gave them wine and I listened to them, and I told myself that listening wasn’t the same as agreeing. I haven’t slept well since it started.",
  guiltyLiar:
    "I’m glad that you’ve asked me, Pharaoh, because I’d heard that somebody was saying it. I was at home that night, and I have a dozen friends who’ll swear to it. I could have them all here within the hour, if you’d like to hear them.",
  innocentHonest:
    "No, Pharaoh. I don’t know who told you that, and I don’t know how to show you that I haven’t done something. You can search my house, and you can talk to my servants without me there. I’ll wait here while you do it.",
  innocentLiar:
    "Not against you, Pharaoh, I swear it. I’ve taken a little for myself now and then, as everybody does, and I suppose that somebody has noticed the new roof on my house. But it was never more than that, and I’d never do anything to harm you.",
};

export const HOUSE_SEARCHED = {
  found:
    "Those letters aren’t mine, Pharaoh. I don’t know how they came to be under my floor, or why they’ve got my name on them. ... I can see from your face that there’s no use in my going on.",
  foundNothing:
    "They’ve carried everything that we own out into the street and gone through it, Pharaoh, and they’ve found nothing. My neighbours all came out of their houses to watch. What would you like me to do now?",
};

export const WHAT_NOW =
  "Then what’s going to become of me, Pharaoh? I’d like to be able to tell them something when I get home tonight.";

export const PARDONED =
  "You’d let me stay, after what I’ve just told you? Then I’ll write their names down for you now, Pharaoh, before I can start to be afraid of them. There are four of them, and one of them is somebody you had supper with last week.";
export const CLEARED =
  "Thank you, Pharaoh. Then I’d like to go home now, and help to carry it all back in. I hope that you’ll find out who told you this about me, because I would like to know as well.";

export const DEATHS = [
  " went to bed after supper last night, Pharaoh, and seemed quite well, and asked to be woken early. When the servant went in at dawn, there was nobody to wake.",
  " died this morning, Pharaoh. We had all been sent for in the night, so the family was there, and it was peaceful at the end.",
  " died in the night, Pharaoh. We’d heard that cough all winter, until we stopped noticing it, and I’m ashamed to say that nobody sent for the doctor.",
];
