// What comes of court events, audiences, nights out and plots, months after they happened. Each story may lead to the
// next, so one decision can be heard of after 1 month, then 3, then 9. hearLater("name", months, facts) asks for one.
import { clamp } from "../lib/maths.js";
import { shiftLoyalty } from "../rules/chronicle.js";
import { doDeed } from "../rules/feelings.js";
import { onLater } from "../rules/later.js";
import { cheerEveryone } from "../rules/moods.js";
import { state } from "../rules/state.js";
import { ask, enough } from "./asking.js";
import { hearLater } from "./hear-later.js";

const has = (goods, amount) => () => state[goods] >= amount;
const spend = (goods, amount) => (state[goods] = Math.max(0, state[goods] - amount));
const vizier = (mood, text, opts) => ({ who: "vizier", mood, text, opts });
const folk = (mood, text, opts) => ({ who: "folk", mood, text, opts });

// ---- Events at court

onLater({
  "stay-bakery": () => ({
    who: "governor",
    mood: "calm",
    text: "You let the harvest workers stay, great lord, and I thought that you’d like to hear how they’re getting on. The bakery has a queue every morning, and half of the people in it are the ones who told me that foreigners would take the work. The other bakers have been to see me. They say that she’s using something in the bread that isn’t allowed. I had some tested. It’s butter.",
    opts: [
      ask(
        "Tell the other bakers to try it.",
        "I did suggest it, great lord, and there was a silence. I believe that they’d already tried it, and that they couldn’t get it right, and that what they really want is for me to order her to tell them how.",
        { does: () => hearLater("stay-school", [6, 9]) },
      ),
      ask(
        "Let her have a stall at the palace gate.",
        "She’ll have to get up even earlier, great lord. But I’ve seen her face when somebody asks for a second loaf, and I don’t think that she’ll mind.",
        {
          mood: "pleased",
          does: () => {
            cheerEveryone(1);
            hearLater("stay-school", [6, 9]);
          },
        },
      ),
    ],
  }),
  "stay-school": () => ({
    who: "governor",
    mood: "pleased",
    text: "It’s the street of the harvest workers again, great lord. There’s been a wedding. The son of the baker who complained has married the daughter of the one who used butter, and his father made a speech, and wept, and said that he’d always been in favour of it. They’ve asked me what their street ought to be called. It never had a name, because nobody lived there.",
    opts: [
      ask(
        "Call it after her.",
        "The Street of the Woman Who Stayed, great lord. I’ll have it painted up. She’ll say that it’s far too long, and I expect that she’ll look at it every morning.",
        { mood: "pleased", does: () => doDeed("You named a street after a baker", { kin: 1, bread: 1 }) },
      ),
      enough("Let them choose it themselves."),
    ],
  }),
  "stay-unpaid": () => ({
    who: "governor",
    mood: "hurt",
    text: "I’ve been writing round for harvest workers, great lord, as I do every year, and I’ve had eleven letters back. They’re all very polite. Every one of them says that they’ve got a cousin who worked for us and wasn’t paid, and one of them has sent me the bill. It’s for a hundred people, and it’s quite correct. I checked it.",
    opts: [
      ask(
        "Pay it, with something added for the wait.",
        "I’ll take it to them myself, great lord, and I’ll read the amount out loud when I get there. They’ll have somebody listening who can count. I don’t say that they’ll come this year, but I think that they’ll answer the next letter.",
        {
          sub: "Costs 6 grain",
          ok: has("grain", 6),
          mood: "pleased",
          does: () => {
            spend("grain", 6);
            state.host += 1;
            doDeed("You paid the harvest workers after all", { justice: 2, truth: 1 });
          },
        },
      ),
      ask(
        "We’ll bring in the harvest ourselves.",
        "Then I’ll ask the scribes and the temple singers, great lord. We did that once in my father’s time. A good deal of it was sung to, and rather less of it was cut.",
        { mood: "hurt", does: () => spend("grain", 3) },
      ),
    ],
  }),
  "beer-wall": () =>
    folk(
      "pleased",
      "You’ll remember that we sat down behind the temple about the beer, Pharaoh. We’ve finished that wall now, and I’ve been sent to ask you to come and look at it. I ought to warn you that there’s something written on it, low down, where the scribes won’t see. It says “Built by the friends of the beer”, and it’s got all our names. We could plaster over it. We’d sooner not.",
      [
        ask(
          "Leave it, and put mine there too.",
          "Yours, Pharaoh? At the bottom, with us? Then we’ll have to do it properly. You’ll be next to a man called Sebi, who’s very fat, so you’ll have to be thin.",
          {
            mood: "pleased",
            does: () => {
              doDeed("You put your name beside the builders’ names", { justice: 2, old: -1 });
              hearLater("beer-names", [6, 9]);
            },
          },
        ),
        ask(
          "Leave it, but don’t tell the high priest.",
          "He’s already seen it, Pharaoh. He bent down to do up his sandal. He was down there for a long time, and then he got up and told us that it was a very good wall.",
          { mood: "pleased", does: () => cheerEveryone(1) },
        ),
        ask(
          "Plaster it over.",
          "Yes, Pharaoh. I thought that you might say so. We’ll know that it’s there.",
          { mood: "hurt", does: () => cheerEveryone(-1) },
        ),
      ],
    ),
  "beer-names": () =>
    vizier(
      "calm",
      "There’s a small thing about that wall of the builders’, my lord, where your name is. Two of them have died since then, a boy of a fever and that very fat man whom they called Sebi. Their wives go there on feast days, and pour out a little beer at the bottom of it. They’ve been pouring some out for you too, because you’re next to him. I did explain that you were alive.",
      [
        ask(
          "Let them go on. I’m in good company.",
          "I’ll tell them so, my lord. I believe that they’ll be relieved. Somebody had worked out that you were owed for five feast days already.",
          { mood: "pleased", does: () => cheerEveryone(1) },
        ),
        enough("Have beer sent to both of their houses."),
      ],
    ),
  "beer-crooked": () =>
    vizier(
      "calm",
      "I’ve been to look at the wall that they were building when you sent them back to work without their beer, my lord. It’s finished, and it’s a hand’s width out of true, all the way along. I sent for the overseer. He says that they told him the rope had been thirsty.",
      [
        ask(
          "Take it down, and give them beer while they do it again.",
          "Then I’ll order the beer first, my lord, and let them see it arrive. I think that we’d better not put anything on that wall in the meantime.",
          {
            sub: "Costs 4 grain",
            ok: has("grain", 4),
            does: () => {
              spend("grain", 4);
              doDeed("You sent the builders their beer in the end", { bread: 1, justice: 1 });
              hearLater("beer-wall", [2, 4]);
            },
          },
        ),
        ask(
          "Leave it as it is. I deserved that.",
          "I’ll tell them that you said so, my lord. I think that they were hoping to be shouted at, and they won’t know what to do about this at all.",
          { mood: "pleased", does: () => doDeed("You let a crooked wall stand", { truth: 1, mercy: 1 }) },
        ),
      ],
    ),
  "bull-boy": () => ({
    who: "priest",
    mood: "calm",
    text: "I have to speak to you about the new Apis, Pharaoh. He won’t eat. We’ve given him everything, and he stands with his face to the wall. He’s been like this for nine days. The priests at Memphis have prayed over him, and one of them has been kicked. Then I remembered the widow’s boy who used to look after him. I haven’t suggested it to anybody, because I don’t know what the rule is for it.",
    opts: [
      ask(
        "Fetch the boy.",
        "He’s here already, Pharaoh. I sent for him before I came in. He went straight up to the god and hit him on the nose, and told him not to be so silly, and gave him some grass. And the god ate it. There were eleven of us watching, and nobody said a word.",
        {
          mood: "pleased",
          does: () => {
            state.cities[1].god = clamp(state.cities[1].god + 5, 0, 100);
            doDeed("You sent for a boy to feed a god", { gods: 1, kin: 1 });
            hearLater("bull-boy-stays", [6, 9]);
          },
        },
      ),
      ask(
        "A god doesn’t need a farm boy.",
        "No, Pharaoh. Then we’ll go on praying. He’s grown very thin. I only hope that nobody will ask me what a god can die of.",
        {
          mood: "hurt",
          does: () => (state.cities[1].god = clamp(state.cities[1].god - 8, 0, 100)),
        },
      ),
    ],
  }),
  "bull-boy-stays": () => ({
    who: "priest",
    mood: "pleased",
    text: "The Apis is so fat now that we’ve had to widen the door, Pharaoh. The boy sleeps in the straw beside him. He’s learned to read, because he was bored, and last week he corrected the high priest of Ptah in the middle of the morning prayer. He said that it wasn’t how the bull liked it. We looked it up in the oldest book that we’ve got, and the boy was right.",
    opts: [
      ask(
        "Then make him a priest.",
        "I’d thought of it, Pharaoh. I asked him, and he said that he’d have to ask the bull. I’m still waiting to hear.",
        { mood: "pleased", does: () => shiftLoyalty("priests", 4) },
      ),
      ask(
        "And his mother?",
        "She walks over on the tenth day with a clean shirt for him, Pharaoh. She brings something for the bull as well. She told me that she’d only had the two of them, and it was strange that they should both have done so well.",
        { mood: "pleased" },
      ),
    ],
  }),
  "bull-rain": () => ({
    who: "priest",
    mood: "afraid",
    text: "It rained at Memphis yesterday, Pharaoh. It hasn’t rained there for three years. The bull was out in the yard, and there were people at the gate, and I saw the white mark on his forehead begin to run down his nose. We got a blanket over him. I told them that he was weeping for Egypt, and they went down on their knees. I’ve never felt so ashamed in my life, and it’s made him very popular.",
    opts: [
      ask(
        "Tell them the truth, and let’s look for the real one.",
        "All of it, Pharaoh? The brush as well? I’ll say it, and I’ll ask them to be angry with me first, since I was holding the lamp. I slept last night, you know, for the first time since we did it. I think that I must have known you’d say so.",
        {
          mood: "calm",
          does: () => {
            state.cities[1].god = clamp(state.cities[1].god - 6, 0, 100);
            doDeed("You owned up about the painted bull", { truth: 3, gods: 1 });
            hearLater("bull-real", [2, 4]);
          },
          unlike: "very guarded",
        },
      ),
      ask(
        "Find a better kind of paint.",
        "There’s a man at Sais who does ships, Pharaoh. I’ll say that it’s for a ship. I only wish that the animal wouldn’t look at me while it’s being done. He’s a very gentle creature. I don’t think that he knows what he’s supposed to be.",
        {
          mood: "hurt",
          does: () => {
            doDeed("You had the bull painted again", { truth: -2, gods: -2 });
            hearLater("bull-gentle", [6, 9]);
          },
          unlike: "devout, very open",
        },
      ),
    ],
  }),
  "bull-real": () => ({
    who: "priest",
    mood: "pleased",
    text: "We’ve found the real Apis, Pharaoh. We’d never have done it without what you owned up to, because after that everybody in Egypt went out to look at their own cows. He was four miles from Memphis. The woman who owned him had noticed the marks a year ago, and she’d said nothing, because she’d heard that we already had one and she didn’t like to be a nuisance.",
    opts: [
      ask(
        "And what’s become of the painted one?",
        "He’s in with him, Pharaoh. They get on very well. I washed him myself. He’s brown all over, and nobody asks him for anything, and I go and scratch his ears when I’ve had a difficult day.",
        {
          mood: "pleased",
          does: () => (state.cities[1].god = clamp(state.cities[1].god + 15, 0, 100)),
        },
      ),
    ],
  }),
  "bull-gentle": () => ({
    who: "priest",
    mood: "hurt",
    text: "It’s about the painted bull, Pharaoh. A blind child was brought to him, and he put his nose into her hand, and she can see. That’s what they say. I was there. I don’t know what I saw. There are four thousand people in the road, and they’re all bringing their children. I’ve been a priest for fifty years, and I painted that spot on him, and I went down on my knees with the rest of them.",
    opts: [
      ask(
        "Perhaps the god came after all.",
        "Perhaps he did, Pharaoh. I’ve thought of that. He may have looked for a bull with a white mark, and found the only one that anybody was looking after. I shall never know now. I think that may be my punishment.",
        { does: () => (state.cities[1].god = clamp(state.cities[1].god + 10, 0, 100)) },
      ),
      ask(
        "Send them home before somebody finds out.",
        "I’ve asked them to go, Pharaoh, and they only smile at me. I’ll put more paint on tonight. I’ll do it in the dark. I don’t want to look at him.",
        { mood: "hurt", does: () => cheerEveryone(-2) },
      ),
    ],
  }),
  "dark-sleeve": () =>
    folk(
      "calm",
      "You won’t know my face, Pharaoh, because it was dark. I had hold of your sleeve on the day when the sun went out. I’ve come to bring you something. I had a daughter that night. It came on early, with the fright. I’ve called her Meryt, which is only ordinary, but at home she’s called Sleeve, and I’m afraid that it’s going to stick.",
      [
        ask(
          "May I hold her?",
          "Mind her head. There. She’s got hold of your sleeve, look. She does that with everybody, but I shan’t tell people so.",
          {
            mood: "pleased",
            does: () => {
              doDeed("You held a baby called Sleeve", { kin: 2, mercy: 1 });
              hearLater("dark-sleeve-again", [8, 11]);
            },
          },
        ),
        ask(
          "Were you very frightened?",
          "I thought that it was the end of everything, Pharaoh, and all that I could think of was that I’d left the beans on. Then I felt somebody shaking beside me, and I thought, well, that one’s worse than I am, and I felt better.",
          { mood: "pleased" },
        ),
      ],
    ),
  "dark-sleeve-again": () =>
    folk(
      "pleased",
      "It’s Sleeve’s mother, Pharaoh, from the day of the dark sun. She’s walking now. She walked straight out of the door this morning and off down the road, and she was so sure of where she was going that I just followed her to see, and she’s brought us here. I don’t know what she wants. I think that you’d better ask her.",
      [
        ask(
          "What do you want, Sleeve?",
          "She’s pointing at the honey cake, Pharaoh. I’m so sorry. I had thought that it might be something with a meaning.",
          { mood: "pleased", does: () => cheerEveryone(1) },
        ),
        enough("Whatever it is, she can have it."),
      ],
    ),
  "dark-order": () =>
    vizier(
      "afraid",
      "You told them that you’d ordered the sun to go out and ordered it back again, my lord, and I’m afraid that they’ve been thinking about it. There’s a line of people in the hall. The first would like it to be a little cooler in the afternoons. The second has a river question. And there’s an old man at the end who doesn’t want anything. He’d only like you to know that his wife died in the dark, of fright, and he’s come to ask you why you did it.",
      [
        ask(
          "Bring me the old man. I’ll tell him the truth.",
          "I’ll stand outside, my lord. I didn’t hear what you said to him, but I saw him when he came out. He told the others that they could go home. He said that you were only a person, and that he was glad of it, because he hadn’t wanted to hate the sun.",
          {
            does: () => {
              doDeed("You told an old man that you’d never ordered the sun", { truth: 3, mercy: 1 });
              cheerEveryone(1);
            },
            unlike: "very guarded",
          },
        ),
        ask(
          "Say that the gods had their reasons.",
          "I said it to him, my lord. He nodded, and he thanked me. He asked whether you’d have the same reasons again, because he’s got a daughter.",
          {
            mood: "hurt",
            does: () => {
              doDeed("You let people believe that you’d put out the sun", { truth: -3, mercy: -1 });
              cheerEveryone(-3);
            },
            unlike: "open",
          },
        ),
      ],
    ),
  "ghost-rope": () =>
    vizier(
      "calm",
      "Some rope has come for you, my lord. It’s from that man at Sais who said that he was your brother, and it’s the best that I’ve ever handled. He’s sent a letter with it. He writes that his boat has come in, and that he’s taken a wife, and that he hopes your knee is better, and then at the bottom he’s crossed out “your brother” and written his own name. I could still read it.",
      [
        ask(
          "Write back, and ask after his wife.",
          "I’ll do it this evening, my lord. I’m not sure how to begin it. There’s a proper form for governors, and one for kings. I don’t believe that there’s one for this.",
          {
            does: () => {
              doDeed("You wrote back to a man who sold rope", { mercy: 1, kin: 2 });
              hearLater("ghost-son", [6, 9]);
            },
          },
        ),
        enough("Use the rope for something that matters."),
      ],
    ),
  "ghost-son": () =>
    vizier(
      "pleased",
      "Your rope man has had a son, my lord, and he’s asked for your permission to give him your drowned brother’s name. He says that he knows it isn’t his to give. But he’d gone over all of you so often as a child that it feels like the name of somebody whom he lost as well. I showed the letter to the queen before I brought it to you. I hope that was right. She’s still got it.",
      [
        ask(
          "Tell him yes. It ought to be used again.",
          "I’m glad, my lord. I’ll send it by the fast boat. And I’ll send the boy a dog, if I can find a small one. I believe that we both know what it ought to be called.",
          { mood: "pleased", does: () => shiftLoyalty("family", 5) },
        ),
        ask(
          "No. That name is resting.",
          "I’ll put it gently, my lord. I think that he half expected it. He’d left a space in the letter, as if for another.",
        ),
      ],
    ),
  "ghost-nurse": () =>
    vizier(
      "hurt",
      "Your old nurse has been to see me, my lord. She’s ninety, and she’d walked. She’d heard about the man who said that he was your brother, the one whom you told us to deal with. She wanted to ask me whether he’d had a scar behind his ear, from a gate. I said that I didn’t know. I ought to have known. I went and asked the men who were there, and one of them thought that he remembered something.",
      [
        ask(
          "Bring her to me. I’ll sit with her.",
          "She’s in the next room, my lord. She’s brought a dog’s collar with her. She says that she doesn’t want to know, in the end. She only wants to be with somebody else who remembers him.",
          {
            mood: "hurt",
            does: () => {
              doDeed("You sat with your nurse, and didn’t know", { kin: 1, truth: 1 });
              shiftLoyalty("family", 3);
            },
          },
        ),
        ask(
          "Tell her that there was no scar.",
          "I’ve told her, my lord. She looked at me for some time, and patted my hand, and said that I’d always been a kind boy. I’m fifty-eight. I don’t believe that she was deceived for a moment.",
          {
            mood: "hurt",
            does: () => doDeed("You had your nurse told that there was no scar", { truth: -2, kin: -1 }),
            unlike: "very open",
          },
        ),
      ],
    ),
  "babylon-letter": () => ({
    who: "trader",
    mood: "pleased",
    text: "I’ve brought you a letter from Babylon, Pharaoh, from your niece, the one who used to carry water. It’s for everybody to hear, so it says that she’s well and that she misses the river. But she pushed something into my hand as well when I left. It’s a piece of pot, and it only says, “He knows. He’s known since the first week. He says that he’d never have been able to talk to a real one.”",
    opts: [
      ask(
        "And is she happy?",
        "She’s got eleven servants, Pharaoh, and she won’t let any of them carry water. They have to share it. The whole house thinks that it’s an Egyptian custom, and the neighbours have begun to do it.",
        { mood: "pleased", does: () => hearLater("babylon-warning", [5, 9]) },
      ),
      ask(
        "How’s her mother?",
        "I went there first, Pharaoh, and read it to her. She made me read out “the river” three times. She said that her girl had hated that river. Then she went out and stood beside it.",
        { mood: "hurt", does: () => hearLater("babylon-warning", [5, 9]) },
      ),
    ],
  }),
  "babylon-warning": () => ({
    who: "trader",
    mood: "calm",
    text: "There’s another letter from Babylon, Pharaoh. She’s heard something at table. The merchants there have agreed among themselves to ask you for twice the price for copper this year, and to tell you that there’s been a flood at the mine. She writes that there hasn’t been any flood. She says that you were decent to her about her mother, and that she’s always paid what she owes.",
    opts: [
      ask(
        "Send her my thanks, and something from the river.",
        "I’ll take her a jar of the mud, Pharaoh. She’ll laugh until she’s ill. You’ve just saved a good deal of money, so I’d send a nice jar.",
        {
          mood: "pleased",
          does: () => (state.gold += 2),
          sub: "Brings 2 gold",
        },
      ),
    ],
  }),
  "poem-ending": () => ({
    who: "scribe",
    mood: "pleased",
    text: "The poet has finished it, Pharaoh, the one about the mouse. He’s brought it himself, on one long clean roll, and he’s so proud of the roll that he hasn’t let me unroll it. He says that there are two endings, and that he can’t choose. In one of them the mouse finds out that the cats have been afraid of him all along. In the other he only asks them what they were saying, and they tell him.",
    opts: [
      ask(
        "The second one. He should ask them.",
        "He’d hoped that you’d say that, Pharaoh, and he was afraid to say so. What they were saying, by the way, is that he looked tired. It’s the last line. I read it on the way in, although I told him that I hadn’t.",
        {
          mood: "pleased",
          does: () => {
            doDeed("You chose the end of the poem about the mouse", { truth: 2, mercy: 1 });
            hearLater("poem-cats", [4, 8]);
          },
        },
      ),
      ask(
        "The first one. A pharaoh ought to be feared a little.",
        "I’ll tell him so. It’s the funnier of the two, I think. He’ll be pleased with the money, and he’ll go home and read the other one to himself.",
        { does: () => doDeed("You had the cats be afraid of the mouse", { old: 1, mercy: -1 }) },
      ),
    ],
  }),
  "poem-cats": () => ({
    who: "scribe",
    mood: "pleased",
    text: "I thought that you’d like to know what’s become of the poem about the mouse, Pharaoh. They’re teaching it in the schools. Nobody ordered it. The boys were copying it under the table instead of the wisdom of Ani, and their teacher found that their handwriting had improved. And there’s a habit that’s started in the beer houses. When somebody’s been sitting alone for too long, they go up to him and say, “You look tired, mouse.”",
    opts: [
      ask(
        "Has anybody said it to the poet?",
        "I did, Pharaoh, last night. He’d been sitting there with his roll. I’d never been into one of those places before. I stayed until it got light, and I’m not quite well.",
        { mood: "pleased", does: () => cheerEveryone(2) },
      ),
      enough("I’ll remember that."),
    ],
  }),
  "poem-third": () => ({
    who: "scribe",
    mood: "afraid",
    text: "You had a poet’s pens broken, Pharaoh, over a mouse. There’ve been nine poems since then. He didn’t write any of them. The one that they like best has only a single line, and nobody even says it aloud. They just look at each other and break a stick. I saw a judge do it yesterday, in court, while he was listening to one of your orders.",
    opts: [
      ask(
        "Send him new pens, from me.",
        "He’s sent them back, Pharaoh, and he was perfectly courteous. He says that he’s taken up fishing. But he’s sent you a poem with them, about a man who broke something and tried to mend it. It isn’t cruel. I wish that it were.",
        {
          mood: "hurt",
          does: () => {
            doDeed("You tried to give a poet back his pens", { mercy: 1, truth: 1 });
            cheerEveryone(3);
          },
        },
      ),
      ask(
        "Then we’ll have fewer sticks.",
        "I don’t quite see how it could be done, Pharaoh. They grow. I’ll write the order down, and I’ll try to make it sound like something else.",
        { mood: "hurt", does: () => cheerEveryone(-4) },
      ),
    ],
  }),
  "mine-nine": () =>
    folk(
      "calm",
      "I was one of the nine whom you had dug out, Pharaoh. I’ve come about the others. We’ve been going back in, because we’ve got to eat, and nobody will be the last man out. We all stand at the end of the gallery saying “after you”. Yesterday it was dark before we got home. We wondered whether you’d make it a rule that somebody counts us, in and out, and says all of our names.",
      [
        ask(
          "It’ll be a rule, in every mine I have.",
          "Then I’d like to be the one who does it, Pharaoh, at ours. I’ve got the voice for it. I always came in too loud on my line, down there. They told me afterwards that it was how they knew they weren’t dead.",
          {
            mood: "pleased",
            does: () => {
              doDeed("You made it a rule that miners are counted by name", { justice: 2, mercy: 2 });
              hearLater("mine-count", [5, 9]);
            },
            unlike: "very harsh",
          },
        ),
        ask(
          "You needn’t go back in. I’ll find you other work.",
          "Me, Pharaoh? And not them? That’s good of you. But I’d hear them. I’ll go back, if it’s all the same to you. I’d only like to be counted.",
          { mood: "calm", does: () => doDeed("You offered a miner other work", { mercy: 1 }) },
        ),
      ],
    ),
  "mine-count": () =>
    folk(
      "pleased",
      "You gave us a rule about counting, Pharaoh, and I’m the one who does it, at the mine. I wanted you to hear this from me. On the third day of last month I got to the end of the names and there was one missing. It was a boy, his second day, and nobody would have known. He’d gone to sleep in the fifth gallery. We went in and got him, and we’d hardly put him down when it fell.",
      [
        ask(
          "What’s his name?",
          "He’s called Pay, Pharaoh. I say it first now. And after the last one I say Hori, and Lamp. Nobody answers, of course. But we wait for as long as it would take.",
          { mood: "calm", does: () => cheerEveryone(3) },
        ),
      ],
    ),
  "mine-hands": () =>
    folk(
      "hurt",
      "It’s about the fourth gallery, Pharaoh, where you told us to leave them. We broke through into it by accident, from the other side. They’d all written something on the wall, with the soot from the lamps. Most of them couldn’t write, so it’s hands. There’s one that says who should have his donkey. The overseer wants to know whether it’s to be closed up again.",
      [
        ask(
          "Bring them out, and bury them with everything they should have.",
          "It’ll take a month, Pharaoh, and there won’t be any gold while we do it. I’m only telling you so that nobody can say afterwards that you didn’t know. We’ll begin tonight. We’d have begun anyway, I think.",
          {
            sub: "Costs 2 gold",
            ok: has("gold", 2),
            does: () => {
              spend("gold", 2);
              doDeed("You brought the dead miners out, and buried them", { mercy: 2, gods: 1, justice: 1 });
            },
            unlike: "very harsh",
          },
        ),
        ask(
          "Close it, and see that he gets the donkey.",
          "It’s a woman who’s to have it, Pharaoh. His sister. I’ll take it to her myself. I’ll have to tell her how we came to know.",
          {
            mood: "hurt",
            does: () => doDeed("You closed the fourth gallery again", { mercy: -2 }),
            unlike: "very gentle",
          },
        ),
      ],
    ),
  "wine-new": () => ({
    who: "queen",
    mood: "pleased",
    text: "Do you remember that we drank your grandfather’s wine? I’ve been feeling guilty about the gap on the shelf, so I’ve had some new jars filled. They’ll be ready in thirty years. I’ve put my thumb on two of the seals, and the vizier has done one, after washing his hands. There’s one left, and the clay’s still wet, so you’ll have to come now. What do you want written on it?",
    opts: [
      ask(
        "“For dancing.”",
        "Oh, that’s good. They’ll wonder about us. Press harder than that, or they won’t be able to read you. There. That’s somebody’s wedding, or somebody’s very bad year, and they’ll be so pleased that we thought of it.",
        { mood: "pleased", does: () => shiftLoyalty("family", 6) },
      ),
      ask(
        "“Don’t keep this.”",
        "They will, though. They’ll put it at the back, and then one day some queen will go down there and read it, and she’ll be very cross with all of us, and she’ll open the lot. I’d like to meet her.",
        { mood: "pleased", does: () => shiftLoyalty("family", 6) },
      ),
    ],
  }),
  "rival-others": () =>
    vizier(
      "calm",
      "You gave three priests some cattle and some wine to take home, my lord, because their god only had a bowl. I’m sorry to tell you that word has got about. There are priests here from eleven other temples. They’ve all brought their bowls. I’ve looked at them, and I must say that some of those have been dented quite recently.",
      [
        ask(
          "Feed them all supper, out of their own bowls.",
          "I’ll have the cooks begin at once, my lord. I think that it’ll go very well, as long as nobody compares the helpings. I’ll serve them myself, and I’ll look at nobody.",
          {
            sub: "Costs 3 grain",
            ok: has("grain", 3),
            mood: "pleased",
            does: () => {
              spend("grain", 3);
              shiftLoyalty("priests", 7);
              doDeed("You fed eleven temples out of their own bowls", { gods: 1, justice: 1 });
            },
          },
        ),
        ask(
          "Send them home. Those who asked first were lucky.",
          "I told them so, my lord. One of them asked me to look inside his bowl before he went. There was a list in it, of the roofs that leak.",
          { mood: "hurt", does: () => shiftLoyalty("priests", -4) },
        ),
      ],
    ),
  "croc-mother": () =>
    folk(
      "calm",
      "I’m Ini’s mother, Pharaoh. My husband came to you about the crocodile, and you gave me the earring. I’ve had it by me, and I’ve been trying to think what it’s for. There’s a bad bend in the river where the children fetch water, and I thought that it might buy a stair and a fence, so that they wouldn’t need to stand in it. I didn’t like to sell it without asking you.",
      [
        ask(
          "Keep the earring. I’ll build the stair.",
          "You will? Then I’d like it to be low enough for a small one. I know the height. I can show your masons with my hand.",
          {
            sub: "Costs 1 stone",
            ok: has("stone", 1),
            does: () => {
              spend("stone", 1);
              doDeed("You built a water stair for Ini’s mother", { mercy: 2, kin: 2 });
              hearLater("croc-stair", [5, 9]);
            },
            unlike: "very harsh",
          },
        ),
        ask(
          "Sell it, and build it. It’s yours.",
          "Then I will. It’s what he’d have done. No, it isn’t, he’d have worn it. But he’d have let the others have a turn.",
          {
            mood: "pleased",
            does: () => {
              cheerEveryone(2);
              hearLater("croc-stair", [5, 9]);
            },
          },
        ),
      ],
    ),
  "croc-stair": () =>
    vizier(
      "calm",
      "I went down to look at Ini’s Stair, my lord, at the bend in the river. That’s what they call it. It was the evening, and the children were filling their jars. There’s a small one who stands on the top step and shouts at the boats, to tell them where to go. The captains do as he says. I asked one of them why, and he said that somebody ought to, and that there had always been a boy who did it.",
    ),
  "croc-again": () =>
    folk(
      "angry",
      "You told me that the crocodile belonged to the god, Pharaoh, and I went home and told my wife. It took the priest’s daughter yesterday. He was the one who used to put the cakes out. He came to my house last night and stood there, and he couldn’t say it, and we let him in. He and I have come together. He’d like to ask you what I asked you.",
      [
        ask(
          "Kill it. I was wrong the first time.",
          "Yes, Pharaoh. We’ll do it together, he and I. I’ve been wanting to hear you say that for months, and I find that it doesn’t do anything.",
          {
            mood: "hurt",
            does: () => {
              doDeed("You had the crocodile killed, too late", { justice: 1, truth: 1 });
              cheerEveryone(2);
            },
          },
        ),
        ask(
          "It’s still the god’s.",
          "He’s taken off his sash, Pharaoh. He’s left it on your floor. We won’t trouble you again. It’ll be dead by the morning, and you can send for whichever of us you like.",
          {
            mood: "angry",
            does: () => {
              shiftLoyalty("priests", -8);
              cheerEveryone(-5);
            },
          },
        ),
      ],
    ),
  "veteran-room": () =>
    vizier(
      "pleased",
      "It’s about your father’s old soldier, my lord, the blind one whom you gave a place at your table. I had only thought that he would eat. But the young ones have found him. He sits by the kitchen fire every night, and there are never fewer than twenty of them, and your own guards have begun to arrive early. He’s got as far as the second day of the march. He says that at this rate he can’t possibly die before the spring.",
      [
        ask(
          "Have a scribe sit there and write it down.",
          "There is one, my lord. He asked me for the evenings off, and wouldn’t tell me why, and I found him under the table with a lamp.",
          {
            mood: "pleased",
            does: () => {
              shiftLoyalty("army", 5);
              hearLater("veteran-end", [5, 9]);
            },
          },
        ),
        ask(
          "I’ll come down tonight and listen.",
          "He’ll know that you’re there, my lord. He says that you’ve got your father’s way of breathing in before you laugh.",
          {
            mood: "pleased",
            does: () => {
              shiftLoyalty("army", 6);
              shiftLoyalty("family", 3);
              hearLater("veteran-end", [5, 9]);
            },
          },
        ),
      ],
    ),
  "veteran-end": () =>
    vizier(
      "hurt",
      "The old soldier died last night, my lord, by the fire. He’d got to the end of it. He told them how he and the others had carried your father in at the gate, and put him down, and then he said, “And that’s where I was going.” They thought that he’d stopped for effect. It was a while before one of them went and touched him. Your guards would like to know whether they may carry him.",
      [
        ask(
          "They may. And I’ll take a corner.",
          "I’ll tell them, my lord. There’ll be five of you, then. They were already four, and they’ve been quarrelling over it all morning, very quietly.",
          {
            mood: "hurt",
            does: () => {
              doDeed("You helped to carry your father’s old soldier", { soldiers: 3, kin: 2 });
              shiftLoyalty("army", 6);
            },
            unlike: "timid",
          },
        ),
        ask(
          "Bury him near my father.",
          "Within hearing, my lord. I’ll see to it. I expect that they’ve a good deal to go over.",
          {
            mood: "hurt",
            does: () => doDeed("You buried an old soldier near your father", { soldiers: 2, kin: 1 }),
          },
        ),
      ],
    ),
  "veteran-door": () => ({
    who: "general",
    mood: "angry",
    text: "There was an old man, Pharaoh, a blind one, who carried your father. You told him that everybody had. I didn’t hear of it from you. I heard of it from my own men, who’d found him sleeping behind the barracks. They’ve been hiding him there and feeding him out of their bowls for months, because they thought that you’d mind. I’d like to be able to tell them that you don’t.",
    opts: [
      ask(
        "Bring him in. I spoke without thinking.",
        "I’ll fetch him now. He’ll be polite about it. He told the men that you’d been busy, and that he’d chosen a bad day.",
        {
          does: () => {
            shiftLoyalty("army", 8);
            doDeed("You brought the old soldier in from the barracks", { soldiers: 2, mercy: 1 });
            hearLater("veteran-room", [1, 3]);
          },
        },
      ),
      ask(
        "Your men can feed whom they like.",
        "Yes, they can. They’re feeding him instead of you, Pharaoh. I only want you to know whom they mean, when they drink to somebody.",
        { mood: "angry", does: () => shiftLoyalty("army", -6) },
      ),
    ],
  }),
  "figs-dice": () => ({
    who: "trader",
    mood: "calm",
    text: "You gave me some gold, Pharaoh, for somebody who eats figs on a harbour wall. I said that I’d won it at dice. I was looked at for a long time, and then I was asked which hand I’d thrown with. I’ve been given a net to bring back to you. It’s very finely made, and I was told to say that it’s for nobody in particular, and that whoever has it should mind his knees.",
    opts: [
      ask(
        "Hang it where I can see it.",
        "I’ll do it now, Pharaoh. You’ll notice that there’s one knot in it that’s tied differently from the rest. I asked about that. I was told that somebody would know.",
        { mood: "pleased", does: () => shiftLoyalty("family", 6) },
      ),
      ask(
        "Take something back with you.",
        "I’d been hoping so, Pharaoh. I left a space in the boat. If you’ve anything that smells of the kitchen, I’d send that.",
        { mood: "pleased", does: () => shiftLoyalty("family", 6) },
      ),
    ],
  }),
  "loaf-women": () => ({
    who: "scribe",
    mood: "pleased",
    text: "You had the weight of a loaf carved on the wall, Pharaoh, and I have something to report. The women who check the bread have finished with the bakers. They’ve moved on to the butchers, and the oil sellers, and yesterday four of them came to my office with a scale and asked to see what a scribe is paid in. I was short by a fifth. I’d been short for nine years.",
    opts: [
      ask(
        "Who’s been keeping your fifth?",
        "It’s the man who has the office next to mine, Pharaoh. The women found him before I’d even sat down. He’s paid it back, and he’s carrying their scales for them now, all over the city, until they say that he can stop.",
        { mood: "pleased", does: () => doDeed("You let the old women weigh everything", { justice: 2 }) },
      ),
      ask(
        "Let them come and weigh the palace.",
        "They’re downstairs already, Pharaoh. I thought that you’d say so. The cook’s locked herself in.",
        {
          mood: "pleased",
          does: () => {
            state.grain += 2;
            doDeed("You had the palace weighed by old women", { justice: 2, truth: 1 });
          },
        },
      ),
    ],
  }),
  "loaf-half": () => ({
    who: "scribe",
    mood: "hurt",
    text: "You said that it was only bread, Pharaoh. The builders have begun to do half a day’s work. They’re very fair about it. They weigh the loaf in the morning, and then they work until the shadow has gone as far as the loaf is worth, and they stop, and sit down. I went to tell them off, and they showed me how it was worked out. I couldn’t find a mistake in it.",
    opts: [
      ask(
        "Then give them a whole loaf, and let’s have a whole day.",
        "I’ll have the weight cut into the wall by tonight, Pharaoh. They told me that they’d finish the day as soon as they saw it. They’d left the ropes where they could pick them up.",
        {
          sub: "Costs 3 grain",
          ok: has("grain", 3),
          mood: "pleased",
          does: () => {
            spend("grain", 3);
            doDeed("You gave the builders a whole loaf", { justice: 2, bread: 1 });
            hearLater("loaf-women", [2, 5]);
          },
        },
      ),
      ask(
        "Half a day’s work earns half a loaf.",
        "That’s just what they’re getting, Pharaoh. I think that you and they are in complete agreement. It’s only the temple that isn’t being built.",
        { mood: "hurt", does: () => cheerEveryone(-3) },
      ),
    ],
  }),
});

