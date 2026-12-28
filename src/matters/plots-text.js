// What a plot in a city can be, who could be behind it, and what people say about them.
// {city}, {leader} and the suspects' names can be used anywhere. `off` is what happens if nobody stops it.

export const SCHEMES = {
  grain: {
    rumour:
      "I’ve had a letter from {city}, my lord, about their granary. It says that it’s full, and then it says so again lower down, and once more at the end beside the seal. When a granary is full, people don’t usually write to me about it at all.",
    signs: [
      "They tell us that the granary is full, Pharaoh, and we’ve all been told to say so to you. But my neighbour has the key to the side door, and they changed the lock on her last month and wouldn’t give her a reason.",
      "The grain boats have begun to leave at night, Pharaoh. We’re told that they’re empty and going to be mended, but I’ve lived beside this river all my life, and an empty boat doesn’t sit as low in the water as that.",
    ],
    own: "I did sell it, Pharaoh. It began with a few sacks that had got wet, and I told myself that they’d only have rotted. Then a man in Byblos wrote to ask whether I had any more that were wet.",
    why: "I’d been counting out other people’s bread for twenty years, Pharaoh, and going home to the same supper as they had. I don’t say that it was a hard life. I only began to wonder who would ever notice, and the answer was that nobody did, for a very long time.",
    helped:
      "Two of the boatmen, Pharaoh, and they thought that it was by your order, because I told them that it was. I’d ask you not to blame them for it. The others were paid not to look, and I think that they’d have done it for nothing.",
    off: "The granary at {city} is empty, my lord. They opened it this morning, because the bakers had run out, and there was one row of full sacks across the front with nothing at all behind it. There’s a crowd standing in the street now, and they’re very quiet.",
    cost: { grain: 6, folk: -9, you: -6 },
  },
  tombs: {
    rumour:
      "Something is troubling me about {city}, my lord. Gold has become cheap there, and it’s old gold. I’m told that a woman paid for her fish with a ring last week, and that the fishmonger could read, and that the name on it was somebody who’s been buried for four hundred years.",
    signs: [
      "There are footprints on the hill of the dead every morning, Pharaoh. My children followed them for a game. They said that the ones going up were light, and that the ones coming down were deep, as though everybody had grown heavier on the way.",
      "I bought a cup in the lane last week, Pharaoh, and I was pleased with it until my nephew read me what was on it. It asks whoever finds it to say a prayer for the man that it was buried with. I’ve been saying one every night, and I don’t dare to drink out of it.",
    ],
    own: "I went in to see whether it was true what they say about the gold, Pharaoh, and it was. I spoke to them each time before I touched anything. I said that I was sorry. I know that it doesn’t help, but I’d like you to know that I said it.",
    why: "I have a daughter who can’t walk, Pharaoh, and there’s a doctor in Men-nefer who said that he could help her, and he couldn’t. By that time I owed so much that I went back for a second one, and after that I’m afraid that it was only for the gold.",
    helped:
      "A mason, Pharaoh, who had worked on those tombs and knew where the doors were. He wouldn’t come inside with me. He’d sit out on the hill with his back to it, and when I came out he’d be singing, so as not to hear.",
    off: "They’ve broken into eleven tombs at {city}, my lord, and whoever did it was in a hurry, and didn’t put anything back. The families have been up on the hill all night with lamps. They’re trying to work out which of the bones belong to whom.",
    cost: { god: -12, you: -7 },
  },
  spears: {
    rumour:
      "The coppersmiths at {city} have been working through the night, my lord, and people nearby can’t sleep for the noise. I wrote to ask what was being made, and was told that it was cooking pots. So I wrote back and asked whether I might buy one, and I’ve had no answer.",
    signs: [
      "My cousin is a coppersmith, Pharaoh, and he’s making spears. He told me that they were for a play at the festival. I’ve seen the play, and there’s one man in it with one spear, and my cousin has made two hundred.",
      "The young men have stopped coming to market, Pharaoh. My sister’s boy goes out to the reeds before it’s light, and he comes back covered in mud and won’t say what he’s been doing. But I heard him counting in his sleep, and it was the way that soldiers count when they march.",
    ],
    own: "They were made on my orders, Pharaoh, and I won’t insult you by talking about festivals. I didn’t mean to begin anything. I wanted us to have them in case something began.",
    why: "We’ve asked for things in {city}, Pharaoh, and we’ve been told to wait, and we’ve waited politely. I noticed that the places which are listened to are the ones that you’re a little afraid of. I thought that we might try being one of those.",
    helped:
      "The smiths, Pharaoh, because they were paid, and about two hundred boys, because they were flattered. Most of them have never hit anything except each other. I’d be grateful if you’d let them go home to their mothers, whatever you do with me.",
    off: "{city} has shut its gate to your tax collectors, my lord. They tell me that there’s a line of boys along the top of the wall, with new spears. Our people knew some of them by name, and called up to them to come down, and they looked as though they’d have liked to.",
    cost: { bond: -14, you: -8 },
  },
  seal: {
    rumour:
      "I’ve had a letter from {city}, my lord, which thanks you for being so patient with them over the new tax on beer. I’ve looked through everything that we’ve sent there in the last three years, and I can’t find a tax on beer. I wondered whether you might have mentioned one to somebody.",
    signs: [
      "We’ve paid your new tax, Pharaoh, the one on windows, although we did think that it was a strange thing to ask. My mother has bricked hers up because of it, and she sits in the dark. You look as though nobody had told you about it.",
      "There was an order nailed up here with your seal on it, Pharaoh, and I took it down to keep, because I’d never owned anything of yours. My brother used to cut seals. He says that it’s very good work, but that the bird on yours looks the other way.",
    ],
    own: "I had a seal cut like yours, Pharaoh. The first order that I wrote was to have the well mended, because we’d asked you for it three times. It was done within a week. Nobody questioned it. I’d never in my life seen anything done so quickly.",
    why: "I might have stopped after the well, Pharaoh, and I’ve often wished that I had. But when you’ve once written a thing down and watched everybody obey it, it’s very hard to go back to asking. I began to need money for it, and so there was a tax.",
    helped:
      "Only the man who cut it, Pharaoh, and he died in the winter. Everybody else believed that it came from you. Some of them thought that you’d grown unkind, and I let them think it, and I believe that’s the worst of what I did.",
    off: "People in {city} have been paying taxes for a year that you never asked for, my lord, and now they’ve found out, and they don’t know which of your orders to believe. They burned a letter from you in the square last night. It was a real one. It was about mending their road.",
    cost: { you: -14, folk: -5 },
  },
  statue: {
    rumour:
      "Several people have written to me from {city}, my lord, to say that their god looks different. I asked the temple about it, and they told me that it was the light at this time of year. That was in the spring, and the light has changed since then, and the letters are still coming.",
    signs: [
      "That isn’t our god in there, Pharaoh. I’ve prayed to him every day for sixty years, and I know his face better than my husband’s. They’ve told me that my eyes are going. My eyes are going, but he’s been given a different chin.",
      "I used to be one of the four who carried the god at the festival, Pharaoh, and I had a sore shoulder for a week afterwards. This year they only asked for two of us. We went up the whole of the hill without stopping, and we talked all the way.",
    ],
    own: "He’s made of wood, Pharaoh, and there’s gold paint on him, and I had it done by a man from another city who thought that it was for a garden. The real one is melted down. I watched it, because I thought that somebody ought to be there.",
    why: "I’d dusted him every morning since I was a child, Pharaoh, and I’d asked him for a good many things. One day I noticed that I’d stopped expecting an answer. After that he was only very heavy, and worth more than the whole of my street.",
    helped:
      "The goldsmith, Pharaoh, and one of the bearers, who guessed. I paid him, and he took it, and then he stopped coming to the temple. I see him sometimes on the other side of the road. He was the most devout of any of them.",
    off: "They carried the god of {city} down to the river for the festival, my lord, and somebody stumbled, and he fell in. And he floated. The whole city was standing on the bank, and they all saw it. He went a good way downstream before anybody could bear to go in after him.",
    cost: { god: -14, folk: -5 },
  },
};

