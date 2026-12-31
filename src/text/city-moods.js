// What a city thinks of the pharaoh, in words, and what it can't forget. `CITY_MOODS` and `note` are shown when the pharaoh
// looks at the city. `says` is somebody there in the back streets, who doesn't know whom they are talking to.
export const CITY_MOODS = [
  [22, "People here can’t stand you."],
  [40, "People here grumble about you."],
  [58, "People here don’t say much about you, good or bad."],
  [74, "People here speak well of you."],
  [101, "People here love you."],
];

// What was done, by how they took it. `weight` is how much it matters to them, and `lasts` how many seasons they speak of it.
// {you} is "you", or "the last pharaoh" if it was before your time, and {pharaoh} is what a stranger would say. `should` is
// what they think that the pharaoh ought to have done.
export const REMEMBERED = {
  streetKept: {
    weight: 3,
    lasts: 16,
    liked: {
      note: "They remember that {you} wouldn’t let their street be pulled down.",
      says: "The priests wanted sixty houses out of the way so that Amun’s boat could go past in a straight line, and {pharaoh} said no to that. My aunt is still in one of them. She’s painted her door, because she says that it’s going to be there for a while.",
    },
    hated: {
      note: "They haven’t forgotten the street that was pulled down for the god’s boat.",
      says: "You can still see where our street was, because the paving is newer there. My mother walks round it. She says that she isn’t going to step on her own kitchen, not for {pharaoh} and not for Amun either.",
      should:
        "Built the new houses first, and then asked us to move. I’d have carried the first brick out myself.",
    },
  },
  copperTaken: {
    weight: 3,
    lasts: 9,
    liked: {
      note: "They respect {you} for taking the copper when the army needed it.",
      says: "When the army needed copper, {pharaoh} went and got it, and didn’t ask us whether we’d mind. I’ve got two sons in the barracks, so I’ll eat off a clay plate for the rest of my life and be glad to do it.",
    },
    hated: {
      note: "They haven’t forgotten who took the copper plates out of their homes.",
      says: "We stood in line with our plates until it was dark. My wife had polished ours, and I asked her why, when they were only going to be melted. She said that she wanted {pharaoh} to know what was being taken.",
      should: "Asked us. We’d have given something. But nobody asked, they came with a list.",
    },
  },
  copperKept: {
    weight: 2,
    lasts: 9,
    liked: {
      note: "They’re still eating from the copper bowls that {you} wouldn’t take back.",
      says: "They say that the commander wanted our bowls, and that {pharaoh} told him no. I don’t know whether it was clever, with an enemy so near. I only know that my daughter still eats out of hers.",
    },
    hated: {
      note: "They think that {you} let soldiers go out with sticks to save somebody’s soup bowl.",
      says: "My son went out to the border with a stick, friend. There was enough copper in the kitchens of Egypt to arm the lot of them, and {pharaoh} didn’t like to trouble anybody for it.",
      should: "Taken mine, to begin with. I’d have carried them to the smith myself.",
    },
  },
  spearsMelted: {
    weight: 2,
    lasts: 9,
    hated: {
      note: "They don’t like it that good spears were melted to make bowls.",
      says: "There’s a mirror in the market here that used to be my brother’s spear. I know that it was his, because he told me what the smith paid for it. {Pharaoh} must think that nobody is ever going to attack us again.",
      should: "Kept them dry and counted them once a year. It isn’t much to ask.",
    },
  },
  grainTaken: {
    weight: 6,
    lasts: 24,
    hated: {
      note: "They remember the year when {you} took their grain and people starved.",
      says: "Men came in the hungry year with a measuring jar, and they were ashamed, so they didn’t look at us. They left enough for my children or for my mother, and she told me which it was going to be. I’m not going to say anything else about {pharaoh}.",
      should:
        "Gone hungry with us. It wouldn’t have filled a single bowl, I know that. I’d still have liked to hear it.",
    },
  },
  grainGods: {
    weight: 3,
    lasts: 15,
    hated: {
      note: "They remember that {you} emptied the god’s table in the hungry year.",
      says: "Half of this town works for the temple, friend. When {pharaoh} took the grain from the god, the priests went without, and then the sweepers did, and I’m a sweeper. I swept in front of that empty table every morning until the harvest.",
      should:
        "Come here and told the god in person. Somebody who takes a loaf off your table ought to be able to look at you.",
    },
  },
  grainSoldiers: {
    weight: 3,
    lasts: 15,
    hated: {
      note: "They remember that {you} took the soldiers’ bread in the hungry year.",
      says: "My boy came home from the barracks in the hungry year, and I walked past him in the street. He’d got so thin that I didn’t know him. That was {pharaoh}, taking bread from the ones who’d have died for the palace.",
      should:
        "Fed the soldiers first and themselves last. That’s how it’s done in any army that I was ever in.",
    },
  },
  grainPalace: {
    weight: 4,
    lasts: 24,
    liked: {
      note: "They tell their children that {you} went hungry with everybody else.",
      says: "My cousin washes pots at the palace, and she swears that there was nothing in them to wash. In the hungry year {pharaoh} ate what we ate. I’ve been told a lot of things about pharaohs, but nobody ever told me that before.",
    },
  },
  grainBought: {
    weight: 3,
    lasts: 15,
    liked: {
      note: "They remember the ships of grain that {you} paid for.",
      says: "The store was empty, and I’d already dug up the seed. Then the ships came in from Byblos. It was foreign grain and it made terrible bread, and we ate it with tears running down our faces. {Pharaoh} paid for that.",
    },
  },
  menLost: {
    weight: 4,
    lasts: 18,
    hated: {
      note: "{Men} from here never came home from {your} army.",
      says: "You’re sitting in somebody’s place, friend. No, stay where you are, he won’t be wanting it. {Men} from here went off with the army, and they didn’t come home. {Pharaoh} sent the rest of us a jar of beer.",
      should: "Learned their names. There weren’t so many of them that it couldn’t be done.",
    },
  },
  menWon: {
    weight: 4,
    lasts: 18,
    liked: {
      note: "They still sing about the war that their men won for {you}.",
      says: "You’ve come on a quiet night. Most evenings somebody in here tells the story of the war, and there are more enemies in it each time. {Pharaoh} asked our men for a victory and they brought one home. We’d do it again.",
    },
  },
  menMine: {
    weight: 4,
    lasts: 18,
    hated: {
      note: "{Men} from here died in {your} mine.",
      says: "My brother went to the mine to dig gold for {pharaoh}. They sent us back his sandals. They were hardly worn, and that’s how I know that it was quick.",
      should:
        "Sent more water and fewer men. Anybody who has ever walked in that desert could have told them so.",
    },
  },
  templeLeft: {
    weight: 3,
    lasts: 12,
    hated: {
      note: "They say that {you} let their temple go to ruin.",
      says: "There are swallows nesting in the temple here. I don’t mind the swallows. But there’s sand up to the second step, and nothing on the god’s table, and {pharaoh} is supposed to be the one who sees to that.",
      should:
        "Sent a man with a broom and a basket of bread. The god isn’t greedy. It’s being forgotten that makes them turn away.",
    },
  },
  templeGold: {
    weight: 4,
    lasts: 24,
    liked: {
      note: "They’re proud of the golden god that {you} gave them.",
      says: "Have you seen our god yet? Go in the morning, when the sun gets in. {Pharaoh} gave us that. I pulled on one of the ropes, the third man from the end, and if you meet anybody who says that he was third from the end, he’s lying.",
    },
  },
  fieldsFed: {
    weight: 2,
    lasts: 9,
    liked: {
      note: "They remember that {you} sent them grain when their own fields failed.",
      says: "Our fields gave us nothing that year, and I’d started to look at the donkey in a way that I’m not proud of. Then a boat came up from the royal store. {Pharaoh} needn’t have sent it. The donkey is still alive, too.",
    },
  },
  fieldsLeft: {
    weight: 5,
    lasts: 21,
    hated: {
      note: "They asked {you} for grain when their fields failed, and they remember the answer.",
      says: "We asked for grain when the fields failed, and {pharaoh} said that we’d have to manage. We say it to each other now. When somebody’s roof falls in, or their wife leaves them, we tell them that they’ll have to manage. It isn’t a kind joke.",
      should:
        "Sent half, if there wasn’t enough. Half would have done, and we’d have known that somebody had read the letter.",
    },
  },
  festivalHeld: {
    weight: 2,
    lasts: 6,
    liked: {
      note: "They’re still telling each other about the festival that {you} gave them.",
      says: "Were you here for the festival? {Pharaoh} paid for the wine. I saw the goddess come out, as near to me as you are, and I was holding on to my neighbour, whom I can’t stand. He was crying. We haven’t mentioned it since, but he’s stopped throwing things over the wall.",
    },
    hated: {
      note: "They think that {you} gave them wine in a year when they needed bread.",
      says: "There wasn’t any bread that year, and {pharaoh} sent us wine. I drank it. We all did, on nothing. I remember my little girl asking why everybody was singing, when there wasn’t any supper.",
      should:
        "Sent the donkeys that carried the jars, and left the jars at home. We’d have eaten the donkeys.",
    },
  },
  festivalSpied: {
    weight: 4,
    lasts: 15,
    hated: {
      note: "Somebody here was punished for what he said at the festival, and they’ve stopped talking.",
      says: "I don’t drink with strangers now, so don’t be offended. There was a man here who said what he thought at the festival, the way that you’re supposed to, and {pharaoh} had him fetched. The goddess lets you say it. That’s what the night is for.",
      should: "Had another cup, like everybody else, and forgotten it by the morning.",
    },
  },
  storesOpened: {
    weight: 3,
    lasts: 12,
    liked: {
      note: "They remember the day when {you} opened the royal stores to them.",
      says: "{Pharaoh} came here and had the stores opened, for anybody. I took one jar, and then I went back for another one, and the man at the door knew me and gave it to me anyway.",
    },
  },
  canalDug: {
    weight: 6,
    lasts: 30,
    liked: {
      note: "They’d have lost this city if {you} hadn’t dug the river back to it.",
      says: "There was a time when a dog could walk across the river here. {Pharaoh} had it dug out, and it came back in one night, and I stood in it up to my knees with a woman I’d never met. We’ve got four children now.",
    },
  },
  wonBack: {
    weight: 6,
    lasts: 30,
    liked: {
      note: "They remember that {you} came and won their city back.",
      says: "There were foreigners sleeping in my house, and my wife had to cook for them. Then we heard horns. {Pharaoh} came back for us. I’d told the children that it would happen, and I hadn’t believed a word of it.",
    },
  },
  noAnswer: {
    weight: 5,
    lasts: 21,
    hated: {
      note: "When the enemy held this city they wrote to {you}, and nobody wrote back.",
      says: "The enemy was inside the walls, and a boy swam out at night with a letter for {pharaoh}. He was back three days later, and he said that there wasn’t any answer. He thought that it was his fault. He was eleven.",
      should: "Written one line. “I know.” It would have been enough to go on with.",
    },
  },
  gateCleared: {
    weight: 6,
    lasts: 30,
    hated: {
      note: "They haven’t forgiven {you} for sending soldiers against their own gate.",
      says: "Look at the gate when you go out. They’ve washed it, but you can see it when the sun is low. We’d only stood there with our hoes, because we wanted somebody to listen, and {pharaoh} sent soldiers. Egyptian ones. One of them was from here.",
      should: "Listened. It would have taken an afternoon.",
    },
  },
  workedSick: {
    weight: 3,
    lasts: 12,
    hated: {
      note: "They remember that {you} made sick people work.",
      says: "I had the sickness, and I couldn’t stand up, so I worked sitting down. The man beside me worked lying down, and in the evening we found out that he wasn’t working. That was by order of {pharaoh}.",
      should: "Let us sleep. The work was still there afterwards. It always is.",
    },
  },
  restedSick: {
    weight: 2,
    lasts: 9,
    liked: {
      note: "They remember that {you} let them rest when they were ill.",
      says: "When the sickness came, {pharaoh} told us to go home and lie down. I’m fifty years old, and I’d never been told that by anybody. I didn’t know what to do with my hands.",
    },
  },
  taxLet: {
    weight: 2,
    lasts: 6,
    liked: {
      note: "They remember the year when {you} asked them for no tax.",
      says: "The tax boat came past one year and didn’t stop. We all stood on the bank and watched it go. {Pharaoh} had let us off. My father said that it was a trick, and he hid a goat for a month in case it came back.",
    },
  },
  taxMore: {
    weight: 3,
    lasts: 9,
    hated: {
      note: "They remember that {you} came here and asked for more.",
      says: "We’d paid our tax. I’d carried it down to the boat myself. Then {pharaoh} came all the way here to visit us, and we swept the road, and it turned out that the visit was to ask for more.",
      should: "Stayed at home and sent a letter. Then at least we wouldn’t have swept the road.",
    },
  },
  leaderPunished: {
    weight: 4,
    lasts: 18,
    hated: {
      note: "They say that {you} threw their leader out for something they hadn’t done.",
      says: "Our leader was no traitor. Everybody here could have told {pharaoh} that, and nobody was asked. If it can happen to somebody with a house like that and a seal on their finger, then I’d rather keep my head down.",
      should: "Asked one more person. Any of us would have done.",
    },
  },
  statueOfYou: {
    weight: 2,
    lasts: 12,
    liked: {
      note: "They like the statue of {you} that stands here.",
      says: "Have you seen the statue? The children climb up and sit in its lap when the guard goes for his dinner. The guard knows all about it, and he takes a long dinner.",
    },
    hated: {
      note: "They’d rather have had bread than a statue of {you}.",
      says: "They brought us a statue of {pharaoh}. Four boats and sixty men, to bring us a face that we could already have drawn from memory, because it’s the one that we see when we can’t sleep.",
      should: "Sent the sixty men to mend the canal, and kept the statue at home.",
    },
  },
  namesCut: {
    weight: 3,
    lasts: 21,
    liked: {
      note: "The names of their own dead are cut in stone here, because {you} asked for it.",
      says: "My mother’s name is on a stone here. She sold onions. I can’t read, but somebody showed me which one it is, and I go and put my hand on it. {Pharaoh} did that, and I’ve never been able to work out why.",
    },
  },
};