// ---- Audiences

onLater({
  "table-door": () => ({
    who: "priest",
    mood: "calm",
    text: "You filled the god’s tables some time ago, Pharaoh, and I’ve gone on standing at the back door when the food goes out. I’ve got to know them. There’s an old woman who always asks what the god left. I tell her that he had the best of it. Last week she brought me a fig and said that it was for him, because he’d been so good about sharing. It’s the only offering all year that anybody gave up something for. I put it in the middle.",
    opts: [
      ask(
        "I’d like to meet her.",
        "She’d be terrified, Pharaoh. Come to the back door one evening, and wear something old, and carry a basket. She’ll tell you that you’re late, and show you where to stand.",
        { mood: "pleased", does: () => hearLater("table-old-woman", [3, 6]) },
      ),
      enough("I’m glad that you put it in the middle."),
    ],
  }),
  "table-old-woman": () => ({
    who: "priest",
    mood: "hurt",
    text: "The old woman who used to come to the back door has died, Pharaoh, the one with the fig. She’d left word with a neighbour that I was to be told. She had nothing at all in the house but a bowl. I’d like to put it on the god’s table, among the gold ones. The younger priests think that it isn’t fitting, and I find that I can’t explain it to them.",
    opts: [
      ask(
        "Put it in the middle, and say that I ordered it.",
        "Thank you, Pharaoh. I’ll say so. I could have ordered it myself, but I’m glad that it’s you.",
        {
          does: () => {
            doDeed("You put a poor woman’s bowl on the god’s table", { gods: 2, mercy: 2 });
            shiftLoyalty("priests", 4);
          },
          unlike: "very harsh, very doubting",
        },
      ),
      ask(
        "The younger ones have a point.",
        "They very often do, Pharaoh. I’ll keep it in my own room, then. I’ll use it.",
        { mood: "hurt", does: () => shiftLoyalty("priests", -2) },
      ),
    ],
  }),
  "pentu-arm": () => ({
    who: "general",
    mood: "calm",
    text: "Do you remember Pentu, Pharaoh, who lent you his arm guard when you came to train with us? The arm went bad, and the doctor’s taken two of the fingers. He can’t draw a bow any more. He’s asked to be sent home, and he’s asked me not to tell you why, because he thinks that you’d be upset. He’s nineteen. I’ve written “tired” on the list.",
    opts: [
      ask(
        "Bring him here. He’ll teach the others.",
        "With eight fingers? I’d have said no, and then I thought about it. He’s the only one of them who’s ever had to learn it twice. I’ll tell him that you need somebody to stop you from holding your breath.",
        {
          mood: "pleased",
          does: () => {
            doDeed("You kept a hurt soldier on to teach", { soldiers: 2, mercy: 2 });
            shiftLoyalty("army", 5);
            hearLater("pentu-teacher", [4, 8]);
          },
          unlike: "very harsh",
        },
      ),
      ask(
        "Send him home, with land of his own.",
        "He’ll have to be told, then. I’ll do it. He’ll try to give you the arm guard. He still thinks that you ought to have it.",
        {
          sub: "Costs 1 gold",
          ok: has("gold", 1),
          does: () => {
            spend("gold", 1);
            doDeed("You gave a hurt soldier land", { soldiers: 2, justice: 1 });
            shiftLoyalty("army", 4);
          },
          unlike: "very grasping",
        },
      ),
      ask(
        "Let him go, and leave it at “tired”.",
        "Yes, Pharaoh. The others know, of course. They packed his things for him.",
        { mood: "hurt", does: () => shiftLoyalty("army", -5) },
      ),
    ],
  }),
  "pentu-teacher": () => ({
    who: "general",
    mood: "pleased",
    text: "I’d like you to come and look at something, Pharaoh, from behind the wall, so that they don’t see you. That’s Pentu, with the stick. He’s got forty of them shooting with two fingers tied down, because he says that if they can do it as he does it, then they’ll be able to do it with anything. They hit the mark nine times out of ten. I tried it this morning, when there was nobody about. I hit a goose.",
    opts: [
      ask(
        "Give him a captain’s rank.",
        "I’d hoped that you’d say so. I’ve got the gold here in my belt. I’ll give it to him in front of the geese.",
        {
          mood: "pleased",
          does: () => {
            state.training = clamp(state.training + 0.12, 0, 1);
            shiftLoyalty("army", 5);
          },
        },
      ),
    ],
  }),
  "grain-asked": () => ({
    who: "governor",
    mood: "calm",
    text: "You asked me for more grain, great lord, and I went round to them for it, house by house. I’ve got a list of what was taken. There’s a woman at Hardai who gave me more than she owed. I told her so, and she said that she knew, and that I should write down the extra under her neighbour’s name, because he hadn’t got any and he was too proud to say so. I’ve been carrying that about with me.",
    opts: [
      ask(
        "Give both of them back what they paid.",
        "I’ll have to say that it was a mistake in the counting, great lord, or neither of them will take it. I’ve never enjoyed getting a sum wrong before.",
        {
          sub: "Costs 1 grain",
          ok: has("grain", 1),
          mood: "pleased",
          does: () => {
            spend("grain", 1);
            shiftLoyalty("gov", 6);
            doDeed("You gave a woman at Hardai her grain back", { justice: 1, bread: 1 });
          },
        },
      ),
      ask(
        "What do they say about me there?",
        "They don’t, great lord, not in front of me. They say, “It’s only for this year,” and then they look at me to see whether I’ll agree.",
        { mood: "hurt", does: () => shiftLoyalty("gov", 1) },
      ),
    ],
  }),
  "sluice-night": () => ({
    who: "governor",
    mood: "afraid",
    text: "I was at Hardai when it happened, great lord. You’d had somebody look at that sluice, and he’d put in two new beams, and on the fourth night of the high water the old one beside them split from top to bottom. We stood there with lamps and watched the new ones bend. They held. There are three villages underneath it, and I don’t believe that anybody in them even woke up.",
    opts: [
      ask(
        "Do they know how near it was?",
        "I thought about telling them, great lord. Then in the morning I walked through, and they were all complaining about the mud, and I didn’t have the heart. I’ve told my wife. I haven’t stopped telling her.",
        {
          does: () => {
            shiftLoyalty("gov", 6);
            hearLater("sluice-goat", [3, 6]);
          },
        },
      ),
      ask(
        "Have every sluice in Egypt looked at.",
        "All of them, great lord? There are more than anybody’s ever counted. I’ll begin by counting them, then. I’ll send you the number, and I’ll put it at the top of the letter.",
        {
          sub: "Costs 2 gold",
          ok: has("gold", 2),
          does: () => {
            spend("gold", 2);
            state.dyke = clamp(state.dyke + 0.2, 0, 1);
            shiftLoyalty("gov", 8);
            hearLater("sluice-goat", [3, 6]);
          },
        },
      ),
    ],
  }),
  "sluice-goat": () => ({
    who: "governor",
    mood: "pleased",
    text: "I’ve got a present for you from Hardai, great lord. They found out about the sluice in the end. My wife told her sister. They’ve had a meeting about how to thank you, and it went on for two nights, and somebody remembered the story of my grandmother on the roof. So I’m afraid that it’s a goat. She’s downstairs, and she’s wearing a hat.",
    opts: [
      ask(
        "Thank them. She’ll live in the garden.",
        "The gardener has already been told, great lord. He’s gone to put a fence round the lettuces. I’ll tell them that she’s been given a post at the palace.",
        { mood: "pleased", does: () => cheerEveryone(2) },
      ),
      ask(
        "Your grandmother would never forgive me.",
        "She’d have forgiven you anything for that sluice, great lord. But she’d have made you keep it downwind.",
        { mood: "pleased", does: () => shiftLoyalty("gov", 3) },
      ),
    ],
  }),
  "weights-found": () =>
    vizier(
      "calm",
      "You asked me to go round the storehouses, my lord, and see that they were fair. I’ve been to thirty-one, and I’ve found one false weight. It was in the first storehouse that I ever had charge of. I went back through my own books, and it was there in my time. I’d been giving short measure for four years, and I was praised for how much I had left over.",
      [
        ask(
          "You didn’t know. Hang the weight up, and go on.",
          "It ought to go over my own door, my lord. That was the rule that I suggested to you. I’ve put up the hook already. My wife hung the washing on it, and then she asked me what it was for, and she’s taken the washing down.",
          {
            does: () => {
              doDeed("You let the vizier hang up his own false weight", { justice: 2, truth: 2 });
              hearLater("weights-door", [3, 7]);
            },
            unlike: "very guarded",
          },
        ),
        ask(
          "Nobody needs to hear about that one.",
          "I’d know it, my lord. But I’ll do as you say. I’ve found that I can’t walk past the bakers’ any more without wondering which of them were children then.",
          {
            mood: "hurt",
            does: () => doDeed("You hid an old false weight", { truth: -2 }),
            unlike: "very open",
          },
        ),
      ],
    ),
  "weights-door": () =>
    vizier(
      "pleased",
      "I’ve still got that false weight over my door, my lord. I’d thought that people would point at it. But a man knocked last month, and put another one into my hand, and said that he’d been looking for somewhere to leave it. I’ve had nine since then, mostly at night. Nobody’s been accused of anything. I’m going to need a second hook.",
      [
        ask(
          "How much grain does that come to?",
          "I worked it out last night, my lord, because I couldn’t help it. It’s about a sack a day, over the whole of Egypt. We’d been taking it from them for longer than either of us has been alive.",
          { does: () => cheerEveryone(3) },
        ),
        enough("Then buy a longer pole."),
      ],
    ),
  "seized-wrong": ({ house }) =>
    vizier(
      "afraid",
      "I’d like to say something about the search that you ordered, my lord, when the floor was taken up " +
        house +
        " and there was nothing under it. People have been taking up their own floors since then, to be able to say that they’ve looked. My neighbour did it. I did it myself, at two in the morning, and I knew perfectly well what was there. Nobody’s asked anybody to supper for a month.",
      [
        ask(
          "I’ll go to supper there myself, tonight.",
          "On that same floor, my lord? I think that’s very wise. I’ll send round to warn them, or they’ll believe that you’ve come to look again. I’d take something with you. I’d take a mat.",
          {
            mood: "pleased",
            does: () => {
              doDeed("You went to supper where you’d taken up the floor", { truth: 2, justice: 1 });
              ["priests", "army", "gov", "family"].forEach((faction) => shiftLoyalty(faction, 4));
            },
            unlike: "very guarded",
          },
        ),
        ask(
          "Good. Then they’re being careful.",
          "They are, my lord. They’re being so careful that nobody tells me anything any more. I used to hear about a thing three days before it happened.",
          {
            mood: "hurt",
            does: () => ["priests", "army", "gov", "family"].forEach((faction) => shiftLoyalty(faction, -2)),
          },
        ),
      ],
    ),
  "seized-right": ({ name }) => ({
    who: "eyes",
    mood: "calm",
    text:
      "I’ve been keeping an eye on the ones who were in it with " +
      name +
      ", Pharaoh, since we took them. One of them wrote to me. He’d like to tell us who else knew about it, and he doesn’t want anything for it. He says that he’s been waiting for somebody to ask him, and that it’s hard to sleep next to a thing like that. I believe him. I’d still have somebody taste the ink.",
    opts: [
      ask(
        "Hear him, and let him go home.",
        "It was only one name more, Pharaoh, and it was a man who’d died in the meantime. I told him so. He put his face in his hands. He’d been afraid of a dead man since the flood.",
        {
          does: () => doDeed("You let one of the plotters go home", { mercy: 2, truth: 1 }),
          unlike: "very harsh",
        },
      ),
      ask(
        "Leave him where he is, and write to nobody.",
        "Yes, Pharaoh. I’ll keep the letter. It isn’t very long, but he’d begun it eleven times. You can see where he scraped it off.",
        { mood: "hurt", does: () => doDeed("You left a plotter’s letter unanswered", { mercy: -1 }) },
      ),
    ],
  }),
  "warned-plotters": ({ name }) => ({
    who: "eyes",
    mood: "calm",
    text:
      "You had me leave something on their table, Pharaoh, so that " +
      name +
      " and the rest would find out that you knew. I left a honey cake. Nobody’s met there since then. But each of them has been to see me, one at a time, after dark, to explain that the others had talked him into it. I’ve had the same story five times, with a different man asleep in the corner.",
    opts: [
      ask(
        "Let them each think that I believed him.",
        "I’ve said so to all five, Pharaoh. They’re so ashamed of one another now that I don’t think that they could plan a picnic.",
        {
          mood: "pleased",
          does: () =>
            ["priests", "army", "gov", "family"].forEach((faction) => {
              state.fac[faction].plot = Math.max(0, state.fac[faction].plot - 10);
            }),
        },
      ),
      ask(
        "Who really began it?",
        "It was the one who hasn’t been to see me, Pharaoh. There were six chairs.",
        { mood: "afraid" },
      ),
    ],
  }),
  "queen-heron": () => ({
    who: "queen",
    mood: "calm",
    text: "You came and sat with me that evening without wanting anything, and I’ve been waiting ever since to see whether you’d do it again. I wasn’t going to say so. I’d decided that if I had to ask then it wouldn’t count. And then I thought, well, that’s a very good way to grow old in separate rooms. So I’m asking.",
    opts: [
      ask(
        "Every tenth evening. I’ll have it written down.",
        "Written down? By a scribe, with the grain and the boats? “Tenth evening, sat.” No, leave it in. I’d like to see the vizier try to move it.",
        {
          mood: "pleased",
          does: () => {
            shiftLoyalty("family", 9);
            hearLater("queen-tenth", [5, 9]);
          },
        },
      ),
      ask("I’m here now.", "So you are. Move up, then. You’ve got ink on your ear.", {
        mood: "pleased",
        does: () => shiftLoyalty("family", 5),
      }),
      ask("There’s been so much to do.", "Yes. There always will be. I only wanted to have said it.", {
        mood: "hurt",
        does: () => shiftLoyalty("family", -4),
      }),
    ],
  }),
  "queen-tenth": () => ({
    who: "queen",
    mood: "pleased",
    text: "Do you know what I found? The vizier’s boy left the day book open, and I read it. “Tenth evening, sat.” There it is, over and over, between the price of rope and who died. You’ve missed only two. And somebody’s been adding to it, very small, in the margin. “Laughed.” “Laughed.” “Rained, stayed late.” “Laughed.” Who do you suppose it is that listens?",
    opts: [
      ask(
        "I think it’s the vizier.",
        "So do I. We mustn’t ever tell him that we know. I’ve half a mind to say something shocking next time, and see how he spells it.",
        { mood: "pleased", does: () => shiftLoyalty("family", 6) },
      ),
      ask(
        "I hope they keep that book for ever.",
        "They’ll dig it up, and they’ll want to know about the rope. But somebody will read the margin. I should think that it would be a woman, on her own, late in the day.",
        { mood: "pleased", does: () => shiftLoyalty("family", 6) },
      ),
    ],
  }),
});

