// Words for a temple that has been destroyed: building a greater one, or a small stone that says what stood there.
// {temple} is its name, {king} who built it, {foe} who broke it, {city} the nearest city.

export const GREATER_TEMPLE = {
  name: "The greater temple",
  site: "Where the old temple stood, a greater one is going up.",
  stones: {
    inside: "The blocks of the temple that stood here before are inside its walls.",
    front:
      "The carved blocks of the temple that stood here before are set into its front, where people can read them.",
  },
  begun: "The masons have begun to take down what is left of {temple}, to build a greater one.",
  finished: "The greater temple stands finished at {place}, on the ground of the one that was lost.",
};

export const LOSS_STONE = {
  name: "The stone for a temple",
  up: "There is a small stone now at {temple}, for what was lost.",
  beside: "A small stone stands beside the way in.",
  put: "You had it put up.",
  putBy: "{by} had it put up.",
  // What is written on it.
  says: {
    plain: "“A temple stood here. {king} built it, and people came to it from both banks.”",
    foe: "“A temple stood here. {king} built it, and {foe} broke it.”",
    names:
      "“A temple stood here, and these died at its door.” There are eleven names, and the last of them has no father’s name beside it.",
    fault: "“A temple stood here. Nobody came to mend the roof.”",
    god: "“The god went home from here, and closed the door behind him.”",
  },
  // The eleventh name, once somebody knew it, and the lines that were added.
  names: {
    1: "“A temple stood here, and these died at its door.” There are eleven names, and the last is Ankhefenmut.",
    2: "“A temple stood here, and these died at its door.” There are eleven names, and the last is Ankhefenmut, with his mother’s name beside it.",
  },
  later: {
    foe: "Under it somebody has added: “It was their fighters, and not their traders.”",
    fault: "Under it, close to the ground: “The pharaoh mended the others.”",
  },
};

export const LOST = {
  role: "Keeps the keys of a temple",
  foe: "I kept the keys of {temple}, Pharaoh, and I still have them, although there isn’t a door that they fit. {Foe} took two days over it. They pulled the roof down first, because they thought that we’d hidden the gold under it, and when they found that we hadn’t, they were angry and lit a fire. We’d carried the god out the night before in a washing basket. He’s at my sister’s house, behind the flour, and he can’t stay there, because people have begun to come to her door with bread.",
  sand: "I keep the keys of {temple}, Pharaoh. The last of the roof came down on the night of the new moon, and nobody was hurt, because nobody goes in there any more except the goats. I’d carried the god out before the winter, when I saw how the beams were lying. He’s at my sister’s house, behind the flour. I would have come sooner, but I kept hoping that somebody else had told you.",
  ask: {
    built: {
      t: "Who built it?",
      own: "You did, Pharaoh. I was there when the last stone was laid, and you got mortar on your sandals. Your name was over the door. I looked for that piece first, and I’ve found about half of it.",
      others:
        "It was {king}. The name was over the door, in signs as long as my arm, and my father taught me to read from it, so for years I thought that every word began with a falcon.",
    },
    people: {
      t: "What do people there want?",
      glad: "They want to help, my lord. The potters have offered to carry stones on the days when the oven is cooling, and an old man has brought me a door hinge that he found in his field. They’d like it to be bigger than it was. They haven’t said so, but they keep pacing it out.",
      sour: "They’d like to be asked, my lord. Some of them say that stone is what a pharaoh gives people when they’ve asked for bread. But I’ve seen those same people stop at the place where the door was, and touch their foreheads, and walk on.",
    },
    god: {
      t: "Is the god well?",
      text: "He’s lost some of the gold from one foot, and my sister’s children have been told not to feed him, and they feed him. Otherwise he’s well. He’s only a forearm high, Pharaoh. People always expect somebody larger.",
    },
  },
  greater: {
    t: "Build it again, and greater than it was.",
    busy: "Your builders have to finish what they’re building first",
    text: "Greater, Pharaoh? Then the god will need somebody to show him round. The masons have asked me one thing already, and it’s for you to say. There are hundreds of blocks lying there with carving on them, pharaohs and geese and boats, and half of them are still good stone. What should become of those?",
    inside: {
      t: "Put them inside the new walls. The god will know that they’re there.",
      sub: "Saves {saved} stone",
      text: "That’s how it was done in the old days, and I’m glad. I’ll go along with a lamp before they’re covered, and read each one out, so that somebody has. Then the new temple will have the old one inside it, like a kernel.",
    },
    front: {
      t: "Set them into the front, where everybody can read them.",
      text: "In the front? The master mason will say that the colours don’t match, and he’ll be right. But the people who carved those geese have grandchildren in the village, Pharaoh, and they’ll be able to stand there and point.",
    },
  },
  mend: {
    t: "Put it back as it was.",
    text: "Then I can go on using my keys. I’ll tell the masons where everything stood. I’ve swept that floor for so long that I could draw you every stone of it with my eyes shut.",
  },
  stone: {
    t: "Put up a small stone, so that people know what stood here.",
    text: "A stone, my lord. That’s little enough to ask of a quarry, and it’s more than most things get. I know a woman who cuts letters. She’ll want to know what it should say, and she charges by the sign, so she hopes that you’ll think about it.",
    plain: {
      t: "Say what stood here, and who built it.",
      text: "That’s the whole of it, and it’s true. I’ll stand beside it for the first few weeks, in case somebody can’t read and would like to know.",
    },
    foe: {
      t: "Say who destroyed it.",
      text: "She’ll cut that deep, my lord. Her own house was in the street behind. I only wonder what we’ll do when their traders come by with salt, and stop to read it.",
    },
    names: {
      t: "Write down the names of those who died there.",
      text: "There were eleven of them, and I know ten. The last was a boy who sold onions at the gate. Everybody called him Onions. I’ll go round the houses again, because somebody must have called him in to supper by his own name.",
    },
    fault: {
      t: "Say that nobody mended the roof.",
      text: "On stone, Pharaoh? I’ve never seen that written anywhere. Every pharaoh writes that he found things broken, and nobody ever writes that he left them so. She’ll ask me twice whether I heard you right.",
    },
    god: {
      t: "Say that the god went home of his own accord.",
      text: "He went in a washing basket, Pharaoh, and I was holding one end. But I’ll tell her what you said, and I suppose that in a hundred years it will be what happened.",
    },
  },
  leave: {
    t: "Leave it as it is, for now.",
    text: "Then I’ll keep the keys oiled. My sister will want to know how long, and I’ll tell her that you’re thinking about it.",
  },
};

