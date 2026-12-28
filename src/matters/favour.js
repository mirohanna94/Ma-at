// One of your officials wants a job for somebody in the family. What the relative is really like, you find out later.
import { nameOfPost } from "../rules/people-names.js";
import { pick } from "../rules/random.js";
import { state } from "../rules/state.js";
import { nature } from "./asking.js";
import { stranger } from "./tools.js";

const RELATIVES = [
  { relative: "nephew", f: 0 },
  { relative: "wife’s cousin", f: 0 },
  { relative: "youngest son", f: 0 },
  { relative: "niece", f: 1 },
  { relative: "sister-in-law", f: 1 },
  { relative: "brother-in-law", f: 0 },
];
const JOBS = [
  { job: "in the house of books", place: "the house of books" },
  { job: "at the granary", place: "the granary" },
  { job: "with the doctor", place: "the sickroom" },
  { job: "in the kitchens", place: "the kitchens" },
  { job: "at the harbour", place: "the harbour" },
  { job: "in the tax office", place: "the tax office" },
];

export const favour = {
  id: "favour",
  weight: 3,
  courtOnly: 1,
  title: "{official}, about a job for the family",

  make() {
    const post = pick(["priest", "general", "governor"]);
    const { relative, f } = pick(RELATIVES);
    return {
      truth: { useless: 4, gifted: 3, unwilling: 3, planted: state.pers[post].honest < 0.45 ? 4 : 1 },
      people: {
        relation: {
          ...stranger("Somebody’s relative", { f, young: relative === "youngest son" }),
          ...nature(),
        },
      },
      parts: { ...pick(JOBS), relative, official: nameOfPost(post), post },
    };
  },

  open: {
    who: "post",
    text: [
      "I’ve something to ask you for myself, Pharaoh, which I don’t often do. My {relative}, whose name is {relation}, has been living in my house since the flood and hasn’t found any work. I thought that there might be a place {job}, if you were willing to say the word.",
      "You may have heard me speak of my {relative}, Pharaoh. {relation} is a clever person who has never been given a chance, and I’m told that they’re short of people at the moment {job}. I’d take it as a great kindness to my family.",
      "My mother has asked me to speak to you, Pharaoh, and she’ll want to know tonight what you said. It’s about {relation}, my {relative}, who’d like a job {job}. I promised her that I’d ask you, and that I’d ask you properly, so I’m asking.",
    ],
  },

  asks: {
    hear: {
      t: "Let me meet {him:relation}.",
      who: "relation",
      mood: { useless: "pleased", unwilling: "afraid", any: "calm" },
      text: {
        useless: [
          "I’m ready to begin at any time, Pharaoh, although I’m not at my best before noon. I should like something where I can meet people. I did try the brickyard, but there was a great deal of mud, and nobody had warned me about it.",
        ],
        gifted: [
          "I’d work hard for you, Pharaoh, if I were given the place. I’d only ask that nobody there should be told who my family is, because they’d be polite to me and then I’d never learn anything.",
        ],
        unwilling: [
          "It’s very good of you to see me, Pharaoh. I’m sure that it’s an excellent position, and everybody at home is very pleased about it. They’ve already told the neighbours.",
        ],
        planted: [
          "I’d work hard for you, Pharaoh, and I’d be happy with any place at all, as long as it was somewhere in the palace. I’m not particular about the wages. I can’t read, I’m sorry to say, but I’m told that I’m good at listening.",
        ],
      },
    },
    want: {
      t: "And what would you like to do, if it were left to you?",
      who: "relation",
      when: ({ hear }) => hear,
      shows: ["unwilling"],
      mood: { unwilling: "afraid", any: "calm" },
      text: {
        useless: [
          "Nobody has asked me that before, Pharaoh. I believe that I’d like to have done something. I don’t mind what it was, as long as it was finished, and people remembered it fondly.",
        ],
        gifted: [
          "I’d like to be at {place}, Pharaoh. I went and stood outside it for a morning, and I counted eleven people who’d been sent to the wrong door. I think that I could do something about that.",
        ],
        unwilling: [
          "I make baskets, Pharaoh, and I’d like to go on making them. I haven’t dared to say so at home, because they’ve gone to such trouble for me. If you were to refuse, they’d be angry with you and not with me. I know that it’s a great deal to ask.",
        ],
        planted: [
          "I’d like whatever would be of most use, Pharaoh. I did hear that somebody is needed to carry the letters up to your rooms in the evening. I wouldn’t mind doing that as well, once the other work was done.",
        ],
      },
    },
    past: {
      t: "Where has {he:relation} worked before? Have somebody find out.",
      who: "eyes",
      shows: ["useless", "gifted", "planted"],
      text: {
        useless: [
          "I found four people who’d employed {him:relation}, Pharaoh, and they were all very fond of {him:relation}, and none of them would have {him:relation} back. The last job was to guard a well. Somebody took the rope, and the bucket, and then the stones from round the top, and {he:relation} slept through it.",
        ],
        gifted: [
          "I followed {him:relation} for a week, Pharaoh. {He:relation} keeps the accounts for a baker who can’t count, and won’t take money for it, and the baker cried when I said that {he:relation} might be leaving. I’m not often sent to find out something good about a person.",
        ],
        unwilling: [
          "Nowhere that would interest you, Pharaoh. I found {him:relation} by the river with half a basket, and I watched for an afternoon. {He:relation} sold two of them. I’ve never seen anybody look so contented, and I don’t think that it had anything to do with {job}.",
        ],
        planted: [
          "I asked in the village, Pharaoh, and they told me that {he:relation} was the best pupil that the temple school had ever had. {He:relation} told you that {he:relation} couldn’t read, I believe. Somebody has been paying for a boat to carry letters between {official}’s house and the palace, and it was hired last week.",
        ],
      },
    },
    truth: {
      t: "{official}, is there anything about {relation} that I ought to know?",
      who: "post",
      when: ({ known }) => known,
      mood: { gifted: "pleased", any: "hurt" },
      text: {
        useless: [
          "You’ve heard about the well, then, Pharaoh. I had hoped that you wouldn’t. The truth is that {he:relation} is kind to my children and eats very little, and I can’t think what will become of {him:relation} when I’m dead.",
        ],
        gifted: [
          "Only that I didn’t want to ask you, Pharaoh, because {he:relation} told me not to. {He:relation} said that it wouldn’t count if I did. I’m proud of {him:relation}, and I wanted you to have somebody good, and I didn’t think that you’d believe me.",
        ],
        unwilling: [
          "Baskets, Pharaoh? I didn’t know that it was as serious as that. We’ve all been given one every year at the feast, and I suppose that we ought to have wondered. My mother will take it very badly.",
        ],
        planted: [
          "I don’t know what you’ve been told, Pharaoh. A family likes to have news. I like to know whether you’re well, and whether you’re pleased with me, and it’s sometimes hard to tell from here. I’d have called it affection.",
        ],
      },
    },
  },

  judge: {
    unsure: [
      "{official} is waiting outside for an answer, my lord, and {relation} is waiting beside {official}. You may give the place, or refuse it, or let {him:relation} start at the bottom and see what comes of it.",
    ],
    useless: [
      "{relation} is pleasant and lazy, my lord, as far as I can judge, and {official} is worried about {him:relation}. It would be a kindness to somebody, though perhaps not to {place}.",
    ],
    gifted: [
      "We’d be lucky to have {relation}, my lord, whoever did the asking. People may still say that it was done for {official}’s sake.",
    ],
    unwilling: [
      "{relation} would like you to refuse, my lord, and {official} would like you to agree. I’ve never known it to happen that way round.",
    ],
    planted: [
      "{relation} is here to listen to us, my lord, and to write down what is said. {official} knows that you know. It’s for you to say what we do about it.",
    ],
  },

  advice: {
    unsure: {
      kind: [
        "trial",
        "I’d let {him:relation} start at the bottom, where nothing can catch fire. If {he:relation}’s good, somebody will notice, and {official} won’t be able to complain.",
      ],
      harsh: [
        "no",
        "If you give one of them a place for the sake of a relative, you’ll have all of their relatives here by the harvest. I’d say no.",
      ],
      sly: [
        "yes",
        "It costs you nothing to say yes, and {official} will owe you something. I’d like to have {official} owing us something.",
      ],
    },
    useless: {
      kind: [
        "trial",
        "Let {him:relation} start at the bottom, and find something harmless to do. {official} is only frightened for {him:relation}, and I can’t think badly of that.",
      ],
      harsh: [
        "no",
        "{He:relation} slept while somebody stole a well. I’d say no, and I wouldn’t give a reason.",
      ],
      sly: [
        "yes",
        "Take {him:relation}. A lazy relative of {official}’s is worth having here, because {official} will always be a little ashamed when you mention it.",
      ],
    },
    gifted: {
      kind: [
        "yes",
        "Give {him:relation} the place. It would be unfair to refuse somebody only because {official} loves {him:relation}.",
      ],
      harsh: [
        "trial",
        "{He:relation}’s good, so start {him:relation} at the bottom like the rest. The good ones don’t mind it, and nobody will be able to say that it was a favour.",
      ],
      sly: [
        "yes",
        "Take {him:relation} at once, before somebody else does, and let {official} believe that it was a favour.",
      ],
    },
    unwilling: {
      kind: [
        "no",
        "Say no, and say it crossly, so that they’ll be sorry for {him:relation} at home. It’s the kindest thing that you’ll do this month.",
      ],
      harsh: ["no", "I’ve no use for somebody who doesn’t want to be here. Let {him:relation} make baskets."],
      sly: [
        "yes",
        "Say yes. {official} gets what was asked for, and if {relation} runs off to the river after a month, that’s hardly your fault.",
      ],
    },
    planted: {
      kind: [
        "no",
        "I’d say no, and tell {official} plainly that you’d sooner be asked than watched. People do that when they’re frightened of you.",
      ],
      harsh: [
        "no",
        "Send {him:relation} home, and make sure that {official} understands why. I wouldn’t have a spy in the house for an hour.",
      ],
      sly: [
        "yes",
        "Oh, I’d take {him:relation}. If you know who’s writing the letters, then you can decide what goes into them.",
      ],
    },
  },

  ways: {
    yes: {
      t: "{He:relation} can start tomorrow.",
      style: "kind",
      did: "You gave {official}’s {relative} a job",
      tags: { kin: 1, justice: -1 },
      to: 5,
      reply: {
        who: "post",
        mood: "pleased",
        text: [
          "Thank you, Pharaoh. I’ll go and tell them at home, and there’ll be a supper, and I expect that I’ll have to make a speech. I won’t forget that you did this for us.",
        ],
      },
    },
    trial: {
      t: "{He:relation} can start at the bottom, like everybody else.",
      style: "fair",
      did: "You started {official}’s {relative} at the bottom",
      tags: { justice: 1, truth: 1 },
      to: 1,
      reply: {
        who: "post",
        text: [
          "That’s fair, Pharaoh, and I can’t ask for more than that. I started at the bottom myself, although I may have let them think at home that I didn’t. I’ll explain to {him:relation} what it’s like.",
        ],
      },
    },
    no: {
      t: "No. I won’t give out places as favours.",
      style: "harsh",
      did: "You refused {official}’s {relative} a job",
      tags: { justice: 1, kin: -1 },
      to: -4,
      reply: {
        who: "post",
        mood: "hurt",
        text: [
          "Then I’ll tell them so, Pharaoh. I’ve asked you for one thing in all the time that I’ve served you, and I’d be lying if I said that I didn’t mind. But you have a right to refuse, and I’ll try to say so at home.",
        ],
      },
    },
  },

  reports: {
    yes: [
      "I found {relation} a place {job}, Pharaoh, since {official} had asked for it so many times. Everybody has been very pleasant about it, and we’ll see how it goes.",
    ],
    trial: [
      "I’ve started {relation} at the bottom, Pharaoh, with the others who came this month. {official} asked me whether the bottom was really necessary, and I said that it was how you’d want it done.",
    ],
    no: [
      "I refused {official} on your behalf, Pharaoh, over that place for {relation}. We had a long talk about it. I should tell you that by the end of it neither of us was speaking quietly.",
    ],
  },

  echoes: {
    yes: {
      useless: {
        months: [2, 7],
        who: "vizier",
        text: "I’m afraid that it’s about {relation}, my lord, {official}’s {relative}. There’s been a fire at {place}. It was a small one, and we’ve put it out. {He:relation} was meant to be watching the lamps, and we found {him:relation} asleep on the only shelf that hadn’t burned.",
        opts: [
          {
            t: "Send {him:relation} home.",
            did: "You sent {official}’s {relative} home",
            tags: { justice: 1 },
            to: -6,
            text: "I’ll do it today, my lord. I should warn you that everybody at {place} has grown very fond of {him:relation}, and that some of them have asked to come and speak to you.",
          },
          {
            t: "Find {him:relation} something to do that can’t burn.",
            did: "You kept {official}’s {relative} on",
            tags: { justice: -1, kin: 1 },
            to: 3,
            text: "There’s the landing stage, my lord. Somebody has to greet the visitors and ask whether they’ve had a good journey. I believe that {he:relation} might be rather good at it.",
          },
        ],
      },
      gifted: {
        months: [4, 12],
        who: "vizier",
        mood: "pleased",
        gain: { gold: 1 },
        text: "I’ve been meaning to tell you about {relation}, my lord, whom you took on for {official}. {He:relation} has gone through all the old accounts at {place}, because nobody had told {him:relation} not to, and has found some gold that we’d been owed since your father’s time. The man who runs the place has begun to ask {him:relation} what to do.",
      },
      unwilling: {
        months: [2, 5],
        who: "vizier",
        text: "{relation} hasn’t been at {place} for nine days, my lord. {He:relation} left a letter, and a basket with a lid that fits so well that I’ve kept my bread in it ever since. The letter says that {he:relation}’s sorry, and asks us not to tell {official} for as long as we can manage it.",
      },
      planted: {
        months: [3, 8],
        who: "eyes",
        text: "I’ve been reading {relation}’s letters, Pharaoh. {He:relation} writes to {official} every night, and says who came to see you, how long they stayed, and whether you looked tired. The writing is beautiful, for somebody who told you that {he:relation} couldn’t read.",
        opts: [
          {
            t: "Let {him:relation} go on writing. I’ll choose what {he:relation} sees.",
            did: "You fed {official} stories through a spy",
            tags: { truth: -1 },
            text: "Then I’d like to arrange a few visitors for you, Pharaoh. If somebody important were to leave your rooms at midnight looking worried, {official} would know of it by breakfast, and I could see who gets sent for.",
          },
          {
            t: "Send {him:relation} back to {official}, with the letters.",
            did: "You sent {official}’s spy home",
            tags: { truth: 2 },
            to: -8,
            text: "I’ll tie them up neatly and put them in order, Pharaoh. I’d give a good deal to be standing in the room when that parcel is opened, and in fact I think that I shall be.",
          },
        ],
      },
    },
    trial: {
      useless: {
        months: [2, 6],
        who: "vizier",
        text: "You put {relation} at the bottom, my lord, and I went to see how {he:relation} was getting on. {He:relation} has brought in a cushion, and a small table. The others do the work around {him:relation}, and {he:relation} tells them stories while they do it, and I’m sorry to say that they’ve never worked so fast.",
      },
      gifted: {
        months: [4, 12],
        who: "relation",
        mood: "pleased",
        text: "I don’t suppose that you’ll remember me, Pharaoh, but you started me at the bottom, and I’ve been put in charge of {place} this month. I wanted to thank you. If you’d simply given it to me, I’d never have found out where all of the mistakes come in.",
      },
      unwilling: {
        months: [2, 6],
        who: "relation",
        mood: "calm",
        text: "I’ve done what you asked, Pharaoh, and I’ve been on time every day, and they tell me that I might be given a better place soon. I’ve come to beg you not to. I make baskets in the evenings, and it’s the only part of the day that I remember afterwards.",
        opts: [
          {
            t: "Go home and make your baskets. I’ll speak to {official}.",
            did: "You let {official}’s {relative} go home to make baskets",
            tags: { mercy: 2, kin: -1 },
            to: -2,
            text: "Would you really, Pharaoh? I’ll send you one. I’ll send one to {official} as well, although I think that I’ll leave it at the door and walk quickly.",
          },
          {
            t: "Your family wanted this for you. Stay a year, and then decide.",
            did: "You kept {official}’s {relative} at {place}",
            tags: { kin: 1, mercy: -1 },
            to: 2,
            text: "A year, Pharaoh. Yes, I suppose that I can do a year, if I know that there’s an end to it. I’ll make a mark on the wall for each day.",
          },
        ],
      },
      planted: {
        months: [3, 8],
        who: "eyes",
        text: "{official}’s {relative} has asked to be moved nearer to your rooms, Pharaoh, and has asked four different people. {He:relation} has offered to take the evening letters, and to trim the lamps outside your door. I’ve known people who loved you, and none of them wanted to trim the lamps.",
      },
    },
    no: {
      useless: {
        months: [3, 9],
        who: "vizier",
        text: "The temple took on {relation} after you’d refused, my lord, as a kindness to {official}. They’ve written to me today. It’s a very polite letter, and it asks whether we might have changed our minds, and says that they’d be willing to pay for the boat.",
      },
      gifted: {
        months: [4, 12],
        who: "vizier",
        mood: "hurt",
        text: "You’ll remember refusing a place to {relation}, my lord. {He:relation} went to Byblos, and found work with a merchant there. I’ve just lost a cargo of cedar to that merchant, because he had all his papers ready before our man had found his pen, and I asked who’d prepared them.",
      },
      unwilling: {
        months: [2, 7],
        who: "relation",
        mood: "pleased",
        text: "You refused me a place, Pharaoh, and I’ve brought you something to say thank you. They were so angry with you at home that nobody thought to be angry with me, and I’ve been left alone ever since. It’s a basket. I’ve woven your name into it, though I may have a bird the wrong way round.",
      },
      planted: {
        months: [3, 8],
        who: "eyes",
        text: "You refused {official}’s {relative} a place here, Pharaoh, and so {he:relation} went and found one alone. {He:relation} has been carrying hot water for your barber since the new moon. I’ve asked the barber what the two of you talk about when he shaves you, and I think that you should come and hear it.",
      },
    },
    left: {
      any: {
        months: [1, 3],
        who: "post",
        mood: "hurt",
        to: -2,
        text: "I asked you some time ago about a place for my {relative}, Pharaoh, and I don’t believe that I ever had an answer. {relation} has stopped asking me about it now. I’d sooner have been refused, if you don’t mind my saying so, because then I could have told them something.",
      },
    },
  },
};
