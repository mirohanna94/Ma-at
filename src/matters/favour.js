// One of your officials wants a job for somebody in the family. What the relative is really like, you find out later.
import { nameOfPost } from "../rules/people-names.js";
import { pick, random } from "../rules/random.js";
import { state } from "../rules/state.js";
import { stranger } from "./tools.js";

const RELATIVES = [
  { relative: "nephew", f: 0 },
  { relative: "wife’s cousin", f: 0 },
  { relative: "youngest son", f: 0 },
  { relative: "niece", f: 1 },
  { relative: "sister-in-law", f: 1 },
  { relative: "godless brother", f: 0 },
];
const JOBS = [
  { job: "in the house of books", place: "the house of books" },
  { job: "at the granary", place: "the granary" },
  { job: "with the doctor", place: "the sickroom" },
  { job: "in the kitchens", place: "the kitchens" },
  { job: "at the harbour", place: "the harbour" },
  { job: "with the tax men", place: "the tax office" },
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
      people: { relation: stranger("Somebody’s relative", { f, young: relative === "youngest son" }) },
      parts: { ...pick(JOBS), relative, official: nameOfPost(post), post },
    };
  },

  open: {
    who: "post",
    text: [
      "It’s a small thing, Pharaoh. My {relative}. {relation}. {He:relation} needs a job, and I need {him:relation} out of my house.",
      "You’ll have heard of my {relative}, Pharaoh. No? {relation}. Very bright. I thought perhaps something {job}.",
      "My mother’s asked me to ask you, Pharaoh. I said I would, so I am. {relation}, my {relative}. A job {job}. You can say no. You can’t tell her I said that.",
    ],
  },

  looks: {
    hear: {
      t: "Let me meet {him:relation}.",
      who: "relation",
      as: (truth) => (truth === "planted" || random() < 0.15 ? "gifted" : truth),
      text: {
        useless: [
          "I’m ready for anything, Pharaoh. What is it? Is it early?",
          "I’m good with people. And I’m good with sitting. I’d say sitting, mostly.",
        ],
        gifted: [
          "There are forty-one steps to this room, Pharaoh, and one’s loose. I’ve told the man at the door. When do I start?",
          "I’ll do it properly, Pharaoh. I’d rather nobody knew who asked for me.",
        ],
        unwilling: [
          "I don’t want it, Pharaoh. I make baskets. I’m good at it. Would you tell them that you said no?",
          "Whatever they said about me, Pharaoh, I’d like to be a fisherman. Please don’t say I said so.",
        ],
      },
      mood: { useless: "pleased", gifted: "calm", unwilling: "afraid" },
    },
    spy: {
      t: "Senu can find out first.",
      who: "eyes",
      as: (truth) => truth,
      text: {
        useless: "{He:relation}’s had four jobs, Pharaoh. The last one was guarding a well. It’s gone.",
        gifted:
          "I followed {him:relation} for a week, Pharaoh. {He:relation} works, and {he:relation} goes home. I was bored to tears.",
        unwilling:
          "{He:relation} was sitting by the river with half a basket, Pharaoh. {He:relation} looked happy. I’d not seen it done before.",
        planted: "{He:relation} can read, Pharaoh, and says {he:relation} can’t. I’d ask why.",
      },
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
        text: ["Tomorrow! ... Not too early?", "I won’t forget it, Pharaoh. My mother won’t let me."],
      },
    },
    trial: {
      t: "At the bottom, like everybody else.",
      style: "fair",
      did: "You started {official}’s {relative} at the bottom",
      tags: { justice: 1, truth: 1 },
      to: 1,
      reply: {
        who: "post",
        text: [
          "The bottom. Yes. ... How far down is that, exactly?",
          "Very fair, Pharaoh. I’ll tell my mother it’s a tradition.",
        ],
      },
    },
    no: {
      t: "No.",
      style: "harsh",
      did: "You refused {official}’s {relative} a job",
      tags: { justice: 1, kin: -1 },
      to: -4,
      reply: {
        who: "post",
        mood: "hurt",
        text: [
          "No. I see. ... You’ll be telling my mother, then.",
          "Of course, Pharaoh. It was only a question. I’ll ask it again when you’re in a better mood.",
        ],
      },
    },
  },

  reports: {
    yes: ["I found {relation} something {job}, Pharaoh. It seemed easier than talking about it."],
    trial: [
      "{relation} starts at the bottom, Pharaoh. I showed {him:relation} the bottom. {He:relation} asked if there was a chair.",
    ],
    no: ["I said no for you, Pharaoh. {official} took it well. The door’s being mended."],
  },

  echoes: {
    yes: {
      useless: {
        months: [2, 7],
        who: "vizier",
        text: "It’s {relation}, Pharaoh, the {relative}. There’s been a fire at {place}. A small one. {He:relation} was asleep, so we can’t say that it’s {his:relation} fault. We’d like to.",
        opts: [
          {
            t: "Send {him:relation} home.",
            did: "You sent {official}’s {relative} home",
            tags: { justice: 1 },
            to: -6,
            text: "I’ll tell {him:relation} when {he:relation} wakes up, Pharaoh.",
          },
          {
            t: "Move {him:relation} somewhere without a roof.",
            did: "You kept {official}’s {relative} on",
            tags: { justice: -1, kin: 1 },
            to: 3,
            text: "There’s a wall that needs watching, Pharaoh. It’s been very quiet.",
          },
        ],
      },
      gifted: {
        months: [4, 12],
        who: "vizier",
        mood: "pleased",
        gain: { gold: 1 },
        text: "{relation} runs {place} now, Pharaoh. Nobody decided it. We found some gold behind a shelf, because {he:relation}’d moved the shelf.",
      },
      unwilling: {
        months: [2, 5],
        who: "vizier",
        text: "{relation}’s gone, Pharaoh. {He:relation} left a note, and a very good basket. The note says sorry. {official}’s telling everybody that {he:relation}’s on a long errand.",
      },
      planted: {
        months: [3, 8],
        who: "eyes",
        text: "{official}’s {relative}, Pharaoh. {He:relation} writes home every night. Four pages. Nobody’s mother wants four pages about {place}.",
        opts: [
          {
            t: "Let {him:relation} write. I’ll choose what {he:relation} sees.",
            did: "You fed {official} stories through a spy",
            tags: { truth: -1 },
            text: "Oh, I like that. Shall we have you dying, Pharaoh? Only a bit?",
          },
          {
            t: "Send {him:relation} back to {official}, with the pages.",
            did: "You sent {official}’s spy home",
            tags: { truth: 2 },
            to: -8,
            text: "I put them in order for {him:relation}. It’s only polite.",
          },
        ],
      },
    },
    trial: {
      useless: {
        months: [2, 6],
        who: "vizier",
        text: "{relation} is still at the bottom, Pharaoh. {He:relation}’s made it very comfortable.",
      },
      gifted: {
        months: [4, 12],
        who: "relation",
        mood: "pleased",
        text: "You won’t remember me, Pharaoh. You put me at the bottom. I run {place} now. I tell the new ones it’s the best place to start, and they all hate me.",
      },
      unwilling: {
        months: [2, 6],
        who: "relation",
        mood: "calm",
        text: "I’ve done it for months, Pharaoh, and I still want to make baskets. Can I go? You could say I was terrible.",
      },
      planted: {
        months: [3, 8],
        who: "eyes",
        text: "{official}’s {relative} has asked for a job nearer to you, Pharaoh. Twice. Nobody at the bottom of {place} is that keen on you. No offence.",
      },
    },
    no: {
      useless: {
        months: [3, 9],
        who: "vizier",
        text: "The temple gave {official}’s {relative} a job, Pharaoh. They’re asking if we’d like {him:relation} after all.",
      },
      gifted: {
        months: [4, 12],
        who: "vizier",
        mood: "hurt",
        text: "Do you remember saying no to a {relation}, Pharaoh? {He:relation} went to Byblos. We’ve just lost the harbour trade to somebody very organised.",
      },
      unwilling: {
        months: [2, 7],
        who: "relation",
        mood: "pleased",
        text: "I can’t stay, Pharaoh, I’m not here. I only wanted to say thank you for saying no. This is for you. It’s a basket.",
      },
      planted: {
        months: [3, 8],
        who: "eyes",
        text: "{official}’s {relative} got a job with your barber, Pharaoh. I’d talk about the weather for a while.",
      },
    },
    left: {
      any: {
        months: [1, 3],
        who: "post",
        mood: "hurt",
        to: -2,
        text: "I asked you something once, Pharaoh, about my {relative}. It’s all right. My mother’s stopped asking. She just looks.",
      },
    },
  },
};
