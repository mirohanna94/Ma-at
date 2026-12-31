// Words for what the merchants sell abroad, the tax that they pay on it, and the part that they'd rather not mention.
export const SOLD_NOTES = {
  from: "{goods} from {city}",
  who: "the {trade} of {city}",
  sold: "The merchants of {city} have sold what your guilds made beyond your share: {things}. They’ve paid you {tax} gold in tax.",
  tribute:
    "The merchants of {city} have sold what your guilds made beyond your share: {things}. They’ve paid you {tax} gold in tax, and people who love you have sent {tribute} gold more.",
  short: "Because they went short this year, {who} had nothing left over for the merchants to sell.",
  unsold:
    "The {trade} of {city} made more {goods} than you asked for. It went to their neighbours for bread and onions, because nobody there knows anybody abroad.",
  harbour: "Every load that the merchants take on board is now being counted in secret.",
};

export const FIRST_SALE = {
  open: "The {trade} of {city} made more {goods} this year than you’d asked them for, Pharaoh. When your share had gone to the palace there was still a room full of it, and they were stepping over it to get to their beds. So my people bought it, and we sold it in Byblos to a man who paid what I asked him. That’s never happened to me before. I’ve been awake since, wondering what I should have asked. This is your tax on it.",
  asks: [
    {
      t: "Will there be more next year?",
      text: "That depends on you more than on me, Pharaoh. If they have everything that they need, they’ll make your share and go on working. If they go short, they’ll make your share and stop, and I’ll have an empty boat. I’d know about it before anybody had come to you to complain.",
    },
    {
      t: "Who else makes things that you could sell?",
      text: "Give me weavers, winemakers, papyrus makers and smiths, Pharaoh, and I’ll never have to talk about the weather in Byblos again. They ask for our linen by name there. They’d ask for the rest if they’d seen it.",
    },
    {
      t: "How do I know that this is all of it?",
      text: "You could ask me, Pharaoh, and I’d say that it is. Or you could have good scribes, and then you wouldn’t need to ask me. I’m told that it helps people like me to sleep.",
    },
  ],
  take: "Put it with the rest of my gold.",
  takeAnswer:
    "I’ll carry it over myself, Pharaoh. I like the sound that it makes when it’s put down. If the {trade} have another year like this one, you’ll hear it again.",
  give: "Give it back to the people who did the work.",
  giveSub: "Costs {gold} gold. {city} will remember it",
  giveAnswer:
    "All of it, Pharaoh? I’ll have to do it slowly, or they’ll think that something’s wrong. My people will hear about this too, and one of them is going to ask me why it never happens to us.",
  deed: "You gave a city back the tax on its own work",
};

// The master of the scribes has seen it, or somebody who makes the goods has.
export const NOT_ALL_OF_IT = {
  scribes:
    "There’s a girl of twelve at our school who can’t sit still, Pharaoh, so I sent her to the harbour with a pot of ink and told her to write down whatever went on to the merchants’ boats. I only meant to have a quiet morning. She’s been doing it all year. I put her list beside the one that the merchants gave you, and for every two loads that they told you about, there’s a third that they didn’t. I counted it again myself, and then I gave it to a man who can’t stand me, and he found the same.",
  maker:
    "I haven’t come to complain about anybody, Pharaoh. The {trade} of {city} sold thirty loads of {goods} to the merchants this year, and I was so proud of it that I told my cousin, who sweeps in your treasury. She said that it was twenty. She’d heard it read out. I said that she’d heard it wrong, and she’s never heard anything wrong in her life. So I’ve walked here to ask you which of us it is.",
  makerIs: "Somebody who sells to the merchants",
  asks: {
    scribes: [
      {
        t: "Couldn’t it be a mistake?",
        text: "I hoped so, Pharaoh. I like the man. But a mistake goes one way in one month and the other way in the next. This one goes the same way every time.",
      },
      {
        t: "How much is it?",
        text: "About {gold} gold that should have come to you, Pharaoh. The girl worked it out before I did. She’d like it to be known that she did.",
      },
    ],
    maker: [
      {
        t: "Did they pay you for all thirty?",
        text: "To the last onion, Pharaoh. That’s why I didn’t want to come. They’ve been good to us, and my wife says that I should have kept my mouth shut and talked about the weather.",
      },
      {
        t: "Who else knows about this?",
        text: "My cousin, Pharaoh, so you should think of it as everybody.",
      },
    ],
  },
  bring: "Bring me the master of the merchants.",
  count: "Have somebody count what goes on to the boats, and don’t let them notice.",
  countSub: "You’ll hear in some months what they found",
  countAnswer:
    "Then I’ll go home and say that I came about my knee, Pharaoh. I’m not good at this. If anybody asks me two questions in a row, I’ll tell them.",
  leave: "They bring in more than they keep. Let them have it.",
  leaveAnswer: {
    scribes:
      "I’ll put the list away, then, Pharaoh. I don’t know what I’m going to say to the girl. She’s made a second one, in case you wanted to keep it.",
    maker: "Then neither of us heard it wrong, Pharaoh. I’ll tell her so. She’ll be impossible.",
  },
  leaveDeed: "You let the merchants keep gold that they owed you",
};

