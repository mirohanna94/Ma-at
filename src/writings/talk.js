// What is said about the scrolls that the scribes' guild brings: the master who brings each one, whoever hears it read at
// home, and the people from other lands who ask for one. {it} is what people call the work, and {n} is its title.

// One for each work, from the master of the scribes. `after` is what is said when the pharaoh has read some of it.
export const BRINGS = {
  songs: {
    open: "I asked them to practise their writing on something, Pharaoh, so they collected the songs that people sing at parties, and by the third year they’d stopped pretending that it was for practice. Every one of them brought the version that her own grandmother sang, and they argued about it all winter. This is what they agreed on, and the first clean copy is for your house.",
    after:
      "Two of the scribes who worked on that are married now, Pharaoh, and I never noticed anything until they asked me for the same day off. I’ve gone back and read their pages again, and it’s perfectly plain. They’d each written the other one’s verses.",
  },
  sailor: {
    open: "This one is so old, Pharaoh, that we found it in the bottom of a chest with only one roll of it left, and the mice had been at the edges. It’s about a man whose ship goes down, and who is washed up on an island where somebody is already living. They’ve spent three years on it, and we’ve written it out clean from beginning to end, so that it doesn’t hang on one roll any more. The copy in my hand is yours.",
    after:
      "The children always ask me whether the island is still there, Pharaoh, and I have to tell them what the serpent says about that. Then they ask me who told the serpent. I’ve never found an answer to it.",
  },
  sinuhe: {
    open: "Everybody who has ever been to school has copied a piece of this, Pharaoh, and most of them copied it badly, so there are a hundred versions, and a mistake in each. My people have laid them side by side for years to find out what the first man wrote. It’s about somebody at court who runs away on the night that the pharaoh dies, and who grows old in another country. We believe that it’s right now, and we’d like your house to have it before anybody spoils it again.",
    after:
      "He never does say why he ran, Pharaoh. He says that it was like a dream, and that a god must have done it. My people are divided about that. The young ones think that he had heard something that night, and the old ones say that one day you’ll see for yourself how easily a man can run.",
  },
  harper: {
    open: "I wasn’t sure whether to bring you this one, Pharaoh. It’s cut into the walls of old tombs, beside a man with a harp, and my people have been going from one to the next with a lamp to collect it. It doesn’t say what a song in a tomb is supposed to say, and one of the priests has asked me to put it back in the chest. But it’s ours, and it’s beautiful, so I thought that you should decide about it with the words in front of you.",
    after:
      "He doesn’t say that there’s nothing there, Pharaoh. I’ve told the priest that. He only says that nobody has come back to tell us, and I couldn’t think of anybody who had, and neither could the priest.",
  },
  doomed: {
    open: "We’ve finished this one, Pharaoh, and we haven’t, and that’s why I’ve come myself. It’s about a prince who was told on the day he was born that a crocodile would kill him, or a snake, or a dog. There’s only one old roll of it, and it’s broken off in the middle of a sentence. We’ve looked in every chest between here and Aswan for the rest. My people have copied what there is, and they’d like to ask you what to do about the end.",
    after:
      "You’ve seen how it stops, Pharaoh. I know grown men who have lain awake over it. We could leave it as it is, because that’s what we found. Or I could let one of my scribes write an end for it, and we’d put a line of red ink there, so that nobody who comes after us will think that it’s the old one.",
  },
  wenamun: {
    open: "Nobody has read this before you, Pharaoh, because it isn’t old. It’s about a man of the temple who was sent to Byblos for cedar when the last Ramesses was pharaoh. He was robbed on the way, he had no letters with him, and he sat on that beach for the best part of a year. Before he died my people went to him with their pens and let him talk, and they’ve worked on it ever since. I believe that they’ll still be copying this when all of us are gone.",
    after:
      "He asked us to take out the part where he weeps, Pharaoh, and then he came back the next day and told us to leave it in. I was glad. I think that it’s the best thing in it.",
  },
  amenemope: {
    open: "A man named Amenemope measured corn for the temples, Pharaoh, and he wrote down for his youngest son everything that he had learned about being decent. It’s in thirty chapters. My people have copied it so often in school that they no longer heard it, so for these last years I’ve had them go through it slowly, one chapter at a time, and put right what had gone wrong. I’ve been doing this work all my life, and if I could only leave one scroll in your house it would be this one.",
    after:
      "There’s a tax collector in my own family, Pharaoh, and I read him the piece about the poor man’s debt at the last festival. He said that it was very fine, and that he couldn’t think of anybody it applied to.",
  },
};

