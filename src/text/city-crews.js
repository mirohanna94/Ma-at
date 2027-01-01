// The crews that each city sends: how they live at home, and what their foremen say when the pharaoh gives them a job.

// `home` is what a city's people send the palace each season that they're left at home, and `homeNote` says how they live
// there. `find` is what they come across by themselves now and then. What they're skilled at comes from their guild, if they
// have one (src/guilds/).
export const CREW_TRADES = {
  bub: [
    {
      home: { wine: 0.5 },
      homeNote: "At home they press their own wine",
      find: {
        gives: { wine: 1 },
        text: "A family in Bubastis has planted old vines behind the temple, and the first pressing was better than anybody expected. They’ve sent you {things}.",
      },
    },
  ],
  mem: [
    {
      home: { gold: 0.2 },
      homeNote: "At home they carve bowls and tables to sell",
      find: {
        gives: { stone: 2 },
        text: "Some boys in Memphis have found good limestone under the town’s rubbish heap. They’ve sent you {things}.",
      },
    },
    {
      home: { gold: 0.3 },
      homeNote: "At home they make rings and collars to sell",
      find: {
        gives: { gold: 1 },
        text: "An old jeweller in Memphis has swept his floor, as he does every few years, and burned the dust to see what was in it. He’s sent you {things}.",
      },
    },
  ],
  her: [
    {
      home: { grain: 1 },
      homeNote:
        "They have some of the widest farmland in Egypt, so at home they grow something in every season",
      find: {
        gives: { grain: 3 },
        text: "The people of Herakleopolis have drained a piece of marsh by themselves and sown it. They’ve sent you {things} from it.",
      },
    },
  ],
  hrm: [
    {
      home: { grain: 0.75 },
      homeNote: "At home they farm good black land, which gives them something in every season",
      find: {
        gives: { gold: 1 },
        text: "A captain from the coast bought every roll of papyrus that Hermopolis had. The town has sent you {things} as your part of it.",
      },
    },
  ],
  wst: [
    {
      home: { gold: 0.3 },
      homeNote: "At home they paint coffins for the rich",
      find: {
        gives: { gold: 1 },
        text: "A rich widow in Thebes wanted her whole tomb painted before she died, and she paid for it. The painter has sent you {things} in tax.",
      },
    },
    {
      home: { grain: 0.25 },
      homeNote: "At home they farm a little and hunt at the edge of the desert",
      find: {
        gives: { grain: 2 },
        text: "Thebes has had a good month of hunting in the desert. The hunters have sent you meat worth {things}.",
      },
    },
  ],
  sai: [
    {
      weaves: 1,
      home: { linen: 0.5 },
      homeNote: "At home they weave linen, and they sell most of it after the harvest",
      find: {
        gives: { gold: 1 },
        text: "A family of weavers in Sais sold a sail to a ship from Byblos, and they’ve sent you {things} as your part of it.",
      },
    },
  ],
  abd: [
    {
      home: { grain: 0.5 },
      homeNote: "At home they work the temple’s fields",
      find: {
        gives: { stone: 2 },
        text: "A wall that nobody remembers has come out of the sand at Abydos, with nothing written on it. The town has sent you {things} from it.",
      },
    },
  ],
  edf: [
    {
      home: { gold: 0.2 },
      homeNote: "At home they dig in the hills east of the town, where there’s a little gold",
      find: {
        gives: { gold: 2 },
        text: "Two brothers from Edfu found a small vein of gold a day’s walk from the town. It didn’t last long, and they’ve sent you {things}.",
      },
    },
  ],
  ele: [
    {
      home: { stone: 0.5 },
      homeNote: "At home they cut stone from the rocks beside the town",
      find: {
        gives: { stone: 3 },
        text: "The river has washed the sand off a shelf of granite beside Elephantine. The people there have sent you {things} from it.",
      },
    },
  ],
};

// People of a city that has no guild. What they send home is above.
export const FARMERS = {
  n: "farmers",
  note: "Farmers, who can do a bit of everything",
  counts: 0,
  paints: 0,
};