// Months after the greater temple was begun, the masons come to the ground under the old one.
export const UNDER_FLOOR = {
  role: "Master mason at the new temple",
  text: "We’ve dug down to where the old temple’s first stones were, Pharaoh, and we’ve found the pit that they filled on the day they began. There’s a little adze in it, and a little basket and a brick mould no longer than my hand, and a dish with the bones of a goose. There’s also a green stone with a name on it, and it isn’t {king}. It’s a name that none of us know. So there was a temple here before the one that we thought was the first.",
  ask: {
    t: "Can anybody read the name?",
    text: "The keeper has tried, and he says that it’s written in the old way, with the signs in an order that nobody uses now. He thinks that it might mean “he who comes back”. He may have made that up, because he was very pleased.",
  },
  back: {
    t: "Put it all back, and lay a stone with my name beside it.",
    text: "Then there’ll be three of you down there. I’ll put in one of my own chisels too, if you don’t mind it. It’s a good one, but I’d like to think of somebody finding it.",
    did: "You put an unknown pharaoh’s stone back under the new temple, and yours beside it",
  },
  wall: {
    t: "Set the green stone in the wall, where people can see it.",
    text: "We’ll put it at the height of a child’s eyes, because they’re the ones who find things. The keeper has already begun to tell people what it says, and it’s grown longer since this morning.",
    did: "You let everybody see that there was an older temple under yours",
  },
  take: {
    t: "Take the green stone for the treasury.",
    sub: "Brings 1 gold",
    text: "It’s good stone, and I’m sure that it will bring something. I’ll have the pit filled in. I’d sooner not tell the men, Pharaoh, because they’ve all put a little something of their own in there since yesterday, and they’ll want it back.",
    did: "You took the stone that an older pharaoh had buried under a temple",
  },
};

