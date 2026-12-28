// Somebody has died, or is about to, and one child has been left nothing. There may be a good reason.
import { random } from "../rules/random.js";
import { draw, stranger } from "./tools.js";

const ESTATES = [
  { estate: "house", detail: "It’s two rooms and a very good roof" },
  { estate: "vineyard", detail: "It makes awful wine, and I love it" },
  { estate: "bronze bowl", detail: "You can see your face in it. I always look better in that one" },
  { estate: "herd of goats", detail: "There are nine. Eight, if you don’t count Seti" },
  { estate: "oven", detail: "The whole street uses it. You hear everything" },
  { estate: "fishing boat", detail: "It leaks, but only on one side" },
];

export const will = {
  id: "will",
  weight: 3,
  title: "A mother who left somebody out",

  make() {
    return {
      truth: { neglected: 4, lied: 3, forged: 2, proud: 3 },
      people: {
        left: stranger("Left out of a will"),
        heir: stranger("Got everything"),
      },
      parts: { ...draw("will.estates", ESTATES) },
    };
  },

  open: {
    who: "left",
    mood: "hurt",
    text: [
      "My mother died, Pharaoh. She left the {estate} to {heir}, and she left me out. It’s written down. It says my name, and then it says “nothing”. {Detail}.",
      "There’s a will, Pharaoh. My mother’s. {heir} got the {estate}. {Detail}. I got a mention.",
      "I’m the eldest, Pharaoh, and {heir}’s got the {estate}. I thought there might be a second page. I’ve looked behind it.",
    ],
  },

  looks: {
    hear: {
      t: "What does {heir} say?",
      who: "heir",
      as: (truth) => truth,
      text: {
        neglected: [
          "She was ill for two years, Pharaoh. I washed her. {left} sent a melon.",
          "Ask {him:left} what our mother’s last winter was like, Pharaoh. Go on. Ask {him:left} which room she was in.",
        ],
        lied: [
          "I told her that {left} never asked after her, Pharaoh. {He:left} did ask. {He:left} asked every week. ... I don’t know why I’ve said that. I’ve not been sleeping.",
          "She thought that {left} had forgotten her, Pharaoh. She may have got that from somewhere.",
        ],
        forged: [
          "She couldn’t write, Pharaoh, so somebody wrote it for her. ... Somebody she trusted. ... It’s quite like my writing, yes.",
          "It’s all there in the will, Pharaoh. She signed it on the Tuesday. She’d died on the Monday, but she was very determined.",
        ],
        proud: [
          "{left} told her not to leave {him:left} anything, Pharaoh. {He:left} said that {he:left} didn’t need it. She took {him:left} at {his:left} word. She was like that.",
          "I’ve offered {him:left} half, Pharaoh. Twice. {He:left} threw a shoe at me.",
        ],
      },
      mood: { neglected: "angry", lied: "hurt", forged: "afraid", proud: "calm" },
    },
    street: {
      t: "Ask the neighbours.",
      who: "vizier",
      as: (truth) => (random() < 0.2 ? "neglected" : truth),
      text: {
        neglected:
          "They say that {heir} carried the water, Pharaoh, and that {left} was always just about to visit.",
        lied: "They say that {left} came to the door every week, Pharaoh, and that {heir} always said she was asleep.",
        forged: "They all signed as witnesses, Pharaoh. It’s one hand. It gets tired near the bottom.",
        proud:
          "They heard the row, Pharaoh. Everybody did. {left} said to keep the {estate}, and gave some advice about where.",
      },
    },
  },

  ways: {
    stands: {
      t: "She meant what she wrote.",
      style: "harsh",
      did: "You let a mother’s will stand",
      tags: { old: 1, justice: 1, kin: -1 },
      reply: {
        who: "left",
        mood: "hurt",
        text: [
          "Yes. She did usually mean it. ... Could I have a copy? It’s the last thing that she said about me.",
          "Then that’s that, Pharaoh. I’ll go to the funeral meal. I’ll sit near the {estate}.",
        ],
      },
    },
    split: {
      t: "Half each.",
      style: "fair",
      did: "You split a mother’s {estate} between her children",
      tags: { kin: 2, old: -1 },
      reply: {
        who: "left",
        mood: "pleased",
        text: [
          "Half! ... Which half? No. Half. I’ll stop there.",
          "How do we cut it, Pharaoh? ... No, you’re right. That’s for us to shout about at home.",
        ],
      },
    },
    comfort: {
      t: "The will stands. I’ll give you something myself.",
      style: "kind",
      cost: { gold: 1 },
      did: "You gave {left} what {his:left} mother hadn’t",
      tags: { mercy: 2, kin: 1 },
      reply: {
        who: "left",
        mood: "calm",
        text: [
          "That’s kind, Pharaoh. It’s worth more than the {estate}. ... It isn’t really the {estate}, is it?",
          "Thank you. I’ll tell people that it’s from her. You don’t mind?",
        ],
      },
    },
  },

  reports: {
    stands: [
      "I read the will out again, Pharaoh, slowly. Then {left} understood it. I wish that I’d read it faster.",
    ],
    split: ["Half each, Pharaoh. They’ve both told me that it’s unfair, so I think I got it right."],
    comfort: ["I gave {left} a little gold, Pharaoh. {He:left} cried on my good sleeve."],
  },

  echoes: {
    stands: {
      neglected: {
        months: [3, 9],
        who: "left",
        mood: "calm",
        text: "I went to the tomb, Pharaoh. I took a melon. I sat there and told her where I’d been for two years. It didn’t take as long as I’d expected.",
      },
      lied: {
        months: [2, 7],
        who: "heir",
        mood: "hurt",
        text: "I told our mother that {left} never came, Pharaoh. {He:left} always came. Now I’ve got the {estate}, and I can’t go near it. What do I do?",
        opts: [
          {
            t: "Tell {left} what you’ve told me.",
            did: "You made {heir} own up to {left}",
            tags: { truth: 3, kin: 1 },
            text: "I thought you’d say that. I was hoping that you’d just hit me.",
          },
          {
            t: "Say nothing. Give {him:left} the {estate}.",
            did: "You told {heir} to keep a secret, and give up the {estate}",
            tags: { mercy: 1, truth: -2 },
            text: "{He:left}’ll ask why. ... I’ll say that it leaks.",
          },
        ],
      },
      forged: {
        months: [3, 9],
        who: "vizier",
        text: "We’ve had four more wills like that one, Pharaoh, all from the same street. All in the same handwriting. {heir}’s doing very well for relatives.",
      },
      proud: {
        months: [2, 7],
        who: "vizier",
        text: "{left} and {heir} are both living with the {estate} now, Pharaoh. Nobody’s apologised. There was a shoe, and then there was soup.",
      },
    },
    split: {
      neglected: {
        months: [2, 7],
        who: "heir",
        mood: "angry",
        text: "{left} sold {his:left} half of the {estate}, Pharaoh. In a week. I washed her for two years. I’m not asking for anything. I wanted you to know what half came to.",
      },
      lied: {
        months: [3, 9],
        who: "vizier",
        mood: "pleased",
        text: "The two with the {estate}, Pharaoh. {heir} told {left} something, and they were both crying in the road. The carts had to go round. I think that it’s good. It was hard to tell.",
      },
      forged: {
        months: [3, 9],
        who: "left",
        mood: "pleased",
        text: "We’ve found the real will, Pharaoh. She left the {estate} to the cat. {heir} and I have agreed never to mention it. ... I’ve just mentioned it.",
      },
      proud: {
        months: [2, 7],
        who: "vizier",
        text: "{left} won’t take the half that you gave {him:left}, Pharaoh. {He:left} says that {he:left}’s not a beggar. {He:left} goes and looks at it every day.",
      },
    },
    comfort: {
      neglected: {
        months: [3, 9],
        who: "vizier",
        text: "There are eleven people outside, Pharaoh. All left out of wills. One of the mothers is with them. She says that she isn’t dead, but how much is it?",
      },
      any: {
        months: [3, 9],
        who: "left",
        mood: "pleased",
        text: "I spent your gold on her tomb, Pharaoh. A little door, painted. You can’t open it. She’d have said that it was a waste of money. I could hear her saying it.",
      },
    },
    left: {
      any: {
        months: [1, 4],
        who: "vizier",
        text: "It’s about that will, Pharaoh, and the {estate}. {left} and {heir} got tired of waiting. {heir}’s got a black eye, and {left}’s got the {estate}. I’ve put it down as settled.",
      },
    },
  },
};
