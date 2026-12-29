// The guilds: a city whose children all learn one trade, the house where they learn it, and what everybody says about it.
// Only Herakleopolis so far. To let another city learn, add it to GUILD_TOWNS.

// The city that can be taught, what its children can learn, and the city that lends the master. By city id.
export const GUILD_TOWNS = { her: { learns: "scribes", from: "hrm" } };

// `needs` is what a house costs the palace each season while its city keeps two of them. Linen, cedar and papyrus belong
// here as soon as the game has them.
export const HOUSES = {
  canals: { n: "canal builders", house: "the canal house", needs: { grain: 2 } },
  scribes: { n: "scribes", house: "the house of the scribes", needs: { grain: 1, gold: 1 } },
};

// Trades that no city starts with. They work as those in CREW_TRADES do.
export const GUILD_TRADES = {
  scribes: {
    n: "scribes",
    best: [],
    good: ["refine"],
    counts: 1,
    watches: 1, // while they're at home, more of everybody's tax arrives
    home: { gold: 0.6 },
    homeNote:
      "At home they write letters and wills for whoever pays them, and they count your tax in every city, so less of it goes missing on the way to you",
    find: {
      gives: { gold: 2 },
      text: "The young scribes of Herakleopolis added up an old temple list that nobody had ever checked. It was wrong, and not by accident. {things} has come back to you.",
    },
    note: "They count everybody’s tax when they’re at home, and any job they join needs less grain",
  },
};

export const BEGIN = {
  ask: "Eleven boys isn’t enough. Teach this whole town to write.",
  text: "The whole town, Pharaoh? They’re farmers. Their fathers dig the canals, and so did their grandfathers, and nobody here has ever needed to read more than the mark on a sack. It could be done, because I’ve seen what the slowest of my eleven can do after two years. But I can’t teach four hundred children by myself. We’d need a master from Hermopolis, where they’ve been doing it since the god Thoth showed them how.",
  asks: [
    {
      t: "What will it cost me?",
      text: "Two years, Pharaoh, and grain in every season of them. A child who’s sitting in front of me isn’t in a field, and he still wants his supper. If the stores run empty, they’ll all go home to look for food, and we’ll wait until they come back.",
    },
    {
      t: "Who’ll mend the canals, if they’re all scribes?",
      text: "Their fathers will, Pharaoh, for as long as their backs last. For a few years you’ll have both of them, and I think that those will be very good years. After that the old men will stop, one at a time, and there won’t be anybody behind them who knows how. You should think about that now, because nobody will want to talk about it later.",
    },
  ],
  willing: {
    t: "Then begin. Ask Hermopolis for a master.",
    sub: "{grain} grain each season, for two years",
  },
  notNow: "Not yet. Go on with your eleven.",
  waits:
    "Then I’ll go on with my eleven, Pharaoh. They’ll be relieved, because one of them has just heard how many brothers he was about to have.",
  lent: "They’ve lent us {master}, Pharaoh, and they did it gladly, because Hermopolis is fond of you. We’ve cleared the ground behind the temple already, and the first wall was as high as my knee by the evening. It’s a small house. I’ve told them to leave room beside it.",
  unwilling:
    "Hermopolis has answered, Pharaoh. They say that their masters are all needed at home, and that they’re very sorry, and they’ve written it so beautifully that it took me a moment to see that it was a no. They might think again if you paid them for the loan. Or you could order it, and they’d send somebody, and they’d remember it.",
  pay: "Pay them for him.",
  order: "I’m not asking them. Send him.",
  paid: "He came on the next boat, Pharaoh. His name is {master}, and he counted the payment before he got off. I think that we’ll get on. The first wall of the house is up already.",
  ordered:
    "He’s here, Pharaoh. His name is {master}. He hasn’t complained about it, but he brought only one bag, and he’s asked me twice when the boat goes back. The first wall of the house is up already.",
  leaveIt: "Leave it, then. I’ll find another way.",
};

// The leader of the canal house, a month or two after the children have gone to school.
export const OLD_HOUSE_SPEAKS = {
  text: "I’m {name}, Pharaoh, and I lead the canal house at Herakleopolis. I’ve not come to argue with you. My own grandson is in that school now, and he wrote my name for me on a piece of a pot, and I’ve put it where I can see it. But there used to be thirty children on the bank with me at this time of year, and this morning there were two, and one of them had only come for the frogs.",
  ask: {
    t: "How long can your people go on?",
    text: "A good while yet, Pharaoh. The youngest of them are strong, and they know every weak place in that bank. It isn’t this year that I’m frightened of. It’s the year when somebody hears the water in the night, and there’s nobody left who can tell him where to dig.",
  },
  opts: [
    {
      t: "I haven’t forgotten what your people have done for Egypt.",
      text: "Then I’ll tell them that you said so, Pharaoh, in those words. They’ve been wondering, and they wouldn’t ask me, because they could see that I was wondering too.",
      mood: "pleased",
      love: 8,
    },
    {
      t: "Egypt has enough ditches. It needs people who can count.",
      text: "Yes, Pharaoh. I expect that somebody will count how many ditches there were.",
      mood: "hurt",
      love: -12,
    },
  ],
};

