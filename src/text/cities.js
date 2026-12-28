// The cities, their nobles and what they ask for, plus the lines nobles say.

export const CITIES = [
  {
    id: "bub",
    n: "Bubastis",
    x: -17.2,
    s: 1,
    t: "The city of the cat goddess. Libyan herders and Delta farmers, and a festival nobody remembers clearly.",
    gives: "grain",
    amt: 5,
    flag: "#3f8f6b",
    noble: {
      n: "Nimlot",
      r: "Chief of Bubastis",
      greed: 0.7,
      honest: 0.25,
      look: {
        hat: "libyan",
        skin: "#c98e5e",
        dark: "#a86f44",
        robe: "#2f7a68",
      },
      heir: "Sheshonq",
      rebel: "Harsiese",
    },
    hi: [
      "There he is! Sit, eat, tell me what you need. No, eat first.",
      "Pharaoh. The cats are fat and so am I. All is well.",
      "You came yourself. You must want something.",
    ],
    fine: "My people? They adore me. Ask anyone who works for me.",
    folk: [
      "He dances at the festival, badly, in front of everyone. We’d follow him into the river.",
      "He’s all right. He takes his share and then he takes a bit of ours.",
      "His horses eat bread. Did you know that? Bread. My daughter stands at the fence and watches them.",
    ],
    deal: {
      t: "I’ll send stone for your new harbour, if you send grain.",
      cost: {
        stone: 4,
      },
      get: {
        grain: 11,
      },
      say: "Done! I had already told them you’d agree.",
    },
    case: {
      t: "A herder says my nephew took forty of his goats. My nephew says they followed him home. They’re both outside. You’re here, so you decide.",
      a: [
        ["Give the goats back, and forty of your nephew’s.", -12, 14, "My sister is going to be unbearable."],
        ["Give the goats back. That’s all.", -3, 6, "Fair. Dull, but fair."],
        [
          "They followed him home, then.",
          12,
          -14,
          "Ha! That’s what I said. Somebody go and tell the herder.",
        ],
      ],
    },
  },
  {
    id: "mem",
    n: "Memphis",
    x: -12.2,
    s: -1,
    t: "White walls, the oldest capital there is. Its craftsmen think the rest of Egypt is a rough draft.",
    gives: "stone",
    amt: 4,
    flag: "#e9e2cf",
    noble: {
      n: "Ptahmose",
      r: "Master of craftsmen, Memphis",
      greed: 0.45,
      honest: 0.5,
      look: {
        hat: "bald",
        skin: "#a8683c",
        robe: "#f3ead3",
      },
      heir: "Pahemneter",
      rebel: "Ipuy",
    },
    hi: [
      "Pharaoh. Come and see what they’re carving. I haven’t shown anyone else.",
      "Pharaoh. Mind the dust.",
      "We were not told you were coming. We are never told.",
    ],
    fine: "The workshops are busy. Busy people are happy people. I’m sure I read that somewhere.",
    folk: [
      "He knows all our names. He knew my father’s name, and my father was nobody.",
      "He walks past and looks at the work, not at us.",
      "Three men fell off the scaffold this year. He asked if the statue was damaged.",
    ],
    deal: {
      t: "I’ll pay gold for cut stone.",
      cost: {
        gold: 2,
      },
      get: {
        stone: 6,
      },
      say: "It will be squared and smooth. Please don’t let anyone at Tanis touch it up.",
    },
    case: {
      t: "The stonecutters have put down their chisels. They want beer twice a day and a rest every tenth day. If I give in, the next thing will be shoes.",
      a: [
        [
          "Give them what they ask. Shoes as well.",
          -9,
          15,
          "Shoes. Very well. I will write down that it was the pharaoh who said shoes.",
        ],
        ["The rest day, yes. The beer, no.", 2, 4, "They’ll grumble. But they’ll grumble while working."],
        [
          "Find other stonecutters.",
          9,
          -15,
          "I’d hoped you would say that. I had hoped you wouldn’t, as well.",
        ],
      ],
    },
  },
  {
    id: "her",
    n: "Herakleopolis",
    x: 3.6,
    s: -1,
    t: "The gate between north and south. Whoever holds it can close it.",
    gives: "gold",
    amt: 1,
    flag: "#b5432b",
    noble: {
      n: "Tentamun",
      r: "Lady of Herakleopolis",
      greed: 0.3,
      honest: 0.6,
      look: {
        hat: "queen",
        skin: "#b0703f",
        dark: "#8f5630",
        robe: "#b5432b",
      },
      f: 1,
      heir: "Iuwelot",
      rebel: "Hori",
    },
    hi: [
      "Good, it’s you. I was about to write you a letter, and I’m much ruder in letters.",
      "Pharaoh. You’ve come at counting time. You can carry a basket.",
      "I hope you had a pleasant journey through my gate. It can be shut, you know.",
    ],
    fine: "They complain to my face. I’d only worry if they stopped.",
    folk: [
      "She shouts at everybody the same. You know where you stand with her.",
      "She’s hard. The wall got built, though. My back remembers it.",
      "She locked the gate with our boats on the wrong side of it. For nine days. To make a point.",
    ],
    deal: {
      t: "Let my boats pass free this year. I’ll bring you grain.",
      cost: {
        grain: 7,
      },
      get: {
        gold: 3,
      },
      say: "I’ll have it weighed twice. Once in front of you.",
    },
    case: {
      t: "I caught a judge taking bribes. He’s a good judge the rest of the time, and he’s my cousin. The people want him in the river. I want him to pay it back and shut up.",
      a: [
        [
          "He stops being a judge today, in front of them.",
          -6,
          13,
          "That will be a quiet supper. You’re right, though. Don’t repeat that.",
        ],
        ["Let him pay back double.", 3, 4, "He’ll cry. He always cries about money."],
        ["Family is family. Say nothing.", 10, -13, "I thought you’d be better than me. All right."],
      ],
    },
  },
  {
    id: "hrm",
    n: "Hermopolis",
    x: 9.6,
    s: -1,
    t: "The city of Thoth. More scribes than fishermen, and nobody can find anything.",
    gives: "grain",
    amt: 4,
    flag: "#2a5ea8",
    noble: {
      n: "Djehuty",
      r: "Governor of Hermopolis",
      greed: 0.1,
      honest: 0.95,
      look: {
        hat: "wig",
        grey: 1,
        old: 1,
        skin: "#8f5630",
        dark: "#754424",
        robe: "#e9e2cf",
      },
      heir: "Nesamun",
      rebel: "Pentu",
    },
    hi: [
      "Pharaoh! I have been keeping a list of things to tell you. It has sections.",
      "Ah. Pharaoh. Let me move these scrolls. No, not that one, that one is asleep.",
      "Pharaoh. I have written down how long it has been.",
    ],
    fine: "My people are well.",
    folk: [
      "He taught my boy to read. He taught him himself, sitting on the floor.",
      "He means well. He forgets we’re here, but he means well.",
      "He gave away the seed corn to a man with a sad story. Then there was no seed corn. That’s the sad story now.",
    ],
    deal: {
      t: "Copy the old lists of pharaohs for me, and I’ll fill your bins.",
      cost: {
        grain: 6,
      },
      get: {
        gold: 2,
      },
      say: "All of them? Oh, this is wonderful. You’ve no idea what you’ve started.",
    },
    case: {
      t: "A farmer has proved, with documents, that his family has owned the temple garden for three hundred years. The documents are real. The priests would like me to lose them.",
      a: [
        ["Give the farmer his garden.", 9, 12, "I hoped so. I’d already made four copies."],
        [
          "Pay the farmer and keep the garden.",
          -3,
          2,
          "He’ll take it. He looked so pleased when I said his papers were real.",
        ],
        [
          "Lose the documents.",
          -16,
          -10,
          "I have never lost anything on purpose. I don’t know how one starts.",
        ],
      ],
    },
  },
  {
    id: "wst",
    n: "Thebes",
    x: 12.3,
    s: 1,
    t: "The god’s own city. The mayor runs the streets and the priests run the mayor, or they try to.",
    gives: "gold",
    amt: 2,
    flag: "#c9a227",
    noble: {
      n: "Paser",
      r: "Mayor of Thebes",
      greed: 0.55,
      honest: 0.35,
      look: {
        hat: "short",
        skin: "#7f4a29",
        dark: "#653819",
        robe: "#c9a227",
      },
      heir: "Amenmose",
      rebel: "Khnumhotep",
    },
    hi: [
      "Pharaoh! They’re sweeping the road for you now. Walk slowly.",
      "Welcome to Thebes, Pharaoh. The priests send their love. I’m supposed to say that.",
      "You’re a long way from home, Pharaoh.",
    ],
    fine: "All quiet, Pharaoh. That noise is a festival.",
    folk: [
      "He fights with the priests for us. He loses, but he fights.",
      "He’s the priests’ man on some days and ours on others. We check which day it is.",
      "Somebody is robbing the tombs across the river and selling the gold back to the mayor’s house. Everybody knows. Go on, ask.",
    ],
    deal: {
      t: "I’ll give stone for the new quay, and you’ll share the toll.",
      cost: {
        stone: 3,
      },
      get: {
        gold: 3,
      },
      say: "The priests will want a third of it. Leave that to me.",
    },
    case: {
      t: "The priests want to tear down a street of houses so the god’s boat can turn around. Sixty families. The boat has managed to turn around for four hundred years.",
      a: [
        ["The houses stay.", -2, 15, "Then I’ll need you standing next to me when I tell them."],
        ["Build the families better houses first.", 4, 8, "Sensible. Expensive. I’ll use your name a lot."],
        ["The god’s boat comes first.", 7, -15, "They’ll be so pleased. The priests, I mean."],
      ],
    },
  },
  {
    id: "sai",
    n: "Sais",
    x: -21.7,
    s: -1,
    t: "Neith’s city, in the western marshes. Everyone weaves, everyone listens, and nobody admits to either.",
    gives: "gold",
    amt: 1,
    flag: "#7a4a8c",
    noble: {
      n: "Tefen",
      r: "Chief of the west, at Sais",
      greed: 0.8,
      honest: 0.15,
      look: {
        hat: "libyan",
        skin: "#b5774a",
        dark: "#94603a",
        robe: "#6b4a7c",
      },
      heir: "Bakenranef",
      rebel: "Padineith",
    },
    hi: [
      "Pharaoh! I was just saying nice things about you. Ask anyone. Ask him, he works for me.",
      "Pharaoh. We’re loyal here. We say it every morning.",
      "Is it that time already? You’ll find that everything’s in order. Give me an hour.",
    ],
    fine: "Happy? They’re delirious.",
    folk: [
      "He pays on time and he throws a good funeral. We’ve had worse.",
      "He counts the cloth, and then he counts us.",
      "He took my loom because my husband died owing. I’m a weaver. What am I supposed to do, hum?",
    ],
    deal: {
      t: "I’ll take your linen for the gods, and pay in grain.",
      cost: {
        grain: 8,
      },
      get: {
        gold: 3,
      },
      say: "Sold! To the gods. They never haggle.",
    },
    case: {
      t: "Forty women have locked the weaving house from the inside. They want to be paid in bread, not in thread. I want to break the door. It’s a very nice door, so I thought I’d ask.",
      a: [
        [
          "Pay them in bread. All of it that’s owed.",
          -13,
          15,
          "All of it? Do you know how long I’ve … no. No, you don’t. Good.",
        ],
        ["Pay them half in bread.", 2, 3, "They sang while they thought it over. It was not a nice song."],
        ["Break the door.", 11, -15, "I’ll keep the hinges."],
      ],
    },
  },
  {
    id: "abd",
    n: "Abydos",
    x: 13.5,
    s: -1,
    t: "Where Osiris is buried. Everybody comes here in the end, and most of them come early to look around.",
    gives: "grain",
    amt: 3,
    flag: "#2f6b4f",
    noble: {
      n: "Minmose",
      r: "Keeper of the holy city, Abydos",
      greed: 0.25,
      honest: 0.7,
      look: {
        hat: "bald",
        old: 1,
        skin: "#a8683c",
        robe: "#dfe6cf",
      },
      heir: "Siese",
      rebel: "Tjay",
    },
    hi: [
      "Pharaoh. You’re early. I mean that in the best way.",
      "Pharaoh. We’ve kept a place for you. There’s no hurry.",
      "Pharaoh. The dead don’t mind waiting. I do, a little.",
    ],
    fine: "The living are well. The others don’t complain.",
    folk: [
      "He knows every grave. He talks to them on his way to work. It’s nice, once you’re used to it.",
      "He’s kind. He’d be kinder if we were dead.",
      "A tomb gets a new door before my roof gets mended. I’ve thought about moving into one.",
    ],
    deal: {
      t: "I’ll send stone for the pilgrims’ road, and take a share of what they spend.",
      cost: {
        stone: 4,
      },
      get: {
        gold: 3,
      },
      say: "They’ll buy anything with a beetle on it.",
    },
    case: {
      t: "A family’s been living in a pharaoh’s tomb. It’s a very old pharaoh. Nobody knows his name any more. They keep it clean, and they leave him a bit of bread every night. The law says death.",
      a: [
        [
          "Let them stay, as his keepers. Pay them.",
          2,
          14,
          "I’d hoped so. The little girl’s named her doll after him. She made up the name, but it’s more than he had.",
        ],
        ["Move them out, and find them a house.", -3, 5, "I’ll carry the pots myself."],
        ["The law’s the law.", 3, -16, "Then who’ll leave the bread?"],
      ],
    },
  },
  {
    id: "edf",
    n: "Edfu",
    x: 17.7,
    s: -1,
    t: "The falcon’s city. Proud, small, and certain that it won a war you’ve never heard of.",
    gives: "stone",
    amt: 4,
    flag: "#b06a2a",
    noble: {
      n: "Horhotep",
      r: "Governor of Edfu",
      greed: 0.5,
      honest: 0.45,
      look: {
        hat: "short",
        skin: "#8f5630",
        dark: "#754424",
        robe: "#b06a2a",
      },
      heir: "Harwa",
      rebel: "Bek",
    },
    hi: [
      "Pharaoh! The falcon circled twice this morning. That’s you. Twice!",
      "Pharaoh. We stand ready. For what? Anything.",
      "Pharaoh. We’ve been standing ready for a long time.",
    ],
    fine: "Fighting fit, Pharaoh. All of them. Even the old ones.",
    folk: [
      "He shouts, and then he helps you lift it. I’ll take that.",
      "He makes us march at the festival. My knees are sixty.",
      "He calls us his falcons. Falcons get fed.",
    ],
    deal: {
      t: "I need stone. I’ll give you grain for it.",
      cost: {
        grain: 8,
      },
      get: {
        stone: 7,
      },
      say: "You’ll have it. Best stone on the river. Don’t tell Memphis I said so. Actually, tell them.",
    },
    case: {
      t: "Two boys drew the falcon with a duck’s feet, on the temple wall, very large. The priests want their hands. I’ve got to say, Pharaoh, it’s a really good drawing.",
      a: [
        [
          "Make them clean it, and then teach them to paint.",
          4,
          13,
          "They start tomorrow. One of them’s already asked for blue.",
        ],
        [
          "A beating, and send them home.",
          1,
          -2,
          "That’s what my father would’ve said. I’ve still got the marks.",
        ],
        [
          "Give the priests what they want.",
          -4,
          -17,
          "They’re nine and eleven, Pharaoh. I’ll … yes. I heard you.",
        ],
      ],
    },
  },
  {
    id: "ele",
    n: "Elephantine",
    x: 21.3,
    s: 1,
    t: "The last island before Kush. They measure the river here, and half the people have a cousin on the other side.",
    gives: "gold",
    amt: 2,
    flag: "#8a4a2a",
    noble: {
      n: "Heqaib",
      r: "Keeper of the southern door",
      greed: 0.35,
      honest: 0.6,
      look: {
        hat: "short",
        skin: "#5a3420",
        dark: "#46281a",
        robe: "#e9d9b0",
      },
      heir: "Sarenput",
      rebel: "Aniba",
    },
    hi: [
      "Pharaoh. You came all the way to the end. Most of them stop at Thebes and wave.",
      "Pharaoh. The river’s behaving. It’s the people who’ve got moods.",
      "Pharaoh. We thought you’d forgotten that there was a south past the south.",
    ],
    fine: "My people are from everywhere, so they disagree about everything. It’s healthy.",
    folk: [
      "He speaks all four languages, and he’s bad at every one of them. We love it.",
      "He’s fair. He’s so fair that nobody gets what they want.",
      "He talks to Kush more than he talks to us. My brother says that he’s getting ready for something.",
    ],
    deal: {
      t: "Open the road to Kush. I’ll send wine for the chiefs.",
      cost: {
        wine: 2,
      },
      get: {
        gold: 4,
      },
      say: "Wine! They’ll say we’re civilised. I’ll drink one on the way, to make sure.",
    },
    case: {
      t: "A Kushite trader married a girl from here, and her father’s taken her back. He says it isn’t a real marriage if you can’t pronounce it. She’s sitting outside. She’s been there for six days.",
      a: [
        [
          "It’s a real marriage. Take her home.",
          1,
          13,
          "She’d already packed. She packed before you got here.",
        ],
        ["Ask the father what he wants for her.", 2, -1, "Two goats and an apology. He’ll take the goats."],
        [
          "The father decides.",
          3,
          -13,
          "Then she’ll walk there. It’s only four days. She told me to tell you that.",
        ],
      ],
    },
  },
];

