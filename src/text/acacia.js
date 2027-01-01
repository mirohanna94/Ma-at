// Words for acacia: the woods at the edge of the desert, the crews who cut them, and the people who come to court about it.
export const ACACIA_NOTES = {
  cut: "{city} has cut {cut} acacia in the wood outside {wood}. It’s on its way to the palace by boat.",
  planted: "{city} has planted {planted} young acacias outside {wood}. They’ll need about six years.",
  nothing: "There’s nothing left to cut outside {wood}, only stumps and trees that are too young.",
  full: "The wood outside {wood} is full again, and there’s nowhere left to plant.",
  good: "The crew of {city} has cut enough acacia to be good at it. They’ve stopped coming home covered in scratches.",
  best: "{city} has become known for its woodcutters. People say that they can lay a tree down between two others and not break a branch.",
  banks:
    "The flood went over the banks and left the ground wet for a long time. Young acacias are coming up along the river.",
  banksShort: "Young acacias on the banks",
  valley:
    "People who came in from the desert near {city} say that young trees have come up in a dry valley, where there were only stones. Without a road it’s a long way to carry the wood.",
  valleyShort: "Trees have come up in a dry valley",
  newWood:
    "{city} has planted the first trees of a new wood, in a dry valley near {near} where nothing grew before. They’ll need about six years.",
  newWoodShort: "The first trees of a new wood",
  newWoodFull: "The new wood near {near} has as many trees as the valley can feed.",
  hotter: "The furnaces of {city} burned {acacia} acacia, and more metal came out of them.",
};

// Names on the map.
export const WOOD_NAMES = {
  wood: "Wood of {city}",
  valley: "Acacias near {city}",
  yours: "Your grove",
  theirs: "Grove of {by}",
};

// The part of the workers' wall for the people who cut wood.
export const ACACIA_SHOP = {
  empty:
    "Nobody works the acacia woods. The trees grow wild outside Bubastis, Herakleopolis, Abydos and Edfu.",
  have: "The palace has {things}",
  coming: "{things} on the way to the palace, {when}",
  gain: "+{things} a season",
  lasts: "At this rate they last about {seasons} more seasons, and then there are only stumps",
  spreads: "The wood is slowly spreading by itself",
  planting: "+{trees} young trees a season",
  left: "Outside {wood}, {trees} trees are big enough to cut",
  full: "The wood outside {wood} has no room for more trees",
  none: "Nothing outside {wood} is big enough to cut",
  how: "How should the woods be treated?",
  ways: {
    all: [
      "Cut what we can",
      "The most wood now. The trees run out in a few years, and stumps don’t grow back",
    ],
    few: ["Cut a few", "A little wood every season, for ever, and the wood still spreads"],
    plant: ["Only plant", "No wood now. A grove that can be cut in six years"],
  },
  newWoods: "Should they plant new woods as well?",
  newWoodsHere: "New woods",
  noTime: "No wood this season, because the young trees take up all of their time",
  grow: {
    no: ["No, only work the woods we have", "They have all of their time for it"],
    yes: ["Yes, in the dry valleys", "They bring in half as much wood. The trees can be cut in six years"],
  },
  newWood: "+{trees} trees a season in a new wood near {near}, which has {count} so far",
  itself: "The guild plants new woods beside its other work, and it costs you nothing",
  noGround: "Trees are growing in every valley that can feed them, so there’s no room for another new wood",
  furnaces: "What do the furnaces burn?",
  fires: {
    no: ["Reeds and dung", "It costs you nothing"],
    yes: ["Your acacia", "Each metal crew burns {acacia} a season and makes more"],
    keep: ["What the boats can spare", "The same, but {boats} always stay in the store for a boat"],
  },
};

