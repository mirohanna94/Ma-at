// While the enemy sits in one of your cities, and how you get it back.

export const LETTER_OUT = {
  hunger:
    "To the pharaoh. This was put into a loaf, so forgive the crumbs. I live at {city}, in the street behind the temple, and one of {foe} has moved into my upstairs room with his family. They’re quiet. His wife washes my pots without being asked, and I don’t know what to say to her, because her husband was on the ladder, and my brother was on the wall. There’s less bread every week, since there are more of us to eat it. We’d like to know if you’re coming.",
  gold: "To the pharaoh. This was put into a loaf, so forgive the crumbs. I live at {city}, in the street behind the temple, and they’ve been to my house three times. The first time they took the good things, and the second time they took the things that we use. This last time they stood about, and they were almost polite, because there was nothing left. One of them gave my daughter a cup, and it was our cup. We’d like to know if you’re coming.",
  grudge:
    "To the pharaoh. This was put into a loaf, so forgive the crumbs. I live at {city}, in the street behind the temple, and every morning we have to stand by the gate while the names of their dead are read out. It takes a long time. I’d meant not to listen. But I know them now, and yesterday the scribe left one out, and four of us told him so. We’d like to know if you’re coming.",
  coming: {
    t: "Write back: hold on. We’re coming.",
    text: "It’s gone back to them in the bottom of a fish basket, Pharaoh. If you mean it, then I’d let {general} hear it as well, because he’s been walking up and down outside the barracks since it was lost.",
  },
  bread: {
    t: "Get bread in to them, whatever it takes.",
    unlike: "very grasping",
    sub: "Costs 3 grain",
    text: "I’ll send it in under a load of reeds, Pharaoh, and we’ll lose about half of it to whoever is watching the landing. But they’ll know who the other half came from.",
  },
  silent: {
    t: "Don’t answer it.",
    unlike: "very open",
    text: "Then I’ll put it with the others, Pharaoh. ... There were four others. I hadn’t wanted to bring them all at once.",
  },
};

export const CHIEF_WRITES = {
  hunger:
    "I’m writing to you from {city}, Pharaoh, and it’s one of your own scribes who’s holding the pen, so if it’s badly put then the fault is mine. We’ve been here through a whole flood. My people have learned where the ditches go. Two of my young men have asked two of your farmers for their daughters, and nobody was stabbed. I didn’t come here to have a city. I came here to eat. If you’d let me hold it in your name, then I’d send you your share of the harvest, and I’d kneel to you, and we could all stop looking at the river.",
  grudge:
    "I’m writing to you from {city}, Pharaoh. The names have been read out here every morning for most of a year, and I think that your people know them better than mine do. My men are tired, and they miss their wives. Give us back what your army took from us, which was {price} gold when it was weighed, and we’ll go home. I won’t say that we’re even. I’d say that we could stop.",
  law: {
    t: "What would change for the people of {city}?",
    text: "Their leader would be somebody who talks oddly and has a feather in his hair, Pharaoh. I expect that the chief himself will want to sit in judgement, and I’m told that he’s fair, and that he falls asleep. The priests will hate it. But your fathers did much the same in the Delta, and most people there have forgotten which families it was.",
  },
  name: {
    t: "Then hold it in my name.",
    sub: "{chief} becomes its leader. The priests will not like it",
    text: "He knelt, Pharaoh, in front of everybody, and he did it on the wrong knee, and nobody told him. Then he got up and asked your vizier when the ditches ought to be cleaned. I believe that you’ve got a city back. I’m not sure yet what kind.",
  },
  gold: {
    t: "Send them the gold.",
    text: "They were gone by the morning, Pharaoh. They’d swept the streets. The names are still on the wall beside the gate, and the people there have asked if they’re to be washed off, and I told them that I’d ask you, and then I found that I didn’t want to.",
  },
  no: {
    t: "There will be no letters between us. Only spears.",
    text: "I’ll tell him that, Pharaoh. He won’t be surprised. Your people in {city} may be, when they hear that there was an offer.",
  },
};

export const TAKE_BACK = {
  t: "Take {city} back.",
  ready:
    "I’ve been waiting for you to say it, Pharaoh. They’re behind our own wall this time, and I’ve been to look at them. {matched} {helped} Will you come with us?",
  with: "There are people inside who’ll help us, because they’ve told us so, and one of them has the key to the brewery gate.",
  without:
    "I don’t think that anybody inside will lift a hand for us. They’re angry, and it isn’t only with {foe}.",
  lead: "I’ll come with you.",
  send: "Bring it back for me.",
  wait: "Not yet.",
  waited:
    "Then I’ll go on walking up and down, Pharaoh. You’ll know where to find me, because there’s a path there now.",
  battle:
    "We’re under the wall of {city}, Pharaoh, and it’s a strange thing to look at it from this side. There’s a light in the brewery. {foe} haven’t seen us yet, but somebody’s dog has.",
  lost: "We couldn’t get over it, Pharaoh. We built that wall ourselves, and we built it well. We’ve left {dead} men under it. {chief} sent the bodies out to us in the evening, washed, and I didn’t know what to say to the man who brought them.",
};

export const HOME_AGAIN = {
  fought:
    "It’s ours again, Pharaoh. {Foe} went out by the desert gate as we came in by the river. People came out of their houses one at a time and looked at us, and then somebody began to cry, and after that it was very loud. There are {god}’s stones to pick up, and there’s hardly a door left in the place. And there’s a thing that they want you to decide.",
  emptied:
    "They’ve gone from {city}, Pharaoh. They loaded the last of it in the night, and in the morning there was nobody in the streets but a dog. I walked through every room of the granary, and you could hear my feet. We have the city back, or at any rate we have the walls. And there’s a thing that the people there want you to decide.",
  bought:
    "{city} is yours again, Pharaoh, and nobody had to be buried for it. The people have been opening all of their windows. They’re glad, I think, although they’re very quiet about it. And there’s a thing that they want you to decide.",
  accused:
    "There’s a woman at {city} called {woman}, Pharaoh, who baked for {foe} the whole time that they were there. The neighbours have shut her in her own bakehouse, and they’d like to do something worse. She says that she’d do it again. Shall I have her brought in?",
  hear: { t: "Bring her in. I’ll hear her." },
  woman:
    "I baked for them, my lord, and I’m not going to tell you that I didn’t. They brought me the flour, and they stood there while I did it. I made every loaf a little bigger than it had to be, and what was over I passed out of the back window. There are people shouting in the street out there who ate it. I know which ones, because I know who has what teeth.",
  prove: {
    t: "Will anybody say that it’s true?",
    brave:
      "The old man with the cough will, my lord, if you ask him by himself. The others won’t. They’d have to say it in front of each other.",
    text: "One of them did, Pharaoh, when I asked him alone. He said that he’d had a loaf from her every night, and that he’d shouted with the others because his neighbour was looking at him. He asked me not to tell the neighbour.",
  },
  free: {
    t: "She fed you. Let her out, and say so aloud in the street.",
    text: "I said it, Pharaoh, from the top of the bakehouse steps. Nobody answered. But this morning there was a queue outside her door again, and most of them were looking at their feet.",
  },
  send: {
    t: "She can’t live there now. Find her an oven somewhere else.",
    text: "I’ve found her one near the harbour here. She took the stone off the top of the old oven and carried it down to the boat herself, and nobody helped her with it. I think that some of them would have liked to.",
  },
  punish: {
    t: "She fed the enemy. Let them do as they like.",
    unlike: "gentle, open",
    text: "It’s been done, Pharaoh. ... There was nobody to bake there the next morning. They stood about in the street for a while, and then they went home.",
  },
};
