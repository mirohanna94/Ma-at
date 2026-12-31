// More trials that begin from something real and written down, in the same shape as from-writings.js, which explains it.
// What each one rests on is in ideas/events-from-history/sixty-more.md. The people and what they say are made up.

export const TRIAL_STORIES = {
  // Papyrus Berlin 9010, about 2300 BC: a man must bring three witnesses who will swear, or he loses.
  witnesses: {
    truths: ["honest", "forged", "debt"],
    cast: {
      a: ["Says that he was left a house to look after", { f: 0 }],
      b: ["The dead man’s daughter", { f: 1 }],
      c: ["The third witness", { f: 0, old: 1 }],
    },
    who: "scribe",
    text: "This is about a dead man’s house, Pharaoh. {a} has a paper which says that he’s to look after it until the children are grown. {b} is the eldest, and she says that her father never wrote it. The old rule is that he must bring three people who’ll swear to the paper. Two have sworn. The third came with them, and now he won’t open his mouth.",
    asks: [
      {
        t: "Why would her father choose you, {a}?",
        who: "a",
        mood: { any: "hurt", timid: "afraid" },
        text: {
          honest: {
            any: "Because I told him the truth about his brother, Pharaoh, and nobody else would. His brother would have sold the house within a year. He asked me to keep it from him, and to say nothing about the reason to the girl, and I’ve kept to that even though she’s called me a thief for it.",
            guarded:
              "I’d rather not say, my lord, with her standing there. He had his reasons, and they were about his own family. I promised him that she wouldn’t hear it from me. I didn’t think then that I’d be asked by you.",
          },
          forged: {
            any: "We were like brothers, Pharaoh. Anybody will tell you so. He’d no head for business, and he knew that I had, so what could be more natural? I’ve already had some offers for the house, as it happens, and they’re very good ones.",
            timid:
              "He just did, my lord. He was ill at the time. I think that he may have been a little confused, but it’s written down, and I’ve got it here, and two people have sworn to it. I don’t see what else I can bring you.",
          },
          debt: {
            any: "Because he owed me for four years’ grain, Pharaoh, and he couldn’t pay it. This was how he meant to settle it. I didn’t want to say that in front of his daughter. I thought that she might as well go on thinking well of him.",
            guarded:
              "There was some money between us, my lord. It isn’t in the paper. I should have had it put in, and I see that now. I didn’t want people to say that I’d taken a house from a dying man.",
          },
        },
      },
      {
        t: "What makes you doubt the paper, {b}?",
        who: "b",
        mood: "hurt",
        text: {
          honest:
            "He never told me about it, Pharaoh. He told me everything else. He told me where to find the good lamp, and which of the hens was sick. I sat with him for eleven days, and he never once said that he’d given the house to somebody. Why wouldn’t he have told me?",
          forged:
            "The date, Pharaoh. It says that he signed it on the third day of the harvest feast. He couldn’t hold a cup by then, because I was holding it for him. I’ve told that to everybody, and they say that a daughter would say so.",
          debt: "He was ashamed of something, Pharaoh, and I don’t know what it was. He used to stop talking when I came in with the bread. I don’t think that he’d have given our house away. But I do think that there was something he was going to tell me, and that he left it too late.",
        },
      },
      {
        t: "I’ll speak to the third witness alone.",
        who: "c",
        mood: "afraid",
        text: {
          honest:
            "I saw him sign it, Pharaoh, and I’ll swear to that. But the girl will ask me why he did it, and I know why. Her uncle’s in the hall. He’s my neighbour, and he has four large sons. That’s all that it is. I’m seventy, and I’d hoped to be left in peace.",
          forged:
            "The other two are his cousins, Pharaoh. He gave me a kid goat last week, and I thought that he was being friendly. I’ve known that girl since she was born. I’ve eaten the goat, too, or I’d have given it back, and I’ve been trying to think what I ought to do.",
          debt: "I can swear that he signed it, Pharaoh. What I can’t swear is that he read it. He asked if it was the paper about the grain, and he was told that it was. So he signed. I don’t know if anybody was lying to him. I think that they may each have meant something different.",
        },
      },
    ],
    decide: [
      {
        t: "Two will do. The house is his to look after.",
        who: "b",
        mood: "hurt",
        text: "Then I’ll need until the evening, Pharaoh, to get my brothers’ things. No, I know that he hasn’t said that we have to go. I’d just rather not be there on the day when he does.",
        deed: ["You let two witnesses do where the rule asks for three", { old: -2, wealth: 1 }],
        later: "his",
      },
      {
        t: "The rule says three. Without the third, he loses.",
        who: "a",
        mood: "hurt",
        text: "Then I’ve lost it because one old man wouldn’t speak, Pharaoh. I’ll give her the key today. I’d ask only that somebody writes down that I had two, because I’ll have to walk home through the whole of our street.",
        deed: ["You held to the rule of three witnesses", { old: 2, justice: 1 }],
        later: "hers",
      },
      {
        t: "He keeps the accounts and she keeps the key, until I send for you.",
        who: "scribe",
        text: "I’ll draw it up in two copies, Pharaoh. She has asked for hers to be read out to her slowly, and he has asked for the same, and they’re standing at opposite ends of the room while they wait. I believe that it might work.",
        deed: ["You made two people share the care of a house", { justice: 2, kin: 1 }],
        later: "both",
      },
    ],
    blame: [
      {
        t: "{a}, you made up that paper. You’ll pay for it.",
        who: "a",
        mood: { forged: "afraid", other: "hurt" },
        text: {
          forged:
            "I might have helped him with the wording, Pharaoh. He’d have wanted, no. No, he wouldn’t. How did you know? It was the date, wasn’t it? I thought about the date afterwards.",
          other:
            "I didn’t, Pharaoh. He signed it. You can punish me, and I can’t stop you, but I won’t say that I made it up, not even to make it shorter.",
        },
        deed: ["You punished a man for a paper that you didn’t believe", { justice: 2 }],
        later: "forger",
      },
      {
        t: "{c}, you know something, and you hid it from this court.",
        who: "c",
        mood: "afraid",
        text: "I did, Pharaoh. I’m seventy, and I’ve kept out of trouble the whole time, and look where I’ve ended up. I’ll take what’s coming. I’d only ask you to do it here, and not in my own street.",
        deed: ["You punished a witness who wouldn’t speak", { truth: 2, mercy: -1 }],
        later: "silent",
      },
    ],
    later: {
      forger: {
        who: { forged: "b", other: "c" },
        mood: { forged: "calm", other: "hurt" },
        text: {
          honest:
            "I’ve come to say what I should have said then, Pharaoh. The paper was real. I saw him sign it. It was to keep the house away from the girl’s uncle, and since you punished the one man who could have stopped him, he’s moved in. He’s sold the good lamp already.",
          forged:
            "We’re all at home, Pharaoh, and the house is ours. He’s had to pay us for four years. My little brothers have learned to read, and it was the first thing that they wanted to read, that paper. They found two spelling mistakes. My father could spell.",
          debt: "He really had signed it, Pharaoh. I was there. He owed that man for four years’ grain. So the man lost his grain and his good name as well, and he’d kept quiet about the debt to spare the girl. I told her last week. She’s gone round to his house with a sack on her back.",
        },
        opts: [
          {
            only: ["honest"],
            t: "Then the paper stands, and the uncle goes tonight.",
            text: "He’s got four sons, Pharaoh, so send somebody large. I’ll walk in front and show them the door. No, I will. I’ve been looking at that door from behind my curtain for long enough.",
            deed: ["You believed a true paper at last, and saved a family’s house", { truth: 2, justice: 2 }],
          },
        ],
      },
      silent: {
        who: "c",
        mood: "calm",
        text: {
          honest:
            "I told them all in the end, Pharaoh, after you’d punished me, because I’d got nothing left to be careful of. I said that the paper was true, and I said why, with the uncle standing there. He’s spat at my door. The girl brings me an egg every morning. I’d been afraid of the wrong thing.",
          forged:
            "I said it in the street, Pharaoh, on the day when I could walk again. I said that I’d eaten the man’s goat, and that his paper was a lie. The children threw melon skins at him. I’m not saying that I enjoyed it. I’ve just never been cheered before, and I’m seventy.",
          debt: "I got the two of them to sit down at my table, Pharaoh, since I couldn’t get out much. I told them what I’d seen. He’d signed for the grain, and he hadn’t known that it was for the house. They’ve settled it. She pays in bread. It took them about as long as a pot of lentils.",
        },
      },
      his: {
        who: { honest: "b", other: "c" },
        mood: { honest: "calm", other: "hurt" },
        text: {
          honest:
            "It’s been a hard thing to come and say this, Pharaoh. My uncle came in the spring with a buyer and a rope to measure the rooms, and {a} stood in the doorway and wouldn’t let him in. He was hit for it. So then he had to tell me why my father had chosen him, and that he’d promised not to. I’d been spitting when he went past.",
          forged:
            "He’s sold the house, Pharaoh, and the children are with me. I’m the one who wouldn’t speak. I’ve got four of them in two rooms, and the youngest asks me every night whether it’s true that I knew. I’d like to swear now, if it isn’t too late to.",
          debt: "{a} has been good to them, Pharaoh, in his way. He mended the roof. But he’s told {b} what her father owed, every bit of it, and he writes down each loaf that they eat against the sum. She’s fifteen. She knows the figure by heart, and it goes up.",
        },
        opts: [
          {
            only: ["forged"],
            t: "It isn’t too late. Swear, and they’ll have the house back.",
            text: "I’ve said it to the scribe already, Pharaoh, on the way in, in case my heart failed me. There. I’ll go and tell them. The youngest will want to know if I have to go to prison, and I said that I’d ask you.",
            deed: ["You took a stolen house back for four children", { justice: 3, kin: 2 }],
          },
          {
            only: ["debt"],
            t: "The mended roof pays for the bread. Close that list.",
            text: "I’ll tell him so in your words, Pharaoh. I think that he may even be glad of it. He’s not a cruel man. He once lent something and didn’t get it back, and he’s never been able to stop counting since.",
            deed: ["You stopped a man from charging orphans for their bread", { mercy: 2, bread: 1 }],
          },
        ],
      },
      hers: {
        who: { forged: "b", other: "a" },
        mood: { forged: "calm", other: "hurt" },
        text: {
          honest:
            "I gave her the key, Pharaoh, as you ordered. Her uncle had it from her within a month. He told her that he’d keep it safe. They’re living in the shed now, she and her brothers, and he’s let the house to a rope-maker. I had promised her father that I wouldn’t tell her why he’d been afraid of that. I’ve broken the promise. It was a stupid one.",
          forged:
            "We’re all still there, Pharaoh, and I’ve learned to read. I wanted to read that paper for myself. It took me until the harvest, and then I found that he’d spelled my father’s name wrong. It had been lying there on the table in front of everybody, and nobody had looked at it but the people who knew what it said.",
          debt: "She’s come to my door, Pharaoh, with a basket of grain. She said that she’d found the tally sticks under her father’s bed, and that it was four years’ worth, and that she’d like to begin. I hadn’t asked her for it. I didn’t know what to say, so I asked her in, and now she comes on every market day.",
        },
        opts: [
          {
            only: ["honest"],
            t: "Then her uncle will leave today, and you’ll have the paper back.",
            text: "I don’t need the paper any more, Pharaoh. She’s asked me herself. She said that if her father could trust me with something as unpleasant as that, then she supposed that she could. I’d like the Medjay to come with me, though, because of the sons.",
            deed: ["You put an uncle out of the house that he’d taken", { justice: 3, kin: 1 }],
          },
        ],
      },
      both: {
        who: "scribe",
        mood: "calm",
        text: {
          honest:
            "I sent for them as you asked, Pharaoh, and they came in by the same door. {a} has kept the accounts to the last onion, and {b} hasn’t let her uncle past the step. Neither of them could have held it alone. They’ve asked if the arrangement may go on, and they had plainly talked about who should be the one to ask.",
          forged:
            "I sent for them both, Pharaoh, but {a} has gone. The accounts had to be read aloud to her every month, and she kept on asking questions, and after the second month he found that he had business in the south. She sent me the key and asked who it belonged to now. I’ve sent it back to her.",
          debt: "I sent for them, Pharaoh. He’s found nothing wrong with her housekeeping, and she’s found an old debt in his accounts, and it was her own father’s. They’ve worked out between them how it’s to be paid. I was only there to hold the ink, and I don’t think that they noticed when I left.",
        },
      },
    },
  },

  // The case of Mose, about 1260 BC: the registers had been changed, and neighbours swore to what they remembered.
  registers: {
    truths: ["clerk", "family", "father"],
    named: { other: { f: 0 } }, // he’s only talked about
    cast: {
      a: ["Farms land that isn’t in the book", { f: 0 }],
      b: ["Has farmed next to him all her life", { f: 1, old: 1 }],
      c: ["Keeps the land book", { f: 0 }],
    },
    who: "a",
    mood: "hurt",
    text: "My family has farmed eleven fields by the canal for five generations, Pharaoh, and we’ve paid the tax on them. This spring I went to put my son’s name in the land book beside mine, and mine wasn’t there. Nor was my mother’s. The book says that the land belongs to somebody called {other}. I’ve never met him. He’s sent men to tell us to be out by the harvest.",
    asks: [
      {
        t: "Bring the man who keeps the book.",
        who: "c",
        mood: "afraid",
        text: {
          clerk:
            "It’s all in order, Pharaoh, as you can see. The page is very clean. I had to copy it out again last year, because of the damp. {other} is a cousin of my wife’s, now that you mention it. It’s quite a common name, and I didn’t think that it was worth pointing out.",
          family:
            "The page is an old one, Pharaoh, and I haven’t touched it. It was changed in his grandmother’s time. There’s a note at the side that says she’d sold the land, and there’s her mark. I showed it to him in the spring, and he told me that I was lying.",
          father:
            "I’d hoped that you wouldn’t ask for the page, Pharaoh. There’s a seal on it. It says that the land was taken from them and given to {other} for his service, and that nobody was to be told. It’s your father’s seal. I thought that I’d better leave it to you to say so.",
        },
      },
      {
        t: "You live next to him, {b}. Whose land is it?",
        who: "b",
        mood: { any: "calm", timid: "afraid" },
        text: {
          clerk: {
            any: "His, Pharaoh, and his mother’s before that, and I could tell you what they grew on it in every year since I was married. I’ve seen the tax man take away their grain. Did the book think that he was doing it for the exercise?",
          },
          family: {
            any: "They farm it, Pharaoh. But my mother used to say that his grandmother had sold it in the hungry year, and then went on farming it because nobody came. I never told him. He was so proud of those five generations, and he kept on telling my children about them.",
            guarded:
              "They farm it, my lord. I did hear something, once, but it was a long time ago and everybody who knew about it is dead. I shouldn’t like to be the one to say. He’s been a good neighbour.",
          },
          father: {
            any: "Theirs, Pharaoh, until a man came with soldiers when I was a girl, and looked at it, and went away again. We were told not to talk about it. So we didn’t, and after a few years there didn’t seem to be anything to talk about.",
            timid:
              "I was told not to say, my lord. No, not by him. It was a long time ago, by somebody from the palace, and I don’t know if it still counts. Would you be able to find out for me whether it still counts?",
          },
        },
      },
      {
        t: "Have you got any papers of your own?",
        who: "a",
        text: {
          clerk:
            "I’ve got nineteen tax receipts, Pharaoh, and every one of them has my name on it. My mother kept them in the bread oven after it cracked. If I don’t own the land, then I’d like to know who’s been paying for it, and I’d like him to thank me.",
          family:
            "Only the receipts, Pharaoh, and they start with my mother. I did look for something older. There was a bundle that my grandmother had tied up, and she’d written on the outside of it that we weren’t to open it until we had to. I haven’t opened it. I’ve got it here.",
          father:
            "I had one, Pharaoh, with a big seal on it, and I can’t read. I’ve always kept it on the wall because it looked so fine. I asked the priest to read it to me once. He went very quiet, and told me that it was a blessing, and that I ought to put it somewhere dry.",
        },
      },
    ],
    decide: [
      {
        t: "The land is his. Write his name back in, and his son’s.",
        who: "a",
        mood: "pleased",
        text: "And my mother’s, Pharaoh? She’s dead, but I’d like her to be in it. I’ll stand here while he does it, if nobody minds. I want to tell her what the ink looked like.",
        deed: ["You believed the neighbours and not the book", { justice: 2, bread: 1 }],
        later: "restored",
      },
      {
        t: "The book decides. {other} may have his fields.",
        who: "b",
        mood: "hurt",
        text: "Then I’ll have to go and see what it says about me, Pharaoh. I’ve never looked. I’ve lived there for sixty-one years, and I thought that this was how you could tell.",
        deed: ["You believed a land book and not the people who live there", { old: 1, justice: -2 }],
        later: "lost",
      },
      {
        t: "Read the whole book out, in every village, and let people answer it.",
        cost: { gold: 2 },
        who: "c",
        mood: "afraid",
        text: "The whole of it, Pharaoh? In front of the people who are in it? It’s never been done. There are four thousand names. I’ll need a good many scribes, and I think that I shall need somebody to stand next to me.",
        deed: [
          "You had the land book read out where everybody could answer it",
          { truth: 3, justice: 1, wealth: -1 },
        ],
        later: "read",
      },
    ],
    blame: [
      {
        t: "{c}, that page is in your hand. You’ll keep no more books.",
        who: "c",
        mood: { clerk: "afraid", other: "hurt" },
        text: {
          clerk:
            "It’s only one page, Pharaoh. There are four thousand of them. My wife’s cousin was very pressing. Yes. I’ll put down the pen. It’s a good one. I bought it out of what he gave me.",
          other:
            "I only keep it, Pharaoh. I didn’t write that page. I could have hidden it from you, and I thought that it was my work not to. I’ll show the next man where the damp gets in.",
        },
        deed: ["You sent away the keeper of the land book", { justice: 2 }],
        later: "bookman",
      },
      {
        t: "{a}, you’ve farmed what wasn’t yours. Pay for the years.",
        who: "a",
        mood: "hurt",
        text: "I have been paying for the years, Pharaoh. I’ve got nineteen receipts. I don’t know who it is that I’m supposed to pay now. I’ll sell the ox. After that I’ll have to think.",
        deed: [
          "You made a farmer pay for land that his family had always worked",
          { justice: -1, bread: -2 },
        ],
        later: "farmerpays",
      },
    ],
    later: {
      bookman: {
        who: { clerk: "a", other: "c" },
        mood: { clerk: "calm", other: "hurt" },
        text: {
          clerk:
            "They’ve found eleven more pages like mine, Pharaoh, all in his hand, and all of them very clean. Some of those people had already gone. We’ve been going round to look for them. My name’s in the book again. I went to see it. The new man let me touch it.",
          family:
            "I hadn’t changed anything, Pharaoh. The note was his own grandmother’s. The new man’s very obliging, and he’s rubbed it out, because he’d heard what happened to me. He rubs out whatever people ask him to now. I thought that somebody ought to tell you. I don’t want the post back. Well, I do.",
          father:
            "I showed you a page with your father’s seal on it, Pharaoh, and you sent me away for it. I’ve been thinking about that. I don’t believe that you were angry with me. The farmer’s been told to leave by the harvest, and nobody’s dared to say to him who took it. I went and told him.",
        },
        opts: [
          {
            only: ["family", "father"],
            t: "You told me the truth. Take back your pen.",
            text: "Thank you, Pharaoh. I’ll begin with that page. I’ll write down what was done, and who did it, and what you said about it today. I’ll leave a wide margin. One never knows.",
            deed: ["You gave an honest keeper of the book his pen back", { truth: 3 }],
          },
        ],
      },
      farmerpays: {
        who: "b",
        mood: "hurt",
        text: {
          clerk:
            "He’s sold his ox, Pharaoh, and he’s pulling the plough himself, with his boy behind it. It was his land. I told you what they’d grown on it. {other} came to look at it in a new cloak, and he asked me what the green stuff was. It was onions.",
          family:
            "He opened that bundle in the end, Pharaoh, and it was true. His grandmother had sold it. She’d written that she was sorry, and that she’d been so hungry. He read it out to all of us. He pays what you told him to. He just doesn’t talk about the five generations any more. I wish that he would.",
          father:
            "I’m the only one left who remembers, Pharaoh, so I’ll say it. It was theirs. A man came with soldiers, and he had your father’s seal. You’ve made that family pay for something that was stolen from them. I’ve been frightened to say so since I was eleven years old.",
        },
        opts: [
          {
            only: ["clerk", "father"],
            t: "The land’s his, and I’ll pay him back for the ox.",
            cost: { gold: 1 },
            text: "I’ll go and stop him, Pharaoh. He’ll be half way down the third row. He’s got a rope mark on his shoulder, and he tells his wife that it’s from sleeping badly.",
            deed: ["You gave a farmer his land and his ox back", { truth: 2, justice: 3 }],
          },
        ],
      },
      restored: {
        who: { family: "a", other: "scribe" },
        mood: { family: "hurt", other: "calm" },
        text: {
          clerk:
            "I went through the rest of that man’s book, Pharaoh, because the page was so clean. There are nine more clean pages. His wife has a great many cousins. The people on those pages haven’t found out yet, and I thought that you might like to tell them that it’s been put right before they learn that it was ever wrong.",
          family:
            "I opened my grandmother’s bundle, Pharaoh. She’d sold it. She got six sacks for eleven fields, because it was the hungry year, and my mother was a baby. The man never came back for it, and she never told anybody. {other}’s his grandson. He had the right of it all the time, and I’ve been calling him a thief.",
          father:
            "{other} has been here, Pharaoh. He’s an old man now. He says that your father gave him that land for something that he’d done, and he was told never to say what it was, and he hasn’t. He doesn’t want the fields so much. He’d only like somebody to write down that he was owed them.",
        },
        opts: [
          {
            only: ["family"],
            t: "Give him six sacks back, and tell him why.",
            text: "I took him twelve, Pharaoh, before I came here. We sat on the wall and worked it out. He doesn’t know how to farm, and I don’t know how to do anything else, so I’m to go on doing it and he’s to have a share. He’s coming to dinner. He wants to see the oven.",
            deed: ["You let two families settle an old sale themselves", { justice: 2, truth: 1 }],
          },
          {
            only: ["father"],
            t: "Give him land somewhere else, and write that my father owed it.",
            text: "Then I’ll leave a space where the reason ought to be, Pharaoh. He asked me to thank you for not asking him. I don’t think that I want to know either, and I’ve been your scribe for a long time.",
            deed: [
              "You paid one of your father’s debts without asking what it was for",
              { kin: 1, truth: 1, justice: 1 },
            ],
          },
        ],
      },
      lost: {
        who: { family: "a", other: "b" },
        mood: "hurt",
        text: {
          clerk:
            "They went at the harvest, Pharaoh, as they’d been told to, and he left the gate mended. {other} has never been to look at it. It’s all gone to weeds. Now I hear that there’s a {other} on my page too, and that he’s somebody’s cousin. I’m seventy-two. I’ve brought my receipts with me this time, and I’ve brought everybody else’s.",
          family:
            "I wanted to tell you that you were right, Pharaoh. My grandmother had sold it. I found it out on the road, when I opened her bundle to see if there was anything that we could eat. I’m working for {other} now, on the same fields. He’s decent enough. My son asks me why we don’t just say that it’s ours.",
          father:
            "It was your father who took it from them, Pharaoh. I’ve decided that it doesn’t still count, so I’m telling you. They’d done nothing. He wanted something to give to a soldier, and he pointed, and that was where his finger went. They’re at my house. There are seven of them, and I haven’t got room, but I’m not going to say so to them.",
        },
        opts: [
          {
            only: ["clerk", "father"],
            t: "Bring them home, and put it right in the book.",
            text: "I’ll go now, Pharaoh, if you’ll excuse me. It’s nearly dark, and they’ll have started on the supper. He always puts his plate down when somebody comes to the door, in case it’s news.",
            deed: ["You gave a family their land back", { justice: 3, truth: 1 }],
          },
        ],
      },
      read: {
        who: "c",
        mood: { clerk: "afraid", other: "calm" },
        text: {
          clerk:
            "I got as far as the third village, Pharaoh. I read out a name, and an old woman stood up and said, “No, that’s me.” Then there was another one. By the evening there were eleven of them standing. I’ve been altering the book for six years. I came here by myself. Nobody’s holding me.",
          family:
            "We’ve finished, Pharaoh, and we’ve been given supper in every village. We found two hundred mistakes, and nearly all of them were honest. {a} came to hear his own page. When I read out that his grandmother had sold it, he put up his hand and said, “Yes, that’s right.” He’d opened her bundle. He was the only one in the whole of Egypt who argued against himself.",
          father:
            "Every village has been read to, Pharaoh, and I left that page until the last. I didn’t know if you’d want your father’s seal read out. So I read it. Nobody shouted. {b} said, “Well, there it is, then,” and people went home. The next morning somebody had put {a}’s name back in for me, in chalk, on my door.",
        },
        opts: [
          {
            only: ["clerk"],
            t: "You’ll go to every one of them and put it right yourself.",
            text: "I thought that it would be the quarry, Pharaoh. I’ve thought about the quarry a good deal. I believe that this will be worse, and I don’t say so to get out of it. I’ll start with the old woman.",
            deed: ["You made a cheating clerk face the people he’d robbed", { justice: 2, mercy: 1 }],
          },
        ],
      },
    },
  },

  // Papyrus Cairo 65739, about 1280 BC: Iry-nefret, accused of buying a girl with another woman's goods. The end is lost.
  bought: {
    truths: ["stolen", "lent", "merchant"],
    cast: {
      a: ["Bought a servant girl", { f: 1 }],
      b: ["The girl who was bought", { f: 1, young: 1 }],
      c: ["Says that the silver was hers", { f: 1, old: 1 }],
    },
    who: "c",
    mood: "angry",
    text: "I lent {a} two bronze bowls and a good shawl, Pharaoh, for her daughter’s wedding. I never saw them again. Now I hear that she’s bought a girl from a Syrian merchant, and that she paid him in bowls and cloth. I’ve brought six people, and each of them knows one of my things when they see it. That girl’s half mine. I want her, or I want my bowls.",
    asks: [
      {
        t: "What did you pay with, {a}?",
        who: "a",
        mood: { any: "angry", timid: "afraid" },
        text: {
          stolen: {
            any: "With my own things, Pharaoh, every one of them, and I’ll swear to that by your life. I wrote a list. If she can show me one mark on those bowls that says they’re hers, I’ll give her a hundred. She’s never liked me, and the whole street knows why.",
            timid:
              "With what I had in the house, my lord. I didn’t look at each piece. I may have picked up something that I ought to have given back. I don’t remember. There was such a lot of it, and the merchant was in a hurry.",
          },
          lent: {
            any: "With my things, Pharaoh, and with hers, and she knew it. She said, “Take them, and pay me when you can.” She said it at my gate, with her hand on my arm. I’ve been waiting for her to remember that since we came in.",
            timid:
              "She told me that I could, my lord. She did say it. But nobody else was there, and she looks so certain now that I’ve begun to wonder if I dreamed it.",
          },
          merchant: {
            any: "With four bowls and a roll of linen, Pharaoh, and they were mine. Hers are at home. I’ve been keeping them for her on a shelf. I sent word to her twice that she could fetch them. Go and look, if you don’t believe me.",
          },
        },
      },
      {
        t: "You were there. What did you see, {b}?",
        who: "b",
        mood: "afraid",
        text: {
          stolen:
            "Nobody’s asked me anything before. She had them in two heaps, my lord. She put a shawl on the one for the merchant, and then she took it back and held it, and then she put it down again quickly. I noticed it because I was cold.",
          lent: "An old lady came to the gate, my lord, on the day before. It was that one. They laughed about something. She gave me a fig. I remember it because it was the first thing that anybody had given me since I left home.",
          merchant:
            "There were four bowls, my lord, and the merchant bit one of them. Then he told her that it wasn’t enough, and he wrote down seven. I can count in his language. I said so to her, but I’d only got a few words of yours, and I think I said “goat”.",
        },
      },
      {
        t: "Ask the merchant what he was given.",
        who: "eyes",
        text: {
          stolen:
            "He was glad to get it off his mind, Pharaoh. There are two bowls that he couldn’t sell, because somebody had scratched a name on the bottom and then tried to rub it out. I’ve got one of them here. You can still make out the first half of it, and it’s the old woman’s.",
          lent: "He has all of it written down, Pharaoh, and there are two bowls and a shawl that match hers. But he says that {a} told him about it at the time. She said, “Those are my neighbour’s, she’s letting me have them.” People don’t generally say that when they’re stealing.",
          merchant:
            "He’d packed when I got there, Pharaoh. His list says seven bowls, and he could only show me four. He’d been telling everybody that he was paid more than he was, because he’s selling another girl tomorrow, and he wants the price to go up. The old woman heard “seven bowls”, and counted hers among them.",
        },
      },
    ],
    decide: [
      {
        t: "Pay her back twice what they were worth. The girl stays.",
        who: "a",
        mood: "hurt",
        text: "I’ll pay it, Pharaoh. I’ll send it round tonight, so that she can count it while the light’s good. I hope that she’ll at least come and look at the wedding things, now that she’s paid for them twice over.",
        deed: ["You had a woman pay double for borrowed bowls", { justice: 1, wealth: 1 }],
        later: "paid",
      },
      {
        t: "Neither of you will have her. {b} is free.",
        who: "b",
        mood: "afraid",
        text: "What does it mean, my lord? I know the word. I mean what do I do when I go out of that door? Do I turn left? I’m sorry. I’m very glad, I think. It’s only that nobody’s said which way it is.",
        deed: ["You set free a girl that two women were quarrelling over", { mercy: 3, wealth: -2 }],
        later: "free",
      },
      {
        t: "Swear to it, {a}, and it’s finished.",
        who: "a",
        mood: { stolen: "afraid", other: "calm" },
        text: {
          stolen:
            "By the life of the pharaoh, those bowls were mine. There. I’ve said it. If I’ve sworn falsely, may I have a hundred blows and lose the girl. I don’t know why everybody’s looking at me. I said it quite clearly.",
          other:
            "By the life of the pharaoh, I took nothing that wasn’t given to me. If that’s false, may I have a hundred blows and lose the girl. I’d like {c} to look at me while I say it, Pharaoh. She’s looking at the floor.",
        },
        deed: ["You settled a quarrel about bowls with an oath", { gods: 1, old: 1 }],
        later: "sworn",
      },
    ],
    blame: [
      {
        t: "{a}, you paid with what was hers. You’ll answer for it.",
        who: "a",
        mood: { stolen: "afraid", other: "hurt" },
        text: {
          stolen:
            "They were only bowls, Pharaoh. I meant to put them back. I’d have bought her better ones. I suppose that everybody says that, in the end.",
          other:
            "I didn’t steal them, Pharaoh. I’ve said it as clearly as I can. I’ll pay, and I’ll be the woman who stole her neighbour’s bowls. It’s a long street, and I’ll be hearing about it from both ends.",
        },
        deed: ["You punished a woman for paying with her neighbour’s bowls", { justice: 2 }],
        later: "buyerblamed",
      },
      {
        t: "{c}, you’ve brought a false charge against her.",
        who: "c",
        mood: "hurt",
        text: {
          stolen:
            "False, Pharaoh? With six witnesses? I’m old, but I know my own bowls. I scratched my name on them myself. I’ll pay for having been robbed, then. I’d like that written down.",
          other:
            "I was sure of it, Pharaoh. I was so sure that I went and got six people. I’ll pay. I don’t know how I’m going to walk past her gate.",
        },
        deed: ["You punished an old woman for accusing her neighbour", { justice: 1, mercy: -1 }],
        later: "accuserblamed",
      },
    ],
    later: {
      buyerblamed: {
        who: { stolen: "b", other: "c" },
        mood: "hurt",
        text: {
          stolen:
            "I live with the old lady now, my lord. She says that I don’t have to do anything. I’ve learned a lot of words. The other lady paid all of it, and then she came to our gate with her head down. The old one looked at her for a while, and she said, “You’d better come in, then.” I made the tea out of mint.",
          lent: "I’ve remembered it, Pharaoh. It was at her gate. I had a fig in my hand. I said, “Take them, and pay me when you can.” It came back to me at night, all at once, with the sound of my own voice. I’ve had her punished for something that I gave her. I forget things now. I didn’t know that I did.",
          merchant:
            "I went into her house to fetch what I’d won, Pharaoh, and my bowls were there on the shelf. They’d been washed. She’d never sold them. It was that merchant who’d lied about how many he got. She stood there and watched me look at them. She didn’t say anything, and I wish that she had.",
        },
        opts: [
          {
            only: ["lent", "merchant"],
            t: "Go and say that to her, in the street, with the six there.",
            text: "All six, Pharaoh? They’ll love it. Yes. They heard me shout that she was a thief, so they can hear this too. I’ll take the bowls with me. I’m going to give them to her.",
            deed: [
              "You had a false charge taken back in the same street where it was made",
              { truth: 3, justice: 1 },
            ],
          },
        ],
      },
      accuserblamed: {
        who: { stolen: "b", other: "a" },
        mood: "hurt",
        text: {
          stolen:
            "I know more of your words now, my lord. So I can say it. They were hers, the bowls. I saw the shawl go back and forth. I tried to tell you that I’d been cold. The old lady paid for them twice, and she’s got nothing to eat out of. I take her some of my supper, over the wall.",
          lent: "She doesn’t remember, Pharaoh. That’s what I’ve found out. She’d lent them to me, and she forgot. She came to my door last week and asked if I’d like to borrow her bowls. I said that I would. She was so pleased. I’d give anything not to have stood there and let you punish her.",
          merchant:
            "I’ve taken her bowls back to her, Pharaoh. They’d been on my shelf the whole time. It was the merchant who’d cheated us both. We sat and looked at them. She said that we’d been friends for forty years, and that it had taken one man with a list. We’re going to the next market together. She’s bringing a stick.",
        },
      },
      paid: {
        who: { merchant: "c", other: "a" },
        mood: "hurt",
        text: {
          stolen:
            "I’ve paid her, Pharaoh, and I want to give the shawl back as well. I got it from the merchant. I did know whose it was. I’d wanted that girl to help my daughter with the baby, and I was four pieces short, and it was lying there. {c} opened the door, and took it, and looked at it, and then she asked if the baby had come.",
          lent: "I’ve paid her double, Pharaoh, and yesterday she came back with half of it. She’d found her own mark on the wall, where she writes down what she lends. It said that she’d given them to me. She’d forgotten it. She’s forgetting a good deal lately. She called me by my mother’s name, and I didn’t put her right.",
          merchant:
            "My bowls were on her shelf, Pharaoh. She’d told me that they were. I went to see the baby, and there they were, and she’d polished them. She’s paid me twice over for two bowls that I’ve now got back. I’ve brought it here because I can’t think how to walk in at her door with it.",
        },
        opts: [
          {
            only: ["merchant"],
            t: "Take it to the baby. It’s a present.",
            text: "I could say that it’s for the baby. Yes, I could. She’ll know what it is, and I’ll know that she knows, and we can both talk about how much he’s grown. Thank you, Pharaoh. I don’t know why that’s so much easier.",
            deed: ["You helped an old woman to give back what she’d wrongly won", { kin: 2, mercy: 1 }],
          },
          {
            only: ["lent"],
            t: "Then see that she isn’t alone too much.",
            text: "{b} goes in to her every evening, Pharaoh. She started it herself. They sit and eat figs, and {c} tells her the same story, and {b} says that her own grandmother only had the one story as well.",
            deed: ["You asked a neighbour to look after the woman who’d accused her", { mercy: 2, kin: 1 }],
          },
        ],
      },
      free: {
        who: "b",
        mood: "pleased",
        text: "You won’t know me, Pharaoh, because I’ve got shoes. I turned left. There was a weaver there who wanted somebody, and I’ve been with her ever since, and she pays me. {a} and {c} still don’t speak, but they both buy from us, and they both ask me if the other one’s been in. I came to ask you something. The merchant has my sister, and I’ve saved half.",
        opts: [
          {
            t: "Here’s the other half.",
            cost: { gold: 1 },
            text: "I’ve practised a speech, and I can’t remember any of it. She’s eleven. I’ll tell her to turn left, too. She’ll want to come and look at you, Pharaoh, and I’ll say that she can’t, but she’ll probably come.",
            deed: ["You helped a girl to buy her sister’s freedom", { mercy: 3, kin: 2 }],
          },
          {
            t: "No more of my silver will go to that merchant.",
            text: "I understand, Pharaoh. I’ll have the rest of it by the winter, if the linen’s good. I only thought that I’d ask, because I’ve seen what happens when you say a thing, and then it’s done.",
            deed: ["You wouldn’t pay a slave merchant for a child", { mercy: -1, truth: 1 }],
          },
        ],
      },
      sworn: {
        who: { stolen: "a", other: "c" },
        mood: "hurt",
        text: {
          stolen:
            "I swore to you about some bowls, Pharaoh. It wasn’t true. I’ve had a pain in my side ever since, and the doctor can’t find it. I don’t suppose that the god troubles himself over bowls. But I said “by the life of the pharaoh”, and then I heard that you’d had a cough, and I haven’t slept.",
          lent: "I’ve wronged her, Pharaoh. I did tell her that she could have them. I found where I’d written it, and I’d no more memory of it than of being born. Six people came with me and swore about my bowls, and not one of them thought to ask if I was well. She did. She asked me that on the very day, outside, and I pushed past her.",
          merchant:
            "She swore, and I told everybody that she’d sworn falsely, Pharaoh, and people stopped buying her bread. Then I went in by the back door to have a look, and my bowls were on the shelf with a cloth over them. I’ve told everybody that as well now. It doesn’t seem to travel as fast as the other thing did.",
        },
        opts: [
          {
            only: ["stolen"],
            t: "Take the bowls back to her, and the pain will go.",
            text: "I hoped that you’d tell me what to do, Pharaoh, and I hoped that it wouldn’t be that. I’ll go. She’ll be sitting outside at this time of day, so the whole street will see me coming with them. I expect that’s part of it.",
            deed: [
              "You forgave a false oath, for the price of giving back the bowls",
              { mercy: 2, gods: -1 },
            ],
          },
          {
            only: ["merchant"],
            t: "I’ll send to her for my bread, and people will hear of that.",
            text: "She’ll burn the first lot, Pharaoh, she’ll be so frightened. I’ll go and help her. She won’t want me to. But I’ve been her neighbour for thirty years, and I know where she keeps the salt.",
            deed: ["You bought bread from a woman who’d been called a liar", { justice: 2, bread: 1 }],
          },
        ],
      },
    },
  },

  // The stela of Neferabu, about 1250 BC: he swore falsely by Ptah, and says the god made him see darkness by day.
  blind: {
    truths: ["false", "true", "brother"],
    cast: {
      a: ["Won his case last year, and has lost his sight", { f: 0 }],
      b: ["The brother who lost", { f: 0, old: 1 }],
      c: ["Leads him by the hand", { f: 1, young: 1 }],
    },
    who: "a",
    mood: "afraid",
    text: "I stood here a year ago, Pharaoh, and swore by Ptah that our mother’s house had been left to me and not to my brother. You believed me, and I won. In the spring I began to see darkness in the daytime, and now I don’t see anything else. I want my case to be opened again. I’m bringing it against myself.",
    asks: [
      {
        t: "Did you swear falsely?",
        who: "a",
        mood: "hurt",
        text: {
          false:
            "Yes, Pharaoh. She left it to both of us. I’d painted the rooms, and I thought that he’d never cared about it. When I said the words I felt nothing at all, and that surprised me. I went home and slept. It was three months before it started, at the edges.",
          true: "I didn’t think so, Pharaoh. She told me that it was mine. She said it in the kitchen. But I’ve gone over and over it since the dark came, and now I can’t hear her voice in it any longer. I can only hear my own. If I was right, then why would he do this to me?",
          brother: {
            any: "No, Pharaoh. But I knew that he’d swear against me if I didn’t get up first, and I never told you that he had a paper. I let you think that he’d brought nothing. I said true words, and I used them to lie with.",
            guarded:
              "Not in the words, my lord. The words were true. But there was something that I ought to have told you, and I thought, well, nobody’s asked me. I’ve had a great deal of time to think about that since.",
          },
        },
      },
      {
        t: "And what do you say, {b}?",
        who: "b",
        mood: "calm",
        text: {
          false:
            "I say that he can keep the house, Pharaoh. I was angry last year. Now he comes to my gate every evening with that child, and stands there, and I can see that he doesn’t know whether I’m in. I am, as a rule. I just haven’t known what to say to him.",
          true: "I made it all up, Pharaoh, last year. She’d left it to him, and I knew it. I thought that if I said it loudly enough I might get half. He was in the right. I’ve told him so, and he won’t believe me. He thinks that I’m being kind.",
          brother:
            "I had a paper, Pharaoh, and I never showed it to you, because he was looking at me as if he’d already lost me. She’d left it to me. I put it in the fire that night. It was only a house. I didn’t think that he’d go on carrying it about.",
        },
      },
      {
        t: "Can the doctor do anything for him?",
        who: "doctor",
        text: "I’ve seen it before, Pharaoh, and in people who’d never sworn to anything. A skin grows over the eye, like the skin on warm milk. I can put honey and copper on it, and sometimes there’s a little light in the mornings after that. I told him that it would have come anyway. He was quite polite about it, but he’d rather that it was the god.",
      },
      {
        then: true,
        t: "You’re his granddaughter? How is he at home?",
        who: "c",
        text: "He counts the steps out loud, my lord, and he gets it wrong on purpose so that I’ll laugh. He cries when he thinks that I’ve gone out. I haven’t always gone. I don’t tell him, because then he’d stop, and I think that he needs to do it somewhere.",
      },
    ],
    decide: [
      {
        t: "The house will belong to both of you.",
        who: "b",
        text: "Then I’ll have to move the furniture, Pharaoh, or he’ll fall over it. No, I’ll move it to where it was when we were boys. He’ll know his way about in that. He won’t need to see it.",
        deed: ["You opened a case again, and gave a house to two brothers", { justice: 2, kin: 2 }],
        later: "shared",
      },
      {
        t: "Have it carved in stone, so that others will be careful what they swear.",
        who: "a",
        mood: "calm",
        text: "I’d like that, Pharaoh. I’ll say it in my own words. “He made me like a dog in the street. I tell the small and the great to beware of Ptah.” Could it be put somewhere low down, where I can feel it with my hand?",
        deed: ["You let a man carve his false oath in stone", { gods: 2, truth: 2 }],
        later: "carved",
      },
      {
        t: "I judged it a year ago, and it won’t be opened.",
        who: "a",
        mood: "hurt",
        text: "But it was wrong, Pharaoh, and it’s I who say so, and I’m the one who won. Very well. I’ll go home, then. Would somebody tell me if my brother’s still standing there? I can’t hear him.",
        deed: ["You wouldn’t reopen a case, though the winner asked you to", { old: 1, mercy: -2 }],
        later: "closed",
      },
    ],
    blame: [
      {
        t: "{a}, you swore falsely in front of me. The god isn’t enough.",
        who: "a",
        mood: { false: "calm", other: "hurt" },
        text: {
          false:
            "No, Pharaoh, he isn’t. I thought that too. He only took my eyes, and I was the one who’d opened my mouth. I’ll go where you send me. The child mustn’t come.",
          other:
            "If I did, Pharaoh. I thought that I’d come here to find out. But I asked you for it, and I won’t complain about it now. The child mustn’t come with me.",
        },
        deed: ["You punished a blind man for an oath", { justice: 1, mercy: -3, gods: 1 }],
        later: "blindpays",
      },
      {
        t: "{b}, you let him go blind with this and said nothing.",
        who: "b",
        mood: "hurt",
        text: "I did, Pharaoh. I saw him at my gate every evening. I could have opened it. I don’t need to be told what for. If you’ve got something that I can carry, or break, or dig, then I’d be glad of it.",
        deed: ["You punished a man for keeping silent while his brother suffered", { truth: 2, kin: 1 }],
        later: "brotherpays",
      },
    ],
    later: {
      blindpays: {
        who: { false: "c", other: "b" },
        mood: "hurt",
        text: {
          false:
            "He’s sorting stones, my lord. He does it with his hands. He says that it’s easier to sleep there. I go on feast days. My great-uncle comes with me now. The first time, he stood behind me and didn’t say who he was, and Grandfather said, “You’ve still got that cough.”",
          true: "I lied to you last year, Pharaoh, and he told the truth, and he’s the one who’s sorting stones in the dark. I told you so when you asked me. I’ve gone and sat down next to him. They’ve tried to send me home. I say that it’s my sentence, and that there’s been a mistake about the name.",
          brother:
            "I burned a paper, Pharaoh, and he kept quiet about it, and only one of us is being punished. I’d like it to be shared. We shared everything else. I had the top bed. I’ve brought my blanket.",
        },
        opts: [
          {
            t: "It’s enough. Take him home, both of you.",
            text: "To which house, Pharaoh? No, you’re right, it doesn’t matter any more. I’ll take the one with the fewest steps. He counts them, and he always gets it wrong.",
            deed: ["You let a blind man go home", { mercy: 3, kin: 2 }],
          },
        ],
      },
      brotherpays: {
        who: { true: "a", other: "c" },
        mood: "calm",
        text: {
          false:
            "He’s digging your canal, my lord, my great-uncle, and he sings. Grandfather was so upset that you’d punished the wrong one that he walked there with his hands out in front of him. He fell in twice. They share a bowl now. I don’t have to lead him any more. I’ve got my mornings back.",
          true: "He’d told me that he made it up, Pharaoh, and I never believed him, until you punished him for it. Then I thought, so it’s true, and I didn’t swear falsely. I heard her voice again that night. She was in the kitchen. She said that the house was mine, and that I was to let him have the good room.",
          brother:
            "They’ve told each other all of it now, my lord. One had a paper, and the other knew about it. My great-uncle had to break stones for a month, and he says that he’d been needing to break something. Grandfather holds the basket. He says that he can see a little light in the mornings. The doctor says not to make too much of it.",
        },
      },
      shared: {
        who: "c",
        mood: "pleased",
        text: {
          false:
            "Grandfather asked me to come and tell you that he can see the window, my lord. Only the window, and only when it’s sunny. He says that it’s the god letting him have one thing back at a time. My great-uncle says that it’s the honey. They argue about it at breakfast, and they both wait for the other one to start.",
          true: "They live together now, my lord. It was always Grandfather’s house, you know. My great-uncle told him so again on the first night, and he told him about the lie he’d made up, and where he was standing when he thought of it, and then Grandfather believed him. He still can’t see. But he’s stopped saying that he’s sorry to the wall.",
          brother:
            "They’ve put it all back, my lord, just as it was when they were little. Grandfather runs. He really does, down the passage, with his hand on the wall. My great-uncle told him about the paper that he’d burned. They were both quiet, and then Grandfather asked him if it had burned well.",
        },
      },
      carved: {
        who: "a",
        mood: "calm",
        text: {
          false:
            "They bring their children to my stone, Pharaoh, and somebody reads it to them. I sit beside it most days, because it’s in the sun. A man asked me yesterday to swear for him that a cow was his. I don’t think that he’d understood it. But he was the only one, and I explained it to him.",
          true: "I’ve got my stone, Pharaoh, and my brother came to hear it read. He stood there right to the end, and then he said, in front of everybody, “That should be my name.” He told them all that it was he who had lied. So now I don’t know what I’m being punished for. I’ve asked for a space to be left at the bottom, in case I’m told.",
          brother:
            "I had them carve all of it, Pharaoh, even the part that nobody had asked me about. People read down as far as the oath, and then they stop and go back. They’d thought that it was enough not to lie. My brother has asked if he can put a line on it as well, about a fire. We’re going to share the cost.",
        },
        opts: [
          {
            only: ["true"],
            t: "It isn’t a punishment. Ask the doctor to tell you again.",
            text: "He told me that it was like the skin on milk, Pharaoh. I didn’t like that. It seemed such a small thing to go blind of. But I suppose that if it’s only milk, then I can stop listening for him to be angry. I’ll try it for a week.",
            deed: ["You told a blind man that the god wasn’t angry with him", { truth: 2, mercy: 1 }],
          },
        ],
      },
      closed: {
        who: "b",
        mood: "hurt",
        text: {
          false:
            "My brother has given the house away, Pharaoh, to a man that he met on the road. He said that if you wouldn’t take it from him, then he’d have to see to it himself. The man’s put up a fence. {a} and the girl are with me. I’ve only the one room, but he likes it, because he can touch both walls.",
          true: "I told him the truth over and over, Pharaoh, that it was I who’d lied, and he wouldn’t hear it from me. He said that the pharaoh would have opened the case if there’d been anything in it. He needed it to be you. He won’t take the honey any more. He says that he hasn’t earned it.",
          brother:
            "He leaves things on my step at night, Pharaoh. They’re things from the house. There was a chair, and our mother’s lamp, and yesterday it was the door. He’s giving it to me a piece at a time, in the dark, and I can hear him falling over the wall as he goes home.",
        },
        opts: [
          {
            only: ["true", "brother"],
            t: "Bring him back to me. I’ll open it.",
            text: "He’s outside, Pharaoh. I told him that we were going to the doctor. He’ll be angry with me for about as long as it takes to get to your chair, and then I think that he’ll want to hold on to something.",
            deed: ["You opened a case that you had refused to open", { mercy: 2, justice: 2 }],
          },
        ],
      },
    },
  },

  // The story of Neferkare and Sasenet: each time the man from Memphis tries to speak, the singers drown him out.
  singers: {
    truths: ["steward", "yours", "signal"],
    cast: {
      a: ["Has come to court nine times", { f: 0 }],
      b: ["Leads the singers", { f: 1 }],
      c: ["Orders the music", { f: 0, old: 1 }],
    },
    who: "queen",
    mood: "calm",
    text: "Have you noticed that man by the pillar? He’s been here nine times. I began to count, because I thought that I must be imagining it. Each time he steps forward and opens his mouth, the singers start, and they don’t stop until he’s gone back. He was in tears last month. Everybody clapped, because they thought that it was the song.",
    asks: [
      {
        t: "Stop the music. What is it that you want to say?",
        who: "a",
        mood: "afraid",
        text: {
          steward:
            "Is it my turn, Pharaoh? I’d got used to it. It’s about the flour. I grind for the palace, and I’m paid for forty sacks, and I send you sixty. I’ve been told that the other twenty are a gift. I only wanted to ask whether you’d been enjoying them, because I can’t go on giving them to you.",
          yours:
            "It’s about the canal that you ordered, Pharaoh. It’s a good canal. But it was dug through our village, and nobody had told the men who dug it that there was a village there. We’ve been living on the bank. I don’t think that you knew. I’ve been trying to tell you that I don’t think that you knew.",
          signal:
            "Oh. It’s only about a well, Pharaoh. It would have taken me about as long as it takes to sneeze. I’d been told to stand by the painted pillar and wait, and step forward when I was ready, and each time I did that they burst out singing. I thought that it must be the custom.",
        },
      },
      {
        t: "Who tells you when to begin, {b}?",
        who: "b",
        mood: { any: "calm", timid: "afraid" },
        text: {
          steward: {
            any: "The kitchen steward does, Pharaoh. He nods, and we get an extra jar for it. I asked him what he had against that man, and he told me that he was mad and would frighten you. I’ve been looking at him over my harp for nine weeks, and I’ve never seen anybody less mad.",
            timid:
              "Somebody nods to us, my lord. I’d rather not say who, because he decides what we eat. I thought that it was so you wouldn’t be troubled. I’ve been singing louder and louder. I was hoping that somebody would complain.",
          },
          yours: {
            any: "The old man who orders the music, Pharaoh. He told me that it was to spare you. He says that a pharaoh who hears everything can’t sleep. I’ve got a song about a flooded village, as it happens. He’s asked me not to sing that one.",
            gentle:
              "I can’t say, my lord. It was kindly meant. He loves you, and he’s been here since you were small. He asked us to do it for your sake. I don’t want him to be hurt over it.",
          },
          signal: {
            any: "You do, Pharaoh. At least, I thought that you did. We were told to begin when somebody steps out from the painted pillar. It’s where the dancers used to come on. I did wonder why the dancing had got so poor.",
          },
        },
      },
      {
        t: "Bring me whoever orders the music.",
        who: "c",
        mood: { signal: "calm", other: "hurt" },
        text: {
          steward:
            "I didn’t order it for him, Pharaoh. I only choose what they sing. But the kitchen steward has been to see me about it. He wanted something long, with drums. He was very particular about the drums. I thought that he’d taken an interest in music at last, and I was so pleased.",
          yours:
            "I did it, Pharaoh. I carried you on my shoulders in this hall. When I heard what he’d come about I thought, let them have one more day without knowing, and then it was nine days. It’s a very good canal. I went to look at the village. I’ve not told anybody that I went.",
          signal:
            "The pillar has always been the dancers’ place, Pharaoh. Your grandfather settled it. When we stopped having dancers, nobody told the singers. I suppose that nobody told the doorkeeper either, and he will have been sending people to stand there. How many do you think that there have been?",
        },
      },
    ],
    decide: [
      {
        t: "I’ll hear him now, and there’ll be no music until everybody’s been heard.",
        who: "b",
        mood: "pleased",
        text: "I’ll put a cloth over the harp, Pharaoh, so that they can see it. We’ll sing at the end, when they’ve all gone home happier, or gone home at least. It will be nice to be listened to by people who aren’t trying to say something.",
        deed: ["You stopped the music until everybody at court had been heard", { justice: 3, truth: 1 }],
        later: "heard",
      },
      {
        t: "Find out who wanted him quiet, and send that person away.",
        who: "queen",
        text: "I thought that you’d say that. Will you see him before he goes? I would, if I were you. I’d want to know if he did it for himself, or if he did it for you. I’m not sure which of the two I’d find easier to forgive.",
        deed: ["You sent away the one who’d had a man drowned out", { justice: 2, mercy: -1 }],
        later: "sent",
      },
      {
        t: "Leave it. A court can’t hear everybody.",
        who: "queen",
        mood: "hurt",
        text: "No, I suppose that it can’t. He’s bowing to you, look. He thinks that this was his answer. I’ll have somebody take him some bread at the gate, if you don’t mind, and I’ll say that it’s from you.",
        deed: ["You knew that a man was being silenced, and left it", { justice: -3, truth: -1 }],
        later: "left",
      },
    ],
    blame: [
      {
        t: "{c}, you choose the music. You’ll choose no more of it.",
        who: "c",
        mood: "hurt",
        text: {
          yours:
            "Yes, Pharaoh. I’d hoped that it would be you who found out, and not somebody who disliked me. I’ll go to my sister’s. You should read the letter from that village sitting down.",
          other:
            "Me, Pharaoh? I choose the songs. I didn’t know that the man was there. I can’t see as far as that pillar any more. I’ve been hiding it from you, and I suppose that it doesn’t matter now.",
        },
        deed: [
          "You sent away the old man who’d chosen the music since you were small",
          { justice: 1, kin: -1 },
        ],
        later: "oldman",
      },
      {
        t: "{b}, you saw his face each time, and you sang over him.",
        who: "b",
        mood: "hurt",
        text: "I did see it, Pharaoh. I told myself that he’d come back. I’ve got no better answer than that. I’ll leave you the harp, because it belongs to the palace, but the songs come with me. I don’t know how to put them down.",
        deed: ["You sent away the singer who’d drowned a man out nine times", { justice: 1, truth: 1 }],
        later: "singergone",
      },
    ],
    later: {
      oldman: {
        who: { yours: "a", other: "b" },
        mood: { yours: "calm", other: "hurt" },
        text: {
          steward:
            "The old man’s nearly blind, Pharaoh, and he only ever chose the songs. It was the kitchen steward who nodded to us. He’s nodding still. There was a woman here on the last feast day, with an empty flour sack, and we sang to her for an hour. I’ve brought you the jar that I got for it.",
          yours:
            "He’s come to live with us, Pharaoh, on the bank. He said that he ought to see it. He’s teaching the children a song about a flood, and they’ve got the ending wrong, because they’ve put in that the pharaoh came and moved the water. He told me not to correct them yet.",
          signal:
            "Nobody’s chosen the songs since he went, Pharaoh, so we’ve sung the same four. And people still stand by that pillar, and we still begin. It’s where the dancers used to come on. I walked out to his sister’s to ask him, and he knew at once. He’d have told you in a moment, if anybody had said “pillar”.",
        },
        opts: [
          {
            only: ["steward"],
            t: "The steward goes, and the old man comes back.",
            text: "I’ll tell him that he can sit nearer, Pharaoh. If he sits by the harp, then I can tell him who’s in the hall, and he can tell me what they’d like to hear. The kitchen can find somebody else to nod.",
            deed: ["You found out who’d really paid for the music", { justice: 3, truth: 1 }],
          },
          {
            only: ["signal"],
            t: "I sent him away for a pillar. Ask him to come home.",
            text: "He’s got his bag packed, Pharaoh. He’s had it packed ever since he left. His sister told me so, and he was cross with her. He’s got a new song. It’s got drums in it, I’m afraid.",
            deed: ["You brought back the old man who’d chosen the music", { mercy: 2, kin: 1 }],
          },
        ],
      },
      singergone: {
        who: "queen",
        mood: "calm",
        text: {
          steward:
            "I heard our singer in the market this morning. She’s got a song about a miller who sends twenty sacks too many, and it gives the name of the steward. There’s a verse for every sack. The whole market knows it. I’m afraid that I know most of it too. I’ve asked for the kitchen books.",
          yours:
            "The new singer’s very sweet, but the old man still tells her when to begin. I asked him about it, and he cried. It was he who’d wanted that man kept quiet, so that you wouldn’t hear about your canal. It went through a village. I think that you should let him tell you himself. He’s been practising it.",
          signal:
            "I’ve found out what it was. It’s the pillar. When somebody steps out from there, the singers start, because it’s where the dancers once came on. The new singer does it as well, and she’s never heard of the man. We sent a woman away for doing as she’d been told. She was so good at the sad ones.",
        },
        opts: [
          {
            only: ["steward"],
            t: "The steward will pay the miller back, sack by sack.",
            text: "With the singer standing there to count them? I think that she’d do it for nothing. I’ll send for her. I’ll ask her to leave out the verse about his mother.",
            deed: ["You made a steward give back the flour that he’d taken", { justice: 3, bread: 1 }],
          },
          {
            only: ["yours", "signal"],
            t: "Bring our singer back. It was never her doing.",
            text: "I hoped that you’d say so. I’ve already sent somebody to look for her. I’ll have a chair put by that pillar as well, with somebody sitting beside it who asks people what they want.",
            deed: ["You brought back a singer who’d done only what she was told", { truth: 2, mercy: 1 }],
          },
        ],
      },
      heard: {
        who: "a",
        mood: "pleased",
        text: {
          steward:
            "I’m paid for sixty sacks now, Pharaoh, and I send you sixty. Your new steward counts them with me, out loud, and we’ve grown to like it. The old one’s selling fish. He came to ask me if he could buy some flour on credit. I let him have it. I did hum a little while he was explaining.",
          yours:
            "They’ve moved the canal, Pharaoh. It only needed to go round us by forty paces. We’ve got water at the door now, and we never had that before, so there are some who say that we ought to thank you for flooding us. The old man who ordered the music comes on feast days. He brings the children whistles, and we’ve had to hide them.",
          signal:
            "We’ve got our well, Pharaoh. I came to see if anybody else was standing by that pillar, and there were eleven people there, and one of them had been waiting since your father’s time. She’d brought a chair. I told them all to come round to the other side, and it’s been a very busy morning.",
        },
      },
      sent: {
        who: { steward: "queen", other: "b" },
        mood: { steward: "calm", other: "hurt" },
        text: {
          steward:
            "The kitchen’s been so quiet since he left. The cook told me this morning that she’d been putting water in the milk for four years because he’d told her to, and that she’d assumed we liked it. I’ve been thinking about how many people in this house are doing something odd, and waiting for one of us to ask.",
          yours:
            "The old man died, Pharaoh, the one who used to order the music. He was at his sister’s. He’d asked for the song about the flooded village, so I went and sang it for him. He told me the name of everybody who’d lived there. He’d learned them all. He said that he had meant to tell you, and that he’d kept on waiting for a day when you didn’t look tired.",
          signal:
            "There wasn’t anybody to send away, Pharaoh. It was only a pillar. But somebody had to go, so they sent the doorkeeper. He’d told people to stand there because it was in the shade. He’s got a wife and three children, and he still doesn’t know what he did. I thought that perhaps you’d want to know that we don’t either.",
        },
        opts: [
          {
            only: ["signal"],
            t: "Bring the doorkeeper back, and paint the pillar white.",
            text: "I’ll go and fetch him myself, Pharaoh. I’ll sing under his window, so that he knows it’s good news. He might not think so at first, if he’s heard us before. I’ll keep it short.",
            deed: ["You took back a doorkeeper who’d done nothing", { justice: 2, mercy: 2 }],
          },
          {
            only: ["yours"],
            t: "Sing it here tonight, with all the names.",
            text: "All of them, Pharaoh? There are sixty-three. It hasn’t got a chorus. I’d be glad to. Some of them are living by the canal still, and I could ask if they’d like to come and hear themselves.",
            deed: ["You had the names of a drowned village sung at court", { truth: 2, mercy: 1 }],
          },
        ],
      },
      left: {
        who: "b",
        mood: "hurt",
        text: {
          steward:
            "The miller’s dead, Pharaoh, the one who used to stand by the pillar. He couldn’t pay for his grain. I went to see his wife, and she told me about the twenty sacks, and it’s been going on for years. I’ve still got the jars that I was given for drowning him out. I haven’t opened them. I don’t know what one does with them.",
          yours:
            "They’ve stopped sending anybody, Pharaoh, from that village by the canal. There’s nobody left there to send. But there’s a new song going round the harbour, about a man who goes to the palace nine times. It has my tune. I never gave it to them. I think that he must have learned it from standing there.",
          signal:
            "It was the pillar, Pharaoh. I asked the old man at last, and that’s where the dancers used to come on. We’ve been singing at people for years. I’ve tried to work out how many of them there were. I remember one woman very well, because I thought that she had such a sad way of moving.",
        },
        opts: [
          {
            t: "Then help me find the ones who were never heard.",
            text: "I’ve got some of their faces, Pharaoh. You do look at people, when you’re singing, more than they think. I’ll go round with the doorkeeper. He’s good at names. It may take us until the harvest.",
            deed: ["You went looking for the people your court had drowned out", { justice: 3, truth: 2 }],
          },
        ],
      },
    },
  },

  // Herodotus 2.121: the builder leaves one loose stone in the treasury wall, and tells his two sons.
  treasury: {
    truths: ["sons", "guard", "builder"],
    cast: {
      a: ["The builder’s elder son", { f: 0 }],
      b: ["The builder’s widow", { f: 1, old: 1 }],
      c: ["Guards the treasury door", { f: 0 }],
    },
    who: "scribe",
    mood: "afraid",
    text: "The treasury has been robbed, Pharaoh, and I don’t know how to tell you the rest of it. The seal on the door’s whole. I put it there myself at the new moon, and it hasn’t been touched. But the gold’s lower in the jars. The man who built that room is dead. His son {a} is here, and his widow, and so is the guard. One of them must know something.",
    asks: [
      {
        t: "Did your father tell you anything about that wall, {a}?",
        who: "a",
        mood: { any: "calm", timid: "afraid" },
        text: {
          sons: {
            any: "He told us that it was the best wall he’d ever built, Pharaoh, and that there was a secret to it. He never said what it was. He liked to have secrets. You could put me in the room for a night, if you want, and I’ll see if I can find it for you.",
            timid:
              "No, my lord. He never talked about his work. My brother might know. No, he doesn’t either. He’s ill. He couldn’t come today, because he’s ill, and I don’t think that anybody should go and see him.",
          },
          guard: {
            any: "He told me that no wall’s any better than the man who stands in front of it, Pharaoh. I thought at the time that it was a proverb. I’ve been standing next to your guard for an hour now, and he smells of a very expensive oil.",
            timid:
              "Only that it was a good one, my lord. He was proud of it. He used to walk us past the palace on feast days so that we could look at the outside. I’d hate to think that there was anything wrong with it.",
          },
          builder: {
            any: "He told me on the day that he died, Pharaoh. There’s a stone in the north corner that turns if you know where to push. I told him that I’d never use it, and I haven’t. I should have come to you then. I didn’t want people to know it about him.",
            timid:
              "He said something at the end, my lord, about a stone. We thought that he was wandering. I’ve been hoping ever since that he was.",
          },
        },
      },
      {
        t: "What do you know, {b}?",
        who: "b",
        mood: "hurt",
        text: {
          sons: "I know that I’ve got a new roof, Pharaoh, and that nobody will tell me where it came from. I’ve two sons. One of them can’t look at me, and the other one hasn’t come home since the new moon. I’d like to know where he is. I don’t mind what he’s done. I’d like to know.",
          guard:
            "I know that my husband was never paid for that room, Pharaoh. He asked four times. If he’d wanted your gold, he had only to leave a hole. But he didn’t. He filled it in so well that he couldn’t find it himself, and he came home and told me so, laughing.",
          builder:
            "He used to go out at night, Pharaoh, once a year or so, and come back with one ring. It was never more than one. He said that he was collecting his wages. He’d built you a treasury, and nobody ever paid him for it. After he died I thought that it would stop. Has it not stopped?",
        },
      },
      {
        t: "Who’s been near that door, guard?",
        who: "c",
        mood: { guard: "afraid", other: "calm" },
        text: {
          sons: "Nobody, Pharaoh. I’ve slept across it. But I’ve been hearing something on the other side, and I told the scribe that it was rats. It was before the moon was up. If those were rats, then they were counting.",
          guard:
            "Nobody, Pharaoh. Only the scribe, with his seal. It’s a good seal. You’d have to warm a thread, and slide it under, and I don’t suppose that anybody would think of that. I mean that I’ve heard of it being done. In other places.",
          builder:
            "There’s only the old lady, Pharaoh. She comes on the anniversary, and puts her hand on the corner of the wall, and stands there for a little while. I always look the other way. I thought that she was missing him.",
        },
      },
      {
        then: true,
        t: "Light a fire in the room, and see where the smoke gets out.",
        who: "scribe",
        text: {
          guard:
            "It didn’t get out, Pharaoh. We all sat there and wept until we couldn’t bear it. There isn’t a crack in that wall. So whoever it was came in at the door, and went past my seal and past the guard, and I noticed that he was the only one who’d brought a wet cloth for his eyes.",
          other:
            "It went to the north corner, Pharaoh, and it went out through the wall there, as neatly as if it had been shown the way. One of the stones turns. You can do it with two fingers. I’ve been walking past it for eleven years with a lamp.",
        },
      },
    ],
    decide: [
      {
        t: "Leave the stone as it is, and set a trap behind it.",
        who: "scribe",
        text: "A snare for a hyena would do it, Pharaoh, and we have one. We’ll put it among the jars, and tell nobody. I only hope that we don’t catch anybody we’d rather not have caught.",
        deed: ["You set a trap in your own treasury", { justice: 1, mercy: -1 }],
        later: "trap",
      },
      {
        t: "Whoever did it can come and tell me how, and go free.",
        who: "a",
        text: "Do you mean that, Pharaoh? You’d want to know it more than you’d want the gold? My father always said that you would. I mean, that a pharaoh would. I’ll see that it’s talked about in the right places.",
        deed: ["You promised to pardon a thief if he’d explain himself", { truth: 1, mercy: 2, old: -1 }],
        later: "pardon",
      },
      {
        t: "Was the builder ever paid? Look it up, and pay his widow.",
        cost: { gold: 2 },
        who: "b",
        mood: "calm",
        text: "Four times he came here, Pharaoh, in his good shirt. I’ll take it. I’m not too proud to. I’ll put some of it in the tomb with him, so that he knows, and I expect he’ll say that they’ve got the sum wrong.",
        deed: ["You paid a builder years after he’d died", { justice: 3, wealth: -1 }],
        later: "wages",
      },
    ],
    blame: [
      {
        t: "{a}, you know that wall. It was you.",
        who: "a",
        mood: { sons: "afraid", other: "hurt" },
        text: {
          sons: "Yes, Pharaoh. Just me. I did it by myself. There wasn’t anybody else. My mother doesn’t know. I’d like you to write down that there wasn’t anybody else.",
          other:
            "I haven’t touched it, Pharaoh. I’m his son, and that’s all that I’ve done. I suppose that somebody’s got to have robbed you, and I’m standing nearest.",
        },
        deed: ["You punished the builder’s son for robbing the treasury", { justice: 2 }],
        later: "sontaken",
      },
      {
        t: "{c}, it was your door. You let them in, or it was you.",
        who: "c",
        mood: { guard: "afraid", other: "hurt" },
        text: {
          guard:
            "It was the oil, wasn’t it, Pharaoh? I thought that nobody would notice. My wife said that it was too much. I warmed the thread over a lamp. It only takes a moment. You’d be surprised.",
          other:
            "I slept across it, Pharaoh, every night for nine years. I’ve got the mark of the sill on my back. If they came some other way, then nobody told me that there was another way. I’ll give you my spear.",
        },
        deed: ["You punished the guard for robbing the treasury", { justice: 2, soldiers: -1 }],
        later: "guardtaken",
      },
    ],
    later: {
      sontaken: {
        who: "b",
        mood: "hurt",
        text: {
          sons: "I’ve lost one of them, Pharaoh, and I’ve been given the other one back. He came home in the night. It was he who’d planned it, and his brother had let you think that he’d been alone. He can’t eat. He’s sitting on the roof that they bought me. I’ve brought you what’s left of the gold. It’s in the bread basket.",
          guard:
            "You’ve got my son, Pharaoh, and your gold’s still going down in the jars. I can hear them talking about it at the well. He’s in the quarries, so who’s taking it now? I’m only an old woman. But I’d look at that guard. He’s bought his wife a boat.",
          builder:
            "My son never took anything, Pharaoh. It was his father. He took a ring a year, for his wages, and he put each of them in a jar at home and never spent one. I’ve got the jar here. There are eleven. I think that he only wanted to have been paid. I’d like to swap it for my boy.",
        },
        opts: [
          {
            only: ["guard", "builder"],
            t: "He’ll be home tonight. I took the wrong man.",
            text: "Tonight, Pharaoh? Then I’ve got to go and cook something. He’ll say that he isn’t hungry. His father was just the same when you people hadn’t paid him.",
            deed: ["You freed the builder’s son, who’d never robbed you", { truth: 3, justice: 1 }],
          },
          {
            only: ["sons"],
            t: "Bring me the one on the roof. I’ll hear him with his brother.",
            text: "He’s behind me, Pharaoh. He carried the basket. I told him to wait outside until I’d found out what your face was doing. You can come in now, my love. Wipe your feet.",
            deed: ["You heard both of the brothers who’d robbed your treasury", { mercy: 2, justice: 1 }],
          },
        ],
      },
      guardtaken: {
        who: { guard: "scribe", other: "c" },
        mood: { guard: "calm", other: "hurt" },
        text: {
          sons: "I’ve come about the rats, Pharaoh. I had plenty of time to think, where you sent me. They came from the north corner, and rats don’t whisper. There’s a stone there that turns. I showed the new guard, and we sat up. He’s got two young men in there now, and one of them’s crying for his mother.",
          guard:
            "Nothing’s gone since then, Pharaoh. The jars are full to the same line every morning. I’ve changed the seal, though. I use two threads now, and one of them’s a hair of my own. He sent me a message from the quarries, to say that I should also look at the hinges. I thought that it was good of him.",
          builder:
            "It was the old man himself, Pharaoh, the builder. His widow told me. He’d been taking a ring a year as his wages, through his own wall. She came all the way out to the quarries to say that she was sorry I was there. She’d brought honey cakes. She thought that I ought to know I’d never slept through anything.",
        },
        opts: [
          {
            only: ["sons", "builder"],
            t: "You kept that door well. Come back to it.",
            text: "I’d like to, Pharaoh. I sleep badly in a bed. I’ll lie across the north corner from now on, though, if it’s all the same to you, and somebody else can have the door.",
            deed: ["You gave a faithful guard his door back", { truth: 2, soldiers: 2 }],
          },
        ],
      },
      trap: {
        who: { sons: "a", guard: "scribe", builder: "b" },
        mood: "hurt",
        text: {
          sons: "It was my brother, Pharaoh. He was caught by the arm, and he couldn’t get out. I was with him. He told me to go, because of our mother, and he told me to take his ring, so that nobody would know whose hand it was. I went. I’ve told her that he’s gone to sea. I can’t go on telling her what the weather’s like there.",
          guard:
            "The guard walked into it, Pharaoh, on the second night, with a warm thread in his hand. He’s been in there four times a year. He told us that he had started with one ring, to see if anybody would notice, and that he’d been quite insulted when nobody did.",
          builder:
            "I put my hand in to feel for him, Pharaoh. I do it every year. It was only to touch the stones on the inside, because he’d touched them. I haven’t taken anything since he died. There was one ring, and that was for the oil. They were very kind to me when they got me out. The scribe was crying more than I was.",
        },
        opts: [
          {
            only: ["sons"],
            t: "Tell your mother the truth, and bury him. You won’t be punished.",
            text: "She knows, Pharaoh. She’s been setting out his bowl, and then putting it away again. I think that she was waiting for me to say it. Thank you. I’ll go in by the front door tonight. I haven’t done that for a long time.",
            deed: ["You let a thief’s family bury him", { mercy: 3, kin: 2 }],
          },
          {
            only: ["builder"],
            t: "What did I owe your husband? You’ll have it today.",
            text: "It was eleven rings, Pharaoh, and he’d taken nine. I’ve got the marks that he made on the wall at home. So there’s one that’s owing, besides mine. No, I don’t want any more than that. He was very exact.",
            deed: ["You paid a dead builder the last of his wages", { justice: 2, mercy: 1 }],
          },
        ],
      },
      pardon: {
        who: { guard: "c", other: "a" },
        mood: { sons: "calm", guard: "afraid", builder: "calm" },
        text: {
          sons: "You said that whoever did it could come and tell you, Pharaoh. It was me and my brother. My father left us the stone the way that other people leave a field. I’ve brought back what we hadn’t spent. And there’s a second stone, behind the grain store, that he never told your scribe about. I’d be glad to show you. I’d be glad to stop knowing it by myself.",
          guard:
            "You warm the thread over a lamp, Pharaoh, and you slide it under the seal, and you can lift it off whole. That’s how it’s done. I did it. I’ve told four people that I was going to come here and say so, and they all told me that nobody keeps a promise like that one. I’ve got a bag packed, in case they’re right.",
          builder:
            "It was my father, Pharaoh. He took one ring a year, out of a wall that he’d never been paid for. I thought that somebody ought to come and say so, and he can’t. My mother didn’t want me to. She said that he’d been a respectable man. I told her that this was what I was going to say.",
        },
        opts: [
          {
            t: "I keep my promises. And I’ve work for somebody who knows how it’s done.",
            text: "In the treasury, Pharaoh? You’d let me in there? I see. You’d like somebody who knows what to look for. I’ll need a lamp, and a bit of thread, and I think that the scribe had better come with me, or he’ll never sleep again.",
            deed: ["You kept your word, and gave the one who confessed a post", { truth: 3, mercy: 2 }],
          },
          {
            t: "Go free, then, and don’t let me see you here again.",
            text: "No, Pharaoh. That’s fair. I didn’t think that I’d get as far as the end of it. I’ll go out by the gate, if that’s all right, where people can see that I’m walking.",
            deed: ["You let a man go because you’d said that you would", { truth: 2, mercy: 1 }],
          },
        ],
      },
      wages: {
        who: { guard: "scribe", other: "b" },
        mood: "calm",
        text: {
          sons: "I gave some of it to my boys, Pharaoh, and the elder put his face in his hands. Then he went and dug up the kitchen floor. I’ve brought it all. He’s outside with his brother. They’d told each other that you owed it to them, you see, and as long as you did, they could sleep. And then you went and paid.",
          guard:
            "The gold’s stopped going, Pharaoh. I don’t think that it has anything to do with the widow. The guard asked me what she’d been paid for, and I told him that you had looked back eleven years to find it. He went a very odd colour. He’s asked to be moved to the stables. Do you want me to ask him why?",
          builder:
            "I put his wages in the tomb with him, Pharaoh, and I told him that it was settled. There was nobody else to tell. It was he who’d been taking them, one ring at a time, and I’d known. I’ve brought you the nine rings. He never spent one. He only liked to have them there, to show that he’d been right.",
        },
        opts: [
          {
            only: ["guard"],
            t: "Ask him, and tell him that I look back a long way.",
            text: "He’d told me before I got to the end of it, Pharaoh. He warms a thread over a lamp. I’ve asked him to show me, because I’d like to know what’s wrong with my seal, and he was really very patient about it. After that I sent him to the Medjay.",
            deed: ["You caught a thief by asking him a question", { justice: 2 }],
          },
          {
            only: ["builder"],
            t: "Keep them. He was right.",
            text: "I’ll have it written up over the door, Pharaoh, if there’s room. “He was right.” He’d never have asked for a stone with that on it. He’d only have mentioned it every day.",
            deed: ["You told a builder’s widow that he’d been right", { justice: 2, kin: 1 }],
          },
        ],
      },
    },
  },

  // The Tale of Two Brothers, about 1200 BC: a wife accuses her husband's brother, and he waits with a spear.
  brothers: {
    truths: ["younger", "wife", "neither"],
    cast: {
      a: ["The older brother", { f: 0 }],
      b: ["His wife", { f: 1 }],
      c: ["The younger brother", { f: 0 }],
    },
    who: "a",
    mood: "angry",
    text: "I brought my brother up, Pharaoh. Our parents died, and I fed him and dressed him, and he’s lived in my house like a son. Last week I came home from the fields and there wasn’t a lamp lit. My wife was lying in the dark. She told me that he’d tried to take her by force. He says that he never did. I had a spear in my hand when the Medjay came.",
    asks: [
      {
        t: "I’ll hear you with nobody else in the room, {b}.",
        who: "b",
        mood: "hurt",
        text: {
          younger:
            "I was getting down the seed for him, Pharaoh, and he came up behind me and shut the door. I bit him. Look at his hand. I nearly didn’t tell my husband, because I knew what it would do to him. He loved that boy before he ever loved me. I was right about what it would do.",
          wife: "I’ve told it once, Pharaoh, and I’d rather not go through it again. He shut the door. Or it was shut already. I don’t remember it in order. You must think that I’m lying. I haven’t slept. Would they really kill him? I hadn’t thought that my husband would pick up the spear.",
          neither:
            "It was nearly dark, Pharaoh, and somebody took hold of me from behind in the store. I hit him with the measure and he ran. He had my brother-in-law’s cloak on. I know that cloak. I mended it. I never saw his face, and I did say so, but by then nobody was listening to that part.",
        },
      },
      {
        t: "What happened in that room, {c}?",
        who: "c",
        mood: { any: "hurt", timid: "afraid" },
        text: {
          younger: {
            any: "Nothing did, Pharaoh. She’s wanted me out of that house for years, and now she’s found a way to do it. I bit my own hand, if you’re looking at it. I do that when I’m angry. Ask anybody.",
            timid:
              "I don’t know why she says it, my lord. I only went in for the seed. It was dark. She’s made a mistake. I’d never do that to him. Please don’t let him look at me like that.",
          },
          wife: {
            any: "She told me that I was strong, Pharaoh, and that she’d make me fine clothes if I stayed with her for an hour. I said that she was like a mother to me, and I picked up the seed and went out. I didn’t tell him. I thought that it would be kinder not to. I see now that it wasn’t.",
            gentle:
              "I’d rather that you asked her, my lord. I don’t want to say what she said to me. He’ll never be able to go home again if I say it. I’d sooner that he thought it was me.",
          },
          neither: {
            any: "I was in the top field until after dark, Pharaoh, and I had only a shirt on, because my cloak’s been gone since the market. I’d told them that it was gone. Has everybody forgotten? I went about for three days asking who’d seen it.",
            timid:
              "I wasn’t there, my lord. I was up in the top field, by myself, so I can’t prove it. And I lost my cloak, and I can’t prove that either. I know how it sounds. I’d think that it was me, too.",
          },
        },
      },
      {
        t: "Look at the store, and ask the neighbours.",
        who: "eyes",
        text: {
          younger:
            "There’s a woman next door, Pharaoh, who used to spin with her, and stopped coming. I asked her why. It took her a long time. He’d shut the door on her as well, at the last feast. She’d told her husband, and he told her that the boy came from a good family.",
          wife: "The store’s as neat as a temple, Pharaoh. There’s a new shirt hidden behind the grain jars, very fine work, and it’s cut for a man, and it’s too narrow for her husband. The neighbour saw the younger one go off to the field with his sack on his shoulder. He was walking quite slowly, she says, and shaking his head.",
          neither:
            "There’s a cloak in the ditch behind the store, Pharaoh, with a neat mend in it, and there’s blood on the hood. She hit him hard. Then I walked down to the harbour to see if anybody had a bad head. There’s a pedlar there with a cloth round his, and he sold the family some needles on market day.",
        },
      },
    ],
    decide: [
      {
        t: "I believe her. The younger one goes to the quarries.",
        who: "a",
        mood: "hurt",
        text: "Yes, Pharaoh. I’d like to say something to him before he goes, and I don’t know what it is. I taught him to walk. I’m going to go home now and light the lamp.",
        deed: ["You believed a woman who said that her husband’s brother had attacked her", { justice: 2 }],
        later: "her",
      },
      {
        t: "I believe him. He’s done nothing.",
        who: "b",
        mood: "hurt",
        text: "Then I’ll need somewhere to go tonight, Pharaoh, because he’ll be coming home. They both will. No, you’ve said it now. I’ll ask my sister.",
        deed: ["You didn’t believe a woman who said that she’d been attacked", { kin: -1, justice: -1 }],
        later: "him",
      },
      {
        t: "The three of you will live apart until I know more.",
        who: "a",
        text: "Then I’ll sleep in the field, Pharaoh. She can have the house, and he can go to my uncle. I’d been wondering which of them I ought to be able to look at. If I’m by myself I needn’t choose, for a while.",
        deed: ["You kept a family apart until the truth was known", { mercy: 1, justice: 1 }],
        later: "apart",
      },
    ],
    blame: [
      {
        t: "{b}, you lied, and it nearly killed him. You’ll leave.",
        who: "b",
        mood: { wife: "afraid", other: "hurt" },
        text: {
          wife: "Yes, Pharaoh. I said it, and then I couldn’t get it back in again. He’d looked at me as if I was his mother. I only wanted him to stop looking like that. I never thought about the spear.",
          other:
            "I told you what happened to me, Pharaoh, and you’ve told me that it didn’t. I’ll go. I’ll say it just once more, so that somebody here has it in their ears. It happened.",
        },
        deed: ["You sent away a wife whom you didn’t believe", { justice: 1, kin: -1 }],
        later: "wifeout",
      },
      {
        t: "{a}, you picked up the spear before you’d asked anybody.",
        who: "a",
        mood: "hurt",
        text: "I did, Pharaoh. I had it by the door, for snakes. I don’t remember getting it. I remember that it was in my hand, and he was running, and I thought, he runs just the way that I taught him. I’ll take whatever it is.",
        deed: ["You punished a man for lifting a spear against his own brother", { justice: 2, kin: 1 }],
        later: "spear",
      },
    ],
    later: {
      wifeout: {
        who: { wife: "a", other: "b" },
        mood: "hurt",
        text: {
          younger:
            "I’ve come back, Pharaoh, because there’s been another one. She’s fourteen. She’s his neighbour’s girl. She came to me, because I was the one who’d said it first. My husband’s outside. He can’t come in. He believed you, you see, and he told her family that his brother was a good boy.",
          wife: "She’s written to me, Pharaoh. She’d hoped that he’d stay with her, and he wouldn’t, and she was ashamed. My brother and I live in that house, and we’re very careful with each other. He’s put the lamp where I can see it from the field. He lights it himself, every evening, before it’s dark.",
          neither:
            "They found the pedlar, Pharaoh. He had a scar on his head, just where I’d told you that I’d hit somebody. He’d bought my brother-in-law’s cloak at the market. So it did happen, and it wasn’t him, and I’d never said that it was. My husband’s come to my sister’s door every day with bread. I haven’t opened it yet.",
        },
        opts: [
          {
            only: ["younger"],
            t: "I should have believed you. He goes to the quarries today.",
            text: "She’s here, Pharaoh, the girl. She’s holding on to my dress. Could you say that part again, so that she can hear it? The first part.",
            deed: ["You told a woman that you should have believed her", { truth: 3, justice: 3 }],
          },
          {
            only: ["neither"],
            t: "You told the truth, and I sent you away. I’m sorry for it.",
            text: "Thank you, Pharaoh. I didn’t know how much I’d been waiting for that. I thought that it was him I wanted to hear it from. I think that I’ll open the door tomorrow. I’ll let him stand there for a bit first.",
            deed: ["You said sorry to a woman whom you hadn’t believed", { truth: 3, mercy: 1 }],
          },
        ],
      },
      spear: {
        who: { younger: "b", other: "c" },
        mood: { younger: "hurt", other: "calm" },
        text: {
          younger:
            "You punished the one man who’d believed me, Pharaoh. He’s carrying stones. His brother has the house and the fields, and he’s got the lamp lit and his feet on my table. I sleep at my sister’s with a chest against the door. I’m not asking you for anything. I just wondered if you knew which of them you’d left there.",
          wife: "I went to see him, Pharaoh, in the place where you’d sent him. I told him what she’d said to me on that day. I should have done it at the time. He put down his basket. He asked me if I’d been frightened of him. I said that he throws very badly. We both know that he doesn’t.",
          neither:
            "They’ve caught a pedlar with my cloak, Pharaoh. So it wasn’t me, and she hadn’t lied, and my brother had been ready to kill me for a bit of cloth. He’s served his time for it. He came home, and he took the spear and made a bean pole out of it. It’s a very long one. The beans are doing well.",
        },
        opts: [
          {
            only: ["younger"],
            t: "I left the wrong one. He’ll be gone by tonight.",
            text: "And my husband, Pharaoh? He’s to come home? Then I’ll go back there. I’ll clean that table first. I’m going to clean it with sand.",
            deed: ["You sent a guilty man away at last, and a husband home", { justice: 3, truth: 2 }],
          },
        ],
      },
      her: {
        who: { younger: "b", other: "a" },
        mood: { younger: "calm", other: "hurt" },
        text: {
          younger:
            "The woman next door came to see me, Pharaoh, after he’d gone. Then there was another one, from across the ditch. We sit in my kitchen. My husband doesn’t ask what it’s about. He fetched the good chairs, and he went out again, and he stayed out until it was dark. He’s started to light the lamp himself.",
          wife: "She’s told me, Pharaoh. It wasn’t him. It was she who asked him, and he said no, and she was afraid that he’d tell me. She said it while I was eating. I’d just told her that I missed the way he sings to the cows. I went as far as the quarry and I couldn’t make myself go in. What do I say to him?",
          neither:
            "They’ve caught a man, Pharaoh, a pedlar, in another village, in somebody else’s cloak. He’s told them about our store. My wife fell down when she heard it. She’d said from the start that she hadn’t seen a face. I was the one who said whose cloak it was. I said it very loudly. I had a spear.",
        },
        opts: [
          {
            only: ["wife", "neither"],
            t: "Go in and fetch him. I’ll write that I was wrong.",
            text: "He’ll be thin, Pharaoh. He never eats if there’s nobody to tell him to. I’ll take the bread that he likes. If you’ve written it down, then I can just hold it out to him, and I won’t have to begin.",
            deed: [
              "You brought an innocent man home from the quarry, and said that you’d been wrong",
              { truth: 3, justice: 2 },
            ],
          },
        ],
      },
      him: {
        who: { wife: "c", other: "b" },
        mood: "hurt",
        text: {
          younger:
            "He’s done it again, Pharaoh, to the woman next door. You told him that he’d done nothing, and he’s been saying so ever since to everybody he meets. My husband has asked me to forgive him, and I’m thinking about it. I didn’t come here for that. I came so that somebody will believe her.",
          wife: "My brother has asked me what she really said to me that day, Pharaoh, and I’ve told him that I don’t remember. She’s at her sister’s. He walks down there at night and stands across the road. I know that he does, because I follow him, in case he’s taken the spear. He never has. I think that he wants her to come out.",
          neither:
            "Somebody else has been caught, Pharaoh, with a cut on his head that I gave him. It was never my brother-in-law. I said that I hadn’t seen a face. So you were right about him, and you were wrong about me. I was attacked. People heard you say that he’d done nothing, and they took it to mean that nothing had been done.",
        },
        opts: [
          {
            only: ["younger"],
            t: "I believe her, and I should have believed you. He goes today.",
            text: "I’ll tell her that, Pharaoh, in those words. She’s sitting outside with my husband. He walked here beside her with a lamp. He hasn’t said anything yet, but he held it up the whole way.",
            deed: [
              "You believed the second woman, and said that you should have believed the first",
              { justice: 3, truth: 2 },
            ],
          },
          {
            only: ["neither"],
            t: "I’ll have it cried in your street that you told the truth.",
            text: "Would they do it by the well, Pharaoh? That’s where they stop talking when I come. My brother-in-law has offered to stand there next to me. He knows what it’s like, he says, from the other side.",
            deed: ["You cleared the name of a woman who’d been called a liar", { truth: 2, justice: 2 }],
          },
        ],
      },
      apart: {
        who: "a",
        mood: { younger: "hurt", other: "calm" },
        text: {
          younger:
            "He shut a door on my uncle’s daughter, Pharaoh. So now I know. I’d been lying out there in the field at night making up reasons, and some of them were very good. I’ve brought him here myself. I held on to his arm the whole way, as I used to when he was small, and he never once asked me where we were going.",
          wife: "My wife sent for me, Pharaoh, and told me the truth of it. She’d asked him, and he’d said no. She said that she would rather tell me in an empty house than go on living in a full one. I haven’t decided what I’m going to do. But my brother’s home. He walked in, and hung up his hat, and asked if the cows had been fed.",
          neither:
            "They’ve caught a pedlar with a broken head and our cloak, Pharaoh. It was neither of them. I’ve been sitting in that field all this time, hating one of them on the even days and the other on the odd days. We’ve all had supper. Nobody knew who ought to speak first, and then the lamp went out, and we all got up at once.",
        },
        opts: [
          {
            only: ["younger"],
            t: "You’ve done enough. The Medjay will take him from here.",
            text: "I’d like to let go of him myself, Pharaoh. I’ll only be a moment. Then I must go home. I’ve got to tell my wife that I know, and I’ve got to think of a way to say it that isn’t about me.",
            deed: ["You took a guilty man from the brother who’d brought him in", { justice: 3, kin: 1 }],
          },
        ],
      },
    },
  },

  // The Instruction of Ankhsheshonq: he heard of a plot from a friend, argued against it, and didn't report it.
  knew: {
    truths: ["friend", "waiting", "tried"],
    cast: {
      a: ["Knew for a month, and said nothing", { f: 0 }],
      b: ["Was listening behind the curtain", { f: 1, young: 1 }],
      c: ["His friend, who made the plot", { f: 0 }],
    },
    who: "vizier",
    mood: "angry",
    text: "Four people had planned to kill you at the new year, Pharaoh, and all four are locked up. But there’s a fifth. {a} keeps your letters. The one who planned it is his oldest friend, and told him everything a month ago. He argued against it, and then he went back to his desk. He’s bowed to you every morning since. It was a servant girl, {b}, who came and told us.",
    asks: [
      {
        t: "Why didn’t you tell me, {a}?",
        who: "a",
        mood: { any: "hurt", timid: "afraid" },
        text: {
          friend: {
            any: "Because you’d have killed him, Pharaoh. We learned to read from the same page. I thought that if I had another week I could talk him out of it. I sat beside your door every night, in case I couldn’t. You asked me once why I looked so tired.",
          },
          waiting: {
            any: "I was considering it, Pharaoh. These things are often only talk, and I’d have looked very foolish. I made a few notes. I thought it best to see how matters developed, so that I could give you a full account.",
            timid:
              "I was going to, my lord. I was waiting for the right moment. I didn’t know which way it would, I mean, I didn’t know if it was serious. You mustn’t think that I wanted it to happen. I only didn’t want to be the one who’d said.",
          },
          tried: {
            any: "I did tell you, Pharaoh. I wrote it down and put it with the morning letters, on the top, with a red mark. You were ill that day, and the vizier took the letters. I waited for somebody to say something. Nobody ever did, and I began to think that you knew and had your reasons.",
          },
        },
      },
      {
        t: "What did you hear, {b}?",
        who: "b",
        mood: "afraid",
        text: {
          friend:
            "He was crying, my lord. He said, “You’ve got a daughter. You’ve got a good chair. What more do you want?” Then the other one laughed at him, but he put his hand on his neck, like that, the way you would with your brother. I wasn’t meant to see it. I came to tell you because I didn’t think that either of them was going to.",
          waiting:
            "He asked a lot of questions, my lord. He asked who’d be pharaoh afterwards, and who would keep the letters. He said that it was a terrible idea. But he said it as my aunt does about cake. And when he left he said, “You haven’t spoken to me.”",
          tried:
            "He was so angry that he broke a cup, my lord. He said, “I’m going straight to him.” And he did go out. So I waited, and nothing happened, and it was days, and then I thought that I’d better go myself. I thought that they must have caught him on the stairs.",
        },
      },
      {
        t: "Bring up the friend. Did you count on {a}?",
        who: "c",
        text: {
          friend:
            "On him, Pharaoh? No. He nagged me every night for a month. He’d walk home with me, and stop at the corner, and start again from the beginning. I’d nearly given it up, you know. I told him so. It was the day before you came for us, and he went away so happy that he forgot his sandals.",
          waiting:
            "He never said yes, Pharaoh. He never says yes. But he asked me what day it would be, so that he could arrange to be away. I thought that this was very like him. If it had gone well, he’d have been the first one through the door with a pen.",
          tried:
            "He told me to my face that he was going to report me, Pharaoh. So I sat up all night with a knife, waiting for you to come. Nobody came. I thought, well, then the pharaoh’s own letters aren’t safe with him, and somebody up there must be on my side. I’ve been wondering who.",
        },
      },
      {
        then: true,
        t: "Look through his papers.",
        who: "eyes",
        text: {
          friend:
            "There are eleven letters to you, Pharaoh, and not one of them’s finished. They all begin very well. In the last one he’s only written “Pharaoh”, and then there’s a mark where the pen has rested for a long time.",
          waiting:
            "He’s very tidy, Pharaoh. There are two letters here, both dated for the day after the new year. One of them congratulates you on your escape. The other’s for whoever came next, and it says that he’d always had his doubts about you.",
          tried:
            "There’s a copy, Pharaoh, dated a month ago, with four names in it. He keeps a copy of everything. So the real one was sent. I went to look in the vizier’s basket, and it was still there, at the bottom, under a complaint about a goat. The vizier hasn’t asked me what I was looking for, but he’s asked me twice if I’d found it.",
        },
      },
    ],
    decide: [
      {
        t: "He knew, and that’s enough. He dies with the others.",
        who: "a",
        mood: "calm",
        text: "Yes, Pharaoh. I thought that it would be that. Your letters from the coast are in the left-hand box, and you’ve still got to answer the one about the timber. I’m sorry. I don’t know why I should be thinking about the timber.",
        deed: ["You had a man killed for keeping quiet about a plot", { justice: 1, mercy: -3 }],
        later: "dead",
      },
      {
        t: "He’ll go to prison, and he can have a pen there, but no papyrus.",
        who: "a",
        text: "Thank you for the pen, Pharaoh. I’ve got a son. He’s nine, and there are a great many things that I was going to tell him when he was older. I dare say that I’ll find something to write on. The wine comes in jars there, I suppose, as it does everywhere.",
        deed: ["You sent a man to prison for keeping quiet about a plot", { justice: 2, mercy: 1 }],
        later: "prison",
      },
      {
        t: "Go back to your desk. Next time, wake me.",
        who: "vizier",
        mood: "hurt",
        text: "Back to the desk, Pharaoh? With your letters? It isn’t my place to say so. I’ll have it written down that I was standing here. I only hope that you know him better than he knew his friends.",
        deed: ["You kept a man who’d known of a plot and not told you", { mercy: 3, old: -1 }],
        later: "desk",
      },
    ],
    blame: [
      {
        t: "Vizier, my letters pass through your hands. Not after today.",
        who: "vizier",
        mood: "hurt",
        text: {
          tried:
            "Mine, Pharaoh? I don’t see what they’ve got to do with this. There may be something at the bottom of the basket. I’d have to look. You were ill, and I was reading for two people. I’d prefer it if nobody else looked before I did.",
          other:
            "As you wish, Pharaoh. I’ve brought you a traitor, and I’m to lose the letters for it. I’ll have the basket sent over. You’ll find that there’s nothing in it about this. He never wrote.",
        },
        deed: ["You took the morning letters out of your vizier’s hands", { truth: 1, old: -1 }],
        later: "basket",
      },
    ],
    later: {
      basket: {
        who: { tried: "vizier", other: "a" },
        mood: { tried: "afraid", other: "calm" },
        text: {
          friend:
            "The letters come straight to me now, Pharaoh, and I bring them to you. There are so many. I’d never noticed how much the vizier did before you were awake. He didn’t lose any warning, because I never sent one. I’ve told him so. He thanked me, and then he showed me how he used to sort them.",
          waiting:
            "I bring you all the letters myself now, Pharaoh, and I find that people are very friendly to me. One of them gave me a ring. I didn’t ask for it. The vizier never had a ring from anybody, and I thought that perhaps you’d like to know that. I don’t think that I ought to be the only one who opens them.",
          tried:
            "I’ve found it, Pharaoh. I went through the basket on my own floor, at night. It was under a complaint about a goat. It has a red mark on it, and four names. I saw that mark on the day that it came, and I thought, that’s only him, he puts red on everything. You might have been killed by it. I’ve brought you my chain.",
        },
        opts: [
          {
            only: ["tried"],
            t: "Keep your chain. You brought it to me yourself.",
            text: "I nearly didn’t, Pharaoh. I had the lamp in my other hand, and it’s very dry stuff, papyrus. I’ll go down and say it to him as well. I’ve been calling him a traitor in front of people for months.",
            deed: ["You forgave a vizier who’d owned up to a lost letter", { mercy: 2, truth: 2 }],
          },
          {
            only: ["tried"],
            t: "I’ll take the chain. That letter could have cost me my life.",
            text: "Yes, Pharaoh. I’d have said the same to anybody else. I’ll ask you to read the one about the goat before you do anything more. She’s been waiting even longer than he did.",
            deed: ["You shamed a vizier for a warning that he’d never opened", { justice: 2, old: -1 }],
          },
          {
            only: ["friend", "waiting"],
            t: "From now on, you and the vizier open them together.",
            text: "At one table, Pharaoh? He hums. No, I think that it’s right. If each of us knows that the other’s seen it, then neither of us can sit on it for a month. I’ll bring a second lamp.",
            deed: ["You had two people open your letters, so that none could be lost", { truth: 2 }],
          },
        ],
      },
      dead: {
        who: { tried: "scribe", other: "b" },
        mood: "hurt",
        text: {
          friend:
            "I’m the one who told on them, my lord. His wife came to the kitchen door. I thought that she was going to hit me. She’d brought me his letters to you, all eleven, because she can’t read, and she wanted to know whether he’d been going to tell. I read them to her. I said that yes, he had been.",
          waiting:
            "I’m the one who told on them, my lord. They’ve given me his room, and I found a box under the floor. He’d been writing down what everybody at court says about you, for years. There’s a price next to some of the names. I haven’t shown it to anybody. I’m a bit frightened of how many there are.",
          tried:
            "I’ve found his letter, Pharaoh, in the vizier’s basket. It has a date on it. It has all four names, and a red mark, and at the bottom he’s written, “I am his friend, and I ask you to be quick, so that he has no time to do it.” He’d told you. He told you a month before the girl did.",
        },
        opts: [
          {
            only: ["friend", "tried"],
            t: "His son will be taught here, as if he were one of mine.",
            text: "He’s nine, Pharaoh. He’ll ask where his father used to sit. I’ll have to show him. I’ll put him somewhere else to begin with, by a window, and we’ll see if he comes to it by himself.",
            deed: ["You brought up the son of a man you’d had killed", { kin: 3, mercy: 1 }],
          },
          {
            only: ["waiting"],
            t: "Burn it. I won’t be told what frightened people say.",
            text: "All of it, my lord? It burned very quickly. I did see one thing before it went. There’s a page about you, and it says that you always thank the people who bring in the lamps. He hadn’t put a price on that.",
            deed: ["You burned a dead man’s list of what people say", { mercy: 3, truth: 1 }],
          },
        ],
      },
      prison: {
        who: "eyes",
        mood: "calm",
        text: {
          friend:
            "The jailer sent this up, Pharaoh, and I thought that you’d want to see it. It’s a basket of broken wine jars, and they’re covered in writing. It’s advice to his son. “Do not say that you will do it tomorrow.” There’s one that says, “If you have grown up with a man and he does well, do not leave him when he does badly.” He’s crossed that one out, and then he’s written it again underneath.",
          waiting:
            "The jailer sent this up, Pharaoh. It’s a basket of broken wine jars with writing on them. It’s advice to his son, and it’s all very sound. “Do not be the first to speak.” “Learn how your master sits.” But I read right to the bottom, and on the last piece it says, “I have been careful all my life, and look where I am writing this.”",
          tried:
            "The jailer sent up a basket of broken wine jars, Pharaoh, with writing on them, for his son. Most of it’s advice. But on one of them it says, “When you write to a pharaoh, put it into his own hand.” So I went and looked through the vizier’s old letters. He did write to you. It’s been lying there ever since.",
        },
        opts: [
          {
            t: "Let him go home and read it to the boy himself.",
            text: "He’ll want the jars, Pharaoh. There are four more baskets down there, and the jailer has got them in order. I don’t think that he’ll like to see them go. He’s been reading them to his own children.",
            deed: ["You let the man who’d kept quiet go home to his son", { mercy: 3, kin: 2 }],
          },
          {
            t: "Send him papyrus. He stays where he is.",
            unlike: "very gentle, very devout",
            text: "I’ll see that it’s good papyrus, Pharaoh. The boy can come and fetch it when it’s done. I’ll ask the jailer to look the other way for as long as it takes to hand over a book.",
            deed: ["You sent a prisoner papyrus to finish a book for his son", { mercy: 1, justice: 1 }],
          },
        ],
      },
      desk: {
        who: "a",
        mood: { waiting: "afraid", other: "calm" },
        text: {
          friend:
            "You told me to wake you, Pharaoh, and it isn’t much, and it’s very late. I heard two men in the harbour talking about your barge. It may be nothing. I’d got as far as my own bed, and I had one foot in it. Then I thought about how that went the last time, so I’ve come in my nightshirt.",
          waiting:
            "I’ve been offered something, Pharaoh. It was a house, and a good one, for a look at your letters. I said that I’d think about it. I always say that. Then I went home and I did think about it, and I found that I was already deciding where to put the chairs. So I’ve come here instead. I don’t altogether know why. I’ve brought you his name.",
          tried:
            "I’ve put today’s letters into your own hand, Pharaoh, as I do now. The top one’s been a long time on the way. I found it in the vizier’s basket this morning, with my red mark on it. I don’t say that he hid it. It was under something about a goat. But I’d like to be there when you ask him, if you’re going to.",
        },
        opts: [
          {
            only: ["friend", "waiting"],
            t: "You did right to come. Sit down, and tell me all of it.",
            text: "It was much easier than I’d thought it would be, Pharaoh. You only have to begin. I wish that somebody had told me so when I was a boy. I shall put it in something for my son.",
            deed: ["You listened to a man who had once kept quiet", { truth: 2, mercy: 1 }],
          },
          {
            only: ["tried"],
            t: "I never had it. I doubted you, and I’m sorry.",
            text: "I’d thought of a good many things that you might say, Pharaoh, and it wasn’t one of those. I’ll file it. No, I won’t. I’ll put it back in the basket with your answer on it, on the top, and I’ll leave it there for him to find.",
            deed: ["You told a man that you were sorry you’d doubted him", { truth: 3, justice: 1 }],
          },
        ],
      },
    },
  },
};
