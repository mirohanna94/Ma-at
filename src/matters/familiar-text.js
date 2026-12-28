// What people say when the pharaoh has judged them before. {X} is the one who's back, {OVER} is what it was about, and the
// words that name an end of a slider are for people who lean that way (see lineFor in rules/sliders.js).

export const KNOW_YOU = "I’ve judged you before, {X}.";

// By what became of them the first time.
export const REMEMBERS = {
  // They told the truth, and were punished.
  wronged: {
    any: "Yes, my lord, {OVER}. I told you the truth, and it didn’t help me. I’ve gone over it a great many times since then, and I still don’t know what I ought to have said. So I don’t expect much from today, and you must forgive me if it shows.",
    brave:
      "You have, my lord, {OVER}, and you were wrong. I said so then as well. I’d like you to think about that before you make up your mind about me again, because I’ve been thinking about it ever since.",
    timid:
      "I hoped that you wouldn’t remember me, my lord. It was {OVER}. I hadn’t done anything, and I couldn’t make you see it. When they told me that I was to come here again, I was sick in the road.",
    devout:
      "Yes, my lord, {OVER}. I’ve asked the god every day since then to show you that I told the truth. I don’t know whether he’s got to it yet. He has a great deal to see to.",
  },
  // They'd done it, and were punished.
  caught: {
    any: "Yes, my lord, {OVER}, and I’d earned it. I won’t pretend otherwise. But wherever I go now, people move their things a little closer to them when I sit down, and I’d ask you not to do the same.",
    brave:
      "You have, my lord, {OVER}, and you were right. I’d been hoping that it would make you more likely to believe me this time, since I’m the one person here whom you’ve heard admit to something.",
    guarded:
      "Yes, my lord. I’d rather that it hadn’t been said in front of everybody. Some of them didn’t know.",
  },
  // They'd done it, and got off lightly.
  spared: {
    any: "Yes, my lord, {OVER}. You could have ruined me, and you didn’t, and I’ve told my children about it. I don’t like to be standing here again. I’d sooner have met you anywhere else.",
    gentle:
      "I think of it every day, my lord. It was {OVER}, and you were kind to me when you’d no reason to be. I’ve tried to do the same for other people since then. I’m not always very good at it.",
  },
  // They'd done it, and nobody found out.
  fooled: {
    any: "Yes, my lord, {OVER}. You let me go home. I’ve thought about that more often than I’d expected to.",
    devout:
      "Yes, my lord, {OVER}. I haven’t slept well since then, and I couldn’t tell you why. I’ve been taking bread to the temple, and I’ve never had so little pleasure from it.",
    harsh:
      "You have, my lord, {OVER}. I remember that you were very fair about it. I’ve told everybody how fair you were.",
  },
  // They told the truth, and were believed.
  believed: {
    any: "You have, my lord, {OVER}, and you listened to me. I went home and told everybody that it’s all true, that a person can walk in here with nothing and be heard. So I wasn’t so frightened this morning.",
    timid:
      "You remember me, my lord? It was {OVER}. I didn’t think that you would. I’d practised how I was going to explain who I was, and now I’ve got all of that left over.",
  },
  // They paid to be let off.
  bribed: {
    any: "We understood each other very well that time, my lord. I’ve brought some onions with me today, as it happens. I left them with the doorkeeper.",
  },
};

// Then the pharaoh can lean on it.
export const LEAN = {
  sorry: "I was wrong about you then, {X}, and I’m sorry for it.",
  trust: "I remember how it ended. Will you tell me the truth now?",
  apart: "That was then. I’ll judge this by itself.",
};

export const SORRY = {
  // Somebody who has nothing to hide this time.
  honest: {
    any: "I don’t know where to look, my lord. I’d thought about what I’d do if you ever said that, and I believe that I was going to be very cold about it. Thank you. What I’ve told you today is true as well, for whatever that’s worth.",
    brave:
      "Then I’ll say that it’s forgotten, my lord, although it isn’t quite. It takes more to say that than it does to send somebody away. I’ve told you the truth today, just as I did then.",
  },
  // They're lying now, and the apology is too much for them.
  breaks:
    "Please don’t, my lord. Don’t be sorry, not today. I told you the truth that time, and you didn’t believe me, and so this time I thought that I might as well lie.",
  holds:
    "That’s good of you, my lord. I’ll remember that you said it. I only hope that you won’t have to say it to me a second time.",
};