export const CITY_LINES = {
  honest: [
    "They’re content. I checked, because I didn’t believe it either.",
    "Not happy, Pharaoh. It’s me they’re unhappy with, before you ask.",
    "They hate me. I can hear them from here at night. I thought you should have it from me first.",
  ],
  house: [
    [
      "Sit, sit. Not that chair, that one’s for people I don’t like.",
      "You’ve come all the way up the hill to see me. Have the good wine.",
    ],
    ["Come in, Pharaoh. What can I do for you?", "Sit down, Pharaoh. Is this a visit, or is it a visit?"],
    [
      "Pharaoh. You’ll want something, I suppose.",
      "I’d have tidied, if you’d said. I’d have gone out, if you’d said.",
    ],
  ],
  gift: [
    "For me? You spoil me. Keep going.",
    "Your gold came up the street in an open chest. I made sure they all saw it.",
    "Everyone will know who the pharaoh’s friend is now.",
  ],
  open: [
    "Word went down the street ahead of the carts. For thou art the father of the orphan, somebody shouted. I think she was drunk, but she meant it.",
    "They ate in the road. All of them, sitting down, like a wedding.",
  ],
  light: [
    "No collectors this year. An old man asked me to say it again, slower.",
    "They’ll remember it. Longer than they’d remember a statue, honestly.",
  ],
  heavy: [
    "It’s in your boats. I had to send men to some of the doors.",
    "They paid. Nobody said a word, and I’d have liked it better if they had.",
  ],
  smoke: "There is smoke over ",
  crowd: "A crowd has been at the gate of ",
  gate: "Indeed, mirth has perished, it is no longer made. Look at us. We’ve asked nicely and we’ve asked loudly. Take ",
  gate2: " away, or we’ll do it, and you won’t like how.",
  rebelHate: [
    "You kept feeding him. We watched the chests go in. He’s gone now, and I’m what you’ve got. Turn your boat around.",
    "We used to sing your name here. Then we saw whose table your gold was on.",
  ],
  rebelOk: [
    "We never had a quarrel with you. We had one with him. It’s finished. Send your collectors when you like, but tell them to knock.",
  ],
  crush: "It’s quiet now. It’s a very bad kind of quiet.",
  heir: "I’ll do it differently from my father. That isn’t a promise, it’s more of a plan.",
  rebel: "Me? I sell fish. All right. All right, somebody hold the fish.",
  fed: "They’ve gone home to cook. That buys us a season. It doesn’t buy us two.",
  spy: [
    ["They love ", ", and they mean it. I sat in three kitchens and nobody lowered their voice."],
    ["They put up with ", ". Nobody is sharpening anything. They do go quiet when the tax boat passes."],
    [
      "Righteousness is cast out, iniquity is in the midst of the council-hall. That’s painted on the gate at ",
      ". They want the leader gone, and they’ve picked who comes after.",
    ],
  ],
  spy2: [
    "And the leader is yours, all the way down.",
    "And the leader likes you well enough, on a good day.",
    "And the leader smiles at your messengers and spits when they leave.",
  ],
  come: [
    "To court? In front of all those people? Let me find my good sandals.",
    "I thought you’d never ask. Whose chair is it?",
  ],
  no: "I’m needed here. That’s the polite version.",
  out: {
    priest:
      "Forty years I have washed that god’s feet. Nobody is free from evil; all men alike do it. Remember that I said it kindly.",
    general: "You’ll want your helmet back, then. The men gave me this one.",
    governor: "I see. May I keep the cushion?",
    vizier:
      "Then these are the accounts, Pharaoh. And these are the other accounts. I would read those first.",
  },
};