export const FIRST = {
  cutter: "Head woodcutter at {city}",
  open: "That’s the first of the acacia on your quay, Pharaoh, and I have the scratches to go with it, because it’s not a tree that likes to be touched. The wood outside {city} was there before my grandfather. He cut in it too, and I can still find his stumps. If you tell me to take it all, then I’ll take it all, and you’ll have a great deal of timber for a few years. I’d only like to hear you say it, because it isn’t a thing that I can put back.",
  asks: [
    {
      t: "What is it good for?",
      text: "Anything that has to last, Pharaoh. It’s so hard that it turns the edge of a copper axe. You can’t get a long plank out of it, so the boatbuilders put short ones together like bricks, and it does very well. The coffin makers want it, and so do the smiths, because nothing else burns as hot. My wife wants it for the stove, but she isn’t getting it.",
    },
    {
      t: "How long does it take to grow?",
      text: "Six years before I’d bother to sharpen an axe for it, Pharaoh. You put it in and you water it, and you keep the goats away, and that’s the hard part. Then one day it’s taller than you are, and you’ve got older, and you hadn’t noticed either of them.",
    },
    {
      t: "Did the pharaohs before me cut here?",
      text: "They sent for a few trees a year, Pharaoh, whenever a roof wanted mending. I don’t think that any of them ever gave it a thought. The ones that they left are the ones that I’m cutting.",
    },
  ],
  all: "Cut what you can. I need the wood now.",
  allAnswer:
    "Then we’ll start at the side near the river, Pharaoh, and work outwards. It goes faster than you’d think. I’ll leave the axes out tonight, because there’s no sense in putting them away.",
  few: "Cut only a few, and put a new one in for each.",
  fewAnswer:
    "That’s how my grandfather did it, Pharaoh, when nobody was hurrying him. You won’t get much from us in a season. But you’ll go on getting it, and so will whoever comes after you.",
  plant: "Leave them. I want you to plant more.",
  plantAnswer:
    "You’re sending a woodcutter out to plant trees, Pharaoh. They’ll laugh at me when I tell them. I don’t mind it. I’ve been taking them down for thirty years, and I’d like to see how the other half of it goes.",
};

export const LATER_FIRST = {
  all: "I said that I’d tell you how the cutting goes, Pharaoh. It goes well, and that’s what I came about. There’s an old man who grazes his goats there, and he used to sit under the same tree every noon. We cut it. He came the next day and sat down in the same place, in the sun, and he does it every day. He hasn’t said a word to us. My men have asked whether we could leave him one.",
  few: "You told me to put a new tree in for every one that I cut, Pharaoh, and we’ve done it. The trouble is that my men have started giving them names. One of them walks out there in the evenings with a jar of water, after a whole day’s work, because he says that his looks thirsty. The overseer wants to know whether that counts as work, because he’d have to write down bread for it.",
  plant:
    "We’ve been digging holes for you, Pharaoh, and carrying water out to them, and there’s nothing at all to see. It’s a field of sticks. People from {city} walk out on feast days to look at it, and then they look at me. A merchant has offered me gold to let him graze his donkeys there, since it’s only sand. I told him that I’d ask you.",
  yes: {
    all: "Leave him a tree. Leave him the best one.",
    few: "It counts as work. Give the man his bread.",
    plant: "Tell him no, and tell him that it’s a wood.",
  },
  no: {
    all: "He can find shade somewhere else.",
    few: "If he likes doing it, then he doesn’t need paying.",
    plant: "Take the gold. A few donkeys won’t matter.",
  },
  yesAnswer: {
    all: "Then I’ll go and tell him, Pharaoh, or I’ll let him find it out. I think that he’d like that better. The men will be glad. It’s hard to swing an axe with somebody not looking at you.",
    few: "He’ll be unbearable about it, Pharaoh. The others will all want jars now. Well, it’s only water, and there’s a river full of it.",
    plant:
      "A wood. I’ll say it just like that, Pharaoh, and I’ll try to keep my face straight. Come and see it in a year. It’ll be up to your knee.",
  },
  noAnswer: {
    all: "As you say, Pharaoh. I expect that he’ll stop coming, sooner or later. They do.",
    few: "I’ll tell him, Pharaoh. He’ll go on doing it. He’ll only do it a bit more quietly.",
    plant:
      "It’s a good price, Pharaoh, and here it is. I’ll ask him to keep them on the far side. I don’t suppose that a donkey knows which side is which.",
  },
};

