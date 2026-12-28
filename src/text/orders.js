// Words for the pharaoh's orders, the crews that carry them out, and the towns that learn.
export const CREW_WORK = {
  site: "Build",
  quarry: "Bring stone from Swenet",
  old: "Take stone from the old temple",
  canals: "Mend the canals",
  vines: "Tend the vineyards",
  barracks: "Train soldiers",
  mine: "Dig for gold",
  copper: "Dig for copper",
};

export const CREWS_WENT_HOME = [
  "There wasn’t enough grain to feed every crew, so one of them has gone home.",
  "There wasn’t enough grain to feed the crews, so some of them have gone home.",
];

// `none` is for a season when there is nothing to spare.
export const ADVISER_LINES = {
  vizier: {
    crews:
      "I’d keep the building going, Pharaoh, and I’d bring in stone as well if we can feed the people who cut it. I’ve left enough in the store for everybody to eat until the harvest.",
    notBuilding:
      "Nothing’s being built yet, Pharaoh, so I’d have people cut stone and mend the canals, and then we’ll be ready when you choose. I’ve left enough in the store for everybody to eat until the harvest.",
    greedy:
      "I’d send a crew to the gold mine before anything else, Pharaoh, because the treasury’s lower than I like to see it. The building can have whoever we can still feed.",
    none: "I wouldn’t feed any crews this season, Pharaoh. What’s in the store will only just last the towns until the harvest, and I’d rather be told that I was too careful.",
  },
  priest: {
    crews:
      "I’d put them to building, Pharaoh, and then I’d bring stone so that they don’t have to stop. I’ve always believed that the gods give us more than we can eat so that we’ll do something with it.",
    notBuilding:
      "I’d bring stone, Pharaoh, although there’s nothing to build with it yet. If it’s already lying there, then you may find it easier to decide what the gods should have.",
    none: "There isn’t enough to feed them, Pharaoh, and I won’t ask people to build for a god on an empty stomach. Let’s wait for the harvest.",
  },
  general: {
    crews:
      "Give them to me, Pharaoh. If I can feed them until the harvest, then I can teach them to stand in a line, and to stay in it when they’re frightened.",
    none: "I’d like more men, Pharaoh, but I can’t train people who haven’t eaten. Ask me again when the grain’s in.",
  },
  governor: {
    crews:
      "I’d send them to the canals, great lord. It isn’t work that anybody will thank you for, but if they’re left to fill with mud, then the next bad flood will be a good deal worse.",
    none: "I’d leave everybody where they are, great lord. The towns will need all of what we have, and they’ll be counting it as carefully as I do.",
  },
};

// The overseer's guess, by how many seasons are left.
export const ESTIMATES = [
  [1, "The overseer thinks it’ll be finished this season"],
  [2.6, "The overseer thinks it’ll take less than a year"],
  [5, "The overseer says a year, or perhaps two"],
  [8.5, "The overseer says two or three years"],
  [14, "The overseer says three or four years, if nothing goes wrong"],
  [Infinity, "The overseer would rather not say how long it’ll take"],
];
export const NO_BUILDERS = "Nobody is building";

export const TOWN_CRAFTS = {
  masons: {
    n: "masons",
    learn: "Teach them to cut and lay stone.",
    learnSub: "When they’re grown, buildings rise half as fast again and need a third less stone",
    learning: "Men-nefer’s children are learning to lay stone. You can hear it from the river.",
    grown:
      "The children of Men-nefer are grown, and they’re masons. Your buildings go up half as fast again, and less stone is wasted.",
    better: "Another year of masons has grown up at Men-nefer, taught by the first. Nobody builds like them.",
    lost: "Most of Men-nefer’s masons died in the war. There’s hardly anybody left there who could teach the next ones.",
  },
  boats: {
    n: "boatmen",
    learn: "Teach them to build and sail boats.",
    learnSub: "When they’re grown, more stone comes down the river, and they trade for gold",
    learning: "Men-nefer’s children are learning the river. There are small boats tied up everywhere.",
    grown:
      "The children of Men-nefer are grown, and they’re boatmen. More stone comes down the river, and they’ve started to trade.",
    better:
      "Another year of boatmen has grown up at Men-nefer. They know every sandbank from there to Swenet.",
  },
  farmers: {
    n: "farmers",
    learn: "Teach them to farm.",
    learnSub: "When they’re grown, the Delta brings in a quarter more grain",
    learning: "Men-nefer’s children are learning to farm. They’re out in the fields before the sun is.",
    grown:
      "The children of Men-nefer are grown, and they’re farmers. The Delta will bring in a quarter more grain.",
    better: "Another year of farmers has grown up at Men-nefer. The Delta has never been kept so well.",
  },
};

export const CHILDREN_QUESTION = {
  first:
    "The scribes have counted the children at Men-nefer, Pharaoh, and there are more than two hundred who are old enough to learn a trade. If nobody decides, they’ll learn whatever their parents happen to do. What would you like Men-nefer to be good at when they’re grown?",
  again:
    "There’s another year of children at Men-nefer who are old enough to learn, Pharaoh. The town’s people are {craft} now, so the children could learn from them and become better still. Or you could have them learn something else, but then there won’t be anybody to keep the old trade going.",
  cost: "How much will it cost us?",
  costAnswer:
    "The people who teach them won’t be in the fields, Pharaoh, so Men-nefer will send us less grain at each harvest until it’s done. It takes about two years. If you go there and spend a week with the children, they’ll work harder, because they’ll want to show you something when you come back.",
  chosen: "Then I’ll write to Men-nefer today, Pharaoh. They’ll start as soon as the letter arrives.",
};

export const OLDER_CHILDREN =
  "Some children at Men-nefer who began to learn before your time are grown now. They’ve joined your builders.";

// What the workers' menu says once the orders are carved, and when the pharaoh takes them back.
export const CARVED = "Your orders are carved, and the foremen have already read them out.";
export const NEW_BUILDING =
  "There’s a new building to raise since you gave these orders, so nobody will be surprised that you’re changing them.";

// From nobody minding to everybody minding. See patienceLost in rules/changed-orders.js.
export const CHANGING = [
  "The foremen have only just read these out, but they can be called back if you have thought better of it.",
  "You changed your orders not long ago, and the foremen had to walk everybody back. If you do it again, people will start to say that the pharaoh can’t decide.",
  "The foremen have begun to wait a day before they move anybody, in case you change your orders again. It’s being talked about at court, and nobody there means it kindly.",
  "Nobody unpacks their tools any more when your orders are read out, because they expect to be sent somewhere else by evening. They’re asking each other whether anybody is ruling Egypt.",
];
