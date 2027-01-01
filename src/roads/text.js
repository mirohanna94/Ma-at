// Everything that is said and written about the roads. What the real ones were like, and where that was checked, is in the
// Sebayt (src/text/sebayt.js) and ideas/roads/README.md.

import { MINE_ROADS } from "../map/mine-road-ids.js";
import { TOWN_CANALS } from "../map/town-canal-lines.js";
import { WOOD_ROADS } from "../map/far-woods.js";
import { nameOf } from "../growing-towns/text.js";
import { RUNNER, WHERE } from "../mines/text.js";

export const ROAD_NAMES = {
  ...Object.fromEntries(
    Object.entries(MINE_ROADS).map(([id, { to, on }]) => [
      id,
      `the road ${on ? "on " : ""}to the mine ${WHERE[to]}`,
    ]),
  ),
  ...Object.fromEntries(Object.keys(WOOD_ROADS).map((id) => [id, "the road to the trees at " + nameOf(id)])),
  mine: "the road to the gold mine",
  libya: "the soldiers’ road to the west",
  kush: "the soldiers’ road to the south",
  coast: "the soldiers’ road along the sea",
  thebes: "the road of the sphinxes at Thebes",
  abydos: "the road of the sphinxes at Abydos",
  arm: "the old arm of the river",
  edfu: "the canal behind Edfu",
  wadi: "the canal down the valley behind Bubastis",
  sais: "the canal behind Sais",
  memphis: "the canal opposite Memphis",
  karnak: "the canal behind Thebes",
  fayum: "the canal round the back of the Fayum",
  ...Object.fromEntries(
    Object.entries(TOWN_CANALS).map(([id, { town }]) => [id, "the canal to " + nameOf(town)]),
  ),
};

// On the guilds' stone, under the builders.
export const ROAD_STONE = {
  title: "Roads and canals",
  about:
    "Your builders can lay a road or dig a canal, one at a time. Anybody else can dig a canal too, but it takes them about five times as long. A road goes where the river doesn’t, and a canal takes the river to land that has never been green.",
  ask: "Ask the master builder about a road or a canal",
  askDiggers: "Ask about a canal that people dig by hand",
  laying: "They’re working on {road}. {time}",
  waiting: "Nobody is working on {road}",
  time: {
    soon: "It should be finished this season",
    some: "It should take about {months} more months",
    long: "It should take about {years} more years",
    never: "The builders are busy somewhere else, so it’s standing still",
  },
  stop: "Stop the work",
  goOn: "Go on with it",
  needsCarvers: "{Road} is laid, but only a guild of artists can carve the sphinxes",
  finished: "{Road} is finished",
  sandy: "{Road} is finished, and sand is lying on parts of it",
  covered: "{Road} is under the sand",
  needsBuilders:
    "Without a builders’ guild nobody can lay a road or keep one clear. A canal is dug by hand, and mud fills it slowly.",
};

export const TALK = {
  first:
    "When my grandfather was young, Pharaoh, there were still people at Memphis who knew how to lay a road, and he learned it from them. You clear the ground down to something hard, you set stones along both edges, and you dig a well wherever a donkey would lie down. I’ve got the people for it now. We could lay you one, if there’s somewhere that you’d like to go.",
  open: "We can lay one at a time, Pharaoh, and it’s the same people who’d dig you a canal, so it’s one or the other. What do you need?",
  asks: [
    {
      t: "Why do we need roads, when we have the river?",
      text: "Between our cities we don’t, Pharaoh. A boat carries what sixty donkeys do, and it doesn’t eat. But the gold isn’t on the river, and neither are the people who come over the border, and a god who is carried on men’s shoulders needs something flat to be carried along.",
    },
    {
      t: "What happens to a road afterwards?",
      text: "The sand comes over it, Pharaoh, a little every night. If my people go along it with baskets each year, you’ll never notice. If nobody does, it’s gone in four or five years, and then all you’ve got is a line of stones that goes nowhere.",
    },
  ],
  kinds: {
    canal: "A canal, to turn dry land green.",
    desert: "A road with wells, to a mine.",
    wood: "A road to a wood that stands far out.",
    army: "A road for the soldiers, to the border.",
    sphinx: "A road for a god, with sphinxes along it.",
  },
  other: "Let me think about something else.",
  ok: "Tell me where you could lay one.",
  none: "Not this year.",
  noneAnswer: "Then we’ll go on with what we’re doing, Pharaoh. The desert isn’t going anywhere.",
  cost: "{first}Uses {each} every season, for about {time}",
  byHand: ", dug by hand. With a builders’ guild: {time}",
  firstCost: "Costs {things} to begin. ",
};

