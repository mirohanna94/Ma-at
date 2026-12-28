// The crews that each city sends: what they are best at, and what their foremen say when the pharaoh gives them a job.

// `best` is the work they were raised to, and `good` is close to it. `n` is what the people are called.
export const CREW_TRADES = {
  bub: [{ n: "vine growers", best: ["vines"], good: ["canals"], note: "Best in the vineyards" }],
  mem: [{ n: "masons", best: ["site"], good: ["quarry", "old"], note: "Best at building" }],
  her: [{ n: "canal builders", best: ["canals"], good: ["vines"], note: "Best on the canals" }],
  hrm: [
    {
      n: "papyrus makers",
      best: [],
      good: [],
      counts: 1,
      note: "They write down who ate what, so any job they join needs less grain",
    },
  ],
  wst: [
    {
      n: "tomb painters",
      best: [],
      good: ["site"],
      paints: 1,
      note: "What they help to build is loved more",
    },
    { n: "archers", best: ["barracks"], good: [], note: "Best as soldiers" },
  ],
  sai: [
    {
      n: "weavers",
      best: [],
      good: ["quarry"],
      weaves: 1,
      note: "At home they weave linen, which sells for gold after the harvest",
    },
  ],
  abd: [{ n: "stone carvers", best: ["old"], good: ["site"], note: "Best at taking an old wall apart" }],
  edf: [{ n: "coppersmiths", best: ["barracks"], good: ["mine"], note: "They bring their own spears" }],
  ele: [{ n: "granite cutters", best: ["quarry"], good: ["old"], note: "Best at the quarry" }],
};

// Said by the foreman as his banner is put into its place.
export const FOREMAN_SAYS = {
  best: [
    "That’s what we were hoping for, Pharaoh. My people have done this since before they could walk, and they’d have been hurt if you’d asked anybody else.",
    "We’ll start tomorrow, Pharaoh. I’ve had the tools sharpened since the flood, because I thought that you might send for us.",
  ],
  good: [
    "It isn’t quite our own trade, Pharaoh, but it’s near enough, and there are a few old men with us who’ve done it before.",
    "We can do that, Pharaoh. We’ll be a little slower than the best of them, and a good deal faster than the worst.",
  ],
  other: {
    site: "We’ll carry whatever they tell us to carry, Pharaoh. But my people are {trade}, and I’d be happier if somebody else decided where the stones go.",
    quarry:
      "You want {trade} in a quarry, Pharaoh. We’ll go, and we’ll do our best, but please don’t count on much, because I don’t think that any of them has ever held a stone hammer.",
    old: "We’ll take it down if you tell us to, Pharaoh. I only hope that somebody there will show {trade} which stone to begin with, so that the rest doesn’t come down on us.",
    canals:
      "It’s only mud, Pharaoh, so I expect that {trade} can learn it. It’s a pity, though, because there’s nobody at home now to do the work that we’re good at.",
    vines:
      "I like wine as much as anybody, Pharaoh, but I’ve never cut a vine in my life, and neither have they. You’re sending {trade} into a vineyard, and I’m a little sorry for the vineyard.",
    barracks:
      "They’re {trade}, Pharaoh. I’ll tell them to stand up straight, and the commander can shout at them, but I’d be lying if I said that they frightened me.",
    mine: "My people have never lived without the river beside them, Pharaoh. They’re {trade}. They’ll go, because you’ve asked them to, but I’d like you to know what it is that you’ve asked.",
  },
  unhappy:
    "We’ll go, Pharaoh, because it’s an order. I won’t tell you that they’re glad about it. They haven’t been glad about anything that came from the palace for a good while now.",
  home: "They’ll be home before dark if the wind’s good, Pharaoh, and the fields can use them.",
};

export const CREW_NOTES = {
  grown: "{city} has grown, and it can send another crew. A new banner stands in the field.",
  shrunk:
    "{city} has lost so many people that it can’t send as many crews. One of its banners has been taken down.",
  dead: "{dead} of the dead belonged to {city}. The crew’s banner came home ahead of them, so the city knew before anybody told it.",
  linen: "The weavers of {city} sold their linen for {gold} gold.",
  painted: "People have come from three cities away to look at what the painters of Thebes did there.",
  homesick:
    "The crew from {city} has been away for more than a year, and its foreman asks when they can see their children.",
};

// Each district of Egypt had a sign, carried on a pole with a crosspiece. These are the signs themselves, as the Egyptians
// wrote them. Abydos lay in the district of Thinis.
export const EMBLEMS = {
  mem: "\u{13220}", // the white wall
  sai: "\u{13224}", // Neith, the crossed arrows
  bub: "\u{13233}", // the royal child
  ele: "\u{13236}", // the land of the bow
  edf: "\u{13237}", // the throne of Horus
  wst: "\u{13239}", // the sceptre, with its feather and ribbon
  abd: "\u{1323D}", // the great land
  hrm: "\u{13246}", // the hare
  her: "\u{1324C}", // the tree
};

export const OPINIONS = [
  [35, "{n}, their foreman, has little good to say about you."],
  [62, "{n}, their foreman, keeps what he thinks of you to himself."],
  [101, "{n}, their foreman, speaks well of you."],
];
export const SHORT_OF_PEOPLE = "They’re short of people, because {dead} have died and not been replaced.";
export const FIELD = {
  title: "At home, in the fields",
  water: "The fields are under water, so nobody is missed there this season.",
  empty: "There’s nobody left in the fields.",
};
export const PICK_A_PLACE = "Now choose where they go.";