// Everyone a plot can point to, besides the city's leader. `f` is left to chance.
export const SUSPECTS = {
  priest: "Second priest of the temple",
  scribe: "Keeps the lists",
  guard: "Leads the Medjay here",
  merchant: "Owns most of the boats",
  steward: "Runs the leader’s house",
};

// Five things you can notice about somebody. Each witness saw one of them. Yes comes first, then no.
export const TRAITS = {
  tall: {
    known: ["Tall", "Short"],
    seen: [
      "I can’t tell you who’s behind it, but I saw them go past one night when my washing was out, and they had to bend down to get under the line",
      "I can’t tell you who’s behind it, but I saw them go past one night when my washing was out, and they walked straight under the line without having to bend",
    ],
  },
  left: {
    known: ["Left-handed", "Right-handed"],
    seen: [
      "I never saw a face, but I found a rope that they’d left behind, and I had to stand the wrong way round to undo it, because it had been tied by somebody left-handed",
      "I never saw a face, but I found a rope that they’d left behind, and I can tell you that it had been tied by somebody right-handed, because it came undone as easily as one of my own",
    ],
  },
  incense: {
    known: ["Smells of incense", "Smells of onions"],
    seen: [
      "I was behind a door while they were talking, and I didn’t dare to look round it, but whoever was giving the orders smelled of incense",
      "I was behind a door while they were talking, and I didn’t dare to look round it, but whoever was giving the orders smelled very strongly of onions",
    ],
  },
  limp: {
    known: ["Has a limp", "Walks fast"],
    seen: [
      "It was too dark for me to see who it was, but I heard them go by, and one of their steps was longer than the other, the way that it is with somebody who limps",
      "It was too dark for me to see who it was, but I heard them go by, and they walked so quickly that there can’t be anything wrong with their legs",
    ],
  },
  cough: {
    known: ["Has a cough", "Hums"],
    seen: [
      "I only know that whoever does it has a cough, because I’ve lain in bed and heard it go all the way up the lane and all the way down again",
      "I only know that whoever does it hums while they’re about it, because I’ve lain in bed and heard it, and I’ve had the tune in my head ever since",
    ],
  },
};

