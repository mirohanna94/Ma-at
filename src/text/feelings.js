// What each person at court and in the cities cares about, and what they say when you please or upset them.
//
// CARES: how much someone cares about each thing, from -2 (would rather have less of it) to 3 (above all else).
//   bread     people are fed            gods      the gods get their share    truth   the king is honest
//   justice   small people are heard    mercy     someone is spared           soldiers  the army is respected
//   wealth    the rich keep their share old       it is done as it always was kin     the king looks after his own
//
// These are the people as a whole, and officials in games saved before everyone had a character of their own. Everybody
// else gets their cares from their sliders: see rules/sliders.js.

export const CARES = {
  priests: { gods: 3, old: 2, soldiers: -1 },
  army: { soldiers: 3, bread: 1, truth: 1 },
  gov: { wealth: 3, old: 1, justice: -1 },
  family: { kin: 3, mercy: 2, truth: 1 },
  folk: { bread: 3, justice: 2, mercy: 1, gods: 1 },
};

// The first leaders of the cities, by city id. Later ones are rolled like everyone else. Each has the five sliders, from
// 0 to 3: brave to timid, gentle to harsh, devout to doubting, generous to grasping, open to guarded.
export const NOBLE_SLIDERS = {
  bub: [2, 1, 1, 2, 3],
  mem: [2, 3, 2, 2, 2],
  her: [1, 2, 2, 1, 0],
  hrm: [3, 1, 2, 0, 0],
  wst: [2, 2, 1, 2, 2],
  sai: [2, 2, 2, 3, 3],
  abd: [2, 1, 0, 1, 1],
  edf: [0, 3, 1, 2, 2],
  ele: [1, 1, 2, 1, 1],
};

// How much of a deed stays with someone from one season to the next: kindness first, then hurt.
export const MEMORY = {
  priests: [0.75, 0.97],
  army: [0.85, 0.85],
  gov: [0.7, 0.9],
  family: [0.92, 0.92],
  folk: [0.65, 0.92],
  city: [0.8, 0.88],
  child: [0.95, 0.97],
};

// Who tells whom, once they no longer feel like keeping your secret. City leaders tell their neighbours.
export const TALKS_TO = {
  priests: ["gov", "city4", "folk"],
  army: ["family", "folk"],
  gov: ["city2", "city5", "priests"],
  family: ["children", "army"],
  folk: ["city0", "city6", "army"],
};

// What the four at court say the next time you see them: when they were pleased, and when they weren't.
export const REMARKS = {
  priests: {
    wavering:
      "The god’s words were cut into the wall once and nobody has had to cut them again. I wish I could tell the younger priests that your orders are the same, Pharaoh.",
    gods: [
      "The smoke went straight up this morning when we burned the offering, and I thought at once of what you had done. The god has been listening to you.",
      "We’ve counted what is missing from the god’s table, Pharaoh, and then I had it counted again in case I had wronged you. It’s still missing.",
    ],
    old: [
      "You did it the way it has always been done, and I was glad to be able to tell the older priests so.",
      "There’s an order to these things, Pharaoh, and it was old when my teacher learned it. I had hoped to hand it on as I was given it.",
    ],
    soldiers: [
      "There are fewer spears in the forecourt than there were, and for the first time in months one can hear the hymns from the gate.",
      "I see that the soldiers are eating very well this season, and I only mention it because the god’s table has been rather bare.",
    ],
    fooled:
      "When I heard what you had done I went in and thanked the god for it, out loud, so that everybody in the hall would hear why.",
  },
  army: {
    wavering:
      "I’ve had men march out in the morning and march back by noon because the orders had changed, Pharaoh. They do it, but they’ve started to laugh about it, and I don’t like what comes after laughing.",
    soldiers: [
      "The men heard what you did, because news like that gets round a camp by nightfall, and they stood a bit straighter at the drill this morning.",
      "I told the men what you had decided. I didn’t tell them how you said it, because I have to lead them afterwards.",
    ],
    bread: [
      "Half my men have mothers in those villages, and they’ve been asking me every day whether there was any bread. Now I can tell them that there is.",
      "My men’s mothers live in those villages, Pharaoh. I don’t know what I’m supposed to say when they ask me for leave to go home and bury them.",
    ],
    truth: [
      "You told us plainly how it was, and I’d rather have that than a kind word, because I can plan around it.",
      "The men were there, Pharaoh, and they know what they saw. They won’t argue with you about it, but they talk to each other at night.",
    ],
    fooled:
      "I had to hear about that from a boy who waters the horses. If you had told me yourself, I would have helped you with it.",
  },
  gov: {
    wavering:
      "My scribes have written out the lists of workers so many times this year that they leave the names blank now, great lord, and wait to see whether you meant it.",
    wealth: [
      "That’s how I like a thing to be done, with everything counted once, and counted by me.",
      "We do our best with what has been left to us, great lord, though there’s a good deal less of it than there was last year.",
    ],
    old: [
      "My grandfather did it in just that way when he had this office, and nobody in our district has ever complained of him.",
      "I don’t know of anybody who has done that before, great lord, and when the other governors asked me about it I had no answer for them.",
    ],
    justice: [
      "I think you were quite right, because if we stopped to listen to everyone who has a grievance, we would never sit down to eat.",
      "Now that you’ve heard one of them, every farmer with a donkey wants a hearing, and they’ve all come to wait outside my door.",
    ],
    fooled:
      "I had already told the whole district that it happened the other way, great lord, and I gave a rather long speech about it.",
  },
  family: {
    kin: [
      "You remembered that you have a family, and the children noticed it as well. Sit down with me for a while, and I’ll pour.",
      "You moved us about today as though we were pieces on your board, and I had to explain it to the children afterwards.",
    ],
    mercy: [
      "That was a kind thing that you did. I’m only surprised because you came home afterwards and never said a word about it.",
      "Somebody loved that man, you know. I keep thinking that there’s a woman sitting up tonight who still has his supper covered with a cloth.",
    ],
    truth: [
      "You told it just as it was, although it would have been easier not to, and I wanted you to know that I noticed.",
      "I know what really happened, because I live in this house and people talk to me. I only wonder why you didn’t tell me first.",
    ],
    fooled:
      "I would have kept it to myself if you had told me. What I can’t do is keep a thing that I hear from the servants.",
  },
};

