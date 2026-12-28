// Two neighbours, one thing, and both of them are sure.
import { pick, random } from "../rules/random.js";
import { draw, stranger } from "./tools.js";

const THINGS = [
  { thing: "donkey", detail: "It comes when I call it" },
  { thing: "fig tree", detail: "It leans over {his:other} wall, but it’s standing in my garden" },
  { thing: "cooking pot", detail: "There’s a crack in it the shape of my uncle" },
  { thing: "boat", detail: "I painted the eyes on it myself. That’s why it looks surprised" },
  { thing: "goose", detail: "It only bites strangers, and it bites {other}" },
  { thing: "ladder", detail: "My father fell off it" },
  { thing: "wall", detail: "It’s moved a hand’s width since the flood. Walls don’t do that on their own" },
  { thing: "bed", detail: "I was born in it" },
  { thing: "door", detail: "I know my own door, Pharaoh. I’ve walked into it enough" },
  { thing: "bull", detail: "It’s got my grandmother’s eyes" },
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
      people: { caller: stranger(pick(NEIGHBOURS)), other: stranger(pick(NEIGHBOURS)) },
      parts: { ...draw("quarrel.things", THINGS) },
    };
  },

  open: {
    who: "caller",
    mood: "angry",
    text: [
      "It’s about a {thing}, Pharaoh. {other} says that it’s {hers:other}. It’s mine. {Detail}.",
      "I’ve lived beside {other} for twenty years, Pharaoh, and I’ve never said a word about it. Now I’m going to. That’s my {thing}. {Detail}.",
      "You’re busy, Pharaoh. I’ll be quick. {other} has my {thing}. {Detail}. ... That was all of it.",
      "{other}’s waiting outside, Pharaoh, and {he:other}’ll say the {thing}’s {hers:other}. {He:other} says it very well. I’ve heard it through the wall.",
    ],
  },

  looks: {
    hear: {
      t: "What does {other} say?",
      who: "other",
      as: (truth) => truth,
      text: {
        caller: [
          "It’s mine, Pharaoh. I’ve had it since ... for a long time. Since before {he:caller} noticed.",
          "I’m looking after it, Pharaoh. {caller} doesn’t deserve it. That’s nearly the same as it being mine.",
        ],
        other: [
          "{caller} sold it to me, Pharaoh. Six years ago. {He:caller} cried then as well.",
          "It’s mine. {He:caller} knows it’s mine. {He:caller} helped me carry it home.",
        ],
        both: [
          "We bought it together, Pharaoh. We were friends. Did {he:caller} not say that we were friends?",
          "Half of it’s mine. I’d never say which half. {He:caller} would.",
        ],
        nobody: [
          "It was old Khuy’s, Pharaoh. He died. We both told him that we’d look after it.",
          "If you’re asking who paid for it, Pharaoh, I’d rather you asked something else. {He:caller} would too.",
        ],
      },
      mood: { caller: "afraid", other: "angry", both: "hurt", nobody: "afraid" },
    },
    swear: {
      t: "Swear to it, in front of the god.",
      who: "priest",
      mood: "calm",
      as: (truth) => (random() < 0.25 ? "both" : truth),
      text: {
        caller: "{caller} swore, Pharaoh. {other} got as far as the god’s name, and then had a coughing fit.",
        other: "{other} swore, Pharaoh. {caller} asked if there was a shorter oath.",
        both: "They both swore, Pharaoh, and both meant it. The god looked straight ahead.",
        nobody:
          "Neither of them would swear, Pharaoh. They’ve gone very quiet, and they’re standing closer together.",
      },
    },
  },

  ways: {
    caller: {
      t: "It’s yours, {caller}.",
      style: "harsh",
      did: "You gave {caller} the {thing}",
      tags: { justice: 1 },
      reply: {
        who: "caller",
        mood: "pleased",
        text: [
          "I knew it. I knew it! ... I’ll tell {him:other} gently. No, I won’t.",
          "Thank you, Pharaoh. I’d forgotten what I was going to do if I won.",
        ],
      },
    },
    other: {
      t: "It’s {other}’s.",
      style: "fair",
      did: "You gave {other} the {thing}",
      tags: { justice: 1 },
      reply: {
        who: "caller",
        mood: "angry",
        text: [
          "I see. ... I’ll have to walk home beside {him:other}, you know. It’s the same road.",
          "Then I’ll look at it over the wall, Pharaoh. Nobody can stop me looking.",
        ],
      },
    },
    share: {
      t: "Share it.",
      style: "kind",
      did: "You made two neighbours share a {thing}",
      tags: { mercy: 1, justice: 1 },
      reply: {
        who: "caller",
        mood: "hurt",
        text: [
          "Share it? With {him:other}? ... Who has it first?",
          "How do you share a {thing}, Pharaoh? I’m asking. I’d like it written down.",
        ],
      },
    },
    keep: {
      t: "Then it’s mine.",
      style: "greedy",
      reports: "share",
      did: "You took a {thing} from two neighbours",
      tags: { justice: -2, wealth: 1 },
      reply: {
        who: "caller",
        mood: "hurt",
        text: [
          "Yours? ... Yes, Pharaoh. Of course it is. It always was. Look after it.",
          "Oh. ... It likes to be talked to.",
        ],
      },
    },
  },

  reports: {
    caller: [
      "I gave the {thing} to {caller}, Pharaoh. {He:caller} got here first. You have to start somewhere.",
    ],
    other: [
      "It was {other}’s {thing}, Pharaoh. I asked them both the same question twice, and only one of them changed.",
    ],
    share: ["They’re sharing it, Pharaoh. I’d leave it a while before you ask how."],
  },

  echoes: {
    caller: {
      caller: {
        months: [3, 9],
        who: "caller",
        mood: "pleased",
        text: "You’ll remember the {thing}, Pharaoh. I just wanted to say that it’s very well. {other} still waves. With one hand.",
      },
      other: {
        months: [2, 7],
        who: "other",
        mood: "hurt",
        text: "I’ve found the paper, Pharaoh. The one that says the {thing}’s mine. It was in the {thing}.",
        opts: [
          {
            t: "Then take it home.",
            did: "You put a mistake right for {other}",
            tags: { justice: 2, truth: 1 },
            text: "{caller}’s named it. I’ll have to change the name.",
          },
          {
            t: "I’ve already decided.",
            did: "You wouldn’t change your mind about {other}’s {thing}",
            tags: { justice: -2, truth: -1 },
            text: "Yes, Pharaoh. ... I only thought that you’d like to know.",
          },
        ],
      },
      both: {
        months: [3, 9],
        who: "vizier",
        text: "{caller} and {other} haven’t spoken since you settled the {thing}, Pharaoh. They’ve each built a taller wall. They used the same builder, and he’s very happy.",
      },
      nobody: {
        months: [3, 9],
        who: "vizier",
        text: "Old Khuy’s daughter’s come home, Pharaoh. She’d like to know who’s got her father’s {thing}. I said that it was a long story, and that you were in it.",
      },
    },
    other: {
      caller: {
        months: [2, 7],
        who: "other",
        mood: "afraid",
        text: "I can’t sleep, Pharaoh. It’s {caller}’s {thing}. It was always {caller}’s. I only wanted to win once.",
        opts: [
          {
            t: "Take it back, and say so.",
            did: "You let {other} own up",
            tags: { truth: 2, mercy: 1 },
            text: "{He:caller} hit me, and then {he:caller} asked me in. We had fish.",
          },
          {
            t: "Keep it, and keep quiet.",
            did: "You told {other} to keep quiet about a lie",
            tags: { truth: -2, justice: -1 },
            text: "I was hoping you’d say the other thing.",
          },
        ],
      },
      other: {
        months: [3, 9],
        who: "vizier",
        text: "{caller}’s got a {thing} of {his:caller} own now, Pharaoh. It’s bigger than {other}’s. Nobody’s using either of them.",
      },
      both: {
        months: [3, 9],
        who: "other",
        mood: "hurt",
        text: "I won, Pharaoh. So I’ve got the {thing}, and nobody to talk to about it. Could you make {him:caller} come round?",
      },
      nobody: {
        months: [3, 9],
        who: "other",
        mood: "afraid",
        text: "I dreamed about old Khuy, Pharaoh. He was asking after his {thing}. He was very polite. I’d like to give it back, but he’s dead.",
      },
    },
    share: {
      caller: {
        months: [2, 6],
        who: "caller",
        mood: "angry",
        text: "We’ve shared it, Pharaoh, as you said. {other} has it by day and I have it by night. It’s a {thing}. What do I do with it at night?",
      },
      other: {
        months: [2, 6],
        who: "other",
        mood: "angry",
        text: "I’ve shared my own {thing} with {him:caller} for months, Pharaoh. I’m not complaining. I’ve brought a list.",
      },
      both: {
        months: [3, 9],
        who: "caller",
        mood: "pleased",
        text: "{other}’s son wants to marry my girl, Pharaoh. They met over the {thing}. We’d like you to know that it’s your fault.",
      },
      nobody: {
        months: [3, 9],
        who: "vizier",
        text: "The two neighbours returned the {thing}, Pharaoh. They gave it to the temple, together, at night. They looked very relieved.",
      },
    },
    keep: {
      any: {
        months: [2, 6],
        who: "vizier",
        text: "There’s a song about you and the {thing}, Pharaoh. The tune’s good. {caller} and {other} sing it together. They’re friends again, so something came of it.",
      },
    },
    left: {
      any: {
        months: [1, 4],
        who: "vizier",
        text: "The two neighbours with the {thing} got tired of waiting, Pharaoh. They settled it themselves. There’s one tooth fewer in the street.",
      },
    },
  },
};