// A father, halfway through, when the fields need hands.
export const FATHER_ASKS = {
  role: "Farmer from Herakleopolis",
  text: "I’ve got three sons, Pharaoh, and all three of them can write the word for barley, and there’s nobody at home to cut it. I’m proud of them. I didn’t think that I would be. But I’m fifty, and my wife is out there now with the sickle, and I was sent by the whole street to ask whether you’d let us have them back for the harvest.",
  opts: [
    {
      t: "Take them home. The school can wait for a season.",
      sub: "They’ll be scribes a season later",
      text: "Thank you, Pharaoh. They’ll be back on the first day of the flood, and I’ll bring them myself, and I’ll see to it that they’ve washed.",
      mood: "pleased",
      late: 1,
      bond: 6,
    },
    {
      t: "They stay where they are. I’ll send you bread for the street.",
      sub: "Costs 3 grain",
      grain: 3,
      text: "That’s more than we asked for, Pharaoh, and it’s also not what we asked for. We’ll manage. I’ll tell my wife that the pharaoh is sending her bread, and she’ll say that she’d rather have had Hori.",
      mood: "calm",
      bond: 1,
    },
    {
      t: "They stay where they are. You managed before you had sons.",
      text: "I was thirty then, Pharaoh. But I’ll tell the street.",
      mood: "hurt",
      bond: -7,
    },
  ],
};

export const FIRST_SCRIBES = {
  text: "You asked me for a town that can write, Pharaoh, and I’ve brought you the first hundred of them. They read me the whole of the grain list from last year, and then they told me what was wrong with it. I’d like to go home to Hermopolis now. But a house needs somebody to lead it, and there are two of them that I’d trust with the key. I’d like you to be the one who chooses, because then they’ll belong to you and not to me.",
  honest: {
    t: "{name}, who found the mistakes.",
    sub: "Says what he thinks, to anybody",
    about:
      "{name} found nine mistakes in that list, Pharaoh, and he read them out in front of the man who’d made them. He was right about all nine. He’s eaten alone since then, and I don’t believe that he’s noticed.",
    text: "I’ll do it, Pharaoh. I should tell you now that I’ll write down what I find, even when it’s about somebody that you like, because I don’t know any other way of doing it. If you’d sooner have somebody else, then please say so today.",
  },
  smooth: {
    t: "{name}, whom everybody likes.",
    sub: "The town would be pleased",
    about:
      "{name} is the one whom they all go to, Pharaoh. If two of them quarrel, then he has it settled by supper. His lists are always tidy. I did notice that when his lists are wrong, they’re wrong in favour of his friends, and he’s so sorry about it that you find yourself comforting him.",
    text: "I don’t know what to say, Pharaoh, and that doesn’t often happen to me. The whole street will want to thank you. I’ll look after them, and I’ll look after you as well, and nobody will ever have to raise his voice.",
  },
  tellMe: "Tell me about {name}.",
};

// The few years with both houses are over, and the old one begins to empty.
export const FADING = {
  text: "I’ve come to tell you something before you hear it from a list, Pharaoh. We buried two of my people this winter, and three more can’t hold a hoe, and there’s nobody to give their places to. The canal house has begun to empty. From now on you’ll see our banner get a little smaller every season. If you want the house to go on, then this is the time to say it, while there are still enough of us to teach.",
  again:
    "There are only a few of us left, Pharaoh, and I’m the youngest, which tells you all you need to know. I said to you once that you’d have to choose, and I’m not saying it again to trouble you. But by next year I’ll have nobody who could teach a child, even if you sent me one. After that it won’t matter what you decide.",
  asks: [
    {
      t: "Can’t the town keep both houses?",
      text: "Not by itself, Pharaoh. It’s one town, and it has only so many children, and somebody has to grow what they eat. But if the palace sent us what we need in every season, for my house and for the scribes, then half the children could come to me. The first season that nothing arrives, we’d be back where we are now.",
    },
    {
      t: "What would we lose?",
      text: "You’d lose people who know that bank as you know your own face, Pharaoh. Anybody can dig. It took us two hundred years to learn where. There isn’t another town that builds canals the way we do, so when we’re gone, it’s gone.",
    },
  ],
  both: {
    t: "Then I’ll feed both houses.",
    sub: "Costs {needs}, each season",
    text: "Both, Pharaoh? I’d practised what I was going to say if you said no, and I haven’t got anything ready for this. We’ll take the children who like mud. There have always been more of those.",
  },
  back: {
    t: "Send the children back to the canals. The scribes have had their turn.",
    sub: "The scribes will fade instead",
    text: "They’ll be glad, some of them, Pharaoh, and some of them will cry. I’ll try to be kind about it. I know what it’s like to watch a house go quiet, because I’ve just been doing it.",
  },
  letGo: {
    t: "Let it end. Your people have earned their rest.",
    text: "Then we’ll finish the bank that we’re on, Pharaoh, and we’ll do it properly, because somebody will look at it one day and not know who made it. I’d have liked it to end some other way. But I’m glad that you said it to my face.",
  },
};