export const BRINGING = {
  note: "The scribes’ guild has finished {it}, and brought the first copy to your house.",
  read: "Unroll it. I’d like to read it now.",
  later: "Put it in my rooms. I’ll read it on some evening.",
  laterAnswer:
    "Then I’ll put it in its jar and tie it myself, Pharaoh, and I’ll have it carried to your rooms. It’s better in the evening anyway, and better still if there’s somebody to read it to.",
  asks: [
    {
      t: "Why did this take them years?",
      text: "Because nobody pays any attention to them while they do it, Pharaoh. In the day they do what you’ve asked of them, and count, and find things out. This is what they do when the lamps are lit. If the guild were hungry there wouldn’t be any of it, because hungry people go home when it gets dark.",
    },
    {
      t: "Is there another copy?",
      text: "There’s the one that we worked from, Pharaoh, which is full of crossings out, and this one, which is yours. Nobody else has it. If somebody wants another, my people would have to sit down and write it out again from the first line to the last.",
    },
  ],
  rollUp: "Roll it up.",
  unread: "I’ll leave it with you, Pharaoh. It has waited for longer than one evening.",
  end: {
    leave: "Leave it as you found it.",
    leaveAnswer:
      "Then that’s how it’ll be copied, Pharaoh, with a clean space after the last word. Perhaps somebody will open a jar one day and find the rest of it. I’d like to be told if they do.",
    wife: "His wife should save him. She has done it before.",
    wifeAnswer:
      "I know who’ll write that, Pharaoh. She has been telling the others for a year that the wife is the only person in the tale with any sense. You’ll find it at the end of your own scroll, after a line of red.",
    dog: "It should be the dog, and he shouldn’t mean to.",
    dogAnswer:
      "Yes. I’m afraid that I think so too, Pharaoh. Nobody will thank us for it, and nobody will forget it. We’ll write it at the end of your own scroll, after a line of red.",
  },
};

// On the stone of the guilds.
export const SHELF = {
  title: "Poems and tales in your rooms",
  about: "A guild of scribes that does well for years brings you one now and then.",
  read: "Read it",
};