// `asks` are the first thing you'd want to know: who will be glad of it, and who won't.
export const PLANS = {
  mine: {
    pick: "To the gold mine",
    text: "It begins where the boats unload, Pharaoh, and it goes up the dry valley to the mine. We’d dig three wells along it and put a roof over each one, so that people can walk in the cool of the evening and sleep beside water. Fewer of them would die, and you’d get more of the gold, because at the moment a good part of it is lying beside dead donkeys.",
    asks: [
      {
        t: "Who’ll be glad of it?",
        text: "Everybody who has a brother out there, Pharaoh, and whoever counts your gold. The two don’t often want the same thing.",
      },
      {
        t: "Who won’t?",
        text: "There’s a man at the river who sells water to the miners by the cup, and he has a bigger house than I do. I’d expect to hear from him.",
      },
    ],
    begin: "Lay it.",
    begun:
      "We’ll start with the wells, Pharaoh, because my people have to drink as well. I’ll send you the first cup from each of them, if it’s fit to be drunk.",
  },
  wood: {
    pick: "To the trees at {town}, near {city}",
    text: "There are about {trees} good trees standing at {town}, Pharaoh, and hardly anybody cuts them, because it’s the way home that takes the time. A trunk has to be dragged through the sand, and the donkeys lie down, and the men who went out to cut have to push. They’re half their days on the way. If we lay a road with a well beside it, a sledge will run along it in a morning, and your woodcutters can go there and leave the old woods alone.",
    asks: [
      {
        t: "What happens when the trees are gone?",
        text: "That depends on who’s living there, Pharaoh. People who come out for a week cut what they see and go home. If somebody builds a house beside those trees, then they’re his children’s trees, and he’ll be out with a water jar every evening. A road does bring that sort of person.",
      },
      {
        t: "Who won’t be glad of it?",
        text: "Whoever has had those trees to themselves, Pharaoh. There’s usually somebody. Bees, if nobody else.",
      },
    ],
    begin: "Lay it.",
    begun:
      "Then we’ll start tomorrow, Pharaoh. I’ll have my people sleep under the trees when they get there. They’ve never been given a place to work with shade in it.",
  },
  whichWood: { text: "Which trees is it for, Pharaoh? People have told me of more than one place." },
  whichMine: { text: "Which mine is it for, Pharaoh? People are digging at both of them." },
  onward:
    "Your road already goes most of the way, Pharaoh. We’d carry it on from where it ends, with a well or two, and it’d be done in a good deal less time than the first one. But if anything happens to the first road, this one only leads from nowhere to nowhere.",
  border: {
    text: "Which border is it for, Pharaoh? They’re all a long way from anywhere, so we can only do one of them at a time.",
  },
  libya: {
    pick: "West, towards the Libyans",
    text: "Ramses the Great had forts out there, a day’s walk from one another, and the sand has most of them now. We’d lay a road along the same line, with three forts on it and a well inside each. Your soldiers could be at the far end in days, and so could a runner with bad news.",
  },
  kush: {
    pick: "South, past the rapids into Nubia",
    text: "Above Elephantine the river breaks over the rocks, Pharaoh, and an army has to climb out and carry its boats. We’d lay a road beside the rapids and on to the south, with three forts on it, so that your soldiers never have to stop and get their feet wet.",
  },
  coast: {
    pick: "North-east, along the sea to Canaan",
    text: "They call it the Ways of Horus, Pharaoh, and it’s the oldest road that we have. Seti had every well on it carved into the wall at Karnak, with its name. Half of them are full of sand. We’d dig them out, lay the road again, and build three forts to watch it.",
  },
  army: {
    asks: [
      {
        t: "Couldn’t an enemy use it too?",
        text: "Yes, Pharaoh, and he would. A road doesn’t ask who’s walking on it. If you’ve got soldiers on the border, he’ll meet them at the first fort, and with any luck that’s the last you hear of him. If there’s nobody there, you’ve built him a fast way to your door, and all I can promise is that a runner will get to you before he does.",
      },
      {
        t: "Who’ll be glad of it, and who won’t?",
        text: "The soldiers will, and your commander most of all, because he’s been asking for one since before I had grey hair. The villages beside it won’t. An army that’s passing by always seems to be hungry.",
      },
    ],
    begin: "Lay it.",
    begun:
      "Then we’ll carry the stone out while the weather is cool, Pharaoh. I’d be glad of a few of your soldiers to stand about looking dangerous while we work.",
  },
  sphinx: {
    text: "Whose god is it for, Pharaoh? The road is my people’s work, and so is dragging the stones in. Then it’s the turn of the artists. They carve each sphinx where it’s going to lie, because by the time you’ve pulled a finished one across half of Egypt it hasn’t got any ears. If there’s no guild of artists who can come, you’ll have a good road and nothing beside it.",
  },
  thebes: {
    pick: "At Thebes, for Amun",
    text: "It’d go from the side gate of Amun’s temple to his smaller house in the south of the city, Pharaoh, where he’s carried every year when the river is high. There’d be a ram lying on each side of it every few steps, with a pharaoh standing between its front feet. That’s you. It’s a great many rams, and I won’t pretend that we’d finish quickly. Your child may have to.",
  },
  abydos: {
    pick: "At Abydos, for Osiris",
    text: "It’d go from his temple at Abydos out into the desert, Pharaoh, to where the first pharaohs are buried, and Osiris with them. Every year they carry him out there and bring him back alive, and half of Egypt walks behind him, up to the ankles in sand. We’d give them a road, with a sphinx on each side every few steps, and every one of them would have a pharaoh’s face.",
  },
  sphinxes: {
    asks: [
      {
        t: "Who’ll be glad of it?",
        text: "The priests will, Pharaoh, and so will everybody in the city, because on the day of the festival they’ll be standing beside it. Whoever comes after us will know your name from it as well, if they can read.",
      },
      {
        t: "Who won’t?",
        text: "Anybody who’s hungry, Pharaoh, and your commander. He told my cousin once that he’d never seen a stone lion bite anybody.",
      },
    ],
    begin: "Begin with the road, and then the sphinxes.",
    begun:
      "The road comes first, Pharaoh, and after that you’ll see them lie down along it two by two. I’ve already got somebody arguing with me about the feet.",
  },
  taken: {
    t: "Aren’t there sphinxes of Ramses the Great that we could move?",
    text: "There are, Pharaoh. There’s a whole herd of rams with his name on them, and nobody has said a prayer there in years. We could pull them over here on sledges and be finished before the river rises. His name’s cut fairly deep, but there’s room for another one beside it. The priests would notice.",
    yes: "Bring them here, and put my name on them.",
    no: "No. Leave him his rams.",
    yesAnswer:
      "I’ll do it in the hot months, Pharaoh, when there’s nobody about. They’re good rams. Whoever made them knew what a sheep looks like when it’s pleased with itself.",
    noAnswer:
      "I’m glad, Pharaoh. I’d have done it, but I’d have been thinking all the while about who’ll be moving ours.",
  },
};