// The five places in a city: who talks to you there, and how they begin. `honest` and `liar` are what they say if you ask
// why they are telling you. `more` is for when you ask whether they are afraid, and `slip` is the same from a liar.
export const PLACES = {
  market: {
    r: "Sells figs",
    f: 1,
    begins: [
      "Would you come round to this side, Pharaoh, and pick up a few of the figs while I talk? People are used to seeing somebody take a long time over figs.",
      "I’d like you to buy something first, Pharaoh, if you don’t mind, so that nobody will wonder what we found to say to each other.",
    ],
    honest:
      "Because I have to live here, Pharaoh. You’ll go home on that boat, and I’ll still be standing behind this table, selling figs to whoever it is. I’d like it to be somebody who can look me in the face.",
    liar: "There’s no particular reason, Pharaoh. I did have a cousin who was hoping for a certain post, and it was given to somebody else, but that was a long time ago, and I can’t think why I’ve mentioned it.",
    more: "I’m a little afraid, Pharaoh, but I’ve been selling here for so long that people tell me things without noticing who I am. If anybody asks me about today, I’ll say that you complained about the price.",
    slip: "What should I have to be afraid of, Pharaoh? I’ve been promised that nothing will come of it. I mean that I’ve promised myself so.",
  },
  temple: {
    r: "Sweeps the temple",
    begins: [
      "I sweep the floors here, Pharaoh, and people go on talking while I sweep round their feet, as if I were part of the broom. So I’ve heard a good deal.",
      "Please mind the floor, Pharaoh, because it’s still wet. I wanted to catch you alone, and I was afraid that I’d run out of floor before you came.",
    ],
    honest:
      "I didn’t know whether I ought to, Pharaoh. So I asked the god, and I waited for a whole day, and he didn’t tell me not to. I decided that he’d have said something if he’d minded.",
    liar: "I was told that you’d ask me that, Pharaoh. I mean that I thought you might ask me. I’ve been thinking about what I’d say, that’s all, and I don’t believe that I’ve said it in the right order.",
    more: "I’m more afraid of the god than I am of them, Pharaoh. They can only take my broom away. I’d have had to go on sweeping in front of him every morning, knowing that I’d kept quiet.",
    slip: "No, Pharaoh, I’ve been told that I’m quite safe. They’ve been very good to me about it. I’m to have a room with a window.",
  },
  house: {
    r: "Pours the wine",
    begins: [
      "Let me fill that for you, Pharaoh, and if you’d lean over as though you were asking me about the wine, then I can tell you something.",
      "I’m only here to pour, Pharaoh, but I can pour very slowly, and nobody ever looks at my face while I’m doing it.",
    ],
    honest:
      "Nobody has ever asked me what I thought about anything, Pharaoh. I’ve stood behind that chair for eleven years, and I’ve heard all of it, and I’d begun to think that I’d die without having told a single person.",
    liar: "It’s only what everybody is saying, Pharaoh. I’ll admit that I may have been the first to say it. But they’re all saying it now, and so I suppose that there must be something in it.",
    more: "I was afraid until I began, Pharaoh, and now I find that I’d like to go on. I’ll be careful. If I should lose this place because of it, then I hope that you’ll remember that I never spilled a drop.",
    slip: "I’d rather not say, Pharaoh. I’ve been told only to say the one thing, and I’ve said it, and I’ve a great many other cups to fill.",
  },
  quay: {
    r: "Ties up the boats",
    begins: [
      "Would you hold the end of this rope for me, Pharaoh? If you’re holding a rope, then nobody will think that we’re talking.",
      "I count the boats in and out, Pharaoh, and for some time now I’ve been counting what’s on them as well, although nobody asked me to.",
    ],
    honest:
      "My brother drowned here two winters ago, Pharaoh, when he was loading at night. They told my mother that there hadn’t been any boat that night. I’ve been counting them ever since, so that they can’t say it to anybody else.",
    liar: "I was asked to help, Pharaoh, and I’m a helpful sort of person. Somebody has bought me a new rope, you see, and it’s a very good rope. I don’t believe that I was meant to tell you that part of it.",
    more: "I can swim, Pharaoh, which is more than my brother could. I don’t say that I’m not afraid. But I’ve told my mother that I was going to speak to you, and she’s cooked something, and I’d be ashamed to go home without having done it.",
    slip: "Afraid of them, Pharaoh? No, they’re very pleasant, once you know them. I mean that I’m sure they would be. I don’t know them.",
  },
  streets: {
    r: "Doesn’t give a name",
    begins: [
      "That’s a poor man’s cloak that you’ve got on, friend, but I’ve been looking at your feet, and nobody poor has feet like that. I don’t want to know who you are. Sit down, and I’ll tell you something.",
      "You’re new here, so I’d better tell you that you’re sitting in Kasa’s place, and he’ll be back soon. Move over, and I’ll tell you what everybody in this lane knows already.",
    ],
    honest:
      "You bought me a beer, and you didn’t ask me what my name was. Everybody with clean feet who comes down here wants to know my name before anything else, and then they write it down.",
    liar: "I’m telling you for the same reason that I tell anybody anything, friend, and that’s because I’ve been paid for it. I ought perhaps to have let you think that it was you who’d paid me.",
    more: "I’ve been afraid for so long that I hardly notice it any more. It’s like the smell down here. You go home and wash, friend, and don’t come back by the same lane.",
    slip: "They know that I’m talking to you, if that’s what you mean. Don’t look round. They only wanted to see whether you’d believe it.",
  },
};

