// The last seven cases at court that begin from something real and written down, in the same shape as
// trials-from-writings.js. `blame` is for punishing one of them and nobody else.
// What each one rests on is in ideas/events-from-history/sixty-more.md. The people and what they say are made up.

export const LAST_TRIAL_STORIES = {
  // The life of Weni, about 2300 BC: a charge against a queen was heard in secret, and he never says what it was.
  secret: {
    truths: ["lie", "letters", "child"],
    cast: {
      a: ["Your cousin, who lives in the palace", { f: 1 }],
      b: ["Combs your cousin’s hair", { f: 1, young: true }],
      c: ["Judge who can keep quiet", { f: 0, old: 1 }],
    },
    who: "vizier",
    text: "I’ve had the doors shut, Pharaoh, because this is about somebody in your own house. The girl who combs your cousin’s hair says that your cousin’s been writing letters at night, and hiding them, and that they go out by the kitchen. I haven’t told anybody else. I’ve only brought the three of them. It has to be heard, but I don’t think that it has to be heard by everybody.",
    asks: [
      {
        t: "What are the letters, {a}?",
        who: "a",
        mood: { letters: "angry", other: "hurt" },
        text: {
          lie: {
            any: "There aren’t any, Pharaoh. You can have my rooms turned out. I scolded her last week over a broken comb, and I said that she’d have to leave. I wouldn’t have really done it. I suppose that she got in first.",
            guarded:
              "I haven’t written any, Pharaoh, and I don’t like being asked with the doors shut. You’ve known me since we were small. If you need a girl with a comb to tell you what I am, then I don’t know what I could add.",
          },
          letters: {
            any: "They’re to my uncle in the Delta, Pharaoh, about nothing at all. I tell him who’s been to see you, and who’s out of favour. Everybody writes to their uncle. I only sent them by the kitchen because the scribes gossip.",
            timid:
              "He asked me to, Pharaoh. My uncle. He wanted to know when your guard changes. I told him that I didn’t know, and he wrote again, and he said that my mother isn’t safe where she is. I’ve been so frightened. I’m glad that you’ve got them.",
          },
          child:
            "They’re to my husband, Pharaoh. You didn’t know that I had one. He’s a boatman. We did it properly, in front of his mother. I’m going to have a child in the spring, and I’ve been letting out my dresses at night, and I didn’t know how to begin telling you.",
        },
      },
      {
        t: "Did you see the letters yourself, {b}?",
        who: "b",
        mood: { lie: "afraid", other: "calm" },
        text: {
          lie: {
            any: "I saw something white, Pharaoh, and she put it under the bed very quickly. It could have been a letter. What else would she be hiding? I’ve got to think of the pharaoh’s safety, haven’t I? Everybody says so.",
            open: "No, Pharaoh. I made it up. She was going to send me home, and there are six of us at home, and there isn’t any bread. I told one person, and I thought that it would only be a bit of trouble for her. Nobody told me about the doors.",
          },
          letters:
            "I carried two of them, Pharaoh. She gave me a bracelet for it. I can’t read. But the man who took them at the kitchen door had soldier’s hands, and he counted the guards on his way out. He moved his lips.",
          child:
            "I saw her writing, Pharaoh, and she was crying and smiling at once. I didn’t mean her any harm. The cook asked me why she’s eating so much, and I told him, and he told somebody, and this morning the vizier sent for me. I’ve done her hair every day for four years.",
        },
      },
      {
        t: "What have you noticed, {c}?",
        who: "c",
        text: {
          lie: "That nobody has brought me a letter, Pharaoh. I asked for one as I came in. If there had been any, somebody would have kept it, because people do. I also notice that the girl’s hands are shaking, and that your cousin’s are not.",
          letters:
            "That there’s a loose brick by her bed, Pharaoh. I’m an old man, and I sat down there to rest my legs. I’ve got what was behind it here. I haven’t read it out. It asks about your guard, and it’s been answered, but only with lies. She’d written that there are forty men at your door.",
          child:
            "That she keeps one hand in front of her, Pharaoh, and doesn’t know that she’s doing it. My wife did that five times. I don’t think that there’s a crime in this room. I think that there’s somebody who’s about to need a bigger one.",
        },
      },
    ],
    decide: [
      {
        t: "{c} will hear it alone, and only I will read it.",
        who: "c",
        mood: "calm",
        text: "Then I’ll write it with my own hand, Pharaoh, and I’ll put down that it was heard. I won’t put what it was. If people ask me about it when I’m dead, they’ll have to be content with knowing that you trusted me.",
        deed: ["You had a charge against your own house heard in secret", { justice: 1, kin: 2, truth: -1 }],
        later: "alone",
      },
      {
        t: "Open the doors. My house is judged like any other.",
        who: "a",
        mood: "hurt",
        text: "In front of all of them, Pharaoh? They’ve been out there with their ears on the wood since we came in. I’ll stand up straight. I hope that you know what you’re opening.",
        deed: ["You had your own cousin judged in the open hall", { justice: 3, kin: -2 }],
        later: "open",
      },
      {
        t: "There’s nothing to hear. Burn what’s been written.",
        who: "vizier",
        mood: "hurt",
        text: "All of it, Pharaoh? As you wish. I’ll do it myself. I’d only say that when you burn a thing, people can see the smoke. They’ll think of something to go with it.",
        deed: ["You burned what was said about your own house", { kin: 2, truth: -3 }],
        later: "burned",
      },
    ],
    blame: [
      {
        t: "{a}, you’ll leave my palace, and you won’t come back.",
        who: "a",
        mood: "hurt",
        text: "Where will I go, Pharaoh? I’ve lived here since I was six. No, don’t answer that. I’ll take my own things, and I’ll leave everything that you ever gave me on the bed, so that nobody needs to count it.",
        deed: ["You sent your own cousin away from the palace", { justice: 1, kin: -3 }],
        later: "cousingone",
      },
      {
        t: "{b}, you’ve carried tales about my family. Go home.",
        who: "b",
        mood: "hurt",
        text: "Yes, Pharaoh. Who’ll do her hair tomorrow? There’s a knot behind the left ear that you have to hold while you do it, or it hurts her. I’ll tell somebody on my way out.",
        deed: ["You sent a servant home for what she’d said about your family", { justice: 1, bread: -1 }],
        later: "girlgone",
      },
    ],
    later: {
      alone: {
        who: { child: "a", other: "c" },
        mood: "calm",
        text: {
          lie: "The record’s in your chest, Pharaoh, and it says that a matter was heard. But somebody’s been at the chest. Your scribe came to me and asked what the matter was. I said that I was old, and that I’d forgotten. I’ll tell you, though. The girl confessed to me that evening, and your cousin asked me to find her brothers some work.",
          letters:
            "I left out one line, Pharaoh, and I think that I should tell you which. She’d been sending your enemies the wrong numbers for a year, and she’d never said so to anybody. I didn’t want it written down, in case they read it. Her uncle came to your gate last month with thirty men, and he met two hundred.",
          child:
            "It’s a boy, Pharaoh! The old judge held him first, because he was passing. He wrote in your record that a matter was heard, and that it weighed as much as a goose. My husband’s been given work on your barge. He’s so afraid of you that he rows twice as hard when you look at him.",
        },
      },
      open: {
        who: { lie: "b", letters: "a", child: "a" },
        mood: "hurt",
        text: {
          lie: "I said it all again in front of them, Pharaoh, the lie, because there were so many people and I couldn’t stop. She was let off, but they still whisper when she walks past. She came to my mother’s house with a sack of bread, and she said that she knew what it’s like when it runs out. I’d like to go back into that hall, and say it properly.",
          letters:
            "Well, they all know now, Pharaoh, and so does my uncle. He heard within a week that I’d been sending him the wrong numbers. They’ve taken my mother out of her house. I’d kept her safe for a year by lying very carefully, by myself. I wish that you’d asked me what was in them before you opened that door.",
          child:
            "They laughed, Pharaoh. A boatman! I could hear it going back through the hall, from one to the next. But an old woman whom I’d never met before pushed all the way to the front, and she put a baby’s blanket in my hands. It’s a girl. I’ve called her after that woman, and I still don’t know who she was.",
        },
        opts: [
          {
            only: ["lie"],
            t: "The doors are open. Say it now.",
            text: "Now, Pharaoh? With my hair like this? Yes. I’ll stand where she stood. Could she come too? I’d like to say it to her, and let the others listen.",
            deed: ["You let a girl take back a lie in the same hall where she’d told it", { truth: 3 }],
          },
          {
            only: ["letters"],
            t: "Then the Medjay will bring your mother here tonight.",
            text: "She’s got a bad hip, Pharaoh, and she’ll argue with them. Tell them that I’ve got the blue bowl. She’ll know that it’s really me. We agreed on it when I was small, in case anybody ever came to fetch me.",
            deed: ["You sent the Medjay to save your cousin’s mother", { kin: 3, mercy: 1 }],
          },
        ],
      },
      burned: {
        who: { child: "a", other: "vizier" },
        mood: { child: "calm", other: "hurt" },
        text: {
          lie: "They’ve made up something to go with the smoke, Pharaoh. I’ve heard three versions, and in the worst one your cousin poisoned somebody. The girl who began it has been trying to tell people that it was a lie. They won’t have it. They say that you paid her to say so.",
          letters:
            "I burned what I was given, Pharaoh. It was letters about your guard. Your cousin has come to me since, by herself. She’d been sending your enemies the wrong numbers, and she’d wanted you to know it, and you wouldn’t hear. If I’d read them before I lit the fire, we’d have known who was asking.",
          child:
            "I’ve had to tell you some other way, Pharaoh, since you wouldn’t listen, so I’ve brought him with me. He’s three weeks old. His father’s a boatman, and we’re married, and that’s what the letters were. You can burn those if you like. He’s a bit damp for it.",
        },
      },
      cousingone: {
        who: { lie: "b", other: "c" },
        mood: "hurt",
        text: {
          lie: "She never wrote any letters, Pharaoh. I said it because she was going to send me home. She’s living in one room by the tanners, and I went there to do her hair, because I couldn’t think what else to do. She let me. Neither of us said anything. I did the knot last.",
          letters:
            "Your cousin was guarding you, Pharaoh. I’ve been through the letters again, slowly. Every number in them is wrong, and it’s wrong in the way that would have got her uncle caught. She’s with him now, because you sent her there. I don’t suppose that he’s been kind about it.",
          child:
            "I went to see her, Pharaoh, because it bothered me. She’s got a boat, and a husband who sings, and a very small daughter. She’s brown, and she laughs. She asked after you. I’d been ready to tell you that she was unhappy. I think that you’re the one who’s lost something.",
        },
        opts: [
          {
            t: "Bring her home. I should have listened longer.",
            text: "I’ll go at once, Pharaoh, before you can think of a better way to put it. I’d leave it just as it is. People don’t often hear that from you.",
            deed: ["You called your cousin home and said that you’d been wrong", { kin: 3, truth: 2 }],
          },
        ],
      },
      girlgone: {
        who: "a",
        mood: { letters: "afraid", other: "calm" },
        text: {
          lie: "I had her found, Pharaoh, the girl. You were right to send her away, and I’m not saying that you weren’t. She’d made it all up. But there are seven of them in that house, and I counted four bowls. I’ve got her sister combing my hair now. She pulls.",
          letters:
            "She’d told you the truth, Pharaoh. I had written those letters. My uncle wanted to know about your guard, and I sent him wrong answers, because he’s got my mother. And I stood there and let you send the girl home for it. I’ve had to do my own hair since then. I think about it every morning.",
          child:
            "I’ve come about the girl, Pharaoh. What she’d told you was true, only she’d got hold of the wrong end of it. I’m married, and I’m having a child, and those were letters to its father. She’d be so good with a baby. I’d like her back, if you can stand the sight of either of us.",
        },
        opts: [
          {
            only: ["letters"],
            t: "We’ll fetch your mother first, and then the girl.",
            text: "In that order, Pharaoh? Yes. Then he’ll have nothing left to hold over me. I’ll write him one more letter, and I’ll tell him that you’ll be away. He’ll come himself, for that.",
            deed: [
              "You used your cousin’s letters to catch the man who was threatening her",
              { justice: 2, kin: 2 },
            ],
          },
          {
            only: ["child"],
            t: "I’d like to see both of you. And meet the father.",
            text: "He’ll need a week’s warning, Pharaoh, and a shirt. I’ve told him that you’re really very ordinary at home. He said that this was the worst thing that he’d ever heard anybody say.",
            deed: ["You welcomed your cousin’s husband, who was a boatman", { kin: 3 }],
          },
        ],
      },
    },
  },

  // The Coptos Decree, about 1600 BC: punished from son to son for ever, and so was anybody who asked for mercy.
  nomercy: {
    truths: ["forced", "paid", "kind"],
    cast: {
      a: ["Daughter of the man who hid your enemy", { f: 1, young: true }],
      b: ["Hid your enemy in the temple", { f: 0 }],
      c: ["Priest of the same temple", { f: 0, old: 1 }],
    },
    who: "vizier",
    text: "This man hid one of your enemies in the temple, Pharaoh, for eleven nights. I’ve written the usual words. He loses his post and his bread, and so do his children and their children, for ever, and his name’s to be cut out. At the bottom it says that anybody who asks for mercy for him will be punished as well. That’s his daughter there. She’s read it to the end, and she’s still standing.",
    asks: [
      {
        t: "You know what it says at the bottom, {a}?",
        who: "a",
        mood: "afraid",
        text: {
          forced: {
            any: "Yes, Pharaoh. I’m asking anyway. I was in the house when that man came over the wall with a knife. My father looked at the knife, and then he looked at me and my little brother, and he said, “I know a place where nobody will look.” That’s all that he ever did.",
            timid:
              "Yes, my lord. I’ve got a little brother, and he’s four, and it says “for ever”. He can’t even say it. I thought that if I asked, and I got punished, then perhaps you wouldn’t need to do him as well.",
          },
          paid: "Yes, Pharaoh. I’m not going to tell you that he didn’t do it. I found the gold, and I asked him about it, and he said that it was for my wedding. I didn’t want it. I’ve brought it here. I’m only asking about my brother, who’s four, and hasn’t done anything yet.",
          kind: {
            any: "Yes, Pharaoh. My father would have hidden you, if you’d been the one who came to the door bleeding. He’d have hidden anybody. We’ve had thieves in our kitchen, and a goat with three legs. He didn’t ask that man who he was until the fourth day.",
            brave:
              "I can read, Pharaoh. It says that I’m not allowed to say this, so I’ll say it quickly. He’s the best man that I know. If your law can’t tell the difference between him and a traitor, then somebody should tell you so, and there’s nobody else here who’s going to.",
          },
        },
      },
      {
        t: "Why did you hide him, {b}?",
        who: "b",
        mood: { paid: "afraid", other: "hurt" },
        text: {
          forced:
            "It doesn’t matter why, Pharaoh. I did it. I’d ask you not to listen to my daughter. She was asleep, and she doesn’t know anything about it. She wasn’t there. Please write down that she wasn’t there.",
          paid: {
            any: "I thought that he was only a debtor, Pharaoh, running from somebody. He offered to pay for his bed. One doesn’t ask too much. I see now that it was a great deal of gold for a bed.",
            open: "For gold, Pharaoh. I knew who he was. I told myself that he’d be gone in a night, and that nobody would be hurt by it. Then I had to go on telling myself that for eleven nights. I’d like you to punish me and be quick about it. She’s looking at me.",
          },
          kind: "He was bleeding on the step, Pharaoh, and it’s a temple. I washed his foot. When I found out who he was, I told him that he’d have to go as soon as he could walk. It took him another week. I suppose that I could have looked at the foot less carefully.",
        },
      },
      {
        t: "And you, {c}? You sleep there. Eleven nights?",
        who: "c",
        mood: { forced: "calm", other: "afraid" },
        text: {
          forced:
            "I heard somebody crying in the store, Pharaoh, on the first night. I thought that it was a cat. I’ve asked myself since then if I really thought so. He was standing outside that door all night, the father, with his arms spread out, as if he could keep it shut.",
          paid: {
            any: "I knew, Pharaoh. I had a share in the gold. It was a small one. He never told you that, did he? I’ve been waiting for him to say it the whole time that we’ve been standing here.",
            guarded:
              "I’m a heavy sleeper, my lord. I may have noticed that there was less bread. I didn’t think that it was my place to mention it, and nobody asked me until now.",
          },
          kind: "I brought him his soup, Pharaoh. I didn’t know who he was either. He thanked me for it. I thought that he had very good manners. I’ve been trying to hate him since I found out, and I keep thinking about how he held the bowl.",
        },
      },
    ],
    decide: [
      {
        t: "Every word stands. For ever means for ever.",
        who: "a",
        mood: "hurt",
        text: "And me, Pharaoh, for asking? Yes. I thought so. I’ll take my brother with me. I’m going to tell him that we’ve all got new names, and that it’s a game. He’ll like that for a while.",
        deed: [
          "You punished a traitor’s children, and their children, for ever",
          { justice: 1, mercy: -3, kin: -2 },
        ],
        later: "forever",
      },
      {
        t: "Cross out the children, and the line about mercy.",
        who: "vizier",
        mood: "calm",
        text: "Both, Pharaoh? Those lines are very old. I’ve copied them out I don’t know how many times. I’ve crossed them out. He still loses his post. I must say that it’s a good deal shorter now, and I can read it without feeling ill.",
        deed: ["You crossed out the words that punish children for their father", { mercy: 3, justice: 1 }],
        later: "crossed",
      },
      {
        t: "Tear it up. He gave shelter in a god’s house.",
        who: "b",
        mood: "hurt",
        text: "All of it, Pharaoh? I don’t, I can’t, thank you. I’d got everything ready. I gave away my sandals this morning. {a}, come here. Mind the step.",
        deed: ["You forgave a man who’d hidden your enemy in a temple", { mercy: 3, gods: 1, justice: -2 }],
        later: "torn",
      },
    ],
    blame: [
      {
        t: "{c}, you knew as well, and you let him stand here alone.",
        who: "c",
        mood: "afraid",
        text: "I did, Pharaoh. I’ve been a priest for forty years, and I’ve been listening to that girl say what I should have said. I’ll go. They’ll need to know where the lamp oil is. I always hid it from the cat.",
        deed: ["You put out the old priest who’d kept quiet", { justice: 2, truth: 1, gods: -1 }],
        later: "priestgone",
      },
    ],
    later: {
      forever: {
        who: { paid: "b", other: "c" },
        mood: "hurt",
        text: {
          forced:
            "There was a fire at the grain store, Pharaoh, and a girl went in three times and brought out the watchman’s children. You’ll want to reward her. I should tell you that she won’t give her name. I know who she is. I taught her to read. She was there because it’s warm by that wall, and they sleep there.",
          paid: "I’ve got no name now, Pharaoh, so I don’t know how you’ll write down who came. I took the gold, and I’ve earned what I’ve got. But my boy’s four, and nobody will give him bread, because it’s written on the gate. My daughter begs at night, so that people can’t see who it is. I’m not asking for mercy. It says that I mustn’t.",
          kind: "People keep on putting his name back, Pharaoh. We cut it out of the wall, as you told us to, and in the morning it’s there in charcoal. Last week it was in eleven places. He’d been good to a great many people, and I hadn’t known how many until I had to go round with the wet cloth.",
        },
        opts: [
          {
            t: "Cut out my words instead. All of them.",
            text: "The whole decree, Pharaoh? It’s carved rather deep. I’ll need two men and a morning. It’ll leave a hollow place in the gate. I think that we should leave it like that, and not fill it in.",
            deed: ["You had your own decree cut out of the temple gate", { truth: 3, mercy: 3 }],
          },
        ],
      },
      crossed: {
        who: { forced: "a", other: "vizier" },
        mood: "calm",
        text: {
          forced:
            "My father mends nets now, Pharaoh. He isn’t very good at it. I’ve been given his post at the temple, because the paper doesn’t say that I can’t have it. I sleep there with the door bolted. My brother’s learned to say “for ever”. He uses it about soup.",
          paid: "I’ve used the short version twice since then, Pharaoh. There was a man in Bubastis who’d taken gold from your enemies. His son came to me himself and told me where it was. He said he’d heard that you don’t punish the children now. In the old days he’d have kept his mouth shut, and I’d have understood it.",
          kind: "He’s set up a table by the harbour, Pharaoh, that man, and he washes people’s feet. He’s got no post and no bread, and there’s a line down to the water. I went there. I’d told myself that it was to keep an eye on him. I’ve had a bad toe for years.",
        },
      },
      torn: {
        who: { paid: "a", other: "b" },
        mood: { paid: "hurt", other: "calm" },
        text: {
          forced:
            "Your enemy came back, Pharaoh, over the same wall. I hadn’t expected it. But this time I shouted. I’d never have dared to before, because I’d have been a dead man whichever of you caught me. The whole street came. My daughter hit him with a pan.",
          paid: "He’s done it again, Pharaoh. It was a different man, and more gold. I came to you and I asked for mercy, and I got it, and he told me that it only showed how these things can be managed. I’ve taken my brother to our aunt’s. I don’t know what to ask you for this time.",
          kind: "I had a visitor, Pharaoh. It was that man’s sister. She’d heard what you did, and she’d walked from the border to bring me this. It’s a list of the people who gave him his knife. She said that she’d been told you were a monster, and that she wanted to see where he’d been washed.",
        },
        opts: [
          {
            only: ["paid"],
            t: "He alone will answer, this time. You and your brother are safe.",
            text: "I’ll go and tell him, Pharaoh, before the Medjay do. I’d like him to hear it from me. I won’t ask you to be gentle. But he’s got a cough, and I’ve put his other shirt in this bag.",
            deed: [
              "You punished a father who’d sold himself twice, and kept his children safe",
              { justice: 2, mercy: 1 },
            ],
          },
        ],
      },
      priestgone: {
        who: { forced: "a", paid: "b", kind: "a" },
        mood: "hurt",
        text: {
          forced:
            "We’re safe, Pharaoh, and I thank you for it. But the old priest hadn’t really known. He’d heard somebody crying, that’s all. He told you more than he’d done, so that you’d be looking at him and not at my father. He’s sleeping in the boat shed. He won’t come in. He says that he’s quite comfortable.",
          paid: "I should have been put out along with him, Pharaoh. He had a tenth of that gold, and I had the rest, and I let you think that it was the other way round. My daughter hasn’t spoken to me since then. I’ve put it all here on the floor. It’s just as heavy as it was.",
          kind: "The temple’s very quiet without him, Pharaoh. My father goes and sits with him. They were both in it, and all that they’d done was to wash a man’s foot and give him some soup. The new priest has put up a sign to say that nobody may sleep on the steps. There used to be nine or ten people there every night.",
        },
        opts: [
          {
            t: "Bring the old priest back. I was hard on him.",
            text: "He’ll ask if somebody’s been feeding the cat, Pharaoh. We have, but I won’t tell him. I’d like him to think that he was needed.",
            deed: ["You gave an old priest his place back", { mercy: 3, gods: 1 }],
          },
        ],
      },
    },
  },

  // Papyrus Westcar, about 1600 BC: a magician would join a head back on, but not a man’s.
  goose: {
    truths: ["trick", "son", "true"],
    cast: {
      a: ["Wonder-worker", { f: 0, old: 1 }],
      b: ["Prisoner from the guardhouse", { f: 0, young: true }],
      c: ["Nobleman who likes a joke", { f: 0 }],
    },
    who: "c",
    mood: "pleased",
    text: "You saw what he did with the goose, Pharaoh! He took its head right off, and he said something to it, and it stood up again and bit me. They’re still laughing out there. So I had a thought. If he can do it with a goose, then let’s see it with a man. There’s one in the guardhouse who stole a cloak, and nobody will miss him. I’ve had him brought up. The old man has gone very quiet.",
    asks: [
      {
        t: "Can you do it, {a}?",
        who: "a",
        mood: { true: "calm", other: "afraid" },
        text: {
          trick: {
            any: "Not with a man, Pharaoh. It isn’t allowed. It’s a matter between me and the goose. I’d rather that you didn’t ask me how it’s done. I’ve been doing it for sixty years, and I’ve got a wife to feed.",
            open: "No, Pharaoh. There are two geese. I’ll be laughed out of every house on the river for telling you so. But he’s standing there looking at me as if I could put him back together, and I’d rather be laughed at.",
          },
          son: "Please don’t ask me, Pharaoh. I’d do anything else for you. I’ll walk on the ceiling. I can’t do it with him. I can’t even do it with somebody who looks like him.",
          true: {
            any: "I don’t know, Pharaoh. I’ve never tried, and I’m never going to. A goose doesn’t lie awake the night before. Whatever it is that I’ve been given, it wasn’t given to me for that. I’d say the same to your father, and I did.",
            harsh:
              "I’m a hundred and ten years old, Pharaoh, and I’ve been asked that by every fool with a full cup. No. You can have my head off instead, and then we’ll all find out that I can’t put it back myself.",
          },
        },
      },
      {
        t: "What did you do, {b}?",
        who: "b",
        mood: "afraid",
        text: {
          trick:
            "I took a cloak, Pharaoh, off a wall. It was the night with the frost. I was going to put it back in the morning, but I fell asleep in it. They told me that I was coming up here to see a goose.",
          son: {
            any: "I took a cloak, Pharaoh. I’d rather not talk to him, if it’s all the same to you. I haven’t seen him for nine years. No, I mean that I’ve never seen him. I don’t know who that old man is.",
            guarded:
              "I stole a cloak, my lord, and I’ve said so. I’d like you to get it over with. And I’d like somebody to take that old man out of the room first. It isn’t good for him.",
          },
          true: "I took a cloak, Pharaoh, and I’d take it again, because my mother was cold. But I’d like to say something to that old man. If you order him to do it, then he should. They’ll only hurt him if he won’t, and I’m in trouble already.",
        },
      },
      {
        t: "Whose idea was this, {c}? And whose cloak?",
        who: "c",
        text: {
          trick:
            "Mine, Pharaoh. Everybody was laughing, and I didn’t want it to stop. The cloak’s mine as well, as it happens. I’ve got eleven. It isn’t about the cloak. It would be such a thing to have seen, that’s all.",
          son: "Mine, Pharaoh. I thought of it when I saw how the old man looked, on his way past the guardhouse. He stopped at the bars. He put his hand in, and somebody pushed it away. I thought to myself that there was something going on there. I’m quite observant, when I’ve had a drink.",
          true: "Mine, and I stand by it, Pharaoh. If he can really do it, then think what it would mean. You’d never lose a soldier. And if he can’t, then he’s been cheating people for years. It’s practically a question of the law.",
        },
      },
    ],
    decide: [
      {
        t: "I order you to do it, {a}. Here, and now.",
        who: "a",
        mood: "hurt",
        text: "No, Pharaoh. I won’t do that to a person. You can see that my hands are shaking, but I’m not going to change my mind. It’s got very quiet in here, hasn’t it? I expect that they’re all waiting to find out what you are.",
        deed: ["You ordered a wonder-worker to cut off a man’s head", { mercy: -3, truth: -1 }],
        later: "ordered",
      },
      {
        t: "Not with a man. Bring the goose back, and let him watch.",
        who: "b",
        mood: "calm",
        text: "I can stay, Pharaoh? And see the goose? They told me about it through the bars. I thought that they were making it up. It’s a very big one, isn’t it? It’s looking at that gentleman.",
        deed: ["You wouldn’t have a trick done on a man", { mercy: 2 }],
        later: "watched",
      },
      {
        t: "Let him go. He’s been frightened enough for one cloak.",
        who: "b",
        mood: "calm",
        text: "Now, Pharaoh? Through that door? I keep thinking that somebody’s going to call me back. Thank you. I’d better give you the cloak. I’ve still got it on.",
        deed: ["You freed a cloak thief who’d been brought up for a joke", { mercy: 3, justice: -1 }],
        later: "freed",
      },
    ],
    blame: [
      {
        t: "{c}, it was your idea. You lie down there.",
        who: "c",
        mood: "afraid",
        text: "Me, Pharaoh? You’re joking. You’re joking, aren’t you? The floor’s very cold. I can hear that goose. I’d like to say that I’ve thought about it again, and that I don’t think it’s so interesting after all.",
        deed: [
          "You made a nobleman lie down where he’d wanted to see a prisoner killed",
          { justice: 3, wealth: -2 },
        ],
        later: "floor",
      },
    ],
    later: {
      ordered: {
        who: "b",
        mood: "hurt",
        text: {
          trick:
            "They let me out in the end, Pharaoh, because nobody could look at me. I went to find the old man, to thank him. He’s stopped doing it. He told me that there were always two geese, and that it was only ever meant to make people laugh, and that he can’t hear them laughing any more without thinking about that room. He gave me one of the geese.",
          son: "He’s my father, Pharaoh. I’d told him nine years ago that he was nothing but an old cheat. And he stood there in front of all of you, and he said no to a pharaoh. I’m travelling with him now. I hold the second goose. I’m not supposed to say that there is one.",
          true: "They still talk about it at the guardhouse, Pharaoh, how he said no to you. I’d thought that I’d come here and say something angry. But he told me that you didn’t have him hurt for it, and that he’d half expected it. He said that that’s where it starts. So I’ve come to tell you that I noticed as well.",
        },
      },
      watched: {
        who: { trick: "c", son: "a", true: "b" },
        mood: "calm",
        text: {
          trick:
            "I’ve worked it out, Pharaoh! There are two geese! I followed him for eleven days to find out. And then I sat down on a wall, and I thought about that boy, and what would have happened if you’d said yes to me. I haven’t been able to eat since. I’ve sent him the other ten cloaks.",
          son: "That was my boy, Pharaoh, and you sat him down next to you and gave him a fig. He laughed when it bit the gentleman. I hadn’t heard that for nine years. He came to find me when they let him out. He says that my left hand gives it away. I’m a hundred and ten, and I’m being corrected.",
          true: "I served my time, Pharaoh, and I went back to my mother. The old man had been there. He’d brought her a cloak. She says that he sat by the bed and spoke to her for a bit, very quietly, as if he was talking to a goose. She’d been ill for two years. She was up on the roof when I got home, mending it.",
        },
      },
      freed: {
        who: { trick: "b", son: "a", true: "c" },
        mood: { true: "angry", other: "calm" },
        text: {
          trick:
            "I came to thank the old man, Pharaoh, because I’d been told that he was the one who saved me. He said that it was you. So I’ve been to the wrong person, and I’d brought him a duck. I hope that you don’t mind. I haven’t got another one.",
          son: "He came home, Pharaoh. He walked in as if he’d been out for bread. He’d stolen that cloak for me, he said, because he’d heard that I was sleeping in barns, and he hadn’t known how to bring it. We’ve been a bit shy with each other. He’s very good with the goose.",
          true: "He’s stolen another cloak, Pharaoh, and it’s mine again! I went after him myself, and I found him at his mother’s. She was wearing it. She thanked me for it. She said that I must be the kind gentleman. I’ve come home in my shirt, and I can’t think what to be angry about first.",
        },
        opts: [
          {
            only: ["true"],
            t: "Then be the kind gentleman. It suits you.",
            text: "I was afraid that you’d say that, Pharaoh. I did leave her some firewood. I don’t want it to get about. People expect me to be amusing.",
            deed: ["You talked a nobleman out of being angry about a cloak", { mercy: 2, wealth: -1 }],
          },
        ],
      },
      floor: {
        who: { trick: "c", son: "a", true: "c" },
        mood: { trick: "hurt", other: "calm" },
        text: {
          trick:
            "I can’t go into a room now, Pharaoh, without somebody making the noise of a goose. My own children do it. I’d thought that I’d hate you for it. But I lay there on that floor, and I looked up, and I saw all my friends leaning in so that they could see better. I’ve got different friends now. There are two of them.",
          son: "I wasn’t going to do it, Pharaoh, not even to him. But I did pick up the knife, and I let him look at it for a while. It was my son that he’d had brought up from the guardhouse. The boy saw my face, and he knew that I’d have done it for him. He’s come home. I’m not proud of how he found out.",
          true: "The old man leaned down to me, Pharaoh, while I was on the floor, and he whispered something. He said, “I can really do it, you know.” I’ve never been sure if he meant it. I’ve stopped drinking. I’ve sent that boy’s mother a cloak. I cross the road when I see a goose.",
        },
      },
    },
  },

  // Apophis and Seqenenre, about 1200 BC: a ruler complained that hippos hundreds of kilometres away kept him awake.
  // The pool is on the map, and its hippos go once they have been driven out: src/map/waters.js, src/movement/wild-beasts.js.
  hippos: {
    needs: [4],
    truths: ["grief", "fields", "land"],
    cast: {
      a: ["Leads Coptos, the next city down the river", { f: 0 }],
      b: ["Fishes in the pool at Thebes", { f: 1 }],
      c: ["Has hunted hippos for thirty years", { f: 0, old: 1 }],
    },
    who: "a",
    mood: { land: "calm", other: "hurt" },
    text: "It’s about the hippos in the pool at Thebes, Pharaoh. They’re too loud. I lead the next city, and I haven’t slept since the flood because of them. Thebes says that it’s got nothing to do with them, and that hippos are like that. I’d like you to tell Thebes to do something about its hippos.",
    asks: [
      {
        t: "You can hear them from Coptos, {a}? It’s a day away.",
        who: "a",
        mood: { grief: "hurt", other: "calm" },
        text: {
          grief:
            "I can, Pharaoh. Nobody else does. My house is very quiet now, since my wife died, and I lie there, and that’s when they start. I’ve got up and shut the window. I’ve had the window bricked up. I know how it sounds. I’d be very grateful if somebody would only try.",
          fields: {
            any: "No, Pharaoh. I can’t. I said that because it sounded better than the truth, and now that I’ve heard myself say it I’m not so sure. They come down the river at night, and they eat our barley. I’m the leader of a city, and I’ve been chased up a tree by one. I didn’t want to tell you that in front of everybody.",
          },
          land: {
            any: "When the wind’s right, Pharaoh. It’s a dreadful sound. The best thing for everybody would be to drain that pool, I think. It’s good black earth at the bottom, and I’d be willing to have it ploughed. I wouldn’t ask for anything. I’d just take the harvest, for the trouble.",
            timid:
              "On some nights, my lord. My cousins hear them better than I do. They were the ones who thought that I should come. They’ve been to look at the pool, and they say that it would make a very good field, if there weren’t any hippos in it. Or any water.",
          },
        },
      },
      {
        t: "Are they loud, {b}? You’re there every day.",
        who: "b",
        text: {
          grief:
            "They’re hippos, Pharaoh. They grunt, and they yawn, and they fall asleep. Nobody at Thebes wakes up for it, and we live next to them. But he came to look at them himself, last month. He sat on the bank with me until it got dark. He told me about his wife the whole time. He never once mentioned the noise.",
          fields:
            "They’re loud enough, Pharaoh, but it isn’t that. There’s one big one who goes off down the river when it gets dark, and he comes home in the morning with barley round his mouth. We’ve all seen it at Thebes. We thought that it was funny. I suppose that it’s less funny if it’s your barley.",
          land: "I’ve slept beside that pool since I was born, Pharaoh, and I sleep very well. But there have been men from Coptos there, with a rope. They were measuring it from one side to the other. I asked them what it was for, and they said that it was for the noise.",
        },
      },
      {
        t: "Could you move a whole pool of hippos, {c}?",
        who: "c",
        mood: "angry",
        text: "Move them, Pharaoh? Have you seen one run? It’s as heavy as ten oxen, and it’s faster than you are, and it’s angry before you’ve done anything. There are six in there, and one of them’s a calf, so its mother’s worse. I’d need forty men. I’d bring you back thirty, if I was lucky. My brother’s in that pool. I’m not going to do that for somebody who can’t sleep.",
      },
    ],
    decide: [
      {
        t: "Drive the hippos out of the pool.",
        who: "c",
        mood: "hurt",
        text: "All six, Pharaoh? For this? Then I’ll take only men who haven’t got children. No, that won’t give me forty. I’ll ask them to say goodbye at home before we go, and I won’t tell them that it’s because of the noise. I’ll say that you had a reason.",
        deed: [
          "You sent men to drive the hippos out, because a neighbour couldn’t sleep",
          { mercy: -3, justice: -1 },
        ],
        sets: { hippos: "gone" },
        later: "driven",
      },
      {
        t: "I’ll find you a house where it’s quieter, {a}.",
        who: "a",
        mood: { land: "hurt", other: "calm" },
        text: {
          grief:
            "Another house, Pharaoh? I’ve lived in that one for thirty years. She planted the fig tree. Well, perhaps that’s it. Is it a long way from the river? I’d like it to have somebody living next door.",
          fields:
            "Me, Pharaoh? But I’m not the one who’s eating the barley. I’ll go, if you say so. You’ll have to send somebody else to Coptos, and I’d advise you to pick a person who can climb.",
          land: "That’s very thoughtful of you, Pharaoh, but it’s really the pool that I, that is, the noise. How far away is this house? I don’t suppose that there’s any land with it?",
        },
        deed: [
          "You moved a man who complained about hippos, and left the hippos alone",
          { mercy: 1, justice: 1 },
        ],
        later: "moved",
      },
      {
        t: "Thebes will put men by the pool at night to watch them.",
        who: "b",
        mood: "calm",
        text: "To watch them do what, Pharaoh? They only lie there. Well, we’ll do it. We’ll take turns, and we’ll bring something to eat. If one of them gets loud, then I suppose that we can ask it to stop. I’m not going to be the one who goes near enough for it to hear me.",
        deed: ["You put a night watch on a pool of hippos", { kin: 1 }],
        later: "watched",
      },
      {
        t: "They’re hippos. Go home, {a}.",
        who: "a",
        mood: { land: "angry", other: "hurt" },
        text: "Yes, Pharaoh. Thebes said that too, but they laughed when they said it. Thank you for not laughing. I’ll go home, then. If I set out now, I’ll be there by the time that they start.",
        deed: ["You told the leader of a city that hippos are like that", { truth: 1 }],
        later: "refused",
      },
    ],
    later: {
      driven: {
        who: "b",
        mood: "hurt",
        text: {
          grief:
            "The pool’s empty, Pharaoh. We lost eleven men, and {c} was one of them. He got the calf out first. I went down to Coptos myself to tell their leader that it was quiet now, and he said that he’d heard them again last night. He was crying. I don’t believe that it was ever the hippos.",
          fields:
            "The pool’s empty, Pharaoh, and it cost us eleven men, and {c} was one of them. The big one got away down the river. He’s living at Coptos now, in the barley. If somebody had told us that it was about one hippo, then we could have built a fence.",
          land: "The pool’s empty, Pharaoh. Eleven men died, and {c} was one of them. The leader of Coptos came the day after we’d buried them, with his cousins and a plough. He’d brought the plough in the same boat as the flowers. Some of the widows took it off him and threw it in the water.",
        },
        opts: [
          {
            t: "I’ll feed their families for as long as I live.",
            cost: { grain: 2 },
            text: "I’ll tell them, Pharaoh. There are eleven doors, and I know which ones they are. They’ll ask me what it was for. They always ask me that. I’ll say that you’re sorry, if I may.",
            deed: ["You fed the families of the men who’d died chasing hippos", { mercy: 2, bread: 2 }],
          },
          {
            t: "It was a foolish order, and it was mine.",
            text: "I didn’t think that you’d say so, Pharaoh. I’ll take that home, and I’ll say it just as you did. {c} told his men that you’d had a reason. He looked back at the bank when he said it. I think that he knew.",
            deed: ["You admitted that eleven men had died for a foolish order", { truth: 3 }],
          },
        ],
      },
      moved: {
        who: { land: "b", other: "a" },
        mood: "calm",
        text: {
          grief:
            "I sleep, Pharaoh. I didn’t want to say so too early. The house you gave me has a family next door with five children, and they start shouting before it’s light, and they don’t stop. It’s far louder than the hippos were. I took a cutting from her fig tree. The youngest one waters it when I forget.",
          fields:
            "It’s a good house, Pharaoh, and I’ve no complaints. But the new leader of Coptos wrote to me. He wants to know if I ever had any trouble with the barley. He says that he heard a noise in the night, and he went out to look at it with a lamp. He wrote the letter from up a tree.",
          land: "It’s been quiet since he left, Pharaoh. I mean that nobody’s been measuring. The hippos are just the same. His cousins came once more, after dark, to see how deep it was. They found out. They both got home, and one of them’s got a very good story. I’d like to tell you which hippo it was, but we’re all rather proud of her.",
        },
        opts: [
          {
            only: ["fields"],
            t: "So it was the barley. Fence it, and you go home as leader.",
            cost: { stone: 1 },
            text: "A fence, Pharaoh? I ought to have asked you for one at the start. It’s only that “the hippos are too loud” sounded like something that a leader might say. I’ll have it built high, with a tree on our side.",
            deed: ["You built a fence, and sent a leader home to his city", { justice: 2, bread: 1 }],
          },
        ],
      },
      watched: {
        who: "b",
        mood: "pleased",
        text: {
          grief:
            "The leader of Coptos comes to sit with the watch, Pharaoh, once a week. He brings figs. Nobody’s told him to stop. He knows all six of them by name now, because we let him name the calf. He called it after his wife. We weren’t sure about that, but he says that she’d have laughed until she had to sit down.",
          fields:
            "The watch was a good thing after all, Pharaoh. When the big one sets off down the river, we run along the bank and light a fire at the bend, and he turns round and comes home. Coptos has got its barley. They sent us some of it, as beer. The watch has got a lot longer, since then.",
          land: "The watch caught some men, Pharaoh. They were digging a ditch in the dark, to let the water out. They were from Coptos, and their leader was holding the lamp. He said that he’d come to ask the hippos to be quiet. We’ve let him go home. He’d lost both of his sandals, and we thought that that was enough.",
        },
      },
      refused: {
        who: { grief: "scribe", other: "b" },
        mood: "calm",
        text: {
          grief:
            "The leader of Coptos has written again, Pharaoh. It isn’t about the hippos. He says that you were quite right, and that he can’t hear them from there, and that nobody could. He says that it’s taken him since the flood to work out what he was listening for. He’s asked if there’s anybody here who plays senet by letter.",
          fields:
            "They’ve had a bad harvest at Coptos, Pharaoh. The big hippo had most of it. We asked them why they hadn’t said so, and they told us that their leader had come here to say it, and that you’d said they were hippos. He’d never told you about the barley. He was ashamed of the tree.",
          land: "Coptos has stopped complaining, Pharaoh. Their leader asked us if he could buy the pool instead. We told him that he could have it, if he went in and fetched the hippos out himself. He walked round it twice. He’s bought a field somewhere else.",
        },
        opts: [
          {
            only: ["grief"],
            t: "Write back to him. I’ll make the first move.",
            text: "I’ll set out the board, Pharaoh, and I’ll keep it on the shelf where nobody can knock it. It’ll take four days for each move. I don’t think that he’ll mind if it’s a long game.",
            deed: ["You played senet by letter with a man who couldn’t sleep", { kin: 2, mercy: 1 }],
          },
          {
            only: ["fields"],
            t: "Send them grain, and build them a fence.",
            cost: { grain: 1, stone: 1 },
            text: "I’ll go with the boat, Pharaoh, and I’ll show them where he likes to climb out. I’ll tell them that all of us have been up that tree. It isn’t true, but it’s a very small lie.",
            deed: ["You fed a city whose barley had gone to a hippo", { bread: 3, mercy: 1 }],
          },
        ],
      },
    },
  },

  // The Bentresh Stela, about 350 BC: a healing god was lent abroad, and wasn’t sent back.
  lent: {
    truths: ["sick", "greed", "broken"],
    cast: {
      a: ["Envoy of the ruler who borrowed the god", { f: 0 }],
      b: ["Priest of Khonsu", { f: 0, old: 1 }],
      c: ["Sailed there with the statue", { f: 1, young: true }],
    },
    who: "b",
    mood: "angry",
    text: "Three years ago the ruler of Tyre wrote to say that his little girl was dying, Pharaoh. So we lent him Khonsu. It’s a small statue, very old, and it heals people. The girl got well. That was in the first month. We’ve written to him nine times since then. He sends us figs, and he asks after our health, and he never mentions the god. This is his envoy. He’s brought more figs.",
    asks: [
      {
        t: "Where’s our god, {a}?",
        who: "a",
        mood: { greed: "calm", other: "afraid" },
        text: {
          sick: {
            any: "He’s being very well looked after, Pharaoh. There’s a delay. My master’s asked me to say that there’s a delay, and to give you these figs. I’d be grateful if you didn’t ask me what it is. I’ve got a daughter of the same age.",
            open: "She gets ill again whenever they pack him up, Pharaoh. They’ve tried it three times. The boat’s ready, and the box is ready, and then she can’t breathe. My master’s ashamed to write that. He sits in the harbour at night and looks at the box.",
          },
          greed: {
            any: "In a beautiful new temple, Pharaoh. My master’s built it for him. People come from all over the coast, and they bring gifts. He feels that the god’s happy there. Who are we to move a god who’s happy?",
            grasping:
              "Let’s be sensible, Pharaoh. A god like that brings in four hundred rings a year. My master might be prepared to talk about a share. I’ve got the figures here, under the figs.",
          },
          broken:
            "He’s, yes, he’s there, Pharaoh. He’s resting. My master’s having some work done on the box. I wouldn’t say that anything had happened. I’d say that it was a stone floor, and that nobody was to blame.",
        },
      },
      {
        t: "You were there, {c}. What did you see?",
        who: "c",
        text: {
          sick: "I saw the girl, Pharaoh. She’s nine. When we got there she was grey, and two weeks later she was chasing the goats. She used to come and tell the statue things. I don’t know if it was the god who did it. I think she’s sure that if he goes, then she’ll die. I think that that’s what makes her ill.",
          greed:
            "I saw them measuring him, Pharaoh, on the second day, for a new crown. They were very nice to us. They gave us a feast, and in the morning our boat had been moved, and the door to the god had a guard on it, and we were asked if we’d packed. I bit somebody. I’m not sorry.",
          broken: {
            any: "I heard a noise, Pharaoh, on the night before we left. Then I heard a child crying, and somebody saying that it didn’t matter. In the morning they told us that the god had decided to stay. They wouldn’t let me say goodbye to him.",
            guarded:
              "I’d rather not say, Pharaoh. I promised somebody. She’s only little, and she’d wanted to show him the sea from the window. I told her that I’d think of something. It’s been three years, and I haven’t.",
          },
        },
      },
      {
        t: "And if he won’t give him back, {b}?",
        who: "b",
        text: {
          sick: "Then I’d send soldiers, Pharaoh. That’s what I’d come here to say. But nobody had told me about the girl. I’ve held that god every morning for forty years. If somebody took him away from me, I think that I’d be ill too. I was, in fact.",
          greed:
            "Then I’d send soldiers, Pharaoh. He’s making money out of him! We never took more than bread. There’s a woman in our street with a sick baby, and she comes every day and looks at the empty shelf, and I have to tell her that he’s on a journey.",
          broken:
            "Then I’d send soldiers, Pharaoh. Unless something’s happened to him. I’ve thought of that, at night. He’s got a crack at the back, below the neck. I told them to carry him lying down. I must have told them ten times. I’d want to know. It’s worse to be sent figs.",
        },
      },
    ],
    decide: [
      {
        t: "Send forty soldiers, politely, with an empty box.",
        who: "a",
        mood: "afraid",
        text: "Politely, Pharaoh? With forty soldiers? I’ll go ahead of them, if I may, and explain it to him. I’ll tell him that the box is empty and that you’d like it not to be. I think that he’ll understand that part.",
        deed: ["You sent soldiers to fetch home a god who’d been lent", { gods: 2, soldiers: 2, mercy: -1 }],
        later: "soldiers",
      },
      {
        t: "Go yourself, {b}. Ask him for the truth, and bring none back.",
        who: "b",
        mood: "calm",
        text: "Me, Pharaoh? I’ve never been farther than the ferry. Yes. I’d like to see where he’s been. If I have to come home without him, then at least I’ll have said good morning to him. I’ve missed that more than I can tell you.",
        deed: ["You sent an old priest across the sea to visit his god", { truth: 2, gods: 1, mercy: 1 }],
        later: "visit",
      },
      {
        t: "Let him keep it. A god who heals can live anywhere.",
        who: "b",
        mood: "hurt",
        text: "Keep him, Pharaoh? I see. I’ll go and dust the shelf. I do it every day. I don’t know if I should stop now. You haven’t told me what I’m to say to the woman with the baby.",
        deed: ["You gave away a god who’d been lent", { mercy: 1, gods: -3 }],
        later: "gift",
      },
    ],
    blame: [
      {
        t: "{b}, you lent it, and you let nine letters go by.",
        who: "b",
        mood: "hurt",
        text: "I did, Pharaoh. I couldn’t leave a child to die for the sake of a shelf. And I should have come to you after the second letter. I didn’t want you to know that I’d lost him. Who’ll light the lamp? Never mind. There’s nobody there to light it for.",
        deed: [
          "You put out the priest who’d lent his god to a sick child",
          { justice: 1, mercy: -2, gods: -1 },
        ],
        later: "priestout",
      },
      {
        t: "{a}, you’ll stay here until the god’s home.",
        who: "a",
        mood: "afraid",
        text: "As a guest, Pharaoh? No. I see. I told my master that this would happen. I said, “One day he’ll keep whoever brings the figs.” Could somebody let my wife know? She’d packed for me for ten days.",
        deed: ["You kept an envoy as a hostage for a god", { justice: 1, gods: 1, truth: -1 }],
        later: "hostage",
      },
    ],
    later: {
      soldiers: {
        who: { greed: "b", other: "c" },
        mood: { greed: "calm", other: "hurt" },
        text: {
          sick: "They were very polite, Pharaoh. They took off their sandals. The ruler gave them the god without a word, and the girl watched from the stairs. I was with her. She was ill for eleven days, and then one morning she asked me for bread. She isn’t cured. She’s only found out that she can live without him, and she hates us for it.",
          greed:
            "He’s home, Pharaoh, and he’s fat! They’d put so much gold on him that we needed a second box. I’ve taken it all off again. He looked so uncomfortable. The woman with the baby was the first one through the door. We’ve sold the crown, and there’s bread on the steps every day.",
          broken:
            "They brought home a statue, Pharaoh, and the old priest took one look at it. It’s a copy. It’s very well made. He didn’t say anything in front of the soldiers. He put it on the shelf, and he lit the lamp, and he said good morning to it. He cried afterwards. He says that people have been getting well all the same.",
        },
      },
      visit: {
        who: "b",
        mood: "calm",
        text: {
          sick: "I met her, Pharaoh. I told her that he’s got a cousin at home who’s just as good, and that he misses him. We talked about it for a month, she and I. Then she packed the box herself. She put in a drawing of the goats. She writes to him every new moon, and I read it out to the shelf.",
          greed:
            "I stood in line, Pharaoh, with everybody else. It took me two days, and it cost me a ring. When I got to the front I said good morning to him, and I told all the people behind me where he’s from, and that he’s never charged for it. There was very nearly a riot. We came home in a fishing boat, the two of us.",
          broken:
            "He’s in four pieces, Pharaoh. The little girl had wanted to show him the sea. They’d hidden it from us for three years, and she’d hardly slept. I sat down on the floor with her and we put him together, and I let her hold the glue. You can see the lines, if you know where they are. She sleeps now, her father says. I’d call that healing.",
        },
      },
      gift: {
        who: { broken: "c", other: "b" },
        mood: "hurt",
        text: {
          sick: "The girl’s grown up, or nearly, Pharaoh. She’s twelve. And she’s sent him back. She put him on a boat herself, and there’s a letter. It says that somebody told her there was a woman here with a baby, and nobody had ever told her that before. The baby had died by then. I’m going to write to her. I don’t know if I’ll say so.",
          greed:
            "He’s raised the price, Pharaoh, now that it’s his. It’s four rings to go in, and ten if you want to touch. The woman from our street sold her bed, and she sailed there with the baby on her back. She couldn’t pay the ten. They let her stand at the door. I’d like you to know that. I’ve nothing else to say.",
          broken:
            "I’ve got to tell you something, Pharaoh. He’s broken. He’s been broken since the first year. When you wrote that they could keep him, the ruler read it out to his daughter, and she burst into tears. She said, “But then we’ll never be able to tell them.” So she’s told me. I’ve got one of the pieces here. It’s his hand.",
        },
        opts: [
          {
            only: ["greed"],
            t: "Then I was wrong to give him. I’ll buy every person’s way in.",
            cost: { gold: 1 },
            text: "Until when, Pharaoh? You could buy the whole temple for that. Yes. That’s an idea, isn’t it? I’ll go there myself with the gold, and I’ll count it out very slowly, on the steps, where they can all see.",
            deed: ["You paid for the sick to see a god whom you’d given away", { mercy: 3, gods: 2 }],
          },
          {
            only: ["broken"],
            t: "Tell her that he’s forgiven her. Bring the pieces home.",
            text: "She’ll want to come with them, Pharaoh. She’s been keeping them in a cloth under her pillow. The old priest’s got some glue that he makes out of fish. He’s been saving it. I think that he’d guessed.",
            deed: ["You forgave a child who’d broken a god", { mercy: 3, gods: 1 }],
          },
        ],
      },
      priestout: {
        who: "c",
        mood: "hurt",
        text: {
          sick: "He’s gone there, Pharaoh, the old priest. He took the first boat, with no money. They found him asleep in front of the shelf, and the girl had put a blanket on him. He looks after them both now. She’s well. He won’t come back, he says, because he was put out. He told me to say that he isn’t cross.",
          greed:
            "There’s nobody to write the tenth letter, Pharaoh. The new priest’s afraid to. He says that he doesn’t want to be the one who failed. The ruler of Tyre has heard that you blamed our own priest and not him, and he’s sent more figs. He’s ordered a second crown.",
          broken:
            "I found out what happened, Pharaoh, and it was nobody’s fault. A child dropped him. The old priest would have forgiven her in a moment. He’s sitting at home, and he thinks that a god was lost because he was too soft-hearted. I haven’t dared to tell him that it’s in pieces. I don’t know which would be worse.",
        },
        opts: [
          {
            t: "He did right to lend it. Give him back his keys.",
            text: "I’ll run, Pharaoh. I’ll say the first part twice. He never believes a good thing the first time.",
            deed: ["You told an old priest that he’d been right to help a child", { mercy: 3, truth: 2 }],
          },
        ],
      },
      hostage: {
        who: "a",
        mood: { greed: "angry", other: "calm" },
        text: {
          sick: "He’s sent the god, Pharaoh, so I can go home. But he’s sent somebody with him. She wouldn’t let go of the box, so they put her on the boat as well. She’s with the priest. She’s been telling him what Khonsu likes to have for breakfast. My wife’s come too. She got tired of waiting, and she’s brought my winter coat.",
          greed:
            "I’ve been here for months, Pharaoh, and he hasn’t written once. It seems that I’m worth less than four hundred rings a year. So I’ll tell you how to get into that temple. There’s a door behind the kitchen. The key’s under a jar of figs. I packed those figs.",
          broken:
            "I can’t stand it any longer, Pharaoh. They’ve been so kind to me here. The priest brings me soup, and he asks me what the god’s room is like, and I describe it to him. There isn’t any room. He’s in a cloth under a child’s pillow, in four pieces. She dropped him. We were all so ashamed.",
        },
        opts: [
          {
            only: ["greed"],
            t: "Then you’re free, and you’ll show my men that door.",
            text: "I’ll draw it for you first, Pharaoh, and then I’ll show them. I’ll want to pick up my sandals from the hall on the way. And I’d like to leave him a fig.",
            deed: ["You fetched home a stolen god by the kitchen door", { gods: 3, justice: 1 }],
          },
          {
            only: ["broken"],
            t: "Go home, and take the priest with you. He mends things.",
            text: "He’ll be so sad, Pharaoh. No, you’re right. He’ll be sad, and then he’ll ask for a bowl and a brush. I’ll tell him on the boat. There’ll be nowhere for either of us to go and hide.",
            deed: [
              "You sent a priest to mend a god and comfort the child who’d dropped him",
              { mercy: 3, truth: 1 },
            ],
          },
        ],
      },
    },
  },

  // The Hittite annals, about 1325 BC: a pharaoh’s widow asked them for a son to marry, and he died on the way.
  bridegroom: {
    truths: ["honest", "trap", "rivals"],
    cast: {
      a: ["Envoy of a widow who rules in Canaan", { f: 0 }],
      b: ["Young cousin of yours", { f: 0, young: true }],
      c: ["Merchant who’s just come from there", { f: 1 }],
    },
    who: "a",
    text: "I’ve got a letter here from my lady, Pharaoh. “My husband’s dead, and I have no son. I won’t marry one of my own servants. People say that there are many young men in your house. Send me one of them, and he’ll be my husband, and he’ll rule here.” She wrote it herself, and it took her four days. That young man by the pillar has gone rather red.",
    asks: [
      {
        t: "Why would she write to Egypt, {a}?",
        who: "a",
        mood: { trap: "calm", other: "hurt" },
        text: {
          honest: {
            any: "Because she’s afraid, Pharaoh. Every officer in the city’s been to see her, and they all bring flowers, and they all keep one hand on their sword. If she takes one of them, then the others will kill him. If it’s somebody from Egypt, she thinks that they’ll have to behave.",
            open: "Because she’s lonely, Pharaoh, and she’s clever, and there isn’t anybody there who talks to her. I’ve served her for eleven years. She said to me, “If he’s kind, then the rest can be learned.” I wasn’t going to tell you that part.",
          },
          trap: {
            any: "She’s always admired Egypt, Pharaoh. She has your father’s portrait. There’s no need to send many men with him. In fact she’d prefer it if there were only a few. It would look better.",
            timid:
              "I only carry the letter, my lord. I was told to be quick, and to say that he should travel light. I’ve got a family there. I’d ask you to look at the seal, and to look at it carefully. I can’t say any more than that.",
          },
          rivals:
            "She wants a husband who isn’t one of them, Pharaoh. She means every word of it. But I should tell you that she isn’t the only one who’s read this letter. The seal had been lifted before it ever left the palace. I saw the wax. I’ve slept with it under my head ever since.",
        },
      },
      {
        t: "Would you want to go, {b}?",
        who: "b",
        text: {
          honest: {
            any: "I think that I would, Pharaoh. I’m ninth in line for anything here. I’ve been learning the language since this morning. I can say “good day” and “is this your goat”. I’d like to be of some use to somebody.",
            timid:
              "I don’t know, my lord. I’ve never been anywhere. I’d be frightened the whole way there. But I keep thinking about her. It took her four days to write it. I’d have needed five.",
          },
          trap: "Of course I would, Pharaoh! I’d have a city of my own. I’ve told everybody already. My mother says that it sounds too good, but she says that about soup. Look, she’s even sent a ring, and it fits me. How would she have known my size?",
          rivals:
            "Yes, Pharaoh. I’ve thought about it. If I go, there’ll be people on the road who don’t want me to arrive. I’m not a fool. But she’s alone in there with them already, and nobody’s asked her if she’d like to be.",
        },
      },
      {
        t: "You’ve just been there, {c}. What do they say about her?",
        who: "c",
        text: {
          honest:
            "They say that she’s cold, Pharaoh, because she doesn’t cry in front of them. I sold her some linen. She asked me what the river smells like in the morning, and she wrote down what I said. I gave her a good price. I don’t do that.",
          trap: "They say that she’s dead, Pharaoh. I didn’t want to speak up while he was reading. There’s a brother of her husband’s in the palace now, and he owes a great deal of gold. He’s been asking the merchants what the pharaoh would pay for somebody from his own house.",
          rivals:
            "They like her in the markets, Pharaoh. It’s the officers who don’t. When I came over the pass there were twelve men sitting there, with good horses, and they weren’t robbers, because they didn’t rob me. They asked me if I’d seen a young Egyptian.",
        },
      },
    ],
    decide: [
      {
        t: "Go, and take two hundred men. Arrive like a pharaoh.",
        cost: { grain: 2 },
        who: "b",
        mood: "pleased",
        text: "Two hundred, Pharaoh? I’ve never had more than one servant, and he doesn’t listen to me. I’ll write to you from every stop. If I don’t write, then something’s wrong. And if it isn’t in my handwriting, then something’s very wrong.",
        deed: ["You sent a cousin abroad to marry, with two hundred men", { soldiers: 1, kin: 1 }],
        later: "army",
      },
      {
        t: "Go quietly, with {c}, as a boy who carries linen.",
        who: "c",
        mood: "calm",
        text: "He’ll have to learn to carry it, Pharaoh. He’s holding that chair as if somebody else was going to take the other end. We’ll be there in three weeks. If I don’t like the look of it, then he’s my nephew, and he’s simple, and we’re going home.",
        deed: ["You sent a cousin abroad in secret, to see for himself", { truth: 1, kin: 1 }],
        later: "linen",
      },
      {
        t: "No. I won’t send anybody from my house into that.",
        who: "a",
        mood: "hurt",
        text: "I’ll tell her, Pharaoh. She’ll say that she’d expected it. She’ll fold the letter up very small. If you should ever change your mind, then I’d ask you to do it quickly. I don’t know how long she can go on saying no to them.",
        deed: ["You refused a widow who’d asked your house for a husband", { kin: 1, mercy: -2 }],
        later: "refused",
      },
    ],
    later: {
      army: {
        who: { trap: "c", other: "a" },
        mood: { trap: "hurt", other: "calm" },
        text: {
          honest:
            "They’re married, Pharaoh. He arrived with two hundred men, and he fell off his horse in front of her. She laughed. Nobody in the palace had ever heard it. The officers have gone back to their own houses. He’s sent you a letter in our language, to show you that he can. It’s mostly about goats.",
          trap: "I’ve got a letter from him, Pharaoh, and it isn’t his handwriting. It says that he’s very happy, and that you should send forty deben of gold for the wedding. Your two hundred are camped outside the wall, and they haven’t been let in to see him. There’s no widow. There’s only the brother.",
          rivals:
            "They tried it, Pharaoh, on the pass. But they’d expected ten men, and they met two hundred. Your cousin did something odd. He had the twelve of them untied, and he asked them to ride in front of him into the city. They’re his guard now. My lady says that she’d never have thought of it.",
        },
        opts: [
          {
            only: ["trap"],
            t: "Send the gold. And tell my men which cart to be hidden in.",
            cost: { gold: 1 },
            text: "I know that gate, Pharaoh. They never look under linen, because they don’t like to spoil it. I’ll drive it in myself. He once told me that he’d write to you from every stop. I’d like him to be able to do that.",
            deed: ["You got your cousin out of a prison in a cart of linen", { kin: 3, soldiers: 1 }],
          },
        ],
      },
      linen: {
        who: { honest: "b", other: "c" },
        mood: "calm",
        text: {
          honest:
            "I carried linen into her room for nine days, Pharaoh, and she never looked at me. Then she said, “You fold very badly for a merchant’s boy.” So I told her. She was so angry that she threw a shoe. We’ve been talking ever since. I’m only here to ask you if you’ll come to the wedding.",
          trap: "I didn’t like it, Pharaoh, so we came home. There was a man sitting in her chair, and he was wearing her rings. Your cousin was behind me with the linen on his head, and that man looked straight at him and asked me what I wanted for the boy. I said that he wasn’t worth anything. He was very offended until we got to the hills.",
          rivals:
            "We walked right past them on the pass, Pharaoh. One of them held the donkey for him. They sat there for two months, waiting for a prince. By the time they gave up and came home, he’d been married for three weeks, and the whole market had been to the wedding. They had to bow. He gave them each a towel.",
        },
      },
      refused: {
        who: { trap: "c", other: "a" },
        mood: { trap: "calm", other: "hurt" },
        text: {
          honest:
            "She’s married one of them, Pharaoh, the loudest. She doesn’t write any more. He’s had her pens put away. I’ve left her service. She gave me this to bring to you, and she said that you needn’t answer it. It’s the letter that you sent back with me. She’s written “I see” at the bottom.",
          trap: "You did well not to send him, Pharaoh. Another one went, a boy from Tyre, with six servants and a harp. He’s in a cellar now, and his father’s selling his ships. Your cousin sulked for a month, and then he heard. He’s been to see his mother. He’s told her that she was right about the soup.",
          rivals:
            "She held out for longer than anybody thought, Pharaoh. One night they came to her door, all of them together, and she’d gone. She’d cut off her hair, and she’d walked out through the kitchens with a jar on her head. She’s here. She’s at the inn by the harbour. She’d like to know if you’ve got any work for somebody who can run a city.",
        },
        opts: [
          {
            only: ["honest"],
            t: "I was wrong. Can a letter still reach her?",
            text: "It might, Pharaoh, if it’s inside a loaf. The baker’s fond of her. Don’t say that you’re sorry, though. She’s heard a lot of that. Tell her what you’re going to do, and when, and she’ll put on her shoes.",
            deed: ["You wrote at last to a widow whom you’d refused to help", { truth: 2, mercy: 2 }],
          },
          {
            only: ["rivals"],
            t: "I’ve got a city or two that could use her. Bring her in.",
            text: "She’s outside, Pharaoh. She didn’t want to stay at the inn. She’ll tell you that you should have said yes the first time. I’d let her say it. She’s been practising it since the border.",
            deed: ["You took in a ruler who’d lost her own city", { mercy: 3 }],
          },
        ],
      },
    },
  },

  // Herodotus 2.174: before he was pharaoh Amasis used to steal, and some of the gods had let him off.
  oncethief: {
    truths: ["changed", "still", "shield"],
    cast: {
      a: ["Your new treasurer, who used to steal", { f: 0 }],
      b: ["Priestess whose god let him off", { f: 1 }],
      c: ["Was robbed by him once", { f: 1, old: 1 }],
    },
    who: "a",
    text: "You gave me the keys to the treasury this morning, Pharaoh, and I’d like you to hear this from me before you hear it from her. When I was young I used to steal. She took me to two gods about it. The god at the river gate said that I’d done it. The god at the hill let me off. His priestess has just congratulated me, and I didn’t know where to look, because he’d got it wrong.",
    asks: [
      {
        t: "What did you steal, {a}?",
        who: "a",
        mood: { shield: "hurt", other: "calm" },
        text: {
          changed: {
            any: "Everything that wasn’t nailed down, Pharaoh. Geese, and lamps, and a door once. I was hungry at first, and then I was good at it. I stopped when I took that woman’s cooking pot, and I saw her through the window that evening, eating flour out of her hand.",
            generous:
              "What didn’t I steal, Pharaoh? I’ve got a list. I pay somebody on it every month, and they never know who it’s from. There are forty names, and I’ve got down to the nineteenth. She’s the twentieth. I hadn’t expected her to turn up by herself.",
          },
          still: {
            any: "Only small things, Pharaoh, and it was a very long time ago. I wanted to be open with you about it. I always say that if a man tells you about his faults himself, then you know that you can trust him with the rest.",
            timid:
              "Things that shine, my lord. I can’t explain it. I don’t even want them. I’ve got your spoon in my sleeve now. I picked it up on the way in, and I’ve been standing here trying to think how to put it back.",
          },
          shield:
            "A cooking pot, Pharaoh. That’s what I was accused of. I said that I’d done it, and I’ve been saying so for thirty years. I’d rather leave it at that. It’s a perfectly good story, and everybody’s used to it.",
        },
      },
      {
        t: "Your god said that he was innocent, {b}. Was he?",
        who: "b",
        mood: { still: "afraid", other: "calm" },
        text: {
          changed:
            "No, Pharaoh, and we knew it. My mother was the priestess then. She told me that the god had nodded, and that she’d asked him again, and he’d nodded again. She thought that perhaps he wasn’t being asked about the pot. Perhaps he was being asked about the man.",
          still: {
            any: "The god doesn’t explain himself to us, Pharaoh. He nodded, and that’s all that I can tell you. The treasurer’s been a very good friend to our temple since then. We’ve got a new roof.",
            open: "He’d given us a goose, Pharaoh. My mother was the priestess, and there were eight of us, and the god nodded. We’ve been eating out of that man’s hand ever since. When I heard that you’d given him the keys I felt quite ill, and then I went and put on my good dress to congratulate him.",
          },
          shield:
            "Yes, Pharaoh, he was, and my god’s the only one who ever said so. He’s been telling people for thirty years that we got it wrong. It’s done us a great deal of harm. Nobody wants an oracle who’s let off a thief. I’d like him to tell you whose pot it was, and who took it.",
        },
      },
      {
        t: "Would you trust him with my gold, {c}?",
        who: "c",
        text: {
          changed:
            "I hated him for years, Pharaoh. Then a pot came. It was on my step one morning, and it was a better one than mine. There was a lamp the year after that, and a goose at every feast. I’ve known for a long time who it was. I’ve never let on, because I thought that he might stop.",
          still:
            "He came to see me last week, Pharaoh, to say that he was sorry, after thirty years, and he cried on my shoulder. I was so touched. When he’d gone I couldn’t find my earrings. I expect that I’ve put them somewhere. I’m old. I do put things somewhere.",
          shield: {
            any: "I’d trust him with my children, Pharaoh. I never really thought that it was him. He was such a clumsy boy. He could hardly pick up a pot without dropping it. But he’d confessed, and he had that little sister with him, and she was looking at the ground.",
            guarded:
              "I’ve got nothing against him, my lord. I’ve wondered about it sometimes. There was somebody else who had flour on her hands that week. She’s a grandmother now, so I wouldn’t want to say.",
          },
        },
      },
    ],
    decide: [
      {
        t: "You told me yourself. Keep the keys, {a}.",
        who: "a",
        mood: "calm",
        text: "Thank you, Pharaoh. I’d thought that I’d be home by now, explaining it to my wife. I’ll begin with the locks. I know which ones are no good. I’m not proud of how I know it.",
        deed: ["You left the treasury in the hands of a man who’d been a thief", { truth: 1, mercy: 2 }],
        later: "keys",
      },
      {
        t: "{c} will count the treasury with you, every month.",
        who: "c",
        mood: "pleased",
        text: "Me, Pharaoh? I can only count up to sixty, and then I begin again. I’ll bring beans. I’d like a chair with a back, and I’ll want to see inside his sleeves. I’ve been wanting to do that for thirty years.",
        deed: ["You set a robbed woman to watch over the man who’d robbed her", { justice: 2, truth: 1 }],
        later: "count",
      },
      {
        t: "The river god was right. He’ll have a new roof.",
        cost: { stone: 1 },
        who: "b",
        mood: "hurt",
        text: "And ours, Pharaoh? I see. We let him off, and he told you that we were wrong, so there’ll be no more offerings at the hill. I’d like to tell you why my mother did it. But I can see that you’ve already sent for the stone.",
        deed: ["You rewarded the god who’d called your treasurer a thief", { gods: 1, truth: 2 }],
        later: "roof",
      },
    ],
    blame: [
      {
        t: "{a}, give me back the keys. A thief can’t hold them.",
        who: "a",
        mood: "hurt",
        text: "No, Pharaoh. I’d have done the same. They’re all here, eleven of them, and the small one sticks. I’m glad that I told you. I’d thought that I’d feel worse than this. Perhaps that’ll come on the stairs.",
        deed: [
          "You took the treasury away from a man who’d told you that he once stole",
          { justice: 1, mercy: -2 },
        ],
        later: "nokeys",
      },
      {
        t: "{b}, your temple sold its god’s nod for a goose.",
        who: "b",
        mood: "afraid",
        text: {
          still:
            "It was a large goose, Pharaoh. That’s no excuse. I know. I’ve been asked by a lot of people since then if the god always tells the truth, and I’ve always said yes. I’ll close the doors tonight. I think that he’ll be relieved.",
          other:
            "We never did, Pharaoh! Who told you that? He nodded, and my mother stood by it, and people threw mud at her in the street for it. I’ll close the doors, if you order me to. But I won’t say that it was for a goose.",
        },
        deed: ["You closed a temple because its oracle had let off a thief", { gods: -3, truth: 1 }],
        later: "closed",
      },
    ],
    later: {
      keys: {
        who: { still: "c", other: "a" },
        mood: { still: "hurt", other: "calm" },
        text: {
          changed:
            "I’ve got a thief in front of me tomorrow, Pharaoh, and I’m supposed to say what’s to be done with him. He took a cooking pot. I’ve been up all night. I’d like to be excused from it. Or no, I wouldn’t. I’d like to ask you what you were thinking when you gave me back the keys.",
          still:
            "I went to visit him in the treasury, Pharaoh, and he showed me round. He was so proud. There was a pair of earrings on the shelf, in with your things, and he’d written a little label for them. It said “pharaoh’s earrings”. They’re mine. I didn’t say anything. I counted the shelves, though, and there are a lot of labels.",
          shield:
            "My sister came to see me at the treasury, Pharaoh. She’s a grandmother. She stood there and looked at all that gold, and she said, “They gave you this, even though they think that it was you?” And then she told me that she’d like to stop thinking about that pot. We went to see the old woman together. She’d known for years. She gave us soup in it.",
        },
        opts: [
          {
            only: ["changed"],
            t: "I was thinking that you’d told me yourself. Ask him why.",
            text: "Why he did it, Pharaoh? Yes. Nobody asked me that, except for one god. I’ll hear him tomorrow. I’ll bring something to eat, and I’ll put it down where he can see it, and we’ll begin from there.",
            deed: ["You let a man who’d been a thief judge a thief", { mercy: 2, justice: 1 }],
          },
          {
            only: ["still"],
            t: "Then everything on those shelves goes back, and so does he.",
            text: "He’ll cry, Pharaoh. He does it very well. I’ll go round with the basket myself, if you like, and I’ll read out the labels. I’d only ask you not to be too hard on him. He really doesn’t know why he does it. I’ve looked in his face.",
            deed: ["You gave back what your treasurer had stolen", { justice: 3 }],
          },
        ],
      },
      count: {
        who: "c",
        mood: "calm",
        text: {
          changed:
            "It’s all there, Pharaoh, every month, down to the last bean. We’ve got nothing to do, the two of us, so we play senet. He let slip about the pot last week. I said, “What pot?” He went as red as anything. I’ve got nineteen geese out of that man. I wasn’t going to spoil it by thanking him.",
          still:
            "I’ve got quite good at it, Pharaoh. I have him turn out his sleeves at the door, and there’s nearly always something. We put it in a bowl, and we don’t make a fuss. He says that it’s the first time that he’s ever been able to stop, because somebody’s looking. I got my earrings back in the second week.",
          shield:
            "He can’t have stolen my pot, Pharaoh. I’ve watched him for months. He drops everything. He dropped a gold bar on my foot. So I went round to his sister’s, and I said, “It was you, wasn’t it?” And she got it down from a shelf. She’d never once dared to cook in it. We did, that night.",
        },
      },
      roof: {
        who: { still: "a", other: "b" },
        mood: "hurt",
        text: {
          changed:
            "We’ve got rain coming in on the god, Pharaoh, and nobody climbs the hill now. But the treasurer does. He’s up there on his free days with a bucket of plaster. I told him that we’d let him off by mistake. He said that it was the only mistake that ever did him any good, and that he’d spent thirty years trying to make it true.",
          still:
            "The river god’s got a beautiful roof, Pharaoh, and I can’t bear to walk past him. He was right, you see. He’s still right. I’ve taken eleven things since you gave me the keys, and I’ve written them all down. It’s a relief to say it. I thought that if I’d told you about the old ones, then you wouldn’t look for the new ones.",
          shield:
            "It’s come out, Pharaoh. His sister took that pot. She’s told everybody, now that her children are grown. So our god was right, and the one by the river was wrong, and it’s the wrong one that’s got the roof. I’m not asking you for anything. I just wanted to stand here and be right for a moment. It’s been thirty years.",
        },
        opts: [
          {
            only: ["shield", "changed"],
            t: "The hill will have a roof as well, and my apology with it.",
            cost: { stone: 1 },
            text: "I’ll ask him if he accepts it, Pharaoh. I’ll tell you what he does. I think that he’ll nod. He’s always been rather quick to nod. It’s what got us into this.",
            deed: ["You said sorry to a god, and mended his roof", { gods: 3, truth: 2 }],
          },
          {
            only: ["still"],
            t: "Give them back one at a time, in person. Then we’ll talk.",
            text: "In person, Pharaoh, to their faces? That’s much worse than the quarries. Yes. I’ll start with the spoon. It’s yours. Here. I’m sorry. That was dreadful. I’ve only got ten to go.",
            deed: ["You made a thief give everything back with his own hands", { justice: 2, mercy: 2 }],
          },
        ],
      },
      nokeys: {
        who: { still: "b", other: "c" },
        mood: "hurt",
        text: {
          changed:
            "I’ve had no goose this year, Pharaoh, and that’s how I know that he’s in trouble. He’d been paying me back for that pot for twenty years, in secret, and thirty-nine other people too. Now he hasn’t got anything to do it with. He told you the truth about himself, and you put him out for it. The new man told you that he’d never stolen in his life. Did you believe him?",
          still:
            "You were quite right about him, Pharaoh. He left his house in a hurry, and we found your lamps in it, and a door. I should have told you what I knew, and I stood there in my good dress. I’ve had the god’s old answer rubbed off the wall. We’ve started to say “I don’t know” when he doesn’t nod clearly. People seem to like it.",
          shield:
            "He never did it, Pharaoh. It was his little sister, and she’s told me so herself. He’d carried it for her for thirty years, and then he told it to you, even that, because he thought that you ought to know what people said about him. I went to see him. He asked me not to tell you. I’m eighty, so I do what I like.",
        },
        opts: [
          {
            only: ["changed", "shield"],
            t: "Then I put out an honest man. He’ll have the keys tonight.",
            text: "I’ll take them to him, Pharaoh. I’ll put them on his step in the dark, and I’ll knock, and I’ll run away. Well, I’ll walk. I’d like him to find out what it’s like.",
            deed: ["You gave the treasury back to a man who’d told you the truth", { truth: 3, justice: 1 }],
          },
        ],
      },
      closed: {
        who: { still: "a", other: "b" },
        mood: "hurt",
        text: {
          changed:
            "The doors are still shut, Pharaoh. There was never any goose. But your treasurer comes and sits on the step. He told me that he’d been sure he was worthless, and then a god had nodded at him, in front of everybody, and it had ruined him for stealing. He said, “It’s a pity. There must be other people who could do with it.”",
          still:
            "You shut the temple, Pharaoh, and you left me the keys. I’ve been waiting for you to notice that it’s odd. I gave them the goose. I’ve been waiting for months, and I’ve filled a whole room. I don’t think that I can stop by myself. I’ve left the door open for you. It’s the third on the left.",
          shield:
            "I’ve got a grandmother here with me, Pharaoh, and she wouldn’t wait outside. She’s your treasurer’s sister. She took the pot. Our god was the only one who got it right, and you closed his doors for it. She says that she’s ready to be punished. I said that I’d ask you to open a door instead.",
        },
        opts: [
          {
            only: ["changed", "shield"],
            t: "Open the doors. I’ll climb the hill and tell him myself.",
            text: "There are two hundred steps, Pharaoh, and he likes it if you’re out of breath. I’ll go up first and sweep. I’ll have to get the swallows out of his hair. They’ve moved in.",
            deed: [
              "You climbed a hill to open a temple that you’d been wrong to close",
              { gods: 3, truth: 2 },
            ],
          },
          {
            only: ["still"],
            t: "Then it’s your turn to be judged. And the temple opens.",
            text: "Thank you, Pharaoh. Here are the keys. I’d ask for somebody to sit with me, wherever it is that you’re sending me. It’s easier when somebody’s looking. I’d ask you not to send me near the spoons.",
            deed: ["You punished the thief at last, and opened the temple again", { justice: 3, gods: 1 }],
          },
        ],
      },
    },
  },
};
