// Words for copper and gold: the crews who work metal, the boats that carry it, and the people who take some of it.
export const SHOP_WORK = {
  refine: "Refine gold",
  smithy: "Make weapons",
  crafts: "Make copper goods",
  scrolls: "Make papyrus",
  looms: "Weave linen",
  wood: "Work the acacia woods",
  statues: "Carve statues",
};

// Said on the stones about people who work at one trade in their own city.
export const SHOPS = {
  stay: "They stay in their own city until you take them out",
  refineEmpty:
    "Nobody refines the gold from your mine, so it comes to the palace just as it was dug, and it’s worth less.",
  smithyEmpty: "Copper goes by boat to the city whose people you put here.",
  waiting: "{things} is waiting at the river, because nobody works it.",
  coming: "{things} on the way to {city}, {when}",
  there: "{things} has reached {city}",
  nothing: "No {metal} is on its way to them",
  armed: "You have {quality} weapons for {men} men",
};
export const WHEN = [
  "there any day",
  "there in a month",
  "there in two months",
  "there in three months",
  "there in four months",
  "there in about a season",
  "there in more than a season",
];
export const QUALITY = [
  [0.3, "rough"],
  [0.85, "good"],
  [2, "very fine"],
];

// How well the people of a crew work metal, said about them.
export const CRAFT_SKILL = {
  refine: {
    other: "They’re still learning to refine gold, so they waste nearly as much as they gain.",
    good: "They know how to refine gold now.",
    taught: "They learned it at a school, and very little of the gold is wasted.",
    best: "Nobody in Egypt refines gold better.",
  },
  smithy: {
    other: "They’re still learning to make weapons, and what they make is rough.",
    good: "They know how to make good weapons.",
    taught: "They learned it at a school, and every spear comes out straight.",
    best: "Nobody in Egypt makes better weapons.",
  },
  crafts: {
    other: "They’re still learning to work copper, and their bowls leak.",
    good: "They know how to make good things out of copper.",
    taught: "They learned it at a school, and their bowls are smooth inside and out.",
    best: "Nobody in Egypt makes better things out of copper.",
  },
  scrolls: {
    other: "They’re still learning to make papyrus, so a lot of it tears.",
    good: "They know how to make good papyrus.",
    taught: "They learned it at a school, and hardly a sheet of it tears.",
    best: "Nobody in Egypt makes better papyrus.",
  },
  looms: {
    other: "They’re still learning to weave, so the thread keeps breaking.",
    good: "They know how to weave good linen.",
    taught: "They learned it at a school, and the cloth is even from one end to the other.",
    best: "Nobody in Egypt weaves better linen.",
  },
  wood: {
    other: "They’re still learning to cut acacia, and it takes them a week to get through one tree.",
    good: "They know how to bring a tree down where they want it.",
    taught: "They learned it at a school, and they know how to split a trunk without spoiling it.",
    best: "Nobody in Egypt cuts acacia better.",
  },
  statues: {
    other: "They’re still learning to carve, so they go slowly and leave the hands until last.",
    good: "They know how to carve a good statue.",
    taught: "They learned it at a school, and they aren’t afraid of the hands any more.",
    best: "Nobody in Egypt carves better.",
  },
};
export const CRAFTSMEN = { refine: "goldsmiths", smithy: "coppersmiths", crafts: "coppersmiths" };

export const METAL_NOTES = {
  refined:
    "{city} has refined gold from the mine. It would have been worth {raw} gold as it was dug, and now it’s worth {gold} gold.",
  asDug:
    "{city} has nobody to refine gold any more, so what was waiting there came to the palace as it was dug.",
  made: "{city} has made {quality} weapons for {men} men out of its copper.",
  good: "The crew of {city} has worked metal for long enough to be good at it.",
  best: "{city} has become known for its {craftsmen}. People raised beside the fires are the best that Egypt has.",
  found:
    "There’s copper in the eastern hills, on the way to the Red Sea. You can send a crew there when you give your orders.",
  stolen:
    "The boat to {city} set out with {left} {metal} and arrived with {came}. It had stopped for a night at {thief}.",
  raided: "Herders stopped the donkeys from the copper mine and took {lost} copper.",
  returned: "{thief} has sent back the {lost} {metal} that was taken.",
  hidden: "The {lost} {metal} was found under the floor of a store in {thief}.",
};