export const ROAD_NOTES = {
  begun: "The builders have begun to lay {road}.",
  short: "There was no {thing} for the people laying {road}, so they put down their tools.",
  finished: "{Road} is finished.",
  sand: "Sand is lying on {road}, and nobody has been sent to sweep it.",
  covered: "The desert has taken back {road}.",
  clean: "The builders swept the sand off {road}.",
  paved: "The way at {city} is laid, and the first stones for the sphinxes are being dragged in.",
  ramsComing: "The builders have gone to fetch the rams of Ramses the Great for {city}.",
  carversGone:
    "There are no artists to carve the sphinxes at {city}, so the builders have left them as they are.",
  carversBack: "There are artists for {road} again, and the builders are dragging in the next stones.",
  festivalPlain: "{God} was carried along your road at {city}. There’s nothing standing beside it yet.",
  festival:
    "{God} was carried along your road at {city}, between the sphinxes, and people sat on the walls to see it.",
  stopped: "{Foe} came along your road, and your soldiers were waiting for them. They never reached a city.",
  through: "{Foe} broke through at the forts. The soldiers there held them for as long as they could.",
};

export const SCENES = {
  byMine: RUNNER, // an enemy on the road to a mine
  // The road for a god is laid, and nobody can carve what should stand beside it.
  noCarvers: {
    open: "The road at {city} is laid, Pharaoh, and you can walk along it without getting sand in your sandals, but that’s where my people have to stop. We can drag a stone in and stand it up straight. We can’t make it look back at you. For that we need a guild of artists, and there isn’t one in Egypt that can send us anybody.",
    asks: [
      {
        t: "Can’t your people try?",
        text: "One of them has, Pharaoh. He made a ram for his daughter out of a broken doorstep, and he was very proud of it. She thinks it’s a loaf of bread, and she’s asked him for another one.",
      },
    ],
    teach: "Then we’ll have some taught, and you can go on when they’re ready.",
    teachAnswer:
      "We’ll come back the same season, Pharaoh, and you won’t have to send for us. Until then my people are free, if there’s anything else that you’d like laid.",
    plain: "Leave it as it is. The god can walk along a road without being looked at.",
    plainAnswer:
      "I’m sure he’d say so, Pharaoh. The priests will carry him down it at the next flood in any case. If you change your mind, the places for the stones are marked.",
  },
  // They're fond of you, and nobody told them to.
  face: {
    open: "You should come and look at the third pair on the left, Pharaoh. I didn’t give the order, and I only found out when the cloth came off. The carvers were meant to give them the same face as all the others, and they’ve given those two yours. They’ve even got your ears right.",
    ask: {
      t: "Why did they do it?",
      text: "One of them told me that he’d carved a hundred faces of people who’d never fed him, Pharaoh, and he wanted to do one who had.",
    },
    keep: "Then they’re to have a jar of wine for each ear.",
    keepSub: "Costs 1 wine",
    kept: "I’ll tell them that you were angry first, Pharaoh, and then I’ll give them the wine. They’ll enjoy it more.",
    all: "Give all the others my face as well.",
    allAnswer:
      "All of them, Pharaoh? I’ll tell the carvers. The priests may have something to say, because it’s meant to be the god’s road.",
    away: "It’s the god’s road. Carve them again.",
    awayAnswer:
      "I’ll tell them, Pharaoh. They’ll do it, and they’ll understand, I think. It’s only that they’d been so pleased with themselves.",
  },
  // They aren't.
  ugly: {
    open: "I’d rather you heard it from me, Pharaoh, before you see them. The last four sphinxes look like dogs. I don’t mean that they’re badly carved. I mean that somebody has carved a dog, and he’s done it very well, and people from the city are coming out to look at it with their children.",
    ask: {
      t: "Was it a mistake?",
      text: "It’s the best tail I’ve ever seen in stone, Pharaoh, so no. They’ve been cold and they’ve been tired, and they think that you don’t know they’re there.",
    },
    pay: "Ask them what they need, and give it to them.",
    paySub: "Costs 3 grain and 1 wine",
    payAnswer:
      "They wanted bread that wasn’t half sand, Pharaoh, and somebody to say thank you. The dogs are going to be lions by the end of the month. I’ve asked to keep one.",
    beat: "Find out who carved them, and have him beaten.",
    beatAnswer:
      "Nobody will say who it was, Pharaoh. Forty people have told me that it was them. I can have all forty beaten, and then I’ll have nobody left to carve.",
    laugh: "Leave one of them where it is. I want to see it.",
    laughAnswer:
      "You do, Pharaoh? They won’t know what to do with themselves. They’ve been waiting all week to be shouted at.",
  },
  finished: {
    wood: {
      who: "Woodcutter back from the far trees",
      open: "I left the trees this morning with a trunk on a sledge, Pharaoh, and I’m standing here and it isn’t dark yet. Before you made the road that was three days. My wife had only just swept the floor, and she asked me what had gone wrong. So we’ve been talking. If it’s that close, we could live out there. My brother has already drawn a house on the ground with a stick, and he won’t let anybody walk on it.",
      ask: {
        t: "What would you live on?",
        text: "On the wood, Pharaoh. We’d saw it where it falls, so that you’d get planks and not bark, and there’d be less to drag. And there’s water under those trees, or they wouldn’t be there.",
      },
      options: [
        [
          "Plant two for each one that you cut.",
          "Two, Pharaoh? My brother said three. He’s got children, and he worked it out on his fingers. I’ll tell him that he can have his way.",
          "replant",
        ],
        [
          "I built the road for the wood. See that it comes.",
          "It’ll come, Pharaoh. You’ll hear the sledges before you see them. They squeak dreadfully.",
          "wood",
        ],
      ],
    },
    mine: {
      who: "Water carrier from the gold mine",
      open: "I walked in from the mine by your road, Pharaoh, and I slept two nights beside a well, with a roof over me. I’ve carried water out there for eleven years. On the old track I used to count the ones who’d sat down, because if somebody sits down out there he doesn’t get up again. I didn’t count anybody this time.",
      ask: {
        t: "What are the wells like?",
        text: "The first one tastes of salt, and the second’s sweet, Pharaoh. At the third one somebody has scratched your name on the stone and a picture of a donkey underneath. I think he meant it kindly.",
      },
      options: [
        [
          "Tell the others that I’m glad you came home.",
          "I will, Pharaoh. They won’t believe that you said it.",
        ],
        [
          "Now that they aren’t dying, they can dig faster.",
          "I see, Pharaoh. I’ll tell them that. I’d thought it was a present.",
          "harder",
        ],
      ],
    },
    army: {
      who: "general",
      open: "I’ve ridden your new road from one end to the other, Pharaoh, and my chariot still has both its wheels. We’ve got three forts, and a well in each, and men who can see one another’s fires at night. What it needs now is soldiers. If the forts are empty when somebody comes, we’ve only made it easier for them.",
      ask: {
        t: "How many do we need out there?",
        text: "Two crews on the border would let me sleep, Pharaoh, and a company of real spearmen would let me snore. With one crew we might stop a small band. With nobody there, all we’ve got is a very good view of them coming.",
      },
      options: [
        [
          "I’ll see that there are always men in the forts.",
          "Then most of the people who come that way will meet us and go home again, Pharaoh, and you’ll never have to know their names.",
        ],
        [
          "Let traders use it as well, and take a share of what they carry.",
          "The men won’t like looking inside baskets, Pharaoh, but they’ll like it better than looking at sand.",
          "toll",
        ],
      ],
    },
    sphinx: {
      who: "priest",
      open: "I walked along it this morning before anybody was awake, Pharaoh, and I’m not ashamed to say that I took my sandals off. They lie there on both sides, looking at one another, as if they’d been waiting for the god since the beginning. He’ll go out by your road at the next flood, and everybody will see whose road it is.",
      ask: {
        t: "What will the festival be like?",
        text: "The god goes in front in his golden boat, Pharaoh, on the shoulders of thirty priests, and behind him come the singers, and behind them everybody who can walk. People ask him questions as he passes, and if the boat leans towards them the answer’s yes. There’s a great deal of beer.",
      },
      options: [
        [
          "Let the builders and the carvers walk directly behind the god.",
          "In front of the nobles, Pharaoh? Well, he’s seen their hands more often than he’s seen ours. I’ll arrange it.",
          "walk",
        ],
        [
          "I’ll walk in front of him myself.",
          "Then they’ll have two things to look at, Pharaoh, and I only hope that they look at him first.",
          "lead",
        ],
      ],
    },
  },
  // Months later, from somebody who's worse off for it.
  against: {
    wood: {
      who: "Beekeeper from the desert",
      open: "I had eleven hives out by those trees, Pharaoh, in clay pipes, and nobody knew about them but me and one fox. Now there’s a road, and people come along it singing, and they light fires in the evening. Bees can’t stand smoke. Six of the hives are empty. The men have been kind to me, I want to say that. One of them gave me his cloak when I was stung. But I don’t know where else to go.",
      ask: {
        t: "Where do the bees go?",
        text: "They go up, Pharaoh, all at once, like a cloth when you shake it, and then they’re over the hill. I ran after the last ones until I fell over.",
      },
      options: [
        [
          "The trees at the far end are yours. Nobody lights a fire there.",
          "Will you have that written on something, Pharaoh? I can’t read, and neither can they, but they’d see that it was written. I’ll send you the first comb.",
          "bees",
        ],
        [
          "Egypt needs the wood more than it needs honey.",
          "I suppose it does, Pharaoh. I’ll take the five that are left and walk until I can’t hear anybody. I did like that place.",
          "timber",
        ],
      ],
    },
    mine: {
      who: "Man who sold water to the miners",
      open: "I’ve sold water on the way to the mine for twenty years, Pharaoh, and my father did it before me. Forty donkeys. I’ve buried friends out there. Now there’s a well every few hours, and it’s free, and people walk past me and wave. I’m not saying that you shouldn’t have done it. I’m asking what I’m supposed to do with forty donkeys.",
      ask: {
        t: "How much did you ask for a cup?",
        text: "It depended on the day, Pharaoh. If it was very hot, I asked for more. I’m not proud of it.",
      },
      options: [
        [
          "Look after the wells for me, you and the donkeys.",
          "Me? I know every stone on that road, Pharaoh. If a well goes bad I’ll smell it a day before anybody else does.",
          "keeper",
        ],
        [
          "You grew rich on thirsty people. Now you know how it feels.",
          "I kept some of them alive too, Pharaoh. Nobody else was carrying water out there, and that included you.",
          "scold",
        ],
      ],
    },
    army: {
      who: "Head of a village beside the soldiers’ road",
      open: "It’s a fine road, Pharaoh, and our children like to watch the soldiers go by. It’s when they stop that I’d like to talk about. They’ve had nine goats from us since the harvest, and the door off my brother’s house, because somebody was cold. We don’t want the road to go away. We’d only like the soldiers to be on it.",
      ask: {
        t: "Did you speak to their officer?",
        text: "He wrote it all down very carefully, Pharaoh. I found out later that he can’t write.",
      },
      options: [
        [
          "Pay them for the goats and the door.",
          "Nobody has ever paid us for a goat after it was eaten, Pharaoh. I’ll have to ask my wife what one costs.",
          "pay",
        ],
        [
          "The men who did it will be beaten in front of your village.",
          "I’ll tell people that they can come and watch, Pharaoh. I’m not sure that I will.",
          "beat",
        ],
        [
          "Those soldiers are the reason you still have a village.",
          "I suppose that’s true, Pharaoh. I’ll tell my brother that his door is defending Egypt.",
          "nothing",
        ],
      ],
    },
    sphinx: {
      who: "general",
      open: "The men have been counting your sphinxes, Pharaoh. It’s something to do. Then somebody worked out what one of them costs in bread, and now they’ve got a name for each of them. There’s one called Breakfast. They’re laughing about it today, and I’d like to give them something before they stop laughing.",
      ask: {
        t: "Are they really angry?",
        text: "When soldiers are angry they go quiet, Pharaoh. These are still making jokes. I’d say that you have a month or two.",
      },
      options: [
        [
          "Give them a feast on the day of the festival.",
          "They’ll be standing beside Breakfast with a loaf in each hand, Pharaoh. I couldn’t have thought of anything better.",
          "feast",
        ],
        [
          "The gods protect us as well as they do.",
          "Yes, Pharaoh. I’ll tell them that. I’ll stand a little way off when I do it.",
          "gods",
        ],
      ],
    },
  },
  // And later again, if there's more to tell.
  after: {
    keeper: {
      who: "Keeper of the desert wells",
      open: "You gave me the wells to look after, Pharaoh, so I thought that you’d want to hear about them. The salty one has gone sweet, and nobody knows why. A child was born beside the middle one last month, on the way home, and they’ve called her Well. I told them that it isn’t a name. They said it is now.",
      reply: "Give her family something from me.",
      sub: "Costs 1 grain",
      answer: "I’ll take it out to them myself, Pharaoh. I’ve still got the donkeys.",
    },
    scold: {
      who: "Miner who came home",
      open: "The man who used to sell water out there is dead, Pharaoh. He’d walked in to ask for work at the mine, at his age, and he never thought of drinking at the wells. I suppose he didn’t like to. I thought that somebody ought to tell you, because he saved my life once, and he only charged me double.",
      reply: "See that he’s buried properly.",
      sub: "Costs 1 linen",
      answer: "He’d have asked what it cost, Pharaoh.",
    },
    nothing: {
      who: "Woman from the village by the road",
      open: "The village that wrote to you about the goats is empty, Pharaoh. We’ve moved to where the road doesn’t go. I only came to ask if we can take the doors with us, because the soldiers say that they belong to the army now.",
      reply: "Take your doors, and some grain to start again.",
      sub: "Costs 2 grain",
      answer: "Then we’ll hang them somewhere quiet, Pharaoh.",
    },
    feast: {
      who: "general",
      open: "I went past the sphinxes last night, Pharaoh, and two of my men were washing one. I asked them what they were doing. They told me that Breakfast had dust in his ears, and that they weren’t going to have it with the festival coming. I don’t know how you do these things.",
      reply: "Neither do I.",
      answer: "I won’t tell them that, Pharaoh.",
    },
    taken: {
      who: "priest",
      open: "I read the rams this morning, Pharaoh. I read everything, it’s a habit. Your name is on each of them, and under it, if the sun is low, you can still see where his was. The carver has done it neatly. I only wondered what you’d like me to say when somebody’s child asks me which pharaoh made them.",
      ask: {
        t: "What do you think you should say?",
        text: "Ramses did it to the pharaohs before him, Pharaoh, and some of those had done it too, so there’s an answer in that. But I’ve noticed that nobody ever asks me who moved them.",
      },
      truth: "Tell them that Ramses made them, and I brought them here.",
      truthAnswer:
        "Then I’ll say it like that, Pharaoh. It’s the first time I’ve been asked to, and I’ve worked here for thirty years.",
      lie: "Tell them that I did.",
      lieAnswer: "Yes, Pharaoh. I’ll have to say it in the evenings, when the sun is on the other side.",
    },
  },
  nothingNow: "I can’t help you now.",
  // A new pharaoh finds a road that isn't finished.
  heir: {
    open: "{name} began {road}, Pharaoh, and we’re not much more than {share} of the way along it. My people went on working through the mourning because nobody told them to stop. Now I have to ask you whether it’s your road too.",
    ask: {
      t: "Whose name is on it?",
      text: "{name}’s, Pharaoh, as far as we’ve got. We could go on with the same name, or change to yours from the next stone. People will be able to see where one of you ended and the other began.",
    },
    finish: "Finish it, and leave that name on it to the end.",
    finishAnswer:
      "I’ll tell them, Pharaoh. There are people out there who met {name}, once, at the beginning. They’ll be glad.",
    mine: "Finish it, with my name from here on.",
    mineAnswer:
      "Then there’ll be two of you on it, Pharaoh, one after the other, the same as everywhere else.",
    stop: "Stop. We have other things to do.",
    stopAnswer:
      "Yes, Pharaoh. I’ll have them put the stones that are left in a row, so that it looks as if it was meant to end there.",
  },
  // Enemies on the soldiers' road.
  stopped: {
    who: "Runner from the forts",
    open: "{Foe} came up the road five nights ago, Pharaoh, and it was {n}, but they walked straight into us. We’d seen their dust from the last fort and lit the fires, so by the time they reached the second one everybody was awake and standing up. It was over before it was properly light. We lost {dead}. They’re not coming to {city}. They’re not coming anywhere.",
    ask: {
      t: "What were they after?",
      text: "One of them told us that they’d heard {city} was fat and nobody was watching, Pharaoh. He seemed to feel that he’d been lied to.",
    },
    home: "Give the ones you caught some water, and send them home.",
    homeAnswer:
      "They’ll tell people how many of us there were, Pharaoh. I’ll have the men light a few extra fires while they’re leaving.",
    road: "Let them carry stone for the road.",
    roadAnswer: "They know it well enough by now, Pharaoh. They’d got as far as the second fort.",
    feast: "Send the soldiers in the forts beer and meat.",
    feastSub: "Costs 2 grain",
    feastAnswer:
      "I’ll run the whole way back, Pharaoh, and I won’t tell them why I’m smiling until I’ve sat down.",
  },
  through: {
    who: "Runner from the forts",
    open: "They’ve broken through, Pharaoh. {Foe}, more of them than I’ve ever seen in one place. We held them at the second fort until the gate was burning, and then the officer pushed me out at the back and told me to run. There are fewer of them than there were, and they’re angry, and they’re on your road.",
    ask: {
      t: "Who was still in the fort?",
      text: "About thirty, Pharaoh. They were singing when I left. I don’t think that it was to keep their spirits up. I think it was so that I’d know they were still there.",
    },
  },
  empty: {
    who: "Runner from the forts",
    open: "There are only six of us out there, Pharaoh, and one of us has a broken foot. {Foe} went past the forts in the middle of the day, without even walking faster. It’s a good road, and they’re making good time on it. I ran all night, and I don’t think I’m very far in front of them.",
    ask: {
      t: "Why didn’t you stop them?",
      text: "We shut the gate and shouted, Pharaoh. One of them waved.",
    },
  },
};