export const THANKS = [
  "I’m glad that somebody knows it besides me. I’d be careful whom you ask next. We don’t all see the same things, and I couldn’t swear to you that we’re all telling the truth.",
];

// If you go back to a place, somebody else tells you whether the first one could be trusted.
export const SECOND_VISIT = {
  true: [
    "You were talking to {witness}, weren’t you, Pharaoh? You can believe what {he:witness} said. {He:witness}’s never been able to tell a lie, and it’s lost {him:witness} one job already, and very nearly a wedding.",
    "{witness} has told you what {he:witness} saw, then, Pharaoh. I’m glad, because {he:witness} told all of us months ago, and we said that {he:witness} ought to keep quiet about it. I’ve been ashamed of that.",
  ],
  false: [
    "I shouldn’t rely on what {witness} told you, Pharaoh. {He:witness} says that {he:witness} was awake that night and saw everything, but we share a wall, and I can promise you that {he:witness} was asleep, because I was lying there listening to it.",
    "Did you happen to notice that {witness} has new sandals, Pharaoh? {He:witness} hadn’t any at all until the day before you came. I’m not saying what it means. I only thought that you ought to look at them, before you believe the rest.",
  ],
};

export const NOTHING_NEW = [
  "I don’t think that you’ll learn anything else here. We’ve talked about it so much among ourselves that we’ve begun to make things up.",
];