const herder =
  "I keep goats in the eastern hills, Pharaoh, four days from the river on the way to the Red Sea. My wife put some green stones around her fire last winter because she liked the colour, and in the morning something red had run out of them and gone hard. I’ve brought it with me. I think that it’s copper, and there’s a whole hill of the green.";
export const HERDER = {
  role: "A herder from the eastern desert",
  open: herder,
  again:
    "You sent me home with my stone the last time, Pharaoh, and I didn’t mind it. But a trader has been to look at the hill since then, and he’s been asking how deep the green goes. I’d sooner that it was you who knew.",
  water: {
    t: "Is there water?",
    text: "There’s one well, half a day from the hill, and my wife’s people have drunk from it for longer than anybody can remember. It’s enough for us and the goats. I don’t know what it would be for two hundred people, and I’d be lying if I said that I hadn’t thought about it on the way here.",
  },
  why: {
    t: "Why did you bring it to me?",
    text: "Because I’d have had to sell it to somebody, Pharaoh, and he’d have asked me where I got it, and then he’d have asked again less politely. If you know about it, then nobody has a reason to follow me home.",
  },
  send: "Send people back with him to look at the hill.",
  sent: "Then I’ll walk slowly, Pharaoh, because people from the river always think that they can carry less water than I tell them to. You’ll hear from us before the season’s out.",
  no: "Thank him, and send him home.",
  gone: "I’ll go, Pharaoh. If you ever want it, it isn’t the kind of thing that moves.",
};

export const REPORT = {
  open: "The people who went with the herder are back, Pharaoh, and it’s true. The whole hill is green with copper. The only water is the well that he told you about, and his wife’s people were sitting beside it when ours arrived. They were very polite. They’d like to know what’s going to happen to their well.",
  what: {
    t: "What would we do with the copper?",
    text: "It’s melted there, beside the mine, Pharaoh, because nobody wants to carry a hill across a desert. Then the bars go to the river on donkeys, and by boat to whichever city you’ve chosen to make weapons. Any town can beat out a spear. Edfu’s people were raised to it, and the army would feel the difference.",
  },
  risk: {
    t: "What if we just use the well?",
    text: "Nobody could stop us, Pharaoh. But the donkeys will walk past those people every month with your copper on their backs, and there’ll be nobody else for four days in any direction. I’d want to be on better terms with them than that.",
  },
  pay: "Pay them for their water, for as long as we dig there.",
  paid: "They’ve agreed to it, Pharaoh. The oldest of them wanted to know what happens when you die, and I said that I’d write it down. So he asked me to read out what I’d written, and then he had me read it again.",
  dig: "Dig a well of our own, and leave theirs alone.",
  dug: "It took them nineteen days to reach water, Pharaoh, and the herders came and showed them where to try after the first ten. I’m told that our well is the better one, and that everybody is being careful not to say so.",
  take: "The desert’s mine, and so is the well.",
  took: "Then I’ll have it written that way, Pharaoh. They got up when they were told, and moved their goats to the far side of the hill. Nobody argued about it. I’d have liked it better if somebody had.",
};

