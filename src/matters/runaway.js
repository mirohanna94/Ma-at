// Somebody ran away from the house where they worked, and has been brought back. They won't say why they went.
//
// Officers really did follow people who had run, past the last fort and into the desert, and wrote home about the tracks.
import { pick } from "../rules/random.js";
import { nature } from "./asking.js";
import { draw, stranger } from "./tools.js";

const HOUSES = [
  { place: "weaving house", work: "weaves", makes: "linen" },
  { place: "pottery", work: "carries the clay", makes: "jars" },
  { place: "brewery", work: "washes the jars", makes: "beer" },
  { place: "press house", work: "turns the press", makes: "oil" },
  { place: "dye house", work: "stirs the vats", makes: "red cloth" },
];
const FOUND = [
  {
    found: "at the last well before the desert, with one sandal",
    far: "the last well",
  },
  {
    found: "among the reeds below the ferry, up to {his:runner} neck in the water",
    far: "the ferry",
  },
  {
    found: "asleep in an empty tomb on the west bank",
    far: "the tombs",
  },
  {
    found: "on a cattle boat, under the hides",
    far: "the landing place",
  },
];

export const runaway = {
  id: "runaway",
  weight: 4,
  title: "{runner}, who ran away from a {place}",

  make() {
    return {
      truth: { beaten: 3, love: 2, stole: 3, saw: 3 },
      people: {
        caller: { ...stranger("Runs a workshop"), ...nature() },
        runner: { ...stranger(pick(["Ran away", "Was brought back"]), { young: true }), ...nature() },
        friend: { ...stranger("Works at the next bench"), ...nature() },
      },
      parts: { ...draw("runaway.houses", HOUSES), ...draw("runaway.found", FOUND) },
    };
  },

  open: {
    who: "caller",
    mood: "angry",
    text: [
      "{runner} {work} in my {place}, my lord, or {he:runner} did until the new moon. {He:runner} went over the wall in the night without a word to anybody. Your Medjay found {him:runner} {found}. I’ve fed {him:runner} for six years, and I’d like {him:runner} back, and I’d like the others to see {him:runner} come back.",
      "I’m not a hard person, Pharaoh, and I don’t like to stand here and complain about somebody so young. But I’ve a {place} to run, and {runner} is bound to work in it for four more years. {He:runner} ran away. They found {him:runner} {found}, and {he:runner} won’t tell me why {he:runner} went.",
      "They’ve brought {runner} back to me, my lord, and {he:runner} won’t come through the door. {He:runner} sat down in the road, and it took two of them to lift {him:runner}. They’d found {him:runner} {found}. If the others learn that one can simply leave, I’ll have nobody to make the {makes}.",
    ],
  },

  asks: {
    hear: {
      t: "{runner}, why did you run?",
      who: "runner",
      mood: { beaten: "afraid", love: "calm", stole: "afraid", saw: "afraid" },
      text: {
        beaten: [
          "I’d rather not say it with {him:caller} standing there, my lord. I dropped things. I’ve always dropped things. It’s very hot in there, and one gets tired, and then one drops something, and then it’s one’s own fault.",
        ],
        love: [
          "I meant to come back, my lord. I only wanted four days. I asked for them, and I was told that nobody could be spared before the harvest, and it wouldn’t have waited until the harvest.",
        ],
        stole: [
          "I was tired of it, my lord. I’m young, and I wanted to see the sea. I’ve heard that it’s bigger than the river. That’s all that there is to it, and I’m sorry that everybody has had so much trouble.",
        ],
        saw: [
          "It’s better if I don’t tell you, my lord. I don’t mean that I won’t. I mean that you’d have to do something about it, and then I’d still have to walk home.",
        ],
      },
    },
    treat: {
      t: "{caller}, how do you treat the people who work for you?",
      who: "caller",
      mood: { beaten: "angry", love: "calm", stole: "calm", saw: "afraid" },
      text: {
        beaten: [
          "As I was treated myself, my lord, when I was their age. I had a good master and I hated him, and he made me what I am. Young people drop things on purpose. You have to be firm with them, or there’d be nothing left in one piece.",
        ],
        love: [
          "Well enough, I think, my lord. They have meat at the festivals. I did say no to {him:runner} about something, a week or so before. {He:runner} wanted some days off, and I was busy, and I don’t believe that I asked what for.",
        ],
        stole: [
          "They eat what I eat, my lord, and at the same table. That’s what I can’t get over. {runner} had been laughing at supper that very night. I went round every bed in the morning to see whether anybody knew what I’d done to upset {him:runner}.",
        ],
        saw: [
          "Very well, my lord. You may ask any of them. I’d only say that {runner} makes things up. {He:runner} has a lively mind, and I wouldn’t want you to be troubled by anything that {he:runner} might say.",
        ],
      },
    },
    chase: {
      t: "Let me hear from the Medjay who found {him:runner}.",
      who: "medjay",
      text: {
        beaten: [
          "We followed the tracks for two days, Pharaoh. {He:runner} never once went near a house to ask for food. When we came up to {him:runner}, {he:runner} put {his:runner} arms over {his:runner} head and stood quite still, and waited. My men didn’t care for that. One of them gave {him:runner} his cloak.",
        ],
        love: [
          "It was an odd trail to follow, Pharaoh. Most of them go away from people, and this one went from village to village, asking for somebody. They’d all been kind to {him:runner}. One old woman wouldn’t tell us which way {he:runner}’d gone until I’d promised to be polite.",
        ],
        stole: [
          "{He:runner} knew that we were behind {him:runner}, Pharaoh. The tracks go round in a ring at one place, beside some rocks, and then on again much faster. We didn’t stop to look at the rocks. I’ve been thinking since then that perhaps we should have.",
        ],
        saw: [
          "{He:runner} was glad to see us, Pharaoh, and that’s not usual. {He:runner} asked me twice whether we came from you or from {caller}. When I said that we came from you, {he:runner} sat down and slept for half a day.",
        ],
      },
    },
    friend: {
      t: "Who works beside {him:runner}? Let me talk to them alone.",
      who: "friend",
      when: ({ hear, treat }) => hear && treat,
      shows: true,
      mood: { beaten: "hurt", love: "calm", stole: "afraid", saw: "afraid" },
      text: {
        beaten: [
          "It’s the stick, my lord. It hangs beside the door, and it has a name. {runner} had it four times in the last month, and the last time was because {he:runner}’d cried at the time before. We could all have gone over the wall that night. {He:runner} was the only one of us who did it.",
        ],
        love: [
          "It’s {his:runner} mother, my lord. She was ill, and word came down on a boat, and {he:runner} asked for four days and didn’t get them. {He:runner} was too proud to say what they were for. I don’t know whether {he:runner} got there. {He:runner} hasn’t said, and I didn’t like to ask.",
        ],
        stole: [
          "{caller} keeps some silver in the wall, my lord, behind the third shelf. We aren’t supposed to know about it. It isn’t there now. I was hoping that {caller} had moved it. {He:caller} hasn’t looked, because {he:caller}’s been so worried about {runner}.",
        ],
        saw: [
          "Half of the {makes} that we make is marked for the temple, my lord, and at night the marks are washed off, and it goes out by the back. {runner} came down for some water and saw it. {caller} was very nice to {him:runner} the next day, and gave {him:runner} new sandals. Then {he:runner} ran.",
        ],
      },
    },
    last: {
      t: "I know why you ran, {runner}. Is there anything that you want to say?",
      who: "runner",
      mood: { beaten: "calm", love: "hurt", stole: "afraid", saw: "calm" },
      when: ({ known }) => known,
      text: {
        beaten: [
          "Only that I didn’t break the big jar, my lord. I broke the others. The big one was already cracked, and I’d told {him:caller} so.",
        ],
        love: [
          "I was a day too late, my lord. They’d already wrapped her. My aunt had kept a bit of her hair for me, and I had it with me until they found me, and I think that I dropped it there. I don’t mind about the work. I’ll do the work.",
        ],
        stole: [
          "I’d have sent it back, my lord, once I’d got started. That’s what I told myself. I buried it by some rocks, and I could find it again. {He:caller} was never unkind to me. I think that if {he:caller} had been, I’d have felt better about it.",
        ],
        saw: [
          "That I’d like not to have to go back there, my lord. And there are eleven others in that house, and they’ve all seen it. They won’t have told you, because they’ve got nowhere to run to.",
        ],
      },
    },
  },

  oaths: {
    runner: {
      when: ({ hear }) => hear,
      lies: ["stole"],
      claim: "I took nothing with me when I ran",
      punishedBy: ["back"],
      owns: {
        stole:
          "I took the silver. It was in the wall behind the third shelf. I buried it by some rocks when I heard them coming after me, and {he:caller} doesn’t even know that it’s gone.",
      },
    },
    caller: {
      when: ({ oaths = {} }) => oaths.runner && oaths.runner.sworn,
      lies: ["beaten", "saw"],
      claim: "I never gave {runner} any reason to run",
      punishedBy: ["pays"],
      owns: {
        beaten:
          "I beat {him:runner}. I’ve a stick beside the door. I was beaten, and I swore when I was small that I’d never do it to anybody, and I couldn’t tell you which day it was that I began.",
        saw: "I’ve been selling what belongs to the temple. {runner} saw it. I never touched {him:runner}. I gave {him:runner} some sandals, and I told {him:runner} how easily people drown.",
      },
    },
  },

  judge: {
    unsure: [
      "{runner} is bound to that house for four more years, my lord, and nobody disputes it. But people don’t often sit down in the road for nothing. You may send {him:runner} back, or you may not, and I’d feel easier if we knew what we were sending {him:runner} back to.",
    ],
    beaten: [
      "We know about the stick now, my lord. {caller} has the right to {his:runner} work. I don’t think that anybody ever meant it to be a right to that.",
    ],
    love: [
      "{He:runner} ran to see {his:runner} mother, my lord, and {he:runner} was too late. {caller} would have let {him:runner} go if {he:caller}’d asked what it was for, and I believe that {he:caller} knows it.",
    ],
    stole: [
      "{runner} took {caller}’s silver, my lord, and {caller} has been worrying about whether {he:runner}’s been getting enough to eat.",
    ],
    saw: [
      "{caller} has been stealing from the temple, my lord, and {runner} ran because {he:runner} knew it. I’d been thinking of this as a small matter.",
    ],
  },

  advice: {
    unsure: {
      kind: [
        "treat",
        "I’d ask {caller} how people are treated in that house, and I’d watch {runner} while {he:caller} answers. After that I’d want a word with whoever works at the next bench.",
      ],
      harsh: [
        "back",
        "{He:runner} is bound for four years, and {he:runner} ran. If {he:runner} doesn’t go back, nobody will stay.",
      ],
      sly: [
        "mine",
        "{He:runner} doesn’t want to be there, and {caller} can’t keep {him:runner}. I’d put {him:runner} to work for you, and then you’ve pleased yourself, at least.",
      ],
    },
    beaten: {
      kind: ["free", "I wouldn’t send a dog back there. Let {him:runner} go."],
      harsh: ["pays", "I’m not against a stick, but that one has a name. I’d make {caller} pay for it."],
      sly: [
        "here",
        "Take {him:runner} in here. {He:runner}’ll remember it for the rest of {his:runner} life.",
      ],
    },
    love: {
      kind: [
        "free",
        "{He:runner} asked for four days. I’d let {him:runner} go home, so that {he:runner} can sit with {his:runner} aunt for a while.",
      ],
      harsh: [
        "back",
        "I’m sorry for {him:runner}, but {he:runner} said that {he:runner}’d do the work. Send {him:runner} back, and tell {caller} to ask what for, the next time.",
      ],
      sly: [
        "back",
        "Send {him:runner} back. {caller} is ashamed, and that’s a good time to go and work for somebody.",
      ],
    },
    stole: {
      kind: [
        "back",
        "I think that {caller} would take {him:runner} back, silver or no silver. I’d let that happen. It’ll be a harder punishment than anything that you could think of.",
      ],
      harsh: ["back", "Send {him:runner} back, and have {him:runner} dig up that silver on the way."],
      sly: ["mine", "I’d keep {him:runner}, and I’d go and have a look at those rocks."],
    },
    saw: {
      kind: [
        "here",
        "{He:runner} can’t go back there, and {he:runner} oughtn’t to be out on the road alone either. Give {him:runner} a place here, where people can see {him:runner}.",
      ],
      harsh: [
        "pays",
        "{caller} robbed the god, and frightened a child to hide it. I’d take everything that {he:caller} has.",
      ],
      sly: [
        "here",
        "I’d keep {runner} very close to you. As long as you have {him:runner}, {caller} will do whatever you like.",
      ],
    },
  },

  ways: {
    back: {
      t: "{runner} goes back, and works the four years.",
      style: "harsh",
      did: "You sent {runner} back to the {place} that {he:runner} had run from",
      tags: { old: 1, justice: 1, mercy: -2 },
      reply: {
        who: "runner",
        mood: { beaten: "afraid", saw: "afraid", any: "calm" },
        text: {
          beaten: [
            "Yes, my lord. May I ask for one thing? Could somebody walk with us as far as the door, and stay for a while, and look at what hangs beside it? I wouldn’t ask them to say anything.",
          ],
          love: [
            "Yes, my lord. I said that I’d do the work. If we go past {far} on the way, I’d like to stop there for a moment, to look for something.",
          ],
          stole: [
            "Back there, my lord? {He:caller}’ll have kept my supper for me. I know that {he:caller} will. I’d thought that you were going to do something else.",
          ],
          saw: [
            "Then I’d like you to remember my name, my lord. I’m {runner}, and I can swim. I’ve been able to swim since I was four. I’d like as many people as possible to know that.",
          ],
        },
      },
    },
    free: {
      t: "{runner} doesn’t go back. {He:runner} may go where {he:runner} likes.",
      style: "kind",
      did: "You let {runner} go free from a {place}",
      tags: { mercy: 2, old: -1 },
      reply: {
        who: "runner",
        mood: { stole: "afraid", any: "pleased" },
        text: {
          stole: [
            "Free, my lord? Today? I ought to say something. No, it’s nothing. I’ll go, then, before I say it.",
          ],
          any: [
            "I don’t know where I like, my lord. Nobody’s ever asked me that before. I think that I’ll go and stand by the river first, and see how it feels when there’s nobody behind me.",
          ],
        },
      },
    },
    here: {
      t: "{runner} will work here, where I can see that {he:runner}’s well.",
      style: "fair",
      did: "You took {runner} in at the palace",
      tags: { mercy: 2, justice: 1 },
      reply: {
        who: "caller",
        mood: { saw: "afraid", any: "angry" },
        text: {
          saw: [
            "In the palace, my lord? With you? I wonder whether that’s wise. {He:runner} tells such stories. I’d be glad to forgive {him:runner} and say no more about it, truly I would.",
          ],
          any: [
            "Then {he:runner}’s done better by running than the other eleven have done by staying, my lord, and they’ll all have worked that out before I get home. I don’t say that you’re wrong. I only have to go back and stand in front of them.",
          ],
        },
      },
    },
    pays: {
      t: "{caller} will pay {runner} for what was done to {him:runner}.",
      did: "You made {caller} pay {runner}, who had run away",
      tags: { justice: 2, mercy: 1, old: -1 },
      reply: {
        who: "caller",
        mood: "hurt",
        text: {
          beaten: [
            "I’ll pay it, my lord. And I’ll take the stick down. I’ve had it since I was {runner}’s age. It was used on me first.",
          ],
          saw: [
            "I’ll pay whatever you say, my lord, and I’ll pay it today. I’d hoped that you wouldn’t need to go into where the money comes from.",
          ],
          any: [
            "I’m to pay {him:runner}, my lord? I’ve fed {him:runner} for six years, and I sat up with {him:runner} when {he:runner} had the fever. I’ll do it. I’d only like somebody to tell me what it was that I did.",
          ],
        },
      },
    },
    mine: {
      t: "If {he:runner} won’t work there, then {he:runner} can work in my quarry.",
      style: "greedy",
      reports: "free",
      did: "You sent {runner} to the quarry for running away",
      tags: { mercy: -3, justice: -2, wealth: 1 },
      reply: {
        who: "caller",
        mood: "hurt",
        text: [
          "The quarry, my lord? {He:runner}’s hardly grown. I came here because I wanted {him:runner} home. If I’d thought that it would end like this, I’d have told your Medjay that I’d never seen {him:runner} before.",
        ],
      },
    },
  },

  reports: {
    back: [
      "I sent {runner} back to the {place}, Pharaoh. {He:runner}’s bound to it for four years, and it seemed to me that I had no choice. {He:runner} didn’t say anything at all.",
    ],
    free: [
      "I let {runner} go, Pharaoh. {caller} will find somebody else. I asked {him:runner} where {he:runner} was going, and {he:runner} said that it was none of my business, so I think that {he:runner}’ll be all right.",
    ],
    here: [
      "I’ve found some work for {runner} in the kitchen yard, Pharaoh. {caller} wasn’t happy with me, but there’s always somebody who wants carrying done here.",
    ],
  },

  echoes: {
    back: {
      beaten: {
        months: [2, 6],
        who: "friend",
        mood: "hurt",
        text: "I work beside {runner} at the {place}, my lord. You sent {him:runner} back to us. {He:runner} can’t use {his:runner} left hand now, and {caller} says that {he:runner} fell. I’ve come over the wall myself to tell you this. I don’t suppose that I can go back either.",
        opts: [
          {
            t: "Neither of you will. Bring {him:runner} here, and {caller} will answer to me.",
            did: "You took {runner} and {friend} away from {caller}",
            tags: { justice: 2, mercy: 2 },
            text: "I’ll go and fetch {him:runner} now, my lord, if I may take one of your guards with me. I’d like to go in by the front door.",
          },
          {
            t: "You’re bound to that house too. Go home.",
            did: "You sent {friend} back to {caller}’s stick",
            tags: { mercy: -3, old: 1 },
            text: "I told the others that I’d be back by tonight if you wouldn’t hear me, my lord. They’re holding the ladder. I’ll tell them that you did hear me.",
          },
        ],
      },
      love: {
        months: [3, 9],
        who: "caller",
        mood: "calm",
        text: "I found out where {runner} had been going, my lord. I’ve been sharp with {him:runner} for a month, and all that time {he:runner} was grieving, and {he:runner} never told me. I’ve made a rule now, that anybody may have four days for a mother. Three of them have asked me already. One of them has asked me twice, and I’m trying not to look into it.",
      },
      stole: {
        months: [2, 7],
        who: "caller",
        mood: "hurt",
        text: "I’ve had some silver put back, my lord. I hadn’t known that it was gone. It was in the wall this morning, with sand all over it, in a place that I’d thought nobody knew about. {runner} has been working like three people since you sent {him:runner} home, and {he:runner} won’t look at me. What ought I to do about it?",
        opts: [
          {
            t: "Tell {him:runner} that you’ve found it, and that it’s over.",
            did: "You told {caller} to forgive {runner}",
            tags: { mercy: 2, truth: 1 },
            text: "I’ll do it at supper, my lord. No, I’ll do it before supper, or {he:runner} won’t be able to eat.",
          },
          {
            t: "Have {him:runner} brought to me. That was theft.",
            did: "You had {runner} brought back for a theft {he:runner} had put right",
            tags: { justice: 1, mercy: -2 },
            text: "I didn’t come here to give {him:runner} up, my lord. I only wanted to ask somebody. I think that I’ll say I counted it wrongly.",
          },
        ],
      },
      saw: {
        months: [1, 4],
        who: "medjay",
        mood: "hurt",
        text: "We’ve found {runner} again, Pharaoh, the one who ran from the {place}. {He:runner} was in the river. {He:runner} was alive, and holding on to a mooring post, and {he:runner} says that {he:runner} was pushed. {He:runner} told me something about temple goods as well. I believe {him:runner}. I’d like your word before I go and knock on {caller}’s door.",
        opts: [
          {
            t: "Go and knock on it.",
            did: "You had {caller} seized for robbing the temple",
            tags: { justice: 3, gods: 1 },
            text: "Thank you, Pharaoh. I’ve got twenty men in the lane already. I was fairly sure of what you’d say.",
          },
          {
            t: "Bring {runner} here first, where {he:runner}’ll be safe.",
            did: "You had {runner} brought to safety",
            tags: { mercy: 2, justice: 1 },
            text: "{He:runner}’s outside, Pharaoh, in my cloak. {He:runner} won’t let go of the doorpost, so you may have to come to {him:runner}.",
          },
        ],
      },
    },
    free: {
      beaten: {
        months: [3, 9],
        who: "runner",
        mood: "pleased",
        text: "You let me go free from the {place}, my lord. I’m with a potter now. I dropped a bowl on my first day, and I put my arms over my head, and he asked me what I was doing. He dropped one himself, after that, to keep me company. I don’t think that I’ve broken one since.",
      },
      love: {
        months: [3, 9],
        who: "runner",
        mood: "calm",
        text: "I went home, my lord, when you let me go. My aunt’s old, and she can’t manage the goats, so I’ve stayed. I go and sit with my mother in the evenings. I found the bit of her hair. It was by {far}, just where they’d found me, and somebody had hung it on a thorn so that it wouldn’t be trodden on.",
      },
      stole: {
        months: [2, 7],
        who: "caller",
        mood: "hurt",
        text: "You let {runner} go, my lord, and I wasn’t angry about it for long. I put some bread by for {him:runner}, for the road. Last week I went to my silver, to pay for the flour, and there was only a hole in the wall. I’ve been trying to believe that it was somebody else.",
        opts: [
          {
            t: "I let {him:runner} go, so I’ll make up the silver.",
            cost: { gold: 1 },
            did: "You paid {caller} for what {runner} had stolen",
            tags: { justice: 2, mercy: 1 },
            text: "Thank you, my lord. If anybody should see {him:runner}, I’d like {him:runner} to be told that there was bread.",
          },
          {
            t: "You should have looked before you came to me.",
            did: "You blamed {caller} for being robbed",
            tags: { justice: -2 },
            text: "Yes, my lord. It didn’t enter my head. I was only thinking that {he:runner}’d gone out without a cloak.",
          },
        ],
      },
      saw: {
        months: [2, 6],
        who: "priest",
        mood: "angry",
        text: "Something has been left at the temple gate, Pharaoh. It’s a sack of clay seals with our own mark on them, washed off. There was a drawing with it, of a house with a back door. I’m told that somebody young put it there, and ran. I believe that it’s {caller}’s {place}. Did you know anything about this?",
        opts: [
          {
            t: "I did. I ought to have told you.",
            did: "You owned that you’d kept a temple theft to yourself",
            tags: { truth: 2, gods: 1, justice: 1 },
            text: "Then I’m obliged to you for saying so, Pharaoh. I’d have found it out, and we’d both have been sorry.",
          },
          {
            t: "No. Do what you like about it.",
            did: "You left the high priest to deal with {caller}",
            tags: { truth: -2, gods: 1 },
            text: "I intend to. I’ve a list of everything that never reached us since the spring, and I’m going to read it to {him:caller} from beginning to end.",
          },
        ],
      },
    },
    here: {
      stole: {
        months: [2, 7],
        who: "runner",
        mood: "afraid",
        text: "I’ve been here since you took me in, my lord, and everybody’s been good to me. That’s twice now. I stole some silver from {caller} before I ran. I went to dig it up on my free day, and I sat and looked at it, and I found that I’d much rather have the kitchen. It’s in this bag.",
        opts: [
          {
            t: "Then take it to {caller} yourself.",
            did: "You sent {runner} to give {caller} the silver back",
            tags: { truth: 2, justice: 1 },
            text: "By myself, my lord? {He:caller}’ll want to give me something to eat. All right. I’ll go before I’ve thought about it any more.",
          },
          {
            t: "I’ll see that {caller} gets it. Go back to your work.",
            did: "You gave {caller}’s silver back for {runner}",
            tags: { mercy: 2 },
            text: "Thank you, my lord. Would you say that I was sorry? I’d say it, but I know that I’d cry, and then {he:caller} would.",
          },
        ],
      },
      saw: {
        months: [2, 6],
        who: "runner",
        mood: "calm",
        text: "I’ve slept every night since I came here, my lord, so I think I can say it now. {caller} sells what belongs to the temple. It has the temple’s mark on it, and they wash that off. I can show you the back door. I didn’t tell you before because I didn’t know yet whether you were in it.",
        opts: [
          {
            t: "Show my Medjay the door.",
            did: "You had {caller}’s temple thefts stopped",
            tags: { justice: 3, gods: 2 },
            text: "I will, my lord. There are eleven people in there who haven’t done anything. I’d like to go in first, so that they aren’t frightened.",
          },
          {
            t: "Let it be. You’re safe, and that’s enough.",
            did: "You let {caller} go on robbing the temple",
            tags: { justice: -3, gods: -2 },
            text: "Yes, my lord. I’ll go back to the kitchen. I hadn’t wanted to know that about you, so I’ll try to forget it.",
          },
        ],
      },
      any: {
        months: [3, 9],
        who: "vizier",
        mood: "pleased",
        text: "The young one whom you took in from that {place} is doing well, my lord. The cook says that {he:runner} gets up before anybody else, and that the yard has never been so clean. {He:runner} asked me whether there was a wall. I said that there was, and that the gate in it is open until dark, and {he:runner} went out to look at it, and came back in.",
      },
    },
    pays: {
      beaten: {
        months: [3, 8],
        who: "friend",
        mood: "pleased",
        text: "I work at {caller}’s {place}, my lord. {He:caller} burned the stick in front of us on the day that {he:caller} got home from here. We none of us knew where to look. {He:caller} shouts now instead, and then {he:caller} goes outside for a while. {runner} came by last week with a new cloak on, and {he:caller} asked {him:runner} how {he:runner} was.",
      },
      saw: {
        months: [2, 6],
        who: "vizier",
        text: "{caller} paid {runner} the whole sum on the same day, my lord, and I wondered at it. A {place} doesn’t earn so much in three years. I’ve had it looked into, and some of what {he:caller} paid with still had the temple’s mark on it.",
        opts: [
          {
            t: "Take all of it back for the temple, and shut the house.",
            did: "You shut {caller}’s {place} for robbing the temple",
            tags: { justice: 2, gods: 2, mercy: -1 },
            text: "Yes, my lord. There are eleven people working in it. I’ll see whether the temple can use them, since they’ve been working for it already.",
          },
          {
            t: "Let the temple run the house, and everybody in it stay.",
            did: "You gave {caller}’s {place} to the temple",
            tags: { justice: 2, gods: 1, mercy: 1 },
            text: "That’s neatly done, my lord. The high priest will want to know whether {caller} comes with it, and I’ll tell him no.",
          },
        ],
      },
      any: {
        months: [3, 8],
        who: "caller",
        mood: "hurt",
        text: "I’ve paid {runner} what you told me to, my lord, and I’ve had to let two of the others go so that I could do it. They ask me what it was that I did to {him:runner}. I tell them that the pharaoh knows. I’ve been hoping that you’d tell me, if I came by myself.",
        opts: [
          {
            t: "You did nothing. I judged you wrongly.",
            did: "You told {caller} that you’d judged wrongly",
            tags: { truth: 2, justice: 1 },
            text: "Oh. Then I’ve been lying awake over nothing, my lord. I’ve even been apologising to people. I don’t know whether to be glad.",
          },
          {
            t: "If you don’t know, then think harder.",
            did: "You left {caller} to wonder what {he:caller} had done",
            tags: { justice: -2, truth: -1 },
            text: "I’ve gone through all of it, my lord, back to the first day. I was short with {him:runner} once about a bucket. I’ll go through it again.",
          },
        ],
      },
    },
    mine: {
      any: {
        months: [2, 7],
        who: "friend",
        mood: "hurt",
        text: "I’ve walked here from the {place}, my lord, about {runner}. A man came back from your quarry, and he said that there’s a young one there who carries water, and coughs, and doesn’t talk. {caller} has sold {his:caller} good jars, and we’ve all put something in. It isn’t much. We’d like to buy {him:runner} back from you.",
        opts: [
          {
            t: "Keep your money. {He:runner}’ll be home in ten days.",
            did: "You let {runner} come home from the quarry",
            tags: { mercy: 2, justice: 1 },
            text: "I’ll run ahead and tell them, my lord. {caller} has kept {his:runner} bed the way it was, and I used to think that it was only because nobody else would have it.",
          },
          {
            t: "I’ll take it, and you may have {him:runner}.",
            gain: { gold: 1 },
            did: "You sold {runner} back to {his:runner} friends",
            tags: { mercy: -1, justice: -2, wealth: 1 },
            text: "Here it is, my lord. There’s a ring in there that was my grandmother’s, and I’d ask you not to melt it, if it’s all the same to you.",
          },
        ],
      },
    },
    left: {
      any: {
        months: [1, 3],
        who: "medjay",
        text: "I’ve still got {runner}, Pharaoh, the one who ran from a {place}. Nobody told me whether to give {him:runner} back, so {he:runner}’s been living with us at the post. {He:runner} cooks. My men have asked me not to remind you, but I thought that I should.",
      },
    },
  },
};
