// What each person at court and in the cities cares about, and what they say when you please or upset them.
//
// CARES: how much someone cares about each thing, from -2 (would rather have less of it) to 3 (above all else).
//   bread     people are fed            gods      the gods get their share    truth   the king is honest
//   justice   small people are heard    mercy     someone is spared           soldiers  the army is respected
//   wealth    the rich keep their share old       it is done as it always was kin     the king looks after his own
//
// FIRST DRAFT: Yousef has not been through the cares and lines yet.

export const CARES = {
  priests: { gods: 3, old: 2, soldiers: -1 },
  army: { soldiers: 3, bread: 1, truth: 1 },
  gov: { wealth: 3, old: 1, justice: -1 },
  family: { kin: 3, mercy: 2, truth: 1 },
  folk: { bread: 3, justice: 2, mercy: 1, gods: 1 },
};

// The leaders of the cities, by city id.
export const NOBLE_CARES = {
  bub: { wealth: 2, kin: 2, gods: 1 },
  mem: { old: 3, wealth: 1, justice: -1 },
  her: { justice: 3, bread: 1, truth: 1 },
  hrm: { truth: 2, justice: 2, mercy: 1, soldiers: -1 },
  wst: { wealth: 2, gods: 1, soldiers: -1 },
  sai: { wealth: 3, soldiers: -1, truth: -1 },
  abd: { gods: 3, mercy: 1, old: 1 },
  edf: { old: 2, soldiers: 2, wealth: 1 },
  ele: { truth: 2, mercy: 1, wealth: 1 },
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
    gods: [
      "The smoke went straight up this morning. He’s been listening to you.",
      "We’ve counted what is missing from the table, my king. We’ve counted it twice.",
    ],
    old: [
      "You did it as it’s always been done. Good.",
      "There’s an order to these things, my king. There was.",
    ],
    soldiers: [
      "Fewer spears in the forecourt. One can hear the hymns.",
      "The soldiers are eating very well. I only mention it.",
    ],
    fooled: "I thanked the god for that. In front of him. Out loud.",
  },
  army: {
    soldiers: [
      "The men heard what you did. They stood a bit straighter this morning.",
      "I told the men. I didn’t tell them how you said it.",
    ],
    bread: [
      "Half my men have mothers in those villages. Thank you.",
      "My men’s mothers live in those villages.",
    ],
    truth: ["You said it straight. I can work with straight.", "The men know what they saw, my king."],
    fooled: "You didn’t think to tell me? Me?",
  },
  gov: {
    wealth: [
      "That’s how I like it. Counted once, by me.",
      "Great lord. We do our best with what is left to us.",
    ],
    old: ["My grandfather did it that way.", "That was new, great lord. I’m not fond of new."],
    justice: [
      "Quite right. If we listened to everyone, we’d never eat.",
      "Now every farmer with a donkey wants a hearing.",
    ],
    fooled: "I gave a speech about that. It was a long speech.",
  },
  family: {
    kin: ["You remembered that you have a family. Sit down, I’ll pour.", "We’re not pieces on your board."],
    mercy: [
      "That was kind, what you did. Don’t look so surprised.",
      "Somebody loved him, you know. Somebody’s sitting up tonight.",
    ],
    truth: ["You told it as it was. I noticed.", "I know what really happened. I live here."],
    fooled: "I’d have kept it for you, if you’d told me.",
  },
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
  hides: "I’d count the spoons after that one leaves.",
  cold: "What you see is what there is, my king. I’d bring a friend.",
  even: "Nothing hidden there. I looked.",
  warm: "That one’s yours, my king. I checked twice.",
};
