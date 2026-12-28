// Two neighbours, one thing, and both of them are sure.
import { pick } from "../rules/random.js";
import { nature } from "./asking.js";
import { draw, stranger } from "./tools.js";

const THINGS = [
  {
    thing: "donkey",
    detail: "I raised it from a foal, and it still comes to my door in the evening when it’s let go",
  },
  {
    thing: "loom",
    detail: "My mother wove on it, and there’s a groove in the beam where her thumb used to go",
  },
  {
    thing: "cooking pot",
    detail: "There’s a crack near the handle that my sister mended with pitch, and anybody can see the mark",
  },
  { thing: "boat", detail: "I painted the eyes on the front of it myself, the summer that my son was born" },
  { thing: "plough", detail: "I cut the handle to fit my own hand, and it doesn’t fit anybody else’s" },
  {
    thing: "ladder",
    detail: "My father cut the wood for it, and he fell off it, and we kept it all the same",
  },
  {
    thing: "copper cauldron",
    detail:
      "My grandfather had it from the army, and there’s a dent in it that he used to tell stories about",
  },
  { thing: "bed", detail: "I was born in it, and I’d hoped to die in it, although not soon" },
  {
    thing: "door",
    detail:
      "It’s good cedar, and I’d know the grain of it in the dark, because I’ve carried it through two floods",
  },
  {
    thing: "millstone",
    detail: "It took four of us to bring it from the river, and {other} was not one of the four",
  },
];
const NEIGHBOURS = [
  "A neighbour",
  "A potter",
  "A weaver",
  "A fisherman’s cousin",
  "A brickmaker",
  "A gardener",
];

