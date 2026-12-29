// When wild animals come after people: in the fields, at the mines and round the walls of a city. The leader of the nearest city
// tells the pharaoh. {city} is that city, {dead} how many died, in words, and {Dead} the same at the start of a sentence.
export const ATTACKS = {
  crocodile: {
    come: "The crocodiles near {city} have learned about boats, Pharaoh. One of them came up underneath two men who were pulling in a net, and turned them over like a bowl, and the others were there before anybody had stopped shouting. That was the first boat. We’ve lost {dead} since the new moon. The women don’t wash at the river any more, and they bring the clothes to my courtyard.",
    again:
      "It’s the crocodiles again, Pharaoh, round the boats near {city}. {Dead} this time. The fishermen sing at the water before they’ll go out, because their grandfathers told them that it keeps a crocodile’s mouth shut. I’ve heard them singing it this year with their eyes closed.",
    stopped:
      "Crocodiles gathered round the fishing boats near {city}, and the soldiers there drove them away with spears.",
    dead: "Crocodiles turned over a fishing boat near {city}. {Dead} died.",
    lucky:
      "Crocodiles turned over a fishing boat near {city}. The men got to the bank alive, but nobody wants to go out.",
    loss: "The boat is at the bottom of the river.",
  },
  hippo: {
    come: "There are hippos in the young barley near {city}, Pharaoh. They come out of the river as soon as it’s dark, and by the morning they’ve eaten what a family lives on for a year. Some of the farmers went out with torches and shouted at them, and a hippo doesn’t run away from shouting. It threw one of them right over the ditch. {Dead} are dead.",
    again:
      "The hippos are back in the fields near {city}, Pharaoh, and I think that they remember the way. {Dead} have died. The farmers sit up all night with drums, and then they fall asleep behind the plough, so I’m losing the field whichever way I look at it.",
    stopped:
      "Hippos came up into the young barley near {city}, and soldiers with spears and torches turned them back.",
    dead: "Hippos came up into the young barley near {city}. {Dead} died trying to drive them out.",
    lucky: "Hippos ate their way through a field near {city}. Everybody got out of their way in time.",
    loss: "What they didn’t eat, they lay down on.",
  },
  hyena: {
    come: "People are sleeping out on the threshing floors near {city}, Pharaoh, to watch over the grain, and hyenas have started coming in from the desert at night. They don’t make a sound until afterwards. {Dead} are dead, and most of those were asleep. The others have gone home, so there’s nobody with the grain now except the mice.",
    again:
      "The hyenas have come back to {city}, Pharaoh, and there are more of them. {Dead} are dead. A woman told me that one of them looked at her from the end of her own street, and that it didn’t go until it had finished looking.",
    stopped:
      "Hyenas came to the threshing floors near {city} at night. The soldiers there were awake, and the hyenas left.",
    dead: "Hyenas came to the threshing floors near {city} at night. {Dead} died.",
    lucky: "Hyenas came to the threshing floors near {city} at night. The dogs barked, and nobody died.",
    loss: "A good part of the grain there was trampled into the ground.",
  },
  mine: {
    come: "I’ve had a man here from {where}, Pharaoh, who walked for three nights to reach {city}, and wouldn’t walk by day because of the heat. There are lions round the camp. They’ve worked out that everybody has to go to the well, and they lie down beside the path and wait. {Dead} are dead. The others are drinking what’s left in the jars.",
    again:
      "It’s the lions at {where} again, Pharaoh. {Dead} are dead. The foreman has built a wall of thorns round the tents, and he says that it’s a good wall, but he also says that he can hear them breathing on the other side of it.",
    stopped:
      "Lions came to the camp at {where}. The soldiers there kept fires burning, and the lions went away hungry.",
    dead: "Lions waited beside the path to the well at {where}. {Dead} died.",
    lucky:
      "Lions have been seen round the camp at {where}. Nobody has died yet, but nobody goes to the well alone.",
    loss: "Nobody would carry anything home from there.",
  },
  walls: {
    come: "There are lions outside {city}, Pharaoh. They come down from the desert when the sun’s low, and they walk round the walls, and they’re still walking when I go to bed. {Dead} died before we shut the gates. The market’s empty, because nobody will bring anything in, and I can see the farmers’ houses from the roof, with their doors tied up with rope.",
    again:
      "They’re round the walls of {city} again, Pharaoh. {Dead} are dead. The children have given the lions names by now. I didn’t like that when I heard it, but my wife says it’s better than what they were doing before, which was not sleeping.",
    stopped:
      "Lions walked round the walls of {city} for two nights. Then the soldiers went out with torches, and in the morning the lions were gone.",
    dead: "Lions are circling the walls of {city}. {Dead} died before the gates were shut.",
    lucky:
      "Lions are circling the walls of {city}. Everybody got inside in time, and nobody wants to go out.",
    loss: "There was no market until they left.",
  },
};