// ---- Nights out in disguise

onLater({
  "night-stool": () => ({
    who: "eyes",
    mood: "calm",
    text: "I was down at that place where you sat, Pharaoh, on the night when you went out and only wanted to sit. They’ve kept your stool. Somebody else tried to use it, and he was told that it belonged to a friend who doesn’t say much. They’ve been wondering what became of you. One of them thinks that you’re in prison, and they’ve been taking up a collection.",
    opts: [
      ask(
        "Tell them that I’m out, and that I’m well.",
        "I’ll say that I heard it from the jailer, Pharaoh. They’ll be delighted. I ought to warn you that they’ve got quite a lot in that jar, and they’ll want you to have it.",
        {
          mood: "pleased",
          does: () => {
            cheerEveryone(2);
            hearLater("night-jar", [2, 5]);
          },
        },
      ),
      ask(
        "What did I do, to be in prison?",
        "Nobody agrees about that, Pharaoh. The baker says that it was debts. The old man by the door says that you’d the look of somebody who’d done one very bad thing a long time ago. He says it kindly.",
        { does: () => hearLater("night-jar", [2, 5]) },
      ),
    ],
  }),
  "night-jar": () => ({
    who: "eyes",
    mood: "pleased",
    text: "I’ve brought you the jar, Pharaoh, from your friends who thought that you were in prison. They wouldn’t take it back. It comes to eleven rings of copper, and a button, and a promise of two days’ work. There’s one who hasn’t anything at all, so he’s put in his good advice, and I’m to tell it to you. It’s “Don’t trust anybody who’s never been tired.”",
    opts: [
      ask(
        "Keep it on my table. I’ll look at it when I’m judging.",
        "I’ll put it next to the ivory one, Pharaoh. Somebody will be sure to ask you what it is, and I’d be interested to know what you’ll say.",
        {
          mood: "pleased",
          does: () => doDeed("You kept a jar of copper on your table", { justice: 1, bread: 1, truth: 1 }),
        },
      ),
      ask(
        "Fill it with gold, and leave it on the stool.",
        "They’ll think that you’ve robbed somebody, Pharaoh. The old man will be so pleased to have been right. I’ll do it before it gets light.",
        {
          sub: "Costs 1 gold",
          ok: has("gold", 1),
          mood: "pleased",
          does: () => {
            spend("gold", 1);
            cheerEveryone(4);
          },
        },
      ),
    ],
  }),
  "night-thief": () => ({
    who: "eyes",
    mood: "calm",
    text: "I’ve found the one who hurt you that night, Pharaoh, for your purse. It took me a while, because he hasn’t spent it. He’s fifteen. He’s been to the harbour every evening since, to ask whether anybody had heard of a stranger who’d died. He thinks that he killed you. I let him go on thinking so until I’d asked you what you’d like.",
    opts: [
      ask(
        "Tell him that the stranger lived.",
        "I told him, Pharaoh, just in passing, as if it were gossip. I’ve seen a good many people cry, and I generally know what it’s for. He gave me the purse, and asked me to get it back to you. There’s nothing missing. He’d put in a coin of his own.",
        {
          does: () => {
            doDeed("You let the boy who stabbed a stranger go", { mercy: 3 });
            hearLater("night-boy", [5, 9]);
          },
          unlike: "harsh",
        },
      ),
      ask(
        "Bring him here, and let him see whom he hurt.",
        "He went quite white, Pharaoh, and then he fell over. He’s sitting up now. He says that you had very bad shoes for a pharaoh, and that he’d never have done it if you’d looked as though you had anybody.",
        {
          does: () => {
            doDeed("You sent for the boy who’d stabbed you", { justice: 1, truth: 2 });
            hearLater("night-boy", [5, 9]);
          },
          unlike: "very guarded",
        },
      ),
      ask(
        "He raised a knife to the pharaoh. You know the law.",
        "Yes, Pharaoh. I do know it. He’ll ask me whether the stranger had a family. He asks everybody.",
        {
          mood: "hurt",
          does: () => doDeed("You had a boy of fifteen put to death", { mercy: -3, justice: 1 }),
          unlike: "gentle",
        },
      ),
    ],
  }),
  "night-boy": () => ({
    who: "eyes",
    mood: "pleased",
    text: "I thought that you might like some news of that boy with the knife, Pharaoh. He walks people home. He began it by himself. Anybody who’s out late by the harbour with no friends finds that there’s a boy a little way behind them, who doesn’t say anything and goes away when they get to their door. He tried to do it to me last night. I let him.",
    opts: [
      ask(
        "Does he want for anything?",
        "He could do with some better shoes, Pharaoh. I noticed them. I can’t think what made me look.",
        {
          sub: "Costs 1 gold",
          ok: has("gold", 1),
          mood: "pleased",
          does: () => {
            spend("gold", 1);
            cheerEveryone(3);
          },
        },
      ),
      enough("Let him be. He’s found his work."),
    ],
  }),
  "night-street": () => ({
    who: "eyes",
    mood: "calm",
    text: "You sent bread to a street once, Pharaoh, after a woman had shouted at you in the dark. I went by there last night. She gives it out herself. She cuts every loaf in two, and half of it goes to the next street, because she’d told you off about them, she says, and then she had nobody to blame but herself. They’re cutting theirs in two as well. I followed it as far as I could. It got quite small.",
    opts: [
      ask(
        "How far does it go?",
        "It gets as far as the tanners, Pharaoh, and then there’s a crust left, and they give it to a dog. He’s the best-known dog in the city.",
        { mood: "pleased", does: () => cheerEveryone(2) },
      ),
      ask(
        "Send enough that nobody needs to cut it.",
        "Every street as far as the tanners, Pharaoh. I’ll see to it. I’ll tell you what, though. I believe that she’ll go on cutting it.",
        {
          sub: "Costs 6 grain",
          ok: has("grain", 6),
          mood: "pleased",
          does: () => {
            spend("grain", 6);
            doDeed("You sent bread as far as the tanners’ street", { bread: 3, justice: 1 });
          },
          unlike: "grasping",
        },
      ),
    ],
  }),
});