export const FURNACE = {
  master: "Master of the furnace at {city}",
  open: "They tell me that you’ve got acacia lying on your quay, Pharaoh. I’ve got a furnace that I feed with dung cakes and old reeds, and I stand there all day blowing on it like a fool, and half of the metal stays in the slag. Give me acacia, burned down to charcoal first, and I’ll show you a fire. You’d get more out of the same bars. I know that you’ll have other people asking you for that wood.",
  asks: [
    {
      t: "How much would you need?",
      text: "More than you’d like, Pharaoh. A furnace eats like a boy of fourteen. I’d want {acacia} every season for each crew that works at a fire, and I couldn’t tell you honestly that it would ever be enough.",
    },
    {
      t: "What happens when the wood runs out?",
      text: "Then we go back to dung, Pharaoh, and I go back to blowing. I had a cousin who worked at the copper in the eastern desert. They burned every tree that they could walk to in a day, and then in two days, and then they were pulling up bushes. In the end they left. The copper’s still there. It was the trees that they’d finished.",
    },
  ],
  yes: "You can have it. Make it hot.",
  yesAnswer:
    "You won’t be sorry, Pharaoh. Come and stand by it one night, if you can bear it. It goes from red to yellow and then it’s nearly white, and nobody talks.",
  no: "No. I need that wood for other things.",
  noAnswer:
    "I thought that you might say so, Pharaoh. A boat’s a fine thing too. I’ll be there with my dung cakes, if you change your mind, and you’ll be able to smell where.",
};

export const LATER_FURNACE = {
  open: "The new fire is everything that he promised, Pharaoh. You can see it from the river at night. But the women who live beside it have come to me together, eleven of them, with their washing. It was white when they hung it out. They’ve asked me whether the pharaoh would like to wear it.",
  move: "Move the charcoal pits out of the town.",
  moved:
    "I’ll have it done before the wind turns, Pharaoh. The master of the furnace says that it’s a long way to carry charcoal. I told him that it’s a longer way to carry washing.",
  pay: "Send them new linen, and tell them it’s from me.",
  paid: "They were very pleased with it, Pharaoh. They’ve put it away in a chest, all of them, and they say that they’ll wear it when the furnace is shut.",
  leave: "It’s only smoke. Egypt needs the metal.",
  left: "I’ll tell them so, Pharaoh. I’d better not go alone.",
};

export const TREE = {
  woman: "Oldest woman of a village near {city}",
  open: "There’s a tree at the end of your wood, my lord, that’s older than the village. We tie things in it. If somebody’s ill, you tie a strip of their shirt in it, and if they get well you go back and leave bread. Your men came yesterday and put a mark on it with red paint. I asked them what the paint was for, and they wouldn’t tell me, and one of them was from our village and he went behind the others.",
  asks: [
    {
      t: "Who lives in the tree?",
      text: "My mother said that it was a goddess, my lord, and her mother said it was the dead, because we bury the little ones near it. The priest came once and told us which goddess it was, but he said it very fast. I don’t need to know her name. I know that she’s been good to us.",
    },
    {
      t: "What did you tie in it?",
      text: "A sleeve, my lord, when my son went to the wars. That was forty years ago. It’s still there. I’d have taken it down if he’d come home, that’s how it’s done. So you’ll see that I can’t very well let them cut it.",
    },
    {
      t: "Couldn’t you choose another tree?",
      text: "We could, my lord. It would take about two hundred years.",
    },
  ],
  leave: "Nobody will touch it. Wash the paint off.",
  leaveAnswer:
    "I’ve washed it off already, my lord. I did it last night. I thought that I’d better come and tell you, in case you minded.",
  cut: "It’s timber. They have to cut where I tell them to.",
  cutSub: "Brings {acacia} acacia, because it’s so big",
  cutAnswer:
    "Then I’d like to go home first, my lord, before they start. There are some things in it that I’d like to take down. There’s one that I can’t reach, but the boy can climb.",
  priest: "Let a priest take the goddess out of it first, and then cut it.",
  priestSub: "Costs 1 gold, and brings {acacia} acacia",
  priestAnswer:
    "Can they do that, my lord? Take her out, and put her in something else? Well, I suppose that they know how. I hope that they’ll put her somewhere with a view. She’s been used to a view.",
};