export const WHERE = { mine: "the gold mine", copper: "the copper mine", quarry: "the quarry" };

export const WHY = {
  t: "Why do they dare to come so close?",
  none: "Because nobody stops them, Pharaoh. There used to be men with spears on the road, and an animal learns that very quickly. It also learns it very quickly when they’ve gone. I don’t say that we need an army here, when there’s no enemy. But a few who are awake at night would have been enough.",
  out: "Because your soldiers are somewhere else, Pharaoh. You sent them, and I’m sure that you had to. But an animal doesn’t wait for its turn, and there are more hungry places in Egypt this season than there are men with spears.",
  some: "There are soldiers in Egypt, Pharaoh, but not here, and by the time that I’ve sent a letter and somebody has read it, it’s all over. The places that have a few of their own don’t write to you about it.",
};

// What had been there to see for weeks, when nobody had told the pharaoh.
export const SIGNS = {
  t: "Did nobody see them coming?",
  crocodile:
    "Everybody who was out there saw it, Pharaoh. For weeks there were more of them round the boats every morning, and they’d stopped being afraid of the oars. You could have seen it from your barge. It’s the kind of thing that people get used to, a little at a time.",
  hippo:
    "They’d been lying in front of that field since the barley came up, Pharaoh, and I don’t think that it was for the view. People stopped to look at them. My own children had a favourite. Nobody thought of asking what they were waiting for.",
  hyena:
    "The dogs had stopped going out at night, Pharaoh, and people laughed at them for it. There were eyes along the edge of the desert every evening. It’s only now that everybody remembers having seen them.",
  mine: "There were marks round the well, Pharaoh, and more of them every morning. The foreman swept them away before the men got up, because he didn’t want anybody to be afraid. I think that he meant it kindly.",
  walls:
    "They’d been sitting on the hill for weeks, Pharaoh, looking down at us. The children waved to them. When somebody sits and looks at your house for that long, you ought to go out and ask what it’s about, and we didn’t.",
  silent:
    "Some people knew very well what it meant. They just didn’t think that they owed it to you to say so.",
};

export const ANSWERS = {
  soldiers: {
    t: "I’ll send soldiers to drive them off.",
    text: "They came with torches and shields, Pharaoh, and walked in one long line, and beat on the shields as they went. It took them two nights. Nobody has seen an animal since then, except for a dog, who had gone along to help.",
    note: "Soldiers went to {city} and drove the animals away.",
    deed: "You sent soldiers when animals were killing people near {city}",
  },
  hunt: {
    t: "I’ll go out after them myself.",
    won: "They’re still talking about it at {city}, Pharaoh. You waited longer than anybody else there would have, and you didn’t speak afterwards. A pharaoh of the old days had it carved on beetles every time that he killed a lion, and sent them to all his friends. I’d have liked one of those.",
    lost: "They’ve gone, Pharaoh, so I suppose that we should call it a victory. But you were on the ground when we reached you, and there was a good deal of blood, and most of it was yours. The doctor’s asked me not to let you laugh.",
    note: "You went out yourself after the animals near {city}, and they’re gone.",
    hurt: "You went out yourself after the animals near {city}. They’re gone, but you came home on a stretcher.",
    deed: "You went out yourself when animals were killing people near {city}",
  },
  pay: {
    t: "Find hunters, and pay them well.",
    deed: "You paid hunters when animals were killing people near {city}",
  },
  keep: {
    t: "Keep everybody away from there until they’ve gone.",
    text: "Then they’ll sit at home, Pharaoh, and somebody will have to feed them, and that will be you. It’s a strange way to spend a month. But they’ll all be there at the end of it, and I’ll be able to count them.",
    note: "People near {city} stay at home while the animals are there.",
    over: "Nobody had come near the animals at {city} for weeks, and they went to look for something easier.",
    deed: "You kept people safe at home when animals gathered near {city}",
  },
  wait: {
    t: "Tell people to stay inside until they’ve gone.",
    text: "I’ll tell them, Pharaoh. They’ll ask me how long it’s going to be, and I’ll say that I asked you the same thing. The ones who have eaten the least will go out first, because that’s how it always is.",
    note: "People near {city} were told to stay inside until the animals have gone.",
    deed: "You left people near {city} to the animals",
  },
};