// When it's finished, the god is brought home.
export const HOME_AGAIN = {
  text: "We brought him home this morning, Pharaoh. My sister carried him, because she said that she’d had the feeding of him, and the whole of the road from her house was full of people. When we came to the gate she stopped, and I saw her look up, and up, and she said that he’d never find his way about in it. {stones} I’ve got new keys. They’re as long as my hand, and I haven’t yet found out what all of them open.",
  inside: "I went to the third stone from the left and put my hand on it, because I know what’s behind it.",
  front:
    "The old geese are in the front, a bit yellower than the rest, and that’s where everybody stopped first.",
  sister: {
    t: "What does your sister get for her trouble?",
    text: "She won’t take anything. She says that her flour has never lasted as long as it did while he was sitting behind it. But if you were asking me, she’s always wanted to see inside the room at the back, where only priests go.",
  },
  let: {
    t: "Let her go in, once, and close the door behind her.",
    text: "She’ll put on her good dress for it. The high priest will say that it has never been done, and I’ll tell him that he never had the god sleeping in his kitchen.",
    did: "You let a woman who had hidden a god in her kitchen go in to see him",
  },
  feast: {
    t: "Give the whole road bread and beer.",
    sub: "Costs 3 grain",
    text: "Then they’ll come again tomorrow, and say that they missed it. Thank you, Pharaoh. There was a time last winter when I thought that I was the only one who remembered where the door had been.",
    did: "You fed everybody who came to see the god go home",
  },
  enough: {
    t: "I’m glad that he’s home.",
    text: "So is he, I think. It’s hard to tell with him, but the lamp burned very straight.",
  },
};

export const YEARS_AFTER = {
  kept: "I’ve come about the front wall, Pharaoh. People have been coming to the greater temple from as far away as {far}, and they all rub the old carvings for luck, and there’s a hollow already where one of the geese used to be. The masons want to put a rail in front of it. I said that I’d ask.",
  plain:
    "I’ve come to ask you for a second broom, Pharaoh, which I’m ashamed of. I used to be able to sweep the old temple before breakfast. People have been coming to this one from as far away as {far}, and they bring half of the desert in on their feet. The young priests get lost in it. We found one on the roof, and he’d been there since the evening before.",
  rail: {
    t: "Leave it as it is. It was made to be touched.",
    text: "That’s what I hoped you’d say. I’ve been rubbing it myself, on my way in.",
  },
  fence: {
    t: "Put up the rail.",
    text: "I’ll tell them. They’ll reach over it, of course, but it will show that somebody minds.",
  },
  broom: {
    t: "Take a second broom, and somebody to hold it.",
    text: "There’s a boy who sells onions at the gate and is always looking in. I’ll ask his mother. Thank you, Pharaoh.",
  },
};