export const LATER_TREE = {
  left: "I’ve walked here to bring you these, my lord. They’re only pods from the tree, but you grind them and you put them on a wound, and it closes up. Your doctor will know. The tree’s very well. People come to it from the other villages now, because they’ve heard that the pharaoh’s afraid of it. I didn’t tell them that. I didn’t tell them it was wrong, either.",
  take: "Thank you. I’ll give them to the doctor.",
  taken:
    "He’s to use the dry ones first, my lord. And I tied something in it for you, before I left. I won’t say what. You’ll know if it works.",
  stump:
    "You’ll remember the old tree outside {city}, Pharaoh, that the village was so fond of. It made very good timber. But they still go there. They’ve been leaving bread on the stump, and the overseer has it cleared away every morning, and every morning there’s more. Somebody has tied a strip of cloth round it, as you would with a wound.",
  plant: "Plant a young one beside the stump, and let them look after it.",
  planted:
    "The old woman held it straight while they filled in the earth, Pharaoh. She told it what was expected of it. I wrote some of that down, because I thought that it might do for a prince.",
  dig: "Have the stump dug out.",
  dug: "It took nine men two days, Pharaoh. The roots went down further than anybody could dig, so they cut them and filled it in. There was bread on the sand this morning.",
};

export const LAST = {
  herder: "Shepherd from the edge of the desert",
  open: "I counted your wood this morning, my lord, since I had nothing to stand behind. There are {trees} left. I’m not a man who comes to court, and I don’t own any of it. But I’ve been out there all my life, and I can tell you what those trees do all day. They stand between the desert and the barley. There’s nobody else out there who’s doing that.",
  asks: [
    {
      t: "What will the desert do?",
      text: "What it always does, my lord. It’ll come in a little at a time, on the wind, when everybody’s asleep. You’ll sweep it off the step. Then one year you’ll go to open the door of the barn, and you’ll have to dig.",
    },
    {
      t: "Won’t they grow back by themselves?",
      text: "One will, here and there, as long as there are big ones left to drop seed. When the last of the big ones is gone there won’t be any more, unless somebody puts them there. My goats would eat them anyway. I’d stop them if I could, but have you ever tried to talk to a goat?",
    },
  ],
  few: "You’re right. From now on they’ll take only a few, and plant.",
  fewAnswer:
    "I didn’t think that you’d listen, my lord. I’d got the rest of it ready, about your grandchildren. I’ll keep it for somebody else.",
  plant: "Put the axes away. They’ll plant until it’s a wood again.",
  plantAnswer:
    "Then I’ll keep the goats on the other side of the hill, my lord. For six years, is it? That’s two lots of goats. I’ll have to teach it to them twice.",
  on: "I need every tree. Let them finish.",
  onAnswer:
    "You’re the pharaoh, my lord, and they’re your trees. I only wanted somebody to have said it. Now I’ll go home, before the wind gets up.",
};

export const LATER_LAST = {
  sand: "It’s about the fields near {city}, Pharaoh, on the side where the wood used to be. There was a wind for three days. When it stopped there was sand over the barley up to a child’s knee, and a farmer had to be let out of his own house through the roof. Nobody’s dead. They say that it never used to come so far.",
  dig: "Send people and bread, and dig them out.",
  dug: "They’ve got most of it clear, Pharaoh. The farmers worked beside our people, and they were civil enough. One of them has stuck a row of thorn branches in the sand, where the trees were. He says that it’s better than nothing. It’s about as much better as you’d expect.",
  leave: "The river will wash it off at the flood.",
  left: "It may do, Pharaoh. I’ll write to them that you said so. I’d rather that it was the river who told them, if it doesn’t.",
  grateful:
    "I’ve come to tell you that there was a wind, my lord. Three days of it. I sat on the near side of your trees with my goats, and I had my supper there, and I didn’t get any of it in my soup. I thought that somebody ought to come and tell you about a thing that didn’t happen. I don’t suppose that you hear many of those.",
  good: "I don’t. Sit down and tell me the rest.",
  sat: "There isn’t any more, my lord. That’s the good of it. Is that bread?",
};