// Hunters go out, and afterwards somebody tells the pharaoh what everybody has just seen.
export const HUNTS = {
  starts: {
    river:
      "There are four brothers above the bend who do this, Pharaoh, as their father did, and he had eight fingers. They’ve asked for beer first, and for new rope. They’ll have both of their boats out before the sun is high. Everybody is going down to the bank to see it, so you’ll have to stand on something.",
    land: "There are three brothers at the edge of the desert who do this, Pharaoh, as their father did, and he had eight fingers. They’ve asked for beer first, and they’re bringing their own dogs. They’re going out now. Everybody has been told to stay a long way back, and nobody will.",
  },
  go: "Tell them that I saw it.",
  report: {
    killed: [
      "They didn’t kill anything, Pharaoh, but they didn’t have to. An animal wants to eat without being hurt, and once it had seen that it couldn’t do that here, it took the others with it.",
      "One of them is dead, Pharaoh, and as soon as it had stopped moving the others remembered that they lived somewhere else. I don’t think that we’ll see them again this year.",
      "Two of them are dead, Pharaoh, and what was left ran without looking round. My grandchildren will be told that there were ten.",
    ],
    dead: [
      "All of the brothers walked home. People at {city} have been singing about it since, and your name is in the song, because you paid for it before anybody had to beg you.",
      "People at {city} had begun to sing before the brothers were home, and then they saw that one was missing. They’re grateful to you, Pharaoh, and they say so, and then they go and sit with his mother.",
      "Two of the brothers are dead as well. People at {city} know what you paid for them to be safe, and they know what the brothers paid, and nobody has decided yet whether to sing or to weep.",
    ],
    lost: [
      "They’re still there, Pharaoh. It went well for as long as it takes to say so, and then one of the brothers was gone, and the others came home without him and without their gold’s worth. People at {city} saw that you tried. They’re still afraid to go out.",
      "They’re still there, Pharaoh, and two of the brothers are dead. The ones who came home say that it wasn’t enough gold, and I didn’t think that I could argue with them about it. People at {city} saw that you tried. They’re still afraid to go out.",
    ],
  },
  bread: {
    t: "Send bread to the families of the dead.",
    text: "I’ll carry it there myself, Pharaoh. It won’t fill the place at the table, but they’ll know that somebody in the palace has counted who’s missing. People will talk about that for longer than about the hunt.",
    deed: "You sent bread to the families of hunters who died near {city}",
  },
  note: "Hunters drove the animals away near {city}. People are happier because you paid for it.",
  failed: "The hunters who went out near {city} were beaten, and the animals are still there.",
};

// ---- Before anything has happened, when they are only gathering ----

// Whoever likes the pharaoh comes to say so. For the river that is the headman, who is kind or rude by nature. For the land it's
// the leader of the city.
export const WARNINGS = {
  crocodile: {
    kind: "I’ve come about the crocodiles, Pharaoh. There are always a few, and we wish them a good morning. But this week I’ve seen them all round the boats near {city}, and they don’t go away when we beat the water with an oar. They’re waiting for something, and I think that it’s us. If you could send somebody with a spear before the month is out, I’d sleep better, and so would the men who have to go out.",
    rude: "You’ll have seen the crocodiles near {city}, Pharaoh. No? Everybody else has. They’re lying round my boats like dogs round a butcher. I’ve got men who go out there every morning with a net in one hand and nothing at all in the other. Give them somebody with a spear, or give me a month to find new fishermen.",
  },
  hippo: {
    kind: "There are hippos in the water below {city}, Pharaoh, more than I’ve seen there since I was a boy. They only lie and look at you. But there’s young barley just behind them, and they’ve smelled it. Yesterday one of them came up under a boat, to see what it was. I’d have them moved on now, while they’re still only looking.",
    rude: "Hippos, Pharaoh. Below {city}, right in front of the barley. I’d tell the farmers, but a farmer thinks that a hippo is a sort of cow. One of them put its mouth round the end of a boat yesterday, and the man’s still sitting at home and won’t say anything. Do something about them this month, or hear about them from somebody else next month.",
  },
  hyena:
    "The dogs at {city} won’t go out at night, Pharaoh. A man in my street went to see why, and there were eyes all along the edge of the desert, low down, and none of them moved when he shouted. People sleep out beside their grain at this time of the year. I don’t want to frighten them, and I don’t want to say nothing either, so I’ve come to you.",
  mine: "A donkey driver came in to {city} from {where}, Pharaoh, and he’d walked beside his donkeys the whole way with a torch in his hand. He’s seen the marks of lions round the well there, and every morning there are more of them. Nobody’s been hurt. He asked me to tell you while that was still true.",
  walls:
    "It was hot, Pharaoh, so I went up to sleep on the roof at {city}, and there were lions on the hill. They were sitting in a row and looking down at the town, the way that people sit and wait for a procession. The shepherds have brought their animals in. I thought that the lions would go home when the sheep did, but they haven’t.",
};

