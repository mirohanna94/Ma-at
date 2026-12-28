// What the pharaoh finds by going to look: at the store, the lane, the boat, the mother's house. There's time for two of
// the three things. Each find fits what is true, and none of them says so outright.
//
// `faced` is what people say when they're told that the pharaoh has been to look. `lying` lists the truths in which they
// have something to hide: `breaks` is said by those who can't keep it up, and `holds` by those who can.

export const BACK = "I’ve seen enough. We’ll go back.";

import { PLACES } from "./looking-places.js";

export const LOOKS = {
  ...PLACES,

  thief: {
    t: "I’ll go and look at {store} for myself.",
    who: "vizier",
    arrive: [
      "This is it, my lord. They’ve all found something to sweep since they saw you coming. We’ve a little time before they’ll want us back, so you could look at two things properly, but I don’t think that you could look at three.",
    ],
    spots: {
      door: {
        t: "Show me the door, and how it’s fastened.",
        text: {
          greedy: [
            "Somebody has rubbed grease along the hinge, my lord, so that it won’t squeak. And the plaster’s worn beside it, just at the height where a person would rest a heavy basket while they pulled the door shut.",
          ],
          hungry: [
            "The knot has been tied again by somebody careful, my lord. There’s a bunch of herbs hanging on the inside, to keep the mice away, and nobody here can tell me who put it there. I’ve never known a thief to trouble about the mice.",
          ],
          framed: [
            "There isn’t a scratch on it, my lord. Whoever has been coming in had the key, and took the time to lock up again afterwards. I’ve asked how many keys there are, and there’s only the one that {caller} carries.",
          ],
          other: [
            "Two people have stood here in the mud, my lord. One went in and came out again with something heavy, because the prints are deeper going away. The other came running from the lane, and stopped at the door, and turned back.",
          ],
          any: [
            "It’s an ordinary door, my lord, and it sticks. I had to put my shoulder to it, and they heard me on the other side of the yard. If anybody had been coming here at night, I think that the whole street would have known.",
          ],
        },
      },
      shelves: {
        t: "Show me the shelves.",
        text: {
          greedy: [
            "They look full from here, my lord. But if you put your hand past the front row, there’s nothing behind it. Somebody has moved everything forward, so that it would look right to anybody who only opened the door.",
          ],
          hungry: [
            "What’s gone is from the back, my lord, where it’s oldest, and it’s only ever a little from each place. Somebody has taken the worst of it, and has left you the best.",
          ],
          framed: [
            "I have {caller}’s list here, my lord. The numbers for this month are at the bottom, with the loss already taken away, and the ink’s quite dry. The count isn’t until tomorrow. I don’t know how one writes down a loss before one has found it.",
          ],
          other: [
            "Some of it’s gone, my lord, but look at the corner. Somebody has begun to put it back, a little at a time, and has put it on the wrong shelf. I don’t think that whoever it was had much light.",
          ],
          miscount: [
            "They’re full, my lord, as far as I can see. I did notice that there are two measures hanging from the same nail. One of them’s the old size and one of them’s the new, and you’d have to hold them side by side to tell.",
          ],
          spite: [
            "They’re full, my lord, and nobody has touched them for a long while. I could write my name in the dust. I have, in fact, and now I’m sorry that I did it with everybody watching.",
          ],
        },
      },
      street: {
        t: "Ask whoever lives beside it.",
        text: {
          greedy: [
            "The woman next door says that a boat comes on the night before the market, my lord. She says that it sits high in the water when it comes, and low when it goes. She thought that it belonged to you.",
          ],
          hungry: [
            "The woman next door says that she hasn’t seen anything, my lord, and she said it before I’d asked her. Then she asked me what’s done to a person who takes food if they don’t eat it themselves.",
          ],
          framed: [
            "The woman next door sees a lamp in there on some nights, my lord. She’d always taken it for {caller}, working late. She told me how much she admired {him:caller} for it.",
          ],
          other: [
            "The woman next door was woken by two people whispering, my lord, and one of them kept saying “put it back”. She threw a shoe at them. She’d like to know whether she can have the shoe back.",
          ],
          miscount: [
            "The woman next door has seen nobody at night, my lord. She’s worried about {caller}, though, who walked into her goat last week and begged its pardon.",
          ],
          spite: [
            "The woman next door has seen nobody at night, my lord. It’s the mornings that she complains about. She says that {caller} has something to say to {accused} at every sunrise, and that it’s never good morning.",
          ],
        },
      },
    },
    faced: {
      accused: {
        t: "I’ve been to {store}, {accused}. Is there anything that you’d like to tell me?",
        lying: ["greedy", "hungry"],
        breaks: {
          greedy: [
            "You went there yourself, my lord? Then you’ve seen it. I hadn’t thought that you’d go yourself. I sold it to a man with a boat. I’d got so used to being careful that I think I’m almost glad to stop.",
          ],
          hungry: ["You went there yourself, my lord? Then I needn’t go on. I took it. {Use}."],
        },
        holds: [
          "Only that it’s a store, my lord, and a good many of us go in and out of it. If you found something there, I’d like to be told what it was. If you didn’t, then I don’t know what I’m being asked.",
        ],
        truths: {
          other: [
            "If you’ve been there, my lord, then you’ve seen that somebody has been trying to put it right. I’d ask you to think about that. I won’t say any more, because it isn’t about me.",
          ],
          any: [
            "I’m glad that you went, my lord. I sweep it every evening, and I’d hoped that somebody would notice that some day, although I hadn’t thought of it being you, and not like this.",
          ],
        },
      },
      caller: {
        t: "I’ve been to {store}, {caller}. Tell me again what you told me.",
        lying: ["framed", "spite"],
        breaks: {
          framed: [
            "I didn’t think that you’d go, my lord. Pharaohs don’t. I had an answer ready for the counting, and one for the neighbours, and I never thought that I’d need one for you standing in there with a lamp. It was me. {accused} had nothing to do with it.",
          ],
          spite: [
            "I didn’t think that you’d go, my lord. Nothing’s missing from there, and I knew it when I came. {admits}",
          ],
        },
        holds: [
          "I’ll tell it as often as you want it, my lord. It’s going, and {accused} is in there more than anybody. I can’t help what it looked like today. They’d all heard that you were coming, and they’d had time to tidy.",
        ],
        truths: {
          miscount: [
            "I told you what’s on my list, my lord, and I’ll tell you again, if somebody will bring the lamp a little nearer. The marks are clear enough. It’s only that they move about.",
          ],
          any: [
            "I told you that it’s going, my lord, and that I thought it was {accused}. You’ve seen the place now. If you saw something there that I’ve missed in twenty years, I’d be ashamed, but I’d want to know it.",
          ],
        },
      },
    },
  },

  quarrel: {
    t: "I’ll come to your lane, and look at this {thing} myself.",
    who: "vizier",
    arrive: [
      "This is the lane, my lord, and I think that everybody who lives in it is standing behind us. The {thing} is over there. If we stay until dark, we’ll be asked to supper by both of them, so I’d suggest that you look at two things and no more.",
    ],
    spots: {
      thing: {
        t: "Let me see it up close.",
        text: {
          caller: [
            "{other} has tied a new cord round it, my lord, with a mark on it that says whose it is. The cord can’t be more than a week old. I don’t know why anybody would need to label a thing that they’d always owned.",
          ],
          other: [
            "{other}’s mark is on it, my lord, and it’s worn nearly smooth. Whoever put that there did it years ago, and in the open, where all the neighbours would have seen it.",
          ],
          both: [
            "There are two marks on it, my lord, side by side, and I’d say that they were made on the same day. Somebody has drawn a ring round the pair of them.",
          ],
          nobody: [
            "There’s a mark on it, my lord, but it isn’t {caller}’s and it isn’t {other}’s. Somebody has been trying to get rid of it, and has given up halfway.",
          ],
        },
      },
      yards: {
        t: "Let me see where they both live.",
        text: {
          caller: [
            "There’s a place at {caller}’s where the {thing} was kept, my lord. You can see it from the way that the ground is worn. Nothing else has been put there since, and somebody has kept it swept.",
          ],
          other: [
            "There are four old barley jars behind {caller}’s house, my lord, and they have {other}’s seal on them. I asked {caller} what they’d been for, and {he:caller} began to tell me about the roof.",
          ],
          both: [
            "There used to be a gate between the two yards, my lord. Somebody has filled it in with bricks. The step’s still there, and it’s worn right down in the middle, so it must have been used every day.",
          ],
          nobody: [
            "There’s an empty house across the lane with its door hanging open, my lord. I asked whose it had been, and nobody seemed to hear me. They both went past it looking at the ground.",
          ],
        },
      },
      children: {
        t: "Ask the children. They always know.",
        text: {
          caller: [
            "They told me that it’s {caller}’s {thing}, my lord, and that it lives at {other}’s. They couldn’t see why I found that strange.",
          ],
          other: [
            "They told me that it’s {other}’s, my lord. They have a game in which one of them is {caller}, and stands at the wall, and sighs.",
          ],
          both: [
            "They told me that {caller} and {other} used to sing together at the festival, my lord, and that you could hear them from the river. They said it wasn’t good singing, but that they miss it.",
          ],
          nobody: [
            "They call it the old man’s {thing}, my lord. I asked them which old man, and then somebody’s mother called them all indoors, although it isn’t nearly time for supper.",
          ],
        },
      },
    },
    faced: {
      other: {
        t: "I’ve walked down your lane, {other}. Do you still say that it’s yours?",
        lying: ["caller", "nobody"],
        breaks: {
          caller: [
            "Not now that you’ve stood in it, my lord. It’s {hers:caller}. It’s been mine for so long in every way but that one. I’d hoped that {he:caller} would die first, and I’m ashamed that I ever thought it.",
          ],
          nobody: [
            "You saw his house, then, my lord. I walk past that door every day, and I always think that he’s going to ask me for it. It was old Khuy’s. We both know that it was.",
          ],
        },
        holds: [
          "I do, my lord. I’ve kept it and mended it, and I’d know it anywhere. I can’t answer for what people in the lane may have said to you, because they’ve known {caller} for longer than they’ve known me.",
        ],
        truths: {
          both: [
            "A half of it, my lord. That’s all that I ever said to {him:caller}. It was {he:caller} who began to say “mine”, and after that I began to say it too.",
          ],
          any: [
            "I do, my lord. I’m pleased that you came. I’ve asked {caller} to walk across and look at the mark on it with me, and in six years {he:caller} has never been able to find the time.",
          ],
        },
      },
      caller: {
        t: "I’ve walked down your lane, {caller}. Is there something that you left out?",
        lying: ["other", "nobody"],
        breaks: {
          other: [
            "There’s the barley, my lord. {other} gave us four jars of it for the {thing}, in a year when we’d have starved. I left it out because I knew what you’d say if I put it in.",
          ],
          nobody: [
            "I left out Khuy, my lord. It was his. I thought that if I said it was mine often enough in front of you, then you’d write it down, and it would be true.",
          ],
        },
        holds: [
          "I don’t believe so, my lord. I told you that it was mine and how I came to have it. If somebody has told you something else, then I’d ask you how much they owe to {other}.",
        ],
        truths: {
          both: [
            "I may have left out that we were friends, my lord. I didn’t think that it had anything to do with the law. It’s all bricked up now, as you’ll have seen.",
          ],
          any: [
            "Only that I still sweep the place where it used to be, my lord. I didn’t want to say that in front of everybody. My family laughs at me for it.",
          ],
        },
      },
    },
  },

  short: {
    t: "I’ll go down to the quay, and look at this boat.",
    who: "vizier",
    arrive: [
      "That’s {captain}’s boat, my lord, the third along. The crew have all stood up, and I think that one of them is holding his breath. They want to move her before the wind drops, so you’ll have time to look into two things, and not much more.",
    ],
    spots: {
      deck: {
        t: "I’d like to see the boat itself.",
        text: {
          measure: [
            "She’s dry, my lord, and she’s well kept, and there’s nowhere to hide so much as a melon. I got down on my knees and looked. If anything left this boat on the way, I can’t find the place that it left from.",
          ],
          crew: [
            "There’s a cooking pot on the deck that you could bathe in, my lord, and it’s been scraped so clean that it shines. I found nine bowls, and there wasn’t a grain left in any of them.",
          ],
          captain: [
            "Some of the boards in the deck are newer than the rest, my lord, and when I walked across them they sounded hollow. {captain} asked me to be careful of my foot. I hadn’t said that there was anything wrong with it.",
          ],
          sender: [
            "There’s a row of scratches beside the mast, my lord, one for each sack as it came aboard. {captain} has scratched something after the last one. It says “light”, and it’s been underlined.",
          ],
        },
      },
      sacks: {
        t: "Show me the sacks.",
        text: {
          measure: [
            "They’re full to the neck, my lord, and all of the knots are by the same hand. If you’d shown them to me without telling me anything, I’d have said that nobody had opened a single one of them.",
          ],
          crew: [
            "There are some empty ones, my lord. Nobody has tried to hide them. They’ve been washed, and folded, and tied up with a cord, and they were lying on the top of the pile, where I’d be sure to see them.",
          ],
          captain: [
            "Some of these knots were tied on land, my lord, and some of them are sailors’ knots. I had one of our own boatmen look at them. He agreed with me, and then he asked me not to say that he had.",
          ],
          sender: [
            "All of the knots are {sender}’s, my lord, and nobody has touched them. But look, I can put my whole hand in above the {load} before I feel anything. Somebody filled these who was hoping that nobody would.",
          ],
        },
      },
      boatmen: {
        t: "Ask the other boatmen what they think.",
        text: {
          measure: [
            "Two of the other captains came in short this year as well, my lord. They’ve decided that it’s our quay that’s unlucky. One of them showed me a charm that he’s bought against it.",
          ],
          crew: [
            "They say that nobody could get anything to eat at Asyut this month, my lord. One of them gave the youngest of {captain}’s crew a fish this morning, and he says that the boy didn’t wait for it to be cooked.",
          ],
          captain: [
            "They all went quiet, my lord. Then one of them asked whether {captain} had paid off that debt yet, and I said, which debt? He remembered then that he had to go and see about a rope.",
          ],
          sender: [
            "None of them likes loading at that place, my lord. One of them told me that he always sits down on a sack before he puts his mark to anything. He says that you can feel an honest one.",
          ],
        },
      },
    },
    faced: {
      captain: {
        t: "I’ve been aboard your boat, {captain}. What will you tell me now?",
        lying: ["captain"],
        breaks: {
          captain: [
            "You walked on the new boards, my lord. I could hear it from the quay, and I knew then that you’d found it. I’ve been selling the {load}, a little on every journey, for two years.",
          ],
        },
        holds: [
          "The same as before, my lord. She’s an old boat, and she’s been mended in a good many places, and I couldn’t tell you what each board was for. I’d be glad to have you aboard again when there’s somebody to hold the plank.",
        ],
        truths: {
          crew: [
            "That it was my order, my lord, and none of theirs. You’ll have seen the pot. I’d ask you to put down whatever you decide against my name, and to let the nine of them go home.",
          ],
          sender: [
            "I’d ask you whether you put your hand into the sacks, my lord. I’ve been waiting for somebody to do that ever since I tied up here. I didn’t like to suggest it, because it isn’t for me to tell your vizier how to count.",
          ],
          any: [
            "That I’m sorry about the state of the ropes, my lord. I’d have had them coiled if I’d known. I can’t tell you any more about the {load}, because I still don’t understand it myself.",
          ],
        },
      },
    },
  },

  will: {
    t: "I’ll go to the house where she lived.",
    who: "vizier",
    arrive: [
      "This was her house, my lord. {left} hasn’t been inside since the funeral, and is waiting in the lane. It’s small, and I don’t like to go through a dead woman’s things for longer than we must. Let’s look at two things, and then leave it as it was.",
    ],
    spots: {
      room: {
        t: "Let me see the room that she died in.",
        text: {
          neglected: [
            "There’s a mat on the floor beside her bed, my lord, and it’s worn through in the shape of one person. Somebody slept there for a very long time. There’s only the one mat.",
          ],
          lied: [
            "Her bed has been turned so that she could see the lane, my lord. She must have heard everybody who came to the door, and what they were told. I tried it. If the shutter’s closed, you can hear that there’s a voice, but not whose it is.",
          ],
          forged: [
            "There’s ink on the floor under the window, my lord, and it still comes off on one’s finger. I was told that she couldn’t write. And the lamp has been burned right down to the bottom, as if somebody had sat up all night with it.",
          ],
          proud: [
            "There’s a single sandal on the shelf, my lord, beside the little gods, as though it were one of them. I picked it up, and {heir} asked me very politely to put it back.",
          ],
        },
      },
      kitchen: {
        t: "Let me see the kitchen.",
        text: {
          neglected: [
            "There are more medicine jars than I could count, my lord, and I looked at the marks on them. {heir} paid for every one. Somebody has written down on the wall what she ate each day, and it goes back for two years.",
          ],
          lied: [
            "I found something behind the flour, my lord. There’s a whole row of little cakes, all gone hard, and each of them is wrapped in its own cloth. I counted more than fifty. I don’t think that anybody had told her that they’d come.",
          ],
          forged: [
            "Her seal’s still in its box, my lord, and there’s dust on the lid. The last thing that she put it to was a receipt for some onions, and that was in the spring. I’d have thought that she’d use it for a will.",
          ],
          proud: [
            "There’s a bowl at the front of the shelf with {left}’s name on it, my lord, and it’s the only one without any dust. {heir} says that she washed it every week, and told everybody that she was only making room.",
          ],
        },
      },
      scribe: {
        t: "Find whoever writes things down in this village.",
        text: {
          neglected: [
            "He wrote it for her last year, my lord, and he says that she knew her own mind. She told him to be quick about it, because she could feel herself beginning to be sorry.",
          ],
          lied: [
            "He wrote it for her a month before she died, my lord. He says that she stopped him twice, and asked him to listen, because she thought that somebody had come to the door.",
          ],
          forged: [
            "He was at his daughter’s wedding that week, my lord, two villages away. He says that he’d never heard that there was a will. He seemed a little hurt that nobody had asked him.",
          ],
          proud: [
            "He says that she came back to him three times to have it changed, my lord. Each time she sat down, and drank some water, and said that it could wait until {left} had apologised, and went home again.",
          ],
        },
      },
    },
    faced: {
      heir: {
        t: "I’ve been to her house, {heir}. Is there something that I ought to know?",
        lying: ["lied", "forged"],
        breaks: {
          lied: [
            "You found the cakes, my lord. I couldn’t eat them, and I couldn’t throw them away. {left} brought one every week, and I took it at the door and said that she was asleep. She used to ask me who it had been, and I’d say that it was nobody.",
          ],
          forged: [
            "I scrubbed that floor for a whole morning, my lord, and it only made it worse. I wrote it. There never was a will. She’d told us that we were to share it, and I didn’t believe that we could.",
          ],
        },
        holds: [
          "I don’t think so, my lord. It’s as she left it. If you moved anything, I’d ask you to tell me where it was, because I still go in every evening to see that it’s all in its place.",
        ],
        truths: {
          proud: [
            "You’ve seen the sandal, then, my lord. I had no right to keep it on her shelf, but it’s the only thing that {left} has given anybody in this family since the spring.",
          ],
          any: [
            "Only that I’ve never slept so badly as I have since I could sleep all night, my lord. I still wake up when she would have called me. I don’t suppose that’s any use to you.",
          ],
        },
      },
      left: {
        t: "I’ve been to her house, {left}. Do you want to know what I saw?",
        lying: [],
        truths: {
          neglected: [
            "Was there a mat, my lord? I heard that {heir} slept on the floor. I asked what it was like, at the funeral, and nobody would tell me, and I thought that they were being unkind. I think now that they were being kind.",
          ],
          lied: [
            "Did you see whether she ate them, my lord? The cakes. She taught me how to make them. I never knew whether they were any good, because nobody ever said.",
          ],
          proud: [
            "If it’s about my bowl, my lord, then I’d rather not know. I’ve told everybody that she’d thrown it out. I’ve been telling them so since the spring, and I’ve been quite angry with her about it.",
          ],
          any: [
            "I’d like to, my lord. I only went in for the funeral, and {heir} stood beside me the whole time and kept moving so that I couldn’t see the window. I thought that {he:heir} was going to be ill.",
          ],
        },
      },
    },
  },

  favour: {
    t: "Take {him:relation} to {place} for a morning. I’ll watch.",
    who: "eyes",
    arrive: [
      "We can stand here behind the pillar, Pharaoh, and {he:relation} won’t see us. I’ve told them at {place} to behave as usual. We’ve time to try {him:relation} with two things before {he:relation} begins to wonder why everybody’s being so quiet.",
    ],
    spots: {
      carry: {
        t: "Give {him:relation} something heavy to carry.",
        text: {
          useless: [
            "{He:relation} got as far as the first step, Pharaoh, and put it down to get {his:relation} breath back. There was a cat on the step. That was some time ago now, and I believe that the cat has fallen asleep.",
          ],
          gifted: [
            "{He:relation} asked where it was going before {he:relation} picked it up, Pharaoh, and then took it through the kitchen, which none of us had thought of. It’s half the distance. They’re all going that way now.",
          ],
          unwilling: [
            "{He:relation} carried it very carefully to the right place, Pharaoh, and then stood looking out of the window at the river until somebody spoke to {him:relation}. I’ve seen oxen look at a gate like that.",
          ],
          planted: [
            "{He:relation} carried it without any trouble, Pharaoh, and came back by the passage that goes past your own rooms. It’s a good deal longer. {He:relation} stopped there to fasten a sandal, and I noticed that it was already fastened.",
          ],
        },
      },
      letters: {
        t: "Leave {him:relation} alone in a room with some letters.",
        text: {
          useless: ["{He:relation} has made a sort of pillow out of them, Pharaoh."],
          gifted: [
            "{He:relation} began by not touching them, Pharaoh, and then saw that they were out of order, and I don’t think that {he:relation} could bear it. They’re in order now. {He:relation} has gone very pale, and is trying to remember how they were before.",
          ],
          unwilling: [
            "{He:relation} hasn’t looked at the letters at all, Pharaoh. {He:relation} has undone the string that they were tied with, and has made it into a very small basket.",
          ],
          planted: [
            "{He:relation} hasn’t laid a finger on them, Pharaoh. But {he:relation} told you that {he:relation} couldn’t read, and I’ve been watching {his:relation} eyes. They go from the right to the left, and then they go down a little, and then they go back to the right.",
          ],
        },
      },
      others: {
        t: "Let {him:relation} talk to the people who work there.",
        text: {
          useless: [
            "They’re all laughing, Pharaoh. {He:relation} knows the names of everybody’s children already. Nobody has done any work since {he:relation} sat down, and I’ve been here for a long time, and I’d quite like to go over there myself.",
          ],
          gifted: [
            "{He:relation} asked each of them what it was that they hated doing most, Pharaoh, and it turned out that two of them would sooner have each other’s work. They’ve changed places. I don’t think that they’ve noticed who did it.",
          ],
          unwilling: [
            "{He:relation} asked the doorkeeper who’d made his basket, Pharaoh, and they talked about the handle for as long as it takes to eat a meal. Then {he:relation} seemed to remember where {he:relation} was, and stopped smiling.",
          ],
          planted: [
            "{He:relation} asks very good questions, Pharaoh. In one morning {he:relation} has found out who brings your supper, and who came to see you yesterday, and which of them stayed late. And nobody seems to have noticed that {he:relation} was asking.",
          ],
        },
      },
    },
    faced: {
      relation: {
        t: "I’ve been watching you, {relation}. Why are you really here?",
        lying: ["planted"],
        breaks: {
          planted: [
            "I was told that you’d never look at me twice, Pharaoh. I’m to write down who comes to see you, and send it to {official} by the evening boat. I didn’t want to do it. I was asked by somebody who has fed me since I was a child.",
          ],
        },
        holds: [
          "To work, Pharaoh, and to be a credit to my family. I hope that I didn’t do anything wrong this morning. I did look about me a little, but I’d never been in a palace before, and I wanted to remember it.",
        ],
        truths: {
          unwilling: [
            "Because my family got up early to wash my best clothes, Pharaoh, and they were all so happy. I didn’t know how to tell them. I’d have told you, but you hadn’t asked me, and I thought that you must have been so busy.",
          ],
          useless: [
            "I’ve sometimes asked myself that, Pharaoh. I think that they wanted me out of the house. I did enjoy this morning, though, and I hope that you did.",
          ],
          any: [
            "You saw the letters, then, Pharaoh. I’m so sorry. I can put them back as they were, if you’ll give me a moment, because I’ve remembered nearly all of it. I came because I’d like to be somewhere where that’s of use to somebody.",
          ],
        },
      },
    },
  },
};
