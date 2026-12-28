// Somebody has died, and one child has been left nothing. There may be a good reason.
import { nature } from "./asking.js";
import { draw, stranger } from "./tools.js";

const ESTATES = [
  { estate: "house", detail: "It has two rooms and a good roof, and I helped to build the second room" },
  {
    estate: "vineyard",
    detail:
      "The wine from it is so sour that nobody else would want it, but I learned to walk between those rows",
  },
  {
    estate: "bronze bowl",
    detail:
      "She used to hold it up so that we could see our faces in it, and she told us that we were both beautiful",
  },
  { estate: "herd of goats", detail: "There are only nine of them, but I gave every one of them its name" },
  { estate: "oven", detail: "The whole street bakes in it, so whoever has it is never alone" },
  {
    estate: "fishing boat",
    detail: "It leaks on one side, and I’m the only one of us who knows where to sit",
  },
];

export const will = {
  id: "will",
  weight: 3,
  title: "A mother who left somebody out",

  make() {
    return {
      truth: { neglected: 4, lied: 3, forged: 2, proud: 3 },
      people: {
        left: { ...stranger("Left out of a will"), ...nature() },
        heir: { ...stranger("Was left everything"), ...nature() },
        witness: stranger("Lived next door to their mother", { old: 1 }),
      },
      parts: { ...draw("will.estates", ESTATES) },
    };
  },

  open: {
    who: "left",
    mood: "hurt",
    text: [
      "My mother died at the end of the harvest, my lord. She had a will written, and she left the {estate} to {heir} and left me out. It doesn’t only leave me out. It says my name, and then it says that I’m to have nothing. {Detail}. I’d like to understand it, and nobody will explain it to me.",
      "There were two of us, Pharaoh, and my mother has left the {estate} to {heir}. {Detail}. I’m not a poor person, and I could live without it. But it was read out in front of all our neighbours, and I had to stand there and hear it.",
    ],
  },

  asks: {
    hear: {
      t: "{heir}, do you know why she did it?",
      who: "heir",
      mood: { neglected: "angry", lied: "hurt", forged: "afraid", proud: "calm" },
      text: {
        neglected: [
          "She was ill for two years, my lord. I washed her, and turned her, and sat up with her when she couldn’t breathe. In all that time {left} sent a melon. Ask {him:left} which room our mother was in at the end, because I don’t believe that {he:left} knows.",
        ],
        lied: [
          "She thought that {left} had forgotten her, my lord. She used to ask me every evening whether anybody had come. I told her what I told her. I was very tired by then, and I’ve gone over it many times since.",
        ],
        forged: [
          "She wanted me to have it, my lord. She said so more than once. She couldn’t write, of course, and so she needed somebody to write it down for her, and it was done in rather a hurry, since we didn’t know how long she had.",
        ],
        proud: [
          "{left} told her to, my lord. They’d had a quarrel, and {he:left} said that {he:left} wanted nothing of hers and never would. I think that anybody else would have waited a week and forgotten it. But my mother was just the same as {he:left} is.",
        ],
      },
    },
    when: {
      t: "{left}, when did you last see her?",
      who: "left",
      mood: "hurt",
      text: {
        neglected: [
          "I was going to go at the feast, my lord, and then I was going to go after the harvest. It’s only half a day’s walk. I’d heard that she was ill. I suppose that I thought that it would be the kind of illness that one gets better from.",
        ],
        lied: [
          "I went every week, my lord, and every week {heir} met me at the door and told me that she was asleep. I left things for her. I could hear her coughing from the lane, so I knew that she wasn’t asleep, and I thought that she didn’t want to see me.",
        ],
        forged: [
          "I was with her four days before she died, my lord, and she held my hand, and we talked about the {estate}. She said that we were to have it between us, and that we weren’t to fight over it. She never said anything about a will.",
        ],
        proud: [
          "We’d had words, my lord. I said some things about the {estate} that I didn’t mean, and I believe that I told her where she could put it. That was in the spring. I kept thinking that she’d send for me, and I expect that she was thinking that I’d come.",
        ],
      },
    },
    street: {
      t: "Ask the person who lived beside her.",
      who: "witness",
      shows: ["neglected", "lied", "proud"],
      text: {
        neglected: [
          "It was {heir} who carried the water, my lord, every morning, whatever the weather. I don’t want to say anything against {left}, who was a sweet child. But I took in the bread for that house for two years, and I never had to bake for a visitor.",
        ],
        lied: [
          "{left} came every week, my lord, with something in a cloth, and stood at that door and was sent away. I asked {heir} about it once, and {he:heir} told me that it was what their mother wanted. Then I’d go in to sit with her, and she’d ask me whether {left} was dead.",
        ],
        forged: [
          "They say that I was a witness to it, my lord, and I’ve seen my mark on it. I don’t remember making it. I do remember that she died on a feast day, and that we were all called in to hear the will read two days after it, and that the ink came off on my thumb.",
        ],
        proud: [
          "The whole street heard that quarrel, my lord. {left} shouted that {he:left} didn’t want a thing from her, and she shouted back that {he:left} would get exactly that. She cried about it afterwards in my kitchen, and she made me promise not to tell {him:left}.",
        ],
      },
    },
    scribe: {
      t: "Have the scribes look at the will itself.",
      who: "scribe",
      shows: ["forged"],
      when: ({ hear }) => hear,
      text: {
        forged: [
          "I’ve looked at it closely, Pharaoh. There are five witnesses, and all five of their marks were made by the same hand, which grew tired towards the bottom. I compared it with a list in {heir}’s own writing. They make the same mistake in the word for “mother”.",
        ],
        any: [
          "It’s a good will, Pharaoh. It was written by the village scribe, who knows his trade, and there are five witnesses to it, each with a different hand. Whatever the reason for it was, this is what she asked him to write.",
        ],
      },
    },
    last: {
      t: "Is there anything that you’d like to say to each other?",
      who: "heir",
      mood: { proud: "calm", any: "hurt" },
      when: ({ known }) => known,
      text: {
        neglected: [
          "I didn’t do it for the {estate}, {left}. I’d have given you half of it, if you’d come even once and sat with her so that I could sleep. I don’t know what I’d do now. I’m too angry to know.",
        ],
        lied: [
          "I told her that you never came. I’d been alone with it for so long, and you’d arrive in clean clothes with your bit of cake, and she’d have been so happy to see you. I couldn’t bear it. I thought that I’d tell her the truth before the end, and then it was the end.",
        ],
        forged: [
          "She’d left nothing written at all, {left}. I was afraid that you’d make me sell it. I sat down that night and wrote what I thought she ought to have said, and I put your name in it because I was frightened of you. I’m sorry. I can’t think of anything else to say.",
        ],
        proud: [
          "I offered you half of it on the day of the funeral, {left}, and you threw a sandal at me. I’ve still got the sandal. You can have it back, and half of the {estate} with it, if you’ll only stop being so like her.",
        ],
      },
    },
  },

  oaths: {
    heir: {
      when: ({ hear }) => hear,
      lies: ["lied", "forged"],
      claim: "the will is our mother’s own, and that I’ve kept nothing back about it",
      punishedBy: ["turned", "split"],
      owns: {
        lied: "It’s her will, but she only made it because of me. {left} came to the house every week, and I sent {him:left} away from the door, and I told her that nobody had been.",
        forged:
          "She never made a will. I wrote it myself, on the night after she died, and I put the neighbours’ marks on it because I was afraid that there’d be a quarrel.",
      },
    },
  },

  judge: {
    unsure: [
      "The will says what it says, my lord, and it’s an old right that a mother may leave her things as she pleases. But they’ve come to you because they’d like it to be looked at by somebody who isn’t in the family.",
    ],
    neglected: [
      "She had her reasons, my lord, and we’ve heard them. {heir} did the work of two people for two years.",
    ],
    lied: [
      "Their mother died believing something that wasn’t so, my lord, and she wrote her will because of it. {heir} knows that better than anybody.",
    ],
    forged: [
      "The will is false, my lord. There’s a punishment for that, although I can’t remember when it was last asked for between a brother or sister and their own kin.",
    ],
    proud: [
      "They’ve both told you the same story, my lord, which I must say is unusual. Neither of them seems to know how to stop.",
    ],
  },

  advice: {
    unsure: {
      kind: [
        "street",
        "I’d ask the neighbours. A family can keep a thing from a judge, but I’ve never known one to keep it from the house next door.",
      ],
      harsh: [
        "stands",
        "She was their mother, and it was hers to leave. If you begin undoing wills because somebody’s feelings are hurt, you’ll never do anything else.",
      ],
      sly: [
        "comfort",
        "Let the will stand, and give the other one a little gold. You’ll have pleased two people for the price of one.",
      ],
    },
    neglected: {
      kind: [
        "stands",
        "I’m sorry for {left}, but it would be a cruel thing to take half of it from the one who stayed.",
      ],
      harsh: ["stands", "Two years, and half a day’s walk away. The will stands, and I’d tell {left} why."],
      sly: [
        "stands",
        "Let it stand. Everybody with an ailing mother will hear of it, and they’ll look after them better, and it hasn’t cost you anything.",
      ],
    },
    lied: {
      kind: [
        "split",
        "Give them half each, because it’s what she’d have written if she’d known. I’d be gentle with {heir}. I think that {he:heir}’s being punished already.",
      ],
      harsh: [
        "turned",
        "{heir} let a dying woman think that her child had forgotten her. I’d give the whole of it to {left}.",
      ],
      sly: [
        "split",
        "Half each. If you take it all away from {heir}, nobody will ever own up to anything in front of you again.",
      ],
    },
    forged: {
      kind: [
        "split",
        "She’d told {left} that they were to have it between them. So do that, and let them find their own way after it.",
      ],
      harsh: ["turned", "It was forged, in a dead woman’s name. {heir} should have none of it."],
      sly: [
        "split",
        "Divide it, and keep the false will somewhere safe. {heir} writes a very convincing hand, and you may want something written one day.",
      ],
    },
    proud: {
      kind: [
        "split",
        "Half each, and don’t let them argue. They only need somebody to tell them to do what they both want.",
      ],
      harsh: [
        "stands",
        "{left} said that {he:left} didn’t want it. People should learn to mean what they say to their mothers.",
      ],
      sly: [
        "split",
        "Split it. They’ll do it themselves in a month if you don’t, and then nobody will thank you for it.",
      ],
    },
  },

  ways: {
    stands: {
      t: "It was hers to give, and the will stands.",
      style: "harsh",
      did: "You let a mother’s will stand",
      tags: { old: 1, justice: 1, kin: -1 },
      reply: {
        who: "left",
        mood: "hurt",
        text: [
          "Then I’ll accept it, my lord. I’d like to ask for a copy of it, if that’s allowed. It isn’t kind, but it’s the last thing that she ever said about me, and I’d like to have it.",
        ],
      },
    },
    split: {
      t: "You’ll each have half.",
      style: "fair",
      did: "You split a mother’s {estate} between her children",
      tags: { kin: 2, old: -1 },
      reply: {
        who: "left",
        mood: "pleased",
        text: [
          "Thank you, my lord. We’ll have to work out how one divides such a thing, and I expect that we’ll shout about it. But we always shouted. It’s been so quiet since she died.",
        ],
      },
    },
    comfort: {
      t: "The will stands, but {left} will have something from me.",
      style: "kind",
      cost: { gold: 1 },
      did: "You gave {left} what {his:left} mother hadn’t",
      tags: { mercy: 2, kin: 1 },
      reply: {
        who: "left",
        mood: "calm",
        text: [
          "You’re very generous, my lord, and it’s worth more than the {estate} is. I hope that you won’t think me ungrateful if I say that I’d hoped for something that you haven’t got to give.",
        ],
      },
    },
    turned: {
      t: "All of it goes to {left}.",
      when: ({ known }, truth) => !known || ["lied", "forged"].includes(truth),
      did: "You gave the {estate} to {left}, and nothing to {heir}",
      tags: { justice: 2, mercy: -1, truth: 1 },
      reply: {
        who: "heir",
        mood: "hurt",
        text: [
          "I won’t ask you to change it, my lord. I’d only like to go back once and fetch her cup. I was the one who held it for her, and nobody else would know which one it was.",
        ],
      },
    },
  },

  reports: {
    stands: [
      "I read the will aloud to both of them again, Pharaoh, and I told {left} that it must stand. {He:left} asked me to read the last line a second time. I wished then that I’d let you do it.",
    ],
    split: [
      "I’ve divided the {estate} between the two of them, Pharaoh. Each of them has told me in private that the other had the better half, so I think that it must have been fairly done.",
    ],
    comfort: [
      "I let the will stand, Pharaoh, and I gave {left} a little gold from the household, so that {he:left} wouldn’t have to go home with nothing in {his:left} hands.",
    ],
  },

  echoes: {
    stands: {
      neglected: {
        months: [3, 9],
        who: "left",
        mood: "calm",
        text: "You let my mother’s will stand, my lord. I was angry with you for a while. Then I went out to her tomb, and I took a melon, and I sat there and told her where I’d been for those two years. I’d thought that it would take me all day, and I’d finished before noon.",
      },
      lied: {
        months: [2, 7],
        who: "heir",
        mood: "hurt",
        text: "You said that our mother’s will should stand, my lord, and so I have the {estate}, and I can’t bear to go near it. I told her that {left} never came to see her. {He:left} came every week. She died without knowing it. I don’t know who else I can say this to.",
        opts: [
          {
            t: "Say it to {left}.",
            did: "You made {heir} own up to {left}",
            tags: { truth: 3, kin: 1 },
            text: "I knew that you’d say so. I’ve walked to the end of {his:left} street a good many times. I’ll go the whole way today, my lord, before I can think about it.",
          },
          {
            t: "Give {left} the {estate}, and don’t say why.",
            did: "You told {heir} to keep a secret, and give up the {estate}",
            tags: { mercy: 1, truth: -2 },
            text: "{He:left}’ll want to know the reason, my lord. I could say that it’s too much for me to look after. {He:left} might even thank me for it, and I think that would be the worst of all.",
          },
        ],
      },
      forged: {
        months: [3, 9],
        who: "scribe",
        text: "Four more wills have reached us from that street, Pharaoh, where a mother left a child out and you let it stand. I’ve laid all five of them side by side. They were all written by the same person, and {heir} has inherited something in every one.",
      },
      proud: {
        months: [2, 7],
        who: "vizier",
        text: "You’ll remember {left} and {heir}, my lord, and their mother’s {estate}. They’ve moved in together, so that they can both look after it. As far as I can learn, neither of them has apologised. One of them made soup, and the other one ate it.",
      },
    },
    split: {
      neglected: {
        months: [2, 7],
        who: "heir",
        mood: "angry",
        text: "You gave {left} half of our mother’s {estate}, my lord, and {he:left} has sold it. It took {him:left} a week. I’m not here to ask you for anything. I nursed her for two years, and I thought that you ought to know what became of it.",
      },
      lied: {
        months: [3, 9],
        who: "vizier",
        mood: "pleased",
        text: "I passed the two who shared their mother’s {estate}, my lord, standing in the middle of the road and weeping, so that all the carts had to go round them. {heir} had told {left} something. I couldn’t tell you what it was, but they went home together.",
      },
      forged: {
        months: [3, 9],
        who: "left",
        mood: "pleased",
        text: "We’ve found something that our mother really did have written, my lord. It was folded up in the lid of a jar. It says that the {estate} is for the two of us, and that we aren’t to fight, and that somebody must feed the cat. We’d forgotten the cat, but the neighbour has it.",
      },
      proud: {
        months: [2, 7],
        who: "vizier",
        text: "{left} won’t accept the half that you gave {him:left}, my lord. {He:left} says that {he:left}’s nobody’s beggar. I’m told, though, that {he:left} goes to look at it every evening, and that {heir} has begun to leave a stool out for {him:left}.",
      },
    },
    comfort: {
      neglected: {
        months: [3, 9],
        who: "vizier",
        text: "There are eleven people outside who’ve been left out of wills, my lord. They’ve heard that you make it good to them in gold. One of them has brought the mother along with him, and she says that she isn’t dead, but that she’d like to know how much it comes to.",
      },
      any: {
        months: [3, 9],
        who: "left",
        mood: "pleased",
        text: "I used your gold for my mother’s tomb, my lord. I had a door painted on the wall for her, so that she can go in and out. She’d have told me that it was a waste of good money. I could hear her saying it the whole time that they were working.",
      },
    },
    turned: {
      neglected: {
        months: [2, 7],
        who: "witness",
        mood: "hurt",
        text: "I lived next door to {left} and {heir}’s mother, my lord. It was {heir} who carried her and washed her for two years, and you’ve given it all to the one who never came. I’m not asking for anything. I only wanted you to have heard it from somebody who saw it.",
        opts: [
          {
            t: "Then I was wrong. It goes back to {heir}.",
            did: "You gave {heir} back what {his:heir} mother had left {him:heir}",
            tags: { justice: 2, truth: 1, kin: 1 },
            text: "I’ll go to the brickyard and tell {him:heir}, my lord. I’ve been taking {him:heir} soup there. I know which hut it is.",
          },
          {
            t: "Somebody should have told me then.",
            did: "You wouldn’t change your mind about a mother’s {estate}",
            tags: { justice: -2 },
            text: "Yes, my lord, somebody should have. I was outside in the yard the whole day, and I kept thinking that I’d be called.",
          },
        ],
      },
      any: {
        months: [3, 8],
        who: "left",
        mood: "hurt",
        text: "You gave me all of our mother’s {estate}, my lord, and I wanted it very much until I had it. {heir} lives in one room at the brickyard now. I’ve been thinking that I might go and ask {him:heir} to come home, and I wondered whether you’d mind it.",
        opts: [
          {
            t: "It’s yours. Do as you like with it.",
            did: "You let {left} forgive {heir}",
            tags: { kin: 2, mercy: 1 },
            text: "Then I’ll go today, my lord. I won’t say that I’ve forgiven {him:heir}, because I haven’t yet. I’ll say that there’s too much sweeping for one.",
          },
          {
            t: "I judged it as I did for a reason.",
            did: "You kept {left} from forgiving {heir}",
            tags: { justice: 1, kin: -2 },
            text: "Yes, my lord. I know that you did, and I know what the reason was. I’ll leave it as it is.",
          },
        ],
      },
    },
    left: {
      any: {
        months: [1, 4],
        who: "vizier",
        text: "Those two with their mother’s will grew tired of waiting for you, my lord, and they’ve settled it by themselves. {left} has the {estate}, and {heir} has a black eye. I’ve had it written down as finished, unless you’d like me to open it again.",
      },
    },
  },
};
