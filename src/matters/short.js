// A boat arrives with fewer sacks than it left with. It may be theft, or hunger, or only a measuring jar.
import { nature } from "./asking.js";
import { draw, stranger } from "./tools.js";

const LOADS = [
  { load: "barley", sent: "a hundred and sixty-two", came: "a hundred and forty-six" },
  { load: "wheat", sent: "eighty", came: "seventy-two and a half" },
  { load: "emmer", sent: "sixty", came: "forty-one" },
  { load: "dried fish", sent: "two hundred", came: "a hundred and seventy" },
  { load: "salt", sent: "fifty", came: "thirty-eight" },
];

export const short = {
  id: "short",
  weight: 4,
  title: "A boat that came in light",

  make() {
    return {
      truth: { measure: 3, crew: 3, captain: 3, sender: 2 },
      people: {
        captain: { ...stranger("Captain of a cargo boat"), ...nature() },
        sender: stranger("Fills the sacks upriver"),
        sailor: stranger("One of the crew", { young: true, f: 0 }),
      },
      parts: { ...draw("short.loads", LOADS) },
    };
  },

  open: {
    who: "vizier",
    text: [
      "A boat has come in from the south, my lord. According to the letter that came with it, it was loaded with {sent} sacks of {load}, and I’ve had {came} taken off it. The captain’s name is {captain}. {He:captain} says that sacks settle on a long journey, and I’ve asked {him:captain} to wait.",
      "I’ve something to put before you about a cargo of {load}, my lord. {Sent} sacks were sent to us, and {came} have arrived. I went down and counted them again myself, since it’s a serious thing to say of anybody. {captain}, who brought them, is outside.",
      "{captain}’s boat is at the quay, my lord. The letter says {sent} sacks of {load}, and there are {came}. If it had happened once, I’d have written it down and said nothing to you, but this is the third boat since the flood.",
    ],
  },

  asks: {
    hear: {
      t: "Bring me {captain}. Where is the rest of it?",
      who: "captain",
      mood: { measure: "hurt", crew: "afraid", captain: "afraid", sender: "angry" },
      text: {
        measure: [
          "I signed for {sent}, my lord, and I stood there while every one of them was carried aboard. Nobody has touched them since. I’ve lain awake on the deck for three nights trying to think how it could have happened, and I have no more idea than you have.",
        ],
        crew: [
          "I’d hoped to speak to you about that before anybody counted, my lord. It’s nine days on the river, and there are nine men to feed. We were told that there’d be rations for us at Asyut, and when we came to Asyut there weren’t any.",
        ],
        captain: [
          "It’s the river, my lord. {Load} shrinks when it’s near the water. Everybody who works on boats will tell you the same. If somebody has been saying something else about me, then I’d like to know who it was, and what they said.",
        ],
        sender: [
          "They were light when they came aboard, my lord, and I said so at the time. {sender} had sewn them all shut before I got there, and told me that I was imagining it. I should have refused to put my mark on the letter, and I didn’t, because we were losing the wind.",
        ],
      },
    },
    jars: {
      t: "How was it measured? Try it again with another jar.",
      who: "vizier",
      shows: ["measure"],
      text: {
        measure: [
          "I’m ashamed to tell you this, my lord. I had the jar from the temple brought across and set it beside our own, and ours is larger by the width of a thumb. There’s nothing missing. We’ve been calling honest people thieves with that jar since the spring.",
        ],
        any: [
          "I sent to the temple for their jar, my lord, and I measured all of it a second time in front of witnesses. It comes to the same. Whatever has happened to the {load}, it isn’t the fault of the measure.",
        ],
      },
    },
    crew: {
      t: "Let me talk to one of the crew, without {captain}.",
      who: "sailor",
      mood: { captain: "afraid", crew: "afraid", any: "calm" },
      shows: ["crew", "captain", "sender"],
      when: ({ hear, known }) => hear && !known,
      text: {
        measure: [
          "I sleep on the sacks, my lord, because it’s the only dry place. If anybody had moved one, I’d have rolled into the river. {captain} counts them every evening and again when it gets light, and we make jokes about it.",
        ],
        crew: [
          "We ate it, my lord. {captain} told us to take three sacks, and to take them from the side where it would show, so that nobody could say we’d tried to hide it. {He:captain} said that {he:captain} would answer for it. I don’t think that {he:captain} thought it would be to you.",
        ],
        captain: [
          "We stopped at a village on the fourth night, my lord, where we’d never stopped before, and we were all sent ashore and told to enjoy ourselves. When we came back, the boat was sitting higher in the water. I said so aloud, and I was told to mind the rope.",
        ],
        sender: [
          "I carried some of them aboard, my lord, and I can carry two at a time if they’re filled as they ought to be, but I was carrying three. I thought at first that I’d grown stronger. {captain} had an argument about it with {sender}, and we could all hear it.",
        ],
      },
    },
    send: {
      t: "Send upriver for {sender}, who filled the sacks. We’ll go on when {he:sender}’s here.",
      when: ({ hear, known }) => hear && !known,
      text: [
        "I’ll send a boat today, my lord, and it ought to be back within the month. {captain} can stay with the other boatmen until then. I’ll have the {load} put under seal, so that nobody can say that it shrank while we were waiting.",
      ],
      back: {
        who: "sender",
        shows: true,
        mood: { sender: "afraid", any: "calm" },
        text: {
          measure: [
            "You sent for me about the {load}, my lord, and I’ve brought my own jar with me, because I thought it might be that. Your vizier has just set the two of them side by side, and he’s gone very red. I filled {sent} sacks, and {sent} sacks are what you have.",
          ],
          crew: [
            "You sent for me about the {load}, my lord. I filled every sack that’s in the letter. But I also wrote to Asyut to say that there’d be rations for the crew, and I learned on my way here that the letter never reached them. They’ll have had nothing to eat but what they were carrying.",
          ],
          captain: [
            "You sent for me about the {load}, my lord. I filled {sent} sacks, and there were four people watching. On my way down I stopped at a village where I’d never seen {load} for sale before, and they had plenty of it, in sacks with my own knots on them. They said that they’d had it from {captain}.",
          ],
          sender: [
            "You sent for me about the {load}, my lord, and I’ve had nine days on the river to think of what I’d say. I filled them badly. The harvest was poor, and I’d already written that it was good, and I couldn’t think how to unwrite it. {captain} noticed, and I shouted at {him:captain}.",
          ],
        },
      },
    },
    last: {
      t: "{captain}, is there anything that you’d like to say?",
      who: "captain",
      when: ({ known }) => known,
      mood: { captain: "afraid", any: "calm" },
      text: {
        measure: [
          "Only that there were two boats before mine, my lord. One of those captains sold a sail to pay you back for what was never missing. I’d like somebody to go and tell him so.",
        ],
        crew: [
          "I’d do it again, my lord, and I think that it’s better to tell you that than to say I wouldn’t. A boat that comes in light has at least come in. If they’d stopped rowing at Asyut, you’d have had none of it.",
        ],
        captain: [
          "I have a debt in that village, and I’ve been paying it for two years with whatever I had aboard. It never grows any smaller. I’d nearly persuaded myself that it wasn’t stealing, since I always meant to stop.",
        ],
        sender: [
          "I’d ask you not to be too hard on {sender}, my lord. {He:sender} was afraid of sending you a bad number. Most of the people who write to you are, and I don’t think that anybody tells you.",
        ],
      },
    },
  },

  oaths: {
    captain: {
      when: ({ hear }) => hear,
      lies: ["captain"],
      claim: "I sold none of the {load}, and that I’ve told you all that I know of it",
      punishedBy: ["whip", "replace"],
      owns: {
        any: "I sold it. There’s a village on the fourth night, and I owe money there, and I’ve been paying them out of whatever I had aboard. I sent the crew ashore first, so that none of them would have to know.",
      },
    },
  },

  judge: {
    unsure: [
      "We know that it’s short, my lord, and we know who brought it. The letter has {captain}’s mark on it, so in law it’s for {him:captain} to make good, whatever became of it. But you’re not bound to leave it there.",
    ],
    measure: [
      "Nothing was stolen, my lord. The fault is in our own storehouse, and I’m the one who should have found it.",
    ],
    crew: [
      "The crew ate it, my lord, because we’d promised to feed them and we didn’t. It’s still your {load} that they ate.",
    ],
    captain: [
      "{captain} has been selling it along the river, my lord, and {he:captain} has owned up to it now.",
    ],
    sender: [
      "It never left the south, my lord. {sender} filled the sacks light, and sent us a letter which said that they were full.",
    ],
  },

  advice: {
    unsure: {
      kind: [
        "jars",
        "Before you accuse anybody, I’d have it measured with somebody else’s jar. It’s dull, and it’s what I’d want done if it were me standing there.",
      ],
      harsh: [
        "replace",
        "{captain} put a mark on that letter. I’d have {him:captain} pay for what isn’t there, and {he:captain} can go and find out alone who had it.",
      ],
      sly: [
        "quiet",
        "There are two ways to deal with somebody who may be stealing from you. One of them brings in something every month.",
      ],
    },
    measure: {
      kind: [
        "sorry",
        "I’d say that we were wrong, and I’d say it on the quay, where the other captains can hear.",
      ],
      harsh: [
        "sorry",
        "Break that jar in front of all of them, and tell them why. It’s unpleasant, and it’ll be over by noon.",
      ],
      sly: [
        "forgive",
        "I’d tell {captain} that you’ve decided to forgive {him:captain}. {He:captain}’ll be so relieved that {he:captain} won’t ask what for.",
      ],
    },
    crew: {
      kind: [
        "forgive",
        "They were hungry because we forgot them. I don’t see how you can ask them to pay for that.",
      ],
      harsh: [
        "replace",
        "I’d let them off the beating, but not the debt. If every crew ate what it carried, we’d have nothing but well-fed crews.",
      ],
      sly: [
        "forgive",
        "Let them off, and let it be known. You’ll never again have trouble finding people to row for you.",
      ],
    },
    captain: {
      kind: [
        "replace",
        "Have {him:captain} pay it back, and have somebody look into that debt. I should think that it’s been paid several times over.",
      ],
      harsh: [
        "whip",
        "Two years of it. I’d have {him:captain} beaten on the quay, and I’d take the boat away.",
      ],
      sly: [
        "quiet",
        "{He:captain} already knows how it’s done, and {he:captain}’s good at it. I’d ask for half.",
      ],
    },
    sender: {
      kind: [
        "forgive",
        "I’d send {sender} home, and tell {him:sender} that you’d sooner have a bad number than a false one. The others will hear of it.",
      ],
      harsh: [
        "sender",
        "{He:sender} lied to you in writing, and let somebody else stand here and be blamed for it. I’d put another person in that place.",
      ],
      sly: [
        "sender",
        "I’d replace {him:sender} with somebody of our own. It’s useful to have a friend at the place where the sacks are filled.",
      ],
    },
  },

  ways: {
    whip: {
      t: "Beat {captain}, and take away the boat.",
      style: "harsh",
      did: "You had {captain} beaten over missing {load}",
      tags: { justice: 1, mercy: -2 },
      reply: {
        who: "captain",
        mood: "hurt",
        text: {
          measure: [
            "I’ve carried grain for your house for thirty years, my lord, and I told you the truth. I don’t know what else a person can do except that.",
          ],
          any: [
            "I’d ask for one thing, my lord. Let the crew go home before it’s done. Some of them are very young, and one of them is my sister’s boy.",
          ],
        },
      },
    },
    replace: {
      t: "{captain} signed for it, and {captain} will make it good.",
      style: "fair",
      did: "You made {captain} pay for missing {load}",
      tags: { justice: 1 },
      gain: { grain: 1 },
      when: ({ known }, truth) => !known || truth !== "measure",
      reply: {
        who: "captain",
        mood: "hurt",
        text: [
          "I did sign for it, my lord, and I can’t argue with my own mark. I’ll have to sell the sail to begin with. We can row until I’ve earned another one, although it’s hard work coming south.",
        ],
      },
    },
    forgive: {
      t: "It’s a long river. I’ll let it go this time.",
      style: "kind",
      did: "You let {captain} off some missing {load}",
      tags: { mercy: 2, justice: -1 },
      reply: {
        who: "captain",
        mood: "pleased",
        text: [
          "Thank you, my lord. I said goodbye to my family before I came up here, and I gave away my good knife. I’ll have to go round and ask for it back.",
        ],
      },
    },
    sorry: {
      t: "We were wrong. Break the jar on the quay, and tell them all why.",
      when: ({ known }, truth) => known && truth === "measure",
      did: "You owned up to a false measure, in front of the captains",
      tags: { truth: 3, justice: 2 },
      cost: { grain: 1 },
      reply: {
        who: "captain",
        mood: "pleased",
        text: [
          "In front of all of them, my lord? They won’t know where to look. I’ve been on this river since I was a child, and I’ve heard of a great many boats that were short, and never once of a jar that was too big.",
        ],
      },
    },
    sender: {
      t: "Put somebody honest in {sender}’s place.",
      when: ({ hear, known }, truth) => (known ? truth === "sender" : hear),
      did: "You dismissed {sender}, who had filled the sacks light",
      tags: { justice: 2, mercy: -1 },
      reply: {
        who: "vizier",
        mood: "calm",
        text: [
          "I’ll see to it, my lord. I’ll also write to the others who send us grain, and tell them that a poor harvest isn’t a crime. I don’t believe that anybody has ever told them so.",
        ],
      },
    },
    quiet: {
      t: "I’ll say nothing about it, if half of what goes missing comes to me.",
      style: "greedy",
      reports: "forgive",
      did: "You took a share of some missing {load}",
      tags: { justice: -2, wealth: 2, truth: -1 },
      gain: { gold: 1 },
      when: ({ known }, truth) => !known || truth === "captain",
      reply: {
        who: "vizier",
        mood: "hurt",
        text: [
          "I see, my lord. I’ll have to put something in the book, because the numbers won’t meet otherwise. I’ll write that there was a storm. I ask you to remember, if anybody should mention it to you, that there was a storm.",
        ],
      },
    },
  },

  reports: {
    whip: [
      "I had {captain} beaten over the {load}, Pharaoh, and I’ve given the boat to somebody else. {He:captain} kept to the same story from beginning to end, which I’ll admit has troubled me a little.",
    ],
    replace: [
      "{captain} will pay back what’s missing from the {load}, Pharaoh, a part of it with each voyage. I had it written down, and we both put our marks to it.",
    ],
    forgive: [
      "I let {captain}’s boat go, Pharaoh. I think that they made a mistake in the counting at the other end, and that’s what I’ve had written in the book.",
    ],
  },

  echoes: {
    whip: {
      measure: {
        months: [2, 6],
        who: "vizier",
        mood: "hurt",
        text: "I have to tell you something about {captain}, my lord, whom you had beaten over the {load}. I’ve found that our measuring jar is too large, and that it has been since the spring. There was never anything missing. {He:captain} sits on the quay most days now, and watches the other boats come in.",
        opts: [
          {
            t: "Give {him:captain} back the boat, and tell everybody why.",
            did: "You said that you’d been wrong about {captain}",
            tags: { truth: 3, justice: 2 },
            text: "I read it out on the quay, my lord. Nobody said a word until I’d finished. Then {captain} asked me to help {him:captain} up, because {he:captain} wanted to go and look at the ropes.",
          },
          {
            t: "Break the jar, and don’t speak of it again.",
            did: "You hid the truth about a measuring jar",
            tags: { truth: -3 },
            text: "I’ve broken it, my lord, and I swept up the pieces myself. I’d rather that you hadn’t asked it of me, but it’s done.",
          },
        ],
      },
      crew: {
        months: [2, 6],
        who: "vizier",
        text: "I can’t find anybody to row for us this month, my lord. They’ve all heard about {captain}, and what they heard is that a captain was beaten for feeding a crew. The {load} is lying in heaps on the bank at Asyut, and the birds have found it.",
      },
      captain: {
        months: [3, 8],
        who: "vizier",
        mood: "pleased",
        gain: { grain: 2 },
        text: "We took up the deck of {captain}’s old boat to mend it, my lord, and there’s a second deck underneath. We found sacks of {load} there with our own seal on them, along with a very comfortable bed. I’ve had it all brought up to the storehouse.",
      },
      sender: {
        months: [3, 8],
        who: "vizier",
        text: "The new captain has come in light as well, my lord, and so did the one after that. That makes three captains, and all three of them were loaded by {sender}. I should have asked who filled the sacks, before I asked who carried them.",
      },
    },
    replace: {
      measure: {
        months: [3, 9],
        who: "captain",
        mood: "calm",
        text: "I’ve finished paying for the {load}, my lord. I bought a jar of my own as well, so that it couldn’t happen to me twice, and it holds less than yours does. I’ve brought it with me. I’d be glad if you’d have somebody stand the two of them side by side.",
        opts: [
          {
            t: "You’re right. You’ll have everything back, and a new sail.",
            did: "You gave {captain} back everything",
            tags: { justice: 3, truth: 1 },
            cost: { grain: 1 },
            text: "I’d practised a long speech for when you refused me, my lord, and I don’t have one for this. Thank you. I’ll go down and tell the crew.",
          },
          {
            t: "One jar is as good as another.",
            did: "You wouldn’t look at {captain}’s jar",
            tags: { justice: -2, truth: -2 },
            text: "It isn’t, my lord, but I’ve said what I came to say. I’ll leave it here in the hall, in case somebody should be curious about it after I’ve gone.",
          },
        ],
      },
      crew: {
        months: [2, 6],
        who: "captain",
        mood: "pleased",
        text: "We’ve paid you back for the {load}, my lord. I’d meant to do it alone, but the crew wouldn’t hear of it, and they’ve been living on onions since the new moon. They’re so proud of themselves that I can hardly bear to be on the same boat.",
      },
      captain: {
        months: [2, 6],
        who: "vizier",
        text: "{captain} has paid back all of the {load} that was missing, my lord, and paid it within a day. I thought that was very quick. The sacks that {he:captain} brought me have our own seal on them, and I’ve been wondering how to put the question to {him:captain}.",
      },
      sender: {
        months: [3, 9],
        who: "sender",
        mood: "afraid",
        text: "I fill the sacks for your boats, my lord. I filled {captain}’s badly, and I said nothing when {he:captain} was made to pay for it. Yesterday I saw {him:captain} go by, rowing, because the sail has been sold. {He:captain} waved to me. I had to come and tell somebody.",
      },
    },
    forgive: {
      measure: {
        months: [3, 9],
        who: "vizier",
        text: "It was our own jar that was wrong, my lord, over that cargo of {load}. {captain} has been telling everybody on the river that you must have known it all along, and that you let {him:captain} go because of it. I didn’t correct {him:captain}. I hope that was right.",
      },
      crew: {
        months: [2, 6],
        who: "vizier",
        text: "{captain}’s boat came in this morning, my lord, and it was two sacks short, and there was a sherd tied to the mast that said so. It said that they’d been hungry at Asyut again, and that they were sorry. All nine of them had put their marks on it.",
      },
      captain: {
        months: [2, 7],
        who: "vizier",
        mood: "hurt",
        text: "You let {captain} off over the {load}, my lord, because it’s a long river. {His:captain} boat is at the quay again today, and there’s nothing in it at all. {He:captain} tells me that it’s a very long river, and that you’re known to be understanding about it.",
        opts: [
          {
            t: "I understand it very well. Lock {him:captain} up.",
            did: "You locked up {captain}, the second time",
            tags: { justice: 2 },
            text: "It’s been done, my lord. {He:captain} asked me to tell you that {he:captain} was sorry to have made a fool of you. I think that {he:captain} meant it kindly.",
          },
          {
            t: "Let {him:captain} carry stone from now on.",
            did: "You gave {captain} a cargo that nobody would steal",
            tags: { mercy: 1 },
            text: "Stone, my lord. Yes, I can see that it would be hard to sell in a village at night. I’ll still have it counted when it gets here.",
          },
        ],
      },
      sender: {
        months: [3, 9],
        who: "captain",
        mood: "pleased",
        text: "You let me go home over that {load}, my lord, so I went back up the river and sat on {sender}’s wall until {he:sender} came out to talk to me. It took eleven days. The sacks are filled right to the top now, and {he:sender} has asked me very civilly to stay on my boat.",
      },
    },
    sorry: {
      any: {
        months: [2, 7],
        who: "vizier",
        mood: "pleased",
        text: "Something odd has been happening since you had that jar broken on the quay, my lord. The captains have begun to tell me when their boats are light, and by how much, before I’ve counted anything. One of them brought me a sack that he’d been paid for twice.",
      },
    },
    sender: {
      measure: {
        months: [2, 6],
        who: "vizier",
        mood: "hurt",
        text: "The new person fills the sacks to the very top, my lord, and every boat still comes in light, so I had our jar set beside the one from the temple. Ours is too large. There was never anything missing, and {sender} lost that place because of a jar in our own storehouse.",
        opts: [
          {
            t: "Break the jar, and bring {sender} back.",
            did: "You brought {sender} back, and broke a false measure",
            tags: { truth: 3, justice: 2 },
            text: "I’ll go upriver myself, my lord. I wrote the letter that sent {him:sender} away, and it was a very well-written letter, and I’d like to say that to {him:sender} as well.",
          },
          {
            t: "Break the jar. {sender} has other work by now.",
            did: "You hid the truth about a measuring jar",
            tags: { truth: -2, justice: -2 },
            text: "I don’t know that {he:sender} has, my lord. But I’ll break the jar.",
          },
        ],
      },
      crew: {
        months: [2, 6],
        who: "captain",
        mood: "afraid",
        text: "I let you send {sender} away over the {load}, my lord, and it wasn’t {his:sender} doing. We ate it. There were no rations for us at Asyut, and I had nine men to feed, and I told them to open the sacks. I ought to have said so when I was standing here the last time.",
      },
      captain: {
        months: [3, 8],
        who: "vizier",
        text: "We’ve somebody new filling the sacks, my lord, and {captain}’s boat came in light again. So I went back to look at the letters. {sender} had written to me twice, before you ever heard about it, to ask why {captain} always stops at the same village. I’m afraid that I hadn’t read them.",
      },
      any: {
        months: [3, 8],
        who: "captain",
        mood: "calm",
        text: "The sacks have been full since {sender} was sent away, my lord. I did see {him:sender}, on my last journey. {He:sender} was picking over the fields after the harvest, with the old women. I gave {him:sender} a fish, and we didn’t talk about it.",
      },
    },
    quiet: {
      any: {
        months: [2, 7],
        who: "vizier",
        mood: "afraid",
        text: "All of the boats are coming in light now, my lord, and the captains bring me your half without being asked. They’re very polite about it. I’ve written down eleven storms since the last flood, and it hasn’t rained.",
      },
    },
    left: {
      any: {
        months: [1, 3],
        who: "vizier",
        text: "Nobody ever told me what to do about that boatload of {load}, my lord, and so I’ve had to keep {captain} here. {He:captain} has been tied up at the quay for so long that {he:captain} has planted lettuces on the deck.",
      },
    },
  },
};