// An evening at home. What is said about each work goes by who the wife or husband is.
export const EVENING = {
  ask: "I’ve brought a scroll with me, to read to you.",
  which: "Have you? Then move the lamp over here, and let me lie down for it. Which one is it?",
  none: "Another evening.",
  noneAnswer: "All right. But I’ll remember that you offered.",
  again:
    "I know what’s coming now, and I like it better that way. Read the last part again, and do it more slowly.",
  heard: {
    songs: {
      any: "The one with the goose is about somebody I know, I’m sure of it. She comes home with an empty net and thinks that her mother won’t guess. Nobody has read to me like that since we were married, and I’m not certain that you did it then.",
      guarded:
        "It’s strange to hear people say it all out loud like that. I don’t believe that I’ve ever told you anything of the kind, and I’d like you to know that it wasn’t because there was nothing to tell.",
      doubting:
        "He goes to bed and pretends to be ill, so that she’ll have to come and see him? You did exactly that in our first year, and you had the doctor sent for as well. I never told you that he and I both knew.",
    },
    sailor: {
      any: "I was afraid of the serpent until he called him little one. After that I only felt sorry for him. He sends the man home to his children, and then he has to stay there by himself until the island goes under.",
      brave:
        "I’d have liked to see it, you know. I wouldn’t have cared for the wave, but afterwards, with the trees shaking and something gold coming through them, I believe that I’d have stood there and looked.",
      timid:
        "A hundred and fifty of them, and only one piece of wood. I’ll think of that the next time you say that you’re going somewhere by boat. Read me the part again where he gets home.",
    },
    sinuhe: {
      any: "He had everything there, didn’t he, and sons, and his own land, and all he wanted was to be buried at home. I think I’d be the same. Promise me that you’d send for me, if I were ever the one who was far away.",
      gentle:
        "I like the pharaoh in that one. He could have been angry, and he writes to the man that he’s getting old and that he should come home. If somebody who had run away from us wrote you a letter like that, would you answer it so kindly?",
      harsh:
        "He runs away in the night, he serves another king for half his life, and he gets a house and a tomb for it. I enjoyed it very much, but don’t let it give anybody at court ideas.",
    },
    harper: {
      any: "Come and sit here, and put that down. He’s quite right. We’ve let a whole evening go by with a scroll about not letting evenings go by.",
      devout:
        "I wish that you hadn’t read me that one. I know that it’s beautiful. I’ll lie awake now and think of my mother, and of nobody having come back to say that she got there.",
      doubting:
        "I’ve thought that since I was about nine, and I’ve never heard anybody say it, and it’s been written on a wall the whole time. Read it again. I want to have it by heart.",
    },
    doomed: {
      any: "They gave him a dog. They knew what had been said about a dog, and his father couldn’t bear to see him sad, so they gave him one. I’d have done the same, and I’d never have slept again.",
      timid:
        "I’d have kept him in the house. I know that you’re going to say that it was no life, and that’s what he says too, but I’d have kept him in the house.",
      brave:
        "I like her. She doesn’t cry about what was foretold. She sits up all night with a hatchet and a bowl of milk and waits for it to come out of the wall.",
    },
    wenamun: {
      any: "He looks at the birds, and they’re flying home to Egypt, and he can’t. I hadn’t thought about that when we sent people away for cedar. Do any of them come and tell you what it was like?",
      grasping:
        "They sent a man over the sea to buy timber and gave him no letters and hardly any gold? I’m not surprised that the prince laughed at him. I would have asked to be paid first as well.",
      gentle:
        "That prince was hard on him for a whole year, and then he hears that the man is crying, and he sends him wine and a girl from home to sing to him. I don’t know what to think of him now.",
    },
    amenemope: {
      any: "It isn’t like the other teachings, is it? They tell you how to get on in the world, and he tells you how to sleep at night. We should read it to the children, before somebody else teaches them the other kind.",
      generous:
        "Forgive two parts and leave one. That’s clever, because then the man can still look you in the face. Do you think that anybody at the granary has ever read it?",
      grasping:
        "It’s easy to say that about bread and a happy heart if you’ve got bread. But I liked the tree. You may read me the tree again.",
    },
  },
};

// ---- Other lands ask for one ----

