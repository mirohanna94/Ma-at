// Two great houses and one piece of land. They're nobles, so when the pharaoh asks for a night to think, they can be
// offered a place in the palace (src/evening/guests.js). To a pharaoh who is known for that, two nobles may come who
// have no quarrel at all.
import { guestsCouldBePlotters } from "../evening/hosting.js";
import { pick } from "../rules/random.js";
import { nature } from "./asking.js";
import { draw, stranger } from "./tools.js";

const ESTATES = [
  {
    estate: "vineyard",
    detail:
      "My grandmother chose the slope for it, and the oldest vines are the ones that she carried there herself",
  },
  {
    estate: "date grove",
    detail:
      "There are two hundred trees in it, and I was made to learn the name of the man who’d planted each row",
  },
  {
    estate: "cattle pasture",
    detail:
      "It’s the only grass for a day’s walk that stays green until the flood, and my herd was born on it",
  },
  {
    estate: "river island",
    detail:
      "The river gives it back to us a little smaller every year, and we’ve paid for the banks to be mended every time",
  },
  {
    estate: "stretch of canal",
    detail: "My father had it dug, and he’s buried where he can see it",
  },
];

const HOUSES = [
  "Head of an old house in the Delta",
  "Head of a great house in the south",
  "Holds land near Asyut",
];

// Nobles come to court in their wigs and good linen.
function noble(r) {
  const person = { ...stranger(r), ...nature() };
  return {
    ...person,
    look: { ...person.look, hat: person.f ? "girl" : "wig", robe: "#f3ead3", bare: 0 },
  };
}