export const GOATS = {
  boy: "Boy who looks after goats",
  open: "They told me to tell you myself, my lord. It was eleven of your little trees. I only shut my eyes for a moment, and it was very hot, and when I opened them the goats were in, and Queen Tiye had one hanging out of her mouth. That’s only what she’s called, my lord. She’s a goat. I chased them out. I put some of the trees back in the holes, but they hadn’t got any tops.",
  asks: [
    {
      t: "Whose goats are they?",
      text: "My mother’s, my lord. There are nine. My father’s dead, so it’s me. The black one gives the most milk, and it was the black one who started it.",
    },
    {
      t: "Why did you put them back in the holes?",
      text: "So that nobody would see it from the road, my lord. And then I thought that they might grow. And then I thought that I’d better say.",
    },
  ],
  fence: "Build a fence of thorns round it. Goats will be goats.",
  fenceSub: "Costs 1 acacia",
  fenceAnswer:
    "I could help, my lord. I know where they get in. I know all the places where they get in, that’s how I found the shade.",
  guard: "You owe me eleven trees. You’ll guard the rest until they’re grown.",
  guardSub: "Costs 1 grain, to feed him",
  guardAnswer:
    "All of them, my lord? With a stick? Would I get a stick from the palace? I’d have to ask my mother who’s going to mind the goats. She’ll say that it’s me.",
  take: "Take the goats. That will teach people to watch them.",
  takeAnswer:
    "All nine, my lord? Yes, my lord. Could it be you who tells my mother? No. I’ll tell her. The black one has to be milked at night as well. Somebody should write that down.",
};

export const LATER_GOATS = {
  fence:
    "The fence that you had built round the young trees has gone wrong in a way that I didn’t expect, Pharaoh. No goat has got in. But it’s all thorns, so nothing else can get in either, and it’s full of nests. The planters say that they can’t water the middle without stepping on somebody’s eggs. They’ve asked me what the pharaoh’s orders are about eggs.",
  wait: "Let them hatch. The trees can be thirsty for a month.",
  waited:
    "I’ll tell them, Pharaoh. I think that they’d decided on it already, because they’d put up a little sign, and none of them can write.",
  step: "Water the trees. That’s what the fence is for.",
  stepped:
    "They’ve done it, Pharaoh. They took their sandals off first. I don’t know that it helped, but I thought that you’d like to know it.",
  guard:
    "I’ve come about the trees, my lord. I haven’t lost any, not one, and I’ve been there every day except when I had a tooth. The biggest is up to here on me. But I’ve grown too, so it doesn’t look like much. I wanted to ask you, when they’re big, will somebody cut them down?",
  someday: "Yes, one day. That’s why we planted them.",
  somedayAnswer:
    "I thought so. I’d worked it out, but I wanted to ask. Then could it be somebody who does it properly? The man with the big axe is good. I’ve watched him. I’d like it to be him.",
  yours: "Not all of them. You can choose one that’s yours.",
  yoursAnswer:
    "I know which one, my lord. It isn’t the biggest. It’s the one that Queen Tiye had. It came up again from the bottom, and it’s crooked, and I’d like it to be that one.",
  mother:
    "I’m the mother of the boy with the goats, my lord. I haven’t come to say that he was right. But I had milk from nine goats, and I sold half of it, and that was our bread. Now I’ve got the boy, and he doesn’t sleep. He gets up in the night to milk them, and then he remembers.",
  motherIs: "Mother of the boy with the goats",
  back: "Give her back the goats.",
  gaveBack:
    "All of them? Even the black one? You’ll be sorry that you met her, my lord, and so will your trees. Thank you. I’ll tie her to the bed.",
  some: "Give her back two. That’s enough for the house.",
  gaveSome:
    "Two is two more than I had when I came in, my lord. I’ll take the black one, if she’s one of them. He asks after her.",
  none: "The law is the same for everybody’s goats.",
  gaveNone: "I expect that it is, my lord. I don’t think that everybody has a boy who’s nine.",
};

