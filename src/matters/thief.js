// "This one's stealing." Somebody accuses somebody of taking something from the stores. They may be right.
import { pick, random } from "../rules/random.js";
import { draw, stranger } from "./tools.js";

const GOODS = [
  {
    goods: "bread",
    much: "two loaves a day",
    store: "the bakery",
    sign: "There are crumbs in {his:thief} sleeves",
  },
  { goods: "beer", much: "a jar a night", store: "the brewery", sign: "{He:thief} sings all the way home" },
  {
    goods: "linen",
    much: "a sheet a week",
    store: "the weaving room",
    sign: "{His:thief} donkey has curtains",
  },
  { goods: "honey", much: "a pot a month", store: "the honey store", sign: "Bees follow {him:thief}" },
  {
    goods: "lamp oil",
    much: "a jug a week",
    store: "the lamp room",
    sign: "{His:thief} house is lit up all night. You can see it from the river",
  },
  { goods: "copper", much: "a chisel a week", store: "the workshop", sign: "{He:thief} clinks" },
  { goods: "goose fat", much: "a jar a week", store: "the kitchen", sign: "{He:thief} shines" },
  {
    goods: "salt fish",
    much: "a basket a week",
    store: "the smokehouse",
    sign: "Cats wait outside {his:thief} door",
  },
  {
    goods: "papyrus",
    much: "a roll a week",
    store: "the scribes’ room",
    sign: "{He:thief} wraps onions in last year’s taxes",
  },
  {
    goods: "incense",
    much: "a pinch a day",
    store: "the temple store",
    sign: "{He:thief} smells like a god",
  },
  {
    goods: "firewood",
    much: "a bundle a night",
    store: "the wood yard",
    sign: "It’s the only warm house in the street",
  },
  {
    goods: "barley",
    much: "a sack a month",
    store: "the granary",
    sign: "{His:thief} chickens can hardly walk",
  },
];
const CALLERS = ["Keeps the stores", "Counts things", "Guards the stores at night", "Works the same shift"];
const JOBS = ["Carries for the stores", "Sweeps the stores", "Holds the second key", "Loads the donkeys"];
const MOUTHS = [
  { who: "mother", kept: "{his:thief} mother", at: "An old woman is at the gate" },
  { who: "children", kept: "the five children next door", at: "There are five children at the gate" },
  {
    who: "soldier",
    kept: "an old soldier with one leg",
    at: "There’s an old soldier at the gate, with one leg",
  },
  { who: "sister", kept: "{his:thief} sister and her twins", at: "A woman with twins is at the gate" },
];