export const nobles = {
  id: "nobles",
  weight: 4,
  courtOnly: 1,
  noble: 1, // they can be invited to stay
  title: "Two great houses, about a {estate}",

  make() {
    const first = pick(HOUSES);
    return {
      truth: { caller: 3, other: 3, both: 2, plot: guestsCouldBePlotters() },
      people: {
        caller: noble(first),
        other: noble(pick(HOUSES.filter((house) => house !== first))),
        clerk: stranger("Wrote the marriage contract", { old: 1, f: 0 }),
      },
      parts: { ...draw("nobles.estates", ESTATES) },
    };
  },

  open: {
    who: "caller",
    mood: "angry",
    text: [
      "My daughter was married into {other}’s house, Pharaoh, and a {estate} went with the marriage. The marriage ended two years ago. My daughter came home to me, and the {estate} didn’t. {Detail}. I’ve written to {other} eleven times, and I’ve had one answer, and it was about the weather.",
      "I wouldn’t have troubled you with this, Pharaoh, if it could have been settled between the two of us. My house and {other}’s were joined by a marriage, and now they aren’t, and {he:other} is still sitting on my {estate}. {Detail}. My people and {his:other} have begun to carry sticks when they go out there.",
    ],
  },

  asks: {
    hear: {
      t: "{other}, why have you kept it?",
      who: "other",
      mood: { caller: "angry", other: "angry", both: "angry", plot: "angry" },
      text: {
        caller: [
          "I’ve kept it because it’s been cared for, Pharaoh, which it never was before. I may have been told at the time that it was only for as long as they were married. There was a great deal of wine at that wedding, and I was told all kinds of things.",
        ],
        other: [
          "I’ve kept it because it was given to us, Pharaoh, and not lent. {caller} stood up at the wedding and said so, and {he:caller} was very pleased with how it sounded. A gift doesn’t come home again because the bride does.",
        ],
        both: [
          "I have it in writing that it’s ours, Pharaoh, and {caller} has it in writing that it isn’t. I can only tell you that mine is the right one. I’d rather that you didn’t hold the two of them next to each other.",
        ],
        plot: [
          "I’ve kept it because it’s mine, Pharaoh, and {caller} is a liar, and {he:caller} knows it. We haven’t shared a table for two years. I’d go on, but I think that you’ve had a long day, and I’d be quite content to finish this in the morning.",
        ],
      },
    },
    wedding: {
      t: "{caller}, what was said at the wedding?",
      who: "caller",
      mood: { other: "afraid", both: "afraid", any: "calm" },
      text: {
        caller: [
          "I said that the {estate} would be theirs for as long as they shared a roof, Pharaoh. I chose the words with some care, because I’d met the bridegroom. {other} was sitting beside me, and {he:other} nodded.",
        ],
        other: [
          "I made a speech, Pharaoh. One does. I may have said something generous towards the end of it, and people clapped. I wouldn’t call that a contract, and I’d hoped that everybody had forgotten it.",
        ],
        both: [
          "It was all put in writing afterwards, Pharaoh, so I don’t see that it matters what was said. I have the writing here. I’d ask you to be careful with it, because the ink comes off.",
        ],
        plot: [
          "It was a very fine wedding, Pharaoh. There was an ox, I think, or perhaps two of them. I’m afraid that I don’t remember what was said, and I doubt whether {other} does either. It was all such a long time ago.",
        ],
      },
    },
    daughter: {
      t: "And what does your daughter say about it?",
      who: "caller",
      mood: { any: "hurt" },
      text: {
        caller: [
          "She says that I should let them have it, Pharaoh, if it means that she never has to hear his name again. She’s kinder than I am. I’d like her to have something to live on when I’m gone.",
        ],
        other: [
          "She says that I gave it to them, Pharaoh. She says that it was the only part of the wedding she enjoyed. I didn’t bring her with me.",
        ],
        both: [
          "She says that {other} and I ought to have married each other, Pharaoh, since we’re so much alike. I’ve asked her not to say it again.",
        ],
        plot: [
          "My daughter, Pharaoh? Yes. She’s very sad about it. She cries, as girls do. {other}, you’ve seen her more lately than I have. ... I mean to say that {he:other} used to see her, when she lived there.",
        ],
      },
    },
    clerk: {
      t: "Who wrote the contract? Bring him in.",
      who: "clerk",
      shows: ["caller", "other", "both"],
      mood: { both: "afraid", plot: "afraid", any: "calm" },
      text: {
        caller: [
          "I wrote it, Pharaoh, and I remember it, because {caller} made me read it back three times. It says that the {estate} goes with the marriage and comes home with the bride. {other} has the only copy. {He:other} told me last year that the mice had got at it.",
        ],
        other: [
          "I wrote it, Pharaoh. I’d already written that it was to be a loan, and then {caller} made {his:caller} speech, and told me in front of the whole table to cross that out and put “for ever”. I have the page here. You can see the crossing out.",
        ],
        both: [
          "I wrote one contract, Pharaoh, and I’ve now been shown two, and neither of them is in my hand. Mine only said that the two houses would share the {estate} and look after it. I suppose that neither of them liked it.",
        ],
        plot: [
          "I’m told that I wrote it, Pharaoh, and I’m sure that I did, if they both say so. I write a great many. I’d have to look at it again, and I haven’t got it with me, and I was only sent for this morning. Might I sit down?",
        ],
      },
    },
    field: {
      t: "I’ll send a man out to this {estate}. Come back to me in a month.",
      when: ({ known, clerk }) => clerk && !known,
      text: [
        "I’ll send somebody who can’t be bought, Pharaoh, which means that I’ll send my sister’s boy. Both houses can go home in the meantime. I’ll have it written that nobody is to set foot on the {estate} until he’s back.",
      ],
      back: {
        who: "vizier",
        shows: true,
        mood: { plot: "afraid", any: "calm" },
        text: {
          any: [
            "You sent a man to look at the {estate}, my lord, and he’s back, and he has the sunburn to show for it.",
          ],
          plot: [
            "You sent a man to look at the {estate}, my lord, and there’s nobody quarrelling over it. The herdsmen there laughed at him. {caller}’s people and {other}’s had been hunting together that same week, and {caller} has never had a daughter. I don’t know what they came to your palace for, but it wasn’t this.",
          ],
        },
      },
    },
    last: {
      t: "Now that I’ve heard all that, what do you say, {other}?",
      who: "other",
      when: ({ known }) => known,
      mood: { other: "calm", plot: "afraid", any: "hurt" },
      text: {
        caller: [
          "I say that the mice were very thorough, Pharaoh. I’d got used to walking there in the evenings. I’ll go on being sorry about it for a good while, but I won’t say that it’s mine again.",
        ],
        other: [
          "I’d have given it back if {he:caller} had asked me for it, Pharaoh. {He:caller} never asked. {He:caller} wrote to tell me that I was a thief, and then I found that I couldn’t.",
        ],
        both: [
          "I say that {his:caller} is a worse forgery than mine, Pharaoh. I had it done properly. ... I can hear how that sounds, now that I’ve said it.",
        ],
        plot: [
          "I say that somebody has been telling you stories, Pharaoh. If two friends make up a quarrel for the pleasure of seeing your palace, I don’t believe that there’s a law against it. May we go now?",
        ],
      },
    },
  },

  oaths: {
    other: {
      when: ({ hear }) => hear,
      lies: ["caller", "both", "plot"],
      claim: "the {estate} came to my house honestly, and that I’m here for no other reason",
      punishedBy: ["otherPays", "seizeOther"],
      owns: {
        caller:
          "It was only for as long as they were married. I knew it then and I know it now, and there never were any mice.",
        both: "The contract that I showed you is a false one. I had it made in Memphis, by a man who does them for half the Delta.",
        plot: "There isn’t any quarrel. {caller} and I grew up in the same house. We were told that you give your guests a bed under your own roof, and we were told which door is yours.",
      },
    },
    caller: {
      when: ({ oaths = {} }) => oaths.other && oaths.other.sworn,
      lies: ["other", "both", "plot"],
      claim: "I never gave the {estate} away, and that I’m here for no other reason",
      punishedBy: ["callerPays", "seizeCaller"],
      owns: {
        other:
          "I did give it. I said “for ever”, and everybody clapped, and I’ve regretted it since breakfast the next day.",
        both: "I had the contract written again after the marriage ended. It says what the first one should have said.",
        plot: "I’ve never had a daughter, and {other} is the oldest friend that I have. It was never about a {estate}. Please don’t ask me the rest of it in here.",
      },
    },
  },

  judge: {
    unsure: [
      "They’re both used to being believed, my lord, and whichever of them you disappoint will go home and tell a whole province about it. You may decide it on what you’ve heard, or you may take longer over it. They can afford to wait.",
    ],
    caller: ["It was a loan, my lord, and it should have gone home with the bride. That much is plain now."],
    other: [
      "{caller} gave it away in front of two hundred people, my lord. It was a mistake, but one can’t ask for a mistake back.",
    ],
    both: [
      "They’ve each brought you a forged contract, my lord. I’ve never seen that done from both sides at once.",
    ],
    plot: [
      "There’s no quarrel here, my lord. There are two friends who wanted to be let into your house, and they went to some trouble over it. I’ve asked the men at the door to stand a little closer.",
    ],
  },

  advice: {
    unsure: {
      kind: [
        "clerk",
        "Somebody must have written that contract, and it’s always the person holding the pen who remembers. I’d ask for him before I listened to any more about sticks.",
      ],
      harsh: [
        "split",
        "I’d cut it down the middle and send them both home. They have more land than they can walk across in a day, and they’re wasting yours.",
      ],
      sly: [
        "keep",
        "If neither of them can prove it, then it could just as well be yours. I’d take it, and I’d let each of them think that it was the other one’s fault.",
      ],
    },
    caller: {
      kind: [
        "caller",
        "Give it back. It was meant for that girl to live on, and she’s the only one who hasn’t asked you for anything.",
      ],
      harsh: [
        "otherPays",
        "{other} knew, and let it go as far as your throne. I’d make {him:other} pay for the two years as well.",
      ],
      sly: [
        "caller",
        "Give it to {caller}, and make sure {he:caller} knows that you could have done otherwise. A great house that owes you something is worth more than a {estate}.",
      ],
    },
    other: {
      kind: [
        "other",
        "It was a gift. I’d let {other} keep it, and I’d tell {caller} kindly that we’ve all made speeches.",
      ],
      harsh: [
        "callerPays",
        "{caller} gave it, and then called {other} a thief for taking it. I’d want {him:caller} to pay for that.",
      ],
      sly: [
        "other",
        "Let {other} keep it. {caller} will be too ashamed of that speech to make trouble for you.",
      ],
    },
    both: {
      kind: [
        "split",
        "They were supposed to share it, so let them share it. It’s what was agreed before either of them picked up a pen.",
      ],
      harsh: ["keep", "Two forged contracts in one morning. I’d take it from both of them, and I’d say why."],
      sly: [
        "keep",
        "You have two great houses who’ve each lied to you in writing. I’d keep the {estate}, and I’d keep the contracts too.",
      ],
    },
    plot: {
      kind: [
        "seizeBoth",
        "They came here to hurt you. I can’t be gentle about this one. Don’t let either of them walk out.",
      ],
      harsh: ["seizeBoth", "Take them both, now, while they’re standing where you can see their hands."],
      sly: [
        "seizeBoth",
        "Take them both, and take them quietly. Then we’ll see who sends to ask what’s become of them.",
      ],
    },
  },

  ways: {
    caller: {
      t: "The {estate} goes home to {caller}.",
      style: "kind",
      did: "You gave {caller} back a {estate}",
      tags: { justice: 1, kin: 1 },
      reply: {
        who: "caller",
        mood: { plot: "calm", any: "pleased" },
        text: {
          plot: ["Thank you, Pharaoh. That’s very quick. I’d thought that you’d want to sleep on it."],
          any: [
            "I’m grateful to you, Pharaoh, and so will my daughter be. I’ll have to buy her a pair of boots, because it’s very muddy.",
          ],
        },
      },
    },
    other: {
      t: "The {estate} stays with {other}.",
      style: "fair",
      did: "You let {other} keep a {estate}",
      tags: { justice: 1, wealth: 1 },
      reply: {
        who: "other",
        mood: { plot: "calm", any: "pleased" },
        text: {
          plot: [
            "Then it’s settled, Pharaoh, and we needn’t trouble you for a bed. ... I’d been told that you were generous with them.",
          ],
          any: [
            "Thank you, Pharaoh. I’ll send {caller} something from it every year. {He:caller} won’t accept it, and I’ll go on sending it.",
          ],
        },
      },
    },
    split: {
      t: "You’ll each have half of it.",
      style: "harsh",
      did: "You divided a {estate} between two great houses",
      tags: { justice: 1, wealth: -1 },
      reply: {
        who: "caller",
        mood: "hurt",
        text: [
          "Half, Pharaoh. Then we’ll need a wall, and somebody will have to decide where it goes, and I can already see {him:other} thinking about it.",
        ],
      },
    },
    otherPays: {
      t: "It’s {caller}’s, and {other} will pay for the two years.",
      did: "You made {other} pay for keeping a {estate}",
      tags: { justice: 2, wealth: -1, mercy: -1 },
      reply: {
        who: "other",
        mood: "angry",
        text: [
          "I’ll pay it, Pharaoh. I’d only ask you to remember that my house has been paying its taxes for longer than yours has been collecting them.",
        ],
      },
    },
    callerPays: {
      t: "It’s {other}’s, and {caller} will pay for having said otherwise.",
      did: "You made {caller} pay for a false claim to a {estate}",
      tags: { justice: 2, truth: 1, mercy: -1 },
      reply: {
        who: "caller",
        mood: "angry",
        text: [
          "So I’ve lost a {estate}, and I’m to pay for having noticed. I’ll have it sent to {him:other}, Pharaoh. I won’t be bringing it myself.",
        ],
      },
    },
    keep: {
      t: "Since you can’t agree about it, it’s mine.",
      style: "greedy",
      reports: "split",
      cost: {},
      gain: { gold: 2 },
      did: "You took a {estate} from two great houses",
      tags: { justice: -1, wealth: -3 },
      reply: {
        who: "other",
        mood: "angry",
        text: [
          "As you wish, Pharaoh. {caller}, I believe that’s the first thing we’ve both been angry about for two years. Will you walk down to the boats with me?",
        ],
      },
    },
    seizeBoth: {
      t: "Neither of you is going home. Take them both.",
      when: ({ known }, truth) => known && truth === "plot",
      did: "You had two nobles taken who’d come to kill you",
      tags: { justice: 2, truth: 1 },
      reply: {
        who: "caller",
        mood: "afraid",
        text: [
          "You can’t prove that we’d have done it, Pharaoh. ... There are others who know that we’re here. I’d think about that, if I were you, before you went to bed.",
        ],
      },
    },
    // These two are only for the night, when they're guests in the palace.
    seizeCaller: {
      hidden: 1,
      did: "You had {caller} seized under your own roof",
      tags: { justice: 1, mercy: -1 },
      reply: {
        who: "caller",
        mood: { other: "afraid", both: "afraid", plot: "afraid", any: "angry" },
        text: {
          other: [
            "Couldn’t it have waited until I’d dressed, Pharaoh? ... Yes, I gave it to them. I said “for ever”, and everybody clapped. You needn’t have sent four men to hear me say it.",
          ],
          both: [
            "Then you know about the contract. I’d ask you to go and knock on {other}’s door as well, Pharaoh, because {he:other} has one just like it.",
          ],
          plot: [
            "It was in the lining, was it? I told {other} that they’d never look there. You’d better go and see whether {he:other}’s still in bed, Pharaoh, but I don’t think that you’ll find {him:other}.",
          ],
          any: [
            "I ate your bread tonight, Pharaoh, and I slept under your roof because you asked me to. I’ve told you nothing but the truth. I want everybody who’s holding a lamp to remember that I said so.",
          ],
        },
      },
    },
    seizeOther: {
      hidden: 1,
      did: "You had {other} seized under your own roof",
      tags: { justice: 1, mercy: -1 },
      reply: {
        who: "other",
        mood: { caller: "afraid", both: "afraid", plot: "afraid", any: "angry" },
        text: {
          caller: [
            "There weren’t any mice, Pharaoh. I have it here, in my box. I’ve been lying awake wondering whether to burn it, and now I needn’t decide.",
          ],
          both: [
            "I suppose that somebody has looked at the ink. I’d be obliged if you’d tell {caller} that {he:caller} is next, Pharaoh. It would be a comfort to me.",
          ],
          plot: [
            "You’re very well served, Pharaoh. We’d been told that nobody here looked in a guest’s luggage. {caller} was to give the signal, so I expect that {he:caller}’s halfway over the wall by now.",
          ],
          any: [
            "You invited me to stay, Pharaoh. I said to my son that it was an honour. I’d like somebody to go down to the boat and tell him what’s happened, and I’d like it to be somebody gentle.",
          ],
        },
      },
    },
  },

  reports: {
    caller: [
      "I sent the {estate} home to {caller}, Pharaoh. {other} took it badly, and then asked me what we were having for supper.",
    ],
    other: [
      "I let {other} keep the {estate}, Pharaoh, since {he:other} already had it. {caller} says that you’ll be hearing from {him:caller}.",
    ],
    split: [
      "They’re to have half of the {estate} each, Pharaoh. They both told me that it was an outrage, and they said it in the same words.",
    ],
  },

  echoes: {
    caller: {
      caller: {
        months: [3, 8],
        who: "caller",
        mood: "pleased",
        text: "My daughter runs the {estate} now, Pharaoh, and she’s better at it than I was. She asked me to bring you the first of what it’s given her. I was to say that it’s from her, and not from me.",
        gain: { gold: 1 },
      },
      other: {
        months: [3, 8],
        who: "other",
        mood: "hurt",
        text: "I’ve handed over the {estate}, Pharaoh, and I haven’t complained. But everybody who was at that wedding heard {caller} give it to us, and there were two hundred of them, and lately they’ve been telling each other that a gift means nothing in your reign. I thought that you’d want to know what’s being said.",
        opts: [
          {
            t: "Then I was wrong. Take it back, with my apology.",
            did: "You told {other} that you’d judged wrongly",
            tags: { justice: 2, truth: 2 },
            text: "I’ll have that written down, Pharaoh, if you’ll allow it. I don’t think that anybody will believe me otherwise.",
          },
          {
            t: "Let them talk.",
            did: "You didn’t mind being called unjust by a great house",
            tags: { justice: -2 },
            text: "They will, Pharaoh. They’ve very little else to do.",
          },
        ],
      },
      both: {
        months: [3, 8],
        who: "vizier",
        text: "Do you remember the contract that {caller} showed us about the {estate}, my lord? I’ve now seen the same hand on four others, from four different houses. It seems that there’s a man in Memphis who’ll write you whatever you like.",
      },
      plot: {
        months: [2, 4],
        who: "vizier",
        mood: "afraid",
        text: "I met a man from the south, my lord, and I asked him how {caller} was enjoying the {estate}. He laughed. {caller} and {other} have been friends since they were boys, he told me, and neither of them has ever had a quarrel in their lives. Then why did they come here and say that they had? I’ve been asking myself what they were hoping for.",
      },
    },
    other: {
      caller: {
        months: [3, 8],
        who: "caller",
        mood: "hurt",
        text: "{other}’s steward has left {him:other}, Pharaoh, and he came to me first. He brought the contract with him. It was never eaten by mice. It says what I told you that it said, and you sent me home without it.",
        opts: [
          {
            t: "Then I was wrong. It’s yours again.",
            did: "You told {caller} that you’d judged wrongly",
            tags: { justice: 2, truth: 2 },
            text: "I came here meaning to be angry with you for a good deal longer, Pharaoh. I’ll go and tell my daughter.",
          },
          {
            t: "It’s been settled, and it stays settled.",
            did: "You wouldn’t look at {caller}’s contract",
            tags: { justice: -3, truth: -1 },
            text: "Then I’ll keep the contract. My house is an old one, Pharaoh, and we’ve outlived a good many judgements.",
          },
        ],
      },
      other: {
        months: [3, 8],
        who: "vizier",
        mood: "pleased",
        text: "{other} has sent {caller} a basket from the {estate}, my lord, as {he:other} said that {he:other} would, and {caller} sent it back. {other} sent it again. It’s been up and down the river six times now, and I’m told that nobody can bear to open it.",
      },
      both: {
        months: [3, 8],
        who: "vizier",
        text: "{other}’s contract for the {estate} was a forgery, my lord. I’ve only just learned of it. In fairness to you, so was {caller}’s, so I don’t suppose that either of them will be coming back to complain.",
      },
      plot: {
        months: [2, 4],
        who: "vizier",
        mood: "afraid",
        text: "I had to write to {other} about the {estate}, my lord, and it was {caller} who answered. They were staying in the same house. They’d been out after hippopotamus together, and there was a joke in the letter which I didn’t understand. I don’t believe that those two ever had a quarrel, and I’d like to know why we were told that they had.",
      },
    },
    split: {
      any: {
        months: [3, 8],
        who: "vizier",
        text: "They’ve built the wall across the {estate}, my lord, and it has a bend in it, because neither house would give up the well. I’m told that people from both sides sit on top of it in the evenings.",
      },
      plot: {
        months: [2, 4],
        who: "vizier",
        mood: "afraid",
        text: "Nobody has built a wall across that {estate}, my lord, and nobody has asked for one. {caller} and {other} were seen going home in the same boat. I’ve asked everybody who was at the door that day what those two had wanted to know, and it was mostly about where people sleep.",
      },
    },
    otherPays: {
      caller: {
        months: [3, 8],
        who: "vizier",
        text: "{other} has paid for the two years, my lord, to the last measure, and has let everybody know what it cost. {caller}’s daughter has asked whether it could all stop now. I said that I’d ask you, but I think that she was really asking them.",
      },
      any: {
        months: [3, 8],
        who: "other",
        mood: "angry",
        text: "I’ve paid {caller} what you told me to pay, Pharaoh, and I didn’t owe it. My sons were with me when you said it. They’re young, and they don’t forget things. I thought that I’d better come and tell you that while I’m still the one who speaks for our house.",
      },
      plot: {
        months: [2, 4],
        who: "vizier",
        mood: "afraid",
        text: "I went to see that {other} had paid {caller}, my lord, and there was nothing to see. They looked at me as if they’d forgotten that they’d ever asked you for anything. I don’t think there was a quarrel. I think that they wanted to have a look at us.",
      },
    },
    callerPays: {
      other: {
        months: [3, 8],
        who: "caller",
        mood: "calm",
        text: "I’ve paid {other} for the insult, Pharaoh. I’ve also had it carved over my door that one should never make a speech after the third cup. My daughter chose the words.",
      },
      any: {
        months: [3, 8],
        who: "caller",
        mood: "angry",
        text: "I came to you for what was mine, Pharaoh, and I’ve paid {other} for the asking. There are eleven houses in my province that used to send you their taxes without being reminded. I’ve told them all how it went.",
      },
      plot: {
        months: [2, 4],
        who: "vizier",
        mood: "afraid",
        text: "The payment that you ordered over the {estate} was never made, my lord, and {other} hasn’t complained of it. {He:other} and {caller} have taken a house together for the festival. I can only think that the quarrel was invented, and I don’t like to think of what for.",
      },
    },
    keep: {
      any: {
        months: [3, 8],
        who: "vizier",
        text: "The two houses that you took the {estate} from have become friends again, my lord. They’ve found that they have a great deal to say to each other, and I’m told that most of it’s about you.",
      },
    },
    seizeBoth: {
      any: {
        months: [1, 3],
        who: "vizier",
        text: "We’ve asked {caller} and {other} who else knew, my lord, and they’ve each given us a name, and each of them gave us the other one’s. I’ve had the doors changed on your side of the palace. I don’t think that we’ll be told any more than that.",
      },
    },
    seizeCaller: {
      other: {
        months: [2, 6],
        who: "vizier",
        text: "{caller} has given up all claim to the {estate}, my lord, and has gone home. It was a true judgement. But the houses in the south don’t talk about that part of it. They talk about the knock on the door.",
      },
      both: {
        months: [2, 6],
        who: "vizier",
        text: "{caller} has told everybody about {other}’s forged contract, my lord, and {other} has told everybody how {caller} was taken out of your guest room in bare feet. I don’t believe that either of them has any friends left to tell.",
      },
      plot: {
        months: [1, 3],
        who: "vizier",
        mood: "afraid",
        text: "They’ve found {other}, my lord. {He:other} had got as far as the second cataract, and {he:other} was travelling as a dealer in feathers. {He:other} says that it was {caller}’s idea. {caller} has been telling us the opposite since the night you had {him:caller} taken.",
      },
      any: {
        months: [2, 6],
        who: "caller",
        mood: "angry",
        text: "I’ve waited to be calm before I came back, Pharaoh. You had me taken out of a bed that you’d offered me, for a thing that I hadn’t done, and {other} kept the {estate}. I don’t sleep in other people’s houses now. I wanted to hear whether you’d say anything about it.",
        opts: [
          {
            t: "You were my guest, and I wronged you. The {estate} is yours.",
            did: "You asked {caller}’s pardon for having a guest seized",
            tags: { justice: 3, truth: 2 },
            text: "I’d prepared an answer for everything else that you might have said. ... I’ll tell them at home that you said it standing up.",
          },
          {
            t: "I did what I thought was right.",
            did: "You wouldn’t say sorry for having a guest seized",
            tags: { justice: -3 },
            text: "I’m sure that you did, Pharaoh. I’ve no doubt that everybody who’s ever knocked on a door at night has thought so.",
          },
        ],
      },
    },
    seizeOther: {
      caller: {
        months: [2, 6],
        who: "vizier",
        text: "The contract was in {other}’s box, my lord, just as you’d thought, and {caller}’s daughter has the {estate}. People agree that you were right. They also agree that they’d rather be your friend from a distance.",
      },
      both: {
        months: [2, 6],
        who: "vizier",
        text: "{other} has paid for {his:other} forged contract, my lord, and {he:other} would like it to be known that {caller} had one too. {He:other} has had it carved on a wall. It’s quite a small wall, but it’s beside the road.",
      },
      plot: {
        months: [1, 3],
        who: "vizier",
        mood: "afraid",
        text: "They’ve found {caller}, my lord, in a boat full of onions, not far from the sea. {He:caller} had a drawing of your corridor in {his:caller} sleeve. It was a good drawing. Whoever made it had slept here before.",
      },
      any: {
        months: [2, 6],
        who: "other",
        mood: "hurt",
        text: "My son saw me brought down to the boat with my hands tied, Pharaoh. He’s nine. I hadn’t done anything, and I think that you know that by now. He asked me on the way home whether that’s what happens to guests.",
        opts: [
          {
            t: "Bring him to me. I’ll tell him myself that I was wrong.",
            did: "You told {other}’s son that you’d been wrong",
            tags: { justice: 3, truth: 2, kin: 1 },
            text: "He’s outside. I told him not to hope for anything. ... I’d be glad if you’d sit down when you say it, because he’s small for his age.",
          },
          {
            t: "Tell him that it’s what happens when there’s doubt.",
            did: "You had nothing to say to a child whose father you’d wronged",
            tags: { justice: -3, mercy: -1 },
            text: "I’ll tell him, Pharaoh. I think that he’d already worked it out.",
          },
        ],
      },
    },
  },
};