export const WRONG = [
  "You think that it was me, Pharaoh? I was the one who held the lamp for you when you came off the boat. I’d been looking forward to it for a month, and I’d told all my family where to stand so that they’d see.",
  "It wasn’t me, Pharaoh, and I don’t know how one goes about proving that. But everybody heard you say my name just now, and one of them knows that you were mistaken, and must be feeling a great deal better.",
  "I have six children, Pharaoh, and a mother-in-law, and a roof that leaks. I’d like you to tell me when I’m supposed to have done it. I’m not trying to be rude. I truly don’t know what I could have found the time for.",
];

// What you can say to somebody you have wrongly accused.
export const AFTER_WRONG = {
  sorry: {
    t: "I was wrong, and I’m sorry. I’ll say so in front of everybody.",
    did: "You apologised to {accused} in {city}",
    tags: { truth: 2, justice: 1 },
    city: { you: 4 },
    text: "In front of everybody, Pharaoh? I’d be grateful, because my children had to walk home through all of them. I won’t pretend that it’s forgotten. But I don’t know anybody else who’s ever been apologised to by a pharaoh, and I expect that I’ll come round to it.",
  },
  watch: {
    t: "I had my reasons. I’ll be watching you.",
    did: "You kept {accused} under suspicion in {city}",
    tags: { justice: -1 },
    city: { you: -3 },
    text: "Then I hope that whoever does the watching will tell you what they see, Pharaoh. I get up, and I work, and I go to bed. I used to be rather proud of how little there was to say about me.",
  },
};

// What you can ask the guilty one, before you say what will happen.
export const ASK_GUILTY = {
  why: "Why did you do it?",
  helped: "Who helped you?",
};

export const CAUGHT = {
  trial: {
    t: "You’ll be tried here, in front of everybody.",
    did: "You put {culprit} on trial in {city}",
    tags: { justice: 3, truth: 2 },
    city: { you: 10, folk: 5 },
    text: "I had hoped that it might be done somewhere else, Pharaoh. My mother is still living, and she goes to all of the trials, because she says that it’s an education. Somebody ought to tell her tonight, so that she needn’t hear it in the square.",
  },
  leave: {
    t: "You’ll be out of Egypt by the morning.",
    did: "You sent {culprit} out of Egypt",
    tags: { mercy: 1, justice: 1 },
    city: { you: 4 },
    text: "That’s kinder than I’d expected, Pharaoh. I’ve had a bag packed for some months now, and I used to look at it every night and feel better. I don’t know why it should seem so small, now that I’ve really got to carry it.",
  },
  keep: {
    t: "Nobody needs to know, if you’ll work for me from now on.",
    sub: "Brings 4 gold, and nobody is told",
    did: "You made a deal with {culprit} in {city}",
    tags: { justice: -2, truth: -2, wealth: 1 },
    gain: { gold: 4 },
    text: "For you, Pharaoh? I’d been getting ready to be brave, and now I don’t know what to do with my face. You’ll find that I’m very careful. I hope that you won’t mind my saying that I thought better of you when you came in.",
    keeps: 1,
  },
};

// What you can do when it's too late.
export const TOO_LATE = {
  mend: {
    t: "Make good whatever can be made good.",
    sub: "Costs 2 gold",
    cost: { gold: 2 },
    did: "You paid for what was done in {city}",
    tags: { mercy: 2, justice: 1 },
    city: { folk: 5, you: 6 },
    text: "I’ll send it today, my lord, and I’ll have it given out by hand, to the people themselves. It won’t put things back as they were, but they’ll remember that somebody came.",
  },
  seize: {
    t: "Find {culprit}, and have a trial.",
    did: "You had {culprit} tried, too late, in {city}",
    tags: { justice: 2 },
    city: { you: 3 },
    text: "{culprit} hadn’t gone far, my lord. The Medjay found the place within a day, and I’m told that the neighbours had been pointing at it since breakfast. There’ll be a trial. I only wish that we’d gone looking a month ago.",
  },
  nothing: {
    t: "It’s done now. They’ll have to live with it.",
    did: "You did nothing for {city} after it was wronged",
    tags: { justice: -2, mercy: -1 },
    city: { you: -4 },
    text: "Then I’ll put the letter with the others, my lord. They did write to us, you know, before it happened. I thought that it was only gossip, and I didn’t like to trouble you with it twice.",
  },
};
