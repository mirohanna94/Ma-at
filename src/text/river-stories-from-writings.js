// Things that happen on the river on the way home from a city, begun from real writings. The sources are in
// ideas/events-from-history/sixty-more.md, numbers 65 to 72. The shape is the one in from-writings.js. They're short, and
// each can be left to the crew.
export const RIVER_STORIES = {
  // The report of Wenamun, about 1070 BC: one of his own crew robbed him, so the harbour's ruler wouldn't pay.
  thief: {
    truths: ["did", "other", "trying"],
    cast: {
      a: ["Merchant from the last town", { f: 0 }],
      b: ["Rows at the front of your barge", { f: 0, young: true }],
    },
    who: "a",
    mood: "angry",
    text: "Stop, Pharaoh, please! I’ve been rowing after you since the last bend. One of your men has robbed me. He came to my stall this morning, and he left, and so did my silver cup. That’s him, at the front, {b}. I asked at the town who’d pay me for it, and they said that he’s your thief, and not theirs.",
    asks: [
      {
        t: "Is it true, {b}?",
        who: "b",
        mood: { did: "afraid", other: "hurt" },
        text: {
          did: {
            any: "I was at the stall, Pharaoh. I looked at the cup. A lot of people looked at it. He’s got a very crowded stall. I don’t know why he’d pick me.",
            timid:
              "Yes, my lord. It’s under my bench. I’ve wanted to give it back since we left, but we kept on getting further away.",
          },
          other:
            "No, Pharaoh. But I know who did, and he’s sitting behind me, and he’s got four children. I’d rather that you didn’t ask me. I’ll pay for it out of my bread, if I can have until the winter.",
          trying:
            "I bought an onion from him, Pharaoh. That’s all. I’ve eaten it. I did hear him telling somebody that the pharaoh’s men were in town, and that this was going to be a good day.",
        },
      },
      {
        t: "What did the cup look like, {a}?",
        who: "a",
        text: {
          trying:
            "It was silver, Pharaoh, and large, and heavy, with a bull on it. Or two bulls. It was worth ten deben. It may have been gold on the inside. I hadn’t had it for very long.",
          other:
            "It’s small, Pharaoh, and it has a dent in it, where my daughter cut her teeth on it. I shouldn’t have put it out on the stall. I only wanted something shiny at the front.",
        },
      },
    ],
    decide: [
      {
        t: "He’s mine, so I’ll pay for what he took.",
        cost: { gold: 1 },
        who: "a",
        mood: { trying: "pleased", other: "calm" },
        text: "You’ll pay me yourself, Pharaoh? I only came because I was so angry, and I didn’t think that you’d stop. I’ll tell them that at every landing from here to the sea.",
        deed: ["You paid a merchant for what one of your rowers had stolen", { justice: 2, wealth: 1 }],
        later: "paid",
      },
      {
        t: "Search the benches, all of them.",
        who: "b",
        mood: "afraid",
        text: {
          did: "There’s no need to do the others, Pharaoh. It’s here. I wrapped it in my shirt. I don’t even drink out of cups.",
          other:
            "All of them, Pharaoh? Then it’s behind me, under the mat. Don’t be hard on him. He’s been sick over the side twice since this morning, and he’s been rowing for ten years.",
          trying:
            "They’ve turned everything over, Pharaoh, and there’s an awful lot of old bread, but there isn’t any cup. He’s getting back into his boat. He’s doing it rather quickly.",
        },
        deed: ["You had your own barge searched for a merchant’s cup", { justice: 2, truth: 1 }],
        later: "searched",
      },
    ],
    leave: "Let my captain settle it.",
    later: {
      paid: {
        who: { trying: "scribe", other: "a" },
        mood: { trying: "calm", other: "pleased" },
        text: {
          did: "I’ve got my cup back, Pharaoh, so I’ve brought you your gold. Your rower came to my stall, on his free day. He put it down on the front, where it had been, and he said, “This is yours, and I’d like an onion.” I’ve told everybody. They’re all very fond of him now, and they watch his hands.",
          other:
            "My cup came home, Pharaoh. A man I’d never seen gave it to me, and he had a small child by each hand. I’d accused the wrong one. I’ve sent your rower a basket of onions to say so. Here’s your gold. I’d feel strange if I kept it.",
          trying:
            "There’s a new custom on the river, Pharaoh. Eleven merchants have come to the palace this month, to say that your men have robbed them, and it’s always a silver cup with a bull on it. I’ve asked them all to draw me the bull.",
        },
      },
      searched: {
        who: "b",
        mood: "calm",
        text: {
          did: "I’m still rowing, Pharaoh, at the very back, where everybody can see me. The captain gave me that bench. When something’s lost they all turn round, and they wait for me to say that it wasn’t me. Last week it was somebody’s sandal, and I found it for them. They nearly clapped.",
          other:
            "The man behind me’s gone, Pharaoh. He got off at the next landing, and he didn’t look at me. I go to see his children. I bring them bread, and they ask me when he’s coming, and I say that the river’s very long.",
          trying:
            "That merchant’s got a stall at the next town now, Pharaoh, and he does very well. He tells everybody that he once made the pharaoh’s barge stop in the middle of the river. He sells a cup with a bull on it. He’s got quite a few of them.",
        },
      },
    },
  },

  // The Shipwrecked Sailor, about 1900 BC: a story told to an official who has failed and is afraid to face the pharaoh.
  ashamed: {
    truths: ["stone", "men", "nothing"],
    cast: {
      a: ["Was sent south to fetch stone", { f: 0 }],
      b: ["Rows him, and tells him stories", { f: 0, old: 1 }],
    },
    who: "b",
    mood: "calm",
    text: "Good day, Pharaoh! We’ve been behind you since the morning. My master’s lying on the floor of the boat, under the mat. He’s got something to tell you, and he can’t. I’ve told him the one about the man on the island with the snake, twice, and it’s made him worse. Would you mind if we tied up to you?",
    asks: [
      {
        t: "Come out from under the mat, {a}. What is it?",
        who: "a",
        mood: "afraid",
        text: {
          stone:
            "I’ve lost your stone, Pharaoh. All of it. The barge turned over at the bend, and it’s on the bottom. I’ve been thinking of how to begin for nine days. I’d got as far as “the weather was very fine”.",
          men: {
            any: "I’ve brought the stone, Pharaoh. It’s in the boats behind. I started out with sixty men, and I’ve brought back forty-one. I kept telling myself to begin with the stone. It’s very good stone.",
            guarded:
              "The stone’s all here, Pharaoh, as you ordered. It’s good stone. There’s a list of the men as well, but I expect that you’re busy. My rower can give it to you some other time.",
          },
          nothing:
            "I never got there, Pharaoh. I was ill on the second day, and I waited to be better. Then I was ashamed that I’d waited, so I waited because of that. I’ve been living at an inn. I’ve got very good at senet.",
        },
      },
      {
        t: "What happens to the man with the snake, {b}?",
        who: "b",
        mood: "pleased",
        text: "He’s the only one left from his whole ship, Pharaoh, and he thinks that the snake’s going to eat him. But it asks him what happened, and it listens right to the end, and then it sends him home with presents. My master says that it isn’t a true story. I’ve told him that it’s about a man who’s afraid to say what happened, so it’s true enough.",
      },
    ],
    decide: [
      {
        t: "You came and told me. That was the hard part.",
        who: "a",
        mood: "calm",
        text: "Was it, Pharaoh? Yes. I think that it was. I’d been getting ready for everything that comes after it. I don’t quite know what to do with my hands. I’ll write it all down for you, just as it was.",
        deed: ["You were kind to a man who’d brought you bad news", { mercy: 2, truth: 2 }],
        later: "kind",
      },
      {
        t: "You should have come on the first day. You’ll lose your post.",
        who: "b",
        mood: "hurt",
        text: "That’s fair, Pharaoh. I told him so myself on the first day. Come on, master, sit up. You’ve said it now, and you’re still here. I’ll row you home, and I’ll tell you the one about the peasant. It’s longer.",
        deed: [
          "You dismissed a man who’d been afraid to bring you bad news",
          { justice: 1, mercy: -1, truth: -1 },
        ],
        later: "harsh",
      },
    ],
    leave: "Tie up behind. He can write it to me.",
    later: {
      kind: {
        who: "a",
        mood: "calm",
        text: {
          stone:
            "I’ve come on the first day this time, Pharaoh. It’s bad. There’s a crack in the granary wall at the harbour, and nobody else wanted to be the one to tell you. They sent for me. They said that I knew how it was done. We’ve moved the grain already.",
          men: "I went to see all nineteen families, Pharaoh. I read them what I’d written for you. One of the mothers asked me to read out her son’s part again, so I did, and then she asked if I’d eaten. I’d like to send the next lot of men with more water. I’ve worked out how much.",
          nothing:
            "I’ve been south, Pharaoh. I got there, and I came back, and here’s your stone. I was ill again on the second day. My rower wouldn’t stop the boat. He said that he’d run out of stories, so I had to go on and make one of my own.",
        },
      },
      harsh: {
        who: "b",
        mood: "hurt",
        text: {
          stone:
            "Three boats have gone down at that bend since then, Pharaoh, and nobody’s told you. I asked them why. They said, “Look what happened to the last one who did.” There’s a rock there, just under the water. My master marked it on a map, and nobody’s asked him for it.",
          men: "Nobody’s told you about the quarry, Pharaoh, so I will, because I’m only a rower and you can’t take my post away. They’ve lost eleven more. They’ve written down that the stone’s arrived safely. It’s what my master nearly wrote.",
          nothing:
            "He’s teaching senet to children, Pharaoh, and he’s happy. I’m the one who’s got a complaint. I was sent out with the man who took his place, and he fell ill on the second day, and he’s made me swear not to say so. He’s at the same inn.",
        },
        opts: [
          {
            only: ["stone", "men"],
            t: "Thank you. Nobody will be punished for telling me this.",
            text: "Can I say that at the harbour, Pharaoh, in just those words? They’ll want to hear it twice. I’ll put it into the one about the snake. He’ll say it to the sailor, right at the end.",
            deed: [
              "You promised that nobody would be punished for bringing bad news",
              { truth: 3, mercy: 1 },
            ],
          },
          {
            only: ["nothing"],
            t: "Then you’ll lead the next voyage yourself.",
            text: "Me, Pharaoh? I can’t write. No, but I can count, and I can say what I’ve seen. I’ve been doing the work for years, really. They just wouldn’t let me lie down.",
            deed: [
              "You sent a rower to lead the voyage that two officials had run from",
              { justice: 2, truth: 1 },
            ],
          },
        ],
      },
    },
  },

  // Herodotus 2.60, about 440 BC: boatloads of women on the way to the feast at Bubastis, shouting jokes at every town.
  women: {
    truths: ["song", "widow", "late"],
    cast: {
      a: ["Shouts the loudest", { f: 1 }],
      b: ["Steers your barge", { f: 0, old: 1 }],
    },
    who: "b",
    mood: "calm",
    text: "There are three boats coming up beside us, Pharaoh, and they’re full of women with rattles and flutes. They’re on their way to the feast at Bubastis. They stop at every town and shout jokes at the bank, and then they lift up their skirts. I’ve told them who you are, and it hasn’t helped. One of them wants to know if that’s your own beard.",
    asks: [
      {
        t: "Ask that one what they’re celebrating.",
        who: "a",
        mood: "pleased",
        text: {
          song: "Everything, Pharaoh! The cat goddess likes it loud. We drink more wine in these few days than in all the rest of the year. We’ve got a song about every town. We haven’t got one about you. We’ve got the tune, and we only need you to do something.",
          widow:
            "I’m getting out of my house, Pharaoh. My husband died in the winter, and I’d stopped talking. My sister put me in this boat, and I sat at the back until yesterday. Then somebody at a landing was rude about her legs, and out it came. I’ve been shouting ever since.",
          late: "We don’t know yet, Pharaoh! We set out four days ago, and we’ve stopped at all of the towns, and I think that we’re going the wrong way. Nobody wants to say it. Is Bubastis in front of us or behind us?",
        },
      },
    ],
    decide: [
      {
        t: "Tell her that it’s my own, and that hers is better.",
        who: "a",
        mood: "pleased",
        text: "Did you all hear that? The pharaoh says that I’ve got a beard! Row closer, I want to show {b} that it isn’t true. Oh, that’s good. That’s much better than the one from the priest at Memphis. We’ll be singing that all night.",
        deed: ["You shouted a joke back at a boat full of women", { kin: 2, gods: 1 }],
        later: "joke",
      },
      {
        t: "Give them wine for the goddess, and wave.",
        cost: { wine: 1 },
        who: "a",
        mood: "pleased",
        text: "We’ve been sent wine! The pharaoh’s own! We’ll pour some of it out for the goddess, Pharaoh, and I’ll make sure that it’s not too much. Lift them up, girls, one more time, for the pharaoh. {b}, you can open your eyes again now.",
        deed: ["You sent wine to the women on their way to the feast at Bubastis", { gods: 2, kin: 1 }],
        later: "wine",
      },
      {
        t: "Row past, quickly.",
        who: "b",
        mood: "calm",
        text: "I’m trying, Pharaoh, but they’re going the same way, and half of my rowers have lost the beat from laughing. They’ve started a new song. It’s got “the pharaoh” in it, and I don’t think that you’d want me to tell you what it rhymes with.",
        deed: ["You ran away from a boat full of women", { gods: -1 }],
        later: "past",
      },
    ],
    leave: "Let them shout. I’m having my dinner.",
    later: {
      joke: {
        who: { late: "b", other: "a" },
        mood: "pleased",
        text: {
          song: "We’ve made it, Pharaoh, the song about you. It’s got nineteen verses. They were singing it in the temple itself, and the priest pretended that he couldn’t hear the words. The beard’s in the fourth one. I’ve come to ask if we may call you by your name in it, because it’s easier to rhyme.",
          widow:
            "They call me the one with the beard now, Pharaoh, in the whole of Bubastis. I’ve had it painted on my door. I hadn’t laughed since he died, and then I couldn’t stop, and in the night I cried, and that was the first time too. I just thought that I’d come and say so.",
          late: "They’ve been seen at Elephantine, Pharaoh, those women. They went the whole way south. They’ve told everybody there that the pharaoh’s got a sharp tongue, and ought to have used it to tell them where Bubastis was. They’re on their way back now. I thought I ought to warn you.",
        },
      },
      wine: {
        who: "a",
        mood: "calm",
        text: {
          song: "I’ve brought the jar back, Pharaoh. We drank it, and then the goddess’s priest asked if he could have the empty one, because it had your seal on it. We said no. It’s been to every house in our street. When somebody’s had a baby, we fill it up again.",
          widow:
            "I poured all of mine out for my husband, Pharaoh. I’d never have had wine like that to give him. I told him who it was from. He’d have wanted to know how much it cost, and then he’d have told everybody. I’m going again next year. I’m going to sit at the front.",
          late: "We never got to Bubastis, Pharaoh. We had your wine, so we stopped at a village and held the feast there. They’d never had one. They’ve built a very small temple since then, and there’s a real cat living in it. They say that you founded it.",
        },
      },
      past: {
        who: "b",
        mood: "calm",
        text: "Do you remember those women, Pharaoh? The song’s all over the river now. It’s about a pharaoh in such a hurry that the wig gets left behind. The ferrymen sing it, and so do the washerwomen. I’m sorry to say that it’s a very good beat for rowing. My own lot do it when they think that you’re asleep.",
      },
    },
  },

  // Herodotus 2.5, about 440 BC: a day's sail from the coast, a line lowered to the bottom already brings up mud.
  mud: {
    truths: ["blind", "lost", "teaching"],
    cast: {
      a: ["Has steered on this river for fifty years", { f: 0, old: 1 }],
      b: ["Drops the line for him", { f: 1, young: true }],
    },
    who: "a",
    mood: "calm",
    text: "Would you like to know where we are, Pharaoh? {b} lets down a weight on a line, and I smell the mud that comes up on it. It’s black here, and it’s got a bit of reed in it, so we’re an hour from the next landing. You can do it out at sea as well. A whole day out, when nobody can see land, it still comes up with Egypt on it.",
    asks: [
      {
        t: "Show me the line, {b}. Why are you looking at me like that?",
        who: "b",
        mood: { teaching: "pleased", other: "afraid" },
        text: {
          blind:
            "Can I say it quietly, my lord? He can’t see. He hasn’t been able to since the flood. I tell him when there’s a boat, and he does everything else by the mud. He’s never hit anything. But he’s frightened that somebody will notice, and I’m the only one who knows, and I’m eleven.",
          lost: "He says that it’s an hour, my lord, and he said that an hour ago. He’s forgetting things. This morning he called me by my mother’s name. I put a bit of reed on it myself, so that he’d be right.",
          teaching:
            "Because you smelled it wrong, my lord. You do it with your mouth open. He taught me. I know nineteen kinds already. This one’s from in front of a village, because it’s got onion in it.",
        },
      },
      {
        t: "And how do you know when there’s a sandbank, {a}?",
        who: "a",
        text: "I hear it, Pharaoh. The water goes quiet over sand, and it talks over stones. The young ones look at the river the whole time, and that’s why they run into it. It isn’t the same for two days together. If you’ve learned it by heart, then you’ve learned yesterday’s.",
      },
    ],
    decide: [
      {
        t: "Whoever holds that line should be paid as a pilot too.",
        cost: { grain: 1 },
        who: "b",
        mood: "pleased",
        text: "Me, my lord? Then I’m not a helper? I’ll have to tell my mother. Did you hear, {a}? There are two pilots. You’re the old one.",
        deed: ["You paid a girl of eleven as a pilot", { kin: 2, justice: 1 }],
        later: "pilots",
      },
      {
        t: "You’ve steered for long enough, {a}. Go home and rest.",
        who: "a",
        mood: "hurt",
        text: "Rest, Pharaoh? I’ve got a room with one window, and it looks at a wall. Well. It’s your barge. I’ll take her in to the landing first, if I may. I’d like to bring the last one in myself.",
        deed: ["You sent an old pilot home from the river", { justice: 1, mercy: -1, kin: -1 }],
        later: "rest",
      },
    ],
    leave: "Very good. Wake me at the landing.",
    later: {
      pilots: {
        who: "b",
        mood: { teaching: "pleased", other: "calm" },
        text: {
          blind:
            "I kept his secret for all that time, my lord, and I wanted to ask you if that was right. He told them himself last week. He stood up in front of all the pilots and said that he’d been blind since the flood, and that he’d still like to see one of them do better. They were very quiet. Then they asked him about the mud.",
          lost: "He doesn’t come out any more, my lord. He sits by the landing, and I bring him the line every evening, and he smells it and tells me where I’ve been. He’s always right about that. He doesn’t know my name, but he knows that I came past the brick kilns.",
          teaching:
            "I’ve brought her in by myself, my lord, in the dark, with fog! He sat there with his arms folded and he didn’t say one word, and when we touched the landing he said, “Hm.” He’s never said that to anybody. I know twenty-six kinds now.",
        },
      },
      rest: {
        who: { lost: "b", other: "a" },
        mood: { teaching: "calm", other: "hurt" },
        text: {
          blind:
            "I hear that your new pilot has put the barge on a sandbank, Pharaoh, twice. He’s got very good eyes. I ought to have told you the truth. Mine have been gone since the flood, and I was afraid that you’d send me home for it. And then you sent me home anyway, so I might as well have said.",
          lost: "He walks down to the river every morning, my lord, and he asks which boat’s his. I tell him that it’s being painted. You were right to do it. He’d have put us on the stones one day. It’s only that I’m the one who has to say about the paint.",
          teaching:
            "I’ve opened a school, Pharaoh. It’s nine children and a bucket. {b} runs it, really, and I sit there and disagree with her. I was angry with you for a month. But I’d never have stopped by myself, and there’s nobody else who knows what the mud’s like below Memphis.",
        },
        opts: [
          {
            only: ["blind"],
            t: "Come back, and bring your nose. I’ve got eyes enough.",
            text: "I’ve got my bag with me, Pharaoh. I left it at the bottom of the steps, so that you wouldn’t see it. Is {b} still there? She’s got my line. I told her to look after it, and I didn’t say how long for.",
            deed: ["You took back a blind pilot, because he was the best one", { truth: 1, mercy: 2 }],
          },
        ],
      },
    },
  },

  // Herodotus 2.111, about 440 BC: a pharaoh threw his spear into a flood in anger, and was blind for ten years.
  spear: {
    truths: ["brother", "drunk", "dare"],
    cast: {
      a: ["Soldier of your guard", { f: 0, young: true }],
      b: ["Leads the rowers", { f: 0, old: 1 }],
    },
    who: "b",
    mood: "afraid",
    text: "We’ve stopped, Pharaoh, and they won’t go on. That soldier of yours, {a}, stood up just now and threw his spear into the river. He threw it at the river, I mean. He shouted at it. There was a pharaoh once who did that when a flood was too high, and he went blind for ten years. They want it put right before anybody touches an oar.",
    asks: [
      {
        t: "Why did you throw it, {a}?",
        who: "a",
        mood: { brother: "hurt", other: "afraid" },
        text: {
          brother:
            "It took my brother, Pharaoh. It was here, by that tree. We were swimming, and he was nine. I didn’t know that we’d be coming past. And everybody was singing. I just wanted it to feel something.",
          drunk:
            "I don’t entirely know, Pharaoh. There was a wine jar, and somebody said that I should save some, and I didn’t. The river was going up and down a good deal. I think that I told it to stand still.",
          dare: "They said that I wouldn’t dare to, Pharaoh. That one did, with the red oar. He’s gone very quiet now. I didn’t think that they’d all believe it. Do you think that it’s true about being blind? It’s got a bit darker.",
        },
      },
    ],
    decide: [
      {
        t: "Bread and wine for the river. He’ll pour it himself.",
        cost: { wine: 1 },
        who: "a",
        mood: "calm",
        text: {
          brother:
            "I’ll say his name when I do it, Pharaoh, if that’s allowed. Nobody’s ever poured anything out for him here. My mother couldn’t come so far.",
          other:
            "All of it, Pharaoh? Yes. Here you are, river. I’m sorry about the spear. It’s a good spear, and you can keep it. They’re picking up the oars again. I feel a lot better. I can see that tree.",
        },
        deed: ["You had a soldier say sorry to the river", { gods: 3, mercy: 1 }],
        later: "poured",
      },
      {
        t: "It’s water. Pick up your oars.",
        who: "b",
        mood: "hurt",
        text: "It’s water, Pharaoh, yes. It’s also the only thing between us and the desert, and we’re sitting on it. They’ll row. You’ll notice that nobody’s singing. I’d hold on to something, going round the bend.",
        deed: ["You told your rowers that the river was only water", { gods: -3 }],
        later: "water",
      },
    ],
    leave: "See to it, {b}. You know what it wants.",
    later: {
      poured: {
        who: "a",
        mood: "calm",
        text: {
          brother:
            "The rowers stop there now, Pharaoh, by the tree, every time that they go past. It was {b} who started it. They pour in a bit of beer, and they say my brother’s name. I went with them last week. I’d been so angry with that river, and it was just a nice evening.",
          drunk:
            "A fisherman’s brought me my spear, Pharaoh. It was in his net, with an enormous fish on it. He says that I must be the best shot in Egypt. I haven’t told him. The whole of my company’s eaten that fish, and now they’ve all asked me to teach them.",
          dare: "I’ve never had such good eyes, Pharaoh. I’m on the night watch now, because I see everything. The one with the red oar’s had a sore eye for a month. I took him down to the river with a jar. I didn’t laugh, or not until we’d finished.",
        },
      },
      water: {
        who: "b",
        mood: "hurt",
        text: {
          brother:
            "I found out about that soldier, Pharaoh, and why he threw it. The river had his little brother. The men don’t blame him now. They say that it was you who said that it’s only water. There’s been a landing washed away since then, and nobody will row past it at night.",
          drunk:
            "We’ve lost two oars and a rudder since that day, Pharaoh, and one of the boys has broken his foot. I’ve told them that these things happen every year. They’ve started keeping a list, and at the top of it they’ve written “the spear”, and underneath they’ve written “only water”.",
          dare: "The soldier who threw it can’t see well any more, Pharaoh. The doctor says that it’s the dust. But he’s got sixty rowers telling him that it’s the river, and he’s begun to walk with his hand on the wall. I’d like to take him back there with some wine. It can’t hurt.",
        },
        opts: [
          {
            t: "Go back there, and pour some out from me as well.",
            cost: { wine: 1 },
            text: "From you, Pharaoh? They’ll row there tonight if I tell them that. I’ll say it properly. I’ll say that you spoke in a hurry. The river will understand. It’s often in a hurry itself.",
            deed: ["You said sorry to the river, after all", { gods: 3, truth: 1 }],
          },
        ],
      },
    },
  },

  // The Adoption Stela of Nitocris, 656 BC: on the way to Thebes, every district had to feed the whole fleet in turn.
  table: {
    truths: ["seed", "borrowed", "pride"],
    cast: {
      a: ["Leads a very small town", { f: 1 }],
      b: ["Baker there", { f: 0 }],
    },
    who: "a",
    mood: "calm",
    text: "You’re welcome here, Pharaoh, you and everybody who’s with you. It’s our turn to feed the barge tonight. There’s a goose, and there’s honey, and bread for all of the rowers. We’ve been looking forward to it. No, that boy’s all right. He’s only looking at the bread. Go home now, all of you, and let the pharaoh eat.",
    asks: [
      {
        t: "It’s wonderful bread, {b}. What’s it made of?",
        who: "b",
        mood: { pride: "calm", other: "afraid" },
        text: {
          seed: {
            any: "It’s barley, Pharaoh. It’s very good barley. It’s the best that we had. We’d been keeping it, you see. It was for something else. Please have some more of it, because it’s made now.",
            open: "It’s next year, Pharaoh. That’s what it is. That’s the seed that we were going to plant. She said that nobody was to tell you. But you did ask what it’s made of.",
          },
          borrowed:
            "I couldn’t tell you, Pharaoh, because I didn’t bake it. It came in a boat this afternoon, with the goose, and the plates, and that chair. I’d be careful with the chair. The next town wants it back tomorrow.",
          pride:
            "It’s ordinary barley, Pharaoh. We’ve got a great deal of it. We’ve got full stores. She just told the children to look hungry at the bread, so that you’d see how generous we are. They’ve had their dinner. That one’s had two.",
        },
      },
    ],
    decide: [
      {
        t: "Everybody in the town will sit down and eat this with me.",
        who: "a",
        mood: { pride: "calm", other: "pleased" },
        text: {
          pride:
            "Everybody, Pharaoh? They’ve eaten. I mean, they’d be honoured. Yes. Come back, all of you, and sit down. The pharaoh wants to watch you do it. Try to look as if it’s the first time today.",
          other:
            "All of us, Pharaoh, at the same table? There aren’t enough plates. No, we don’t need plates. Go and fetch your grandmother, quickly, and tell her that there’s goose.",
        },
        deed: ["You ate with a whole town at one table", { bread: 2, kin: 2 }],
        later: "together",
      },
      {
        t: "Take grain from my barge, for the feast you’ve given.",
        cost: { grain: 2 },
        who: "a",
        mood: "calm",
        text: "It was a gift, Pharaoh. We don’t want to be paid for it. But if it’s a gift as well, then we couldn’t say no, could we? That would be rude. {b}, help them to carry it. Carry it quite fast.",
        deed: ["You gave a small town more than it had put on your table", { bread: 3, wealth: -1 }],
        later: "grain",
      },
    ],
    leave: "Thank you. I’ve eaten very well.",
    later: {
      together: {
        who: "a",
        mood: { seed: "afraid", other: "calm" },
        text: {
          seed: "We had a good evening, Pharaoh, and nobody’s forgotten it. But it’s planting time, and I’ve got to tell you what we ate. It was the seed. All of it. I couldn’t put lentils in front of a pharaoh. The fields are ready, and people are standing beside them, and I haven’t got anything to give them.",
          borrowed:
            "The next town’s taken its plates back, Pharaoh, and two of them were broken, and they’re still angry about the goose. It was theirs, all of it. We’re going to feed your barge for them, when it’s their turn. They’ve asked me if we could manage it without breaking anything.",
          pride:
            "I’ve been asked to stop telling it, Pharaoh, but I can’t. The pharaoh made my whole town eat two dinners. The children thought that it was a new law. They came to my door the next evening and lined up. I’ve been ashamed of myself, a bit. We’re sending some bread to the town across the river. They really haven’t got any.",
        },
        opts: [
          {
            only: ["seed"],
            t: "You’ll have seed tomorrow. Next time, give me lentils.",
            cost: { grain: 2 },
            text: "Lentils, Pharaoh. I’ll remember it. I’ll have it painted over the oven. {b} makes them with onion and a lot of cumin, and I think that you’ll wish you’d had them the first time.",
            deed: ["You gave a town its seed back, after eating it", { bread: 3, truth: 1 }],
          },
        ],
      },
      grain: {
        who: "b",
        mood: "pleased",
        text: {
          seed: "It’s up, Pharaoh! It’s this high already. That was the seed that we’d baked, you know, the bread that you had. If you hadn’t given us that grain, there’d be nothing out there but mud. I’ve brought you a loaf. It’s made of something that we can spare.",
          borrowed:
            "We used your grain to pay the next town back, Pharaoh, for the goose and the bread and the chair. Now they say that we gave them too much, and they’ve sent us a goose. So we’ve sent them some honey. It’s been going up and down the river since you left. I think that we’re all getting fatter.",
          pride:
            "We didn’t need it, Pharaoh. Our stores were full. She only wanted you to be impressed. But your grain was standing there with your seal on it, and nobody liked to touch it. So we took it to the town across the river, where they do need it. She rowed the boat herself. They think that it was your idea.",
        },
      },
    },
  },

  // Thutmose III at the cataract, about 1430 BC: the fishermen of Elephantine must clear the canal every year.
  rocks: {
    cities: [8],
    truths: ["old", "extra", "love"],
    cast: {
      a: ["Lifts stones out of the channel", { f: 0 }],
      b: ["Lifts them too, and counts them", { f: 1, young: true }],
    },
    who: "a",
    mood: "calm",
    text: "You’ll have to wait a little, Pharaoh. We’re still taking the stones out. The river puts them into the channel every year, and every year the fishermen of Elephantine take them out again, because a pharaoh said that we had to. That was my grandfather’s grandfather. Nobody knows which pharaoh. We were wondering if you could tell us when it stops.",
    asks: [
      {
        t: "How long does it take you?",
        who: "b",
        text: {
          old: "It takes us nineteen days, Pharaoh, and it’s just when the fish are running. I’ve counted what we don’t catch. It comes to about four hundred baskets, since I started counting. My father says that it’s our duty. I asked him who to, and he said that he’d think about it.",
          extra: {
            any: "It used to be ten days, Pharaoh. It’s thirty now. The harbour master has us do the bit in front of his own house as well, and his brother’s landing. He says that it’s the same order. I don’t think that the old pharaoh knew his brother.",
          },
          love: "It takes nine days, Pharaoh. It would take four, but there’s the dinner, and the singing, and then somebody always falls in. My grandmother met my grandfather doing this. He dropped a stone on her foot. I don’t know why {a}’s asked you that. He’s the one who starts the singing.",
        },
      },
    ],
    decide: [
      {
        t: "It stops today. You’ve done enough.",
        who: "a",
        mood: { love: "hurt", other: "pleased" },
        text: {
          love: "Today, Pharaoh? I only asked. I ask everybody, it’s a sort of joke that we have. Well. Then I suppose that we’ll put this one down. What do we do now?",
          other:
            "Today? Put it down, everybody. Put it down! Not there, that’s my foot. Two hundred years, Pharaoh, and all that we had to do was ask. My father’s going to be furious that he never did.",
        },
        deed: ["You freed the fishermen from an order two hundred years old", { mercy: 2, justice: 1 }],
        later: "free",
      },
      {
        t: "Go on with it, and I’ll pay you for every day.",
        cost: { grain: 1 },
        who: "b",
        mood: "pleased",
        text: "For every day, Pharaoh? I’ve got them all written down. Do you want them from the beginning? No. From today, then. That’s fair. Come on, everybody, pick it up again, we’re being paid for that one.",
        deed: ["You paid the fishermen for clearing the channel", { justice: 3, bread: 1 }],
        later: "paid",
      },
    ],
    leave: "I’ll wait. Go on with your stones.",
    later: {
      free: {
        who: { old: "scribe", other: "a" },
        mood: { extra: "calm", other: "hurt" },
        text: {
          old: "There’s a letter from Elephantine, Pharaoh. Nobody has cleared the channel since you freed the fishermen, and there’s a boat stuck in it, with your granite on board. The fishermen say that they’re very sorry to hear it. They’re bringing the crew something to eat every evening, and they’re charging them for it.",
          extra:
            "We found the old order, Pharaoh. It’s carved on the rock, under the moss. It says that we’re to clear the channel, and it doesn’t say a word about the harbour master’s house. So we clear the channel, ten days, because we like to see the boats come through. He does his own landing now. He’s got a very bad back.",
          love: "We’ve started again, Pharaoh. I hope that you don’t mind. We sat at home the first year, and it was awful, nobody saw anybody. So we put some stones back in, so that we could take them out. Would you order us to? It isn’t the same when it’s only us.",
        },
        opts: [
          {
            only: ["old"],
            t: "Then pay them to clear it, as I should have.",
            cost: { grain: 2 },
            text: "I’ll write today, Pharaoh. They’ve already sent a price. It’s in the same letter, on the back. It’s been worked out very carefully, by somebody who seems to have been counting for years.",
            deed: ["You paid the fishermen to clear the channel after all", { justice: 2 }],
          },
          {
            only: ["love"],
            t: "I order you to clear it for ever, and to have a dinner.",
            text: "For ever, Pharaoh! Could you put it on the rock? There’s a good place, next to the old one. Put your name on it, large. In two hundred years they’ll want to know who to blame.",
            deed: ["You ordered a dinner on the rocks at Elephantine, for ever", { kin: 3 }],
          },
        ],
      },
      paid: {
        who: "b",
        mood: "pleased",
        text: {
          old: "The channel’s clear, Pharaoh, and it took us eleven days. It turns out that people lift faster when there’s bread at the end of it. My father still says that it was our duty. He’s bought a new net, though, and he’s the first one there in the morning.",
          extra:
            "The harbour master came to ask for his landing to be done, Pharaoh, the way that we always had. I showed him my list, and I told him what the pharaoh pays for a day, and that he could have the same price. He’s lifting them himself. We go and watch. Somebody always brings the stools.",
          love: "We didn’t know what to do with so much grain, Pharaoh, so we made beer from it. It took nine days again, and then nobody went home for another three. {a} fell in twice. There are two weddings because of it. I’m one of them. He dropped a stone on my foot.",
        },
      },
    },
  },

  // The obelisks at Deir el-Bahri, about 1470 BC: a barge as long as a street, pulled by three rows of boats.
  narrow: {
    truths: ["stone", "tired", "calf"],
    cast: {
      a: ["Captain of your barge", { f: 0 }],
      b: ["Leads the boats that pull the stone", { f: 1 }],
    },
    who: "a",
    mood: "angry",
    text: "There’s a stone barge coming straight at us, Pharaoh, down the middle. It’s got a block on it as big as a house, and thirty boats pulling it, and there isn’t room for the two of us. They’re waving at me to move over. Me! Nobody makes a pharaoh move over. If we stay where we are, then they’ll have to stop.",
    asks: [
      {
        t: "Ask them if they can stop.",
        who: "b",
        mood: { calf: "calm", other: "afraid" },
        text: {
          stone:
            "We can’t, Pharaoh! It’s got the whole river behind it! It takes from here to that palm tree to stop, and you’re in front of the palm tree! I’m very honoured to meet you, and could you please get out of the way?",
          tired:
            "We could, Pharaoh, if they had anything left. They’ve been pulling since the moon went down. If I tell them to stop now, then they won’t get it moving again, not today. Some of them are asleep. You can see it, look, that one’s rowing with his eyes shut.",
          calf: "We’re stopping, Pharaoh, as well as we can! There’s a calf in the water, between you and us. Can you see it? Its mother’s going up and down on the bank, and everybody on my side’s shouting at your captain, and he thinks that it’s about him.",
        },
      },
    ],
    decide: [
      {
        t: "Move over, onto the sand if we have to.",
        who: "a",
        mood: { calf: "calm", other: "hurt" },
        text: {
          calf: "Onto the sand, Pharaoh. I’ve got the calf. I’ve got it by the ear. Somebody take its other end. It’s kicked me. I’d like it to be known that I moved over for a cow.",
          other:
            "Onto the sand, Pharaoh. With all of them watching. There, we’re stuck. They’re going past. Good heavens, look at the size of it. They’re cheering. I didn’t expect that. I think that they’re cheering us.",
        },
        deed: ["Your barge moved over for the men who were pulling a stone", { mercy: 2, justice: 1 }],
        later: "over",
      },
      {
        t: "Stay where we are. They’ll find a way round.",
        who: "b",
        mood: "hurt",
        text: "He isn’t moving! Pull left, all of you! Left! Never mind the ropes! There, it’s gone onto the bank. It’s all right, Pharaoh, nobody’s dead. You can go past now. We’ll be here for a while.",
        deed: ["You made a stone barge run aground, to let you past", { mercy: -2, justice: -1, old: 1 }],
        later: "stay",
      },
    ],
    leave: "You’re the captain, {a}. Don’t hit it.",
    later: {
      over: {
        who: "b",
        mood: "pleased",
        text: {
          stone:
            "The stone’s up, Pharaoh, and I wanted to tell you. It went the whole way without a crack. When we were putting it on its base, somebody scratched a small barge into the bottom of it, stuck on a sandbank. You can’t see it now. Nobody ever will. But we all know that it’s there.",
          tired:
            "They still talk about it, Pharaoh. They’d been pulling since the middle of the night, and they looked up, and the pharaoh was sitting on a sandbank, and waved. Nobody’s ever waved at them before. They pulled that stone as if it was a basket. When it gets hard now, somebody says, “The pharaoh waved.”",
          calf: "She’s called Sandbank, Pharaoh, the calf. She’s nearly as big as her mother. The woman who owns her walks down to the landing whenever there’s a barge, in case it’s your captain. She’s got a cheese for him. He told her that he’d only been doing his duty, and then he asked how the calf was.",
        },
      },
      stay: {
        who: { calf: "a", other: "b" },
        mood: "hurt",
        text: {
          stone:
            "We got it off the bank after eleven days, Pharaoh, and it had cracked, right across the middle. It took two years to cut. The masons asked me what had happened, and I told them that the river was narrow. They’d already heard.",
          tired:
            "It took us six days to get it off the bank, Pharaoh, and four of them have walked away since then, good ones. I couldn’t tell them that they were wrong. The rest still pull. They don’t sing. When a big barge comes the other way, they all look at me to see what I’m going to do.",
          calf: "I’ve found out what they were shouting, Pharaoh, on that stone barge. There was a calf in the water. They weren’t shouting at me at all. We went right over it, I think. I’ve been a captain for twenty years, and I thought that it was about who had to move.",
        },
        opts: [
          {
            only: ["stone", "tired"],
            t: "I should have moved. Give them all a week’s bread from me.",
            cost: { grain: 1 },
            text: "I’ll tell them what you said, Pharaoh, and then I’ll give them the bread. I’ll do it in that order. They’ll eat the bread in a week, but they’ll be telling the other thing for years.",
            deed: [
              "You told the men on the ropes that you should have moved",
              { truth: 2, mercy: 1, bread: 1 },
            ],
          },
          {
            only: ["calf"],
            t: "Find out whose it was, and give her two.",
            cost: { gold: 1 },
            text: "I already know whose it was, Pharaoh. I went back there. I didn’t say who I was. I’ll go again, and I’ll take the two of them on board with me, and this time I’ll tell her.",
            deed: [
              "You gave a woman two calves for the one that your barge had hit",
              { justice: 2, mercy: 1 },
            ],
          },
        ],
      },
    },
  },
};