// Said by the foreman as his banner is put into its place.
export const FOREMAN_SAYS = {
  best: [
    "That’s what we were hoping for, Pharaoh. My people have done this since before they could walk, and they’d have been hurt if you’d asked anybody else.",
    "We’ll start tomorrow, Pharaoh. I’ve had the tools sharpened since the flood, because I thought that you might send for us.",
  ],
  taught: [
    "My people learned this at the school that you gave them, Pharaoh, so they’ll be glad to show you what they can do.",
    "We can start tomorrow, Pharaoh. There was a time when we only knew it from doing it wrong, and that’s a long time ago now.",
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
    newFields:
      "They’re {trade}, Pharaoh, but everybody’s uncle has a field somewhere, so we’ll know which end of the hoe to hold. It’s hard ground, that, because nothing has ever grown in it. We’ll leave it black.",
    border:
      "They’re {trade}, Pharaoh, and you want them to sit on a hill in the dark and wait for robbers. We’ll light fires, so that it looks as if there are more of us. I only hope that nobody comes near enough to count.",
    vines:
      "I like wine as much as anybody, Pharaoh, but I’ve never cut a vine in my life, and neither have they. You’re sending {trade} into a vineyard, and I’m a little sorry for the vineyard.",
    barracks:
      "They’re {trade}, Pharaoh. I’ll tell them to stand up straight, and the commander can shout at them, but I’d be lying if I said that they frightened me.",
    copper:
      "I don’t know anything about copper, Pharaoh, except that it’s heavy and that somebody else has always dug it up. They’re {trade}. I’ll ask the herders to show us how to stay alive out there, and we’ll learn the rest.",
    refine:
      "They’re {trade}, Pharaoh, and you want them to melt gold. We’ll be careful with it. I can’t promise that none of it will go up with the smoke, at least until they’ve learned what they’re looking at.",
    smithy:
      "We’ll build a fire and see what comes out of it, Pharaoh. My people are {trade}, so I wouldn’t like to stand behind the first spear that they make. Give them a few years, and it may be different.",
    crafts:
      "A bowl, Pharaoh? We can try. My people are {trade}, and I’ve only ever bought a bowl. I expect that the first ones will hold soup if you’re quick about it. I’m only glad that nobody has to fight with them.",
    scrolls:
      "They’re {trade}, Pharaoh, and none of us has ever made papyrus. I’m told that the reeds have to be cut green and pressed the same day, so we’ll try it. I’d ask your scribes to be patient with us, because the first sheets are going to have holes in them.",
    looms:
      "They’re {trade}, Pharaoh, and most of them have never sat at a loom. My wife has, and she laughed when I told her. We’ll make you something that covers a man, and in a few years it may even be something that he’d choose to wear.",
    statues:
      "They’re {trade}, Pharaoh, and you want them to carve somebody’s face. We can cut stone up, I think. It’s knowing when to stop that worries me. I’d begin with something that’s far away from the road.",
    wood: "They’re {trade}, Pharaoh, and you want them to cut acacia. It’s all thorns, and it’s harder than the axe is. We’ll manage. But I’d like you to know that when we come back, nobody will want to sit next to us.",
    works:
      "They’re {trade}, Pharaoh, and none of us could build a wall that you’d want to sleep behind. But there’ll be builders there to shout at us, so we’ll carry what they point at, and we’ll put it down where they say.",
    shipyard:
      "I asked whether they’d let us use the axes, Pharaoh, and the boatmen laughed for quite a long time. My people are {trade}. We’ll hold the planks still and carry the ropes, and somebody who knows about boats can do the rest.",
    mine: "My people have never lived without the river beside them, Pharaoh. They’re {trade}. They’ll go, because you’ve asked them to, but I’d like you to know what it is that you’ve asked.",
  },
  proud: [
    "We’ll do it, Pharaoh, and we’ll do it properly. But my people spent years learning to be {trade}, and I’ve just had to tell them that somebody wants them for this.",
    "You’ll have no complaints about the work, Pharaoh. You may hear a few about whose work it is, because they’re {trade}, and they thought that you knew.",
  ],
  unhappy:
    "We’ll go, Pharaoh, because it’s an order. I won’t tell you that they’re glad about it. They haven’t been glad about anything that came from the palace for a good while now.",
  home: "They’ll be home before dark if the wind’s good, Pharaoh, and the fields can use them.",
};

export const CREW_NOTES = {
  grown: "{city} has grown, and it can send another crew. A new banner stands in the field.",
  shrunk:
    "{city} has lost so many people that it can’t send as many crews. One of its banners has been taken down.",
  dead: "{dead} of the dead belonged to {city}. The crew’s banner came home ahead of them, so the city knew before anybody told it.",
  tax: "The people who stayed at home have paid their taxes. They came to {things}.",
  tribute: "{cities} sent more than its tax, as a tribute, because people there love you.",
  tributes: "{cities} sent more than their tax, as a tribute, because people there love you.",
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
  title: "At home",
  tax: "The people who stay work for themselves, and they pay you tax on what they make. This season it comes to {things}.",
  tribute: "{cities} is sending more than its tax, as a tribute, because people there love you.",
  tributes: "{cities} are sending more than their tax, as a tribute, because people there love you.",
  empty: "There’s nobody left at home, so nothing comes in from there.",
};
export const PICK_A_PLACE = "Now choose where they go.";

// Said about one crew, after how they live at home.
export const PAYS_TAX = "{home}, and they pay you {things} in tax each season.";
export const PAYS_TRIBUTE =
  "{home}. Their tax would be less, but people there love you, so they send you {things} each season as a tribute.";
