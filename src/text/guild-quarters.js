// What the masters say when the pharaoh walks into a guild's quarter of a city, by trade (src/guilds/trades.js).
//
// `sign` is the name on the sign, `young` is said while the first children are still learning, and `thriving` when it wants for
// nothing. `order` is something large that the pharaoh can ask for once in a reign: what it's called, what it costs, and the
// answer. `after` is what they say from then on, and `later` is somebody at court, about ten years afterwards. `brings` is
// what comes of it at once, and `returns` what comes back a few months later, with `home` as the news of it.
// {city} and {god} are those of the city that the guild is in.
export const QUARTERS = {
  artists: {
    sign: "Artisans’",
    young:
      "They’ve been drawing the same foot for a month, Pharaoh, and some of the feet are beginning to look like feet. Come back when they’ve grown, because then I’ll have something to show you.",
    thriving:
      "Every street here has its own work, Pharaoh. The carvers have the yard, the painters have the shade, and the obelisk has to go wherever there’s room for it. The statue behind me is nearly finished, but nobody has told me whose it is.",
    order: {
      t: "It’s my father’s. Finish it.",
      cost: { gold: 3 },
      text: "Then he’ll have his name on it by the feast, Pharaoh. My own father carved for him, and he always said that your father paid late and never once complained about a nose.",
    },
    brings: { gods: 4, city: 4 },
    after:
      "People come in from the villages just to stand in front of him, Pharaoh. An old man told me yesterday that it’s a good likeness, and then he asked me who it was.",
    later:
      "I was the boy who held the lamp when they carved the big statue at {city}, Pharaoh. I’m the master there now. We wash his face every spring, and last month a woman asked me whether he’d been a kind man. I said that he’d paid for the whole street to eat while we made him, so she left him an onion.",
  },
  smiths: {
    sign: "Smiths’",
    young:
      "None of them has lost a finger yet, Pharaoh. We let them carry the charcoal first, because by the time they’re tired of it they respect the fire.",
    thriving:
      "You’ll have seen our smoke before you saw the city, Pharaoh. We’re ready to pour a pair of doors. It takes every furnace that we have, because if one of them runs cold while the metal is going in, then we break it all up and start again.",
    order: {
      t: "Pour them for {god}.",
      cost: { copper: 4 },
      text: "Stand over there then, Pharaoh, where the wind is behind you. When they’re up, a man will be able to see the sun rise in them.",
    },
    brings: { gods: 14, priests: 4 },
    after:
      "It took forty men to stand them up, Pharaoh, and now nobody wants to be the one who takes them to the temple, because everybody here likes to look at them.",
    later:
      "I’ve come about the copper doors at {city}, Pharaoh, and there’s nothing wrong with them. I poured one of those doors with my brother, when we were hardly grown. He died this winter, and he’d asked to be carried past them on the way. I thought that whoever paid for them ought to know that they’re used for that as well.",
  },
  weavers: {
    sign: "Weavers’",
    young:
      "The cloth isn’t good yet, Pharaoh, but it’s cloth. The first piece that they finished went to the donkey, and the donkey has been very gracious about it.",
    thriving:
      "Mind your head, Pharaoh, because it’s a drying day. There are three hundred looms between here and the wall, and when they’re all going you can feel it in your teeth. Most of it stays white, since that’s what the temples pay for.",
    order: {
      t: "Dye it all for the feast.",
      cost: { gold: 2 },
      text: "All of it? Then I’ll need every pot in the city, Pharaoh, and I’m afraid that the river may be a little red tomorrow. Tell the priests before they start to wonder what it means.",
    },
    brings: { city: 12 },
    after:
      "My hands won’t be the same colour until the flood, Pharaoh, and nor will anybody else’s, so you can tell who belongs to us from across the market.",
    later:
      "I was married in blue, Pharaoh, at {city}, in the year when everything was dyed. My daughter was married in the same cloth last month, and it’s hardly faded. People still count from that feast. They say that somebody was born two years after the red river, and everybody knows when that was.",
  },
  boatmen: {
    sign: "Boatmen’s",
    young:
      "They’ve built a boat, Pharaoh. It went to the bottom with a great deal of dignity, and they stood on the bank and talked about why. I’d rather have that than a boat that floats by luck.",
    thriving:
      "She’s sixty metres long, Pharaoh, and there isn’t a nail in her. We sew the planks together with rope, so that when she’s in the river the wood swells and she closes up by herself. All that she’s waiting for is a mast.",
    order: {
      t: "Give her a mast and a red sail.",
      cost: { gold: 2, linen: 1 },
      text: "Red, so that they know who’s coming. We’ll have it up before you’re back at the harbour, Pharaoh, and then I only have to work out how she gets there.",
    },
    brings: { city: 5 },
    returns: {
      months: [7, 11],
      gain: { gold: 5 },
      home: "Your long boat with the red sail is home at {city}, Pharaoh. She went south as far as the river lets a boat go, and wherever she stopped, people came out to look at her and stayed to buy. We’ve brought back a good deal of gold, and a monkey that nobody will admit to having bought.",
    },
    after:
      "The children count the days until she goes down to the water, Pharaoh. So do I, but I do it because I’m the one who said that the road was wide enough.",
    later:
      "I steer the long boat, Pharaoh, the one with the red sail, and I was four years old when they put her in the water. We’ve changed most of the rope in her, and the sail twice, and there’s still not one nail. The old men say that she’ll outlive me. I’ve decided to be pleased about it.",
  },
  woodcutters: {
    sign: "Woodcutters’",
    young:
      "We don’t let them near an axe yet, Pharaoh. They plant the seeds, they carry the water, and they shout at the goats, and by the end of the year they’re very good at the shouting.",
    thriving:
      "Everything that you can smell here is acacia, Pharaoh. We split it on this side and dry it on that side, and it’s so hard that we wear out the axes before the wood. There’s bare ground in the middle of the yard, and we’ve been arguing for a year about what to put there.",
    order: {
      t: "Plant trees there, and nobody’s to cut them.",
      cost: { grain: 4 },
      text: "Trees that nobody’s to cut, in a street full of woodcutters? Then I’ll put the oldest of us in charge of them, Pharaoh, because his back is so bad that he can’t lift an axe any more. He’ll be delighted.",
    },
    brings: { city: 9, gods: 3 },
    after:
      "The whole street eats its supper under those trees, Pharaoh. The old man has given every one of them a name, and he’s asked me to tell you that yours is the one that leans.",
    later:
      "I’ve cut wood all my life, Pharaoh, and I met my wife under the only trees at {city} that I wasn’t allowed to touch. We hung a cloth between two of them when we were married. They’re taller than the temple gate now, and I still catch myself working out how many boats I’d get from each of them.",
  },
  winemakers: {
    sign: "Winemakers’",
    young:
      "Vines don’t care who’s asking, Pharaoh. They take the years that they take. The children have learned to prune, though, and to leave the grapes alone, which was the harder lesson.",
    thriving:
      "They’ve been treading since before it was light, Pharaoh, and that’s why the singing has gone the way that it has. The jars stand open for a while, and then we seal them and write your name and the year on the shoulder.",
    order: {
      t: "Seal it, and send it to the temples.",
      cost: { wine: 3 },
      text: "The priests will write to thank you, Pharaoh, and it’ll be a better letter than usual. The donkeys can start as soon as the clay is dry.",
    },
    brings: { gods: 10, priests: 5 },
    after:
      "That’s the last of the good year on its way, Pharaoh. I’ve kept two jars back, one for you and one so that I can be sure about yours.",
    later:
      "We found a jar behind a wall at {city}, Pharaoh, with a year on it that made my father sit down. It’s from the good vintage, the one that went to the temples. He’d told us for ten years that it was all gone. I’ve carried it here on my knees the whole way, and he says that if it’s vinegar I’m not to tell him.",
  },
  scribes: {
    sign: "Scribes’",
    young:
      "They write the same letter forty times, Pharaoh, and it’s always the one that says how lucky they are to be scribes. By now I think that nine of them believe it.",
    thriving:
      "You can hear them from the river, because they all read aloud at the same time. Half of them will count your grain one day, Pharaoh, and a few will read things that nobody has opened since the pyramids were built.",
    order: {
      t: "Put my reign on that wall.",
      cost: { gold: 3 },
      text: "Everything, Pharaoh? I ask because the wall is large, and the last three pharaohs asked me to leave things out.",
    },
    brings: { city: 6 },
    after:
      "The little ones practise their reading on it, Pharaoh. They’ve found a mistake near the top, and I’ve told them that it isn’t one.",
    later:
      "I learned to read from a wall at {city}, Pharaoh, the one with a whole reign on it. I must have read it a thousand times, and I can still say the year of the good harvest without looking. It was only when I came to work at the palace that I understood that those things had happened to people.",
  },
  builders: {
    sign: "Builders’",
    young:
      "Today they built a wall as high as my knee, Pharaoh, and it’s stood up since noon. Yesterday’s didn’t. I’ve told them that the pyramids began in the same way, and I’m fairly sure that it’s true.",
    thriving:
      "We’ve been raising a gate for practice, Pharaoh, and it’s got out of hand. The ramp goes up as the stones go up, and when the last one is on we take the ramp away again, basket by basket. It would be a pity to stop halfway, because then I’ll have to explain it to people.",
    order: {
      t: "Finish it, and put flags on it.",
      cost: { stone: 5 },
      text: "Then there’ll be a gate here that you can see from the other bank, Pharaoh. I’ll keep the men away from the edge while they’re cheering, because we’ve only lost one so far and I’d like to leave it at that.",
    },
    brings: { gods: 5, city: 7 },
    after:
      "We took the last of the ramp away one morning, and by evening somebody was selling onions underneath it. That’s how you know that a gate is finished, Pharaoh.",
    later:
      "I’ve come to ask for leave to mend the builders’ gate at {city}, Pharaoh. There’s nothing much the matter with it. My father’s name is on the inside of the left tower, where nobody can see it, and a bird has made a nest in front of it. I’d like to move the nest. I won’t hurt the bird.",
  },
  soldiers: {
    sign: "Soldiers’",
    young:
      "They can stand in a line, Pharaoh, and that’s harder than it looks when you’re eleven and there’s a goat. Next month we begin on turning left.",
    thriving:
      "They’ve been out since before the sun, Pharaoh, and they’ll drill until it’s too hot to hold a spear. I don’t shout at them any more. When two hundred people put a foot down at the same moment you can feel it through your sandals, and after that nobody needs to be told what they’re part of.",
    order: {
      t: "Give them a red cloth and gold for their standards.",
      cost: { linen: 2, gold: 1 },
      text: "They’ll be unbearable, Pharaoh, and I thank you for it. A man who has a red cloth to keep clean will also keep his spear clean. I’ve seen their mothers looking already.",
    },
    brings: { army: 8, city: 4 },
    after:
      "They wash them in the river every seventh day, Pharaoh, all together, and the water runs red and the fishermen complain. I’ve told the fishermen that it’s better than the other way of getting it red.",
    later:
      "My father was given a red cloth at {city}, Pharaoh, when he was young, and he wore it at the border and he wore it when he was buried. I’ve come to ask whether I might have one as well. I know that you’ve got a great many things to pay for. I only thought that I’d ask.",
  },
  merchants: {
    sign: "Merchants’",
    young:
      "I send them out in the morning with one onion each, Pharaoh, and they’re to come back with something better. One of them came home last night with a goat. I haven’t asked how, but I’ve put him in charge of the others.",
    thriving:
      "You can buy anything here, Pharaoh, if you’ve got the morning. The donkeys come in from the desert at one gate and go out at the other, and in between everybody has touched whatever they’re carrying and said that it isn’t worth it. What I haven’t got is somebody who’ll pay for a really long journey.",
    order: {
      t: "Load forty donkeys, and go as far as there’s a road.",
      cost: { linen: 3 },
      text: "As far as there’s a road, Pharaoh? I’ve waited my whole life for somebody to say that. They’ll be gone for the better part of a year, and I’ll have to tell their wives, so I’d be glad if you left by the other gate.",
    },
    brings: { city: 3 },
    returns: {
      months: [8, 12],
      gain: { gold: 6, stone: 1 },
      home: "They’re home, Pharaoh, all but two of the donkeys. They went so far that nobody there had heard of Egypt, and so they had to explain it, and I’m told that you came out of it very well. They’ve brought gold, and blue stone, and a kind of nut that I’m not going to eat until somebody else has.",
    },
    after:
      "Every child in the quarter knows the names of places that I’d never heard of when I was fifty, Pharaoh. They play at it with pebbles, and it always ends in shouting, so it’s very like the real thing.",
    later:
      "I sell blue stone, Pharaoh, and so did my father, and it all began with forty donkeys that somebody sent out from {city} when he was a boy. He drew me the road on the floor so many times that my mother stopped sweeping there. I walked it myself last year. He’d left out a mountain.",
  },
  keepers: {
    sign: "Keepers’",
    young:
      "They practise on each other, Pharaoh. You’ll see one of them lying on a table, wrapped to the chin and trying not to laugh. We let them laugh this year. By next year they’ll have understood what it’s for, and they stop by themselves.",
    thriving:
      "It’s quiet here, Pharaoh, although there are three hundred of us. Everybody who’s brought in through that gate was somebody this morning. We take seventy days over each of them, if the family can pay for seventy days. For the others we do what we can in one.",
    order: {
      t: "Give the poor their seventy days as well, this year.",
      cost: { linen: 2, gold: 1 },
      text: "All of them, Pharaoh? Then I’ll have to ask you to sit down for a moment, because there’s a woman by the wall who has been told no, and I’d like to go and tell her before anything else happens.",
    },
    brings: { city: 12, gods: 5 },
    after:
      "We carried a man out this morning who’d mended sandals, Pharaoh, and he had linen on him that a priest would have been glad of. His whole street walked behind him, and they walked as if it had been made for them.",
    later:
      "My mother sold fish at {city}, Pharaoh, and she died in the year when everybody was given their seventy days. I was eight. They let me hold the end of the cloth. I work there myself now, and when a child comes in with somebody I always find something for them to hold.",
  },
  physicians: {
    sign: "Physicians’",
    young:
      "They know the names of ninety leaves, Pharaoh, and what each of them does to a goat. I’ve told them that people are like goats, except that they lie about what they’ve eaten.",
    thriving:
      "Those people on the mats have walked here from four towns, Pharaoh. We ask each of them where it hurts, and then we ask whoever came with them, and that’s usually when we find out. The garden is full, and the beds are full. What they all ask me is why Sekhmet isn’t here, since she sends the sickness and she’s the one who can take it back.",
    order: {
      t: "Set up four statues of Sekhmet for them.",
      cost: { stone: 3 },
      text: "They’ll sleep better, Pharaoh, and a person who sleeps gets well faster than a person who doesn’t, so I’ll count her as a colleague. I’ll put two of her on each side, so that everybody can see her from where they’re lying.",
    },
    brings: { city: 9, gods: 6 },
    after:
      "Somebody puts a bowl of milk in front of each of them every night, Pharaoh, and in the morning it’s gone. The priests say that it’s the goddess. We’ve got eleven cats now, and I’ve decided not to have an opinion.",
    later:
      "I was carried to {city} on a door when I was six, Pharaoh, and they put me down in front of a stone lioness. I remember thinking that she looked cross, but not with me. I’m a physician there now. I still put people down in front of her, and I tell them that she’s not cross with them either.",
  },
  // Canal men belong to the builders now. This is only for what they had promised in a game that was saved before.
  canalmen: {
    returns: {
      months: [5, 9],
      gain: { grain: 9 },
      home: "The gate held, Pharaoh, so we’ve built four of them behind {city}, where it was only ever dust. The first barley from there came in this week. I’ve brought you a handful of it so that you can see, and the rest is on the boat.",
    },
    later:
      "I farm at {city}, Pharaoh, on ground that my grandfather called the plate, because it was as flat as one and just as empty. There’s a gate at the end of it with a number on it, and the number is four. We’ve got eleven people living off that field. I’ve brought you a melon.",
  },
  papyrusmakers: {
    sign: "Papyrus makers’",
    young:
      "They cut their hands on the reeds, Pharaoh, and then they learn to cut the reeds. The first sheets that they make are so thick that you could mend a boat with them, and somebody did.",
    thriving:
      "It has to stand in the water, and be cut, and laid one way and then the other, and beaten until it can’t remember that it was ever a plant. Every sheet that you’ve ever signed came out of somebody’s wet hands, Pharaoh. We’ve been wondering how long a roll could be, if nobody told us to stop.",
    order: {
      t: "Then make the longest one there’s ever been.",
      cost: { grain: 3 },
      text: "You oughtn’t to have said that where they can hear you, Pharaoh, because now nobody’s going to go home. We’ll need a table as long as the street. What do you want written on it?",
    },
    brings: { city: 5, papyrus: 2 },
    after:
      "It’s as long as forty people lying down, Pharaoh, and we know that because forty people lay down. We cut up the ones that went wrong, and there was enough for your scribes for a year.",
    later:
      "I’m copying the long roll at {city}, Pharaoh, and so was the man before me, and I don’t think that I’ll see the end of it. There’s a place near the middle where somebody has spilled something and written “sorry” beside it. I’ve copied that as well. It seemed wrong to leave it out.",
  },
  miners: {
    sign: "Miners’",
    young:
      "I’ve shown them a piece of rock with gold in it, Pharaoh, and a piece without, and now they go about looking at every wall in the city. The temple has asked me to keep them away from the temple.",
    thriving:
      "It comes in from the desert as rock, Pharaoh, and it goes out as gold, and what’s in between is what you can hear. They break it, and grind it, and wash it, and most of it’s only sand. You could take a donkey’s whole load and close your hand round what’s left of it. They’ve got years of poor rock lying here that nobody has had the food to go through.",
    order: {
      t: "Feed them, and let them go through all of it.",
      cost: { grain: 5 },
      text: "Then you’ll hear us from your palace, Pharaoh. I’ll have it stacked where people can look at it when it’s done, because they’ve ground their hands raw for gold for twenty years and hardly any of them have ever seen it in one place.",
    },
    brings: { city: 4 },
    returns: {
      months: [4, 7],
      gain: { gold: 5 },
      home: "We’ve been through every heap, Pharaoh, down to the ground that it stood on, and this is what was in it. I had it laid out in the quarter for a day before I sent it on, and people walked past it with their children. Nobody touched it. One old man stood there until it was dark, and then he asked me which bit was his.",
    },
    after:
      "It’s very clean here since the heaps went, Pharaoh. The children had nothing to climb on, so we’ve had to bring some of the rock back.",
    later:
      "I was at {city} on the day when they laid all the gold out, Pharaoh. My father lifted me up to see it. He’d been in the mine for nine years, and he coughed, and he said that it looked smaller than it felt. I’ve got a farm. I wanted you to know that one of us got a farm.",
  },
};