// For anything a job has no words of its own for.
export const ANYONE_SAYS = {
  wavering:
    "Everybody at home has been asking me what your orders are, Pharaoh, and I’ve stopped answering, because by the time I had told them it was something else.",
  bread: [
    "There were people who ate because of you, Pharaoh. I passed them on my way here, and they were sitting in the shade with bread in their hands.",
    "There were people who went without, Pharaoh, and I had to walk past them on my way here. One of them asked me whether you knew.",
  ],
  gods: [
    "You gave the gods their share when nobody would have blamed you for keeping it, and I believe that they notice such things.",
    "You’ve kept the gods waiting, Pharaoh, and I’d be afraid to do that if I were in your place.",
  ],
  truth: [
    "You told the truth although it cost you something, and I’ve told everybody at home that I was there when you did it.",
    "That isn’t how it happened, Pharaoh. We both know that it isn’t, and I don’t know what I should say if I’m asked.",
  ],
  justice: [
    "You listened to somebody who had nobody else to speak for them, and the whole town has been talking about it since.",
    "I don’t think that you judged that one fairly, Pharaoh. I’ll say it once, because it’s my duty to, and then I won’t speak of it again.",
  ],
  mercy: [
    "You let them live, and I slept well for the first time since they were taken.",
    "I keep thinking about the ones who died, Pharaoh. I pass the place on my way home, and I’ve started to go the longer way round.",
  ],
  soldiers: [
    "You did right by the soldiers, and it was time that somebody did, because they had stopped expecting it.",
    "You sent the soldiers away with less than they were promised, and I’d be careful, because they remember that kind of thing for years.",
  ],
  wealth: [
    "That was good business, Pharaoh, and there are several of us who came out of it better than we went in.",
    "That was an expensive decision, Pharaoh, and I’d be a poor friend to you if I didn’t say that some of us are the ones who paid for it.",
  ],
  old: [
    "My grandfather would have done it in just that way, and he would have been pleased to see it done by somebody so much younger.",
    "It has never been done like that before, Pharaoh. I expect that there was a reason for it once, even if nobody can tell me now what it was.",
  ],
  kin: [
    "You looked after your own family before anything else, and I think the better of you for it, because I’d have done the same.",
    "They were your own family, Pharaoh. If that can happen to them, then I have to ask myself what could happen to me.",
  ],
};

// The seven places on the scale of loyalty, with the loyalty (0 to 100) each one ends at.
export const PLACES_ON_SCALE = [
  { n: "Wants you gone", to: 20 },
  { n: "Turned against you", to: 33 },
  { n: "Cooling", to: 44 },
  { n: "Waiting to see", to: 56 },
  { n: "Warm", to: 68 },
  { n: "Stands by you", to: 80 },
  { n: "Would die for you", to: 101 },
];

// What the spy says about someone he has followed.
export const SPY_FINDINGS = {
  hides:
    "There’s anger there that you won’t see when you’re in the room, because it’s put away before you come in. My man had to wait outside a window for four nights to hear it.",
  cold: "We heard nothing behind your back that you wouldn’t hear to your face, Pharaoh, and it isn’t friendly. I’d take somebody with you when you go to talk.",
  even: "I had somebody follow for a week, and there was nothing hidden, neither a grudge nor any great love for you.",
  warm: "That one is truly yours, Pharaoh. I didn’t believe it at first, so I paid a man to say something against you in the beer house, and there was very nearly a fight.",
};
