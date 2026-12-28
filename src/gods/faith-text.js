// What gets about when a city's faith is changing. No numbers: the player reads it in what people say and do.

export const SIGNS = {
  // The first thing anybody notices. It depends on who sent them.
  first: {
    any: "People from {home} have taken a house at {city}. They sing to {newGod} in the evenings, with the door open.",
    generous:
      "People from {home} are giving out bread at {city}, and they don’t ask for anything. They say that {newGod} sent it.",
    gentle:
      "People from {home} have been sitting up with the sick at {city}. They say that {newGod} asked them to.",
    harsh:
      "Somebody from {home} is telling people at {city} that their bad years are their own fault, for praying to {god}.",
    grasping:
      "Somebody from {home} has been buying supper for the most important people at {city}, and talking about {newGod}.",
    devout:
      "Somebody from {home} stands on the quay at {city} every morning and tells people what {newGod} has done.",
  },
  second: [
    "Seven babies were named at {city} this season, and four of them were named after {newGod}.",
    "Somebody has built a small shrine to {newGod} at {city}, behind the potters. There are fresh flowers on it every day.",
    "On {god}’s feast day at {city} there was room to sit down. The house where they sing to {newGod} was full.",
  ],
  recast: "The golden {god} outside {city} was melted down, and the same gold was made into {newGod}.",
  gone: "The people from {home} have packed up and left {city}. Nobody was coming to hear about {newGod} any more.",
};

// What a priest does for people, or to them.
export const DEEDS = {
  good: {
    any: "The temple of {god} at {city} mended the well that everybody uses, and didn’t send anybody a bill.",
    generous:
      "The temple of {god} at {city} opened its own store, and nobody there went to bed hungry this month.",
    gentle: "A boy at {city} was caught stealing from {god}’s table. The priest gave him a job, and supper.",
    open: "At {city} they opened the inner doors, and let ordinary people stand and look at {god}.",
  },
  bad: {
    any: "The temple of {god} at {city} has begun asking for a gift before it will hear a prayer.",
    grasping: "The temple of {god} at {city} took a widow’s field because she owed it two sacks.",
    harsh: "A man at {city} was beaten by {god}’s doorkeepers for sitting down during a hymn.",
    guarded:
      "The temple of {god} at {city} has shut its gates to anybody who isn’t a priest, and won’t say why.",
  },
};