// What a town says about a decision just after it, on the map.
export const TOWNS_HEAR = {
  grainTaken: "The men with the measuring jars have been here. Nobody watched them go.",
  grainGods: "The god’s table is empty tonight. The sweepers have gone home without their bread.",
  grainSoldiers:
    "They’re sending bread to the barracks from here, a crust from each house. It should have come from you.",
  grainPalace:
    "They’ve heard that the palace is hungry too. An old man stood up to say so, and then he had to sit down.",
  menLost: "The boat came in, and {men} weren’t on it. Their mothers waited on the quay until it was dark.",
  menWon: "They carried their men up from the quay on their shoulders, and your name is in the song.",
};

// In the back streets, after somebody has said what they can't forget. The pharaoh is there in a borrowed cloak.
export const STREET_TALK = {
  nothing: "Say nothing, and finish your beer.",
  should: "What should the pharaoh have done?",
  before: "There’s a new pharaoh now. Perhaps this one will be different.",
  beforeAnswer:
    "Perhaps. We said that about the last one. I’m not being rude, friend. I’d like to be wrong, and I’ll buy the beer myself if I am.",
  cloak: "Take off the cloak. “It was me. I did that.”",
  cloakSub: "They’ll know who you are, and nobody can say how they’ll take it",
  heard:
    "Nobody moves. The woman who had made room for you begins to kneel, and then she changes her mind and sits down again. “Well,” somebody says in the end. “You drank with us. The other ones never even came to look.” After a while they go on telling you about it, and they don’t make it any gentler than it was.",
  angry:
    "It’s quiet for so long that you can hear the lamp. Then a man at the back puts his cup down and goes out, and somebody follows him, and in the end there’s only the woman who had made room for you. “I’m not staying because I forgive you,” she says. “I’m staying because it’s my house.”",
};

