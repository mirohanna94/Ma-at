// When wild animals come after people: in the fields, at the mines and round the walls of a city. The leader of the nearest city
// tells the pharaoh. {city} is that city, {dead} how many died, in words, and {Dead} the same at the start of a sentence.
export const ATTACKS = {
  crocodile: {
    come: "The crocodiles came up with the flood, Pharaoh, and they’re lying in the fields near {city}, where the barley was. The water’s brown and it’s only up to your knee, so nobody thinks about it until they’re halfway across. We’ve lost {dead} since the new moon. The women have stopped washing at the bank, and they bring the clothes to my courtyard.",
    again:
      "It’s the crocodiles again, Pharaoh, in the flooded fields near {city}. {Dead} this time. The boys who look after the cattle sing at the water before they’ll go in, because their grandfathers told them that it keeps a crocodile’s mouth shut. I’ve heard them singing it this year with their eyes closed.",
    stopped:
      "Crocodiles came up into the flooded fields near {city}, and soldiers drove them back into the river.",
    dead: "Crocodiles came up into the flooded fields near {city}. {Dead} died.",
    lucky:
      "Crocodiles came up into the flooded fields near {city}. Nobody died, but people are afraid of the water.",
  },
  hippo: {
    come: "There are hippos in the young barley near {city}, Pharaoh. They come out of the river as soon as it’s dark, and by the morning they’ve eaten what a family lives on for a year. Some of the farmers went out with torches and shouted at them, and a hippo doesn’t run away from shouting. {Dead} are dead.",
    again:
      "The hippos are back in the fields near {city}, Pharaoh, and I think that they remember the way. {Dead} have died. The farmers sit up all night with drums, and then they fall asleep behind the plough, so I’m losing the field whichever way I look at it.",
    stopped:
      "Hippos came up into the young barley near {city}, and soldiers with spears and torches turned them back.",
    dead: "Hippos came up into the young barley near {city}. {Dead} died trying to drive them out.",
    lucky: "Hippos ate their way through a field near {city}. Everybody got out of their way in time.",
  },
  hyena: {
    come: "People are sleeping out on the threshing floors near {city}, Pharaoh, to watch over the grain, and hyenas have started coming in from the desert at night. They don’t make a sound until afterwards. {Dead} are dead, and most of those were asleep. The others have gone home, so there’s nobody with the grain now except the mice.",
    again:
      "The hyenas have come back to {city}, Pharaoh, and there are more of them. {Dead} are dead. A woman told me that one of them looked at her from the end of her own street, and that it didn’t go until it had finished looking.",
    stopped:
      "Hyenas came to the threshing floors near {city} at night. The soldiers there were awake, and the hyenas left.",
    dead: "Hyenas came to the threshing floors near {city} at night. {Dead} died.",
    lucky: "Hyenas came to the threshing floors near {city} at night. The dogs barked, and nobody died.",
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
  },
};

export const WHERE = { mine: "the gold mine", copper: "the copper mine", quarry: "the quarry" };

export const WHY = {
  t: "Why do they dare to come so close?",
  none: "Because nobody stops them, Pharaoh. There used to be men with spears on the road, and an animal learns that very quickly. It also learns it very quickly when they’ve gone. I don’t say that we need an army here, when there’s no enemy. But a few who are awake at night would have been enough.",
  some: "There are soldiers in Egypt, Pharaoh, but not here, and by the time that I’ve sent a letter and somebody has read it, it’s all over. The places that have a few of their own don’t write to you about it.",
};

export const ANSWERS = {
  soldiers: {
    t: "I’ll send soldiers to drive them off.",
    none: "You have no soldiers at home",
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
    won: "They were three brothers from the edge of the desert, Pharaoh, and they asked for beer first and didn’t want to be watched. They came back with what they’d gone for. I paid them, and they counted it, and that’s all that I ever heard them say.",
    lost: "They took the gold and went out, Pharaoh, and two of them came home. They said that it wasn’t enough gold, and I didn’t think that I could argue with them about it. The animals are still there.",
    note: "Hunters killed the animals near {city}.",
    failed: "The hunters who went out near {city} came back with nothing.",
    deed: "You paid hunters when animals were killing people near {city}",
  },
  wait: {
    t: "Tell people to stay inside until they’ve gone.",
    text: "I’ll tell them, Pharaoh. They’ll ask me how long it’s going to be, and I’ll say that I asked you the same thing. The ones who have eaten the least will go out first, because that’s how it always is.",
    note: "People near {city} were told to stay inside until the animals have gone.",
    deed: "You left people near {city} to the animals",
  },
};