export const thief = {
  id: "thief",
  weight: 5,
  title: "{caller}, about missing {goods}",

  make() {
    const mouth = pick(MOUTHS);
    return {
      truth: { greedy: 5, hungry: 3, framed: 2, nobody: 2, ordered: 1 },
      people: { caller: stranger(pick(CALLERS)), thief: stranger(pick(JOBS)) },
      parts: { ...draw("thief.goods", GOODS), kept: mouth.kept, atGate: mouth.at },
    };
  },

  open: {
    who: "caller",
    mood: "angry",
    text: [
      "This one’s stealing, Pharaoh. {thief}. {Much} of {goods}, gone. {Sign}. Get rid of {him:thief}.",
      "I don’t like to say it, Pharaoh, so I’ll say it quickly. {thief}’s taking the {goods}. {Sign}.",
      "I’ve counted the {goods} three times, and I count well. We’re short {much}. It’s {thief}. {Sign}.",
      "Everybody at {store} knows, Pharaoh. I’m only the one who’s walked here. It’s {thief}. {Sign}.",
      "{Much}. That’s what {thief} takes, Pharaoh. I wouldn’t mind, but {he:thief} says good morning to me while {he:thief} does it.",
    ],
  },

  looks: {
    hear: {
      t: "Bring {thief} here.",
      who: "thief",
      // A greedy thief sometimes says just what an honest person would.
      as: (truth) => (truth === "greedy" && random() < 0.35 ? pick(["framed", "nobody"]) : truth),
      text: {
        greedy: [
          "It wasn’t me, Pharaoh. And I was only holding it.",
          "Stealing? I’d call it looking after it, Pharaoh. Somewhere else.",
          "I’ve got an explanation, Pharaoh. I haven’t got it with me.",
        ],
        hungry: [
          "Yes. ... It’s for {kept}. I didn’t know who to ask, so I didn’t ask.",
          "It was me, Pharaoh. I don’t eat it. It’s {kept}. Somebody had to.",
          "No, Pharaoh. ... Yes. ... Do you have to tell {kept}?",
        ],
        framed: [
          "I’ve never taken so much as an onion, Pharaoh. Ask {caller} what’s under {his:caller} floor.",
          "Me? I’m the one who told {caller} that it was going missing.",
          "{caller} said that? {He:caller} borrowed my key on the feast day. I thought it was odd.",
        ],
        nobody: [
          "I don’t know what to say, Pharaoh. I didn’t take it. I don’t think that anybody did.",
          "I’ve watched {caller} count, Pharaoh. {He:caller} stops to talk, and then {he:caller} starts again from a different number.",
        ],
        ordered: [
          "I was told not to say, Pharaoh. So I’m not saying. It was somebody with a very nice robe.",
          "I carry it where I’m sent. I thought you knew. ... You didn’t know.",
        ],
      },
      mood: { greedy: "afraid", hungry: "hurt", framed: "angry", nobody: "hurt", ordered: "afraid" },
    },
    count: {
      t: "Count it again. I’ll watch.",
      who: "vizier",
      mood: "calm",
      as: (truth) => (random() < 0.2 ? "unsure" : truth),
      text: {
        greedy: "It’s short, Pharaoh. {Much}, as {caller} said. The rest is dust, and one very fat mouse.",
        hungry:
          "It’s short, Pharaoh. {Much}. Whoever it is takes the oldest first, and leaves the place tidy.",
        framed: "It’s short, Pharaoh. But only on the days that {caller} has the key.",
        nobody: "It’s all here, Pharaoh. {caller}’s been counting with the wrong measure since the flood.",
        ordered:
          "It’s short, Pharaoh, and it’s been signed for. The name’s been scratched out, quite neatly.",
        unsure: "It’s short, or it isn’t. The mice have eaten the list, Pharaoh. They started at the total.",
      },
    },
  },

  ways: {
    sack: {
      t: "Get rid of {him:thief}.",
      style: "harsh",
      did: "You sent {thief} away for stealing {goods}",
      tags: { justice: 1, mercy: -1 },
      reply: {
        who: "caller",
        mood: "pleased",
        text: [
          "Done, Pharaoh. {He:thief}’s gone. {He:thief} asked if {he:thief} could keep the apron.",
          "Good. ... It’ll be quiet at {store}. {He:thief} did all the talking.",
          "Thank you, Pharaoh. I’ll need somebody to carry things now. I hadn’t thought of that.",
        ],
      },
    },
    payback: {
      t: "{He:thief} stays, and {he:thief} pays it back.",
      style: "fair",
      did: "You let {thief} pay back what was taken",
      tags: { justice: 1, mercy: 1 },
      reply: {
        who: "caller",
        mood: "calm",
        text: [
          "Out of {his:thief} wages? That’ll take till the next pharaoh. ... Not that there’ll be one.",
          "Yes, Pharaoh. I’ll keep a list. I like a list.",
        ],
      },
    },
    forgive: {
      t: "Leave {him:thief} be.",
      style: "kind",
      did: "You let {thief} off for stealing {goods}",
      tags: { mercy: 1, justice: -1 },
      reply: {
        who: "caller",
        mood: "hurt",
        text: [
          "Leave {him:thief} be. Yes, Pharaoh. And if everybody else wants some {goods}?",
          "Then I’ll stop counting, Pharaoh. It only upsets me.",
        ],
      },
    },
    turn: {
      t: "I think it’s you, {caller}.",
      style: "suspicious",
      did: "You accused {caller}, who came to report a thief",
      tags: { truth: 1, justice: -1 },
      reply: {
        who: "caller",
        mood: { framed: "afraid", any: "angry" },
        text: {
          framed: "Me? ... Who told you about the floor?",
          any: "Me? I walked here! In the sun! ... I’ll get my things.",
        },
      },
    },
    // Only somebody else would settle it this way, and they won't tell you.
    bribe: {
      hidden: 1,
      style: "greedy",
      reports: "sack",
      did: "{handler} settled a theft in your name",
      tags: { justice: -1 },
    },
  },

  reports: {
    sack: [
      "I’ve dealt with it, Pharaoh. {thief} doesn’t work for you any more.",
      "{thief}’s gone, Pharaoh. It took no time at all. I didn’t sit down.",
    ],
    payback: ["{thief} will pay it back, Pharaoh. I made {him:thief} say the number out loud."],
    forgive: [
      "I spoke to {thief}, Pharaoh. I don’t think {he:thief}’ll do it again. We both had a bit of a cry.",
    ],
    turn: ["It was {caller}, Pharaoh. I didn’t like how {he:caller} said good morning."],
  },

  // What comes back later: the way it was settled, then what was true all along.
  echoes: {
    sack: {
      greedy: {
        months: [3, 10],
        who: "vizier",
        text: [
          "The {goods} adds up again, Pharaoh. {thief}’s opened a stall by the river. It’s very well stocked.",
          "You remember {thief}, Pharaoh? {He:thief} works for the temple now. They’ve just asked me how we count {goods}.",
        ],
      },
      hungry: {
        months: [2, 5],
        who: "vizier",
        mood: "hurt",
        text: "{AtGate}, Pharaoh, asking for {thief} by name. It seems none of the {goods} was for {him:thief}.",
        opts: [
          {
            t: "Find {thief}. Give {him:thief} the job back.",
            did: "You gave {thief} the job back",
            tags: { mercy: 2, justice: 1 },
            text: "{He:thief} was hauling mud, Pharaoh. {He:thief} said to tell you that {he:thief}’ll ask, next time.",
          },
          {
            t: "Feed them.",
            cost: { grain: 1 },
            did: "You fed the people at your gate",
            tags: { bread: 1, mercy: 1 },
            text: "They ate standing up, Pharaoh. They’ve asked what time supper is.",
          },
          {
            t: "It isn’t my gate they should be at.",
            did: "You sent hungry people away from your gate",
            tags: { mercy: -2, bread: -1 },
            text: "No, Pharaoh. ... They’ve sat down.",
          },
        ],
      },
      framed: {
        months: [2, 6],
        who: "vizier",
        mood: "afraid",
        text: "The {goods} is still going missing, Pharaoh. {thief}’s been gone for months. I looked under {caller}’s floor.",
        opts: [
          {
            t: "Bring {thief} back, and say I was wrong.",
            did: "You said you were wrong about {thief}",
            tags: { truth: 2, justice: 2 },
            text: "I told {him:thief}, Pharaoh. {He:thief} made me say it again, so the neighbours could hear.",
          },
          {
            t: "Get rid of {caller}. Quietly.",
            did: "You got rid of {caller} and hid why",
            tags: { justice: -1, truth: -1 },
            text: "Quietly. Yes, Pharaoh. {thief}’s mother still thinks {he:thief}’s a thief, but quietly.",
          },
        ],
      },
      nobody: {
        months: [2, 5],
        who: "caller",
        mood: "afraid",
        text: "Pharaoh, you know the {goods}? I’ve found it. All of it. It was behind the other {goods}. ... Do we have to tell {thief}?",
        opts: [
          {
            t: "You do. In person.",
            did: "You had the truth told about {thief}",
            tags: { truth: 2, justice: 1 },
            text: "{He:thief} was very nice about it. That was the worst part.",
          },
          {
            t: "No. Never mention it again.",
            did: "You hid that {thief} never stole anything",
            tags: { truth: -2, justice: -1 },
            text: "Thank you, Pharaoh. I’ll count it properly from now on. I’ll count it at night.",
          },
        ],
      },
      ordered: {
        months: [2, 6],
        who: "eyes",
        text: "They’ve hired somebody new at {store}, Pharaoh, and the {goods} still walks out every week. Same day. Same robe waiting for it. {thief} only carried it.",
      },
    },
    payback: {
      greedy: {
        months: [4, 9],
        who: "caller",
        mood: "angry",
        text: "{thief}’s paid it all back, Pharaoh. In {goods}. I think it’s our {goods}.",
      },
      hungry: {
        months: [4, 9],
        who: "thief",
        mood: "pleased",
        text: "That’s the last of it, Pharaoh. It’s all paid. And {kept}? Eating. Complaining about it, so I know they’re well.",
      },
      framed: {
        months: [3, 7],
        who: "thief",
        mood: "hurt",
        text: "I’ve paid back what I didn’t take, Pharaoh. I’d just like you to have heard me say it. I’ll go back to work now.",
      },
      nobody: {
        months: [3, 7],
        who: "caller",
        mood: "afraid",
        text: "There’s a problem, Pharaoh. {thief}’s paid it back, and now we’ve got too much {goods}.",
      },
      ordered: {
        months: [3, 7],
        who: "thief",
        mood: "afraid",
        text: "I can’t pay it back and carry it out as well, Pharaoh. I’ve only got two arms. Would you tell the robe?",
      },
    },
    forgive: {
      greedy: {
        months: [2, 6],
        who: "caller",
        mood: "angry",
        text: "You said to leave {thief} be, Pharaoh. Now it’s twice as much, and {he:thief}’s got an assistant.",
      },
      hungry: {
        months: [3, 8],
        who: "caller",
        mood: "calm",
        text: "Nothing’s missing any more, Pharaoh. {thief} found {kept} some work. {He:thief} left a duck on my table. I didn’t know what to do with my face.",
      },
      framed: {
        months: [3, 8],
        who: "thief",
        mood: "calm",
        text: "Thank you for not believing it, Pharaoh. {caller} and I still share a bench. We don’t share anything else.",
      },
      nobody: null,
      ordered: null,
    },
    turn: {
      greedy: {
        months: [2, 6],
        who: "vizier",
        text: "{Store} has never been so cheerful, Pharaoh, or so empty. {thief} has {caller}’s old job. {He:thief} counts the {goods} now.",
      },
      hungry: {
        months: [2, 5],
        who: "thief",
        mood: "hurt",
        text: "It was me, Pharaoh, not {caller}. It was for {kept}. I thought I could live with it, and I can’t. Can {he:caller} have the job back?",
        opts: [
          {
            t: "Yes. And so can you.",
            did: "You forgave {thief} for telling the truth",
            tags: { mercy: 2, truth: 1 },
            text: "Both of us? ... {He:caller}’s going to be unbearable.",
          },
          {
            t: "Yes. And you’re done here.",
            did: "You sent {thief} away for owning up",
            tags: { justice: 1, mercy: -2 },
            text: "That’s fair, Pharaoh. I think that’s fair.",
          },
        ],
      },
      framed: {
        months: [3, 8],
        who: "vizier",
        mood: "pleased",
        text: "They lifted {caller}’s floor, Pharaoh. There was enough {goods} for a small war. {thief} sends you an onion. {He:thief} says that you’d know why.",
      },
      nobody: {
        months: [2, 5],
        who: "vizier",
        mood: "hurt",
        text: "We’ve found the missing {goods}, Pharaoh. It was never missing. {caller} still says good morning to the building when {he:caller} walks past.",
      },
      ordered: null,
    },
    bribe: {
      any: {
        months: [2, 6],
        who: "caller",
        mood: "angry",
        text: "{thief}’s back at work, Pharaoh. {He:thief} was never away. {He:thief} says it’s all settled, and that {handler} gets a share of the {goods}.",
        opts: [
          {
            t: "Then I’ll settle it with {handler}.",
            to: -12,
            did: "You caught {handler} taking bribes",
            tags: { justice: 2, truth: 1 },
            text: "Can I tell {him:thief}? I’d like to be the one who tells {him:thief}.",
          },
          {
            t: "I didn’t hear that.",
            did: "You looked away while {handler} took bribes",
            tags: { justice: -2, truth: -1, wealth: 1 },
            text: "I’ll say it louder, then. ... Oh. I see.",
          },
        ],
      },
    },
    left: {
      any: {
        months: [1, 3],
        who: "caller",
        mood: "angry",
        text: "I waited, Pharaoh. Then I went home. It’s still going missing, and now everybody knows that you know.",
      },
    },
  },
};
