// Judgements that only come to a certain kind of pharaoh, one for each kind of matter. They're offered besides the usual
// ones, and nobody who settles something in your name would think of them. `only` is explained in
// src/rules/what-you-would-say.js. `pulls` names a deed in src/rules/nature.js, for what the tags can't say.

const WAYS = {
  thief: {
    blows: {
      only: "harsh",
      t: "{accused} will have a hundred blows, at the gate, and everybody who holds a key will watch.",
      did: "You had {accused} beaten at the gate over missing {goods}",
      tags: { mercy: -3, justice: 1 },
      reply: {
        who: "caller",
        mood: "afraid",
        text: "A hundred, my lord? I only came to tell you that my count was wrong. I’ll bring the others to the gate, as you say. I’d thought that it would be a matter of paying something back.",
      },
      echo: {
        months: [2, 5],
        who: "vizier",
        mood: "hurt",
        text: "I’ve been to count the {goods} myself, my lord, and there’s more there than there ought to be. It took me a while to find out why. Since that morning at the gate they’ve all been putting in some of their own, every night, in case the count should come out short and somebody should look at them.",
        opts: [
          {
            t: "Good. Then they’ve understood.",
            did: "You let your people pay out of fear for what was never missing",
            tags: { mercy: -2, wealth: 1 },
            text: "They have, my lord. One of them asked me, very politely, how much too much would be safe.",
          },
          {
            t: "Give it all back to them, and tell them to stop.",
            did: "You gave back what frightened people had put into your store",
            tags: { mercy: 2, bread: 1 },
            text: "I’ll have to do it one at a time, my lord, and with the door open. If I call them all together at that gate again, then I believe that some of them won’t come.",
          },
        ],
      },
    },
  },

  quarrel: {
    another: {
      only: "generous",
      t: "{other} keeps it, and I’ll give {caller} another one just as good.",
      cost: { gold: 1 },
      did: "You settled a quarrel over a {thing} by giving away another",
      tags: { bread: 1, mercy: 1 },
      reply: {
        who: "caller",
        mood: "pleased",
        text: "Another one, my lord, from you? I’d got ready to win, and I’d got ready to lose, and I don’t know what to do with my face now. {other} is looking at me as if I’d planned it.",
      },
      echo: {
        months: [2, 6],
        who: "vizier",
        mood: "calm",
        text: "You gave {caller} a {thing}, my lord, so that there’d be nothing left to quarrel over, and it was a kind thought. There are nine people in the yard this morning. They’ve come in pairs, all but one, and every pair of them has fallen out over a {thing}. I asked the last man where his neighbour was, and he said that they could quarrel perfectly well without him.",
        opts: [
          {
            t: "Give something to every one of them.",
            cost: { gold: 2 },
            did: "You gave gifts to neighbours who had only pretended to quarrel",
            tags: { bread: 2, justice: -1 },
            text: "They went off arm in arm, my lord, every pair of them. I’ve never seen so many quarrels made up in one morning.",
          },
          {
            t: "Give them all a loaf, and send them home.",
            did: "You sent home the people who had only come for a gift",
            tags: { bread: 1, justice: 1 },
            text: "They took it very well, my lord. The man by himself asked for his neighbour’s loaf too, and I’m afraid that I gave it to him.",
          },
        ],
      },
    },
  },

  short: {
    readOut: {
      only: "open",
      t: "Paint it on the wall of the quay, for every boat: what was sent, and what arrived.",
      did: "You had every cargo written up where anybody could read it",
      tags: { truth: 3, justice: 1 },
      reply: {
        who: "vizier",
        text: "For every boat, my lord, and in public? I’ll need a taller wall. I ought to say that some of the numbers won’t be flattering, and that a few of them will be ours.",
      },
      echo: {
        months: [3, 7],
        who: "vizier",
        mood: "pleased",
        text: "They come down to the quay in the evening to read your wall, my lord, and those who can’t read bring a child who can. They’ve begun to cheer when the two numbers are the same. A captain whose {load} was one sack short went home and fetched a sack of his own, because his mother-in-law was standing there.",
      },
    },
  },

  runaway: {
    walk: {
      only: "brave",
      when: ({ known }) => !known,
      t: "I’ll walk back there with {runner} now, by myself, and see that {place} before anybody can tidy it.",
      did: "You walked to a {place} without a guard, to see why somebody had run from it",
      tags: { justice: 2, mercy: 1 },
      pulls: "facesThem",
      reply: {
        who: "runner",
        mood: { beaten: "pleased", saw: "afraid", any: "calm" },
        text: {
          beaten:
            "You took it down from beside the door yourself, my lord, and you asked {him:caller} what it was for, and {he:caller} couldn’t say it. Everybody had stopped working. I’ve never heard it so quiet in there. I’m not to go back, you said, and nor is that thing.",
          love: "You’ve seen it now, my lord. There’s nothing wrong with the place. It’s only that nobody there had ever asked me why, and you asked me before we’d got to the end of the street. {caller} says that I can have my four days, and that {he:caller} wishes that I’d told {him:caller}.",
          stole:
            "Could we go more slowly, my lord? ... I can’t walk in there with you. {He:caller}’ll be so pleased to see me. I took {his:caller} silver, and it’s buried by some rocks, and I’ll show you where. I’d been hoping that you’d send a guard, because I could have lied to a guard.",
          saw: "You walked in at the front, my lord, and there was a heap of things in the yard with the temple’s mark half washed off them. Nobody said a word, and I didn’t have to either. {caller} sat down on the step. I think that {he:caller}’d been waiting for somebody to come.",
        },
      },
      echo: {
        months: [3, 8],
        who: "general",
        mood: "calm",
        text: "I’ve been told something that I’d like to have heard from you, Pharaoh. You went across the city on foot, with somebody’s frightened runaway beside you and nobody behind you. My men have heard it as well. They’re telling it in the barracks as if they’d been there, and I haven’t the heart to say that they ought to have been.",
        opts: [
          {
            t: "I’d do it again.",
            did: "You told your commander that you’d go without a guard again",
            tags: { soldiers: 2 },
            text: "I know, Pharaoh. That’s why I’ve found four men who look like bakers.",
          },
          {
            t: "I’ll tell you, the next time.",
            did: "You promised your commander not to go out alone again",
            tags: { truth: 1 },
            text: "Thank you, Pharaoh. You needn’t take us with you. I’d only like to know which street to be worried about.",
          },
        ],
      },
    },
  },

  husband: {
    watched: {
      only: "guarded",
      when: ({ known }) => !known,
      t: "{caller} will stay here as my guest for a month, and won’t be told that somebody is writing down every word.",
      did: "You took {caller} in as a guest, and had {him:caller} listened to",
      tags: { truth: -2, mercy: 1 },
      reply: {
        who: "caller",
        mood: "pleased",
        text: "In the palace, my lord? I’ve slept in a good many places since I left, and most of them had a roof for only part of the year. You’re very kind to somebody whom nobody believes.",
      },
      echo: {
        months: [1, 1],
        who: "vizier",
        mood: "calm",
        text: {
          himself:
            "The month’s over, my lord, and I’ve read all of what he said when he thought that he was alone. He talks to her at night, quietly, so as not to wake her. He tells her that he’ll mend the loose tile by the door in the morning. {wife} has one, my lord. I sent somebody to look, and it rocks when you step on it.",
          stranger:
            "The month’s over, my lord, and it didn’t take a month. On the ninth night he asked the cook what a house like {wife}’s would fetch. He’s got another name, and I’m told that he’s got another wife.",
          forgotten:
            "The month’s over, my lord. He talks in his sleep, and it’s all there: the lane, and the bread that was always burnt, and a loose tile. In the morning he remembers about half of it, and he’s ashamed to say which half. I believe that he’s who he says he is.",
          friend:
            "The month’s over, my lord. He isn’t her husband, and I don’t think that he’s a liar either. He talks at night to somebody whom he calls brother, and he tells him that he’s still trying, and that she won’t listen. He promised a dying man that he’d look after her, and this is the only way that he could think of.",
        },
        opts: [
          {
            t: "Tell {wife} all of it, and how we know.",
            did: "You told {wife} what you’d learned, and how",
            tags: { truth: 2, kin: 1 },
            text: "I told her, my lord. She was quiet for a while. Then she asked me whether anybody had been writing down what she said, and I was glad to be able to say no.",
          },
          {
            t: "Tell {wife} what he is, and say nothing about the listening.",
            did: "You told {wife} what you’d learned, but not how",
            tags: { truth: -1, kin: 1 },
            text: "She believes me, my lord, and she thinks that I’m a very good judge of people. I didn’t correct her.",
          },
        ],
      },
    },
  },

  will: {
    living: {
      only: "doubting",
      t: "She’s dead, and she won’t mind. {left} will have it, because {left} needs it more.",
      did: "You put aside a dead woman’s will, because she couldn’t mind",
      tags: { gods: -2, mercy: 1, old: -1 },
      reply: {
        who: "heir",
        mood: "hurt",
        text: "She won’t mind, my lord? We take her bread every tenth day. I’ll tell her what you said when I go, because I’d rather that she heard it from me.",
      },
      echo: {
        months: [2, 6],
        who: "priest",
        mood: "afraid",
        text: "I’ve had eleven people at the temple, Pharaoh, and they all have the same question. They’ve heard that a will is only good for as long as the pharaoh thinks that the dead can hear. They want to know what they should write, so that it’ll be kept. I told them to write it as they always have, and I’m not certain that I was telling them the truth.",
        opts: [
          {
            t: "Tell them that their wishes will be kept.",
            did: "You promised that the wishes of the dead would be kept",
            tags: { gods: 1, truth: 1 },
            text: "I’ll say it from the steps, Pharaoh, and I’ll say that it was you who told me to. They’ll sleep better for it, and so shall I.",
          },
          {
            t: "Tell them to be kind to their children while they’re alive.",
            did: "You told people not to count on being heard once they were dead",
            tags: { gods: -2, kin: 1 },
            text: "It’s good advice, Pharaoh, and I wish that somebody else had given it. You’re asking me to stand in front of a tomb and tell them that nobody’s in.",
          },
        ],
      },
    },
  },

  favour: {
    price: {
      only: "grasping",
      t: "A place like that is worth two pieces of gold to somebody. I’d like it to be you.",
      did: "You sold {official}’s {relative} a job",
      tags: { wealth: 2, justice: -2 },
      gain: { gold: 2 },
      to: -4,
      reply: {
        who: "post",
        mood: "hurt",
        text: "You’re asking me to pay for it, Pharaoh? ... No, I’ve got it. I’ve been paid by you for long enough to have two pieces of gold. I hadn’t thought that this was how I’d be giving them back.",
      },
      echo: {
        months: [3, 8],
        who: "vizier",
        mood: "afraid",
        text: "Somebody asked me this morning what I cost, my lord. I said that I didn’t understand, and he explained it to me very kindly. It seems that there’s a list now. A place {job} is two pieces of gold, a captain’s staff is five, and he’d been told that my own chair might come up for nine if I were to fall ill.",
        opts: [
          {
            t: "Nine isn’t enough. Tell him twelve.",
            gain: { gold: 1 },
            did: "You let people bid for places at court",
            tags: { wealth: 2, justice: -2 },
            text: "He laughed, my lord, and he left something on the table to be going on with. I’ve put it with your gold. I should like it to be known that I’m feeling very well.",
          },
          {
            t: "There’s no list. Find out who’s selling them.",
            did: "You put a stop to the buying of places",
            tags: { justice: 2 },
            text: "I’ve found him, my lord. He keeps a stall by the lower gate, and he was honestly surprised. He’d heard that you had started it.",
          },
        ],
      },
    },
  },

  nobles: {
    bothPleased: {
      only: "timid",
      t: "I don’t want either of you for an enemy. {other} will keep it, and I’ll pay {caller} what it’s worth.",
      cost: { gold: 3 },
      did: "You paid two great houses so that neither would be angry with you",
      tags: { justice: -1, kin: 1 },
      pulls: "backsDown",
      reply: {
        who: "caller",
        mood: "pleased",
        text: "That’s handsome of you, Pharaoh. I came here expecting an argument. I’ll tell them at home that one has only to raise one’s voice a little, and that you’re a very reasonable person.",
      },
      echo: {
        months: [2, 6],
        who: "vizier",
        mood: "hurt",
        text: "There’s a letter from a great house in the Delta, my lord. They have a quarrel with their neighbour, they say, and it’s getting worse, and they’d be so sorry if it came to anything. They don’t say what it’s about. They do say what it would cost, and they’ve worked it out from what you gave {caller}.",
        opts: [
          {
            t: "Pay them. I want it to be quiet.",
            cost: { gold: 2 },
            did: "You paid a great house to stop threatening to be angry",
            tags: { justice: -2, soldiers: -1 },
            text: "It’s paid, my lord, and it’s quiet. I’ve kept a copy of the letter, because I think that we’ll be seeing the same words again, with another name at the bottom.",
          },
          {
            t: "Write back that they’re welcome to come and quarrel here, in front of me.",
            did: "You wouldn’t pay a great house to keep its temper",
            tags: { justice: 2, soldiers: 1 },
            text: "I’ve had their answer already, my lord. The quarrel has cleared up by itself. They hope that you’re well.",
          },
        ],
      },
    },
  },
};

// Puts them among the other ways of settling a matter of this kind.
export function addYourOwnWays(kind) {
  for (const [name, { echo, ...way }] of Object.entries(WAYS[kind.id] || {})) {
    kind.ways[name] = way;
    kind.echoes[name] = typeof echo.text === "string" ? { any: echo } : echoesByTruth(echo);
  }
}

const echoesByTruth = ({ text, ...echo }) =>
  Object.fromEntries(Object.entries(text).map(([truth, words]) => [truth, { ...echo, text: words }]));

export const yourOwnWays = (kind) => Object.keys(WAYS[kind] || {});