// Somebody from there comes to court, months after the pharaoh took off the cloak.
export const LATER_CLOAK = {
  role: "Woman from {city}",
  heard: {
    open: "You won’t know me with the light on, Pharaoh. I moved along the bench for you, that night in {city}. Nobody believes us, you know. We’ve told everyone that the pharaoh sat in my house and said “It was me,” and they ask us what we’d been drinking. So I’ve been sent to ask for something with your seal on it. It needn’t say much.",
    first: "Then write that it’s true, and that I’d say it again.",
    firstAnswer:
      "I’ll hang it over the bench. They’ll want to know what it says, and I’ll have to learn it by heart, because I can’t read. ... People still talk about what you did, Pharaoh. But they say the other thing now as well, straight after it, and before there was only the one.",
    second: "Let them not believe it. You know, and I know.",
    secondAnswer:
      "That’s what my husband said you’d say. I’ll tell you something then, since there’s nobody here to write it down. I wasn’t going to move along that night. I thought that you looked like somebody who’d been walking for a long time.",
  },
  angry: {
    open: "I’m the one who stayed, Pharaoh, that night in {city}. It was my house. I said that I didn’t forgive you, and I haven’t come to say that I do. But the man who put his cup down has been back every evening since, and he sits there and argues about you with whoever comes in. He asked me to find out one thing. Why did you tell us? You could have finished your beer and gone.",
    first: "Because you were telling the truth, and I was the only one there who wasn’t.",
    firstAnswer:
      "I’ll tell him that. He won’t like it, because it’s a good answer and he’d got a bad one ready for you. ... He’s not a cruel man, Pharaoh. He only wanted somebody to be angry with who’d still be there in the morning.",
    second: "I thought that you’d forgive me.",
    secondAnswer:
      "Well, that’s honest, too. No. But you can come again. You needn’t bring the cloak. It didn’t fool the dog, and it only fooled the rest of us because nobody would have thought of it.",
  },
};
