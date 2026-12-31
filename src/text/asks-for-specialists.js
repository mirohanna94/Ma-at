// What people say when they want the people of a guild for something that isn't their trade. They have to ask, and they have to say
// who it is. {people} is a group, for example "artisans of Thebes".

// The vizier, when there isn't enough grain. How it begins depends on the trade.
export const NO_BREAD = {
  scribes:
    "The {people} have worked it out themselves, Pharaoh, and brought me the answer very neatly written. There isn’t enough grain for them to go on writing.",
  builders:
    "Nobody lays a stone straighter than the {people}, Pharaoh, but it takes a lot of bread to lift one, and we’re running out of bread.",
  artists:
    "The {people} may be the finest we’ve ever had, Pharaoh, but they won’t be able to work if they can’t eat, and there isn’t enough grain to last.",
  smiths:
    "I like to hear the hammers of the {people}, Pharaoh, because it means that we’re making something. But nobody can eat a spear, and the grain is running out.",
  soldiers:
    "The {people} will tell you that they’re ready for anything, Pharaoh. I’ve seen what’s left in the store, and I’d like them to be ready for that.",
  woodcutters:
    "The acacias will still be standing next year, Pharaoh, and I want the {people} to be standing too. There isn’t enough grain to keep them in the woods.",
  boatmen:
    "The {people} have asked me when the next grain boat is coming, Pharaoh, and I had to tell them that there isn’t one. They’re the ones who’d have been sailing it.",
  merchants:
    "The {people} have offered to buy us some grain, Pharaoh, and then they told me what it costs this year. I think that we’d better grow it.",
  keepers:
    "The {people} look after the dead very well, Pharaoh, and I’d like them not to have any more of them this year. There isn’t enough grain to last.",
  physicians:
    "The {people} came to see me about the thin children in the villages, Pharaoh. They say that there’s nothing wrong with them that bread wouldn’t mend, and we’re running out of it.",
  winemakers:
    "The {people} have wine for three feasts, Pharaoh, and we haven’t got the bread for one of them.",
  papyrusmakers:
    "I need papyrus as much as anybody, Pharaoh, but I’ve been using it to write down how little grain there is. We can’t go on feeding the {people} from the store.",
  weavers:
    "The {people} haven’t left their looms since the last feast, Pharaoh, and it’s beautiful linen. But we can’t eat it, and there isn’t enough grain to last.",
  miners:
    "Every loaf that the {people} eat has to be carried out to them, Pharaoh, and soon there won’t be any to carry.",
};
export const VIZIER_ASKS = {
  fields:
    " Have them work the fields this season, and they can go back to their own work as soon as there’s enough.",
  flood:
    " The fields are under water, so there’s nothing for them to dig, but they’d eat less at home with their families. Let them stay there until the river goes down.",
  others: " I’d have to ask the same of the {others}.",
  question: "What happens to their own work?",
  answer:
    "It stops, Pharaoh. Nobody will forget how it’s done in one season, but nothing will be finished either, and they won’t thank us for it. I’d sooner have them angry than hungry.",
  yes: "Have them do it, for now.",
  yesSub: "They go back to their own trade once there’s enough grain",
  no: "No. They stay at their trade.",
  noSub: "The grain may not last",
  agreed:
    "I’ll tell them myself, Pharaoh. It’s easier to hear from somebody who’ll be eating the same bread.",
  refused:
    "Then they’ll stay where they are, Pharaoh, and I’ll make what we have go as far as I can. I’ve told you how far I think that is.",
  note: "The {people} have gone home from their own work for now, because there wasn’t enough grain.",
};

// Said in the scribe's room, after what somebody wants. By the kind of work that they'd be taken for.
export const TAKEN_FOR = {
  barracks: [
    "I’ve nobody left to ask for but the {people}. I know that they’ve a trade, and I know that they’re good at it. Lend them to me for one season, and I’ll teach them which end of a spear to hold.",
    "Give me the {people}. They’re strong, they’re used to being told what to do, and their work will keep until the harvest. If Kush comes, it won’t.",
  ],
  border: [
    "Let me have the {people} for a season. They needn’t fight anybody. They only have to walk along the hills, and run if they see dust.",
    "I’d like to borrow the {people} for it. People who do fine work all day have good eyes, and out there I need eyes more than I need arms.",
  ],
  smithy: [
    "I’d take the {people} away from their own work for a season, if you’ll let me, and stand them at the fires.",
  ],
  canals: [
    "The farmers are all spoken for, so I have to ask you for the {people}. They won’t like the mud. But if the banks give way, then it’ll be in their workshops as well.",
  ],
  site: [
    "There are no farmers to spare, so I’m asking for the {people}. It isn’t what they were taught, but they could carry and mix for a season, and then go back.",
  ],
  quarry: [
    "There are no farmers left to send, so it would have to be the {people}. I know what they’re worth at their own work, and I’d only want them for the season.",
  ],
  mine: [
    "It would have to be the {people}, because everybody else is taken. It’s a waste of clever hands to give them a basket of rock, I know, and I’d only ask it for one season.",
  ],
  other: [
    "It would have to be the {people}, because there’s nobody else. I know that they’ve a trade of their own, so I’d only want them for the season.",
  ],
};
// The vizier, when the plan needs somebody and there's nobody left but people with a trade.
export const PLAN_NEEDS = {
  wish: "You told me what you’d like to see, Pharaoh, and there’s nobody left whom I could put to work on it.",
  banks: "The banks are in a bad way, Pharaoh, and I’ve nobody left to send to them.",
};
export const LENT = {
  yes: "Thank you, Pharaoh. I’ll see that they’re back at their own work when the season’s over.",
  no: "Then I’ll leave them where they are, Pharaoh, and see how far I get without them.",
};