export const EMPTY_QUARTER = {
  text: "There used to be a guild here, Pharaoh, and you couldn’t hear yourself think. Now it’s goats. We’ve a hundred children between here and the wall with nothing to learn, so whose hands are you going to put them in?",
  asks: [
    {
      t: "What happened to the guild?",
      text: "One year the supplies came late, and one year they didn’t come. You’d be surprised how quietly it goes, Pharaoh. Nobody slams a gate. You only notice one morning that you can hear the birds.",
    },
  ],
  busy: "There used to be a guild here, Pharaoh, and now it’s goats. Everybody who can teach anything is over in the other quarter with the new children, so I suppose that we’re next. I’ll keep the goats off the good walls until then.",
  // the trades, in small groups, so that nobody has to read fourteen answers
  groups: [
    ["Something for the gods and the dead.", ["artists", "scribes", "keepers", "physicians"]],
    ["Something that’s made by hand.", ["smiths", "weavers", "builders", "papyrusmakers", "boatmen"]],
    ["Work out in the fields and the desert.", ["woodcutters", "winemakers", "miners"]],
    ["Buying and selling, or carrying a spear.", ["merchants", "soldiers"]],
  ],
  which: "And which of those, Pharaoh? I’ll tell the mothers tonight, so I’d like to get the word right.",
  offer:
    "{gives}. To begin, they’d need {things}. After that it’s {yearly} every year, for as long as you want them to go on.",
  begin: "Then let them begin, as a whole guild.",
  school: "Open a school first.",
  schoolOffer:
    " A school would do for the time being, with {things}, and it could become a guild later on. That way comes to less in the end.",
  missing: "You’re short of {things}",
  other: "Something else.",
  leave: "Let me think about it.",
};