export const HARBOUR_COUNTED = {
  who: "Somebody you sent to the harbour",
  found:
    "I mended the same net for five months, Pharaoh, on a stone beside the merchants’ boats, and it’s now the best net in Egypt. I put a knot in it for each load. They told you about two loads out of every three. The others went on board after dark, and the men took their sandals off to do it. I don’t think that people take their sandals off for something honest.",
  warned:
    "Every load that went on board was written down, Pharaoh, loudly, and one of them held it up so that I could see. On the second day somebody brought me a stool. I think that they knew. I can only tell you what I saw, and that was the most honest harbour in the world.",
  bring: "Bring me the master of the merchants.",
  leave: "Thank you. That will be all.",
};

export const MERCHANT_CAUGHT = {
  open: {
    any: "I was going to ask how you’d found out, Pharaoh, but I don’t think that I’d enjoy the answer. It’s true. We sold more than we told you. The first time, somebody had written down the wrong number, and I saw it, and I waited to see if anybody else would. Nobody did.",
    timid:
      "It’s all there, Pharaoh. I haven’t spent any of it. I couldn’t. I’ve moved it four times, and now my wife thinks that I’ve got somebody in the next village. Please will you take it back?",
    brave:
      "Yes, we sold more than we told you, Pharaoh. My people sleep on wet planks from here to Byblos, and some of them don’t come home. The {trade} are paid for their work, and you’re paid for sitting in the middle of it. I thought that we might be paid for the sea.",
    harsh:
      "I’ve doubled what this country sells, Pharaoh, and you’ve called me here about a third of the tax on it. If one of my own people had come to me with that, I’d have asked him why it wasn’t more.",
  },
  asks: [
    {
      t: "What did you do with it?",
      text: "Some of it’s a boat, Pharaoh. It’s a good one, and I named it after your mother, in case this day ever came. The rest is in a jar with lentils on top.",
    },
    {
      t: "Would you have stopped?",
      text: "I told myself that I would, Pharaoh, after every flood. I’m a merchant. If something goes well, I don’t know how to stop doing it.",
    },
  ],
  forgive: "Pay back what you owe, and go back to your work.",
  brings: "Brings back about {gold} gold",
  forgiveAnswer:
    "I’d worked out what my head was worth on the way here, Pharaoh, and you’ve let me off for less. You’ll have the gold tomorrow, and you’ll have to forgive the smell of lentils. I won’t forget it, and I don’t say that as a merchant.",
  forgiveDeed: "You forgave a merchant who had hidden gold from you",
  makers: "Give it to the people whose work you sold.",
  makersSub: "No gold for you. Their cities will hear who sent it",
  makersAnswer:
    "To them? I’ll have to stand there and tell them why, Pharaoh. I’d rather have paid you twice. Yes, I see that you know that.",
  makersDeed: "You gave the gold that a merchant had hidden to the people who had earned it",
  dismiss: "Pay it back. Somebody else will lead the merchants.",
  dismissAnswer:
    "You’ll want {next}, then, Pharaoh. I taught him, and he’s honest, or else he’s better at it than I am. I’ll keep the boat, if I may. I’ve got nowhere else to be now.",
  dismissDeed: "You sent away a master of the merchants who had hidden gold from you",
  kill: "Take him away to be put to death.",
  killSub: "Death. Brings back about {gold} gold",
  killAnswer:
    "For a third of the tax, Pharaoh? They’ll hear about that in Byblos before I’m in the ground. Nobody there will ask what I took. They’ll ask what it costs to do business with you.",
  killDeed: "You had a master of the merchants put to death over gold that he had hidden",
};

// He was forgiven, and it's many months later.
export const REMEMBERS = {
  open: "A captain in Sidon took me out to dinner, Pharaoh. He had a very good idea. He’d write one number for me and another for you, and we’d share whatever was between them. It was my own idea, and he explained it to me as if I were a child. I told him that I’d already lost that one. He laughed, and then he saw my face, and he gave me this so that I wouldn’t say his name. I’ve come to say his name.",
  keepsJar: "Leave the jar here, and go on selling to him. Now we know what he is.",
  keepsJarSub: "+1 myrrh for your physicians",
  keepsJarAnswer:
    "I’ll ask him for more than he can afford, Pharaoh, and he won’t dare to say so. I’ve been looking forward to next year since he poured the wine.",
  yours: "You’ve earned that one. Keep it.",
  yoursAnswer:
    "I’ve sold myrrh for half my life, Pharaoh, and I’ve never owned any. I’ll have to hide it from my wife, or she’ll use it. Nobody’s ever going to get me to write down a wrong number again. It’s a pity, because I was good at it.",
};
