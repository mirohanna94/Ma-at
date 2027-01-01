// The four kinds of work, each on its own scroll in the scribe's room, and what people at court say about them.

export const STONES = [
  { n: "War", places: ["barracks", "border", "smithy"] },
  { n: "Building", places: ["site", "quarry", "old", "wood", "statues", "works"] },
  { n: "The land", places: ["canals", "newFields", "vines", "scrolls", "looms", "shipyard"] },
  { n: "The desert", places: ["mine", "copper", "refine", "crafts"] },
];

// `stone` is the kind of work somebody cares about, and `places` is the work that would satisfy them. `lines` are said with
// nobody there, with one crew, and with more.
export const AGENDAS = {
  enemy: {
    stone: "War",
    places: ["barracks", "smithy"],
    lines: [
      "They’re already marching, Pharaoh, and I’ve nobody new to put in front of them.",
      "One crew will help us, Pharaoh. I’d sleep better with another.",
      "Now we have enough to meet them with, Pharaoh.",
    ],
  },
  untrained: {
    stone: "War",
    places: ["barracks"],
    lines: [
      "Half of my men have never held a spear, Pharaoh. I’d like some people to train.",
      "I can make soldiers of these, Pharaoh, if they’re left with me for long enough.",
      "With this many, Pharaoh, I’ll have an army by the end of the year.",
    ],
  },
  ready: {
    stone: "War",
    places: ["barracks"],
    lines: [
      "Kush will notice if nobody is training here, Pharaoh.",
      "That’ll keep the barracks awake, Pharaoh.",
      "Nobody in Kush will trouble your children with this many men in the yard, Pharaoh.",
    ],
  },
  patrol: {
    stone: "War",
    places: ["border"],
    lines: [
      "Nobody has walked along the border for a while, Pharaoh, and I only know what the traders tell me about the other side of it.",
      "They’ll see whoever comes, Pharaoh, and they’ll have time to run and tell us.",
      "A goat couldn’t cross without somebody writing it down, Pharaoh.",
    ],
  },
  temple: {
    stone: "Building",
    places: ["site"],
    lines: [
      "The god is standing in a house without a roof, Pharaoh, and nobody has been sent to finish it.",
      "It’s a beginning, Pharaoh. I’ll tell the god that more are coming.",
      "The god will have his roof, Pharaoh, and he’ll know who sent the people.",
    ],
  },
  stone: {
    stone: "Building",
    places: ["quarry", "site"],
    lines: [
      "There’s hardly any stone left at the river, Pharaoh, and we can’t build with what we don’t have.",
      "That’ll bring us some stone, Pharaoh, though I wouldn’t begin a pyramid with it.",
      "We’ll have more stone than we know where to put, Pharaoh, and I’ve never minded that.",
    ],
  },
  offering: {
    stone: "Building",
    places: ["quarry"],
    lines: [
      "The god likes to see stone coming down the river, Pharaoh, and I’d like to have some to show him.",
      "I’ll bless the boats myself when they come in, Pharaoh.",
      "I’ll have to find more people to bless all of those boats, Pharaoh.",
    ],
  },
  canals: {
    stone: "The land",
    places: ["canals"],
    lines: [
      "The canals are full of mud, Pharaoh, and the next flood won’t wait until we’ve cleared them.",
      "They can clear the big canal, Pharaoh, but the small ones will have to stay as they are.",
      "The water will reach every field that it should, Pharaoh.",
    ],
  },
  upkeep: {
    stone: "The land",
    places: ["canals"],
    lines: [
      "Nobody will ever thank you for a clean canal, Pharaoh, but I’d still like to see somebody in them this season.",
      "Thank you, Pharaoh. It’s dull work, and it’s what feeds us.",
      "There won’t be a reed left in the canals, Pharaoh.",
    ],
  },
  vines: {
    stone: "The land",
    places: ["vines"],
    lines: [
      "There’s almost no wine left, Pharaoh, and nobody is looking after the vines.",
      "They’ll save most of the grapes, Pharaoh.",
      "It’ll be a good year for wine, Pharaoh.",
    ],
  },
  treasury: {
    stone: "The desert",
    places: ["mine", "refine"],
    lines: [
      "I can see the floor of the treasury, Pharaoh. I’d send somebody to the gold mine.",
      "It’s something, Pharaoh, and I’ll count it twice when it comes in.",
      "That’ll fill the treasury, Pharaoh. I only hope that they all come home.",
    ],
  },
  trade: {
    stone: "The desert",
    places: ["mine", "refine"],
    lines: [
      "I’ve captains waiting to be paid in gold, Pharaoh, and nobody is digging for it.",
      "I can show the captains that, Pharaoh, and ask them to wait for the rest.",
      "With that much gold, Pharaoh, I can buy whatever comes up the river.",
    ],
  },
  moreGold: {
    stone: "The desert",
    places: ["mine"],
    lines: [
      "Everything I bring you costs gold, Pharaoh, and I could bring you more if somebody were digging for it.",
      "That’ll please the men who sell to me, Pharaoh, and they aren’t easy to please.",
      "I’ll need bigger boats, Pharaoh.",
    ],
  },
  copper: {
    stone: "The desert",
    places: ["copper"],
    lines: [
      "There’s copper lying out there, Pharaoh, and every trader I meet asks me why we leave it.",
      "One crew will bring us some copper, Pharaoh, as long as the wells hold.",
      "We’ll have copper to spare, Pharaoh.",
    ],
  },
};

export const ASKED_BEFORE = "This is the third season that I’ve asked.";
export const STOPPED_ASKING =
  "{name} asked you for people three seasons in a row and was given none, and has stopped asking. It’s been noticed.";
// The stone beside the orders, with the boats and what the trades make.
export const BOATS_AND_TRADES = {
  boats: "Boats",
  choices: "What the trades are for",
  both: "Boats and trades",
};