// ---- After a plot in one of the cities

const stands = (city) => !state.cities[city].dead && !state.cities[city].held;
const cityMind = (city, change) => (state.cities[city].you = clamp(state.cities[city].you + change, 0, 100));

onLater({
  "plot-mother": ({ city, place, culprit }) =>
    stands(city)
      ? vizier(
          "calm",
          "You had " +
            culprit +
            " tried in front of everybody at " +
            place +
            ", my lord, and you’ll remember that there was a mother who goes to all of the trials. She went to that one. She sat where she always sits. She’s written to me since, and she doesn’t ask for anything. She only says that it was properly done, and that she’d like to visit, and that nobody seems to know who can say yes.",
          [
            ask(
              "I can. Let her go as often as she likes.",
              "I’ll send it with a seal, my lord, so that the guards can’t pretend that they can’t read. She’ll take a cushion with her. She takes one everywhere.",
              {
                mood: "pleased",
                does: () => {
                  doDeed("You let " + culprit + "’s mother visit", { mercy: 1, kin: 2 });
                  cityMind(city, 3);
                  hearLater("plot-lesson", [4, 8], { city, place, culprit });
                },
              },
            ),
            ask(
              "No visits. It was a serious matter.",
              "I’ll tell her so, my lord. I expect that she’ll say that it was properly put.",
              { mood: "hurt", does: () => doDeed("You refused a mother’s visit", { kin: -2, mercy: -1 }) },
            ),
          ],
        )
      : null,
  "plot-lesson": ({ city, place, culprit }) =>
    stands(city)
      ? vizier(
          "calm",
          "There’s been a letter about " +
            culprit +
            ", my lord, from the overseer at the quarry. He says that the prisoners’ food used to go missing on the way there, and that it’s stopped. " +
            culprit +
            " told him which three questions to ask the cook. He’d like to know how a prisoner came to be so good at it. I wrote back that there’s nobody so good at finding a hole as somebody who’s crept through it.",
          [
            ask(
              "Then let " + culprit + " come home, and do that for me.",
              "I’d wondered whether you’d say so, my lord. " +
                place +
                " won’t like it at first. But I’ll send one of those old women with the scales as well, and between the two of them I don’t think that we’ll lose an onion.",
              {
                does: () => {
                  doDeed("You brought " + culprit + " home, to catch thieves", { mercy: 2, justice: 1 });
                  cityMind(city, -2);
                  state.grain += 3;
                },
                sub: "Brings 3 grain",
                unlike: "very harsh",
              },
            ),
            ask(
              "The sentence stands.",
              "Yes, my lord. I’ll tell the overseer that he may go on asking. It isn’t much of a kindness, but I think that it’s nice to be asked.",
            ),
          ],
        )
      : null,
  "plot-byblos": ({ guest, city, place }) =>
    stands(city)
      ? {
          who: guest,
          mood: "afraid",
          text:
            "You sent me out of Egypt, Pharaoh, and told me not to come back, and I know what I’m risking by standing here. I’ve been in Byblos. There are people there who buy what’s stolen from " +
            place +
            ", and they thought that I’d be glad to help them. I listened to all of it. Then I got on a boat. I don’t know why. I think that I’d just never been asked to betray it from outside before.",
          opts: [
            ask(
              "Sit down, and tell me their names.",
              "There are four of them, and one lives in your own harbour. I’ll write them down. My hand’s shaking, so I’ll do it twice. If you’ve got any Egyptian bread, Pharaoh, I’d tell you a good deal more for that.",
              {
                mood: "calm",
                does: () => {
                  doDeed("You listened to somebody whom you’d sent away", { mercy: 2, truth: 1 });
                  state.gold += 2;
                },
                sub: "Brings 2 gold",
                unlike: "very harsh",
              },
            ),
            ask(
              "You were told not to come back.",
              "I was, yes. Then I’ll go. I’ve seen the river. The names are on the bench outside, under a stone. I’d thought that you might say that.",
              {
                mood: "hurt",
                does: () => doDeed("You sent an exile away a second time", { mercy: -2, justice: 1 }),
                unlike: "very gentle",
              },
            ),
          ],
        }
      : null,
  "plot-deal": ({ city, place, culprit }) =>
    stands(city)
      ? vizier(
          "afraid",
          "I’ve had a letter from " +
            place +
            ", my lord, and it isn’t signed. It says that " +
            culprit +
            " works for you now, and that everybody knows what " +
            culprit +
            " did, and that they’d like to be told what the price was. Whoever wrote it has put four gold in with it. They say that if that’s what it costs to be forgiven, then they’d like to pay for the next one in advance.",
          [
            ask(
              "Read out what " + culprit + " did, and what I did.",
              "In " +
                place +
                ", my lord, on the steps? Then I’ll go myself. I’d rather that it was me whom they shouted at. I think that they’ll shout for a while, and then somebody will bring me a chair.",
              {
                does: () => {
                  doDeed("You owned up to a secret deal in " + place, { truth: 3, justice: 2 });
                  cityMind(city, 8);
                },
                unlike: "guarded",
              },
            ),
            ask(
              "Keep the gold, and find who wrote it.",
              "It’s good gold, my lord. As for who wrote it, I’ve compared the hand with every letter that we’ve had from there. It’s nobody’s. They’ve each written one word.",
              {
                mood: "hurt",
                sub: "Brings 4 gold",
                does: () => {
                  state.gold += 4;
                  doDeed("You kept the gold that shamed you", { truth: -2, justice: -2, wealth: 1 });
                  cityMind(city, -10);
                },
                unlike: "open",
              },
            ),
          ],
        )
      : null,
  "plot-sorry": ({ guest, city, place }) =>
    stands(city)
      ? {
          who: guest,
          mood: "calm",
          text:
            "You accused me of something that I hadn’t done, Pharaoh, in " +
            place +
            ", and then you said that you were sorry in front of everybody. I thought that I’d go on being angry. But something odd has happened. They all come to me now when they’ve been accused of anything. I sit with them. I tell them what it’s like the next morning. I’ve had eleven so far, and four of them had really done it.",
          opts: [
            ask(
              "What do you say to those four?",
              "The same as I say to the others, Pharaoh. I say that it’ll be easier once it’s been said aloud. Three of them went straight out and said it. The fourth’s still sitting in my kitchen, and he’s eating me out of house and home.",
              { mood: "pleased", does: () => cityMind(city, 4) },
            ),
            ask(
              "I’d like you to sit with the judges, too.",
              "With them? What for? They’re the ones who are sure of themselves. Oh. I see. Yes, I’d like that, I think.",
              {
                mood: "pleased",
                does: () => {
                  doDeed("You gave the judges somebody who’d been wrongly accused", { justice: 3 });
                  cityMind(city, 6);
                },
              },
            ),
          ],
        }
      : null,
  "plot-watched": ({ guest, city, place }) =>
    stands(city)
      ? {
          who: guest,
          mood: "angry",
          text:
            "You said that you’d be watching me, Pharaoh, so I thought that I’d save you the trouble, and I’ve walked here from " +
            place +
            " to tell you what there was to see. I got up, and I worked, and I went to bed. My daughter was to be married, and they’ve called it off, because nobody wants to be related to somebody who’s being watched. That’s all. I’ve written it out for you, by days.",
          opts: [
            ask(
              "I was wrong. I’ll come to the wedding, and I’ll say so.",
              "You’d have to be loud, Pharaoh. His mother’s deaf. I came here to shout at you, and I’d got a good deal more of it ready. I suppose that I can use it on her.",
              {
                mood: "calm",
                does: () => {
                  doDeed("You put right a wrong accusation at a wedding", { truth: 2, justice: 2, kin: 1 });
                  cityMind(city, 8);
                },
                unlike: "very guarded",
              },
            ),
            ask(
              "Then you’ve nothing to be afraid of.",
              "No, Pharaoh. I haven’t been afraid for some time. I’ll leave you the list.",
              { mood: "hurt", does: () => cityMind(city, -5) },
            ),
          ],
        }
      : null,
  "plot-mended": ({ city, place }) =>
    stands(city)
      ? {
          who: "noble" + city,
          mood: "calm",
          text:
            "You sent gold to " +
            place +
            ", Pharaoh, after what was done to us, and it was given out by hand, as you’d ordered. I’ve brought some of it back. It isn’t ingratitude. There was a widow who counted hers, and said that she’d only lost half as much as that, and she wanted to know whom she should give the rest to. Then they all began to count. I’ve never been so proud of anybody, or so late for supper.",
          opts: [
            ask(
              "Use it to put a good lock on whatever was robbed.",
              "I’ll do that, Pharaoh, and I’ll give her the key. I think that everybody would sleep better.",
              { mood: "pleased", does: () => cityMind(city, 5) },
            ),
            ask(
              "Then spend it on one very good supper for them all.",
              "With tables in the street, Pharaoh? They’ll quarrel about who sits where until it’s dark, and it’ll be wonderful. I’ll keep you a place, in case you’re passing.",
              {
                mood: "pleased",
                does: () => (state.cities[city].folk = clamp(state.cities[city].folk + 8, 0, 100)),
              },
            ),
          ],
        }
      : null,
  "plot-nothing": ({ city, place }) =>
    stands(city)
      ? {
          who: "noble" + city,
          mood: "angry",
          text:
            "We wrote to you from " +
            place +
            ", Pharaoh, before it happened, and again when it had, and we were told that we’d have to live with it. So we have. We’ve got our own watch now, and our own judge, and we’ve put a little by from the taxes to pay them. I thought that I’d better tell you, since you’ll see that it’s missing. They asked me what we’d do if you objected, and I said that I’d never known you to answer.",
          opts: [
            ask(
              "I’m answering now. You were right to be angry.",
              "Well. I’ll have to go home and tell them so, and I don’t think that they’ll believe me. Would you put it in writing? Short, if you can. I’d like to nail it up.",
              {
                mood: "calm",
                does: () => {
                  doDeed("You answered " + place + ", late", { truth: 2, justice: 1 });
                  cityMind(city, 7);
                },
                unlike: "very guarded",
              },
            ),
            ask(
              "You’ll send all of the tax, and you’ll send it now.",
              "You’ll have it, Pharaoh. I’ll bring the watch with me when I bring it. They’d like to see what you look like.",
              {
                mood: "angry",
                sub: "Brings 3 grain",
                does: () => {
                  state.grain += 3;
                  cityMind(city, -10);
                  state.cities[city].bond = clamp(state.cities[city].bond - 8, 0, 100);
                },
              },
            ),
          ],
        }
      : null,
});