export const STOLEN = {
  open: "The boat with your {metal} has reached {city}, Pharaoh, and it’s lighter than when it left. {left} {metal} went on board, and {came} came off. It tied up for one night at {thief}, and the captain says that he heard people walking about on the deck. I asked him why he didn’t go up to look, and he asked me whether I would have.",
  captain: {
    t: "Could the captain have taken it?",
    text: "He could have, Pharaoh, but then I’d expect him to have a better story. He came to us by himself, before anybody had weighed it, and he hasn’t stopped talking about it since. And they don’t love you at {thief}. Everybody on the river knows that.",
  },
  ask: "Send for {noble}.",
  guard: "From now on, Medjay will travel with the metal.",
  guarded:
    "I’ll write to their chief today, Pharaoh. They’ll want feeding, but I don’t think that anybody will walk about on that deck again.",
  leave: "Let it go this time.",
  left: "Then I’ll have the smaller number written down, Pharaoh, and nothing beside it. They’ll know at {thief} that you were told. I couldn’t say what they’ll make of it.",
};
export const LEADER = {
  admits:
    "Yes, Pharaoh, it was us. I didn’t send them, but I heard about it before it was light, and I didn’t make them take it back. People here see your boats go by with more on them than this city has had from you in years, and that night one of the boats stopped. I’m not telling you that it was right.",
  denies:
    "I’ve asked about it, Pharaoh, and nobody here saw anything. It’s a wide river, and boats lean over, and things that weren’t tied down go into the water. I’m sure that the captain is an honest man. I’d only say that he’s the one who was asleep.",
  why: {
    t: "What does your city need so badly?",
    admits:
      "Nothing that would sound like much to you, Pharaoh. The roof of the grain store has been open since the last flood. Two canals need digging out. We wrote to the palace about both, and somebody wrote back to say that our letter had arrived.",
    denies:
      "We need what everybody needs, Pharaoh. I wouldn’t want you to think that I was giving you a reason, because I haven’t said that there was anything to give a reason for.",
  },
  keep: "Then keep it, and mend what’s broken.",
  kept: "I came here with a speech about how sorry I was, Pharaoh, and now I can’t use it. I’ll have it read out in front of the temple, what you’ve said. They won’t believe me, so I’d be glad if I could take it in writing.",
  back: "I want all of it back within the month.",
  sent: "You’ll have it, Pharaoh. I know which doors to knock on. They’ll say that I’ve taken your side, and I suppose that I have.",
  search: "Have the Medjay search the stores at {thief}.",
  searched:
    "They found it under the floor, my lord, beneath the oil jars. I’d like to say that I’m astonished. ... No. I knew, and I looked you in the face. I don’t have anything else to say about it.",
  drop: "Perhaps the river did take it.",
  dropped:
    "It’s good of you to say so, Pharaoh. I’ll tell people that you asked, and that you listened. I expect that some of them will be very quiet when I say it.",
};

export const RAIDED = {
  open: "The donkeys from the copper mine were stopped on the track, Pharaoh. It was the people from the well. Nobody was hurt, and the man who was leading them says that this was the worst of it, because they helped him to unload. They took {lost} copper, and told him that it was for the water.",
  many: {
    t: "How many of them are there?",
    text: "Thirty, perhaps, Pharaoh, with the children. It isn’t the number that matters. They know where the water is, and they know where our people sleep, and they’ve got nothing to do all day but watch the track.",
  },
  pay: "They’re right about the water. Pay them for it from now on.",
  paid: "The old man asked whether this was because they’d been polite or because they’d robbed you, Pharaoh. I told our man to say that it was the first. He says that nobody believed him, but they gave him milk.",
  soldiers: "Send soldiers, and clear them away from the well.",
  cleared:
    "It’s done, Pharaoh. There was no fight to speak of. They’d gone before the soldiers came over the last hill, all but two old people who couldn’t walk that far. The track’s quiet now. The men who came back don’t want to talk about it.",
  leave: "It isn’t worth fighting over.",
  left: "Then we’ll count it as the price of the road, Pharaoh. I expect that they’ll be back for more of it.",
};

// Said by the commander when a war is being planned.
export const ARMED = [
  [0.5, "Some of them have copper spears now, though I’ve seen them bend."],
  [0.85, "They’ve got good new weapons, and they’ve started to stand like men who know it."],
  [2, "They’ve got the best weapons that I’ve ever put into anybody’s hands."],
];

export const CITY_WORKS = {
  refine: "Some of its people refine the gold from your mine.",
  smithy: "Some of its people make weapons for your army.",
  crafts: "Some of its people make bowls, tools and mirrors out of copper.",
  scrolls: "Some of its people make papyrus for your scribes.",
  looms: "Some of its people weave linen for the palace.",
  wood: "Some of its people work the acacia woods.",
  statues: "Some of its people carve statues.",
  works: "Some of its people are away, working for the builders’ guild.",
  shipyard: "Some of its people are building a cedar boat.",
};
