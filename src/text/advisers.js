// What each adviser says about the season's work, and the plan behind it.

export const ADVICE_LINES = {
  vizier: [
    [
      "I’d bring in stone while the water’s high, Pharaoh, because the boats can float it nearly to the door. I’ve kept some people back for the dykes, in case the river rises further than we’d like.",
      "I’d send nearly everybody to the fields, Pharaoh. I say the same thing every year, but whatever we don’t plant now, we can’t eat later.",
      "I’d send back the people who planted it, because they know where everything is. When it’s all in the granary, we can talk about how to spend it.",
    ],
    [
      "I’d bring in stone, Pharaoh, and I’d send two hundred to the gold mine while there’s nothing for them to do in the fields. The treasury’s lower than I like to see it.",
      "Most of them should go to the fields, Pharaoh, but I’d leave some at the gold mine. We won’t notice that they’re missing until the harvest, and by then we’ll have the gold.",
      "I’d bring in the grain and keep the mine open as well. Grain goes bad if we store too much of it, and I’ve never known that to happen to gold.",
    ],
  ],
  priest: [
    [
      "I’d put them to building, Pharaoh. The river covers the fields for a whole season every year, and I’ve always believed that the gods meant us to do something with the time.",
      "I’d plant Amun’s land at Thebes first, Pharaoh, and then everybody else’s. It’s always been done in that order, and we’ve always been fed.",
      "I’d begin with the god’s fields, because the birds have found them already. I’ve had boys out there with sticks since sunrise, but they can’t be everywhere.",
    ],
    [
      "They should work on the monument, Pharaoh. I’d also ask you to have the god carved a little larger this time, because several people have mentioned to me that you came out taller than he did.",
      "I’d put some of them on the vines, Pharaoh. We’ve had to pour water for the god twice this month, and I’m the one who has to stand there and explain it to him.",
      "The grapes should come in first, Pharaoh. They’re so ripe that I can smell them from the altar, and in a few more days they’ll be fit for nothing but vinegar.",
    ],
  ],
  general: [
    [
      "Give them to me for the season, Pharaoh, while the fields are under water and nobody needs them. By the time the river goes down, I’ll have taught them to stand in a line and to stay in it when they’re frightened.",
      "I know that you need them for the planting, Pharaoh, but Kush knows when we plant as well as we do. I’m asking you to leave me enough men to watch the south.",
      "The granaries are about to be full, and everybody who owns a spear knows where they are. Leave me enough men to stand in front of them, Pharaoh.",
    ],
    [
      "I need men in the barracks, Pharaoh, and I need men in the brewery, because the first lot won’t stay for long without the second.",
      "Leave me some men, and keep the ovens lit for them. I tried drilling them on water once, when the beer ran out, and by the third day I was drilling eleven people.",
      "Leave me some men, Pharaoh, and enough beer to keep them. They can see the harvest being brought in from the barracks wall, and they know what it’s going to be made into.",
    ],
  ],
  governor: [
    [
      "I’d send them to the canals, great lord. It isn’t work that anybody will thank you for, but if they’re left to fill with mud this year, we’ll be carrying water in jars the year after.",
      "I’d plant the middle lands first, great lord. We feed two cities besides our own, and when we plant late, all three of them go hungry together.",
      "I’d send everybody that you have, great lord. Whatever’s still standing in the field a month from now will have been eaten by the mice, and they don’t pay tax on it.",
    ],
    [
      "I’d send them to the canals, great lord, and I’d begin with the ones in the middle lands. Some of them do happen to run past my own fields, but the water has to go past somebody’s.",
      "If you fill my fields with people, great lord, then I’ll fill your granary with grain, or I’ll fill as much of it as I can once my own costs have been taken out.",
      "I’d send them to the middle lands, great lord. Your scribes needn’t come all that way to count the sacks, because I’d be glad to do it for them myself.",
    ],
  ],
};

export const ADVICE_PLANS = {
  vizier: [
    [
      ["mine", 0, 2],
      ["site", 5],
      ["quarry", 4],
      ["canals", 3],
      ["ovens", 2],
    ],
    [
      ["mine", 0, 1],
      ["delta", 6],
      ["thebes", 4],
      ["ovens", 1],
      ["middle", 4],
      ["canals", 2],
    ],
    0,
  ],
  priest: [
    [
      ["site", 8],
      ["quarry", 4],
      ["ovens", 2],
      ["canals", 2],
    ],
    [
      ["thebes", 4],
      ["vines", 1, 3],
      ["site", 2],
      ["delta", 6],
      ["middle", 2],
      ["ovens", 1],
    ],
    0,
  ],
  general: [
    [
      ["ovens", 1, 3],
      ["barracks", 7],
      ["quarry", 3],
      ["site", 3],
      ["canals", 2],
    ],
    [
      ["ovens", 1, 2],
      ["barracks", 4],
      ["delta", 6],
      ["thebes", 3],
      ["middle", 4],
    ],
    0,
  ],
  governor: [
    [
      ["canals", 6],
      ["ovens", 2],
      ["quarry", 3],
      ["site", 3],
    ],
    [
      ["middle", 4],
      ["delta", 6],
      ["canals", 1],
      ["thebes", 3],
      ["ovens", 1],
    ],
    0,
  ],
};
