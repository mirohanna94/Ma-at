// Peacetime. Nobody is lying and nothing is on fire. Each of these is written by hand and comes up once until all have.
// `who` is somebody at court, or "caller" for the stranger in `caller`.
export const SMALL_THINGS = [
  {
    id: "onion",
    caller: "Grows onions",
    title: "A man with an onion",
    man: 1,
    mood: "pleased",
    text: "It’s an onion, Pharaoh. ... It’s a very big onion. I walked for three days. I didn’t plan what I’d say.",
    opts: [
      {
        t: "It’s the best onion I’ve ever seen.",
        did: "You admired an onion",
        tags: { bread: 1 },
        mood: "pleased",
        text: "That’s what my wife said! She said you’d say that!",
        echo: {
          months: [8, 14],
          who: "caller",
          mood: "pleased",
          text: "I’ve brought this year’s, Pharaoh. It’s smaller. I think last year’s took it out of the ground. I wanted you to hear it from me.",
        },
      },
      {
        t: "What do you want for it?",
        did: "You bought an onion",
        tags: { wealth: 1 },
        mood: "hurt",
        text: "Want? ... Nothing. It’s an onion.",
      },
    ],
  },
  {
    id: "nothing",
    who: "vizier",
    title: "The vizier, about nothing",
    text: "Nothing’s happened, Pharaoh. I’ve looked everywhere. The canals are fine, the priests are fine, and somebody’s mended the gate. I thought you ought to know.",
    opts: [
      {
        t: "Good. Go home early.",
        did: "You sent everybody home early",
        tags: { kin: 1, mercy: 1 },
        mood: "pleased",
        text: "Home? ... What do people do there?",
      },
      {
        t: "Look again.",
        did: "You sent the vizier to look for trouble",
        tags: { kin: -1 },
        text: "I’ll look again, Pharaoh. I’ll start with the gate. It was suspicious how well it shut.",
      },
    ],
  },
  {
    id: "namesake",
    caller: "Has a new baby",
    title: "A mother with a baby",
    woman: 1,
    mood: "pleased",
    text: "This is Pharaoh, Pharaoh. I named the baby after you. It was that or Onion, and my husband said not twice.",
    opts: [
      {
        t: "Let me hold the baby.",
        did: "You held a farmer’s baby",
        tags: { kin: 1, mercy: 1 },
        mood: "pleased",
        text: "Mind the head. ... Oh. Oh dear. That’s a good robe, too.",
        echo: {
          months: [30, 60],
          who: "caller",
          mood: "calm",
          text: "You held my youngest once, Pharaoh, and your robe was never the same. Walking now. Falls over a lot. Gets up and looks round to see who laughed. I thought you’d like to know how it’s going.",
        },
      },
      {
        t: "Another name might be easier.",
        did: "You asked a mother to rename her baby",
        tags: { kin: -1 },
        mood: "hurt",
        text: "Onion it is, then.",
      },
    ],
  },
  {
    id: "steps",
    who: "vizier",
    title: "The vizier, about a step",
    text: "It’s the fourth step, Pharaoh, on the way to the river. It’s higher than the others. It always has been. Two hundred years of people have tripped on it. I could have it cut down.",
    opts: [
      {
        t: "Cut it down.",
        did: "You mended the fourth step",
        tags: { mercy: 1, old: -1 },
        text: "Yes, Pharaoh.",
        echo: {
          months: [2, 4],
          who: "vizier",
          mood: "hurt",
          text: "About the step, Pharaoh. Everybody knew to lift their foot there. They still lift it. We’ve had eleven people fall over nothing.",
        },
      },
      {
        t: "Leave it. People know it’s there.",
        did: "You left the fourth step alone",
        tags: { old: 1 },
        text: "Visitors don’t, Pharaoh. ... Oh. I see. Yes, I can see how that’s useful.",
      },
    ],
  },
  {
    id: "widow",
    caller: "A widow",
    title: "A widow, about a chair",
    woman: 1,
    old: 1,
    text: "He made chairs, Pharaoh. My husband. He was making one for you when he died. It’s only got three legs. I didn’t like to throw it away, and I didn’t like to keep it.",
    opts: [
      {
        t: "I’ll have it as it is.",
        did: "You kept a widow’s three-legged chair",
        tags: { mercy: 2 },
        mood: "pleased",
        text: "You’ll have to lean, Pharaoh. To the left. He’d have liked that. He always said that you did.",
        echo: {
          months: [6, 18],
          who: "vizier",
          text: "The ambassador sat on the three-legged chair, Pharaoh. I’d moved everything else out of the way. It was a very short meeting. You got the good price.",
        },
      },
      {
        t: "Somebody here can finish it.",
        did: "You had a widow’s chair finished",
        tags: { mercy: 1 },
        text: "That’s sensible, Pharaoh. ... Could they make the leg a bit worse than his? Only so that you can tell.",
      },
      {
        t: "I have enough chairs.",
        did: "You turned away a widow’s chair",
        tags: { mercy: -2 },
        mood: "hurt",
        text: "Yes. It’s a lot of chairs, isn’t it? I’ll take it home. I’ll put something on it.",
      },
    ],
  },
  {
    id: "bald",
    who: "doctor",
    title: "The doctor, about your hair",
    text: "It’s fat of lion, Pharaoh, and hippopotamus, crocodile, cat, snake and goat. You rub it on your head, and the hair comes back. I’ve not tried it. I didn’t want to be the one who met the lion.",
    opts: [
      {
        t: "I’m not losing my hair.",
        did: "You said that you weren’t losing your hair",
        tags: { truth: -1 },
        text: "No, Pharaoh. It must be somebody else’s, on the pillow.",
      },
      {
        t: "Try it on the barber.",
        did: "You had a cure tried on the barber",
        tags: { justice: -1 },
        text: "He’s shaved bald, Pharaoh. ... Oh. That’s clever. We’d see it at once.",
        echo: {
          months: [1, 3],
          who: "doctor",
          mood: "calm",
          text: "About the barber, Pharaoh. No hair. But every cat in the palace is in love with him.",
        },
      },
    ],
  },
];
