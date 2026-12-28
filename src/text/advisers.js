// What each adviser says about the season's work, and the plan behind it.

export const ADVICE_LINES = {
  vizier: [
    [
      "Stone, while the water is high. The boats can float it right up to the door. I’ve kept a few back for the dykes.",
      "Nearly everyone to the fields. It’s dull advice. Pharaohs who ignore it get remembered for it.",
      "Whoever planted it should pick it. After that we can argue about what to do with it.",
    ],
    [
      "Stone, Pharaoh. And two hundred for the gold mine. The treasury is thin, and so am I.",
      "The fields, yes. But keep some at the gold mine. Nobody will miss them until about harvest.",
      "Bring in the grain, and keep the mine open. Gold doesn’t go off.",
    ],
  ],
  priest: [
    [
      "Build. The river gives us a whole season with nothing to do, and I don’t believe that the gods did that by accident.",
      "Amun’s land at Thebes first. Then everybody else’s.",
      "The god’s fields, before the birds get to them. The god is patient. The birds aren’t.",
    ],
    [
      "The monument, Pharaoh. Carve the god a little larger this time. He noticed.",
      "Put some of them on the vines. A god who finds water on his table starts looking at other tables.",
      "The grapes, Pharaoh. I can smell them from the altar.",
    ],
  ],
  general: [
    [
      "Give them to me for the season. Nobody’s farming, so nobody can complain. They’ll complain anyway, but they’ll do it in rows.",
      "I know that it’s planting. Kush knows it too. Leave me some men.",
      "The granaries are about to be full, and everyone who owns a spear knows where they are. Leave me some men.",
    ],
    [
      "Men to the barracks and men to the brewery. If you have to choose, please don’t.",
      "Leave me some men, and keep the ovens lit. I tried drilling them on water once.",
      "Leave me some men, and enough beer that they stay.",
    ],
  ],
  governor: [
    [
      "The canals, great lord. Nobody ever carved a picture of a canal, and everybody drinks out of one.",
      "The middle lands first. We feed two cities, and we’re thanked by neither.",
      "All hands, great lord. A sack that’s left in the field belongs to the mice.",
    ],
    [
      "The canals. The ones in the middle lands, mostly. That’s where the water is.",
      "Fill my fields and I’ll fill your granary. Most of it, anyway.",
      "Send them to the middle lands. I’ll count the sacks myself, to save your scribes the trouble.",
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
