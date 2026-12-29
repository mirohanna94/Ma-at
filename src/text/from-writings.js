// Four stories that begin from something real and written down. What each one rests on is in
// ideas/events-from-history/sixty-more.md, and the page about it in the Sebayt. The people and what they say are made up.
//
// Each story has a few `truths`. One is rolled in secret at the start, and everybody's answers fit it. Words can be:
//   "the same whatever is true", or { one truth: "…", other: "…" }, or { any: "…", timid: "…" }.
// `any` is the plain line that anybody could say. A character gets one of their own only if they would act differently.
// `asks` never end the scene. One marked `then` waits until another has been asked. `decide` does, and `later` names what is heard of it, months afterwards.
// {a} and {b} are the two people who stay in the story, {c} is somebody who only speaks at the first hearing.

export const STORIES = {
  // The Judicial Papyrus of Turin, about 1155 BC: judges of the harem trial went drinking with the accused.
  judges: {
    truths: ["bought", "custom", "trap"],
    cast: {
      a: ["One of the three judges", { f: 0, old: 1 }],
      b: ["Keeps the temple’s grain store", { f: 1 }],
      c: ["One of the three judges", { f: 0 }],
    },
    who: "a",
    mood: "afraid",
    text: "We tried {b} yesterday, Pharaoh, for selling forty sacks of the temple’s grain, and the three of us found that she hadn’t done it. I voted for that. But this morning I was told where the other two spent the night before. They were at her house until it was nearly light, drinking her beer. I haven’t slept, and I thought that you should hear it from a judge.",
    asks: [
      {
        t: "Why weren’t you there with them?",
        who: "a",
        text: {
          bought:
            "They asked me, Pharaoh, and they wouldn’t look at me while they did it. I said that my knees were bad. I’ve been a judge for thirty years, and I ought to have asked them why we were being given beer, instead of talking about my knees.",
          custom:
            "They always go, Pharaoh. Hers is the house beside the court, and every judge has drunk there since my father’s time. I stopped when my wife died, because I found that I was going home to nobody. I didn’t think about the trial at all. That’s what frightens me.",
          trap: "Nobody asked me, Pharaoh. The other two were each sent a jar with an invitation, and I wasn’t. I was a little hurt, to be honest with you. Then I thought about it again this morning, and I wondered who had known that I’d refuse.",
        },
      },
      {
        t: "What were they doing in your house, {b}?",
        who: "b",
        mood: { any: "hurt", timid: "afraid" },
        text: {
          bought: {
            any: "Drinking, Pharaoh, as he says. I won’t tell you that they came for the singing. I have two children and a store that was short, and I wanted those men to see that there were children in the house. If that’s a crime, then I did that one.",
          },
          custom: {
            any: "What they do there every week, Pharaoh. My brother sells beer in the front room, and I was asleep at the back. If I’d known that they would come on that night, I’d have sat in the street with a lamp until they’d gone home again.",
            timid:
              "I didn’t know, my lord. My brother sells the beer. I heard voices, and I knew one of them, and I put the blanket over my head. I ought to have got up and sent them away, but how was I to send a judge away?",
          },
          trap: {
            any: "They arrived with an invitation from me, Pharaoh, and I’d never sent one. I can’t write. I said so at the door, and they laughed and came in, because they’d already opened the jar. I told my clerk about it, and he said to be quiet and be a good host.",
            timid:
              "They had a letter, my lord, that said I’d asked them. I didn’t like to say that I hadn’t, because they were judges and they seemed so pleased. My clerk told me not to make trouble on the night before a trial.",
          },
        },
      },
      {
        then: true,
        t: "Bring in one of the men who drank.",
        who: "c",
        mood: "afraid",
        text: {
          bought:
            "It was a little beer, Pharaoh. I’d made up my mind about her already. I had made it up, I think, on the way there. She has a boy of five who fell asleep against my arm, and I didn’t like to move, and so I stayed rather longer than I had meant to.",
          custom:
            "I’ve drunk there every week for eleven years, Pharaoh, and I forgot whose house it was. I know how that sounds. We talked about my roof. Nobody said a word about the grain, and then in the morning she was standing in front of me, and I saw what I’d done.",
          trap: "I have the invitation here, Pharaoh. It has her name at the bottom, and it’s beautifully written. I did wonder at that, because on the next day she made a mark for her name in front of the court. I noticed it, and I said nothing, because I’d drunk the beer.",
        },
      },
      {
        t: "Read me what was written at the trial.",
        who: "scribe",
        text: {
          bought:
            "It’s quite short, Pharaoh. Two witnesses saw sacks going out by the back gate at night. It says that the judges didn’t ask them how many, or whose cart it was. In thirty years I’ve never known a judge who didn’t ask whose cart it was.",
          custom:
            "They did it properly, Pharaoh, and I can’t find a hole in it. The sacks were counted twice. There were never forty missing, because somebody had counted one shelf and forgotten the one behind. I’d have let her go myself, and I’ve had nothing to drink.",
          trap: "The charge was brought by her own clerk, Pharaoh, and he’s next in line for her post. He asked for the trial to be held on that day and no other. And the letter which this judge has is in the same writing as the charge.",
        },
      },
    ],
    decide: [
      {
        t: "Give her new judges, and begin again.",
        who: "a",
        text: "Then I’ll be a witness this time, Pharaoh, instead of a judge, and I think that I’ll do it better. I’ll tell her that it isn’t because you think she did it. I don’t suppose that she’ll believe me, but somebody should say it to her.",
        deed: ["You had a trial held again because the judges had been drinking", { justice: 2, truth: 1 }],
        later: "again",
      },
      {
        t: "She goes free, but those two will never judge again.",
        who: "c",
        mood: "hurt",
        text: "I’ll bring you my staff tomorrow, Pharaoh. My father carried it before me. I’d like to tell my son about it myself tonight, if you’ll let me, before he hears it from the boys in the street.",
        deed: ["You took two judges’ staffs away, and let their verdict stand", { justice: 1, truth: -1 }],
        later: "stands",
      },
      {
        t: "Ramesses cut off the noses of judges who did this.",
        who: "a",
        mood: "afraid",
        text: "He did, Pharaoh, and one of them killed himself the same night. I came here to tell you the truth about two men that I’ve sat beside for years. If it’s to be done, I’ll go and stand with them. I don’t think that I could be anywhere else.",
        deed: ["You cut off the noses of two judges", { justice: 1, mercy: -3 }],
        later: "cut",
      },
      {
        t: "The verdict is given. Say nothing about it.",
        who: "a",
        mood: "hurt",
        text: "Yes, Pharaoh. I’ll go back and sit down beside them, then. They’ll ask me where I’ve been, and I’ll have to think of something, and I’ve never been any good at that.",
        deed: [
          "You were told that two judges had been drinking with the accused, and let it be",
          { justice: -2, truth: -2 },
        ],
        later: "quiet",
      },
    ],
    blame: [
      {
        t: "{c}, you drank her beer. You alone will lose your staff.",
        who: "c",
        mood: "hurt",
        text: {
          trap: "Yes, Pharaoh. I saw that letter, and I saw that she couldn’t write, and I kept it to myself. I thought about the trouble that it would make. I’ve earned this one.",
          other:
            "Only me, Pharaoh? There were two of us. No, I won’t say his name. You asked who was drinking, and I was. I’ll bring you the staff tomorrow.",
        },
        deed: ["You took the staff from one judge who’d drunk with the accused", { justice: 2 }],
        later: "onejudge",
      },
      {
        t: "{b}, you had your judges in your house. You’ll lose your post.",
        who: "b",
        mood: "hurt",
        text: "They found that I hadn’t done it, Pharaoh, and I’m to be punished for the beer? I’ll give the keys to my clerk. He’s waiting outside. He’s been waiting there since this morning.",
        deed: ["You dismissed a keeper of grain for giving beer to her judges", { justice: 1, mercy: -1 }],
        later: "keeperout",
      },
    ],
    later: {
      onejudge: {
        who: { trap: "c", other: "a" },
        mood: "calm",
        text: {
          bought:
            "The other one came to see me at night, Pharaoh. He’d drunk as much as his friend, and nobody had said so. He’s put his staff on my table and asked me what he ought to do with it. I told him that I’d ask you. He’s outside. He’s been sitting on his hands.",
          custom:
            "Nobody drinks there now, Pharaoh. The house next to the court is a bakery. It’s made us all very sober and rather lonely. I miss him. He was careless, but he was the one who used to ask people if they’d like to sit down.",
          trap: "I’ve had time to think about that letter, Pharaoh, so I went and compared the writing. It was her clerk. He sent us the beer, and he brought the charge, and he picked the day. If I’d still had my staff, I don’t think that I’d have bothered.",
        },
        opts: [
          {
            only: ["trap"],
            t: "Then the clerk will be tried, and you’ll sit beside the judges.",
            text: "Without the staff, Pharaoh? I’d like that. I’ll bring the letter, and I’ll have her make her mark next to it, so that everybody can see. I should have asked for that on the first day.",
            deed: [
              "You caught the clerk who’d set a trap for judges with a jar of beer",
              { justice: 3, truth: 1 },
            ],
          },
        ],
      },
      keeperout: {
        who: { bought: "a", other: "b" },
        mood: "hurt",
        text: {
          bought:
            "I’ve found out about the sacks, Pharaoh. She did take some, eleven of them. It wasn’t to sell. She has her own two children, and there are nine more in that street. So you were right about her. I went there to tell her so, and I ended up carrying the water.",
          custom:
            "I’m washing cups for my brother, Pharaoh, in the front room. They counted the shelves again after I’d gone, and nothing had ever been missing. The judges don’t come any more. They’re afraid that somebody will see them. I’m the only one who was punished, and I’d been asleep.",
          trap: "My clerk has my post now, Pharaoh. He can write beautifully. He wrote those invitations, and I told you that I hadn’t, and nobody asked who had. The store’s been short since the day that he got the key. This time it’s really forty sacks.",
        },
        opts: [
          {
            only: ["custom", "trap"],
            t: "I punished the wrong one. The keys are yours again.",
            text: "I’ll count it all tonight, Pharaoh, every shelf, and the one behind it. I’ll bring a lamp and my brother. We won’t bring any beer.",
            deed: ["You gave a keeper of grain her post back", { truth: 3, justice: 1 }],
          },
        ],
      },
      again: {
        who: "b",
        mood: { bought: "hurt", other: "calm" },
        text: {
          bought:
            "They found that I’d done it, Pharaoh. It was twenty-six sacks and not forty, and I sold them when my husband was ill. I’ve paid for eleven so far. The old judge comes on the first of every month to count what I’ve brought, and he always brings something for the children, and we don’t talk about the other two.",
          custom:
            "I’ve been tried twice, Pharaoh, and I was let off twice, and now nobody will buy my brother’s beer. They say that you wouldn’t have tried me again for nothing. I don’t blame you for it. But I’d like it to be said aloud by somebody that people listen to.",
          trap: "The new judges asked who had written the letter, Pharaoh, and my clerk went quite grey. He wanted my post. He’s in the quarry now, and his mother lives two doors away from me, and I find that I’ve been going round by the other street.",
        },
        opts: [
          {
            only: ["custom"],
            t: "I’ll have it read out at your gate that you did nothing.",
            text: "Then could they do it in the evening, Pharaoh, when the men have come home? They never listen to anything in the morning. My brother will want to open the front room for it, and I think that this time I’ll let him.",
            deed: ["You had an innocent woman’s name cleared at her own gate", { justice: 2, truth: 2 }],
          },
          {
            only: ["bought"],
            t: "I’ll let you off the rest of it.",
            text: "No, Pharaoh. Thank you, but I’d like to pay it. My eldest knows how many are left, and he tells me each month before I can tell him, and I want him to be there when I get to the last one.",
            deed: ["You offered to forgive a debt to the temple", { mercy: 2, gods: -1 }],
          },
        ],
      },
      stands: {
        who: "a",
        mood: { bought: "hurt", other: "calm" },
        text: {
          bought:
            "You’ll remember the woman with the grain store, Pharaoh. There are thirty more sacks gone. I’ve been to see her, and she told me that she’d meant to stop, but that when nothing happened to her she thought that perhaps it hadn’t been so bad. I voted for her. I’d like to know what I ought to do with that.",
          custom:
            "I have two new judges beside me, Pharaoh, and they’re so afraid of being seen with anybody that they eat their bread in the store cupboard. The two that you sent away still drink at {b}’s house. I went in there last week and sat down with them. She’d put out a cup for me before I had said anything.",
          trap: "{b}’s clerk has her post now, Pharaoh. She was let off, but people wouldn’t leave her alone about the judges, and she gave it up. He came to see me with a jar of beer to thank me for my good sense. The writing on the label was very beautiful, and I’d seen it before. I have it here.",
        },
        opts: [
          {
            only: ["trap"],
            t: "Then give her the post back, and give him the quarry.",
            text: "I’ll go to her first, Pharaoh, before I go to him. I kept the jar. I haven’t opened it. I thought that she might like to be the one to pour it out.",
            deed: ["You found the clerk who had set a trap for his mistress", { justice: 3, truth: 1 }],
          },
          {
            only: ["bought"],
            t: "Tell her that this time you’ll be asking whose cart it was.",
            text: "I’ll tell her in those words, Pharaoh. I’ve been saying them to myself since the first trial, and it will be a relief to say them to somebody else.",
            deed: ["You had a thief tried by a judge who’d learned something", { justice: 2 }],
          },
        ],
      },
      cut: {
        who: "a",
        mood: "hurt",
        text: {
          bought:
            "She has told me that she did it, Pharaoh. She came to my house at night. She said that she’d thought she could live with the grain, but that she can’t live with their faces, because she passes one of them every morning on the way to the well. She wants to be tried again. I’ve told her that I’d ask.",
          custom:
            "One of them comes and sits at the back of the court, Pharaoh, with a cloth over his face. He listens to all of it. Last week he sent me a note about a thing that I’d missed, and he was right, and a man went home to his family because of it. I don’t know what we did that for. I mean what we did to him.",
          trap: "We know who wrote the invitation now, Pharaoh. It was {b}’s clerk, who wanted her out. He had only meant that there should be some talk about it. He told me that nobody has their nose cut off any longer, that it’s only in old stories, and he kept on saying it.",
        },
        opts: [
          {
            only: ["custom"],
            t: "Let him sit beside you again, cloth and all.",
            text: "I’ll ask him, Pharaoh. I think that he’ll want to know if people will laugh. I shall tell him that they won’t dare to for the first week, and that after that they’ll be listening to what he says.",
            deed: ["You gave a man back his place after cutting him", { mercy: 2, justice: 1 }],
          },
          {
            only: ["bought"],
            t: "She can give the grain back, and nobody else will be cut.",
            text: "I hoped that you’d say it, Pharaoh. I’ll tell her tonight. I’ll have to tell the two of them as well, and I don’t know in what order one ought to do that.",
            deed: ["You let a thief give back what she took", { mercy: 2 }],
          },
        ],
      },
      quiet: {
        who: "scribe",
        mood: "calm",
        text: {
          bought:
            "There’s a price now, Pharaoh. I had it from a man in the harbour, who thought that I wanted to buy. It’s two jars for a judge if it’s a matter of grain, and a goat if somebody was hurt. The old judge has asked to leave his post. He gives his knees as the reason.",
          custom:
            "There’s a song about it, Pharaoh. It’s about three judges and a jar, and the tune is a good one, I’m afraid. {b} did nothing wrong, and nobody who sings it believes that. I noticed that the third judge in the song has bad knees, so I suppose that he told somebody.",
          trap: "{b} has been charged again, Pharaoh, and this time by letter. It’s about a cow. Her clerk writes a very good letter. The old judge asked me to tell you that he’s seen that handwriting before, and that he ought to have said so louder.",
        },
        opts: [
          {
            only: ["bought", "trap"],
            t: "I should have listened to him. Send for the old judge.",
            text: "He’s here, Pharaoh. He’s been sitting on the step since before I came in. He said that he was only resting his knees, but he has brought all his papers with him.",
            deed: ["You listened to an honest judge the second time", { truth: 2, justice: 2 }],
          },
        ],
      },
    },
  },

  // Herodotus 2.136: a man could borrow by giving his father's mummy as a pledge.
  pawned: {
    truths: ["game", "child", "himself", "lost"],
    cast: {
      a: ["A weaver", { f: 1 }],
      b: ["Lends silver", { f: 0, old: 1 }],
      c: ["Her brother", { f: 0 }],
    },
    who: "a",
    mood: "hurt",
    text: "It’s the feast of the dead in nine days, Pharaoh, and my father isn’t in his tomb. My brother borrowed silver from this man, {b}, and gave him our father’s body to hold until it’s paid. He has a paper for it. I took bread up to the tomb last week as I always do, and I talked to him for some time before I saw that the door had been mended.",
    asks: [
      {
        t: "Is this true, {b}?",
        who: "b",
        text: {
          lost: "It’s all quite lawful, Pharaoh. There’s a paper, and it has three names on it. He’s perfectly safe. I’d rather not have people going in and out to look at him, that’s all, because of the damp. I’ve told her so. I don’t know why she keeps on asking me.",
          himself:
            "It is, Pharaoh, and it’s lawful. But there’s something about it that I promised not to say in front of her, and I’ve kept that promise for two years. I’d be glad if you didn’t ask me what it is until you’ve asked her brother.",
          other:
            "It is, Pharaoh, and it’s lawful. People will let a field go, or a cow, but they’ll always come back for their father. In twenty years I’ve only ever had to keep two. He’s on a good shelf, away from the wall, and I say good morning to him.",
        },
      },
      {
        t: "What did you do with the silver?",
        who: "c",
        mood: { any: "hurt", timid: "afraid" },
        text: {
          game: {
            any: "I lost it at senet, Pharaoh. You may as well have it from me. I was winning until the last night. I told myself that he’d have laughed about it, because he used to play for beans, and I’ve found out since then that it isn’t funny.",
            guarded:
              "I’ll pay it back, my lord. I had a run of bad luck, but it’s bound to change. I don’t want to say what kind of luck in front of my sister. She thinks that I bought a loom.",
          },
          child: {
            any: "My little girl had a fever for forty days, Pharaoh, and the doctor wouldn’t come any more without being paid. My father was dead, and she wasn’t. I’d do it again. I only wish that I’d told my sister, instead of letting her find a mended door.",
          },
          himself: {
            any: "I didn’t borrow it, Pharaoh. He did. He went to {b} himself, the year before he died, and pledged his own body so that she could be married with a proper loom and a bed. He made me swear not to tell her. I’ve let her shout at me for a week.",
            guarded:
              "I can’t say it with her standing there, my lord. Would you ask her how she thinks that he paid for the loom? He told her that he’d sold a cow. We never had a cow.",
          },
          lost: {
            any: "I built a boat with it, Pharaoh, and the boat’s doing well, and I’ve got the silver here in this bag. I’ve been trying to pay him for a month. He keeps on telling me that there’s no hurry. Have you ever known a lender to say that?",
          },
        },
      },
      {
        t: "I want to see where he’s kept.",
        who: "b",
        mood: { lost: "afraid", other: "calm" },
        text: {
          lost: "There were two of them on the shelf, Pharaoh. A family from upriver came for theirs in the spring, with a cart, and it was dark, and they were in a hurry. The one who’s left has a label on his foot, and it isn’t her father’s name. I’ve written to them. I’ve written five times.",
          himself:
            "This is the shelf, Pharaoh. He chose it. He came in with his stick, and tried the others with his hand to see if they were dry, and he asked me if it would be noisy. I put a mat down for him that isn’t in the paper.",
          other:
            "It’s this way, Pharaoh, and you’ll need to mind your head. He has the good shelf. That’s bread there beside him. It isn’t in the paper that I have to give them bread, but there were mice in here once, and it seemed to me that they ought to have something that was meant for them.",
        },
      },
    ],
    decide: [
      {
        t: "I’ll pay it. Take your father home.",
        cost: { gold: 2 },
        who: { lost: "b", other: "a" },
        mood: { lost: "afraid", other: "pleased" },
        text: {
          lost: "I can’t take it, Pharaoh. I haven’t got him. I gave him to another family in the dark, by mistake, and theirs is still here on my shelf. I’ll go upriver tonight and bring him back myself, if you’ll let me go. I should have gone in the spring.",
          other:
            "I’ve brought a cart, Pharaoh. I didn’t know what you’d say, but I thought that if you said yes I shouldn’t like to keep him waiting. My brother can walk behind it. He needn’t talk to me, but he can walk behind it.",
        },
        deed: ["You bought a dead man back for his daughter", { kin: 2, gods: 1, mercy: 1 }],
        later: "paid",
      },
      {
        t: "Give him back. Nobody will pledge the dead again.",
        who: "b",
        mood: "hurt",
        text: "Then what will they pledge, Pharaoh? The ones who come to me haven’t got anything else. I’ll open the store and they can all be fetched. But you should know that I’ve never once sold a man’s father, and the next lender may not be so particular.",
        deed: ["You forbade anybody to borrow against the dead", { gods: 2, kin: 1, wealth: -2 }],
        later: "forbidden",
      },
      {
        t: "He stays until your brother has worked it off.",
        who: "a",
        mood: "hurt",
        text: "Then I’ll take the bread to the lender’s house, Pharaoh, for the feast. I’ll have to ask which shelf. I hope that he can hear me through all those other people.",
        deed: [
          "You left a dead man in a lender’s store until the debt was paid",
          { justice: 1, kin: -2, gods: -1 },
        ],
        later: "stays",
      },
    ],
    blame: [
      {
        t: "{b}, you put a dead man on a shelf. You’ll get nothing.",
        who: "b",
        mood: { lost: "afraid", other: "hurt" },
        text: {
          lost: "Nothing, Pharaoh? No, that’s right. I’d take that. But I’ve got to tell you now, because she’s gone to get the cart. He isn’t there. I gave him to the wrong family.",
          other:
            "Then I’ll close my door, Pharaoh. I lent it by the law, and I looked after him. You can take him tonight. He’s used to being wished good morning. Somebody ought to know that.",
        },
        deed: ["You punished a lender who’d held a dead man as a pledge", { justice: 1, wealth: -3 }],
        later: "lenderpays",
      },
      {
        t: "{c}, you sold your own father. You’ll carry him home alone.",
        who: "c",
        mood: "hurt",
        text: {
          himself:
            "Yes, Pharaoh. I did it. Please don’t ask {b} anything. I sold him, and I’ll carry him, and she can go on being angry with me. That’s all right.",
          other:
            "Alone, Pharaoh, through the whole town? They’ll all come out to look. Yes. I expect that that’s what it’s for. I’ll pay back the silver as well. I don’t know how yet.",
        },
        deed: ["You made a son carry home the father whom he’d pawned", { justice: 2, kin: 1 }],
        later: "soncarries",
      },
    ],
    later: {
      lenderpays: {
        who: { lost: "a", other: "b" },
        mood: { lost: "calm", other: "hurt" },
        text: {
          game: "I don’t lend any more, Pharaoh. The young man came to see me. He’s found another lender, down by the harbour, who takes anything. He’s given him his sister’s loom. I told him to go home. I’d have refused him, you know. I always asked them what it was for.",
          child:
            "I’m closed, Pharaoh. But they still knock at night. There was a woman last week whose boy had the same fever as that little girl. I’ve got silver in the house, and I’m not allowed to lend it. I gave it to her. I’m telling you, in case that’s against the law as well.",
          himself:
            "I kept my promise for two years, Pharaoh, and I kept it in front of you. But I’ve lost my trade over it, so I’ll say it now. It was the father himself who came to me. He pledged himself for his daughter’s wedding. He made me swear not to tell her that he’d paid for the bed.",
          lost: "We’ve got him home, Pharaoh. The lender went upriver himself, on foot, because he’d no silver left for a boat, and he brought him back on his own shoulder. It took him nineteen days. He told me that he’d talked to him the whole way. I gave him some supper. I hadn’t planned to.",
        },
        opts: [
          {
            only: ["child", "himself"],
            t: "Open your door again. I was wrong to shut it.",
            text: "I’ll oil the hinge, Pharaoh. I’ll take spoons, and lamps, and perhaps a cow. I think that I’ll leave the dead alone from now on. The shelf’s very empty, but I’ve started to like it.",
            deed: ["You let an honest lender open his door again", { truth: 2, wealth: 1 }],
          },
        ],
      },
      soncarries: {
        who: { himself: "b", other: "a" },
        mood: "hurt",
        text: {
          game: "He carried him the whole way, Pharaoh, and people threw things, and he didn’t put him down. He stopped in front of the senet players at the corner, and he let them have a good look. He hasn’t played since then. We’ve had supper together twice.",
          child:
            "He carried him home by himself, Pharaoh, and I watched it, and I was glad. Then his little girl ran out into the road and took hold of the end of the cloth, to help. She’s five. She had that fever. So I asked him, finally, what the silver had been for. I should have been carrying the other end.",
          himself:
            "I watched him go by, Pharaoh, with his father on his back, and his sister walking behind and not speaking to him. He never did it. The old man had pledged himself, to pay for her wedding. The boy made me swear to say nothing. I’ve kept a great many secrets, and I’ve never disliked one so much.",
          lost: "It wasn’t our father, Pharaoh. He’d carried him the whole way home before I saw the label. The lender had mixed them up, and he’d been too frightened to say so. My brother sat down in the road and laughed until he cried. He’d apologised to that man for two hours.",
        },
        opts: [
          {
            only: ["himself"],
            t: "I’ll tell her. It’s too heavy for the two of you.",
            text: "Would you, Pharaoh? Then I’ll have kept my word. Tell her that he tried all of the shelves with his hand first. She’ll laugh. He was like that about beds.",
            deed: ["You told a daughter what her father had done for her", { truth: 3, kin: 2 }],
          },
          {
            only: ["lost"],
            t: "The lender will bring you the right one, on his own back.",
            text: "He’s offered to, Pharaoh. He’s sitting on our step with his sandals on. My brother’s going with him. He says that he’s got the knack of it now.",
            deed: ["You sent a lender to fetch the dead man whom he’d lost", { justice: 3 }],
          },
        ],
      },
      paid: {
        who: { lost: "b", other: "a" },
        mood: { game: "hurt", other: "calm" },
        text: {
          game: "He’s in his tomb, Pharaoh, and the bread was gone in the morning. But I went up yesterday and the door has been mended again. The lender swears that he’s had nothing to do with it this time. My brother hasn’t been home for three days.",
          child:
            "He was home for the feast, Pharaoh. My brother brought his little girl. She’d never been up there before, and she told him all about her fever as if he had been away on a journey. I hadn’t known. I’ve been a fool about it, and I’ve told my brother so, though not in those words.",
          himself:
            "I went to thank the lender, Pharaoh, and he asked me how the loom was. Nobody had told him about my loom. So then he had to tell me the rest. My father had gone there with his stick and pledged himself for it. I’ve been weaving on it all this time and thinking about a cow.",
          lost: "I brought him back, Pharaoh. It took eleven days. The other family had buried him already, and very well, with a good deal of crying, and when I told them they were quiet for a while. Then the grandmother said that he’d been no trouble. They’d like to know if they may go on bringing him something at the feast.",
        },
        opts: [
          {
            only: ["game"],
            t: "Find the brother, and find out who he plays with.",
            text: "I think that I know where he is, Pharaoh, and I think that I’ve known for a week. I wanted somebody else to be the one to go and look. Thank you. I’ll go with them.",
            deed: ["You sent people to find a gambler before his sister lost him too", { mercy: 1, kin: 1 }],
          },
          {
            only: ["lost"],
            t: "Of course they may.",
            text: "I’ll write to them, Pharaoh. That will be the sixth letter, and the first that I’ve wanted to write. {a} has asked me for their name. She says that if her father has two families now, then she ought to know what they’re called.",
            deed: ["You let two families keep one father", { kin: 2 }],
          },
        ],
      },
      forbidden: {
        who: "b",
        mood: "calm",
        text: {
          lost: "They all came for their dead, Pharaoh, as you ordered, and one was left over that nobody knew. He belongs to a family upriver. I’d given them {a}’s father by mistake. It’s been put right now. I was going to die without telling anybody, and I’ve slept better since, although I’ve no work to get up for.",
          other:
            "I’ve got an empty store, Pharaoh, and people still come to the door. A man wanted to give me his daughter to hold, last week, because he’d heard that I wasn’t allowed fathers any more. I gave him the silver and took nothing. I can do that about four times.",
        },
        opts: [
          {
            only: ["game", "child", "himself"],
            t: "Then lend mine. Two gold, and they pay it back when they can.",
            cost: { gold: 2 },
            text: "I’d have to write down what they gave you for it, Pharaoh. I’ve never left that part of the paper empty. I could write that they gave their word, I suppose. We’ll see how much of it comes back, and I believe that it may be more than you’d think.",
            deed: ["You lent silver to people who had nothing to pledge", { bread: 2, mercy: 2 }],
          },
        ],
      },
      stays: {
        who: { himself: "c", other: "a" },
        mood: { lost: "hurt", other: "calm" },
        text: {
          game: "He’s paid it, Pharaoh. He carried bricks for five months, and he came home every night too tired to go out. I went to fetch our father on a cart, and my brother pulled it himself and wouldn’t have the donkey. I was angry with you for a long time. I thought that you ought to know that I’m not, now.",
          child:
            "He’s working at the harbour, Pharaoh, and his little girl carries his lunch down to him. She told me why he’d borrowed it. She thought that I knew. I’ve sold the loom, and we fetched our father home this morning. I wish that you had asked my brother a little more, and I wish that I had too.",
          himself:
            "I’ve paid it off, Pharaoh, and he’s home. I never told her that it was he who had borrowed it, and not I. She’s forgiven me for it, and she’s been so kind about it that I don’t know how I’m going to go on. I only wanted somebody to know.",
          lost: "My brother paid on the first day, Pharaoh, and then the lender had to open the door. That isn’t my father. I’ve washed him and looked after him since I was nine years old, and he only has four toes on the left foot. The lender’s gone upriver to look for him. The feast has been and gone.",
        },
        opts: [
          {
            only: ["lost"],
            t: "A boat of mine will bring your father home.",
            text: "Then they’ll have to be careful at the landing, Pharaoh, because he never liked boats. I’ll tell them about the toes, so that they get the right one. And they had better take the other old man with them. Somebody will be waiting for him as well.",
            deed: ["You sent a boat to bring home a dead man who’d been lost", { kin: 2, mercy: 2 }],
          },
          {
            only: ["himself"],
            t: "He asked you not to tell her. He’s not here to be asked again.",
            text: "I hadn’t thought of it like that, Pharaoh. She’ll be so angry with him, and she’ll have to go all the way up to the tomb to say so. I believe that he’d enjoy that. I’ll tell her tonight.",
            deed: ["You helped a brother to tell his sister the truth", { truth: 2, kin: 1 }],
          },
        ],
      },
    },
  },

  // The Famine Stela near Elephantine: carved about 200 BC as if a pharaoh of long ago had given the god his land.
  stone: {
    truths: ["forged", "copied", "moved"],
    cast: {
      a: ["Priest of {god}, at {city}", { f: 0 }],
      b: ["Farms the god’s road, at {city}", { f: 1, old: 1 }],
      c: ["Cuts stone, at {city}", { f: 0 }],
    },
    who: "a",
    mood: "pleased",
    text: "Something wonderful has been found at {city}, Pharaoh, while we were digging out the old wall. It’s a stone from the time of the pyramids. It says that Djoser himself gave {god} the forty fields along the road, for ever. We’d never have asked for them. But now that we know, I don’t see how we can let the god go without.",
    asks: [
      {
        t: "{b}, whose fields are they?",
        who: "b",
        mood: { any: "hurt", timid: "afraid" },
        text: {
          forged: {
            any: "Ours, Pharaoh. I’ve dug beside that wall since I could hold a hoe, and so did my mother, and there was never a stone in it. What there was is a priest who came and paced out my beans last winter and wrote down how many steps.",
            timid:
              "We’ve always thought that they were ours, my lord. I don’t want to say anything against a stone. It’s only that I sat on that wall to eat every day, and I’d have thought that I would have felt it.",
          },
          copied: {
            any: "We farm them, Pharaoh, and we’ve always given the god a basket in every ten. My grandmother told me that it was because of a stone. I never saw it. She said that it was broken when she was a girl, and that nobody had the heart to say so.",
            timid:
              "I don’t know, my lord. We’ve always taken the tenth basket to the temple, and I never asked why. I thought that everybody did. If it’s written somewhere, then I suppose that it’s true, but I’d like to go on living there.",
          },
          moved: {
            any: "Ours, Pharaoh, but I’ll tell you something about that stone. It says “from the road to the water”. When I was a child the water was over there by the palms. The river’s gone half a morning’s walk since then. So whatever he gave them, he didn’t give them my beans.",
            timid:
              "I don’t know what was given, my lord. But my mother used to fish where my house is now. I only mention it. I don’t know if it’s the kind of thing that matters.",
          },
        },
      },
      {
        t: "Send for the man who cuts their stones.",
        who: "c",
        mood: "afraid",
        text: {
          forged:
            "I’d like to say that I’ve never seen it before, Pharaoh. I have a wife who says that I talk in my sleep, so I may as well tell you now. It took me six weeks. They had me rub it with sour milk and bury it with the goat dung, and I was rather proud of the old letters.",
          copied:
            "I made it, Pharaoh, and I’ll swear that every word was there before me. They brought me the old one in a basket. It was in eleven pieces, and you could hardly read it. I copied it just as it was. Then they told me to make it look old, and I said that it would only cause trouble.",
          moved:
            "It’s nothing to do with me, Pharaoh. I couldn’t cut like that. Look at the feet on that bird. He did it straight onto the stone, without drawing it first. I’ve been to look at it four times. I took my boy with me.",
        },
      },
      {
        t: "Read it to me, word by word.",
        who: "scribe",
        text: {
          forged:
            "It’s very handsome, Pharaoh. There’s only one thing. It has Djoser counting the harvest in a measure that was brought in by your grandfather’s grandfather. I suppose that he may have been a very farsighted man.",
          copied:
            "The words are old, Pharaoh, older than any that I was taught at school, and I had to go and ask somebody about two of them. But whoever cut it didn’t understand one of the signs, and has given the pharaoh three arms. A man copies a mistake like that. He doesn’t invent it.",
          moved:
            "It’s genuine, Pharaoh, as far as I can tell. It gives the god everything “from the road to the water, as far as the leaning palm”. I asked if I could see the leaning palm. They said that it must have fallen down.",
        },
      },
    ],
    decide: [
      {
        t: "The fields are the god’s.",
        who: "b",
        mood: "hurt",
        text: "Then I’ll go and tell them, Pharaoh. There are nineteen families. I’d like to know if we go before the beans or after them, because they’re nearly ready, and it seems a pity to leave them to somebody who’ll only say that he found them.",
        deed: ["You gave a temple forty fields because of a stone", { gods: 2, justice: -2, bread: -1 }],
        later: "given",
      },
      {
        t: "The farmers stay. The god gets one basket in ten.",
        who: "a",
        mood: "calm",
        text: "One in ten is what they give now, Pharaoh. No, I understand you. It will be written down now, and it wasn’t before, and in a bad year that’s worth something. I’ll tell the god that he’s been given what he had.",
        deed: ["You left the farmers on their land, and gave the god his share", { justice: 2, gods: 1 }],
        later: "tenth",
      },
      {
        t: "Break the stone up.",
        who: "a",
        mood: "angry",
        text: "In front of people, Pharaoh? It has a pharaoh’s name on it. I only ask you to think about who might be looking at one of yours, a long time from now, with a hammer in his hand.",
        deed: ["You had a stone with a pharaoh’s name on it broken", { old: -2, gods: -1, justice: 1 }],
        later: "broken",
      },
      {
        t: "Write underneath it what we’ve found out today.",
        who: "scribe",
        mood: "pleased",
        text: "On the same stone, Pharaoh? I’ll do the drawing for it myself. I’ll put your name and the year, and then what each of them told you, as short as I can make it. After that, anybody who can read may decide for himself.",
        deed: ["You had the truth about a stone carved on the stone", { truth: 3 }],
        later: "written",
      },
    ],
    later: {
      given: {
        who: { forged: "c", other: "a" },
        mood: "hurt",
        text: {
          forged:
            "I’ve been asked for another one, Pharaoh. It’s for the temple across the river, and they want theirs to be older than Djoser. I said that I didn’t know who came before Djoser, and they told me to use my imagination. I haven’t slept since {b} walked past my yard with her pots on her head. I cut that stone. I cut every word of it.",
          copied:
            "We have the forty fields, Pharaoh, and nobody to work them. We used to get a basket in every ten without lifting a hand. {b}’s people are at the edge of the desert, and they still send the tenth basket from there. It’s mostly stones and a few onions. I couldn’t eat them.",
          moved:
            "The river’s come back, Pharaoh. It’s taken eleven of the fields, and it’s lying just where the old stone says that the water was. The priests before me never farmed there, and I thought that they were lazy. {b} came to look at it. She didn’t say anything at all, and I’ve been trying to forget her face.",
        },
        opts: [
          {
            t: "Give the land back to the ones who farmed it.",
            text: "I’ll go today, Pharaoh. They’ll have to be told by somebody, and I think that it should be me. {b} will want to know who’s going to pay for the beans, and I’d like to have an answer ready.",
            deed: ["You gave the farmers their fields back", { justice: 3, bread: 1 }],
          },
          {
            t: "The pharaoh’s word was given.",
            text: "Yes, Pharaoh. It’s carved now, too. I expect that in a thousand years it will look very old.",
            deed: ["You kept to a judgment that you knew was wrong", { justice: -2, truth: -1 }],
          },
        ],
      },
      tenth: {
        who: "b",
        mood: "pleased",
        text: {
          forged:
            "The priest brought the baskets back this year, Pharaoh. He said that the god had more than he needed, and that we’d had a poor summer. He was carrying one of them himself, and not very well. I asked him about the stone. He said that they’ve turned it over and made a step of it, and that it’s a very good step.",
          copied:
            "I went to see the old one, Pharaoh. They keep it in the basket still, all eleven pieces. The priest let me hold the piece that has the word for “farmer” on it, or that’s what he says it is. So we were on there. My grandmother always said that we were, and I used to think she was making it up.",
          moved:
            "We’ve lost six fields to the river, Pharaoh, and got four new ones on the other side of the ditch. So now the priest and I go out together on the first day after the flood, and we walk along the edge and say what’s whose. He brings the string. He always wants to stop and look for that palm.",
        },
      },
      broken: {
        who: "scribe",
        mood: { forged: "calm", other: "hurt" },
        text: {
          forged:
            "They’ve swept up the stone at {city}, Pharaoh, and the mason’s left the town. He sent me his copy of the drawing before he went. It really was very fine work. The priest has been asking everybody whether you know, and nobody will tell him, because they’re enjoying it.",
          copied:
            "I’ve had a letter from {city}, Pharaoh, with a piece of stone in it, about as big as my thumb. It’s from the old one. The one that you broke was a copy of something real, and there had been a grant after all. The priest writes that it’s now been broken twice, and that he thinks he’ll stop there.",
          moved:
            "There’s nobody at {city} who can tell me what was on that stone, Pharaoh. I wish that I’d copied it. It was the only thing I’ve ever read aloud that was cut while the pyramids were being built, and I read it in a hurry, because I was thinking about lunch.",
        },
        opts: [
          {
            only: ["copied", "moved"],
            t: "Then write down what you remember of it.",
            text: "I’ve got about half, Pharaoh, and the farmers have the rest between them. It turns out that {b} had learned it by heart while she was waiting to speak to you. I’ll put it in the book, and I’ll put down how we came to need it.",
            deed: ["You had the words of a broken stone saved", { old: 2, truth: 1 }],
          },
        ],
      },
      written: {
        who: "a",
        mood: { forged: "hurt", other: "calm" },
        text: {
          forged:
            "People come to see the stone from three towns away, Pharaoh, and they don’t come to pray. There’s a boy who reads the top part aloud, very grandly, and then he stops, and then he reads yours. I stood at the back once. He does my voice rather well. The offerings have doubled, and I don’t know what to make of that.",
          copied:
            "Somebody has added a line, Pharaoh, under yours. It says, “The old stone was real. I held it. {b}.” She can’t write, so I did it for her. I thought that you ought to know that there are three of us on there now, you and she and Djoser.",
          moved:
            "The river moved again this year, Pharaoh, and nobody quarrelled. We went and read what you’d put under the old words, about the palm, and it was quite clear. {b} has planted another one in the same place. She says that it leans already.",
        },
      },
    },
  },

  // Papyrus Westcar: the girl who stops rowing, because her green fish fell in the water and she wants her own.
  fish: {
    truths: ["mother", "gone", "borrowed"],
    cast: {
      a: ["Sets the beat for the rowers", { f: 1, young: 1 }],
      b: ["Steers the barge", { f: 0, old: 1 }],
    },
    who: "b",
    mood: "calm",
    text: "I’m sorry to stop when we’ve hardly left the landing, Pharaoh. {a} sets the beat for that side, and she’s dropped something in the river and lost her place, and when she stops they all do. It was a little green fish that she wears in her hair.",
    asks: [
      {
        t: "Who gave it to you?",
        who: "a",
        mood: { any: "hurt", timid: "afraid" },
        text: {
          mother:
            "My mother, my lord. It stops you from drowning. She put it on me the first time that I went out in a boat, and I was so small that it hung down to my chin. She’s dead now. I know that I ought to have tied it better.",
          gone: "A man who was going to come back, my lord. He went out with the stone boats two summers ago. I’d stopped thinking about it, really. I only noticed it again when I heard it go in.",
          borrowed:
            "Nobody did, my lord. It belongs to my friend, and she doesn’t know that I’ve got it. I wanted to look nice, because I’d heard that you would be on the boat. I’ll have to go home by a different street for the rest of my life.",
        },
      },
      {
        t: "I’ll give you a better one.",
        cost: { gold: 1 },
        who: "a",
        mood: "afraid",
        text: "It’s very beautiful, my lord, and I don’t want to be rude. I’d like my own. It has a chip out of its tail.",
      },
    ],
    decide: [
      {
        t: "Then somebody can dive for it.",
        who: "b",
        mood: "pleased",
        text: "Three of them have gone in already, Pharaoh, they were only waiting for you to say it. We’ll drift a little while. The water’s brown, but it isn’t deep here, and a green thing shows up well if you put your hand on it.",
        deed: ["You stopped the barge so that a rower could look for her fish", { mercy: 2 }],
        later: "dive",
      },
      {
        t: "Row on. It’s only a fish.",
        who: "b",
        text: "Yes, Pharaoh. She’s picked up the oar. They’ll be a bit ragged on that side until the next bend.",
        deed: ["You told a rower to forget what she’d lost", { mercy: -1 }],
        later: "row",
      },
    ],
    leave: "I’ll leave it to you.",
    later: {
      dive: {
        who: "a",
        mood: "pleased",
        text: {
          mother:
            "They never found it that day, my lord, but a fisherman did, at the next town. It was in his net. He’d heard that the pharaoh’s barge had stopped for it, so he knew that it must be worth something, and he walked for two days to bring it. It does have the chip. I gave him my dinner.",
          gone: "They found it, my lord, and I wore it for a month. Then I went down to the stone boats and asked about him. He’s married, in Edfu. So I’ve given the fish to the boy who dived for it, because he nearly drowned, and he hasn’t taken it off since.",
          borrowed:
            "They found it, my lord, and I was going to put it back without telling her. But everybody on the river had heard about the pharaoh and the green fish. She was waiting for me at the landing with her arms folded. She wants to know what you’re like. I’m to tell her all of it, every evening, until she says that we’re even.",
        },
      },
      row: {
        who: "b",
        mood: "calm",
        text: {
          mother:
            "You’ll remember {a}, Pharaoh, who sets the beat. She won’t go out on the river any more. She’s got it into her head that she’ll drown without that fish. I’ve told her that I’ve been out here for forty years without one, and she asked me how I knew that it wasn’t hers doing it.",
          gone: "{a} found her green fish, Pharaoh. It hadn’t gone in at all. It was caught in the matting under her bench. She looked at it, and then she dropped it over the side herself, and picked up the oar. I didn’t ask. She’s never kept a better beat.",
          borrowed:
            "That fish of {a}’s belonged to somebody else, Pharaoh, and she’s been paying for it out of her bread. I’ve been putting some of mine in her basket when she isn’t looking. The others do as well, I think. She’s getting quite fat, and she can’t understand it.",
        },
        opts: [
          {
            only: ["mother"],
            t: "Have one made with a chip out of its tail.",
            cost: { gold: 1 },
            text: "She’ll know that it isn’t the same one, Pharaoh. But I think that she’ll wear it, because of the chip. It isn’t everybody who’d have remembered to put that in.",
            deed: ["You had a chipped fish made for a rower", { mercy: 2 }],
          },
        ],
      },
    },
  },
};