// Who comes, and how each land talks about it. `reads` answers who would read it to them there.
export const LANDS = {
  nubia: {
    who: "landenvoy",
    ruler: "landking",
    place: "Kush",
    first:
      "My lord {king} greets you, and I haven’t come about grain this time. There’s an old room beside the god’s house at our mountain where your forefathers’ scribes taught ours, and our boys still write there on pieces of stone, because we have nothing else to write on. One of our traders heard {it} read out in your harbour, and he told it at my lord’s table as well as he could, and my lord noticed that there were holes in it. He would like to have the whole of it.",
    again:
      "My lord {king} sends me back sooner than I expected. They’ve read the last scroll until it came apart at the fold, and now somebody has told him about {it}. He says that he’d rather ask you than wonder.",
    reads:
      "Our priests, my lord. They write your language, and they speak it to the god every morning. My lord speaks it too, but he reads slowly, and he’d want nobody to see that, so I’d ask you not to mention it.",
    why: "Because it isn’t the same in the mouth of a trader. He told us the end first, and then he remembered something from the middle. My lord says that gold is only gold wherever it goes, but that this gets worse every time somebody carries it, unless it’s written down.",
    yes: "I’ll wait for it, then, if I may, and carry it on my own knees all the way up the river. My lord told me not to come home with a promise. He’ll talk of nobody but you for a year.",
    come: "To Egypt, for a scroll? I’ll tell him, my lord. He has never seen your river below Aswan. He’s a proud man and a curious one, and I couldn’t say this evening which of the two will answer you.",
    no: "Then I’ll tell him that it can’t be spared. I’ll say it gently. He’ll ask me whether I was told so by the pharaoh or by a clerk, and I’ll have to tell him that too.",
    gift: ["gold", 2],
    thanks:
      "My lord {king} has sent me with gold, my lord, and he’d like me to say that it isn’t for the scroll, because he knows that you didn’t sell it. The priests read it to him on nine evenings. {heard} On the last evening he sat for a long time, and then he said that he had always thought of Egypt as a wall with soldiers on it, and that he’d been wrong.",
    visits:
      "I left my mountain on the day that the birds went north, and I’ve seen more of your country than I believed there was. My people told me that a king doesn’t travel to hear a story. I told them that I’d travelled further than this to look at a horse. I’ve come for {it}, and I’d like to hear it from somebody who has it in front of him.",
  },
  canaan: {
    who: "landcenvoy",
    ruler: "landcprince",
    place: "Byblos",
    first:
      "{king}, prince of Byblos, sends his greetings, my lord, and this once there are no ships in it. He says that all craft and all learning came out of Egypt to reach the place where he lives, and that lately it has stopped arriving. One of his captains was in your harbour when {it} was being read aloud, and he missed the wind because he wouldn’t leave before it was finished. My lord would like to know whether it can be had.",
    again:
      "{king} asks me to say that he is becoming an expensive friend, my lord. The last scroll has gone round every house on the harbour, and it came back with wine on it. Now they’ve heard that there’s {it}, and I’ve been given no peace until I came.",
    reads:
      "We’ve got scribes who do nothing but Egyptian, my lord, because half our letters used to come from here. There’s also a woman from Egypt who sings at my lord’s table. He says that he only keeps her for the singing, but he has her talk to him by the hour.",
    why: "He could pay you, my lord, and he’d rather, because then he’d owe you nothing. But he has been told that these aren’t for sale. It annoyed him for a day, and then he said that it was the first thing out of Egypt in his lifetime that wasn’t.",
    yes: "I’ll have a dry chest built for it, then, my lord, and I’ll keep it in my own cabin. You should know that this will do more for you in Byblos than six ships of gifts would. My lord has had plenty of gifts.",
    come: "He doesn’t like to leave his window, my lord. But I’ll tell him, word for word. Nobody has asked him to come anywhere for years, except to pay for something.",
    no: "As you wish, my lord. I’ll tell him that it stays in Egypt. He’ll say that the timber can stay on the mountain, and by the next day he’ll have forgotten that he said it. I hope.",
    gift: ["cedar", 3],
    thanks:
      "There’s cedar on the bank, my lord, and it isn’t in the accounts, so please don’t let your men write it down as sold. My lord {king} had the scroll read in the upper room, with the window open. {heard} He has asked me to say that he had expected to admire it, and that he hadn’t expected to be kept awake.",
    visits:
      "Well, I’ve come, and I was sick from my own harbour to yours. I sell timber to people who sail, and nobody has ever told me that it was like that. My captain says that there’s nothing like {it} on the whole of our coast, and he’s a man who thinks that everything is better at home. I should like to hear it for myself.",
    // The prince is in this one.
    aboutHim:
      "{king}, prince of Byblos, has been told something that he can’t quite believe, my lord. He has heard that there’s a new scroll in Egypt with a prince of Byblos in it, sitting at his window with the sea behind him, and that people who have never left Thebes now tell each other what he said. He’d like to have a copy. He’d also like to know whether he comes out of it well.",
    aboutHimThanks:
      "There’s cedar on the bank, my lord, and it isn’t in the accounts. My lord {king} had the scroll read in the upper room, at the same window. He listened to all of it without saying a word. Then he said that Egypt had made the prince of Byblos out to be a hard man who knew his own mind, and wept when another man wept, and he told them to read it again from the beginning.",
  },
  libya: {
    who: "landlenvoy",
    ruler: "landlchief",
    place: "the camps of the Meshwesh",
    first:
      "I’ve come from {king}, and I’ll tell you now that this is a strange errand, lord of Egypt, so that you needn’t look for what’s behind it. One of our boys was herding near your canals, and he sat under a wall while somebody read {it} aloud on the other side. He told it at our fire. He only had half of it, because the goats moved. My chief has asked me to ride nine days and find out what happened next.",
    again:
      "It’s me again, lord. We know the last one by heart now, and the old men have begun to put cattle raids into it. {king} has heard that there’s {it}, and he says that if I come home without it, I may as well keep riding.",
    reads:
      "Nobody, lord. There isn’t one of us who can read. But there’s a man in the third camp whose mother was from the Delta, and she taught him the signs with a stick, in the sand. He has never once been asked to use them. When he heard why I was riding, he washed.",
    why: "We’ve got songs of our own, and they’re good, but we’ve all heard them. And it’s long in the evenings in the dry months, when there’s no grass and nothing to do except look at your fields. My chief thinks that it would be better for everybody if we were listening to something.",
    yes: "Then I’ll carry it inside my shirt. We’ve taken cattle from Egypt, lord, and corn, and once a whole village, and I don’t think that anybody ever gave us something before because we asked for it. I’ll have to practise how to say that at home.",
    come: "Come here, and be let in at the gate, and sit down? I’ll tell him. He’ll want to know how many men he may bring, and he’ll think that it’s a trap, and he’ll be flattered all the same.",
    no: "No. Well, I said that it was a strange errand. The boy will have to make up the end himself.",
    gift: ["gold", 1],
    thanks:
      "I’ve got feathers for you, lord, and four good hides, and your treasurer can call it gold if that’s easier for him. {king} says that you’re to have them. We had all the camps at one fire to hear your scroll, and we haven’t all sat at one fire since his father’s time. {heard} Nobody went out for cattle that whole month. I thought that somebody should tell you.",
    visits:
      "I left my spears at the last well, lord of Egypt, and my brothers have told me that I’m a fool, so I hope that this is good. I’ve never been in a room with a lid on it for as long as it takes to hear a story. Where should I sit? I’d like to begin with {it}, because the boy has been telling us half of it for a year.",
  },
};

