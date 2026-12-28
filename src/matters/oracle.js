// The god was asked who did it, and he came forward at somebody's name. That person says it isn't so.
//
// In the tomb builders' village a statue of the god was carried on men's shoulders, and people put questions to him. He came
// forward for yes and went back for no. A man whom one god had named went to another, and then to a third, still denying it.
import { pick } from "../rules/random.js";
import { nature } from "./asking.js";
import { draw, stranger } from "./tools.js";

const THINGS = [
  { thing: "copper chisel", kept: "wrapped in a cloth under the bed" },
  { thing: "bronze razor", kept: "in a box with my father’s things" },
  { thing: "silver cup", kept: "on a shelf where visitors could see it" },
  { thing: "linen robe", kept: "folded in the chest, with a sprig of something in it against the moths" },
  { thing: "mirror", kept: "on a hook beside the door" },
  { thing: "bronze bucket", kept: "at the top of the stairs, upside down, so that nothing would nest in it" },
  { thing: "carved headrest", kept: "in the room where my mother slept" },
];
const JOBS = [
  "A plasterer",
  "A water carrier",
  "A sandal maker",
  "A brewer",
  "A basket maker",
  "A stone cutter",
];

export const oracle = {
  id: "oracle",
  weight: 4,
  title: "The god has named {caller} over a {thing}",

  make() {
    return {
      truth: { did: 3, paid: 3, stumbled: 2, told: 2 },
      people: {
        caller: { ...stranger(pick(JOBS)), ...nature() },
        owner: { ...stranger(pick(JOBS)), ...nature() },
        bearer: { ...stranger("Carries the god", { f: 0 }), ...nature() },
      },
      parts: { ...draw("oracle.things", THINGS) },
    };
  },

  open: {
    who: "caller",
    mood: "afraid",
    text: [
      "The god has said that I’m a thief, my lord, and I’m not one. {owner} lost a {thing}, and at the festival {he:owner} stopped the god in the street and had all our names read out to him. He stood still for eleven names, and he came forward at mine. Nobody will buy from me now, and I don’t know who else is allowed to disagree with him.",
      "I’ve come about something that I don’t know how to say, Pharaoh. {owner} asked the god who took {his:owner} {thing}, and the god walked towards me with the whole village watching. I’ve been to a second god since then, in the next village, and he wouldn’t answer me at all. So I thought that I’d better come to you.",
      "They want me to give back a {thing}, my lord, and I can’t give it back, because I haven’t got it. They say that it isn’t {owner} who accuses me, it’s the god, and that a person can’t argue with him. I’d like to know whether that’s so. I’ve carried him bread at every festival since I could walk.",
    ],
  },

  asks: {
    hear: {
      t: "Bring {owner} in. Why did you ask the god?",
      who: "owner",
      mood: { did: "calm", paid: "afraid", stumbled: "hurt", told: "angry" },
      text: {
        did: [
          "Because I’d asked everybody else, my lord. I kept it {kept}, and one evening it wasn’t there. I went to every door in the village, and I got so tired of being told that nobody had seen anything. I never said {caller}’s name to a soul. I had it read out with all the others.",
        ],
        paid: [
          "It’s what one does, my lord. I’d lost my {thing}, and the god sees into every house. I only read him the names, and he did the rest. If {caller} doesn’t like the answer, then it’s him that {he:caller} should be talking to, and not you or me.",
        ],
        stumbled: [
          "It was my mother’s before it was mine, my lord, and I couldn’t think what else to do. I was as surprised as anybody when he came forward. I like {caller}. I’d been sure that it was a pedlar who came through that week, but one can’t read out the name of a man that one doesn’t know.",
        ],
        told: [
          "I didn’t need to ask him, my lord, because we all knew already. Things have been going missing for years, and {caller} is always about at odd hours, and never says where {he:caller}’s been. I asked the god so that {he:caller} would have to hear it from somebody.",
        ],
      },
    },
    how: {
      t: "{bearer}, how does the god answer, when you’re carrying him?",
      who: "bearer",
      mood: { did: "calm", paid: "afraid", stumbled: "afraid", told: "calm" },
      text: {
        did: [
          "There are eight of us under the poles, my lord, and none of us decides it. He gets heavy on one side, and then we’re walking. I’ve carried him for nineteen years and I couldn’t tell you how he does it. He was very heavy that day.",
        ],
        paid: [
          "He gets heavy, my lord, and we go where he leans. I’m at the front on the left, so I feel it before the others do. I can’t explain it any better than that, and I’d as soon not try to with all these people here.",
        ],
        stumbled: [
          "He leans, my lord, and we follow him. Or he’s supposed to lean. It’s a rough street, and it was hot, and I’m not so young as the others. When we go forward we all go forward, because if one of us stopped he’d be off our shoulders and in the dust.",
        ],
        told: [
          "He leans, my lord, and we feel it. I’ve thought about it a good deal. You hear a name, and something goes through all eight of you at once, and there he is, moving. It’s never once happened at the name of somebody that we all liked.",
        ],
      },
    },
    again: {
      t: "Ask the god again, with other men to carry him.",
      who: "priest",
      text: {
        did: [
          "I’ve had it done, Pharaoh, with eight men from across the river who’d never heard any of the names. He stood quite still until they came to {caller}, and then he came forward one step. It may have been a small one. I’ve asked those who were nearest, and they don’t agree about it.",
        ],
        paid: [
          "I’ve had it done, Pharaoh, with eight men from across the river. They read him all the names twice, and he didn’t move for any of them. I should tell you that he does that sometimes. It can mean that nobody did it, or that he doesn’t care to be asked twice.",
        ],
        stumbled: [
          "I’ve had it done, Pharaoh, with eight men from across the river. This time he came forward for a woman who died in the spring. I’ve been a priest for a long while, and I’d be grateful if we didn’t ask him a third time.",
        ],
        told: [
          "I’ve had it done, Pharaoh, with eight men from across the river who don’t know anybody here. He went back a little for most of them, and he went back for {caller} too. The village says that it’s because the men were strangers and he was uneasy with them.",
        ],
      },
    },
    before: {
      t: "{bearer}, what happened before you lifted him that day?",
      who: "bearer",
      when: ({ how }) => how,
      shows: true,
      mood: { did: "calm", paid: "afraid", stumbled: "hurt", told: "hurt" },
      text: {
        did: [
          "I’ll tell you, my lord, although I’d rather have told {him:caller} first. Two nights before the festival I saw {caller} burying something behind the ovens. I didn’t say a word to the others. But when {his:caller} name was read out I thought of it, and I can’t swear to you that my feet didn’t think of it too. The {thing} is still there. I looked this morning.",
        ],
        paid: [
          "{owner} came to see me the night before, my lord, with a goose. {He:owner} said that {he:owner}’d be grateful if the god felt heavy at a certain name. I told {him:owner} that it doesn’t work like that. But we’d eaten the goose by then, and in the morning I found that I could make it work.",
        ],
        stumbled: [
          "I hurt my foot, my lord. There’s a loose stone outside the baker’s, and I trod on it, and I went forward, and so did he, and so did the other seven. It happened to be at {caller}’s name. Everybody cried out so loudly that I couldn’t think how to tell them, and every day since then it’s been harder.",
        ],
        told: [
          "We talked about it, my lord. The eight of us were sitting in the shade, and somebody said that it was sure to be {caller}, and nobody said that it wasn’t. No one paid us and no one planned it. But we’d all made up our minds before we ever picked him up.",
        ],
      },
    },
    last: {
      t: "You’ve both heard that. What do you say now?",
      who: "caller",
      mood: { did: "afraid", paid: "angry", stumbled: "calm", told: "hurt" },
      when: ({ known }) => known,
      text: {
        did: [
          "I took it, my lord. I meant to sell it, and then I was too frightened to, and too frightened to put it back. When he came towards me in the street I thought that my heart would stop. And then I heard myself say that it wasn’t true, and after that I had to go on saying it.",
        ],
        paid: [
          "{He:owner} owes me for a roof that I helped {him:owner} with, my lord, and I asked {him:owner} for it a week before the festival. I didn’t think of that until now. I’ve been lying awake trying to remember what I’d done to offend the god, and it was {owner} the whole time.",
        ],
        stumbled: [
          "A stone, my lord? I’ve given away half of what I own to be forgiven for something, and I didn’t know what. I’m not angry with {him:bearer}. I think that I’m going to be, when I’ve had some sleep.",
        ],
        told: [
          "I go out at night because I can’t sleep, my lord. My little girl died in the winter, and I walk about until it’s light. I never told them that. I suppose that they all wondered, and that nobody liked to ask me.",
        ],
      },
    },
  },

  oaths: {
    caller: {
      when: ({ hear }) => hear,
      lies: ["did"],
      claim: "I never took the {thing}, whatever the god may have seemed to say",
      punishedBy: ["pays"],
      owns: {
        did: "I took it. It’s behind the ovens, in a cloth. He was right about me, and I’ve gone from one god to another looking for one who’d say that he wasn’t.",
      },
    },
    owner: {
      when: ({ oaths = {} }) => oaths.caller && oaths.caller.sworn,
      lies: ["paid"],
      claim: "I asked the god honestly, and that nobody had told him what to answer",
      punishedBy: ["ownerPays"],
      owns: {
        paid: "I took {bearer} a goose, on the night before. I owed {caller} for some work, and I couldn’t pay, and I thought that nobody would let a thief ask me for money.",
      },
    },
  },

  judge: {
    unsure: [
      "It’s the god’s word against {caller}’s, my lord, and I don’t envy you. If you find for {caller}, then people will ask what the god is for. If you find for the god, and he was carried badly that day, then you’ll have punished somebody for the state of the road.",
    ],
    did: [
      "The god was right, my lord, or {bearer} was, and I’m not sure that I’d want to say which. {caller} took it. It’s only left to decide what {he:caller} should pay.",
    ],
    paid: [
      "{owner} bought the god’s answer for a goose, my lord. I’d be careful how that’s told, because the high priest is standing just behind you.",
    ],
    stumbled: [
      "Nobody lied, my lord, and nobody was paid. A man hurt his foot. The {thing} is still missing, and we don’t know who has it.",
    ],
    told: [
      "They believed it before they asked, my lord, and so that was the answer they got. The {thing} is still missing, and {caller} has done nothing except walk about at night.",
    ],
  },

  advice: {
    unsure: {
      kind: [
        "how",
        "Somebody was standing under those poles. I’d ask {bearer} how it’s done, and I’d go on asking for as long as he looks uncomfortable.",
      ],
      harsh: [
        "pays",
        "The god has answered. If people see that you’ll hear a complaint against him, they’ll bring you one every day. Let {caller} pay for the {thing}.",
      ],
      sly: [
        "temple",
        "I’d have the pair of them give something to the temple. The priests will say that you were wise, and nobody will ask again who took it.",
      ],
    },
    did: {
      kind: [
        "gift",
        "{He:caller} has been frightened half to death already. I’d give {owner} something for the loss, and let {caller} go home and be ashamed.",
      ],
      harsh: [
        "pays",
        "{He:caller} stole it, and then {he:caller} called the god a liar. Let {him:caller} pay.",
      ],
      sly: ["pays", "Make {him:caller} pay. The god looks well out of it, and so do you."],
    },
    paid: {
      kind: [
        "clear",
        "I’d say in front of all of them that {caller} did nothing. It was in front of all of them that {he:caller} was shamed.",
      ],
      harsh: [
        "ownerPays",
        "{owner} bribed a god to ruin a neighbour. I’d make {him:owner} pay for that until {he:owner}’s old.",
      ],
      sly: [
        "clear",
        "Clear {caller}, and don’t mention the goose. If people hear what the god’s answer costs, they’ll all start saving up.",
      ],
    },
    stumbled: {
      kind: [
        "clear",
        "I’d tell them that {caller} did nothing, and I’d tell them about the stone as well. They’ll laugh, and it may be the best thing that could happen.",
      ],
      harsh: [
        "clear",
        "Then {caller} isn’t a thief, and you’ll have to say so. I’d have that road mended too.",
      ],
      sly: [
        "gift",
        "Buy {owner} another {thing}, and let it be forgotten. I wouldn’t tell anybody that the god can trip.",
      ],
    },
    told: {
      kind: [
        "clear",
        "{He:caller} lost a child, and they took {him:caller} for a thief because {he:caller} couldn’t sleep. I’d say so to them, slowly.",
      ],
      harsh: ["clear", "It was gossip, with a god on top of it. Clear {caller}, and send them all home."],
      sly: [
        "gift",
        "Nobody will thank you for telling a whole village that it was unkind. Buy {owner} a new {thing}, and say nothing.",
      ],
    },
  },

  ways: {
    pays: {
      t: "The god has spoken. {caller} will pay for the {thing}.",
      style: "harsh",
      did: "You upheld the god’s word against {caller}",
      tags: { gods: 2, justice: 1, mercy: -1 },
      reply: {
        who: "caller",
        mood: "hurt",
        text: {
          did: [
            "Yes, my lord. I’ll pay {him:owner}, and I’ll bring the god something too, because I’ve been to two other villages telling people that he was mistaken. I’d rather do that part when nobody is about.",
          ],
          any: [
            "Then I’ll pay for it, my lord. I’ll have to sell my tools, so I don’t know what I’ll do after that. I had thought that if I could only get as far as you, there’d be somebody who could tell {him:owner} to ask again.",
          ],
        },
      },
    },
    clear: {
      t: "{caller} is no thief, and I’ll say so in front of everybody.",
      style: "fair",
      did: "You cleared {caller}, whom the god had named",
      tags: { justice: 2, truth: 1, gods: -1 },
      reply: {
        who: "caller",
        mood: { did: "afraid", any: "pleased" },
        text: {
          did: [
            "Thank you, my lord. I don’t know what to say to you. No, I’m quite well. I’d only thought that it would feel different from this.",
          ],
          any: [
            "Would you say it in our street, my lord, and not only here? I know that it’s a long way to come. But it’s the baker, and the baker’s wife, and the children who follow me about and shout it, and they’ll never believe me if I’m the one who tells them.",
          ],
        },
      },
    },
    ownerPays: {
      t: "{owner} will pay {caller} for the shame of it.",
      did: "You made {owner} pay for having {caller} shamed",
      tags: { justice: 1, truth: 1, gods: -1 },
      reply: {
        who: "owner",
        mood: "hurt",
        text: {
          paid: [
            "I’ll pay it, my lord. It’ll come to about ten times what I owed {him:caller} for the roof. I worked it out while you were speaking.",
          ],
          any: [
            "I’ve lost my {thing}, my lord, and now I’m to pay as well, because I asked a question. I only did what my father did, and his father. If we aren’t to ask the god, then I wish that somebody would tell us whom we should ask.",
          ],
        },
      },
    },
    gift: {
      t: "I’ll give {owner} another {thing}, and nobody will pay.",
      style: "kind",
      cost: { gold: 1 },
      did: "You paid for a stolen {thing} yourself",
      tags: { mercy: 2, justice: -1 },
      reply: {
        who: "owner",
        mood: "calm",
        text: [
          "That’s generous of you, my lord, and I’ll look after it. It won’t be the same one, but I expect that you know that. May I ask you what I should say to people about {caller}? They’ll all want to know which it was.",
        ],
      },
    },
    temple: {
      t: "You’ll each bring a gift to the temple, and that will be the end of it.",
      style: "greedy",
      did: "You made {caller} and {owner} both pay the temple",
      tags: { gods: 1, justice: -2, wealth: 1 },
      reply: {
        who: "owner",
        mood: "hurt",
        text: [
          "Both of us, my lord? Then I’ve lost a {thing} and a gift for the temple, and {caller} has lost {his:caller} good name and a gift for the temple. I can’t see that either of us will sleep any better for it.",
        ],
      },
    },
  },

  reports: {
    pays: [
      "I dealt with that matter of the god’s answer, Pharaoh. {caller} will pay for the {thing}. I thought it better not to be seen to argue with him.",
    ],
    clear: [
      "I’ve told {caller} that nobody will call {him:caller} a thief, Pharaoh, whatever the god may have done in the street. The priests weren’t pleased, and I’d go carefully with them for a week or two.",
    ],
    gift: [
      "I bought {owner} another {thing}, Pharaoh, and sent them both home. It seemed to me that it would cost you less than an answer.",
    ],
    temple: [
      "They’ve each given something to the temple, Pharaoh, and they’ve agreed to say no more about it. I saw the gifts handed over myself.",
    ],
  },

  echoes: {
    pays: {
      did: {
        months: [3, 8],
        who: "caller",
        mood: "calm",
        text: "I’ve finished paying {owner} for the {thing}, my lord. I go and help to sweep the god’s street before the festivals now, and nobody asked me to. {bearer} nods at me when they carry him past. I’ve wondered since then what it was that he saw, but I don’t think that I’ll ask him.",
      },
      paid: {
        months: [2, 7],
        who: "bearer",
        mood: "afraid",
        text: "I carry the god in {caller}’s village, my lord. You made {caller} pay for a {thing} because he came forward at {his:caller} name. It was me who came forward. {owner} gave me a goose for it. I’ve put the poles on my shoulder at three festivals since then, and each time he’s been so heavy that I’ve wept.",
        opts: [
          {
            t: "{caller} will have it all back, and {owner} will pay it.",
            did: "You put it right for {caller}, whom the god had wrongly named",
            tags: { justice: 2, truth: 2 },
            text: "Thank you, my lord. I’ll tell {caller} myself. And I’ll give up my place under the poles, because I don’t think that I ought to be so near to him.",
          },
          {
            t: "Say nothing. People need to believe in him.",
            did: "You kept quiet about a bribed god",
            tags: { truth: -3, justice: -2, gods: 1 },
            text: "I thought that perhaps they did, my lord, and that’s why I’ve said nothing until now. I’ll go on carrying him, then. I’d hoped that you’d tell me to stop.",
          },
        ],
      },
      stumbled: {
        months: [2, 7],
        who: "owner",
        mood: "hurt",
        text: "I’ve found my {thing}, my lord. A pedlar was selling it two villages down the river, and he told me quite cheerfully where he’d got it. {caller} has sold {his:caller} tools to pay me. I’ve been to {his:caller} house three times to tell {him:caller}, and I’ve turned round at the door each time.",
        opts: [
          {
            t: "Go back, knock, and take all of it with you.",
            did: "You sent {owner} to put it right with {caller}",
            tags: { justice: 2, kin: 1 },
            text: "Yes, my lord. I think that I only needed to have it be an order.",
          },
          {
            t: "I’ll have the tools bought back for {him:caller}.",
            cost: { gold: 1 },
            did: "You bought back {caller}’s tools",
            tags: { justice: 1, mercy: 2 },
            text: "Then I’ll carry them there, my lord. {He:caller} may throw one of them at me, and I’d understand it if {he:caller} did.",
          },
        ],
      },
      told: {
        months: [3, 9],
        who: "vizier",
        mood: "hurt",
        text: "You’ll remember {caller}, my lord, whom the god named over a {thing}. {He:caller} has left the village. Somebody asked at last why {he:caller} used to walk about at night, and it was because of a child who’d died. They’ve been putting bread out on {his:caller} step since then, although the house is empty.",
      },
    },
    clear: {
      did: {
        months: [3, 8],
        who: "caller",
        mood: "afraid",
        text: "You told them all that I wasn’t a thief, my lord, and they believed you. They’ve been so kind to me. They brought me food, and the children made me a wreath. I took that {thing}. I’ve still got it, and I can’t eat any of the food.",
        opts: [
          {
            t: "Take it back to {owner}, and tell them what you’ve told me.",
            did: "You made {caller} own up to a whole village",
            tags: { truth: 2, justice: 1 },
            text: "All of them, my lord? Yes. I knew that you’d say so. I think that I’ll begin with the children.",
          },
          {
            t: "Put it where {owner} will find it, and be good to them all.",
            did: "You let {caller} put a stolen {thing} back in secret",
            tags: { mercy: 2, truth: -1 },
            text: "I’ll do it tonight, my lord. And I’ll mend the baker’s roof, and I won’t let him pay me. He’s going to think that I’m a saint, and I’ll have to bear that.",
          },
        ],
      },
      paid: {
        months: [2, 6],
        who: "vizier",
        text: "There’s been some trouble over {owner}, my lord, who had {caller} named by the god. {He:owner} asked the god another question at the last festival, and not one of the eight men would pick up the poles until {he:owner}’d gone home. Nobody has told me the reason, but I believe that there was a goose in it.",
      },
      any: {
        months: [3, 9],
        who: "caller",
        mood: "pleased",
        text: "You sent somebody to our street to say that I wasn’t a thief, my lord. The baker shut his door while it was being said, and the next morning there was a loaf on my step. {owner} never found the {thing}. We looked for it together for most of a day, and we got as far as talking about other things.",
      },
    },
    ownerPays: {
      did: {
        months: [2, 7],
        who: "bearer",
        mood: "hurt",
        text: "I carry the god, my lord, in the village where {owner} lost a {thing}. You made {owner} pay {caller} for the shame of being named. I’ve dug up what was behind the ovens, and I’ve brought it with me. I didn’t say so at the time, because nobody asked me what I’d seen, and I was afraid of how it would look.",
        opts: [
          {
            t: "Then {caller} will pay it all back, and more.",
            did: "You turned your judgement round against {caller}",
            tags: { justice: 2, truth: 1 },
            text: "I’ll take the {thing} to {owner}, my lord. I’d like to have one part of this that’s pleasant to do.",
          },
          {
            t: "Give it back to {owner}, and let the rest be.",
            did: "You let a thief off, to spare a judgement of yours",
            tags: { truth: -1, justice: -1, mercy: 1 },
            text: "{He:owner}’ll ask me where I got it, my lord. I’ll say that the god told me. It isn’t so very far from what happened.",
          },
        ],
      },
      paid: {
        months: [3, 8],
        who: "caller",
        mood: "calm",
        text: "{owner} has paid me what you said, my lord, and what {he:owner} owed me for the roof before that. {He:owner} counts it out on my step, and we don’t speak. I took part of it to the temple. I told the god that I was sorry for what I’d been thinking about him.",
      },
      any: {
        months: [3, 9],
        who: "vizier",
        text: "Nobody in {caller}’s village has asked the god anything since you made {owner} pay for asking, my lord. They’ve lost a goat and a set of weights there since the spring, and each time they’ve looked at one another and gone indoors. The high priest has mentioned it to me twice.",
        opts: [
          {
            t: "Tell them that they may ask him, as they always have.",
            did: "You told a village that it might ask the god again",
            tags: { gods: 2, old: 1 },
            text: "I’ll have it said at the festival, my lord. I might suggest that they mend the road first.",
          },
          {
            t: "Tell them to bring such things to a judge.",
            did: "You told a village to ask a judge, and not the god",
            tags: { gods: -2, justice: 2 },
            text: "They’ll say that a judge can be bribed, my lord. I suppose that they’ll have learned by now that it isn’t only judges.",
          },
        ],
      },
    },
    gift: {
      did: {
        months: [3, 8],
        who: "owner",
        text: "You were good enough to give me a new {thing}, my lord, and I’ve come because now I have two. The old one was on my step this morning, washed. I think that I know who put it there. I’ve decided to be out this evening, so that {he:caller} needn’t see me when {he:caller} goes by.",
      },
      any: {
        months: [3, 9],
        who: "caller",
        mood: "hurt",
        text: "You gave {owner} a new {thing}, my lord, and it was kind. But you never said whether I took the old one. They’ve talked about it in our street ever since then. Half of them say that you were sorry for me, and the other half say that you knew. I’d like to ask you which it was.",
        opts: [
          {
            t: "You didn’t take it. I’ll have that said in your street.",
            did: "You cleared {caller}’s name, late",
            tags: { justice: 2, truth: 1 },
            text: "Thank you, my lord. I’d have been glad of it sooner, but I’m glad of it.",
          },
          {
            t: "I never found out.",
            did: "You told {caller} that you didn’t know",
            tags: { truth: 2, justice: -1 },
            text: "No, my lord. I see that it’s an honest answer. I’ll tell them that you said so, and I don’t suppose that it’ll help.",
          },
        ],
      },
    },
    temple: {
      any: {
        months: [3, 9],
        who: "priest",
        text: "I’ve come about the two who gave us gifts over a {thing}, Pharaoh. We’ve had eleven people since then who were told by their neighbours to bring us something and stop arguing. I don’t say that we aren’t grateful for the geese. But not one of them has asked the god a question, and I think that he misses it.",
      },
    },
    left: {
      any: {
        months: [1, 4],
        who: "vizier",
        text: "You never heard {caller}, my lord, who’d been named by the god over a {thing}. {He:caller} has been to four gods now, up and down the river. One of them said yes, one said no, and two of them stood still. {He:caller} has gone home to think about it.",
      },
    },
  },
};
