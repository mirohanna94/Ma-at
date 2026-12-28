// A boat arrives with fewer sacks than it left with. It may be theft, or thirst, or only a measuring jar.
import { random } from "../rules/random.js";
import { draw, stranger } from "./tools.js";

const LOADS = [
  { load: "barley", sent: "a hundred and sixty-two", came: "a hundred and forty-six" },
  { load: "wheat", sent: "eighty", came: "seventy-two and a half" },
  { load: "dates", sent: "sixty", came: "forty-one" },
  { load: "beans", sent: "two hundred", came: "a hundred and seventy" },
  { load: "salt", sent: "fifty", came: "thirty-eight" },
];

export const short = {
  id: "short",
  weight: 4,
  title: "A boat that came in light",

  make() {
    return {
      truth: { measure: 3, crew: 3, captain: 3, sender: 2 },
      people: { captain: stranger("Captain of a cargo boat"), sender: stranger("Fills the sacks upriver") },
      parts: { ...draw("short.loads", LOADS) },
    };
  },

  open: {
    who: "vizier",
    text: [
      "A boat’s come in, Pharaoh. It left with {sent} sacks of {load}, and it’s got {came}. The captain’s called {captain}. {He:captain} says that sacks settle.",
      "{Sent} sacks of {load} got on a boat, Pharaoh, and {came} got off. I’ve counted twice. {captain}’s the captain. {He:captain} offered to count for me.",
      "It’s {captain}’s boat again, Pharaoh. {Sent} sacks of {load} on the list, and {came} on the quay. There was a wind, {he:captain} says. A hungry one, I suppose.",
    ],
  },

  looks: {
    hear: {
      t: "Bring me {captain}.",
      who: "captain",
      as: (truth) => truth,
      text: {
        measure: [
          "I signed for {sent}, Pharaoh. I watched every sack go on. I’d like to know where they went as much as you would. More. I’m the one standing here.",
          "I’ve carried {load} for thirty years, Pharaoh, and I’ve never lost any. I’ve lost two fingers. I’d have given you those first.",
        ],
        crew: [
          "The boys had some, Pharaoh. Not all of that! ... Some. It’s nine days. I’d sooner have a boat that’s light than a boat that’s stopped.",
          "We took three sacks for ourselves, Pharaoh. Three. Big ones. I’m telling you, so that you’ll believe me about how big.",
        ],
        captain: [
          "It’s the river, Pharaoh. {Load} shrinks near water. Everybody knows that. ... Everybody on boats.",
          "Did somebody say something, Pharaoh? What did they say? I’ll tell you if it’s right.",
        ],
        sender: [
          "They were light when they came aboard, Pharaoh. I said so to {sender}. {He:sender} said that I must be getting stronger.",
          "Ask {sender}, Pharaoh. {He:sender} sewed the sacks shut before I got there. Nobody’s ever that early.",
        ],
      },
      mood: { measure: "hurt", crew: "afraid", captain: "afraid", sender: "angry" },
    },
    jars: {
      t: "Measure it again, with another jar.",
      who: "vizier",
      as: (truth) => (truth === "measure" ? "measure" : random() < 0.15 ? "measure" : "same"),
      text: {
        measure: [
          "It’s the jar, Pharaoh. Ours is a thumb bigger than theirs. We’ve been calling people thieves with it since spring.",
        ],
        same: [
          "It’s still short, Pharaoh. I used three jars. I used my hat, at the end.",
          "Same answer, Pharaoh. The {load} really has gone. The jar’s innocent.",
        ],
      },
    },
  },

  ways: {
    whip: {
      t: "Beat {captain}, and take the boat.",
      style: "harsh",
      did: "You had {captain} beaten over missing {load}",
      tags: { justice: 1, mercy: -2 },
      reply: {
        who: "vizier",
        mood: "afraid",
        text: [
          "Yes, Pharaoh. ... {He:captain} asked who’d feed the boat’s cat. I said that I’d ask.",
          "It’s done, Pharaoh. The other captains watched. They’ve all gone home to count.",
        ],
      },
    },
    replace: {
      t: "Whoever signed for it makes it up.",
      style: "fair",
      did: "You made {captain} pay for missing {load}",
      tags: { justice: 1 },
      gain: { grain: 1 },
      reply: {
        who: "captain",
        mood: "hurt",
        text: [
          "All of it? ... I’ll sell the sail, then. I’ll row. People do row.",
          "Yes, Pharaoh. I did sign. I’ve got lovely handwriting, and look where it’s got me.",
        ],
      },
    },
    forgive: {
      t: "It’s a long river. Let it go.",
      style: "kind",
      did: "You let {captain} off some missing {load}",
      tags: { mercy: 2, justice: -1 },
      reply: {
        who: "captain",
        mood: "pleased",
        text: [
          "It is a long river, Pharaoh. I’ve always said so. Nobody’s ever listened before.",
          "Thank you, Pharaoh. I’d already said goodbye to everybody. I’ll look silly now.",
        ],
      },
    },
    quiet: {
      t: "Half of what’s missing comes to me.",
      style: "greedy",
      reports: "forgive",
      did: "You took a share of some missing {load}",
      tags: { justice: -2, wealth: 2, truth: -1 },
      gain: { gold: 1 },
      reply: {
        who: "vizier",
        mood: "hurt",
        text: ["Half of the ... yes, Pharaoh. What shall I write down? ... I’ll write down “wind”."],
      },
    },
  },

  reports: {
    whip: ["I had {captain} beaten, Pharaoh. {He:captain} still says {sent}. {He:captain} says it louder."],
    replace: ["{captain}’s paying it back, Pharaoh. I said that you’d thought about it for a long time."],
    forgive: ["I let the boat go, Pharaoh. They counted wrong at the other end. That’s what I’ve put."],
  },

  echoes: {
    whip: {
      measure: {
        months: [2, 6],
        who: "vizier",
        mood: "hurt",
        text: "We’ve found out about the {load}, Pharaoh. Our measuring jar’s too big. It always was. {captain}’s sitting on the quay. {He:captain} can’t sit very well.",
        opts: [
          {
            t: "Give {him:captain} the boat back, and say why.",
            did: "You said sorry to {captain}, out loud",
            tags: { truth: 3, justice: 2 },
            text: "Out loud, Pharaoh? In front of the quay? ... They won’t know what to do with their faces.",
          },
          {
            t: "Break the jar. Say nothing.",
            did: "You hid the truth about a measuring jar",
            tags: { truth: -3 },
            text: "It’s broken, Pharaoh. It took four goes. It was a very good jar, apart from that.",
          },
        ],
      },
      crew: {
        months: [2, 6],
        who: "vizier",
        text: "Nobody will sail for us this month, Pharaoh. They say that {captain} only gave the boys their dinner. The {load}’s piling up on the bank. The birds are very pleased with you.",
      },
      captain: {
        months: [3, 8],
        who: "vizier",
        mood: "pleased",
        gain: { grain: 2 },
        text: "They’ve pulled up the floor of {captain}’s old boat, Pharaoh. There’s another floor. We’ve got the {load} back, and somebody’s bed.",
      },
      sender: {
        months: [3, 8],
        who: "vizier",
        text: "The new captain’s come in light as well, Pharaoh. So did the one after. Three captains, and only one {sender}. I should have been counting those.",
      },
    },
    replace: {
      measure: {
        months: [3, 9],
        who: "captain",
        mood: "calm",
        text: "I’ve paid it all, Pharaoh. I bought my own jar, too. I’d like you to put yours beside it. ... Take your time. I’ve rowed here.",
        opts: [
          {
            t: "You’re right. Take back what you paid, and the sail.",
            did: "You gave {captain} back everything",
            tags: { justice: 3, truth: 1 },
            cost: { grain: 1 },
            text: "I didn’t think I’d get this far. I hadn’t planned what to say after this bit.",
          },
          {
            t: "One jar’s as good as another.",
            did: "You wouldn’t look at {captain}’s jar",
            tags: { justice: -2, truth: -2 },
            text: "No, Pharaoh. One’s bigger. ... I’ll leave it here, so that you can look at it.",
          },
        ],
      },
      crew: {
        months: [2, 6],
        who: "captain",
        mood: "pleased",
        text: "The boys paid their share, Pharaoh. I didn’t ask them to. They’re insufferable about it. They eat onions now, and they tell people why.",
      },
      captain: {
        months: [2, 6],
        who: "vizier",
        text: "{captain} paid you back in {load}, Pharaoh. The same day. The sacks had our mark on them.",
      },
      sender: {
        months: [3, 9],
        who: "sender",
        mood: "afraid",
        text: "I fill the sacks, Pharaoh. I’ve been filling them badly. {captain} sold {his:captain} sail over it, and yesterday I watched {him:captain} row past. {He:captain} waved.",
      },
    },
    forgive: {
      measure: {
        months: [3, 9],
        who: "vizier",
        text: "It was our jar all along, Pharaoh, with the {load}. {captain}’s telling everybody that you knew. That you’re very wise. I didn’t like to say.",
      },
      crew: {
        months: [2, 6],
        who: "vizier",
        text: "{captain}’s boat came in, Pharaoh. Two sacks short, and there was a note. “Two sacks. Sorry. It was windy.” They’ve signed it, all nine of them.",
      },
      captain: {
        months: [2, 7],
        who: "vizier",
        mood: "hurt",
        text: "{captain}’s boat’s in again, Pharaoh. It’s empty. It’s a long river, {he:captain} says. {He:captain} says that you’d understand.",
        opts: [
          {
            t: "I understand very well. Lock {him:captain} up.",
            did: "You locked up {captain}, the second time",
            tags: { justice: 2 },
            text: "{He:captain} looked almost relieved, Pharaoh. I think that {he:captain}’d run out of things to steal.",
          },
          {
            t: "Give {him:captain} something nobody would steal.",
            did: "You gave {captain} a boat full of gravel",
            tags: { mercy: 1 },
            text: "Gravel, Pharaoh. All the way to the sea and back. ... I’ll still count it.",
          },
        ],
      },
      sender: {
        months: [3, 9],
        who: "captain",
        mood: "pleased",
        text: "You let me go, Pharaoh, so I went back upriver and sat on {sender}’s wall. Eleven days. {He:sender} fills the sacks right up now. {He:sender} can’t look at me.",
      },
    },
    quiet: {
      any: {
        months: [2, 7],
        who: "vizier",
        mood: "afraid",
        text: "The boats are all coming in light now, Pharaoh. The captains bring me your half without being asked. They’re very polite. I’ve run out of ways to write “wind”.",
      },
    },
    left: {
      any: {
        months: [1, 3],
        who: "vizier",
        text: "Nobody ever said what to do about that {load}, Pharaoh, so {captain}’s still tied up at the quay. {He:captain}’s planted something.",
      },
    },
  },
};