export const HEIR = {
  cutter: "Old woodcutter",
  open: "I don’t think that you’ll know what I’m talking about, Pharaoh. There’s a grove outside {city} that {by} had planted. I dug some of the holes. People laughed at us then, because it was a field of sticks. I went out to look at it last week, and I had to put my head back to see the top. There are {trees} trees in it that are ready. I thought that somebody should tell you that it’s yours.",
  asks: [
    {
      t: "What was it for?",
      text: "For now, Pharaoh. That’s what we were told. It was to be for whoever was sitting there when it was ready, and that’s all that anybody said about it.",
    },
    {
      t: "Who has been looking after it?",
      he: "I have, Pharaoh, when my knees allow it. He came out once himself, when they were up to his knee. He asked me which one was the tallest and I showed him, and he stood beside it for a bit. Then somebody came with a letter, and he went.",
      she: "I have, Pharaoh, when my knees allow it. She came out once herself, when they were up to her knee. She asked me which one was the tallest and I showed her, and she stood beside it for a bit. Then somebody came with a letter, and she went.",
    },
  ],
  half: "Take half of it now, and plant a new tree where each one stood.",
  halfAnswer:
    "That’s how you do it, Pharaoh. You eat from one side of the loaf and you bake on the other. I’ll cut every second tree, so that the young ones get some light. My grandson can dig, and I’ll sit down and tell him that he’s doing it wrong.",
  cut: "Take all of it. I need the wood now.",
  cutAnswer:
    "All of it. Well, it was planted to be cut, Pharaoh, and I’ll do it myself if my back will let me. I’ll tell you something, I thought that I’d mind it less than I do.",
  more: "Leave it standing, and plant more beside it.",
  moreAnswer:
    "I hoped that you’d say that, Pharaoh, and I was afraid of it as well, because of the holes. Come out in the evening once, when the sun’s low and comes in underneath. I’ll show you which one was the tallest. It isn’t any more. It’s been overtaken.",
};

export const LATER_HEIR = {
  half: "The young ones have taken, Pharaoh, all but one, and that was a donkey. It’s a strange thing to walk through now. There’s a big one and a small one, and a big one and a small one, like a street with families in it. The people from the city have started to call it after you. I said that they ought to ask first.",
  name: "Let them. I’d like to be remembered for some trees.",
  named:
    "I’ll tell them, Pharaoh. They’ve done it already, so they’ll be glad to hear that it’s allowed. It sounds very well. It’s a bit long to shout at a goat.",
  quiet: "It should have the name of the one who planted it first.",
  quieted:
    "I didn’t like to say so, Pharaoh, but I thought it too. I’ll tell them that you said it. They may call it after you all the more, for that. People are like that.",
  gone: "It made fine timber, Pharaoh, I’ll say that for it. I went back yesterday, because I’d left a good rope there. You can see right across to the hills now. There are the stumps, all in their rows, and somebody’s children were jumping from one to the next. I counted them, I couldn’t help it. The stumps, I mean. And I thought, if somebody put new ones in this year, then those children could cut them.",
  again: "Then plant it again, all of it.",
  planted:
    "I brought my own spade with me, Pharaoh. It’s outside the door. I didn’t want to look too sure of myself, so I leaned it round the corner.",
  barley: "It was wood, and we’ve used it. Let somebody sow barley there.",
  sown: "It won’t grow barley, Pharaoh. That’s why there were trees. But I’ll tell them that they can have the ground.",
  more: "I’ve put the new ones in, Pharaoh, along the side where the wind comes from. My grandson dug, and he’s got a blister that he’s showing to everybody. He asked me who they’re for. I said that they’re for whoever comes after you, and he asked me whether that person knew yet. I didn’t have an answer to that one.",
  child: "Tell him that nobody knows. That’s why he has to dig well.",
  childAnswer:
    "He’ll like that, Pharaoh. He’ll say it to me every time that I tell him to hurry. I’ve brought you one of the pods. If you shake it, you can hear that there’s somebody in there.",
  work: "Tell him that they’re for boats and doors, and to keep digging.",
  workAnswer:
    "That’s more or less what I told him, Pharaoh. He wanted to know which door. I think that he’ll be a scribe, that one, and not a woodcutter.",
};