export const TRUST = {
  honest: {
    any: "Yes, my lord. I’d be a fool to lie to you when you know my face. What I’ve told you today is just as it was, and I’d tell it to you in the same way if we’d never met.",
    timid:
      "I have been, my lord. I know how it must look, that it’s me again. If I’d been making it up, I’d have made up something better.",
  },
  // They're lying, and it depends on how it went the first time.
  breaks: {
    caught:
      "You’ve caught me in a lie once before, my lord, and it was the worst day of my life. I’d sooner tell you about this one myself.",
    fooled:
      "You believed me that time, my lord, and I’d lied to you. I’ve never told anybody that. I find that I can’t do it to you twice.",
    any: "You were good to me, my lord, and I’ve stood here and repaid you like this. I can’t go on with it.",
  },
  holds: {
    caught:
      "You’ve every right to ask me that, my lord, and I can’t complain of it. The answer’s the same as the one that I gave in front of everybody.",
    any: "I’d never lie to you, my lord, after what you did for me. I’m hurt that you’d ask, but I understand why you must.",
  },
};

export const APART = {
  wronged: "By itself, my lord? Yes. I’d be glad if you could. I’ll try to do the same.",
  any: "That’s all that I’d ask of you, my lord. It’s more than they’ll do in my street.",
};

// What the vizier adds before a judgement, when nothing has been proved. It's what people think, and not what is true.
export const REMINDS = {
  bad: [
    "You’ve found against {X} once before, my lord, and everybody in the hall remembers it. I can hear them remembering. It doesn’t tell us anything about this time, but I thought that I ought to say it aloud, so that we’d both notice if we were leaning on it.",
  ],
  lenient: [
    "You let {X} off once before, my lord, and there are people here who’ll say that this is what comes of it. There are others who’d say that somebody who’s been forgiven has the most to lose. I’ve been standing here agreeing with each of them in turn.",
  ],
  good: [
    "You took {X}’s word once before, my lord, and it would be awkward for us to find that you shouldn’t have. I only mention it because I caught myself hoping that it would turn out to be somebody else.",
  ],
};

// Punished for the second time, in private.
export const TWICE = {
  honest:
    "That’s twice, my lord. I told you the truth {OVER}, and I’ve told you the truth today. My mother used to say that a person who’s hit by the same cart twice ought to move house. I think that I’ll move house.",
  guilty:
    "You must be tired of the sight of me, my lord. I’m tired of it myself. Last time I told you that I’d learned something, and I had, and I went home and I did this. I don’t know what one does with a person like that.",
};

// The second time at the same store: the accuser comes back, or a new one does.
export const STORE_AGAIN = {
  same: [
    "I’m sorry to come to you about this again, my lord. You’ll remember that you heard the two of us over the {goods}. It was quiet for a while, and now we’re losing {much}, and I’ve found myself looking at {accused} again. I told myself that I wouldn’t. But {sign}, and I don’t know who else to look at.",
  ],
  new: [
    "I’ve only had the key to {store} since you judged the last matter there, my lord. When they gave it to me, they told me two things, which were that the door sticks, and that {accused} had been accused before. Now we’re losing {much}, and {sign}. I don’t want to be unfair to anybody, but what would you think, if you were me?",
  ],
};
// What {accused} answers, the second time.
export const HEARD_AGAIN = {
  innocent: [
    "I knew that it would be me, my lord. When I heard that something was missing, I went home and I told them to expect it. I didn’t take it. But I’m the one whose name they know, and I think that whatever goes from that store for the rest of my life will have been me.",
  ],
  greedy: [
    "Of course they say that it’s me, my lord. They said it the last time, and they’ve been waiting to say it again. If I wanted to steal from you, do you think that I’d do it at the one place in Egypt where everybody’s watching me?",
  ],
  hungry: [
    "It was me, my lord. I swore to myself that I’d never have to stand here again. {Use}, and there was nothing left in the house, and I walked past that door four times before I went in.",
  ],
};

export const BOAT_AGAIN = [
  "It’s {captain}’s boat again, my lord. The letter says {sent} sacks of {load}, and I’ve counted {came}. I counted them three times, because I didn’t want it to be so. {He:captain} saw me come down the quay, and sat down on a rope before I’d said anything.",
];

// Somebody who has been judged before, and is the one bringing the complaint this time.
export const COMPLAINS_AGAIN = [
  "I know which stone to stand on this time, my lord, because I’ve stood on it before. Today I’m the one who’s asking. {other} has my {thing}, and when I went to fetch it, {he:other} told me that it had always been {hers:other}. Everybody at home said that you wouldn’t listen to me, because of the other business, and I said that I’d find out.",
  "You may remember me, Pharaoh, and you may not, and I’d be content with either. It’s about a {thing}. {other} has it, and says that it’s {hers:other}, and it’s mine. I nearly didn’t come. I know now what it’s like to be the one who’s sent for, and I wouldn’t do it to a neighbour for nothing.",
];
