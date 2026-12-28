// The kinds of people who turn up at court and in the cities. Who gets which job is chance, so a high priest can be
// devout, or slimy and only after gold.

// cares: see text/feelings.js. honest and greed: the lowest and highest this kind of person rolls, from 0 to 1.
// hello: what they say the first time they stand in front of the king.
export const CHARACTERS = {
  believer: {
    cares: { gods: 3, old: 1, truth: 1 },
    honest: [0.5, 1],
    greed: [0, 0.4],
    hello: "I asked the god if I should come, my pharaoh. He said yes. He was very clear about the sandals.",
  },
  slimy: {
    cares: { wealth: 3, truth: -1, justice: -1 },
    honest: [0, 0.3],
    greed: [0.7, 1],
    hello:
      "My pharaoh! What a room. Is that real gold? I only ask because I’ve always admired gold. And you.",
  },
  soldier: {
    cares: { soldiers: 3, truth: 1, justice: 1 },
    honest: [0.4, 0.9],
    greed: [0.2, 0.7],
    hello: "I’ve been in four battles, my pharaoh, and one of them went well. Where do you want me to stand?",
  },
  kind: {
    cares: { mercy: 3, bread: 2 },
    honest: [0.5, 1],
    greed: [0, 0.4],
    hello:
      "There’s a boy at your gate with no shoes, my pharaoh. I gave him mine. So I apologise about my feet.",
  },
  oldfashioned: {
    cares: { old: 3, gods: 1, justice: -1 },
    honest: [0.4, 0.9],
    greed: [0.3, 0.7],
    hello:
      "My family has done this work for nine generations, my pharaoh. I’ll do it the way the first one did.",
  },
  fair: {
    cares: { justice: 3, truth: 2 },
    honest: [0.7, 1],
    greed: [0, 0.3],
    hello:
      "I should tell you now that I’ll say no to you sometimes, my pharaoh. I thought you’d like to have it early.",
  },
  climber: {
    cares: { wealth: 2, soldiers: 1, old: -1 },
    honest: [0.1, 0.5],
    greed: [0.6, 1],
    hello: "Thank you, my pharaoh. It’s a good job. What’s the next one up?",
  },
  homebody: {
    cares: { kin: 3, bread: 1, mercy: 1 },
    honest: [0.4, 0.9],
    greed: [0.3, 0.7],
    hello: "I have seven children, my pharaoh. I’ve come to work here for the quiet.",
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
  bread: "Give the hungry a loaf, and you’ve bought that one for a year.",
  gods: "Prays when nobody’s watching. I was watching.",
  truth: "Can’t stand a lie. Even a small one, about the soup.",
  justice: "Keeps a list of who was treated badly, and by whom.",
  mercy: "Cries at executions. At other people’s, too.",
  soldiers: "Talks to soldiers like family, and to family like soldiers.",
  wealth: "It’s gold with that one. The rest is conversation.",
  old: "Wants everything done the way it was done before the pyramids.",
  kin: "It’s family first there. Then more family.",
};

// What people say when they are sent away.
export const PARTING = {
  dismiss: [
    "Dismissed. I see. May I finish my lunch?",
    "I’ll go, my pharaoh. I’m taking the chair. It was my chair.",
    "You’ll miss me in about a month. I’d just like that written down.",
  ],
  exile: [
    "Out of Egypt? But everything’s in Egypt.",
    "How far is far enough, my pharaoh? Is Byblos far enough? I get seasick.",
    "I’ll write to you. You don’t have to answer.",
  ],
  execute: [
    "Oh. ... Will somebody feed my cat?",
    "Would it help if I was sorry, my pharaoh? I can be very sorry.",
    "Then say my name when it’s done. Out loud, please. You know why.",
  ],
};

export const DEATHS = [
  " went to bed after supper, my pharaoh, and didn’t get up. It was a good supper, I’m told.",
  " died this morning, my pharaoh. There was time to complain about the pillow, and then there wasn’t.",
  " is gone, my pharaoh. It was the cough. We’d all stopped hearing it, and then we did.",
];
