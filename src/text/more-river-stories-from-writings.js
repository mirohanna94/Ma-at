// The last seven that happen on the river on the way home. The sources are in
// ideas/events-from-history/sixty-more.md, numbers 73 to 79. The shape is the one in from-writings.js.
export const MORE_RIVER_STORIES = {
  // The voyage to Punt, about 1470 BC: ships came home with incense trees, gold, dogs, apes and monkeys on board.
  monkey: {
    truths: ["trained", "found", "homesick"],
    cast: {
      a: ["Trader from the south", { f: 0 }],
      b: ["Looks after the ropes on your barge", { f: 1, young: true }],
    },
    who: "b",
    mood: "calm",
    text: "There’s a monkey at the top of our mast, Pharaoh. It jumped across from that trading boat when it went past. It’s holding something shiny, and it won’t come down. The trader says that it’s his monkey, and that the shiny thing isn’t his, and he’s said that three times now, without anybody asking him.",
    asks: [
      {
        t: "Whose is the shiny thing, {a}?",
        who: "a",
        mood: { trained: "afraid", other: "calm" },
        text: {
          trained:
            "I’ve never seen it before, Pharaoh. He picks things up. He’s an animal. I’ve no idea why it’s always rings. He goes in at people’s windows, and I follow behind him, telling him to stop. I don’t always say it very loudly.",
          found:
            "It isn’t mine, Pharaoh, and that’s the trouble. I found him on a boat, a small one, that was floating by itself. There wasn’t anybody in it. He had that bracelet in his hand, and he hasn’t let anybody touch it since. I’ve asked at every town.",
          homesick:
            "It’s a mirror, Pharaoh. It belonged to the girl who sold him to me. He looks into it, and I think that he thinks there’s somebody in there. He’s always climbing up things. He goes as high as he can, and he looks south.",
        },
      },
      {
        t: "Can you get it down, {b}?",
        who: "b",
        mood: "pleased",
        text: "I’ve been up there already, Pharaoh. He took my hat. But I’ve noticed that he does whatever I do. So if everybody would put something down on the deck, and then step back from it, I think that he might do it too. He won’t if you all keep laughing.",
      },
    ],
    decide: [
      {
        t: "Everybody put something down, and step back.",
        who: "b",
        mood: "pleased",
        text: {
          trained:
            "It’s worked, Pharaoh! He’s put it down, and it’s a gold ring with somebody’s name on it. And now he’s put down another one. And another. Where was he keeping them? The trader’s gone very pale. I don’t think that he’s going to ask for him back.",
          other:
            "Look, he’s coming, Pharaoh. He’s put it on the deck, next to your sandal, and he’s stepped back. He’s waiting to see what we do. He’s holding on to my finger. I think that he’d like it if somebody gave it back to him.",
        },
        deed: ["You had your whole barge put things down, to teach a monkey", { kin: 2 }],
        later: "down",
      },
      {
        t: "I’ll buy the monkey, whatever it’s holding.",
        cost: { gold: 1 },
        who: "a",
        mood: "pleased",
        text: "He’s yours, Pharaoh, with my blessing. He likes dates, and he doesn’t like singing. I should tell you that he bites priests. I don’t know what it is about them. I think that it’s the heads.",
        deed: ["You bought a monkey from a trader on the river", { wealth: 1, kin: 1 }],
        later: "bought",
      },
    ],
    leave: "I’m sure that it’ll come down when it’s hungry.",
    later: {
      down: {
        who: { trained: "scribe", other: "b" },
        mood: "calm",
        text: {
          trained:
            "We’ve found the owners of nine of those rings, Pharaoh. They live in seven different towns, and each of them had blamed a servant for it. The servants have all been given their places back. The monkey’s in the kitchen now. The cook says that he’s the only one who’s ever put back a spoon.",
          found:
            "I asked about that empty boat at every landing, Pharaoh. There was an old woman who’d lived on the river by herself, with a monkey. She died in the summer. The bracelet was hers, and nobody’s asked for it. He sleeps on my bench now, and he holds it in his hand all night.",
          homesick:
            "The trader gave him to me, Pharaoh, because he wouldn’t eat. I’ve got a cousin on the boats that go south, so I sent him home with her. She let him off where the trees begin. He went straight up the first one, and then he came down again and gave her my hat.",
        },
      },
      bought: {
        who: "scribe",
        mood: { trained: "hurt", other: "calm" },
        text: {
          trained:
            "It’s about your monkey, Pharaoh. The vizier’s seal has gone, and so have two of the priest’s rings, and my best pen. We found them all in your bed, underneath, sorted by size. I’ve told the vizier that it was the monkey. He asked me who’d trained it, and I didn’t like his tone.",
          found:
            "Your monkey’s learned to open the letter baskets, Pharaoh. He doesn’t take anything. He only looks in each of them, and then he closes it again. I think that he’s looking for somebody. He always starts with the one from the harbour.",
          homesick:
            "Your monkey’s on the roof again, Pharaoh. He sits at the south end, with the mirror. The children have put a small tree up there for him, in a pot. He took a leaf off it, and he smelled it, and then he came down and had his dinner with them. It’s the first time that he’s done that.",
        },
        opts: [
          {
            only: ["trained"],
            t: "Give them back, and let everybody count their rings.",
            text: "I’ll do it at dinner, Pharaoh, with a tray. I’ll keep the monkey next to me. If he puts something on the tray by himself, then I’ll take it as an apology.",
            deed: ["You gave back everything that your monkey had stolen", { truth: 1, justice: 1 }],
          },
        ],
      },
    },
  },

  // The Instruction of Amenemope, about 1100 BC: a ferryman shouldn't stop a traveller who has nothing.
  ferry: {
    truths: ["poor", "tired", "kind"],
    cast: {
      a: ["Has the ferry at this landing", { f: 0 }],
      b: ["Wants to cross, and can’t pay", { f: 1, old: 1 }],
    },
    who: "a",
    mood: "angry",
    text: "Are you getting on or not? You, in the plain cloak. It’s one loaf to cross, and the old woman’s holding everybody up. She hasn’t got a loaf. She never has. I tell her the same thing every week, and she just stands there with her basket and looks at the other side. I’ve got to live as well, haven’t I?",
    asks: [
      {
        t: "What’s on the other side, {b}?",
        who: "b",
        mood: { kind: "calm", other: "hurt" },
        text: {
          poor: "My daughter is, dear. She’s just had her first. I’ve made it a little shirt. I did have a loaf, but there was a child at the landing who looked as if he needed it. I thought that I’d be able to talk the ferryman round. I’m not very good at it.",
          tired:
            "The graveyard’s over there, dear. I go to see my husband on the ninth day. I used to walk round by the dyke, but the flood’s taken it, and my knees have gone as well. He’d laugh at me. He was a ferryman. He never charged anybody who was going to a grave.",
          kind: "Oh, I only go for the ride, dear. He always lets me on in the end. He shouts first, so that the others won’t all ask. Don’t tell him that I told you. He’s very proud of his shouting.",
        },
      },
      {
        t: "Do you ever let anybody across for nothing, {a}?",
        who: "a",
        mood: { kind: "calm", other: "hurt" },
        text: {
          poor: "I used to. Then they all came with nothing, and my own children had nothing. I’ve got five. The temple takes a loaf out of every four. Did you know that? You look like somebody who wouldn’t know that.",
          tired:
            "I did, until the boat needed a new bottom. I’m still paying for that. I say no to her and then I don’t sleep. I’d let her on if there was somebody who’d pay for two. I’m just saying. It’s a nice cloak, that.",
          kind: "Never. Not once. Ask anybody. What are you smiling at? I’ve got a reputation on this river, and I’d be grateful if you’d keep your voice down.",
        },
      },
    ],
    decide: [
      {
        t: "I’ll pay for her, and take an oar myself.",
        who: "b",
        mood: "pleased",
        text: "You’re holding it wrong, dear. Put your other hand on top. That’s it. You’ve got very soft hands. What is it that you do? No, don’t tell me. You can sit by me on the way back, and I’ll give you an egg.",
        deed: [
          "You rowed an old woman across the river, and she didn’t know who you were",
          { mercy: 3, kin: 1 },
        ],
        later: "rowed",
      },
      {
        t: "Do you know whose face is under this hood?",
        who: "a",
        mood: "afraid",
        text: "Pharaoh. Oh no. I shouted at you. I said that about the cloak. She can go across, she can go across every day, she can have the boat. Please get on. Please sit in the middle, it’s driest. Does anybody have a cushion?",
        deed: ["You showed your face, so that an old woman could cross the river", { justice: 1, mercy: 1 }],
        later: "hood",
      },
    ],
    leave: "I’ll take the next one.",
    later: {
      rowed: {
        who: "a",
        mood: "calm",
        text: {
          poor: "Somebody told me who it was, Pharaoh, with the oar. I’ve painted a line on the boat. If your purse is lower than the line, then you don’t pay, and if it’s higher, then you pay for two. People are quite honest about it. Her daughter’s boy’s been across eleven times already. He’s got a very small shirt.",
          tired:
            "She died last week, Pharaoh, the old lady. I took her across myself, on the ninth day, so that she’d be with him. I didn’t charge. I’ve been told since then whose hands those were on my oar. She’d told me that you had no idea how to row, but that somebody had brought you up well.",
          kind: "You’ve ruined me, Pharaoh. She’s told the whole village that I let people on for nothing. They’re all coming now. I shout as loud as I can, and they laugh, and they get in. And they’ve started leaving things in the boat. Eggs, and onions, and a chair. I’ve never had so much in my life.",
        },
      },
      hood: {
        who: { kind: "a", other: "b" },
        mood: { tired: "hurt", other: "calm" },
        text: {
          poor: "I go over every day now, Pharaoh, whether I want to or not. He sees me in the street and he runs to get the boat. I’ve told him that I’d like to stay at home sometimes. But my daughter’s glad, and the baby knows me. He says that you’ve got spies in the reeds. I said that you hadn’t. You haven’t, have you?",
          tired:
            "He takes me over every ninth day, Pharaoh, and he never says one word. He used to grumble, and I used to tell him about my husband. He’s frightened of me now. I miss the grumbling. I wondered if you could tell him that he’s allowed to.",
          kind: "I don’t shout any more, Pharaoh. I don’t dare to, in case it’s you. Every time that there’s somebody in a hood I give them the best seat. Last week I rowed a man for two hours, and he was a goat thief. And {b} says that it’s no fun now, and that she’s going to walk.",
        },
        opts: [
          {
            only: ["tired", "kind"],
            t: "By order of the pharaoh, the ferryman may shout.",
            text: "Did you write that down, Pharaoh? With the seal? Oh, that’s lovely. It’s going up on the mast. It’ll be the only ferry in Egypt where you’re shouted at by the pharaoh’s own order.",
            deed: ["You gave a ferryman a sealed order that he may shout", { kin: 2, truth: 1 }],
          },
        ],
      },
    },
  },

  // Menna's letter, about 1250 BC: a father at Thebes writes to the son who left to join a ship and never listened.
  runaway: {
    truths: ["debt", "girl", "father"],
    cast: {
      a: ["Rows at the third oar", { f: 0, young: true }],
      b: ["Scribe who’s written to every harbour", { f: 0, old: 1 }],
    },
    who: "a",
    mood: "afraid",
    text: "My lord, may I ask you something? They gave you a letter at that last harbour. It’s from my father. He’s written to all of the harbours. It says that his son was meant to be a scribe, and that he’s run away to the boats, and has anybody seen him. I’m at the third oar. I’d be very grateful if you hadn’t.",
    asks: [
      {
        t: "Why did you leave?",
        who: "a",
        mood: "hurt",
        text: {
          debt: "I owe somebody forty deben, my lord. I signed my father’s name to it. I’m very good at his hand, it’s what I was best at in school. I thought that if I rowed for four years then I could pay it before he found out.",
          girl: "There’s a girl who sells rope at the harbour in Edfu, my lord. My father said that a scribe doesn’t marry rope. So I thought that I’d stop being a scribe. I row past her twice a month. She throws me a fig. Once she threw two.",
          father: {
            any: "He read me the same book every night, my lord. It’s about how every trade is terrible except for his. The coppersmith stinks, and the farmer cries, and the rower gets eaten. So I thought that I’d go and see. I’ve never been so happy. My hands are bleeding, and it’s wonderful.",
            guarded:
              "I’d rather not say anything against him, my lord. He wanted me to have an easy life. It was a very small room, and there were a great many books in it. That’s really all that happened.",
          },
        },
      },
      {
        t: "Read me the letter.",
        who: "scribe",
        text: {
          debt: "“To my son. You were a bird who’d made a nest, and I fed you. I don’t care about the money. I found out about it in the spring, and I’ve paid it. You signed my name better than I do. Come home, and I’ll show you where you went wrong with the last stroke.”",
          girl: "“To my son. I told you not to go to sea, and you don’t listen, you’re like a donkey. Your mother has put a stool out for the rope girl, and nobody’s allowed to sit on it. I don’t know what we’re supposed to do with a stool.”",
          father:
            "“To my son. Whatever I say goes in at one ear and out at the other. I told you that the rower’s arms are pulled out of his body, and still you went. I’ve read you all the best parts. I don’t know what more a father can do.” There’s a small drawing of a boat at the bottom. He’s got the oars wrong.",
        },
      },
    ],
    decide: [
      {
        t: "I haven’t seen anybody. Row on.",
        who: "a",
        mood: "pleased",
        text: "Thank you, my lord. I’ll row twice as hard. No, they’ve told me not to do that, because then we go round in a circle. I’ll row exactly as hard as the others.",
        deed: ["You kept a young rower’s secret from his father", { mercy: 2, truth: -1 }],
        later: "kept",
      },
      {
        t: "You’ll write to him tonight, and I’ll seal it.",
        who: "a",
        mood: "hurt",
        text: "With your seal, my lord? He’ll fall off his chair. I don’t know how to begin. He always says that you start with the weather. My hands are all blisters, he’ll think that somebody else wrote it. All right. “To my father. The river is high.”",
        deed: ["You made a young rower write to his father", { kin: 3 }],
        later: "wrote",
      },
    ],
    leave: "That’s between you and him.",
    later: {
      kept: {
        who: "b",
        mood: "hurt",
        text: {
          debt: "I’m looking for my son, Pharaoh. He owed some money, and I’ve paid it, and I can’t find him to tell him so. I’ve written to every harbour. They tell me that he may have been on your barge. He’s got ink on his third finger. It doesn’t wash off. Would somebody have noticed a thing like that?",
          girl: "I’ve lost my son, Pharaoh, over a girl who sells rope. I went to see her. I meant to be angry. She’s got the best head for numbers that I’ve met in my life. I’ve offered her his desk. She says that she’ll take it when he’s home. Have you seen anybody with an oar who can spell?",
          father:
            "I’m looking for my son, Pharaoh. He’s seventeen, and he doesn’t listen. I read him all the right books. I’ve been thinking lately that I never once asked him what he thought of them. If you should see him, I’d like to know. It needn’t be a long answer.",
        },
        opts: [
          {
            t: "He’s at the third oar. Go down to the barge.",
            text: "The third oar? On which side? No, don’t tell me, I’ll find him. Is he eating? I’ve brought him his pens. I’ve been carrying them about with me. I expect that he won’t want them. I’ll just hold them.",
            deed: ["You told a father where his son was", { truth: 2, kin: 3 }],
          },
          {
            t: "He’s well, and he’s happy. That’s all I can tell you.",
            text: "Well, and happy. Thank you, Pharaoh. You’ve seen him, then. I won’t ask you where. I’ll sit by the harbour for a bit, before I go home. There are a lot of boats. I’ll wave at all of them.",
            deed: ["You told a father that his son was happy, and kept the rest", { mercy: 2, truth: 1 }],
          },
        ],
      },
      wrote: {
        who: { father: "b", other: "a" },
        mood: "pleased",
        text: {
          debt: "He wrote back, my lord. He’d paid it all, months ago. I’ve been running away from something that wasn’t there. He says that I can work it off by signing things for him, because his hand shakes now. I’m going to go home in the winter. I’d like to row until then.",
          girl: "He’s asked me to bring her to dinner, my lord. She had two stools to choose from, and she sat on the wrong one, and my mother cried. My father asked her what eleven ropes would cost, at three to a deben, and she told him before he’d finished. He’s hardly spoken to me since. He only talks to her.",
          father:
            "He wrote to me, Pharaoh, with your seal on it. It’s got nineteen mistakes. It’s about what the river looks like when it gets light. I’ve read it to my whole class. I told them that it was from an ancient book. They asked me if there was any more of it.",
        },
      },
    },
  },

  // The story of Sinuhe, about 1900 BC: he overheard something, ran, and crossed the river in a boat with no rudder.
  drifting: {
    truths: ["plot", "wrong", "brother"],
    cast: {
      a: ["Says that he’s fishing", { f: 0 }],
      b: ["Watches the water from the front of your barge", { f: 1 }],
    },
    who: "b",
    mood: "calm",
    text: "There’s a man in a boat right in front of us, Pharaoh, and he hasn’t got a rudder. He hasn’t got an oar either. He’s sitting very low, and he’s going wherever the wind’s going. I asked him if he needed help, and he said that he was fishing. I asked him where his net was, and he said that it was that kind of fishing.",
    asks: [
      {
        t: "What are you running from, {a}?",
        who: "a",
        mood: "afraid",
        text: {
          plot: "I carry the wine at a big house, Pharaoh. I was behind the door. They were saying who’d get which part of Egypt, afterwards. I didn’t wait to hear after what. I got into the first boat that I saw, and I pushed. I ought to have looked for the oar.",
          wrong:
            "I heard my master say that he’d kill me, Pharaoh. I’d been in the next room. He said, “When he comes back I’ll kill him, I’ll really do it.” I’ve worked for him for eleven years. I didn’t go in to ask him what I’d done. I’d just been out to buy his fish.",
          brother:
            "From my brother, Pharaoh. Our father died last night. I was at the window, and I heard somebody tell my brother, and he said, “Then where’s the other one? Go and find him.” He’s got the bigger friends. I got in the boat. I didn’t even see my father.",
        },
      },
      {
        t: "How long would he last, {b}, drifting like that?",
        who: "b",
        text: "He’d be all right until tonight, Pharaoh. Then the stone boats come down, and they don’t have lamps. If he went the other way, he’d end up in the marshes. People do live there. They’re mostly people who said that they were fishing.",
      },
    ],
    decide: [
      {
        t: "Come aboard. Nobody will touch you here.",
        who: "a",
        mood: "calm",
        text: "On your barge, Pharaoh? With my feet like this? I don’t know what to say. I haven’t told you which house it was. I will. I’d just like to sit down first, on something that’s going in one direction.",
        deed: ["You took a man who was running away onto your barge", { mercy: 3 }],
        later: "aboard",
      },
      {
        t: "Give him a rudder and an oar, and ask him nothing.",
        who: "a",
        mood: "pleased",
        text: "An oar! Thank you, Pharaoh. You could have asked me my name, and I noticed that you didn’t. I’ll go as far as this takes me. If anybody comes and asks, you haven’t seen me. Or say that I was fishing.",
        deed: ["You gave a man who was running away an oar, and let him go", { mercy: 2, truth: -1 }],
        later: "oar",
      },
    ],
    leave: "Steer round him, {b}.",
    later: {
      aboard: {
        who: { plot: "eyes", other: "a" },
        mood: "calm",
        text: {
          plot: "The man from the boat told me which house it was, Pharaoh, and I’ve been listening to it since then. It was real. There were five of them, and they’d got as far as the maps. They’d shared you out quite fairly. They’ve been dealt with, quietly. He’s asked if he could have work somewhere without doors.",
          wrong:
            "I went back, Pharaoh, with your man standing next to me. My master cried. He’d been talking about a duck. It kept coming into the kitchen, and he’d said that when it came back he’d kill it. He’d had the river searched for me. He never did kill the duck. It’s called by my name now.",
          brother:
            "I went home, Pharaoh, because you’d given me somebody to go with. My brother was at the door. He’d been looking for me for nine days. He hadn’t let them close the coffin. He said, “I told them to find you, he’s your father too.” I’d been under a bush while he was saying it.",
        },
      },
      oar: {
        who: { plot: "eyes", other: "b" },
        mood: { plot: "hurt", other: "calm" },
        text: {
          plot: "Do you remember a man with no rudder, Pharaoh, who said that he was fishing? He carried the wine at a house that I’ve been watching. I think that he’d heard something there, about you, and I’d very much like to know what. He’s in Canaan by now. He’s sent you a piece of a broken pot, with writing on it. It says, “Look behind the wine.”",
          wrong:
            "There was a man at the landing, Pharaoh, asking everybody about a boat with no rudder. He’s lost his servant. He was nearly in tears. He said that all he’d ever threatened was a duck. I didn’t know if I ought to tell him. I said that I’d ask you.",
          brother:
            "Somebody’s been asking about a boat, Pharaoh, all the way up the river. He’s got a coffin with him that he won’t have closed. He says that it’s his father, and that his brother has to see him first. I’d thought that we were helping somebody to get away from a murderer.",
        },
        opts: [
          {
            only: ["wrong", "brother"],
            t: "Tell him that he went south, with my oar.",
            text: "I told him already, Pharaoh. I’m sorry. I couldn’t look at his face. He went off so fast that he nearly forgot to sit down. If anybody can find a man who can’t steer, then I think that it’ll be him.",
            deed: ["You helped somebody to find the man who’d run from him", { truth: 2, kin: 2 }],
          },
          {
            only: ["plot"],
            t: "Then look behind the wine.",
            text: "I did, Pharaoh, before I came up here. It’s a door. There’s a room, with five chairs and a map. They’ve been in a hurry, and there’s still a lamp burning. So we know which house it is now, and they know that we know. It’ll be quieter for a while.",
            deed: ["You found the room where your enemies used to meet", { soldiers: 1, truth: 1 }],
          },
        ],
      },
    },
  },

  // Calendars of lucky and unlucky days, about 1250 BC: on some days it was forbidden to set out on a journey.
  badday: {
    truths: ["day", "hull", "wife"],
    cast: {
      a: ["Pilot of your barge", { f: 0 }],
      b: ["Looks after the hull", { f: 1 }],
    },
    who: "a",
    mood: "afraid",
    text: "I can’t untie her today, Pharaoh. It’s a bad day. It’s in the calendar, in red, all three parts of it: morning, middle and evening. It says not to go out on any road or any water. We could stay here at the landing, and set off as soon as it’s light tomorrow. I know that they’re expecting you.",
    asks: [
      {
        t: "You’ve sailed on red days before, {a}. What’s different?",
        who: "a",
        mood: { day: "calm", other: "afraid" },
        text: {
          day: "I haven’t, Pharaoh. Look in my book. I’ve been ill on every one of them for thirty years. My father went out on a red day, to fetch somebody’s hat. It was a flat calm. They found the hat.",
          hull: {
            any: "Nothing’s different, Pharaoh. It’s just the day. I’d rather talk about it somewhere else, when there aren’t so many people listening. It’s a good boat. I wouldn’t want anybody to think that it wasn’t.",
          },
          wife: "It’s my wife, Pharaoh. She’s having it today, or tonight. The house is just up there, the one with the blue door. We’ve lost two. I didn’t want to ask you for a day. So I looked in the calendar, and there it was, in red. I was so pleased.",
        },
      },
      {
        t: "Is there anything wrong with her, {b}?",
        who: "b",
        text: {
          hull: "There’s a crack, Pharaoh, below the water, as long as my arm. I found it this morning. I told him, and he said that he’d see to it without frightening anybody. If you give me until tonight, and some pitch, then I can close it. I’d sooner not do it while we’re moving.",
          other:
            "With the boat, Pharaoh? No. She’s as tight as a drum. I went over her this morning. I don’t know anything about days. I only know that when he says that it’s a bad one, I get to sleep in the afternoon.",
        },
      },
    ],
    decide: [
      {
        t: "Then we’ll stay. One day won’t hurt us.",
        who: "a",
        mood: "pleased",
        text: "Thank you, Pharaoh. I’ll tell the men. There’s a good place for swimming. I know that it says not to go on the water, but I don’t think that it minds if you’re in it.",
        deed: ["You stayed at the landing on an unlucky day", { gods: 2, mercy: 1 }],
        later: "stayed",
      },
      {
        t: "Untie her. We’re expected tonight.",
        who: "a",
        mood: "hurt",
        text: "Yes, Pharaoh. Untie her! You all heard it, I said that it was a bad day, and the pharaoh’s said that it isn’t. I’ve got my hand on the wood. I’d like everybody else to put a hand on some wood.",
        deed: ["You sailed on an unlucky day", { gods: -2 }],
        later: "sailed",
      },
    ],
    leave: "I leave it to you two. You know the river.",
    later: {
      stayed: {
        who: { hull: "b", other: "a" },
        mood: "pleased",
        text: {
          day: "A dust storm came down the river that afternoon, Pharaoh, do you remember? We were all asleep under the trees. Two boats went over at the bend. I’ve never said that I told you so to a pharaoh, and I’m not going to start. I’ve only brought you a calendar.",
          hull: "I kept the piece that I cut out of her, Pharaoh, when we stayed that day. Look, you can put your hand right through it. We’d have got about as far as the deep part. He never told you about it, did he? He told you that it was an unlucky day. I suppose that it would have been.",
          wife: "It’s a girl, Pharaoh. She was born that night, while you were all asleep on the barge, and she’s loud, and she’s fat. We’ve named her after the day. It isn’t in the calendar. We’ve called her Not Today. My wife wanted something prettier, but nobody would call her anything else.",
        },
      },
      sailed: {
        who: { hull: "b", other: "a" },
        mood: "hurt",
        text: {
          day: "The men have asked me to say something, Pharaoh. Since the red day we’ve had two broken oars, and the cook’s been bitten by a goose. I’ve told them that it might have happened anyway. They said, “Yes, but it happened after.” They’d like the priest to come and wash the boat.",
          hull: "We’ve lost the barge’s whole left side, Pharaoh. There was a crack in her. I closed it that day with my own cloak while we were moving, and I stood in the water up to here and held it, and nobody up there knew. It didn’t last. It’ll take us until the flood to mend her. He should have just told you.",
          wife: "I had a son, Pharaoh. I got home four days later, and they told me about him. My wife’s well. He’d lived until the evening. She said that he had my ears. I’m not saying that it would have been different. I’d only have liked to see the ears.",
        },
        opts: [
          {
            only: ["wife"],
            t: "I didn’t know. You should have been there, and I’m sorry.",
            text: "I ought to have said, Pharaoh. I had it all ready to say, and then I talked about a calendar. I’m going to tell the young ones that. If it’s your wife, then say that it’s your wife.",
            deed: ["You told your pilot that he should have been at home", { mercy: 3, truth: 2 }],
          },
          {
            only: ["day", "hull"],
            t: "Next time that you say no, I’ll ask why, and listen.",
            text: "That’s all that anybody wants, Pharaoh. I’ll tell the others. We’ll work out something short that we can shout, for when there’s no time to explain it.",
            deed: ["You promised your crew that you’d listen when they said no", { truth: 2, kin: 1 }],
          },
        ],
      },
    },
  },

  // Tomb of Ankhmahor, about 2350 BC: herdsmen point at the water and say the words that make a crocodile blind.
  words: {
    truths: ["works", "mistake", "deaf"],
    cast: {
      a: ["Says the words for the crocodile", { f: 0, old: 1 }],
      b: ["Has thirty cows in the water", { f: 1 }],
    },
    who: "b",
    mood: "afraid",
    text: "Could you be quiet, please? All of you? I’m sorry, Pharaoh. My cows are halfway over, and there’s a crocodile, and {a}’s got to say the words that make it blind. That’s him at the front, with his finger out. He mustn’t be interrupted. There’s one calf that’s fallen behind the rest.",
    asks: [
      {
        t: "Do the words work, {a}?",
        who: "a",
        mood: "calm",
        text: {
          works:
            "I’m still here, Pharaoh, and so are the cows. I’ve been pointing at that river for sixty years. I’ve lost two, and both times I had a cold. Excuse me. “You in the water, you’ve got no eyes, you’ve got no eyes.” You have to say it as if you were sorry for him.",
          mistake:
            "There’s a mistake in them, Pharaoh. My uncle taught them to me when I was six, and he had no teeth. I’ve never known if it’s “go blind” or “go behind”. I’ve said it both ways. I’ve never liked to tell the owners. Watch that calf.",
          deaf: "You’ll have to speak up, Pharaoh! I don’t hear very well! The words? I don’t know. I say them, and I keep my eye on him, and if he moves then I hit him with this pole! It’s mostly the pole! Don’t tell {b}!",
        },
      },
    ],
    decide: [
      {
        t: "Oars out of the water. Nobody makes a sound.",
        who: "a",
        mood: "pleased",
        text: "That’s the last of them. There’s the calf, look, she’s up. He’s gone back down. You can all breathe out now, Pharaoh. I’ve never had sixty people hold their breath for me before. I think that it frightened him more than I did.",
        deed: [
          "You kept your whole barge silent while a herd crossed the river",
          { kin: 1, gods: 1, bread: 1 },
        ],
        later: "quiet",
      },
      {
        t: "Archers, shoot that crocodile.",
        who: "b",
        mood: "hurt",
        text: "No! You’ve frightened them! They’re turning round! Get the calf, somebody, get the calf! Oh, he’s gone, he’s gone under. They’re all over the place. It’s all right. It’s all right, I can count twenty-nine.",
        deed: ["Your archers shot at a crocodile, and frightened the herd", { soldiers: 1, bread: -1 }],
        later: "shot",
      },
    ],
    leave: "We’ll wait here until they’re over.",
    later: {
      quiet: {
        who: "a",
        mood: "calm",
        text: {
          works:
            "I’m getting too old to stand up in a boat, Pharaoh. I’ve come to ask if there’s a child in this house who’d like to have the words. It’s got to be somebody who can be sorry for a crocodile. The ones in my village only want to hit it. I’ve asked them all.",
          mistake:
            "I’ve found out about the mistake, Pharaoh. I met a priest who had it written down. It’s neither of them. It’s “go to bed”. I’ve been telling that crocodile the wrong thing for sixty years, and he’s been too polite to say so. I tried it last week, and he yawned.",
          deaf: "They’ve made me teach it, Pharaoh! I’ve got nine pupils! They all stand there with their fingers out, and they say it so beautifully, and I’ve told them about the pole! {b} knows now as well! She says that she’s always known, and that she only liked the words!",
        },
        opts: [
          {
            only: ["works"],
            t: "Teach them to me. I’ll pass them on.",
            text: "To you, Pharaoh? Put your finger out. No, softer. You’re giving him an order. You’ve got to say it as if he’d asked you for something and you hadn’t got it. Yes. Like that. You’ve said that before to somebody, I think.",
            deed: ["You learned the words that make a crocodile blind", { gods: 2, kin: 1 }],
          },
        ],
      },
      shot: {
        who: { deaf: "a", other: "b" },
        mood: { deaf: "calm", other: "hurt" },
        text: {
          works:
            "{a} won’t stand in the boat any more, Pharaoh. He says that nobody will believe in it now, after the archers. We had two calves taken last month. I’ve hired a man with a bow, and he’s shot my dog. I’d like you to come and be quiet for him again, if you ever had an hour.",
          mistake:
            "The one that your archers hit had a big scar, Pharaoh, and he was old, and he hardly ever took anything. There’s a young one there now. He’s very quick. {a} says that he’d got used to the old one. He’d been telling it the wrong words for years, and it had never held that against him.",
          deaf: "I’ve still got your arrow, Pharaoh! It went through my hat! I never heard a thing! I turned round and the cows were going the wrong way, and I thought that I’d said it backwards! {b} got them all back! She’s called the calf Archer!",
        },
        opts: [
          {
            only: ["works", "mistake"],
            t: "I’ll send word to every boat to be quiet at that crossing.",
            text: "He’ll like that, Pharaoh. I’ll tell him that it was you. He’ll put his good shirt on. It isn’t only for the crocodile, you know. My mother’s cows used to stop on the bank and wait for him to start.",
            deed: ["You ordered every boat to be quiet at a cattle crossing", { kin: 2, bread: 1 }],
          },
        ],
      },
    },
  },

  // Sabni's tomb at Aswan, about 2250 BC: he fetched the body of his father home from Nubia, and traded it for nothing.
  coffin: {
    truths: ["promise", "blame", "wrong"],
    cast: {
      a: ["Rowing a coffin home by himself", { f: 0 }],
      b: ["Has rowed on your barge for thirty years", { f: 0, old: 1 }],
    },
    who: "b",
    mood: "hurt",
    text: "There’s a man ahead of us, Pharaoh, rowing against the wind with a coffin in his boat. We offered him a rope, and he won’t have one. He says that he promised to do it himself. It’s his father. He died in the south, a long time ago, on a journey for the palace. I knew the old man. I’d like to slow down, if we may.",
    asks: [
      {
        t: "How far have you brought him, {a}?",
        who: "a",
        mood: { blame: "angry", other: "calm" },
        text: {
          promise:
            "It’s been fifty-one days, Pharaoh. He went to fetch incense, and he had a fever. The people there had buried him very decently, under a tree. I took them oil and cloth to say thank you. He’d told my mother that he’d be home for the harvest. So I said that I’d bring him. It’s only four more days.",
          blame: {
            any: "Further than he should ever have been sent, Pharaoh. He was sixty. He’d asked if somebody younger could go. I’ve got the answer here, with the palace seal on it. It says, “The incense is needed.” I’d like to know what for. I’ve had fifty-one days to think about it.",
            guarded:
              "From Nubia, Pharaoh. I’d rather not say any more. I’m tired, and it’s your seal on the letter that sent him, or your father’s, I can’t tell them apart. I’d just like to go past, please.",
          },
          wrong:
            "Fifty-one days, Pharaoh. Can I ask you something? I’ve been wanting to ask somebody. They gave me a coffin, and they said that it was him. And I looked. It’s been eleven years. I don’t think that it’s him. He was taller. I’ve told my mother that I’m bringing him home.",
        },
      },
      {
        t: "What was he like, {b}?",
        who: "b",
        mood: "calm",
        text: "He sang flat, Pharaoh. He sat in front of me for nine years, and he sang every day, and it was never once the right note. When he got sent south, we said, now we’ll have some peace. I’d give my arm to hear it. I’ve got his bench. I’ve never told anybody whose it was.",
      },
    ],
    decide: [
      {
        t: "We’ll row beside him, slowly, all the way.",
        who: "a",
        mood: "hurt",
        text: "You don’t have to do that, Pharaoh. You’ll be days late. All right. If you’re there on that side, then you’re keeping the wind off me. I’m not going to say that that’s a tow. What are they singing? That’s his song. Who told them?",
        deed: ["Your barge rowed slowly beside a man who was taking his father home", { mercy: 3, kin: 2 }],
        later: "beside",
      },
      {
        t: "Send something for the grave, and let him go on.",
        cost: { gold: 1 },
        who: "a",
        mood: "calm",
        text: "Gold, Pharaoh. Yes. Thank you. I’ll put it in with him. No, I’ll give it to my mother. She waited for eleven years, and he’ll have enough in there. She’ll ask me what you looked like. I’ll say that you stopped.",
        deed: [
          "You sent gold for the grave of a man who’d died on a journey for the palace",
          { mercy: 1, wealth: 1, gods: 1 },
        ],
        later: "gift",
      },
    ],
    leave: "Let him go past. Heads down, everybody.",
    later: {
      beside: {
        who: "a",
        mood: "calm",
        text: {
          promise:
            "We’ve buried him, Pharaoh. We kept a place for you at the front, and nobody sat in it, but they all knew whose it was. My mother’s planted something there. She said to him, “You’re late.” And then she told him about the pharaoh’s barge, going along at the speed of my arms.",
          blame:
            "I’ve buried him, Pharaoh. I’d meant to put that letter on his grave, with the seal on it, where people could read it. I was going to do that. But you’d rowed beside me for four days, and you hadn’t made a speech. So I’ve brought it back to you. I think that you should keep it. Read it before you send anybody.",
          wrong:
            "It wasn’t him, Pharaoh. My mother knew as soon as she saw the hands. She looked for a while, and then she said, “Well, he’s come a long way, and he’s somebody’s.” So he’s in our tomb. We bring him bread. And she’s got it into her head that somebody down there’s doing the same for ours.",
        },
      },
      gift: {
        who: { wrong: "b", other: "a" },
        mood: "calm",
        text: {
          promise:
            "The burial’s done, Pharaoh, and there was some of your gold left, so my mother’s had a bench made, by the river, where the boats go past. It says his name, and it says that anybody who’s tired may sit there. There was a man on it yesterday, singing. He was terribly flat.",
          blame:
            "I’ve brought your gold back, Pharaoh. It was well meant, and my mother’s thanked you for it. But I kept thinking that that was the price. I’d have liked it better if somebody had told me what the incense was for.",
          wrong:
            "I went to the burial, Pharaoh. I’d rowed with him for nine years. I saw the coffin before they closed it, and that isn’t him. He had a finger missing, on the left hand. The son saw me look. He shook his head at me, because his mother was standing there, and she was smiling. So I sang.",
        },
        opts: [
          {
            only: ["blame"],
            t: "It was for a feast. It wasn’t worth him.",
            text: "For a feast. No, it wasn’t. Thank you, Pharaoh. I thought that I’d be angrier when I knew. I’ll keep the gold after all, if that’s all right. I’ll have it written on the wall that you said so.",
            deed: [
              "You told a son that what his father had died for wasn’t worth it",
              { truth: 3, mercy: 1 },
            ],
          },
          {
            only: ["wrong"],
            t: "Send somebody south, to look for the right one.",
            cost: { gold: 1 },
            text: "I’ll go, Pharaoh. I know the hand. And I know what he used to sing, and if there’s anybody down there who was with him at the end, then they’ll remember it. Nobody could forget it. I’ll be back by the flood.",
            deed: ["You sent an old rower south to find his friend’s grave", { kin: 3, mercy: 1 }],
          },
        ],
      },
    },
  },
};