export const ASKED = {
  asksReads: "Who would read it to him?",
  asksWhy: "Why does he want it?",
  yes: "Yes, of course. My scribes will make a copy for him.",
  yesSub: "Costs {papyrus} papyrus. A gift may come back",
  come: "If he wants to hear it, he can come to Egypt and hear it.",
  no: "No. It stays here.",
  copied: "Your scribes are writing out {it} for {place}.",
  gone: "A copy of {it} has left for {place}.",
  thanksOpts: [
    {
      t: "Tell him that I’m glad.",
      mood: "pleased",
      text: "I will. I’ll also tell him that you smiled, because he’ll ask, and I’d like to have it to say.",
    },
    {
      t: "What did they say about it, afterwards?",
      mood: "calm",
      text: "They argued, mostly. Half of them wanted it to go differently, and one old man insisted that he’d known somebody it had happened to. I was told that it’s like that here as well.",
    },
  ],
  giftNote: "{place} sent {gift} in thanks for {it}.",
  silent: "The ruler of {place} never answered your invitation to come and hear {it}.",
  cameNote: "{king} came to Egypt from {place}, to hear {it}.",
  hear: "Sit down beside me. We’ll read it together.",
  hearScribe: "My scribes will read it to you tonight, and you’ll sleep under my roof.",
  hearAfter:
    "I shall have to think about that on the way home. I came because I was curious whether your scrolls were as good as people say, and I find that I’m going back curious about you. That will surprise my council.",
  scribeAfter:
    "Your scribe has a good voice, and he waited each time until I’d understood. I’ve been to courts where they show a guest the gold, and I always knew what I was supposed to think of it. I’m not sure what I’m supposed to think of this, and I like that better.",
  takeHome: "Take a copy home with you.",
  takeHomeAnswer:
    "To keep? Then I’ll have it read on the evening that I get back, before anybody has had time to ask me what I brought. I won’t forget this.",
  farewell: "Come again, when there’s another one.",
  farewellAnswer: "Have them write quickly, then. I’m not as young as I was, and it’s a long way.",
};

// What people abroad did when it was read to them. It goes into `thanks`, so each has to fit in any of the lands.
export const HEARD = {
  songs:
    "The girls had the one about the goose by heart before he’d finished it, and now they sing it at the well, and their mothers have begun to count the birds.",
  sailor:
    "When the serpent came through the trees, two of the children got up and left, and then they listened from outside.",
  sinuhe:
    "They liked it that he did well for himself in a strange country, and some of them couldn’t see why he ever went home, and the old people were quiet and didn’t explain it.",
  harper:
    "Nobody spoke when it was over, and then somebody sent for wine, and they stayed together until it was light.",
  doomed: "They all shouted at him when he asked for the dog.",
  wenamun:
    "They laughed at him when he was robbed, and by the time that he sat on the beach and looked at the birds, they weren’t laughing.",
  amenemope:
    "A man stood up in the middle of it and went home, and it turned out that he’d gone to give his neighbour back a donkey.",
};