export const ASK = {
  long: {
    t: "How long do we have?",
    text: "A few weeks, Pharaoh, or perhaps a month. An animal looks first. It finds out who’s there, and at what time of the day, and who always comes last. When it’s learned that, it doesn’t look any more.",
  },
  nobody: {
    t: "Why can’t we send soldiers?",
    none: "There’s nobody to send, Pharaoh. Everybody who might have held a spear is holding a hoe. I’m not complaining about it. It’s how we’ve all eaten so well.",
    out: "They’re out already, Pharaoh, and you sent them yourself. Whoever is walking up and down beside one field can’t be beside another, and I’m sorry for whoever has to choose.",
  },
};

export const EARLY = {
  payDeed: "You paid hunters when animals were gathering near {city}",
  soldiers: {
    t: "Send soldiers now, before anybody is hurt.",
    sub: "They can’t be anywhere else this season",
    text: "They went out with torches and shields, Pharaoh, and beat on them, and the animals got up and left, one after the other, as if they’d been going anyway. So there’s nothing to tell you. Nobody’s dead. I’ve noticed that nobody ever gives thanks for that, so I’m doing it.",
    note: "Soldiers went out near {city} before the animals there had hurt anybody, and drove them away.",
    deed: "You sent soldiers to {city} before the animals there could kill anybody",
  },
  leave: {
    t: "They’re only animals. Leave them.",
    river:
      "Perhaps you’re right, Pharaoh. I’ve been wrong about smaller things than this. ... I’ll tell them to keep their hands inside the boat.",
    land: "Perhaps you’re right, Pharaoh. I’ll go home and tell them so, and I think that I’ll go before it gets dark.",
    deed: "You were warned about the animals near {city}, and you left them there",
  },
};

// When the pharaoh has seen it on the map, and asks the commander.
export const NOTICED = {
  text: "You’ve got good eyes, Pharaoh. {what} Nobody’s been hurt yet, and I’d expect that to last for a few more weeks. I can have men there in a day or two with spears and torches. But whoever goes there will be there until the season’s over, so think about where else you might want them.",
  empty:
    "You’ve got good eyes, Pharaoh. {what} Nobody’s been hurt yet, and I’d expect that to last for a few more weeks. I’d go there tomorrow, if I had anybody left to go with me.",
  crocodile: "Those are crocodiles, near {city}, and there are far too many of them round one boat.",
  hippo: "Those are hippos, near {city}, and they’ve chosen the only place with young barley behind it.",
  hyena: "Those are hyenas, near {city}, and they don’t sit so close to people unless they’ve made plans.",
  mine: "Those are lions, at {where}, and I don’t think that they’ve come for the stone.",
  walls: "Those are lions, on the hill behind {city}, and they’re not sitting there because of the sunset.",
  leave: "As you say, Pharaoh. I’ll have somebody keep an eye on it, from a long way off.",
};

// He warned the pharaoh, nothing was done, and now it has happened.
export const TOLD = {
  crocodile: {
    kind: "It happened early in the morning, Pharaoh, near {city}. One of them came up under a boat and turned it over like a bowl, and the others were there before the men had stopped shouting. {Dead} are dead since then. I’m not going to say that I told you. I’ve been trying not to say it all the way here.",
    rude: "I’m here about the crocodiles again, Pharaoh, and there are fewer of us to complain this time. {Dead} are dead near {city}. They turned a boat over and took the men out of the water one after the other. When I told you about it, it would have cost you a few men with spears and one walk along the river.",
  },
  hippo: {
    kind: "They’ve stopped only looking, Pharaoh. They came up out of the river into the barley near {city}, and the farmers ran at them with sticks to save it. I saw a man go up into the air like a sheaf. {Dead} are dead. I keep thinking that I ought to have said it louder.",
    rude: "Well, they’ve eaten the barley, Pharaoh. And when the farmers near {city} went to argue with them, they went through the farmers too. {Dead} are dead. I did come and tell you. I walked for two days to do it, and I’ve now walked for two more.",
  },
  hyena:
    "I told you about the eyes, Pharaoh. They came in while everybody was asleep beside the grain near {city}, and they went for the ones who lay furthest from the fire. {Dead} are dead. People ask me if I ever spoke to you about it, and I don’t know what you’d like me to answer.",
  mine: "You remember the donkey driver, Pharaoh. He came again, and this time he had somebody tied across his donkey. The lions were waiting beside the well at {where}. {Dead} are dead. He didn’t ask me to tell you anything. He only asked me if I had.",
  walls:
    "They came down off the hill, Pharaoh. Not everybody was inside when we shut the gates of {city}, and we could hear it from the wall, and nobody opened. {Dead} are dead. I’d told you that they were sitting there. I’ve told myself since then that you had a lot to think about.",
};
