// Words for the one big order the pharaoh gives each season.
export const ORDER_LINES = {
  farm: ["Plant as much as we can", "Bring in every last sheaf"],
  stone: "Bring stone from Aswan",
  build: "Build",
  canals: "Mend the canals",
  army: "Train soldiers",
  gold: "Send 200 people to the gold mine",
  rush: "Send 600 people to the gold mine",
};

// What it costs to choose something other than the fields while the fields need people.
export const LESS_FARMING = ["", "Less gets planted", "Some of the harvest stays in the fields"];

export const TOWN_CRAFTS = {
  masons: {
    n: "masons",
    learn: "Teach them to cut and lay stone.",
    learnSub: "When they’re grown, buildings rise half as fast again and need a third less stone",
    learning: "Memphis’s children are learning to lay stone. You can hear it from the river.",
    grown:
      "The children of Memphis are grown, and they’re masons. Your buildings go up half as fast again, and less stone is wasted.",
    better: "Another year of masons has grown up at Memphis, taught by the first. Nobody builds like them.",
    lost: "Most of Memphis’s masons died in the war. There’s hardly anybody left there who could teach the next ones.",
  },
  boats: {
    n: "boatmen",
    learn: "Teach them to build and sail boats.",
    learnSub: "When they’re grown, more stone comes down the river, and they trade for gold",
    learning: "Memphis’s children are learning the river. There are small boats tied up everywhere.",
    grown:
      "The children of Memphis are grown, and they’re boatmen. More stone comes down the river, and they’ve started to trade.",
    better: "Another year of boatmen has grown up at Memphis. They know every sandbank from there to Aswan.",
  },
  farmers: {
    n: "farmers",
    learn: "Teach them to farm.",
    learnSub: "When they’re grown, the Delta brings in a quarter more grain",
    learning: "Memphis’s children are learning to farm. They’re out in the fields before the sun is.",
    grown:
      "The children of Memphis are grown, and they’re farmers. The Delta will bring in a quarter more grain.",
    better: "Another year of farmers has grown up at Memphis. The Delta has never been kept so well.",
  },
};

export const CHILDREN_QUESTION = {
  first:
    "The scribes have counted the children at Memphis, Pharaoh, and there are more than two hundred who are old enough to learn a trade. If nobody decides, they’ll learn whatever their parents happen to do. What would you like Memphis to be good at when they’re grown?",
  again:
    "There’s another year of children at Memphis who are old enough to learn, Pharaoh. The town’s people are {craft} now, so the children could learn from them and become better still. Or you could have them learn something else, but then there won’t be anybody to keep the old trade going.",
  cost: "How much will it cost us?",
  costAnswer:
    "The people who teach them won’t be in the fields, Pharaoh, so Memphis will send us less grain at each harvest until it’s done. It takes about two years. If you go there and spend a week with the children, they’ll work harder, because they’ll want to show you something when you come back.",
  chosen: "Then I’ll write to Memphis today, Pharaoh. They’ll start as soon as the letter arrives.",
};

export const OLDER_CHILDREN =
  "Some children at Memphis who began to learn before your time are grown now. They’ve joined your builders.";