export const TALK = {
  yearly: "What do you need from me each year?",
  yearlyAnswer:
    "At the new year it’s {things}, Pharaoh. If it doesn’t come, then we manage for a year. If it doesn’t come a second time, people begin to leave, and I can’t tell them that they’re wrong.",
  more: "Teach more children.",
  moreSub: "Takes two years, and {things}",
  moreAnswer:
    "Then I’ll need more mats, Pharaoh, and a good deal more patience. They’ll be of use to you in two years.",
  rise: "Your school should be a guild.",
  riseSub: "Takes a year, and {things}",
  riseAnswer:
    "A guild, Pharaoh? Then I’d better tell the neighbours, because they’ll hear it from the noise otherwise. Give us a year.",
  stop: "I’m going to stop sending supplies.",
  stopSub: "They’ll begin to leave",
  buy: "Buy what they need from strangers, today.",
  bought:
    "That’s the first cart, Pharaoh, and I can see another one behind it. I’ll go round the houses tonight and tell them to unpack.",
  again: "I’ll send supplies again.",
  againSub: "At the new year, with everybody else’s",
  againAnswer:
    "Then I’ll tell them, Pharaoh. Some of them have already sold their tools, so it may take them until the new year to believe it.",
  leave: "Don’t let me keep you from your work.",
};

export const LATER_WORK = {
  who: "From {city}",
  ask: "What was it like there, then?",
  answer:
    "Loud, Pharaoh. It’s still loud. I couldn’t sleep for the first month after I came away from it, because I kept waiting for somebody to start hammering.",
  give: "Take something home to the quarter from me.",
  gave: "I’ll share it out so that it’s fair, Pharaoh, and it’ll take me the whole evening, because every one of them is going to want to know exactly what you said.",
  leave: "Thank you for telling me.",
};