export const VALLEY = {
  guest: "Honey gatherer",
  open: "I follow the bees for a living, Pharaoh, so I go into places where nobody else has any reason to go. There’s a dry valley in the desert near {city} where I’ve never seen anything but stones. This year the bees went in, so I went in after them, and there are acacias in there. {trees} of them, and they’re taller than your door. Nobody planted them. I’ve only come because somebody else is going to find them, and I don’t think that he’ll ask you first.",
  yours:
    "You’ll remember the valley near {city}, Pharaoh, where the trees came up by themselves. It’s been some years since you decided about it, and I still go there for the honey. There are {trees} big ones in it now. Your overseer of works has started asking me the way, and I keep telling him that I’m bad at directions. I thought that I should hear it from you.",
  theirs:
    "There’s a valley in the desert near {city}, Pharaoh, where the trees came up by themselves. {by} was asked about it once. That’s a while ago now, and there are {trees} big ones in it today. The people who gather honey there would like to know what you want done with it, because what they were told was somebody else’s word.",
  asks: [
    {
      t: "What do they live on, out there?",
      text: "It rains there about once in ten years, Pharaoh, and then it all comes down the valley in one afternoon and you don’t want to be standing in it. My mother used to say that there’s water left under the sand after that, a long way down, and that an acacia keeps on looking until it finds it. I dug a hole once to see whether she was right. I gave up long before the tree did.",
    },
    {
      t: "Does anybody else go there?",
      text: "A man with some goats, Pharaoh, and he thinks that he’s the only one, and I haven’t told him. There’s a fox as well. I put my jars down in the shade and when I come back they’ve been licked, but only the outside, so I can’t complain.",
    },
  ],
  half: "Take half of them, and leave the rest to spread.",
  halfAnswer:
    "I’ll show your men the way, Pharaoh, and I’ll show them which half. There are some where the bees have been for years, and I’d like to be there to point.",
  all: "Send men to cut them all. I need the wood.",
  allAnswer:
    "Then they’d better bring donkeys, Pharaoh, and all of their own water. I’ll take them as far as the mouth of the valley. I don’t think that I’ll go in with them.",
  leave: "Leave them alone. I don’t need everything that grows.",
  leaveAnswer:
    "I walked for two days to hear that, Pharaoh, and I’d been so sure that I’d hear the other thing. I had a whole speech ready. I won’t give it now, but it was a good one.",
};

export const LATER_VALLEY = {
  half: "Your men have been to the valley, Pharaoh, and they took their half and no more. I counted when they’d gone. It looks a bit thin. But there’s more light coming in, and there are pods all over the ground, and where your donkeys walked they’ve been trodden in nicely. If it rains I think that some of them will come up. It might not rain, of course. It might not rain until I’m old.",
  good: "Then we’ll wait for the rain.",
  goodAnswer:
    "We’re good at that out there, Pharaoh. I’ll send somebody to tell you if it comes, and you’ll know it was urgent, because he’ll be wet.",
  water: "I’ll send donkeys out with water. Plant a few of them.",
  waterAnswer:
    "Donkeys carrying water into the desert, for seeds. I’ll go ahead of them and tell people, Pharaoh, because if they just see it coming they’ll think that somebody’s lost his mind.",
  gone: "I went to look at the valley, Pharaoh. I told myself that I was going another way, and then I went there. The bees had come back too. They were flying about at the height where the flowers used to be, all of them, going round and round nothing. I sat with them for a bit. I’d have moved the hive if somebody had told me which day your men were coming.",
  plant: "Plant some again. I’ll send water out for them.",
  planted:
    "They’ll need it every ten days, Pharaoh, for the first two years. I’ll do the days in between if your donkeys do the others. I can’t tell the bees to wait that long, but I might bring some back.",
  wood: "It was good wood, and it’s being used.",
  woodAnswer:
    "I’m sure that it is, Pharaoh. I didn’t come to ask for it back. I only thought that whoever sent them ought to hear how it looks.",
  left: "I’ve brought you something from the valley, Pharaoh, from the trees that you left. It’s darker than what you’ll be used to, and there’s a leg in it, which I’ve tried to get out and couldn’t. The bees have filled two old trunks. I’ve never had so much from one place. I didn’t know who to thank for it, so I thought that I’d start here.",
  taste: "Let me taste it now, and call the children.",
  tasted:
    "With the fingers, Pharaoh, that’s right. My mother said that you can’t taste it properly off a spoon. Oh, the little one’s found the leg.",
  sell: "It’s too good to keep. Let the temple buy it.",
  sold: "The temple buys it to give to the god, Pharaoh, and then somebody eats it afterwards, I’ve seen them. I’ll take it over there. I’ll keep the one with the leg.",
};