export const quarrel = {
  id: "quarrel",
  weight: 5,
  title: "Two neighbours, about a {thing}",

  make() {
    return {
      truth: { caller: 3, other: 3, both: 2, nobody: 2 },
      people: {
        caller: { ...stranger(pick(NEIGHBOURS)), ...nature() },
        other: { ...stranger(pick(NEIGHBOURS)), ...nature() },
        elder: stranger("Lives across the lane", { old: 1 }),
      },
      parts: { ...draw("quarrel.things", THINGS) },
    };
  },

  open: {
    who: "caller",
    mood: "angry",
    text: [
      "I’ve lived beside {other} for twenty years, my lord, and in all that time I’ve never brought a complaint to anybody. But {he:other} has my {thing}, and when I went to fetch it, {he:other} told me that it had always been {hers:other}. {Detail}.",
      "It’s about a {thing}, Pharaoh, and I know that it’s a small thing to bring to you. I went to the village judges first, and they told us to settle it between ourselves, and we’ve tried. {Detail}. {other} says otherwise, and says it to everybody.",
      "{other} is waiting outside, my lord, and when {he:other} comes in {he:other}’ll tell you that the {thing} is {hers:other}. {He:other} tells it very well, and I’ve begun to be afraid that people believe it. {Detail}. I only want what’s mine.",
    ],
  },

  asks: {
    hear: {
      t: "Bring {other} in. What do you say to this?",
      who: "other",
      mood: { caller: "afraid", other: "angry", both: "hurt", nobody: "afraid" },
      text: {
        caller: [
          "I’ve had the {thing} for a long time, my lord. {caller} lent it to me, I think, or left it with me, and years went by and {he:caller} never asked for it. If somebody leaves a thing with you for long enough, there must come a day when it’s yours.",
          "I’m the one who has been looking after it, my lord. {caller} would have let it go to ruin. I don’t say that {he:caller} never owned it. I say that {he:caller} stopped behaving as though {he:caller} did.",
        ],
        other: [
          "{caller} sold it to me six years ago, when {he:caller} needed barley, and I gave {him:caller} a fair price for it. {He:caller} was sorry about it at the time, and I understood that. But now {he:caller} has told people it was stolen, and I can’t forgive that part.",
          "It’s mine, my lord, and {caller} knows that it is, because {he:caller} helped me to bring it home on the day I paid for it. I gave {him:caller} supper afterwards.",
        ],
        both: [
          "We bought it together, my lord, when we were young and neither of us could pay for it alone. Did {caller} not tell you that we were friends? I’d have thought that {he:caller} would at least have told you that.",
        ],
        nobody: [
          "I’d rather that you asked {caller} how it came to be in our lane at all, my lord. I’ve said that it’s mine, because {he:caller} said that it was {hers:caller}, and I wasn’t going to let {him:caller} have it. But I’d sooner not swear to anything.",
        ],
      },
    },
    came: {
      t: "{caller}, how did you come by it in the first place?",
      who: "caller",
      mood: { caller: "calm", other: "afraid", both: "hurt", nobody: "afraid" },
      text: {
        caller: [
          "It was in our family before I was, my lord. I lent it to {other} in the year of the bad flood, because {his:other} own was gone and {he:other} had small children. I didn’t ask for anything in return, and I see now that I should have asked for a witness.",
        ],
        other: [
          "It was always ours, my lord. There was a time when {other} gave us some barley, and I believe that {he:other} may have taken it as a kind of payment, but nothing was ever written down, and I never said the word “sold”.",
        ],
        both: [
          "I paid for it, my lord. I paid for a good part of it. {other} may have put something towards it as well, but we were on better terms then, and one doesn’t keep count of such things until afterwards.",
        ],
        nobody: [
          "I’ve had the use of it for years, my lord, and so has {other}, turn and turn about. Before that it belonged to an old man named Khuy, who died without anybody near him. I can’t see that it matters now.",
        ],
      },
    },
    elder: {
      t: "Is there anybody in your lane who remembers?",
      who: "elder",
      shows: true,
      text: {
        caller: [
          "I remember it very well, my lord. It was {caller}’s, and {caller}’s father’s before that. {other} borrowed it in the bad year, and we all saw it go across the lane. I’ve been waiting to be asked, because nobody likes an old person who speaks up without it.",
        ],
        other: [
          "{caller} sold it, my lord. I was sitting on my step that day, as I am on most days. There was barley counted out on a mat, and they shook hands on it. I think that {caller} has wanted it back for so long that the selling has gone out of {his:caller} mind.",
        ],
        both: [
          "They bought it between the two of them, my lord, and they were so proud of it that they called us all out to look. Nobody could have told you then which of them owned it. I don’t think that this is about the {thing} at all.",
        ],
        nobody: [
          "That’s old Khuy’s {thing}, my lord. He had a daughter, who went away to be married in the Delta. When he died, these two went in to tidy his house, and I noticed that it was very tidy afterwards. Nobody has written to the daughter, as far as I know.",
        ],
      },
    },
    last: {
      t: "Now that I’ve heard all that, what do the two of you say?",
      who: "other",
      mood: { caller: "hurt", other: "calm", both: "hurt", nobody: "afraid" },
      when: ({ known }) => known,
      text: {
        caller: [
          "I’ll give it back, my lord, if you tell me to. I’ve had it for so long that I’d stopped thinking of it as borrowed. I ought to have brought it back across the lane myself, before {he:caller} had to come and ask.",
        ],
        other: [
          "I don’t want {him:caller} punished, my lord. {He:caller} had a hard year, and sold a thing that {he:caller} loved, to somebody who lives where {he:caller} can see it every day. I might have thought of that.",
        ],
        both: [
          "I’d say that {caller} stopped speaking to me after my wedding, my lord, and I never found out why. The {thing} was only the first thing that we could both put a hand on.",
        ],
        nobody: [
          "We did mean to write to his daughter, my lord. Each of us thought that the other had done it, and then it was too late to do it without having to explain ourselves.",
        ],
      },
    },
  },

  oaths: {
    other: {
      when: ({ hear }) => hear,
      lies: ["caller", "nobody"],
      unclear: "both", // half of it is theirs
      claim: "the {thing} is mine, and that it came to me honestly",
      punishedBy: ["caller", "otherPays"],
      owns: {
        caller:
          "It’s {caller}’s. {He:caller} lent it to me in the year of the bad flood, when we had nothing, and I’ve let {him:caller} be called a liar for asking for it back.",
        nobody:
          "It isn’t mine, and it isn’t {caller}’s. It was old Khuy’s, who lived across from us, and we took it out of his house after he died. He has a daughter in the Delta, and neither of us ever wrote to her.",
      },
    },
    caller: {
      when: ({ oaths = {} }) => oaths.other && oaths.other.sworn,
      lies: ["other", "nobody"],
      unclear: "both",
      claim: "the {thing} is mine, and that I never sold it to anybody",
      punishedBy: ["other", "callerPays"],
      owns: {
        other:
          "I did sell it. It was six years ago, and we had no barley, and {other} paid me fairly for it. I’ve wanted it back every day since then, and I’d begun to tell it to myself another way.",
        nobody:
          "It was never ours. It belonged to old Khuy, who died, and we went in to tidy his house, {other} and I. He has a daughter in the Delta, and nobody has told her what became of his things.",
      },
    },
  },

  judge: {
    unsure: [
      "They’re both certain, my lord, and they can’t both be right. You may give it to one of them on what you’ve heard so far, and nobody will say that you couldn’t.",
    ],
    caller: [
      "The {thing} belongs to {caller}, my lord, from all that we’ve heard. It’s only left for you to say so.",
    ],
    other: ["It was sold, my lord, and {other} paid for it. What you do about {caller} is another matter."],
    both: [
      "They both own it, my lord, and they’ve stopped being friends, and I don’t know which of those you’d like to settle.",
    ],
    nobody: [
      "It doesn’t belong to either of them, my lord. It’s a dead man’s {thing}, and he has a daughter living.",
    ],
  },

  advice: {
    unsure: {
      kind: [
        "elder",
        "Somebody else in that lane must know. People who sit on their steps all day see everything. I’d ask one of them before I decided.",
      ],
      harsh: [
        "caller",
        "One of them came here and the other had to be sent for. I’d give it to {caller}, and let them both go home. It’s only a {thing}.",
      ],
      sly: [
        "keep",
        "If they can’t agree on whose it is, then nobody can prove that it isn’t yours. I’d take it, and I doubt that you’d ever hear from either of them again.",
      ],
    },
    caller: {
      kind: [
        "caller",
        "It’s {caller}’s, so give it back. I’d say something kind to {other} as well, because they’ll be living beside each other long after they’ve forgotten what you decided.",
      ],
      harsh: [
        "caller",
        "It’s {caller}’s, and {other} knew it. I’d say so loudly enough for the whole lane to hear.",
      ],
      sly: [
        "share",
        "I’d have them share it. Then they’ll both be a little unhappy, and they’ll both be grateful to you for not making it worse.",
      ],
    },
    other: {
      kind: [
        "other",
        "{other} paid for it, and should keep it. But I’d remember that {caller} only sold it because there was nothing to eat.",
      ],
      harsh: [
        "other",
        "A sale is a sale. If you undo this one, then nobody in Egypt will know what they own.",
      ],
      sly: [
        "other",
        "Give it to {other}, who had barley to spare in a bad year. That’s a person worth having on your side.",
      ],
    },
    both: {
      kind: [
        "share",
        "I’d make them share it, and I’d make them decide between themselves how it’s to be done. They’ll have to speak to each other then.",
      ],
      harsh: [
        "keep",
        "I’d take it away from the pair of them. Then they’ll have nothing left to quarrel about, except you.",
      ],
      sly: ["share", "Have them share it. It costs you nothing, and it sounds very wise."],
    },
    nobody: {
      kind: [
        "daughter",
        "He had a daughter. She may not want it, but she ought to be asked, and somebody should tell her how he died.",
      ],
      harsh: [
        "daughter",
        "They took it out of a dead man’s house. It goes to his daughter, and I’d have the two of them carry it to her.",
      ],
      sly: [
        "keep",
        "The daughter doesn’t know, and these two won’t tell her. I’d keep it, and nobody would ever have to be embarrassed.",
      ],
    },
  },

  ways: {
    caller: {
      t: "The {thing} belongs to {caller}.",
      style: "harsh",
      did: "You gave {caller} the {thing}",
      tags: { justice: 1 },
      reply: {
        who: "caller",
        mood: "pleased",
        text: [
          "Thank you, my lord. I’d planned what I was going to say to {other} if I won, and now that it’s happened I find that I don’t want to say any of it. I’ll just take it home.",
        ],
      },
    },
    other: {
      t: "The {thing} belongs to {other}.",
      style: "fair",
      did: "You gave {other} the {thing}",
      tags: { justice: 1 },
      reply: {
        who: "caller",
        mood: "hurt",
        text: [
          "Then I’ve walked all this way to be told in front of everybody what I could have been told at home. I’ll abide by it, my lord. I’ll see it over the wall every morning, and I suppose that I’ll get used to that.",
        ],
      },
    },
    callerPays: {
      t: "It’s {other}’s, and {caller} will pay {him:other} for bringing a false complaint.",
      did: "You made {caller} pay for a false complaint about a {thing}",
      tags: { justice: 2, truth: 1, mercy: -1 },
      reply: {
        who: "caller",
        mood: "hurt",
        text: {
          other: [
            "I haven’t got much to pay with, my lord, or I’d never have had to sell it. I’ll take {him:other} some of our barley at the harvest. I suppose that it’s the same barley, in the end, going back over the same wall.",
          ],
          any: [
            "I came here to ask for what was mine, my lord, and I’m going home without it, and I owe {him:other} for the asking. The village judges only told us to settle it between ourselves. I wish that I’d listened to them.",
          ],
        },
      },
    },
    otherPays: {
      t: "It’s {caller}’s, and {other} will pay {him:caller} for having kept it.",
      did: "You made {other} pay for keeping {caller}’s {thing}",
      tags: { justice: 2, truth: 1, mercy: -1 },
      reply: {
        who: "other",
        mood: "hurt",
        text: {
          caller: [
            "I’ll pay it, my lord. I knew whose it was. I think that I’d have given it back years ago if {he:caller} had only shouted at me, but {he:caller} was always so polite about it.",
          ],
          any: [
            "I’m to give it up, and then I’m to pay {him:caller} for the years that I had it. I’ve told you what I know, my lord, and I can’t make you believe it. I’ll carry it across to {him:caller} tonight.",
          ],
        },
      },
    },
    share: {
      t: "You’ll share it, month by month.",
      style: "kind",
      did: "You made two neighbours share a {thing}",
      tags: { mercy: 1, justice: 1 },
      reply: {
        who: "caller",
        mood: "calm",
        text: [
          "With {him:other}, my lord? We haven’t spoken since the harvest. One of us will have to go to the other’s door at every new moon, and I can already tell you that we’ll quarrel over who goes first.",
        ],
      },
    },
    daughter: {
      t: "It will go to Khuy’s daughter, and you’ll both take it to her.",
      when: ({ known }, truth) => known && truth === "nobody",
      did: "You sent a dead man’s {thing} to his daughter",
      tags: { justice: 2, kin: 2 },
      reply: {
        who: "other",
        mood: "hurt",
        text: [
          "Together, my lord? It’s nine days to the Delta. We’ll have to tell her that we were his neighbours, and she’ll ask us what he was like at the end, and I don’t believe that either of us went in to see.",
        ],
      },
    },
    keep: {
      t: "Since you can’t agree, I’ll keep it.",
      style: "greedy",
      reports: "share",
      did: "You took a {thing} from two neighbours",
      tags: { justice: -2, wealth: 1 },
      reply: {
        who: "caller",
        mood: "hurt",
        text: [
          "If that’s what you wish, my lord. I’d ask you to have somebody look after it, because it won’t last long if it’s left out in the weather. We may not have agreed on much, but we both did that.",
        ],
      },
    },
  },

  reports: {
    caller: [
      "I gave the {thing} to {caller}, Pharaoh. I listened to both of them for as long as I could, and {caller} was the one who had troubled to come here.",
    ],
    other: [
      "I found for {other} over the {thing}, Pharaoh. I asked them both the same questions twice, and only {caller} changed the answers.",
    ],
    share: [
      "They’re to share the {thing}, Pharaoh, month by month. I can’t promise you that they were happy about it, but they went home by the same road.",
    ],
  },

  echoes: {
    callerPays: {
      caller: {
        months: [2, 7],
        who: "elder",
        mood: "hurt",
        text: "I live across the lane from {caller} and {other}, my lord. I’ve waited for somebody to ask me about that {thing}, and nobody has, so I’ve come by myself. It was always {caller}’s. {He:caller} only lent it, and now {he:caller} is paying {other} for having asked.",
        opts: [
          {
            t: "Then I’ll put it right. {caller} will have it back, and everything that was paid.",
            did: "You put right what you’d done to {caller}",
            tags: { justice: 2, truth: 2 },
            text: "I’ll tell them both, my lord, if you’ll let me be the one to do it. I’m slow on my feet, but I’d like to see their faces.",
          },
          {
            t: "You should have spoken when it was being judged.",
            did: "You wouldn’t hear an old neighbour who knew the truth",
            tags: { justice: -2, truth: -1 },
            text: "Nobody sent for me, my lord. I’m old, and I sit on a step, and people forget that I can hear them. But I’ve said it now, and it isn’t mine to carry any more.",
          },
        ],
      },
      other: {
        months: [3, 9],
        who: "other",
        mood: "calm",
        text: "{caller} came with the barley that you told {him:caller} to pay me, my lord, and {he:caller} had measured it very exactly. I gave {him:caller} half of it back when nobody was looking. {He:caller} has four people to feed, and I hadn’t come to you to make {him:caller} hungry.",
      },
      both: {
        months: [3, 9],
        who: "vizier",
        text: "I’ve learned that the {thing} which you gave to {other} was bought by the two of them together, my lord, when they were young. {caller} has finished paying for a false complaint that was half true. I’m told that {he:caller} crosses the lane now when {other} comes out.",
      },
      nobody: {
        months: [3, 9],
        who: "vizier",
        text: "A woman has come from the Delta about the {thing} that you gave to {other}, my lord. It was her father’s, and his name was Khuy. {caller} brought her here, and I must say that {he:caller} looked very happy while she was telling me about it.",
      },
    },
    otherPays: {
      caller: {
        months: [3, 9],
        who: "caller",
        mood: "calm",
        text: "I have my {thing} back, my lord, and {other} has paid me what you said. {He:other} left it by the door each time and went away before I could open it. I’ve decided to say that it’s all paid, although there’s a little still to come, because I’d like {him:other} to knock.",
      },
      other: {
        months: [2, 7],
        who: "other",
        mood: "hurt",
        text: "I’ve paid {caller} for keeping the {thing}, my lord, and now I’ve found the sherd that we wrote the sale on. It has {his:caller} mark on it, and the day, and how much barley I gave. So I’ve bought it twice over, and it’s still standing in {his:caller} yard.",
        opts: [
          {
            t: "Take it home, and {caller} will pay you back.",
            did: "You put a mistake right for {other}",
            tags: { justice: 2, truth: 2 },
            text: "Thank you, my lord. I’ll keep the sherd on the wall, where people can read it, and I’ll try not to stand beside it when {he:caller} goes past.",
          },
          {
            t: "I gave my judgement, and it stands.",
            did: "You wouldn’t change your mind about {other}’s {thing}",
            tags: { justice: -2, truth: -1 },
            text: "Then I don’t know what one is supposed to keep a sherd for, my lord. I was always told to get it in writing.",
          },
        ],
      },
      both: {
        months: [3, 9],
        who: "elder",
        text: "I live across the lane from the two who came to you about a {thing}, my lord. They bought it together, when they were such friends that you never saw the one without the other. {other} has paid what you asked. I thought that somebody ought to tell you that {he:other} had already paid for half of it once.",
      },
      nobody: {
        months: [3, 9],
        who: "caller",
        mood: "afraid",
        text: "I’ve been taking {other}’s payments for the {thing}, my lord, and I can’t go on with it. It was never mine. It belonged to a man named Khuy, who died, and {other} knows that as well as I do. {He:other} pays me on the day, and neither of us says a word about it.",
        opts: [
          {
            t: "Then you’ll both take it to his family, with everything that was paid.",
            did: "You sent a dead man’s {thing} back to his family",
            tags: { justice: 2, kin: 1 },
            text: "He has a daughter in the Delta, my lord. I’ll go and tell {other} to pack. I think that {he:other}’ll be as glad of it as I am.",
          },
          {
            t: "Give {other} the payments back, and say no more about it.",
            did: "You told two neighbours to keep a dead man’s {thing} quiet",
            tags: { truth: -2, justice: -1 },
            text: "Yes, my lord. I’ll put them by {his:other} door at night. {He:other}’ll know who it was.",
          },
        ],
      },
    },
    caller: {
      caller: {
        months: [3, 9],
        who: "caller",
        mood: "pleased",
        text: "You gave me back my {thing}, my lord, and I wanted you to know what came of it. {other} brought me some lentils last week, and stood about for a while, and in the end we mended the wall together. Neither of us has mentioned it.",
      },
      other: {
        months: [2, 7],
        who: "other",
        mood: "hurt",
        text: "You gave the {thing} to {caller}, my lord, and I didn’t argue. But I’ve been through my mother’s chest since then, and I’ve found the sherd that we wrote the sale on. It has {his:caller} mark on it, and the day, and how much barley it was.",
        opts: [
          {
            t: "Then I was wrong, and it’s yours. Take it home.",
            did: "You put a mistake right for {other}",
            tags: { justice: 2, truth: 1 },
            text: "I thought that you’d send me away, my lord. My brother told me that nobody has ever heard a pharaoh say that he was wrong.",
          },
          {
            t: "I gave my judgement, and it stands.",
            did: "You wouldn’t change your mind about {other}’s {thing}",
            tags: { justice: -2, truth: -1 },
            text: "Then I’ll put the sherd back in the chest. I didn’t come here to shame you, my lord. I thought that you’d want to be told.",
          },
        ],
      },
      both: {
        months: [3, 9],
        who: "vizier",
        text: "The two who came to you over a {thing} haven’t spoken since, my lord. {caller} has it, and has built the wall higher so that {other} needn’t look at it. I’m told that they were once such friends that they’d taken the same day for their weddings.",
      },
      nobody: {
        months: [3, 9],
        who: "vizier",
        text: "A woman has come from the Delta, my lord, to settle her father’s house. His name was Khuy. She’d like to know why his {thing} is in {caller}’s yard, and {caller} has told her that the pharaoh gave it to {him:caller}.",
      },
    },
    other: {
      caller: {
        months: [3, 9],
        who: "caller",
        mood: "hurt",
        text: "I’ve come about the {thing}, my lord, that you gave to {other}. It hasn’t been looked after, and yesterday {he:other} put it out in the lane for anybody to take. I brought it in, and I’ve done what I can for it. I’m not asking you for anything. It was my father’s, and I wanted to say so once more to somebody.",
      },
      other: {
        months: [3, 9],
        who: "other",
        mood: "pleased",
        text: "You found for me over the {thing}, my lord, and I’ve given {caller} the use of it on feast days. {He:caller} thanked me for it. I believe that it was the being called a liar that I minded, and not the rest.",
      },
      both: {
        months: [3, 9],
        who: "vizier",
        text: "I had word of the two who quarrelled over a {thing}, my lord. {caller} has moved to the other end of the village. {other} has the whole of it now, and I’m told that {he:other} hardly ever uses it.",
      },
      nobody: {
        months: [3, 9],
        who: "other",
        mood: "afraid",
        text: "You gave me the {thing}, my lord, and I should have told you then that it belonged to a man named Khuy, who’s dead. I’ve dreamed of him four nights out of the last seven. He asks after it very politely. I’d be glad if you’d tell me what to do with it.",
        opts: [
          {
            t: "Give it to his tomb, and say that you’re sorry.",
            did: "You had a dead man’s {thing} given to his tomb",
            tags: { gods: 2, justice: 1 },
            text: "I’ll do it tomorrow, my lord, and I’ll take {caller} with me, because {he:caller} hasn’t been sleeping either.",
          },
          {
            t: "It’s only a dream. Keep it.",
            did: "You told {other} not to mind the dead",
            tags: { gods: -2 },
            text: "I hope that you’re right, my lord. I’ll tell him that you said so, if he comes again tonight.",
          },
        ],
      },
    },
    share: {
      both: {
        months: [3, 9],
        who: "vizier",
        mood: "pleased",
        text: "Those two with the {thing} have asked me to thank you, my lord. They had to meet at every new moon to hand it over, and for the first three they did it without a word. At the fourth, somebody had made supper.",
      },
      nobody: {
        months: [3, 9],
        who: "vizier",
        text: "The {thing} that you told two neighbours to share has turned out to be a dead man’s, my lord. His daughter came for it, and they handed it over between them. They’re on very good terms now. They seem to have been brought together by having the same thing to be ashamed of.",
      },
      any: {
        months: [3, 9],
        who: "other",
        mood: "angry",
        text: "You told us to share the {thing}, my lord, and we’ve done it, and I’ve never been so tired of anything in my life. {caller} brings it back late, and dirty, and then stands at my door to tell me how it ought to be kept. I’d like to ask you to decide it after all.",
        opts: [
          {
            t: "Then it’s yours, and {caller} will be paid for a half of it.",
            cost: { gold: 1 },
            did: "You paid to end a quarrel over a {thing}",
            tags: { justice: 1, mercy: 1 },
            text: "I’d have paid {him:caller} myself, my lord, if {he:caller} would have taken it from me. {He:caller} may take it from you.",
          },
          {
            t: "No. Go on sharing it.",
            did: "You made two neighbours go on sharing",
            tags: { old: 1 },
            text: "Then we’ll go on, my lord. It’s {his:caller} turn on the new moon, and I’ll have it washed for {him:caller}, so that {he:caller} can see how it looks.",
          },
        ],
      },
    },
    daughter: {
      any: {
        months: [3, 8],
        who: "caller",
        mood: "calm",
        text: "We found Khuy’s daughter, my lord, and we gave her the {thing}. She asked us to stay, and we were there for six days, telling her about her father. We hadn’t known that we remembered so much. {other} did most of the talking, and I didn’t mind it.",
      },
    },
    keep: {
      any: {
        months: [3, 9],
        who: "vizier",
        text: "We still have the {thing} that you took from those two neighbours, my lord, and nobody here knows what to do with it. I hear that they’ve become friends again. They tell the story together at weddings, and you don’t come out of it very well.",
      },
    },
    left: {
      any: {
        months: [1, 3],
        who: "vizier",
        text: "Two neighbours came to see you about a {thing}, my lord, and went home without an answer. They’ve since come to blows over it, and the village judges have had to take it away from both of them until somebody can decide.",
      },
    },
  },
};
