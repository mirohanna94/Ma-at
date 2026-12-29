// What there is to see when the pharaoh goes to look at the later kinds of matter: how the god is carried, the house that
// a husband came home to, and the workshop that somebody ran from. The rest are in looking-text.js, and so is the way it works.

export const PLACES = {
  oracle: {
    t: "I’ll come to your street, and see how the god is carried.",
    who: "vizier",
    arrive: [
      "This is the street, my lord. The god’s in his house at the top of it, and he comes down as far as the well and goes back again. They’ve all gone indoors, and they’re all looking out. I’d say that we have time for two things before the high priest hears that we’re here.",
    ],
    spots: {
      road: {
        t: "Let me walk the way that he was carried.",
        text: {
          did: [
            "It’s a rough road, my lord, but it’s level where {he:caller} was standing. The ovens are just behind there, and there’s a dog that keeps going back to the same patch of earth. {bearer} called it away twice while we were watching.",
          ],
          paid: [
            "It’s quite smooth at the place where the god came forward, my lord, and there’s nothing there to trip on. {bearer} walked along it with me. He didn’t seem to need to be shown where it was.",
          ],
          stumbled: [
            "There’s a loose stone outside the baker’s, my lord, and I turned my own ankle on it. Somebody has scratched a mark on the wall where {caller} stood that day. It’s about one step further on.",
          ],
          told: [
            "It’s an ordinary road, my lord. Somebody has drawn a thief on the wall near {caller}’s door, with a sack. It’s been scrubbed off and drawn again more than once, and the oldest one must have been there long before the festival.",
          ],
        },
      },
      poles: {
        t: "Show me the poles, and let me lift him.",
        text: {
          did: [
            "He’s heavier than he looks, my lord. I had the front corner, and I couldn’t tell whether I was being pushed or doing the pushing. {bearer} says that it’s always like that, and that it’s best not to think about it.",
          ],
          paid: [
            "Whoever has the front left corner steers him, my lord. I tried it. If I leaned at all, the other seven came with me, and they told me afterwards that they’d felt the god move. That’s {bearer}’s corner.",
          ],
          stumbled: [
            "I took {bearer}’s corner, my lord, and he showed me how to stand. He’s limping. I asked him how long he’d been doing that, and he said that it was since the festival, and then he talked about something else.",
          ],
          told: [
            "I had them read out some names to me while we were all under the poles, my lord. When they read out {caller}’s, I felt the other seven take a breath. I don’t think that they knew they’d done it.",
          ],
        },
      },
      home: {
        t: "Let me see where {caller} lives.",
        text: {
          did: [
            "It’s very clean, my lord. There’s a new bolt on the inside of the door, and {he:caller} has moved the bed so that it stands across the only window. I’d do the same, I suppose, if people had been shouting at me in the street.",
          ],
          paid: [
            "There’s a bundle of reeds and a mallet by the door, my lord, such as one uses for a roof. I asked whose roof it had been. {He:caller} said that it was {owner}’s, and that {he:caller}’d been meaning to speak to {him:owner} about it.",
          ],
          stumbled: [
            "There’s hardly anything left in it, my lord. {He:caller} has given nearly everything to the temple, so that the god would stop being angry. {He:caller} asked me whether I thought that a stool would help.",
          ],
          told: [
            "There’s a very small pair of sandals beside the bed, my lord, and nobody in the house to wear them. I didn’t ask. The neighbours told me that {he:caller}’s always walking about at night, and I don’t believe that any of them has been inside.",
          ],
        },
      },
    },
    faced: {
      caller: {
        t: "I’ve been to your street, {caller}. Were you telling me the truth?",
        lying: ["did"],
        breaks: {
          did: [
            "No, my lord. You’ve seen the ovens, then. I’ve sat at my window every night to make sure that nobody was digging. I took it, and he knew that I had, and I’ve called him a liar in three villages.",
          ],
        },
        holds: [
          "I was, my lord. I’m sorry that you’ve had such a walk. I’ve told it in the same way to everybody who has asked me, and I’ll tell it like that until I’m old.",
        ],
        truths: {
          any: [
            "Yes, my lord. Did you hear what they call me? You’re the first person who’s come down that street since the festival and looked at me while you were talking.",
          ],
        },
      },
      owner: {
        t: "I’ve had the poles on my shoulder, {owner}. How did you ask him?",
        lying: ["paid"],
        breaks: {
          paid: [
            "Then you’ll have felt how easy it is, my lord. I took {bearer} a goose. {caller} had asked me for what I owed, and I hadn’t got it. I’ve lain awake thinking of what the god must have thought, being walked about like that.",
          ],
        },
        holds: [
          "In the usual way, my lord, with everybody listening. I read out the names, and he came forward. If the bearers have been talking, then I’d like to be told what they said.",
        ],
        truths: {
          any: [
            "I read him the names, my lord, and I took care to read them all in the same voice. I was hoping that he’d stand still. Then I could have told myself that it was only lost.",
          ],
        },
      },
    },
  },

  nobles: {
    t: "I’ll go down and see the boats that you both came in.",
    who: "vizier",
    arrive: [
      "These are the boats, my lord, and I think that we’ve surprised them. They’re the two largest on the quay. I can keep the servants talking for long enough for you to look at two things, and after that somebody’s bound to offer us wine.",
    ],
    spots: {
      chest: {
        t: "Let me see what {other} has brought.",
        text: {
          caller: [
            "There’s a box here with a lock on it, my lord, and the steward says that he doesn’t know what’s in it. I asked whether it was papers. He said that it couldn’t be, because of the mice, and then he looked as if he wished that he hadn’t.",
          ],
          other: [
            "It’s mostly gifts, my lord, with a list. There’s something here for {caller}’s daughter. It’s a pair of earrings, and it’s been packed by somebody who was fond of her.",
          ],
          both: [
            "There are some reed pens, my lord, and a cake of ink, and several pages that somebody has begun and thrown away. The writing gets better as they go on.",
          ],
          plot: [
            "There’s very little here, my lord, for somebody who’s come so far to win a {estate}. There isn’t one paper about it. They’ve packed for one night, and they haven’t packed anything heavy.",
          ],
        },
      },
      rowers: {
        t: "Ask the rowers what they think of it all.",
        text: {
          caller: [
            "{caller}’s rowers say that the girl came home with one bag, my lord, and that nobody has dared to sing on the boat since then. {other}’s rowers wouldn’t talk to me at all.",
          ],
          other: [
            "They were all at the wedding, my lord, on both sides. {other}’s rowers did the speech for me, with the arms. {caller}’s rowers laughed, and then remembered whose rowers they were.",
          ],
          both: [
            "They’ve got money on it, my lord, both crews. They’re not betting on who’s right. They’re betting on which of the two contracts you’ll notice first.",
          ],
          plot: [
            "They’re all eating out of one pot, my lord, both crews. I said that I’d expected them to be throwing things at each other. One of them began to laugh, and another one trod on his foot.",
          ],
        },
      },
      ropes: {
        t: "Look at how the boats are tied up.",
        text: {
          plot: [
            "They’re tied with one loop each, my lord, and the oars have been left lying ready. The other boats on this quay have been put to bed for the night. These two look as though they’d like to leave in a hurry.",
          ],
          any: [
            "They’re moored at opposite ends of the quay, my lord, and each of them has put a man to watch the other. They’ve been here for two days. I’d say that they were tied up by people who meant to stay until they’d won.",
          ],
        },
      },
    },
    faced: {
      other: {
        t: "I’ve been aboard your boat, {other}. Is there something that you’d like to add?",
        lying: ["caller", "both", "plot"],
        breaks: {
          caller: [
            "You’ve seen the box, then, Pharaoh. The contract’s in it. It says that the {estate} goes home with the bride. I couldn’t bring myself to burn it, and I couldn’t bring myself to show it to you.",
          ],
          both: [
            "I should have thrown those pages into the river, Pharaoh. Yes, it’s a false one. I wrote it out nine times before it looked old enough.",
          ],
          plot: [
            "I told {him:caller} that we ought to have brought some papers. ... There’s no {estate}, Pharaoh, or there is, but nobody’s fighting over it. I’d like to sit down now, and I’d like your men to take their hands off me.",
          ],
        },
        holds: [
          "Only that I’d have had it swept, Pharaoh, if I’d known. I’ve told you what I came to tell you. I hope that they offered you some wine.",
        ],
        truths: {
          any: [
            "There was a present in there for {caller}’s daughter, Pharaoh. I’d be glad if you didn’t mention it. She was the best thing that ever came with a {estate}.",
          ],
        },
      },
    },
  },

  husband: {
    t: "I’ll come and see this {house} for myself.",
    who: "vizier",
    arrive: [
      "Here’s the {house}, my lord. {second} is in front of it, with a net in his lap that he hasn’t touched since we turned the corner. If we both go in there’ll be no room to turn round, so I’d choose two things to look at.",
    ],
    spots: {
      door: {
        t: "Let {caller} walk up to the house while I watch.",
        text: {
          himself: [
            "He stooped as he went in, my lord, and there’s nothing there to stoop for. I looked at the wall afterwards. There used to be a beam across that doorway, and somebody has taken it out and filled in the holes.",
          ],
          stranger: [
            "He walked straight up to it, my lord, and he told us where everything was. The fig tree’s at the back, as he said. You can see it from the road. He put his hand out for the latch on the wrong side.",
          ],
          forgotten: [
            "He stood at the gate for a while, my lord, and then he asked whether this was the right one. He said that it had been white. {second} painted it, two summers ago.",
          ],
          friend: [
            "He knew where everything was, my lord, but he counted under his breath as he went. Four steps, and then the bench. He touched the bench as if he’d heard a good deal about it.",
          ],
        },
      },
      chest: {
        t: "{wife}, is there anything of his that you’ve kept?",
        text: {
          himself: [
            "She showed me an empty chest, my lord, and told me that she’d given it all away long ago. The bottom of it was damp. There was a man’s belt drying on the roof, and it had been washed so hard that it had lost its colour.",
          ],
          stranger: [
            "She keeps a pair of his sandals, my lord, wrapped in linen. I held one of them against that man’s foot. It was too short by the width of three fingers. Feet do spread, I believe, if one walks far enough.",
          ],
          forgotten: [
            "She has a reed mat that he made for her, my lord. She said that she’d kept it because it was a good mat. Then she said that she’d been trying all night to think of what he’d looked like when he was making it.",
          ],
          friend: [
            "There’s one letter, my lord, and it’s been folded so often that it’s come apart. It’s nearly all about somebody whom he shared a blanket with. She let me read it. She asked whether I thought that the friend had come home.",
          ],
        },
      },
      lane: {
        t: "Ask the oldest person in the lane.",
        text: {
          himself: [
            "There’s an old man on the corner who can’t see, my lord. He heard {caller} go by, and he said good evening to him by name. Then he told me that he’d been mistaken. {wife} had been to see him that morning, with a cake.",
          ],
          stranger: [
            "There’s an old man on the corner who can’t see, my lord. He says that a stranger with a pleasant voice sat with him for a whole day, not long ago, and asked him about everybody who’d ever lived here. He’d enjoyed it very much.",
          ],
          forgotten: [
            "There’s an old man on the corner who can’t see, my lord. He says that he went to the wedding, and that the bride and the groom were so shy that they each ate with their backs to the other.",
          ],
          friend: [
            "There’s an old man on the corner who can’t see, my lord. He says that somebody has been standing in the lane at night, for three nights, and sighing. He asked him what the matter was. He was told that it was a message.",
          ],
        },
      },
    },
    faced: {
      wife: {
        t: "I’ve been in your house, {wife}. Is he a stranger to you?",
        lying: ["himself"],
        breaks: {
          himself: [
            "He hung his cloak on the nail, my lord, while you were all looking at the chest. He didn’t even think about it. He’s {caller}. He’s my husband, and I’ve told you to your face that he wasn’t.",
          ],
        },
        holds: [
          "He is, my lord. I can’t help what he knows about my house, because people will talk to anybody. I’ve buried {caller} once already, and I’d ask you not to make me dig him up.",
        ],
        truths: {
          forgotten: [
            "I don’t know, my lord. When you were all in there I tried to see him at the table, as he must have been, and I couldn’t do it. I’m so sorry. If he’s who he says he is, then he ought to have had a better wife than that.",
          ],
          any: [
            "I never saw him before this week, my lord. I’d know. But he looked at that house as if he wished that it were his, and I find that I can’t be as angry with him as I was.",
          ],
        },
      },
      caller: {
        t: "I’ve been to the house, {caller}. Is that your real name?",
        lying: ["stranger", "friend"],
        breaks: {
          stranger: [
            "No, my lord. You were watching me with the latch. I heard about him in a beer house. There was a dead man that nobody had told her was dead, and a house with a fig tree, and I was cold.",
          ],
          friend: [
            "No, my lord. It was his. I’ve been hearing about that bench for years, and I sat down on it and thought that he ought to have been the one. He’s dead. He asked me to tell her, and I couldn’t make my mouth do it.",
          ],
        },
        holds: [
          "It’s the only one that I’ve got, my lord. A house looks different after so long. I expect that I look different to the house.",
        ],
        truths: {
          any: [
            "It is, my lord. I’d thought that everything would be smaller than I remembered, as people say it is. It was all just the same size, and there was somebody else’s net on the floor.",
          ],
        },
      },
    },
  },

  runaway: {
    t: "I’ll go and see this {place}.",
    who: "vizier",
    arrive: [
      "This is the {place}, my lord. They all stood up when we came in, and none of them has sat down again, so I don’t think we ought to stay for long. We could look at two things, and then let them get on.",
    ],
    spots: {
      room: {
        t: "Let me see where they work.",
        text: {
          beaten: [
            "It’s clean, my lord, and it’s very quiet. There’s a stick on a nail beside the door. I picked it up to see what it was for, and all of them stopped what they were doing. The handle is worn smooth.",
          ],
          love: [
            "It’s hot, my lord, but it’s well kept. There’s a line of marks on the wall by {runner}’s place, four of them, and then somebody has rubbed them out. I asked what they’d been counting, and I was told that {he:runner} had wanted some days off.",
          ],
          stole: [
            "It’s a cheerful place, my lord. {caller} showed us everything, and even let me lean on the shelves. One of them moved when I leaned on it. {friend} asked me very quickly whether I’d like some water.",
          ],
          saw: [
            "It’s a busy place, my lord, and they have a great deal of water in it. There are nine full tubs by the back door. I asked what they were for, and {caller} told me that it was for washing. I didn’t like to ask what.",
          ],
        },
      },
      beds: {
        t: "Let me see where {runner} slept.",
        text: {
          beaten: [
            "{He:runner} slept against the wall furthest from the door, my lord, behind two jars. There’s a cloth there with some old blood on it. Everybody told me that people cut their hands in this work, and I’m sure that they do.",
          ],
          love: [
            "There’s a clean robe there, my lord, folded up and ready, and a honey cake in a leaf. It’s gone hard now. {He:runner} must have been saving it for somebody, and then gone off without it.",
          ],
          stole: [
            "{He:runner} had left {his:runner} blanket behind, my lord, and {his:runner} cup. But there’s mortar under the edge of the mat, as though somebody had shaken it out of a sleeve. The walls in that room haven’t been mended for years.",
          ],
          saw: [
            "There’s a new pair of sandals under the mat, my lord, much too good for that house, and {he:runner} had never worn them. I asked who’d given them to {him:runner}. Nobody would say, and {caller} said that {he:caller} couldn’t remember.",
          ],
        },
      },
      others: {
        t: "Ask the others what happened that night.",
        text: {
          beaten: [
            "They all told me that {runner} was happy here, my lord. They told me so one after another, in the same words, and each of them looked at {caller} when they’d finished.",
          ],
          love: [
            "They told me that a boat came in that evening, my lord, and that the boatman asked for {runner}. After that {he:runner} went and sat in the yard. One of them had taken {him:runner} {his:runner} supper, and {he:runner} hadn’t touched it.",
          ],
          stole: [
            "They told me that {he:runner} had been in very good spirits, my lord, and had gone round and wished every one of them good night. They’d thought that it was sweet of {him:runner}. {friend} was the only one who didn’t say anything.",
          ],
          saw: [
            "They told me that they’d slept soundly, my lord, and heard nothing. I hadn’t yet asked them whether they’d heard anything. One of them began to say something about a cart, and then trod on her own foot.",
          ],
        },
      },
    },
    faced: {
      runner: {
        t: "I’ve seen where you slept, {runner}. Did you take anything with you?",
        lying: ["stole"],
        breaks: {
          stole: [
            "You found the shelf, then, my lord. I did take it. It was all {his:caller} silver, and {he:caller}’d shown me how to do my work with {his:caller} own hands. It’s under some rocks, and I can take you to it.",
          ],
        },
        holds: [
          "Only what I had on, my lord. It wasn’t much of a robe, and I didn’t think that anybody would miss it. I’m sorry if they’ve told you something different.",
        ],
        truths: {
          any: [
            "No, my lord. I even left my cup behind, and it was a good cup. I didn’t want {him:caller} to be able to say afterwards that I’d taken something.",
          ],
        },
      },
      caller: {
        t: "I’ve walked through your {place}, {caller}. Did you give {him:runner} a reason to run?",
        lying: ["beaten", "saw"],
        breaks: {
          beaten: [
            "You had it in your hand, my lord. I saw you look at the handle. I’ve never once thought about how it came to be so smooth. Yes, I gave {him:runner} a reason. I gave {him:runner} one nearly every week.",
          ],
          saw: [
            "You saw the tubs, my lord. We wash off the temple’s marks in them. {runner} came down one night for some water, and stood there with {his:runner} cup, and I knew that it was finished. I only meant to frighten {him:runner}.",
          ],
        },
        holds: [
          "I gave {him:runner} a bed, my lord, and meat at the festivals, and a trade. If young people need no better reason than that to climb over a wall, then I don’t know what any of us can do.",
        ],
        truths: {
          love: [
            "I’ve been asking myself, my lord. {He:runner} wanted four days, and I told {him:runner} that there was too much to do. I never asked what they were for. I saw the honey cake when you did.",
          ],
          any: [
            "I don’t believe so, my lord. I’ve been over and over it. If I did, then I wish that {he:runner}’d tell me, because the rest of them have to live with me as well.",
          ],
        },
      },
    },
  },
};