// Months after the stone went up, somebody comes about what is written on it.
export const STONE_READ = {
  plain: {
    role: "Cuts letters on stone",
    text: "I cut the stone for {temple}, Pharaoh, and I came past it last week, and there was a girl sitting in front of it with a stick, copying the signs into the sand. She had them all the right way round except the owl. She can’t have been more than seven. I showed her how the owl looks at you, and she asked me what the building had been like, and I had to say that I didn’t know, because I only ever saw it broken.",
    opts: [
      {
        t: "Ask the old keeper to sit there and tell people.",
        text: "He does already. He sits on the ground, though, and he’s seventy. I could cut him a bench, if there’s a block to spare that nobody will miss.",
        folk: 3,
      },
      {
        t: "Teach that girl to cut letters.",
        text: "I was hoping that you’d say so, because I’ve lent her a chisel. I haven’t told her mother about that yet.",
        folk: 2,
        bond: 4,
      },
    ],
  },
  foe: {
    role: "Brings salt across the border",
    text: "I sell salt, great pharaoh, and I’ve sold it on that road since I was a boy. I can’t read, so I asked somebody what the new stone says, and he told me, and then he looked at my beard. I wasn’t with the ones who did it. My brother was, and he’s dead now. They won’t buy from me there any more. I don’t say that the stone is wrong. I only wanted to ask whether it will always say that.",
    opts: [
      {
        t: "It will. It’s what happened.",
        text: "Then I’ll go round by the other road. I’ve told my sons where it is, so that when they pass it they’ll know not to unload there.",
        soldiers: 3,
      },
      {
        t: "Cut one more line: that it was their fighters, and not their traders.",
        text: "You’d write that? I’d like to be there when it’s done. I’ll bring the woman who cuts it a whole block of salt, and I’ll say it’s from my brother.",
        justice: 1,
        folk: 2,
      },
    ],
  },
  names: {
    role: "Washes linen at the river",
    text: "It’s about the last name on the stone, my lord, the boy who sold onions. They came round all the houses to ask what he was called, and nobody knew, so they left a space. He was mine for a while. He slept in my doorway for two winters, and I gave him soup. He told me his name once and I said that it was a very long name for somebody so small. It was Ankhefenmut. I’ve been past the stone nine times, and each time I meant to tell somebody.",
    opts: [
      {
        t: "Cut his name, and put yours beside it as his mother.",
        text: "I wasn’t his mother, my lord. I only gave him soup. But there’s a space there, isn’t there, and it does look wrong with nobody in it. Yes. Thank you. I’ll bring the woman who cuts letters something to eat.",
        kin: 1,
        folk: 4,
      },
      {
        t: "Cut his name into the space.",
        text: "It will only just fit. I’ll go and stand there while she does it, so that somebody who knew him is there.",
        folk: 3,
      },
    ],
  },
  fault: {
    role: "Oversees the works of another temple",
    text: "I look after a temple two days along the river, Pharaoh, and I’d been meaning to write about the roof for six years. Then I read your stone. I went home and got up on a ladder the same afternoon, and so did my brother in law, who has a storehouse. I hear that there are ladders out all the way to {city}. The high priest says that a pharaoh shouldn’t own up to things in front of people who are only passing by with donkeys. I thought that you should hear about the ladders.",
    opts: [
      {
        t: "Then it’s done more good than the temple did.",
        text: "I wouldn’t tell the god so. But I haven’t slept under a dry roof for six years, and last night it rained, and I lay there and listened to it.",
        truth: 1,
      },
      {
        t: "Have the stone say that I mended the others.",
        text: "I’m sure that there’s room for it at the bottom. People will have to kneel to read it.",
        truth: -1,
        priests: 4,
      },
    ],
  },
  god: {
    role: "",
    text: "We rode past the stone at {temple} today, and I read it out to the others. It says that the god went home and closed the door behind him. But the man who sweeps there told us that he went in a washing basket, and that he’s very small, and that he lives behind the flour. Which one is it?",
    opts: [
      {
        t: "The basket. I had something nicer written.",
        text: "I like the basket better. You should have written that. I’d have gone to see it twice.",
        truth: 1,
        love: 4,
      },
      {
        t: "Both. He went home, and somebody had to carry him.",
        text: "So the door that he closed was the lid of the basket. That’s all right then. I’ll tell the others.",
        love: 3,
      },
      {
        t: "What’s cut in stone is what happened.",
        text: "But I talked to the man. He was holding one end.",
        truth: -1,
        love: -3,
      },
    ],
  },
};

// A year or so later the keeper comes back, if nothing has been built there.
export const STILL_NOTHING = {
  text: "It’s about your stone at {temple}, Pharaoh. I went by in the evening, and there were thirty people standing in front of it with bread. They’d lit lamps. They were singing the evening song to it, my lord, as though it were the god, and it’s a stone that comes up to my chest. I didn’t like to stop them. I’ve still got him at my sister’s, you see, and I’ve begun to think that they’d come to anything, if only it stood in the right place.",
  build: {
    t: "Then build them a temple there, greater than the last.",
  },
  bring: {
    t: "Bring the god out to the stone on feast days.",
    text: "In the washing basket? No, I’ll find something better. My sister has a chair. Thank you, Pharaoh. It will be the smallest temple in Egypt, and it won’t have a roof, so nobody can pull it down.",
    did: "You had the god brought out to the people who sing at his stone",
  },
  let: {
    t: "Let them sing.",
    text: "I will. I joined in at the end, if I’m honest. I’m the only one who still knows the second verse.",
  },
};

export const PANEL = {
  decide: "Decide what becomes of it",
  how: "A greater temple, or a stone for what was lost",
  howAgain: "Its keeper will come and talk about it",
};