export const LEADERS_COMPETE = {
  text: "I was told that the canal house had its grain on the first day of the month, Pharaoh, and ours came on the ninth. I’m sure that there’s a reason for it. I only mention it because my people can count, so all of them have noticed, and the canal builders walk past our door with the empty sacks on their heads and sing.",
  opts: [
    {
      t: "From now on, the scribes will be served first.",
      text: "Thank you, Pharaoh. I’ll write that down, and I’ll have a copy sent to the canal house, in large letters.",
      mood: "pleased",
      scribes: 10,
      canals: -10,
    },
    {
      t: "They dig in the sun all day. You can wait until the ninth.",
      text: "As you say, Pharaoh. I’ll tell my people that it’s a matter of sun.",
      mood: "hurt",
      scribes: -10,
      canals: 10,
    },
    {
      t: "I’ll send both houses a jar of wine, and you’ll drink it together.",
      sub: "Costs 1 wine",
      wine: 1,
      text: "With them, Pharaoh? In our house or in theirs? I ask because theirs has mud on the benches. Well, I’ll go, and I’ll bring somebody who can sing back.",
      mood: "calm",
      scribes: 4,
      canals: 4,
    },
  ],
};

// A week at the house itself, on a stay in the city.
export const VISIT = {
  place: ["The guild’s house.", "See who learns there, and who teaches them"],
  which:
    "There are two houses here now, Pharaoh, and each of them has swept its steps because it’s heard that you’re going to the other one. Which shall it be?",
  learning:
    "They’re on the third basket of signs, Pharaoh, and there are seven baskets. That boy by the wall has eaten his reed again. But the girl behind him corrected me yesterday, and I’ve been teaching for twenty years, and I went home and looked it up, and she was right.",
  canals:
    "You’ve come on a good day, Pharaoh, because we’re wet. When the canal house is dry, it means that nobody has any work. That’s the hoe which the first of us used, up there over the door. At least, that’s what I was told. I think that the handle has been changed four times, and the blade twice.",
  scribes:
    "Please mind the ink, Pharaoh. This was one small room when the first wall went up, and the youngest of them still sit where I used to sit. They think that you’re here to test them. I haven’t told them that you aren’t, because I’ve never heard this room so quiet.",
  fading:
    "It’s a big house for so few of us, Pharaoh. We only light the one lamp now. I keep the hoes oiled, all of them, even the ones that nobody has picked up since last year.",
  unhappy:
    "You’re welcome here, Pharaoh, because it’s your house. I won’t say more than that. My people are listening, and I’ve told them that we should always be polite.",
  stay: "I’ll stay all week, and work beside them.",
  stayed:
    "They’ll be telling people about this week for years, Pharaoh, and it’ll get better each time. In the version that I heard this morning, you were already the best of us by the second day.",
  gift: "This is for the house.",
  giftSub: "Costs 2 gold",
  given:
    "That’s very generous, Pharaoh. I’ll have it written up beside the door, so that whoever leads the house after me will know who it came from.",
  promote: "I want you to lead this whole city.",
  promoteSub: "{noble} loses the leader’s house",
  promoted:
    "I came here this morning to talk about the roof, Pharaoh. Yes. I’ll do it. I know everybody’s children, and I know who works and who only stands near the work. I’d better go and tell {noble} myself, because it ought not to come from somebody in the street.",
  promoteNo:
    "No, Pharaoh. I’d be doing it for somebody whom I don’t trust, and I’d do it badly, and the city would pay for that. I’d ask you to find somebody who can say yes to you with a whole heart.",
  bye: "I’ll let you get on with your work.",
};

export const GUILD_NOTES = {
  begun:
    "The children of Herakleopolis have begun to learn to write, and a small house has gone up for them behind the temple.",
  hungry:
    "There was no grain for the children learning in {city}, so they went home to look for food. They’ll have to make up the season.",
  graduated:
    "The first scribes have come out of {city}. They carry a small banner beside the one from the canal house.",
  fading:
    "The old {trade} of {city} are getting fewer, and no children are learning from them. Their banner has shrunk.",
  gone: "The last of the {trade} of {city} has put down his tools. The house is shut, and nobody in Egypt knows that work as they did.",
  both: "{city} keeps two houses now, and the palace feeds them both.",
  unpaid:
    "The palace couldn’t send {city} what its two houses need, so the children have left {house}. It has begun to empty.",
  back: "The children of {city} have gone back to the canals, and the house of the scribes has begun to empty.",
  leads: "{name} of {house} leads {city} now.",
  oldLeader: "A new leader has been chosen for {house} in {city}: {name}.",
};

// About a banner, for whoever has it in their hand.
export const BANNER_NOTES = {
  fading:
    "There are about {men} of them left, and no children are learning from them, so there are fewer every season.",
  growing:
    "There are only about {men} of them so far, because the house is new, and more come out of it every season.",
};
export const CITY_NOTES = {
  could: "Its children could learn to write. Visit where they learn, and ask.",
  learning: "Its children are learning to be {trade}.",
  both: "It keeps two houses, and you feed them: {needs} each season.",
  fading: "Its {trade} are dying out. Visit their house if you want to save it.",
};
