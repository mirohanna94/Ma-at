// More trials that begin from something real and written down, in the same shape as trials-from-writings.js.
// What each one rests on is in ideas/events-from-history/sixty-more.md. The people and what they say are made up.

export const MORE_TRIAL_STORIES = {
  // Two embalmers in court, 111 BC: one had taken a dead man who was the other’s by an old contract.
  embalmers: {
    truths: ["contract", "wish", "ring"],
    cast: {
      a: ["Embalmer with an old contract", { f: 0, old: 1 }],
      b: ["Embalmer who came first", { f: 0 }],
      c: ["The widow", { f: 1 }],
    },
    who: "scribe",
    text: "There’s a dead man outside, Pharaoh, on a cart, and two embalmers are holding on to it. {a} says that he’s had that family’s dead by contract since his grandfather’s time. {b} got to the house first, and he’s been paid as well. The widow’s with them. She hasn’t said whose side she’s on. She’s only asked me if they could stand the cart in the shade.",
    asks: [
      {
        t: "What does your contract say, {a}?",
        who: "a",
        mood: { ring: "afraid", other: "calm" },
        text: {
          contract: {
            any: "That this family’s ours, Pharaoh, and that we’re theirs. My grandfather buried his grandfather. In the bad years, when they couldn’t pay, we did it for nothing, because it says that we have to. That’s what I’d like you to think about. It was never only for the good years.",
            harsh:
              "It says that he’s mine, Pharaoh. I didn’t bring the paper here to talk about feelings. If a man can take a body off a street because he’s quicker on his feet, then there isn’t a family in this city that’ll be buried properly.",
          },
          wish: "It says that the house belongs to us for ever, Pharaoh, the living and the dead of it. I’ll admit that I hadn’t been to see them for a while. He didn’t greet me in the street any more, and I never found out what I’d done.",
          ring: {
            any: "It’s all in order, Pharaoh, and it has the family’s mark on it. I’d only ask that we get on with it quickly. It’s hot. If I could take him now, then I’d see to everything myself, and nobody else would need to touch him.",
            timid:
              "It says that I look after them, my lord, and I did. I was in the house on the night when he died. I may have put something away for him, to keep it safe. I was going to mention it. I’d like to have him back before anybody unwraps his hand.",
          },
        },
      },
      {
        t: "Why did you take him, {b}?",
        who: "b",
        text: {
          contract:
            "Because their boy came running down the street and mine was the first door, Pharaoh. I didn’t ask him if there was a paper. When somebody’s crying in your doorway, you pick up your bag. I’ve washed him already, and I’ve used my good oil, and I’d want to be paid for that much.",
          wish: {
            any: "He asked me to, Pharaoh. He came to see me in the spring, and he sat on my table and swung his legs, and he told me how he wanted it done. I should have had him write it down. We were laughing too much.",
            guarded:
              "I had a reason to, my lord. It was something that he told me about the other workshop, and I promised him that I’d keep it to myself unless I had to. I’d rather lose him than say it in front of his wife.",
          },
          ring: "I was sent for, Pharaoh, and I went. But I’ll tell you what bothers me. There’s a white mark on his finger where a ring has been for thirty years, and there wasn’t any ring when I got there. The old man had been there before me, and he’d gone away again.",
        },
      },
      {
        t: "And what do you want, {c}?",
        who: "c",
        mood: "hurt",
        text: {
          contract:
            "I want somebody to begin, Pharaoh. I don’t mind who. They’ve both been very polite to me, and they’ve both called him “the body”. He was a baker. He’d have been embarrassed to hold everybody up like this.",
          wish: "I want what he wanted, Pharaoh, and I thought that I knew what it was. He said something to me about it in the spring, and I told him not to talk like that at supper. So I don’t know. I didn’t let him finish.",
          ring: "I’d like to go home, Pharaoh, and I’d like him to have his ring on. I put it on his hand when we were seventeen. I asked about it, and they each looked at the other one. I didn’t like to ask a second time, in case it seemed that I was thinking about the gold.",
        },
      },
    ],
    decide: [
      {
        t: "The contract stands. He’s yours, {a}. Begin today.",
        who: "a",
        mood: "calm",
        text: "Today, Pharaoh, yes. I’ll take the front of the cart. The young man can keep what he’s been paid for the washing. I looked at it on the way in, and it was well done, though I didn’t say so to him.",
        deed: ["You held two embalmers to an old contract", { justice: 2 }],
        later: "old",
      },
      {
        t: "You choose, {c}. No paper is worth more than that.",
        who: "c",
        mood: "afraid",
        text: "Me, Pharaoh? They’re both looking at me. Then I’d like the one who came when my boy ran for him, because he had flour on his arm, from holding him. I hope that the old man won’t be hurt by it. I expect he will.",
        deed: ["You let a widow choose who would bury her husband", { mercy: 2, justice: -1 }],
        later: "chosen",
      },
      {
        t: "You’ll do it together, and I’ll have the doctor watch.",
        who: "b",
        mood: "calm",
        text: "Together, Pharaoh? He does the wrapping from the left. Well, I suppose that there are two sides to a man. If somebody’s watching, then everything that goes in will have to be written down, and I’ve got nothing against that at all.",
        deed: ["You made two rival embalmers work on one man together", { truth: 2 }],
        later: "together",
      },
    ],
    blame: [
      {
        t: "{a}, you’ll wrap nobody for a year. Leave him.",
        who: "a",
        mood: "hurt",
        text: {
          ring: "For a year, Pharaoh? At my age that’s for good. I know what it’s for. You’ve been looking at my hands since I came in, and I’ve been trying to keep them still.",
          other:
            "For a year, Pharaoh? I brought you a contract, and I told you what it said. I’ll go. But I’d like somebody to tell me, before I’m dead, what it was that I did.",
        },
        deed: ["You punished an old embalmer over a dead man", { justice: 1, mercy: -1 }],
        later: "oldpays",
      },
      {
        t: "{b}, you took what wasn’t yours. Pay for the burial.",
        who: "b",
        mood: "angry",
        text: "All of it, Pharaoh, the oil and the linen and the tomb? A boy came to my door crying, and I ran. The next time that somebody comes, I’ll ask to see their papers first.",
        deed: ["You made a young embalmer pay for taking a body too soon", { justice: 1 }],
        later: "youngpays",
      },
    ],
    later: {
      oldpays: {
        who: { ring: "a", other: "c" },
        mood: "hurt",
        text: {
          ring: "I’ve brought it to you, Pharaoh. It was in my workshop, in the jar with the salt. I’d told myself that I was keeping it safe for her. She’s got to have it back, and I can’t make myself go to her door. We’ve been friends for forty years.",
          other:
            "It’s about the old embalmer, Pharaoh. He hadn’t done anything. I should have said so louder. His whole trade was those contracts, and nobody will renew one with a man whom you’ve punished. He came to the funeral, and he stood at the back with his hands behind him.",
        },
        opts: [
          {
            only: ["contract", "wish"],
            t: "I was wrong about him. Tell him to open his door again.",
            text: "I’ll tell him today, Pharaoh. He’ll say that it’s of no importance, and then he’ll have to go into the other room for a while. I’ll wait for him.",
            deed: ["You took back a punishment that an old embalmer hadn’t earned", { truth: 3, mercy: 1 }],
          },
        ],
      },
      youngpays: {
        who: "c",
        mood: "hurt",
        text: {
          ring: "The young one paid for everything, Pharaoh, and he never complained. Then I met a girl who had my husband’s ring on, and she’d bought it from the old one. So you had the two of them in front of you, and it was the other one. I’d been afraid to say anything.",
          other:
            "He’s paid for all of it, Pharaoh, and it’s nearly finished him. Last week a child died in our street, at night, and they ran to his door. He called out from the window and asked them whose family they were. He was crying when he said it. He used to just come.",
        },
        opts: [
          {
            only: ["ring"],
            t: "Then the old man will give back every deben to the young one.",
            text: "And the ring, Pharaoh? I’ve got that already, thank you. I’d like to be there when they settle it. I sat between them for a whole day, on a cart, and I let the wrong one hold my hand.",
            deed: ["You found out which embalmer was the thief, and put it right", { justice: 3, truth: 1 }],
          },
        ],
      },
      old: {
        who: { ring: "c", other: "a" },
        mood: { contract: "calm", other: "hurt" },
        text: {
          contract:
            "He’s in the ground, Pharaoh, and it was well done. The young embalmer came to the funeral. He asked me if he could read my contracts, so that he’d know which doors to run past. I’ve got no son. I’ve been thinking that somebody will have to have them after me.",
          wish: "I wrapped him, Pharaoh, and I found out why he’d stopped greeting me. My nephew had been selling the good oil and using fish fat instead, and that man had seen it done to his own mother. He never told me. He told the other workshop. I’ve put my nephew out, and I did the husband’s wrapping again with my own hands.",
          ring: "They buried him without the ring, Pharaoh. The old man told me that it was on, under the cloth, and that I’d have to take his word for it. Last week I saw it. It was on a girl at the harbour, and she’d bought it from him. She gave it to me when I told her. I’ve got it here, and he’s down there.",
        },
        opts: [
          {
            only: ["ring"],
            t: "The tomb will be opened, and he’ll be there to see it.",
            text: "I’d like to put it on him myself, Pharaoh, if I may. I’m not frightened of it. And then I’d like the old man to say to me what he did, out loud. I don’t need him to be beaten. I’d just like to hear him say it.",
            deed: ["You had a tomb opened to give a dead man back his ring", { justice: 3, gods: -1 }],
          },
        ],
      },
      chosen: {
        who: "c",
        mood: "calm",
        text: {
          contract:
            "It was all done very kindly, Pharaoh. But the old man came to me afterwards with his contract, and he tore it up at my table. He said that a paper isn’t any use if people have to be held to it. My aunt’s eighty, and she’s furious. She’d been counting on him, because she never saved anything.",
          wish: "I chose right, Pharaoh, without knowing it. When it was over, the young embalmer told me what my husband had asked him for in the spring. He’s got a little loaf in there with him, under his arm. They’d both thought that I’d be angry about it. I laughed for the first time.",
          ring: "He’s got his ring on, Pharaoh. The young one wouldn’t begin until he’d found out where it was. He went and stood in front of the old man’s workshop, and he said nothing at all, for the whole of one day. On the next morning it was on my step, in a twist of cloth.",
        },
      },
      together: {
        who: "b",
        mood: "calm",
        text: {
          contract:
            "We’ve gone in together, Pharaoh, he and I. It began on the third day, when he showed me how he does the hands. I’ve never seen anybody do hands like that. We’ve got both names over the door, and we argued for a month about which should be on top. In the end we put them side by side.",
          wish: "The old man saw me put a loaf in with him, Pharaoh, and he asked me what it was for. So I told him all of it, what the dead man had wanted, and why he hadn’t wanted the other workshop. He sat down on the floor. He’d had no idea about his nephew. He finished the work, and he wouldn’t take any payment.",
          ring: "When we got to the left hand, Pharaoh, the doctor asked where the ring was, and the old man took it out of his own mouth. He’d had it in there since the morning. He’s left the city. The widow told me that he’d been her friend for forty years, and that she’d have given it to him if he’d said that he was hungry.",
        },
      },
    },
  },

  // Herodotus 2.109: when the river took a part of somebody’s land, it was measured, and he paid less.
  strip: {
    truths: ["river", "ditch", "both"],
    cast: {
      a: ["Lost a strip of his field to the river", { f: 0 }],
      b: ["Her field has grown", { f: 1 }],
      c: ["Holds the measuring rope", { f: 0, young: true }],
    },
    who: "a",
    mood: "angry",
    text: "The river’s taken twenty steps of my field, Pharaoh, all along the edge, and I’m still paying for the whole. I’d like it measured. And I’d like somebody to look at the other bank too, because that’s where it all went. My neighbour’s got twenty steps more than she had last year, and it’s black and wet, and she’s already sown it. She hasn’t said a word about it to anybody.",
    asks: [
      {
        t: "Why didn’t you say that your field had grown, {b}?",
        who: "b",
        mood: { ditch: "afraid", other: "calm" },
        text: {
          river: {
            any: "Because nobody said anything to me when it shrank, Pharaoh. The river took thirty steps from my mother, when I was small, and his grandfather had them. We paid on them for six years. I thought that I’d wait and see how long it took somebody to notice when it went the other way.",
            guarded:
              "I wasn’t asked, my lord. I’ve been asked now, so I’m telling you. It’s twenty steps, and it’s good land. I’d only say that it isn’t the first time it’s crossed over.",
          },
          ditch: {
            any: "Fields do grow, Pharaoh. The river goes where it likes. I may have put in some stakes along the bank, and a few baskets of stones, as anybody would, to keep my own side in order. I couldn’t say what that did to the other side.",
            timid:
              "I only wanted to save my own bank, my lord. I put the stones in, and the water turned, and in the morning I saw what it was doing to his. I could have taken them out again. I stood there, and I thought about it, and then I went in to breakfast.",
          },
          both: "He knows why, Pharaoh. We’d agreed on it. We were going to say nothing, and I’d sow it, and I’d give him half of what came up, and nobody would have to pay you for it. And then we fell out about a goat. I see that he hasn’t mentioned the goat.",
        },
      },
      {
        t: "Is there anything that you’ve left out, {a}?",
        who: "a",
        text: {
          river:
            "She’ll have told you about my grandfather, Pharaoh. Yes, he had thirty steps from them. I was a child. I remember my father saying that the river gives and it takes, and that we should be quiet about it. I’d forgotten that until I heard myself complaining.",
          ditch:
            "Only that I saw her out there with baskets, Pharaoh, in the week before the water came. I thought that she was working hard. I even waved to her. I didn’t want to say it here, because I can’t prove it, and we have to go on living opposite each other.",
          both: {
            any: "I don’t think so, Pharaoh. We’d talked about the land, she and I, as neighbours do. There was an idea that we might share it. It didn’t come to anything. It was only a few words over a fence.",
            open: "Yes, Pharaoh. We were going to cheat you, the two of us, and split it. I’d have kept to it, too. But my goat got into her beans, and she hit it with a spade, and I was so angry that I came here before I’d thought about what I’d have to say.",
          },
        },
      },
      {
        t: "You’ve measured both banks, {c}. What did you find?",
        who: "c",
        text: {
          river:
            "That it comes to the same, Pharaoh, if you add it all up. I found the old marks as well. That strip has gone back and forth four times since the first rope was laid there. Somebody ought to give it a name of its own.",
          ditch:
            "He’s lost twenty steps, Pharaoh, and she’s got twenty. But there’s a row of stakes under the water on her side, and they’re new, because the bark’s still on them. The river didn’t put those in. I got wet to the neck finding out.",
          both: "I went to measure it last month, Pharaoh, and they gave me lunch, the two of them, together. They were very friendly, and they told me that nothing had changed, and that there was no need to get the rope out. I’m new. I wrote down that nothing had changed.",
        },
      },
    ],
    decide: [
      {
        t: "Each pays for the land that’s there now. No more, no less.",
        who: "c",
        mood: "calm",
        text: "Then I’ll change both of them in the book today, Pharaoh. He goes down by twenty, and she goes up by twenty. The store won’t notice any difference at all. It’s only the two of them who will.",
        deed: ["You had two fields measured again after the river moved", { justice: 2, truth: 1 }],
        later: "measured",
      },
      {
        t: "The new strip is his, {b}, wherever the river put it.",
        who: "b",
        mood: "angry",
        text: "He’ll have to come over in a boat to weed it, Pharaoh. I hope that he can row. It’s got my seed in it already. But if that’s how it’s going to be, then somebody should tell the river, because it’ll be back.",
        deed: ["You gave a man back his land on the wrong side of the river", { justice: 1, kin: 1 }],
        later: "crossed",
      },
      {
        t: "Neither of you. It’ll feed the poor of both banks.",
        who: "a",
        mood: "hurt",
        text: "Neither of us, Pharaoh? I came here to have it measured. I’ve gone from less to nothing in one morning. She’s smiling, look. No, she isn’t. She’s just understood it as well.",
        deed: ["You gave a strip of new land to the poor on both banks", { bread: 3, wealth: -1 }],
        later: "poor",
      },
    ],
    blame: [
      {
        t: "{b}, you hid it. You’ll pay for three years on that strip.",
        who: "b",
        mood: "angry",
        text: "Three years, Pharaoh, for a piece of mud that arrived in the spring? I see. He complains and I pay. I should have come here first. I’ll remember that.",
        deed: ["You punished a farmer for hiding how much her field had grown", { justice: 2 }],
        later: "shepays",
      },
      {
        t: "{a}, you haven’t told me everything. You’ll go on paying.",
        who: "a",
        mood: "hurt",
        text: {
          both: "No, Pharaoh, I haven’t. I thought that I could get her into trouble and keep my own feet dry. I’ll pay it. It’s the most expensive goat that I’ve ever had.",
          other:
            "On land that’s at the bottom of the river, Pharaoh? I came here because I thought that somebody would measure it. I’ll pay. I don’t know what it is that you think I’ve hidden.",
        },
        deed: ["You made a farmer go on paying for land that he’d lost", { justice: -1, bread: -1 }],
        later: "hepays",
      },
    ],
    later: {
      shepays: {
        who: { ditch: "b", other: "a" },
        mood: "calm",
        text: {
          river:
            "She’s paid it, Pharaoh, and she won’t speak to me. Then the river took the strip away from her in the last flood. So she’s paying for three years, and she’s had it for one summer. I’ve started leaving a basket on her side. I didn’t come out of this as well as I thought.",
          ditch:
            "I’ve paid it, Pharaoh, and I’ve pulled out the stakes as well. You never found out about those, or perhaps you did. I turned the water onto his field myself. When you said three years, I thought that you’d let me off lightly.",
          both: "She paid, Pharaoh, and she never told anybody that I’d been in it too. She could have. I waited all summer for somebody to come and get me. In the end I took her half of the money. She counted it, and she said that it was short by one goat.",
        },
      },
      hepays: {
        who: "c",
        mood: "hurt",
        text: {
          both: "He’s paid all of it, Pharaoh, and he’s told me why. They’d planned to hide the strip between them. So I went and asked her, and she gave me her half to bring to you. I’ve learned to look at the lunch when somebody gives me lunch.",
          other:
            "He couldn’t pay it, Pharaoh. He’s sold the field, what was left of it, and she’s bought it. I measured it for them. I kept thinking that I should say something to somebody, and then I thought, well, it’s you that I’d have to say it to.",
        },
        opts: [
          {
            only: ["river", "ditch"],
            t: "He’ll have his field back, and what I took from him.",
            text: "I can do that today, Pharaoh. I’ve kept the old measurements. I’ll need somebody to come with me when I tell her, though. She’s already put a fence up.",
            deed: ["You gave a farmer back the field that you’d cost him", { truth: 2, justice: 2 }],
          },
        ],
      },
      measured: {
        who: { ditch: "a", other: "b" },
        mood: { ditch: "angry", other: "calm" },
        text: {
          river:
            "It’s gone back, Pharaoh. The water came up, and in the morning he had his twenty steps again, and I had a wet foot. I went straight to the young man with the rope and told him. He said that nobody had ever done that before. The neighbour brought me a basket of what I’d sown.",
          ditch:
            "I pay less, Pharaoh, and that’s fair. But I’ve lost another ten steps since then. I went over at night and felt along the bottom, and there are stakes. She put them there. I’ve had my hand on them. I didn’t pull them out. I wanted you to know about it first.",
          both: "We both pay the right amount now, Pharaoh, and it’s very annoying. But we’re talking again. We had to, because the young man with the rope comes every month, and he looks from one of us to the other. The goat’s had twins. He’s given me one of them.",
        },
        opts: [
          {
            only: ["ditch"],
            t: "She’ll pull out every stake, and work your field for a season.",
            text: "She’s strong, Pharaoh, I’ll say that for her. I don’t know what we’ll talk about. I suppose that I could ask her how she did it. I’ve got another bank on the far side that could do with some stakes.",
            deed: [
              "You made a woman pull out the stakes that had stolen her neighbour’s land",
              { justice: 3 },
            ],
          },
        ],
      },
      crossed: {
        who: "a",
        mood: "calm",
        text: {
          river:
            "I row over there every morning, Pharaoh. I’m the only man in the district who has to take a boat to his own beans. Her children wave to me. I found my grandfather’s mark on a stone there. So he used to come across as well, or else it was my side then.",
          ditch:
            "She’s been very strange with me since, Pharaoh. She’d weeded my strip before I ever got there. Then last week she told me about the stakes. She said that she couldn’t stand to watch me row past them. I didn’t know what to say to her. I said that they were good stakes.",
          both: "I may as well tell you, Pharaoh. She does the sowing, because she’s nearer, and I give her half. It’s just what we’d agreed on in the first place, except that now I pay you for it. She says that I’m the worst cheat she’s ever met.",
        },
      },
      poor: {
        who: { both: "b", other: "c" },
        mood: "calm",
        text: {
          river:
            "Eleven families worked that strip, Pharaoh, and they had one good harvest from it, and then the river took it away again. They’re out there now, standing on the bank, looking for where it’s gone. I’ve promised them that if it turns up on somebody’s side, I’ll come at once with the rope.",
          ditch:
            "It’s the best field in the district, Pharaoh. The poor people found some stakes when they were digging, and they thought that you’d had them put there to hold it for them. They’ve put in more. She walks past, and they thank her for being such a good neighbour. She’s started to bring them water.",
          both: "They made better use of it than we would have, Pharaoh. I went to have a look at it, and he was there, looking at it too. We stood there for a bit. He said that if it hadn’t been for the goat, that would all have been ours. I said that if it hadn’t been for the goat, we’d both be thieves.",
        },
      },
    },
  },

  // What a vizier is told on his first day, about 1450 BC: Khety ruled against his own family even when they were right.
  toofair: {
    truths: ["pride", "threat", "sure"],
    cast: {
      a: ["Judge who ruled against his own brother", { f: 0 }],
      b: ["The judge’s brother", { f: 0, old: 1 }],
      c: ["Won the case against them", { f: 1 }],
    },
    who: "b",
    mood: "hurt",
    text: "I’ve lost my house, Pharaoh, and my own brother took it from me. He’s the judge. Everybody’s been congratulating him, because he wouldn’t favour his family. But I was in the right. I had the paper, and I had two witnesses, and he knew it, because he was there when our father gave me that house. He looked me in the face and gave it to somebody else.",
    asks: [
      {
        t: "Was your brother right, {a}?",
        who: "a",
        mood: { sure: "calm", other: "hurt" },
        text: {
          pride: {
            any: "He’s my brother, Pharaoh. If I’d said that he was right, then who’d have believed me? They’d have said that the house stays in the family. I’ve been a judge for nineteen years, and nobody’s ever been able to say that about me.",
            open: "Yes, Pharaoh. I knew it before he’d finished speaking. And I saw them all watching me, to see what I’d do, and I thought about how it would look. I’ve never been cheered in that room before. I went home, and I couldn’t eat.",
          },
          threat: {
            any: "I gave my judgement, Pharaoh, and I’ve nothing to add to it. I’d ask you not to look into it too closely. I don’t mean for my own sake.",
            timid:
              "I can’t say, my lord, not while she’s here. I’ve got two girls who walk to the well by themselves in the mornings. Somebody told me what they were wearing. That was on the day before I had to decide.",
          },
          sure: "No, Pharaoh, he wasn’t, and I wish that he had been. Our father gave him that house when he was drunk, and he’d already sold it to her mother in the same week. I found the other paper. I didn’t want to read it out in front of everybody. I thought that he’d rather be angry with me than ashamed of Father.",
        },
      },
      {
        t: "You won the house, {c}. Were you surprised?",
        who: "c",
        mood: { threat: "afraid", other: "calm" },
        text: {
          pride:
            "I was, Pharaoh. I’d only gone there to ask for the money that they still owed us for the roof. I never said that the house was mine. I said that it ought to be, I suppose, the way one does. And then he stood up and gave it to me, and they were all clapping.",
          threat: {
            any: "Not very, Pharaoh. My husband told me that it would go our way. He’s a man who knows a lot of people. I didn’t ask him how he could be so sure. I’ve learned not to.",
            guarded:
              "I’d rather that you asked my husband, my lord. He isn’t here. He said that I should come by myself, because you’d be gentler with a woman. I’m only to say thank you.",
          },
          sure: "I was glad, Pharaoh. My mother paid for that house, and she never lived in it for one day. She told me that there was a paper. I looked for it for years. I don’t know where the judge found it, but he looked ill when he came in with it.",
        },
      },
      {
        t: "What was he like as a boy, {b}?",
        who: "b",
        text: {
          pride:
            "He never cheated, Pharaoh, not even at senet, and he always told you that he hadn’t. If we both broke a jar, he’d run home so that he could be the first to say it. I used to be proud of him for that. I think I’m a jar.",
          threat:
            "He was afraid of the dark, Pharaoh, and he never told anybody but me. He had the same face on in that court. I was too angry to think about it then. I only saw that he wasn’t looking at my witnesses. He was looking at the door.",
          sure: "He looked after us, Pharaoh. Father drank, and my brother used to go and find him at night and bring him home, and in the morning he’d tell us that Father had been working late. I found out when I was thirty. He’d never have told me himself.",
        },
      },
    ],
    decide: [
      {
        t: "Being too fair is also unfair. The house goes back.",
        who: "a",
        mood: "hurt",
        text: "Yes, Pharaoh. I was told that on my first day. The vizier read it to all of us, about a man who was so afraid of helping his family that he robbed them. I remember that I thought it was a joke.",
        deed: ["You told a judge that he’d been unjust to his own brother", { justice: 2, kin: 2 }],
        later: "back",
      },
      {
        t: "It stands. A judge who has no brothers is worth a house.",
        who: "b",
        mood: "hurt",
        text: "Then he has none, Pharaoh. I’ll see to it that he’s got what you want from him. I’ll go and collect my bed. I hope that he sits there for another nineteen years, and that they clap every day.",
        deed: ["You praised a judge for ruling against his own brother", { justice: 1, kin: -3 }],
        later: "stands",
      },
      {
        t: "Another judge will hear it, somebody who knows none of you.",
        who: "c",
        mood: { threat: "afraid", other: "calm" },
        text: "All over again, Pharaoh? I’ll have to go home and tell them. Will it be somebody from here? No, I suppose that you wouldn’t want to say. I’ll tell them that you didn’t say.",
        deed: ["You sent a judge’s family quarrel to a stranger", { truth: 2, justice: 1 }],
        later: "again",
      },
    ],
    blame: [
      {
        t: "{a}, you knew better. You’ll judge nobody from today.",
        who: "a",
        mood: "hurt",
        text: "Yes, Pharaoh. Here’s the seal. I’ve carried it for nineteen years, and it’s left a dent in me. I’d ask you to look at who comes after me very closely, and at who’s pleased about it.",
        deed: ["You took the seal from a judge who’d wronged his own brother", { justice: 2, mercy: -1 }],
        later: "sealgone",
      },
      {
        t: "{c}, you took a house that you knew wasn’t yours.",
        who: "c",
        mood: "afraid",
        text: {
          threat:
            "It was my husband, Pharaoh. I only came here to say thank you. You can have the house. Please don’t send me home to tell him, not by myself.",
          other:
            "I didn’t, Pharaoh. The judge said that it was mine, and he had the seal in his hand. What was I supposed to do, tell him that he’d got it wrong? I’ll go. I’d only just painted the door.",
        },
        deed: ["You punished the woman who’d been given somebody else’s house", { justice: 1, mercy: -1 }],
        later: "shepaid",
      },
    ],
    later: {
      sealgone: {
        who: "b",
        mood: { pride: "calm", other: "hurt" },
        text: {
          pride:
            "I’ve got my house, Pharaoh, and I’ve got my brother in it. He had nowhere to go without the judge’s rooms. He gets up in the morning and puts on his good belt, and then he remembers. Yesterday two children asked him whose ball it was. He heard both sides. I hadn’t seen him so happy for years.",
          threat:
            "He’d been threatened, Pharaoh. He’s told me now. A man had been counting how many steps his girls take to the well. When you took the seal away, that man sent him a goose. The new judge has had one as well, and he’s eaten it.",
          sure: "I’ve found out that he was right, Pharaoh. The house was never mine. Our father had sold it. My brother lost his seal rather than say that out loud, and I stood here and helped you to take it. I’ve been to his door every day. He says that he likes the rest.",
        },
        opts: [
          {
            only: ["threat"],
            t: "Give me that man’s name. Your brother will have his seal again.",
            text: "I’ve got it here, Pharaoh. My brother wrote it down, and I carried it, so that nobody would see him come. We used to do it that way with Father’s wine jar. I’ll tell him to get his belt out.",
            deed: ["You gave a threatened judge back his seal", { justice: 3, truth: 1 }],
          },
          {
            only: ["sure"],
            t: "Then I was wrong. The seal is his, if he’ll take it.",
            text: "He’ll ask if you’re sure, Pharaoh, and then he’ll ask if I am. I’ll carry it to him myself. I’ll tell him in front of the whole street why he lost it. That’s the part that I owe him.",
            deed: ["You admitted that you’d been wrong about a judge", { truth: 3, kin: 1 }],
          },
        ],
      },
      shepaid: {
        who: { threat: "c", other: "a" },
        mood: "hurt",
        text: {
          pride:
            "I let you punish her, Pharaoh, and I said nothing. She’d never asked for that house. I gave it to her, because people were watching me. I’ve paid for the damage myself. I still sit in the chair, and I hear every case twice now, and I look at the wall while I do it.",
          threat:
            "I didn’t go home, Pharaoh. I went to the temple, and I slept there, and I told the judge my husband’s name. It was he who’d frightened him. They’ve got him now. I’ve been given a room with a window on the river. I only wish that you’d asked me one more question, on that day.",
          sure: "She’d done nothing wrong, Pharaoh. It was her mother’s house, and I had the paper, and I didn’t speak up, because of my brother. So you put her out in the street for a thing that my father did. I’m reading the paper out at the gate tomorrow. I’d like you to know about it before I do.",
        },
      },
      back: {
        who: { threat: "a", sure: "c", pride: "b" },
        mood: { pride: "calm", other: "hurt" },
        text: {
          pride:
            "I’m in my own house again, Pharaoh. My brother came to help me carry the bed. We’d got it stuck in the door, and we were both holding on to it, and he said that he was sorry, from the other side. I couldn’t see his face. I think that he’d been waiting for something to be in the way.",
          threat:
            "They burned my door, Pharaoh, on the night after you’d given it back. My girls are with my brother. It was his idea. He came and got them himself, and he’s sat up with a stick ever since. I should have told you then. I know the man’s name. I’d like to tell you now, and I’d like to say it loudly.",
          sure: "I’ve lost my mother’s house, Pharaoh, and I had the paper. He came to see me about it, the judge. He said that he should have read it out, and that he’d been trying to spare somebody, and that I was the one who’d paid for it. He’s paying me for the house himself, a little every month. His brother doesn’t know.",
        },
        opts: [
          {
            only: ["threat"],
            t: "Say it. The Medjay will be at his door tonight.",
            text: "I will, Pharaoh. I’ve written it down as well, in case my voice goes. My brother’s outside. He says that if I can’t get it out, then he’ll come in and say it with me.",
            deed: ["You sent the Medjay for a man who’d frightened a judge", { justice: 3, kin: 1 }],
          },
          {
            only: ["sure"],
            t: "Then I was wrong, and I’ll pay you what’s left.",
            cost: { gold: 1 },
            text: "I’d rather that you told his brother, Pharaoh, than that you gave me gold. But I’ll take it. I’d like that poor man to stop coming to my door with his little bag. He always asks me how the roof is.",
            deed: [
              "You paid for a house that you’d taken from its owner by mistake",
              { truth: 3, justice: 1 },
            ],
          },
        ],
      },
      stands: {
        who: { pride: "a", threat: "b", sure: "b" },
        mood: "hurt",
        text: {
          pride:
            "I’ve asked to give up my chair, Pharaoh. Our aunt died, and we were both at the grave, and he stood on the other side and looked through me. People still stop me in the street and tell me how fair I am. A man came last week and said that he’d put his own son out of the house, because he’d heard about me.",
          threat:
            "I’ve come about my brother, Pharaoh. We don’t speak. But they’ve been back to him, and now he’s lost another man’s field, and an orphan’s boat, and people have stopped clapping. I went and stood under his window, and he was sitting there in the dark, with the lamp out. He hates the dark. Somebody’s got hold of him.",
          sure: "I found out why he did it, Pharaoh. She showed me the paper, that woman. It’s our father’s mark, and it’s crooked, the way it was in the evenings. He let me call him a thief in front of the whole city, and all he ever said to me was that I should bring a coat. I don’t know how to go and see him.",
        },
        opts: [
          {
            only: ["threat"],
            t: "I’ll have his house watched, and find out who it is.",
            text: "Please, Pharaoh, and don’t tell him that it was me who asked. No, tell him. Tell him that I’ll leave a lamp in my window. He can see it from there. He’ll know what it’s for.",
            deed: ["You protected a judge who was being threatened", { justice: 2, kin: 2 }],
          },
          {
            only: ["sure"],
            t: "Take him the coat.",
            text: "It’s his, you know, Pharaoh. I never gave it back. It’s got a burn on the sleeve from when we were boys. Yes. I could say that I’ve come to return it. That’s something that one could knock on a door for.",
            deed: ["You sent a man back to the brother he’d wronged", { kin: 3 }],
          },
        ],
      },
      again: {
        who: { threat: "c", other: "a" },
        mood: "calm",
        text: {
          pride:
            "The other judge took as long as it takes to eat a fig, Pharaoh, and he gave my brother the house. He asked me how I could have got it so wrong. I told him, in front of everybody. They didn’t clap. But my brother waited for me by the gate, and we walked home the long way.",
          threat:
            "They tried it with the new judge as well, Pharaoh. My husband sent a man to tell him what his children were wearing, and he hasn’t got any children. So it’s all come out. My husband’s in the quarries. I’ve got a small house, and it’s mine, and I paid for it. I leave the door open in the evenings.",
          sure: "The other judge read it all out loud, Pharaoh, with our father’s mark, and what he’d done, and I watched my brother hear it. I’d have given him three houses not to have to see that. Then he came across the room, and he asked me how long I’d known. We’ve been talking since then. We’ve got forty years to get through.",
        },
      },
    },
  },

  // The edict of Horemheb, about 1310 BC: soldiers had been taking hides from the poor.
  hides: {
    truths: ["ordered", "bought", "cold"],
    cast: {
      a: ["Herdsman with no cattle left", { f: 0, old: 1 }],
      b: ["Officer with new sandals", { f: 0 }],
      c: ["Soldier who took the hides", { f: 0, young: true }],
    },
    who: "a",
    text: "I had fourteen cattle, Pharaoh, and I knew each of them by its marks. The soldiers came at the end of winter, and said that the hides were for you, so they took the animals. I’ve drawn the marks here. The best of them had a white one, like a hand. I can see it from where I’m standing. That officer’s wearing it on his feet.",
    asks: [
      {
        t: "Where did you get those sandals, {b}?",
        who: "b",
        mood: { ordered: "afraid", other: "calm" },
        text: {
          ordered: {
            any: "From the company’s store, Pharaoh. An army needs leather, for shields and for straps and for feet. If my men were a little quick about it, then I’ll have a word with them. I can’t be expected to know every cow.",
            timid:
              "I gave the order, my lord. I said that they should bring me hides and not come back without them, and I didn’t say how. When they came back I didn’t ask. I noticed the white mark. I thought that it was pretty.",
          },
          bought:
            "I bought them, Pharaoh, at the market by the harbour, and I paid a good price. The man said that they were from Nubia. I’m not saying that I looked very hard at him. But I’ve got a cousin who keeps cattle, and if I’d known, I’d have gone barefoot.",
          cold: "They were a present, Pharaoh. My men made them for me. They’d been on the desert wall all winter without anything on their feet, and I’d written to the palace about it five times. Then one morning they all had sandals, and they’d made a pair for me, and I was so relieved that I didn’t ask where they’d come from.",
        },
      },
      {
        t: "Who told you to take them, {c}?",
        who: "c",
        mood: "afraid",
        text: {
          ordered:
            "He did, Pharaoh. I’m not supposed to say so. He told us forty hides by the new moon, or we’d lose our bread. That old man gave us water when we got there. He thought that we were lost.",
          bought: {
            any: "Nobody did, Pharaoh. There were five of us, and we owed money for beer. We told him that it was for the pharaoh, because people don’t argue then. The man at the harbour takes anything, and he doesn’t look at the marks.",
            open: "It was my idea, Pharaoh. I grew up with cattle, so I knew which ones were good. I picked out that white one myself. I haven’t been able to eat meat since. The others think it’s funny.",
          },
          cold: "Nobody told us to, Pharaoh. There were two men who’d lost toes. We were ashamed to go to the officer again, because he’d only have written another letter, and we could see what it did to him when there wasn’t an answer. We left the old man what we had. It was eleven loaves.",
        },
      },
      {
        t: "Tell me about the white one, {a}.",
        who: "a",
        mood: "hurt",
        text: {
          ordered:
            "She used to stand at the door in the mornings, Pharaoh, and breathe, until I came out. When they were leading them away, I asked if I could at least keep her. The young one looked as if he might say yes. Then he looked up at the road, as if somebody was watching him from there.",
          bought:
            "She was never any trouble, Pharaoh, and that’s why they took her first. They were laughing, and they smelled of beer. One of them knew how to talk to her. That’s what I can’t understand. He talked to her very nicely.",
          cold: "She was fifteen, Pharaoh, which is old for a cow, and so was I once. They left some bread on my step. It was army bread, and it was grey, and there was sand in it. I thought to myself, if this is what they give those boys to eat. I was still angry, mind you. I still am.",
        },
      },
    ],
    decide: [
      {
        t: "{b}, take off the sandals. You’ll pay for all fourteen.",
        who: "b",
        mood: "hurt",
        text: "Here, Pharaoh? Yes. They’re off. I can feel how cold this floor is. It’ll take my pay for a long time, but I’ll find it. I don’t suppose that he wants the sandals. He’s holding out his hands for them, though.",
        deed: [
          "You made an officer take off his stolen sandals and pay for the herd",
          { justice: 3, soldiers: -2 },
        ],
        later: "pays",
      },
      {
        t: "A hundred blows for each man who took them.",
        who: "c",
        mood: "afraid",
        text: "A hundred, Pharaoh? Yes, I know that it’s the law. They read it out to us when we joined. Could you tell them to begin with me? I’m the youngest, so I think that I’ll last the longest. I’d rather not have to watch.",
        deed: [
          "You had soldiers beaten for stealing from a herdsman",
          { justice: 2, mercy: -3, soldiers: -2 },
        ],
        later: "blows",
      },
      {
        t: "I’ll replace the cattle, and see that my men have shoes.",
        cost: { gold: 1 },
        who: "a",
        mood: "calm",
        text: "Fourteen of them, Pharaoh? I’ll need to learn all their marks. It’ll give me something to do. I still think that somebody ought to be ashamed of himself. But I can see from their faces that they’re seeing to that already.",
        deed: [
          "You gave a herdsman new cattle, and your soldiers new sandals",
          { mercy: 2, soldiers: 2, justice: -1 },
        ],
        later: "shoes",
      },
    ],
    blame: [
      {
        t: "{b}, it was your company. You alone will answer for it.",
        who: "b",
        mood: { ordered: "afraid", other: "hurt" },
        text: {
          ordered:
            "Only me, Pharaoh? And the men who did it are to go free? Yes, I see. They were told to. I’d hoped that you wouldn’t get as far as asking who’d told them.",
          other:
            "I didn’t know, Pharaoh, and I’m not saying it to get out of it. They’re my men, and I had the thing on my feet. If somebody’s got to stand up for it, then it ought to be me. {c}, be quiet. I said that I’d do it.",
        },
        deed: [
          "You punished the officer for his soldiers’ theft, and nobody else",
          { justice: 2, soldiers: -1 },
        ],
        later: "onlyofficer",
      },
      {
        t: "{c}, you took them. You’ll be beaten, and then work for him.",
        who: "c",
        mood: "afraid",
        text: {
          ordered:
            "Yes, Pharaoh. I did take them. I’d just like to say, no, it doesn’t matter. He’s looking at me. I’ll go with the old man. I know the way.",
          bought:
            "Yes, Pharaoh. It was us, and I chose the animals. I thought that the officer was going to get it instead, because of his sandals, and I didn’t know how I was going to stand there. I’d rather have it like this.",
          cold: "Yes, Pharaoh. Could I give my sandals to somebody first? They’re good ones, and there’s a man in my tent who’s got none. I know that they aren’t really mine to give.",
        },
        deed: ["You punished the soldier who’d taken the cattle, and nobody else", { justice: 2, mercy: -1 }],
        later: "onlysoldier",
      },
    ],
    later: {
      onlyofficer: {
        who: "c",
        mood: { ordered: "calm", other: "hurt" },
        text: {
          ordered:
            "We’ve got a new officer, Pharaoh, and he asks us things. On the first day he asked us if there was anything that we’d been told to do that we were ashamed of. Nobody spoke for a long time. Then we all did. We’re at the old man’s place on our free days, building him a shed.",
          bought:
            "He never told you that it was us, Pharaoh. There were five of us, and we did it for beer, and he took it all on himself, and he’s lost his company. I can’t look at the others. I thought that I’d wait until somebody asked me, and nobody has, so I’ve come here by myself.",
          cold: "It was for our feet, Pharaoh. He’d written to you five times for sandals. The new officer hasn’t written at all, and he says that the last one was soft. We think about him on the wall at night. Somebody’s cut his name in the stone where he used to stand.",
        },
        opts: [
          {
            only: ["bought"],
            t: "Then he’ll have his company back, and you five will pay.",
            text: "Yes, Pharaoh. I’ll go and get the other four. They’re outside. We’d agreed that if I didn’t come out again, then they’d come in. I’d like to be the one who tells him.",
            deed: ["You put right a punishment that had fallen on the wrong man", { justice: 3, truth: 1 }],
          },
          {
            only: ["cold"],
            t: "Bring him back. And every one of you will have sandals.",
            cost: { gold: 1 },
            text: "Him and the sandals, Pharaoh? I’ll tell them the part about him first. I think that they’ll shout louder for that. No, I’m not sure. It’s very cold up there.",
            deed: ["You brought back an officer whose men had been left barefoot", { soldiers: 3, truth: 1 }],
          },
        ],
      },
      onlysoldier: {
        who: { bought: "c", other: "a" },
        mood: { bought: "calm", other: "hurt" },
        text: {
          ordered:
            "He works hard, that boy, Pharaoh, and he doesn’t say much. I had to get it out of him. He’d been told to do it, forty hides or no bread, by the one with my white cow on his feet. I asked him why he hadn’t told you. He said that he’d tried to, and that he’d lost his nerve.",
          bought:
            "I’m still at the old man’s, Pharaoh. My time was up at the new moon, and I didn’t go. I’ve got the other four to come on their free days, too, because it was all of us. He’s let me name a calf. I’m learning the marks. I didn’t know that you could be this tired and sleep so well.",
          cold: "He told me about the wall in winter, Pharaoh, and the two men’s toes. He’d taken my cattle for their feet, and he’d left me his own bread. I’d wanted somebody to be punished, and it was him that I got. I’ve been up there with some straw. That officer of theirs showed me his letters to you.",
        },
        opts: [
          {
            only: ["ordered"],
            t: "Then it’s the officer’s turn. Send the boy to me.",
            text: "He’s behind the door, Pharaoh. He’s holding my hat. Don’t shout, or he’ll say that it was all his own idea. He’s a good boy, and he’s very bad at being asked things.",
            deed: [
              "You found the officer who’d let a young soldier take his punishment",
              { justice: 3, soldiers: 1 },
            ],
          },
          {
            only: ["cold"],
            t: "I’ll read those letters. And they’ll have sandals.",
            cost: { gold: 1 },
            text: "Then I’ll tell them, Pharaoh. I’ll keep the boy for a bit longer, if he’ll stay. He says that he’d like to go back to his friends. But he keeps on finding something else here that needs mending.",
            deed: [
              "You sent sandals to soldiers who’d been stealing to keep their feet warm",
              { soldiers: 3, mercy: 1 },
            ],
          },
        ],
      },
      pays: {
        who: { ordered: "c", bought: "a", cold: "b" },
        mood: { bought: "calm", other: "hurt" },
        text: {
          ordered:
            "He’s paid for six of them, Pharaoh, and he’s got it out of us. It comes off our bread. He says that if he has to be barefoot, then so do we. I’m telling you because the old man came by with a cheese for us, and he saw what we were eating, and he said that you’d want to know.",
          bought:
            "He’s a decent man, that officer, Pharaoh. He’s bought me nine already, and he came along to choose them. It turned out that he’d never known about it. The young soldier told him in the end. That one spends his free days at my place now. I didn’t ask him to. The cows like him.",
          cold: "I’m paying it, Pharaoh, and I don’t mind. But they took back the sandals, all of them, because they were stolen. That was right too. There’s been frost on the wall again in the mornings. I’ve written to the palace six times now. I thought that I’d better bring this one myself.",
        },
        opts: [
          {
            only: ["ordered"],
            t: "He’s an officer no longer. Tell your men that they’ll eat.",
            text: "I’ll run, Pharaoh. I haven’t run for a while, but I think that I can do it for this. The old man says that there’s work with him for anybody who’s good with a bucket. I’ll tell the officer that as well. I’ll say it politely.",
            deed: [
              "You dismissed an officer who’d made his men pay for his theft",
              { justice: 3, soldiers: 2 },
            ],
          },
          {
            only: ["cold"],
            t: "It’s my fault. They’ll have shoes by the new moon.",
            cost: { gold: 1 },
            text: "I didn’t think that you’d say that, Pharaoh. I’d got a whole speech ready. Two hundred and six pairs, and four of them only need the one. I’ll carry the first load back myself. I’d like to see their faces.",
            deed: [
              "You admitted that you’d left your soldiers barefoot, and sent them shoes",
              { truth: 2, soldiers: 3 },
            ],
          },
        ],
      },
      blows: {
        who: { bought: "c", other: "a" },
        mood: "hurt",
        text: {
          ordered:
            "I went to see them, Pharaoh, those boys. One of them can’t lift his arm any more. They told me who’d given the order. He’s still got my white one on his feet. He stood there and counted the blows out loud. I came here for justice, and I’m not saying that I didn’t get it. I think it went to the wrong house.",
          bought:
            "I lived through it, Pharaoh. We all did, except for one. He was the one who’d said that we shouldn’t do it. I went to the old man when I could walk, and I told him that I was finished with being angry about it, if he was. He gave me a stool. He didn’t say anything about being finished.",
          cold: "They’ve stopped taking hides, Pharaoh. I went up to the wall with some straw, because it’s been so cold. They were wrapping it round their feet. The one who’d left me the bread has died of it. I’ve got eleven loaves on my conscience now, and I never asked for that.",
        },
        opts: [
          {
            only: ["ordered"],
            t: "Bring me that officer, and bring the sandals.",
            text: "I’ve got the drawing here, Pharaoh, if he says that it’s a different cow. Will you let the boys come in, when you tell him? They needn’t say anything. I think that they’d like to stand somewhere that he can see them.",
            deed: ["You found the officer who’d really given the order", { justice: 3, truth: 2 }],
          },
        ],
      },
      shoes: {
        who: "a",
        mood: "calm",
        text: {
          ordered:
            "They’re fine animals, Pharaoh. But I’ve had a visit. That officer came by to say how well it had all turned out, and he looked over the fence at them for a long time, and he asked me when I’d be selling the hides. I’ve moved them to my sister’s. I sleep in the doorway.",
          bought:
            "I’ve got calves, Pharaoh! And the man at the harbour’s gone. When people heard that you’d bought the cattle back, they all came with their drawings, forty of them, and they stood in front of his stall. He couldn’t say where he’d got a single one.",
          cold: "Those boys came past in their new shoes, Pharaoh, and they stopped to show me. They were as proud as anything. They each did a day’s work on my wall. One of the new cows has got a mark like a foot. I’ve told them that nobody’s to have her until she’s died by herself, and then we’ll see.",
        },
        opts: [
          {
            only: ["ordered"],
            t: "He’ll never come near you again. I’ll see to it.",
            text: "Thank you, Pharaoh. You could send him somewhere that hasn’t got any cows. I believe there are places like that, out in the desert. He’ll need good sandals there. Well, he’s got some.",
            deed: [
              "You sent a greedy officer to the farthest post in the desert",
              { justice: 2, soldiers: -1 },
            ],
          },
        ],
      },
    },
  },

  // The Eloquent Peasant, about 1900 BC: he complained so well that he was kept waiting, so that he’d go on talking.
  eloquent: {
    truths: ["listening", "hiding", "scribe"],
    cast: {
      a: ["Robbed of his donkeys, and waiting", { f: 0 }],
      b: ["Judge at the palace gate", { f: 0, old: 1 }],
      c: ["Writes down what the man says", { f: 1, young: true }],
    },
    who: "scribe",
    text: "I’ve got something here that I think you should read, Pharaoh. There’s a man at the gate whose donkeys were stolen. He’s complained for nine days, and the judge hasn’t answered him, but he’s had it all written down. Listen. “You’re the rudder of this land, and you’re drifting. You were taught to weigh, and you’ve got your thumb on the scale.” He thinks that nobody’s listening.",
    asks: [
      {
        t: "Nine days, {b}? Why haven’t you answered him?",
        who: "b",
        mood: { hiding: "afraid", other: "calm" },
        text: {
          listening: {
            any: "Because he’d stop, Pharaoh. I’ve sat at that gate for thirty years, and people shout at me, or they cry, or they give me a goose. Nobody’s ever told me what I’m for. I’ve sent bread to his wife every day. I made sure that he wouldn’t find out who it came from.",
            open: "I know that it’s wrong, Pharaoh. On the first evening I had his donkeys found. They’re in my own yard, and they’re eating very well. I was going to tell him on the next morning. Then he began to speak, and I thought, only one more day.",
          },
          hiding: {
            any: "These things take time, Pharaoh. The man he’s accusing has a position, and one has to be careful. I thought it best to let him talk himself out. They usually do, by about the fourth day.",
            timid:
              "It’s my steward who’s got the donkeys, my lord. I knew it as soon as he described the road. I didn’t know how to answer him, so I said that I’d think about it, and he came back, and I said it again. He called me a thief’s cupboard. He doesn’t know how right he is.",
          },
          scribe:
            "I have answered him, Pharaoh. I answered on the second day. I told the girl to go out and tell him that he’d won, and I signed it. I thought that he’d gone home. I’m a little deaf, and I did wonder who it was that I could hear out there.",
        },
      },
      {
        t: "What’s it like to wait here, {a}?",
        who: "a",
        mood: "hurt",
        text: {
          listening: {
            any: "It’s like talking down a well, Pharaoh. You throw something in, and you wait for the splash. I didn’t know that I could talk like this. At home I say about ten words a day, and most of them are to the donkeys.",
            harsh:
              "I’ve been hungry, Pharaoh, and I’ve been laughed at, and I’ve slept on your step. You’ve got a man here who sits in the shade with his eyes shut and nods. If he’s a judge, then a post is a judge. At least you can tie something to a post.",
          },
          hiding:
            "They beat me on the fifth day, Pharaoh. Somebody came out of the judge’s house and did it, with a green stick. So I thought that I must be getting near to something. I’d been polite until then.",
          scribe:
            "It’s not so bad, Pharaoh. There’s a girl who sits by the wall and writes. She’s the only one who ever looks up. She brings me water. Yesterday she asked me if I’d mind saying that part about the rudder again.",
        },
      },
      {
        t: "You wrote all this down, {c}. What do you make of it?",
        who: "c",
        mood: { scribe: "afraid", other: "calm" },
        text: {
          listening:
            "I’ve filled eleven rolls, Pharaoh. My hand hurts. In the school they give us old letters to copy, about how lucky we are to be scribes. I’d like them to have this. But I don’t sleep well. He looks at the door every time that it opens.",
          hiding:
            "I was told to leave out some of it, Pharaoh. There’s a part on the sixth day about whose yard the donkeys are in. He’d worked it out from the dung on the road. I was to write that he coughed. I’ve got the real one under my mat.",
          scribe: {
            any: "He won on the second day, Pharaoh, and I didn’t tell him. I meant to. I had the paper in my hand. But he’d just begun, and it was the most beautiful thing that I’d ever heard, and I thought that if I told him it would stop. And then it was too late to say so.",
            guarded:
              "It’s very good, my lord. I’ve tried to get every word. I’d rather not say anything else about it. There’s a paper that I should have given to somebody, and I’ve been carrying it about.",
          },
        },
      },
    ],
    decide: [
      {
        t: "Give him his donkeys now, and tell him why he waited.",
        who: "a",
        mood: "angry",
        text: "You were listening, Pharaoh? All of you? I called him a rudder that drifts, and I said that he was a town without a leader, and he was having it written down? I’ve got to sit down for a moment. I don’t know if I’m going to laugh or hit somebody.",
        deed: [
          "You told a robbed man that he’d been kept waiting for his fine words",
          { truth: 3, mercy: 1 },
        ],
        later: "told",
      },
      {
        t: "Let him speak for one more day. I want to hear him myself.",
        who: "b",
        mood: "calm",
        text: "Then stand behind the door, Pharaoh, and don’t cough. He starts when the sun gets to the second step. I should tell you that he’s got thinner. I didn’t have that written down.",
        deed: ["You kept a robbed man waiting so that you could hear him speak", { mercy: -2, justice: -1 }],
        later: "tenth",
      },
      {
        t: "He’ll sit at the gate in your place, {b}. He knows what it’s for.",
        who: "b",
        mood: "hurt",
        text: "In my chair, Pharaoh? He’s never read a law in his life. He’s told me what most of them say, though, over the last few days. I’ll show him where the draught comes in. It’s been thirty years. I suppose that one can get used to a thing and stop hearing it.",
        deed: ["You put a robbed peasant in the judge’s chair", { justice: 2, wealth: -2 }],
        later: "chair",
      },
    ],
    blame: [
      {
        t: "{b}, you left him hungry on my step. You’ll sit there now.",
        who: "b",
        mood: "hurt",
        text: {
          hiding:
            "On the step, Pharaoh? For nine days? Yes. And if you’re sending somebody to my house, then I’ll save them some time. Look behind the second wall.",
          other:
            "On the step, Pharaoh? Then I’ll need a mat, because of my back. No. He didn’t have one. I’ll do it as he did it.",
        },
        deed: ["You made a judge sit on the step where he’d kept a man waiting", { justice: 3 }],
        later: "step",
      },
      {
        t: "{c}, you wrote it down and told nobody. Put down your pen.",
        who: "c",
        mood: "hurt",
        text: {
          scribe:
            "Yes, Pharaoh. I’m glad that it’s over. The answer’s here, in my sleeve. It’s got rather creased. He won, seven days ago. I wanted to hear how it would end.",
          other:
            "But I was told to, Pharaoh. I’m only a pupil. I don’t decide who gets an answer. No. I could have told him that somebody was reading it. Nobody had said that I couldn’t.",
        },
        deed: ["You took the pen away from a young scribe who’d kept quiet", { justice: 1, truth: 1 }],
        later: "pen",
      },
    ],
    later: {
      step: {
        who: { scribe: "c", other: "b" },
        mood: { scribe: "hurt", other: "calm" },
        text: {
          listening:
            "I did my nine days, Pharaoh. On the third one I tried to make a speech, and I hadn’t got one. The man brought me some bread. He’d got his donkeys back, and he could have gone home. He sat down next to me, and he told me that it gets better after the fifth day.",
          hiding:
            "I did my nine days, Pharaoh, and they found the donkeys behind the wall, and my steward with them. People asked me what I was doing there, and I told them. I told it so often that I got good at it. The man I’d kept waiting came by, and he listened, and he said that I’d left out the green stick.",
          scribe:
            "It was me, Pharaoh. The judge had given his answer on the second day, and I’d hidden it. He sat on that step for nine days, at his age, and he never understood what for. He thinks that he forgot. He’s been apologising to people. I can’t sleep.",
        },
        opts: [
          {
            only: ["scribe"],
            t: "You’ll go and tell him yourself, today, and loudly.",
            text: "He’s deaf, Pharaoh, so I’ll have to shout it. The whole street’s going to hear. Yes, I suppose that that’s what you mean. I’ll go now, before I start to think about how to put it.",
            deed: ["You made a young scribe own up to an old judge", { truth: 3 }],
          },
        ],
      },
      pen: {
        who: { scribe: "a", other: "c" },
        mood: { hiding: "hurt", other: "calm" },
        text: {
          listening:
            "I sell onions now, Pharaoh, on the corner by the gate. The old judge buys more of them than he can eat. The man got his donkeys back in the end, because somebody had to tell him, once there was nobody there to write. I say his speeches over to myself when it’s quiet. People stop to listen. They think that it’s about the onions.",
          hiding:
            "I’ve come without a pen, Pharaoh. I’d written down whose yard the donkeys were in, and I was told to leave it out, and I did. And then I was the one you sent away. The judge is still in his chair, and the man’s still on the step. I’ve got the page here. I kept it.",
          scribe:
            "I got my donkeys, Pharaoh, and I was very angry with that girl. But I couldn’t stop thinking about it. She’d listened to me for nine days. My wife’s never managed more than one. I went and found her. She’s writing our letters for us in the village. I’ve given her a pen. I hope that you don’t mind.",
        },
        opts: [
          {
            only: ["hiding"],
            t: "Give me the page, and take your pen back.",
            text: "It’s this one, Pharaoh, and the part about the dung is at the bottom. I’ve never been so happy to have bad handwriting. The judge had looked at it once, and he’d thought that it said “coughed”.",
            deed: [
              "You believed a young scribe at last, and found a thief in a judge’s yard",
              { truth: 3, justice: 2 },
            ],
          },
        ],
      },
      told: {
        who: "a",
        mood: { hiding: "angry", other: "calm" },
        text: {
          listening:
            "I’ve got my donkeys, Pharaoh, and they’re so fat that they won’t walk. I came because they wanted me to speak at the harvest, and I stood up in front of all of them, and there wasn’t anything there. I told them that the barley was good. I think I need to be angry for it. I’m not sure that I want it back.",
          hiding:
            "I’ve got two of them back, Pharaoh. The steward had eaten the third. They gave me his whole yard, to make up for it, and now there’s a man who stands at my gate every morning and complains to me about a goose. He’s not a very good speaker. I heard him out, and then I went and found his goose.",
          scribe:
            "That girl came to my house, Pharaoh, all that way, and she stood there and told me that I’d won on the second day. She was shaking. I’d slept on your step for a week because of her. But she’d brought the rolls, and she read it to me, all of it. I’d never heard it, you see. I’d only said it. We asked her to stay for supper.",
        },
      },
      tenth: {
        who: { listening: "b", other: "c" },
        mood: "hurt",
        text: {
          listening:
            "You’ll remember that he was very fine on that last day, Pharaoh. He said that he was going to complain about me to Anubis, since nobody else was at home. We took it for a figure of speech. He’d gone down to the river to do it. A fisherman got him out. He’s got his donkeys now. He won’t say a word to any of us.",
          hiding:
            "They came for him on that night, Pharaoh, between your going in and the morning. It was the steward’s men. He lived, but he can’t speak clearly now. I’ve got the part that I was told to leave out. I should have given it to you while you were standing behind that door. I was right beside you.",
          scribe:
            "He said it all to me on that last day, Pharaoh, not to the judge. He’d noticed. He said, “There’s somebody here who has the answer in her sleeve.” So I gave it to him. He couldn’t read it, and I had to read it out. He thanked me, and that was worse. I don’t write down what people say any more unless I’ve asked them.",
        },
        opts: [
          {
            only: ["hiding"],
            t: "Read it out now, at the gate, with the steward there.",
            text: "I’d like him to be there, Pharaoh, the man who said it. He can’t say it himself, but I know how he’d have wanted it to sound. I’ve been practising. There’s a place where he always waited, and I’ll wait there too.",
            deed: ["You had a silenced man’s words read out at the gate", { truth: 3, justice: 2 }],
          },
        ],
      },
      chair: {
        who: { listening: "a", hiding: "b", scribe: "a" },
        mood: "calm",
        text: {
          listening:
            "I’m not much good at it, Pharaoh. They come in and shout, and I tell them that they’re quite right, and then the other one comes in, and so is he. The old judge sits next to me, and he whispers. We had a man last week who spoke beautifully. I saw the old one reach for his pen, and I gave the man his boat back very fast.",
          hiding:
            "He’s good, Pharaoh, and I’m sorry to have to say so. The first case that he heard was my steward’s. He asked him one question, about dung. I sit on the step now, where he used to sit, and people talk to me. You hear a great deal from down there. I’d been up in that chair for thirty years, and I’d never seen anybody’s feet.",
          scribe:
            "I give them their answer on the same day, Pharaoh. That’s the only rule I’ve got. I say it to them myself, and I make them say it back to me. The girl writes it all down. She told me what she’d done, and I shouted at her for as long as it takes to boil an egg. She wrote that down as well.",
        },
      },
    },
  },

  // The Juridical Stela, about 1650 BC: a governor paid a debt by handing over his office, for ever.
  office: {
    truths: ["bread", "dice", "wedding"],
    cast: {
      a: ["Sold his post as leader of a town", { f: 0 }],
      b: ["Cousin who bought it", { f: 1 }],
      c: ["Lives in the town", { f: 1, old: 1 }],
    },
    who: "scribe",
    text: "You gave {a} a town to look after, Pharaoh, and he’s sold it. I mean the post. He owed his cousin sixty deben of gold, and he couldn’t pay, so he gave her the chair in its place, and they’ve had a contract drawn up. It says “for ever”. She’s been running the town since the harvest, and nobody told us. I only found out because the letters have started to come on time.",
    asks: [
      {
        t: "What did you need sixty deben for, {a}?",
        who: "a",
        mood: { dice: "afraid", other: "hurt" },
        text: {
          bread: {
            any: "For grain, Pharaoh. It was the bad year. I wrote to you, and I expect that it’s in a basket somewhere. I bought what there was, at whatever they asked for it, and I borrowed it all from her. Nobody in my town died of hunger. Then she wanted it back, and I hadn’t got anything left but the chair.",
            guarded:
              "It was for the town, my lord. I’d rather not go through it all. I wrote about it at the time. If the letter never reached you, then I wouldn’t want somebody here to be punished for it now.",
          },
          dice: {
            any: "It was a run of bad luck, Pharaoh. There were some expenses, and they came all at once. I’d have paid her back in another month. I’ve got a feeling for these things, and I could tell that it was about to turn.",
            open: "Senet, Pharaoh. It began with a jar of wine. I lost my boat, and then I lost my wife’s mirror, and my wife. I mean that she went home to her mother. The chair was the last thing that anybody would take from me.",
          },
          wedding:
            "My daughter’s wedding, Pharaoh. His family’s very grand, and they kept on asking what there’d be. So I said that there’d be musicians, and then I said that there’d be Nubian dancers. I couldn’t stop. She’d told me that she only wanted a goose and her friends.",
        },
      },
      {
        t: "And you thought that you could buy a town, {b}?",
        who: "b",
        text: {
          bread:
            "I thought that I could stop it from going under, Pharaoh. He’s got a good heart, and he’d have given away the walls. I asked for my gold back so that he’d have to stop. I never thought that he’d offer me the chair. I’ve done the accounts for the bad year now. I hadn’t known what it was all for. He should have told me.",
          dice: "Somebody was going to, Pharaoh. If it hadn’t been me, it would’ve been the man who runs the board. I’ve been lending to my cousin since we were nine. This was the first time that I got something for it. I paid the guards first. They hadn’t been paid since the flood.",
          wedding: {
            any: "He offered, Pharaoh, and I can count. The town had two leaking stores and a ditch that nobody had cleaned. I’ve had them mended. I don’t give feasts. I know that people call me the crow. The stores are dry, though.",
            grasping:
              "It’s a contract, Pharaoh, like any other. I gave him sixty, and I expect to have it back out of the ferry tolls in about four years. After that it’s profit. I look after it very well. One does, when one’s paid for something.",
          },
        },
      },
      {
        t: "You live there, {c}. Which of them do you want?",
        who: "c",
        text: {
          bread:
            "Him, Pharaoh. She’s cleverer, and the ditch is clean, and I’ve got nothing against her. But in the bad year he came round at night with a sack on his own back, so that we wouldn’t have to stand in line. He’s never said what it cost him. I didn’t know until I heard it just now.",
          dice: "Her, Pharaoh, and so does everybody. We’re fond of him. He held half of the street as babies, and he’s never remembered a single name. But last winter he bet the ferry, and we had to swim.",
          wedding:
            "Well, it was a lovely wedding, Pharaoh. I had goose. I’d take her on the working days, and I’d have him back for the feasts. She came to my door in the spring and asked me what was wrong with the well, and she wrote it down. He’d have kissed me on both cheeks and forgotten.",
        },
      },
    ],
    decide: [
      {
        t: "It was mine to give, and not yours to sell. Take it back.",
        who: "b",
        mood: "angry",
        text: "And my sixty deben, Pharaoh? I see. Then I’ve mended two stores and a ditch for nothing. I’ll leave him the keys. I’ve put a label on each of them, because he never knew which was which.",
        deed: ["You tore up the contract for a town that had been sold", { justice: 2, wealth: -2 }],
        later: "returned",
      },
      {
        t: "Then I appoint you, {b}. Burn the paper.",
        who: "b",
        mood: "calm",
        text: "Burn it, Pharaoh? Then I’ve got it only for as long as you like, and not for ever. No, I see that. I’d have done the same. Can I at least read him the last line first? He was so proud of the last line.",
        deed: [
          "You gave a town to the woman who’d bought it, and burned the contract",
          { truth: 1, justice: 1, wealth: 1 },
        ],
        later: "appointed",
      },
      {
        t: "I’ll pay the debt. You’ll share the chair.",
        cost: { gold: 2 },
        who: "a",
        mood: "calm",
        text: "Share it, Pharaoh? With her? We couldn’t share a donkey when we were children. She always wanted to go somewhere. But thank you. I’d thought that I was going to go down in the records as the man who sold a town.",
        deed: ["You paid a leader’s debt and made two cousins share his post", { mercy: 2, kin: 1 }],
        later: "shared",
      },
    ],
    blame: [
      {
        t: "{a}, you sold what was mine. You’ll never lead a town again.",
        who: "a",
        mood: "hurt",
        text: {
          bread:
            "No, Pharaoh. I don’t suppose that I will. I’ll only say that they’re all still alive there, and you can count them, and I’d do it again tomorrow. I’ll get my hat.",
          other:
            "No, Pharaoh. I wouldn’t give me one either. My mother kept your letter, you know, the one where you gave it to me. I’ll have to think what to tell her.",
        },
        deed: ["You sent away the leader who’d sold his town", { justice: 2 }],
        later: "sellerout",
      },
      {
        t: "{b}, a town can’t be bought. You’ve lost it, and your gold.",
        who: "b",
        mood: "angry",
        text: "He owes it, and he sells it, and I’m the one who’s punished, Pharaoh? Very well. The stores are full, and here’s the list of what’s in them. I’d keep it away from him, if I were you.",
        deed: [
          "You took a town and sixty deben of gold from the woman who’d bought it",
          { justice: 1, wealth: -3 },
        ],
        later: "buyerout",
      },
    ],
    later: {
      sellerout: {
        who: { bread: "c", other: "b" },
        mood: { bread: "hurt", other: "calm" },
        text: {
          bread:
            "He’s in my back room, Pharaoh. He hasn’t got a house any more. He’d sold that first, in the bad year, before he borrowed a single deben. None of us knew. We’ve been taking it in turns to feed him, and he keeps on asking if there’s enough. I think you should know what it was that you sent him away for.",
          dice: "I’ve got the chair, Pharaoh, and he’s got a bucket. He’s cleaning boats. He came to me last month with his whole pay, and he asked me to lock it up and not to give it to him, whatever he said. He came back that same night and shouted at the door. In the morning he thanked me.",
          wedding:
            "It’s going well, Pharaoh, and I’m sick of it. Nobody ever tells you how many people want to talk about wells. My cousin’s got a stall at the harbour, and he sells garlands, and there’s always a crowd round it. I sent him to talk to some angry people for me, and they went home singing.",
        },
        opts: [
          {
            only: ["bread"],
            t: "He’ll have his house back, and his letter answered at last.",
            cost: { gold: 1 },
            text: "He’ll say that we need it more, Pharaoh. I’ll tell him that you’ve counted us. Could you write that? That you’ve counted us, and that we’re all here. He’d put it up on the wall.",
            deed: ["You thanked a leader who’d sold everything to feed his town", { truth: 2, bread: 2 }],
          },
        ],
      },
      buyerout: {
        who: { bread: "a", other: "c" },
        mood: "hurt",
        text: {
          bread:
            "I’m paying her back, Pharaoh, whatever you told her. It’s a ring here and a ring there. She’d lent me that gold when nobody else would, and it fed four hundred people. You took it off her as if she’d stolen it. She won’t see me. I leave it under her mat, and she’s stopped sending it back.",
          dice: "She’s gone, Pharaoh, and he’s got the chair, and he’s played the seed grain. All of it, in one night. She’d locked it up, and you gave him the key. I’m eighty. I’ve got a handful of barley in a sock, and I’m the richest woman in the street.",
          wedding:
            "The ditch is full of mud, Pharaoh, and we’ve had two feasts. She came back once, at night, with a shovel. I saw her from my window. She’d cleaned as far as the bridge by the time it got light, and then she went away, so that nobody would see her.",
        },
        opts: [
          {
            only: ["dice"],
            t: "I’ll send seed today. And she’ll have the key again.",
            cost: { grain: 2 },
            text: "Send her the key first, Pharaoh, and then the seed. If you do it in the other order, he’ll have a feeling about it. I’ll put my barley back in with the rest. I’ll keep the sock.",
            deed: ["You sent seed to a town that you’d left with a gambler", { bread: 3, truth: 1 }],
          },
          {
            only: ["wedding"],
            t: "Find her. Tell her that the town needs her, and so do I.",
            text: "She’ll want it in writing, Pharaoh. I’m not joking. She’ll read it twice, and then she’ll ask who’s going to pay for the shovel. I’ll be so glad to hear somebody ask that.",
            deed: ["You asked a woman whom you’d punished to come back and lead", { truth: 2, justice: 1 }],
          },
        ],
      },
      returned: {
        who: { bread: "b", other: "c" },
        mood: { bread: "calm", other: "hurt" },
        text: {
          bread:
            "I’ve come to tell you something, Pharaoh, and I’d like it to be written down. The town paid me back. Nobody ordered it. They came to my house one at a time, with a ring, or a hen, or two onions. An old woman brought me a comb. It isn’t sixty. I’ve told my cousin that it is.",
          dice: "He was very good for a month, Pharaoh. He knew all the keys. Then the man with the board came back to town. We’ve lost the ferry again, and the new store’s got somebody else’s seal on it. People are asking if she’d buy us a second time. We’ve been collecting for it.",
          wedding:
            "He gave a feast when he came back, Pharaoh, to say thank you, and it was wonderful. The ditch is full again. I went to him about the well, and he kissed me on both cheeks. I went to her afterwards, and she still had what I’d told her in the spring. She’d kept the list.",
        },
        opts: [
          {
            only: ["dice", "wedding"],
            t: "Then she shall have it. I was thinking of the paper, not of you.",
            text: "Oh, that’s good, Pharaoh. I’ll tell her on my way home. She’ll say that she’s busy. She’s got her sandals ready by the door, though. I looked.",
            deed: ["You gave a town back to the leader whom it had asked for", { truth: 2, justice: 1 }],
          },
        ],
      },
      appointed: {
        who: { bread: "c", dice: "a", wedding: "a" },
        mood: "calm",
        text: {
          bread:
            "She’s doing very well, Pharaoh. But she went through the books of the bad year, and she found out who’d eaten what, and she’s had it painted on the wall of the store. It says that nobody died, and it’s got his name under it. She did it at night. He walked past it for three days before he looked up.",
          dice: "I sweep the ferry now, Pharaoh. She gave me the work, and she keeps my pay for me, and I have to ask her for it. I was angry for a month. My wife came down to the landing last week, to look at me working. She didn’t get off the boat. But she’d put her good dress on.",
          wedding:
            "I’m in charge of the feasts, Pharaoh. It was her idea. I get a sum for each one, and it’s written on a piece of pot, and when it’s gone, it’s gone. My daughter told me that it was the best thing that ever happened to me. She’s having a baby. I’ve already asked about dancers, and I’ve been told no.",
        },
      },
      shared: {
        who: "b",
        mood: "calm",
        text: {
          bread:
            "We’ve split it, Pharaoh. I do the mornings, and he does the evenings, because that’s when people come who are ashamed of something. I listened at the door once. I’d thought that he was only soft. He asks better questions than I do. I’ve told him what the sixty was worth to me, and it isn’t a number.",
          dice: "It doesn’t work, Pharaoh. I lock the store, and he knows how to open it. I found him at the board again, playing for the seal itself, with the pieces that he’d made out of bread. He cried. I don’t want your gold for this. I want somebody to sit with him in the evenings who isn’t me.",
          wedding:
            "We shout at each other every day, Pharaoh, and the town comes and listens, because they say that it’s better than the harpist. But the ditch is clean, and there was a feast. It had one goose. He gave a speech about the ditch, and people cried. I’ve no idea how he does it.",
        },
        opts: [
          {
            only: ["dice"],
            t: "He’ll come to court for a season. My doctor will sit with him.",
            text: "He’ll say that he’s fine, Pharaoh, and he’ll be very charming about it. Don’t let anybody play with him, not even for beans. And could somebody write to me, to tell me how he is? I’d ask him, but he’d only say that his luck was about to turn.",
            deed: ["You took in a man who couldn’t stop gambling", { mercy: 3 }],
          },
        ],
      },
    },
  },

  // The death of Weshptah, about 2450 BC: the pharaoh spoke to his vizier, and saw that he hadn’t heard.
  sentence: {
    truths: ["thief", "love", "nothing"],
    cast: {
      a: ["Keeper of the canals for thirty years", { f: 0, old: 1 }],
      b: ["The keeper’s daughter", { f: 1 }],
      c: ["The keeper’s helper", { f: 0, young: true }],
    },
    who: "a",
    mood: "calm",
    text: "Everything’s in order this year, Pharaoh, from the first gate to the last. The mud’s been cleared, and I’ve had the old boards taken out. There’s one more thing, though. I should have told you about it a long time ago, and I’ve been putting it off. It’s about the third gate. When your father was still alive, there was a",
    asks: [
      {
        t: "There was a what? Are you all right, {a}?",
        who: "c",
        mood: "afraid",
        text: {
          thief:
            "He didn’t hear what you said, Pharaoh. Look at his hand, it’s dropped the stick. Sit him down, somebody, hold his head! He was going to tell you about the third gate. He’s been trying to for weeks. He was awake all night, and he asked me if I thought that you’d be angry.",
          love: "He didn’t hear what you said, Pharaoh. His mouth’s gone down on the one side. My aunt’s did that. He was so happy this morning. He’d put on a clean shirt, and he told me that he was finally going to get something off his chest, and that I shouldn’t laugh.",
          nothing:
            "He didn’t hear what you said, Pharaoh. He stops like that sometimes, but he’s always come back. {a}! It’s all right, we’re here. He’s cold. I don’t know anything about the third gate. There’s nothing wrong with it. I was there yesterday.",
        },
      },
      {
        t: "You’re his daughter. What was he going to say?",
        who: "b",
        mood: "hurt",
        text: {
          thief:
            "I don’t know, Pharaoh. There was always something about that gate. He wouldn’t walk past it. If we went to my grandmother’s, we had to go the long way round. When I was little, I thought that there was a crocodile. Father, it’s me. Can you squeeze my hand?",
          love: "I don’t know, Pharaoh. He used to stand at that gate in the evenings, and he’d always say that he was looking at the water. My mother’s from that village. No, that can’t be it. She’s been dead for ten years, and he never spoke about her. Father? He’s looking at you. Can he see you?",
          nothing:
            "I don’t know that it was anything, Pharaoh. He tells long stories. They all begin like that, and then there’s a duck in them. He loved to talk to you. He used to practise it on the boat. Father, don’t try to get up.",
        },
      },
    ],
    decide: [
      {
        t: "Get the doctor, and the case with the writings. Hurry!",
        who: "doctor",
        mood: "hurt",
        text: "I’m here, Pharaoh. Let me get to him. Turn him on his side, please, and give me some light. No. I’ve been through the whole case, and there’s nothing in it for this. He’s breathing, but he’s a long way down. I could give you a kinder answer, but you’d know.",
        deed: ["You sent for every doctor and every book when an old servant fell", { mercy: 2, gods: 1 }],
        later: "doctor",
      },
      {
        t: "{a}, try to tell me. What about the third gate?",
        who: "b",
        mood: "hurt",
        text: "He’s trying, Pharaoh. His lips are moving. Wait. No, it’s only breath. I thought that it was a name. Please, could you stop asking him? He’d give you anything, he always would, and he’s using up what he’s got.",
        deed: ["You asked a dying man to finish his sentence", { truth: 1, mercy: -2 }],
        later: "asked",
      },
      {
        t: "Never mind the gate. I’ve got your hand. I’m here.",
        who: "c",
        mood: "hurt",
        text: "He’s stopped trying to speak, Pharaoh. I think that he heard you say that. Look at his face. My lord, you’re sitting on the floor. I’ll tell them to shut the doors, shall I? I’ll tell them that nobody’s to come in.",
        deed: ["You sat on the floor and held an old servant’s hand while he died", { mercy: 3, kin: 2 }],
        later: "held",
      },
    ],
    later: {
      doctor: {
        who: "b",
        mood: "hurt",
        text: {
          thief:
            "He lived for six days, Pharaoh, because of your doctor, and he got a few words back. He told me. It was in the dry year. He’d been paid to keep the third gate shut for one night, and there was a village below it. He gave me the ring that they’d paid him with. He’d never sold it. I didn’t know what to do with it, so I brought it here.",
          love: "He lived for six days, Pharaoh, and he could move one hand. He drew it for me on the sheet. It was a gate, with two people. That’s where he’d met my mother. He’d left it unlocked for her, against the rules, and he wanted to say so before he died. He thought that he’d been cheating you for forty years.",
          nothing:
            "He lived for six days, Pharaoh, and he could speak again at the end. I asked him about the third gate. He thought about it for a while, and then he told me the story, and it had a duck in it. It was quite funny. He was very pleased that you’d wanted to know how it ended.",
        },
        opts: [
          {
            only: ["thief"],
            t: "Give the ring to the village. Tell them his name, and that he was sorry.",
            text: "Tell them his name, Pharaoh? They’ve got a stone for him there already, because he mended their well for nothing, every year. I never understood why he did that. Yes. I’ll go myself. I think that he’d been trying to walk there for the whole of my life.",
            deed: ["You had an old wrong told to the village that had suffered it", { truth: 3, justice: 1 }],
          },
        ],
      },
      asked: {
        who: { thief: "c", other: "b" },
        mood: "hurt",
        text: {
          thief:
            "I went and looked, Pharaoh, since you’d wanted to know so badly. I took the third gate apart. There’s a bolt on the inside that shouldn’t be there, and it’s older than I am. Somebody could shut that gate from the bank without being seen. There’s a village below it. I asked them about a dry year, and they stopped talking to me.",
          love: "I found out, Pharaoh. There’s an old man in my mother’s village who used to carry their letters. My father had left that gate unlocked for her, at night, forty years ago. That’s all that it was. He used his last breath trying to say it, because you’d asked him. I’d have liked it to be for me.",
          nothing:
            "I’ve asked everybody, Pharaoh, and there wasn’t anything. It was one of his stories. I keep thinking about how hard he tried. He never could bear to leave you without the end of it. If you’d like to know, I think that it was the one with the duck.",
        },
        opts: [
          {
            only: ["thief"],
            t: "Then I’ll go to that village, and listen to them.",
            text: "I’ll take you, Pharaoh. I’d wear something plain, if I were you. I’ve had the bolt taken out. I left it on the bank there, where they could see it, and when I came back it had gone. I think that somebody has kept it.",
            deed: ["You went to hear what had been done to a village in a dry year", { truth: 2, mercy: 2 }],
          },
        ],
      },
      held: {
        who: "b",
        mood: "calm",
        text: {
          thief:
            "People still ask me about it, Pharaoh, how you sat on the floor with him. I’ve been going through his things. There’s a ring that isn’t his, and it’s wrapped up in a paper with the name of a village on it, and a number, and I’ve found out what the number is. I nearly didn’t come. You were so kind to him, and I thought that you should know who he was.",
          love: "I’ve been to the third gate, Pharaoh. There are two names scratched on the post, low down, and they’re his and my mother’s. I think that he wanted to tell you he’d left it open for her once. He’d have been so ashamed, and so proud. He went with a smile on his face, and I’d wondered about that.",
          nothing:
            "I’ve told everybody who asks me that nobody knows what he was going to say, Pharaoh. They like that. They’ve all got their own idea about the third gate. But I knew him. It would have been the one with the duck. I’m glad that you didn’t ask. He’d have hated to rush it.",
        },
        opts: [
          {
            only: ["thief"],
            t: "I held his hand, and I’d do it again. Now tell me about the village.",
            text: "There were thirty-one of them, Pharaoh. He’d paid for each of their stones, one every year. The last one was this spring. That must be why he’d thought that he could tell you. I’ll read you the names. He’d written all of them down.",
            deed: [
              "You heard the names of the people whom an old servant had wronged",
              { truth: 3, mercy: 1 },
            ],
          },
        ],
      },
    },
  },
};
