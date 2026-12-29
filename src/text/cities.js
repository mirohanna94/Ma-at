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
      "There he is. Sit down and eat something, Pharaoh, and then you can tell me what you need, because I’ve never yet heard good news from anybody who was hungry.",
      "You’re welcome here, Pharaoh. The cats are fat and so am I, and as far as I’ve been told, everybody else is well too.",
      "You came yourself, Pharaoh, and not a messenger. I’ve been trying since they saw your boat to think what it is that you want from me.",
    ],
    fine: "My people adore me, Pharaoh. You can ask anybody who works in my house, and they’ll all tell you the same thing, because I’ve asked them myself.",
    folk: [
      "He dances at the festival in front of everybody, and he dances very badly, and he doesn’t mind that we laugh. I think that we’d follow him into the river if he asked us to.",
      "He’s not a bad man. He takes his share when the harvest comes in, as he should, and then a week later he remembers something and takes a bit of ours.",
      "He feeds his horses on bread. My daughter goes and stands at the fence to watch them eat it, and when I call her home she asks me why we aren’t horses.",
    ],
    deal: {
      t: "I’ll send stone for your new harbour, if you send grain.",
      cost: {
        stone: 4,
      },
      get: {
        grain: 11,
      },
      say: "Then it’s agreed, and I’m glad, because I had already told them that you’d say yes and they’ve started loading the boat.",
    },
    case: {
      t: "A herder has come to me and says that my nephew took forty of his goats, and my nephew says that the goats followed him home. They’re both outside, and they’ve been shouting since the morning. He’s my sister’s boy, Pharaoh, so whatever I decide will be wrong, and I’d be grateful if you decided it for me.",
      ask: [
        [
          "What does the herder say?",
          "He says that a goat might follow a man home if he had bread in his hand, and that two might, but that he has never in his life heard of forty. He also says that they were shut in behind a gate, and that he’d like to know which of the goats opened it.",
        ],
        [
          "Has your nephew done this before?",
          "There was something with a boat last year, and I believe that the boat had followed him as well. My sister says that he’s young. He’s thirty-one, Pharaoh.",
        ],
      ],
      a: [
        [
          "Give the goats back, and forty of your nephew’s.",
          -12,
          14,
          "My sister is going to come to my house tonight, and she’ll stay until I’ve been made to feel sorry. But the herder will tell this story until he dies, and you’ll come out of it well.",
        ],
        [
          "Give the goats back. That’s all.",
          -3,
          6,
          "That’s fair, Pharaoh, and I suppose that I could have thought of it myself. I’ll have them driven back before dark, and I’ll make my nephew do the walking.",
        ],
        [
          "They followed him home, then.",
          12,
          -14,
          "That’s just what I told them, Pharaoh, and nobody would believe me. I’ll send somebody out to the herder with your answer. I don’t think that I’ll go myself.",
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
      "Come and see what they’re carving, Pharaoh, before you’ve even washed. I haven’t shown it to anybody else, because I wanted to see your face when you saw it.",
      "Welcome to Memphis, Pharaoh. Please be careful where you walk, because the dust hides the steps, and we lost a tax collector that way in the spring.",
      "We weren’t told that you were coming, Pharaoh. We’re never told, and then we’re asked why nothing is ready.",
    ],
    fine: "The workshops are busy from the first light until the last, Pharaoh, and I’ve always believed that busy people are happy people. I’m sure that I read it somewhere.",
    folk: [
      "He knows all of our names, and what each of us is working on. He even knew my father’s name, and my father was nobody, and I’ve never forgotten that he knew it.",
      "He walks through every morning and looks very carefully at the work. I don’t believe that he’s ever looked at any of us, but then the work is what he’s here for.",
      "Three men fell from the scaffold this year. When they came to tell him, the first thing that he asked was whether the statue had been damaged.",
    ],
    deal: {
      t: "I’ll pay gold for cut stone.",
      cost: {
        gold: 2,
      },
      get: {
        stone: 6,
      },
      say: "It will be squared and smooth when you get it, Pharaoh, and I’d ask you not to let anybody at Tanis improve it.",
    },
    case: {
      t: "The stonecutters have put down their chisels and they’re sitting in the shade. They want beer twice a day and a day of rest in every ten, and they’ve sent me a boy who can write to tell me so. If I give in to them on this, Pharaoh, then I think that the next thing will be shoes.",
      ask: [
        [
          "How long do they work now?",
          "From when there’s light until there isn’t, Pharaoh, on every day that isn’t a festival. My father worked those hours, and his father did too. Neither of them lived to be very old, now that you make me think of it.",
        ],
        [
          "Who is speaking for them?",
          "An old man named Kaha, who cut the lintel over this very door. He was polite about it. He said that a tired man’s chisel slips, and that it’s cheaper to give a man a day in the shade than it is to give me a new block. I didn’t have an answer ready.",
        ],
      ],
      a: [
        [
          "Give them what they ask. Shoes as well.",
          -9,
          15,
          "Beer, and rest, and shoes. Very well, Pharaoh. I’ll have it written down exactly as you said it, and I’ll have it written down that it was you who mentioned the shoes.",
        ],
        [
          "The rest day, yes. The beer, no.",
          2,
          4,
          "They’ll complain about the beer, Pharaoh, but they’ll be complaining with their chisels in their hands, and I find that I can sleep through that.",
        ],
        [
          "Find other stonecutters.",
          9,
          -15,
          "I’d hoped that you would say that, Pharaoh, and now that you’ve said it I find that I’d hoped you wouldn’t. Kaha taught half of the people I could send for.",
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
      "I’m glad that it’s you, Pharaoh. I was about to write you a letter, and people tell me that I’m a good deal ruder in letters than I am to somebody’s face.",
      "You’ve come at counting time, Pharaoh, so you’ll forgive me if I go on while we talk. If you’d like to be useful, then you can hold the other end of this.",
      "I hope that you had an easy journey through my gate, Pharaoh. I do think that people forget, when it’s always standing open, that somebody could shut it.",
    ],
    fine: "They come here and complain to my face, Pharaoh, sometimes four or five of them in a morning. I’d only begin to worry about them if they stopped.",
    folk: [
      "She shouts at everybody in just the same way, whether they’re rich or poor. You always know where you stand with her, and I’ve lived in places where you didn’t.",
      "She’s hard, and she worked us hard, but the wall did get built and the water has stayed out of my house since then. My back remembers it, all the same.",
      "She was angry with the boatmen, so she shut the gate and left us on the wrong side of it for nine days. My mother was ill on this side, and I could see the house from where I stood.",
    ],
    deal: {
      t: "Let my boats pass free this year. I’ll bring you grain.",
      cost: {
        grain: 7,
      },
      get: {
        gold: 3,
      },
      say: "I’ll have it weighed twice, Pharaoh, and one of those times will be in front of you, so that neither of us has to wonder about it afterwards.",
    },
    case: {
      t: "I’ve caught a judge taking bribes. He’s a good judge the rest of the time, and he’s also my cousin, and we grew up in one house. The people would like to see him in the river. I’d like him to pay it back and never speak of it again. I don’t trust myself in this, Pharaoh, so I’m asking you.",
      ask: [
        [
          "What did he take, and what did he do for it?",
          "He took a pair of oxen from a man named Hori, and then he found that Hori’s field was larger than it had been the year before. The part that it had grown by belonged to a widow. She came to me with the old marker stones on a sledge. She’d pulled it herself.",
        ],
        [
          "What does he say about it?",
          "He says that Hori would have won in any case. He may even believe it. But he couldn’t look at me when he said it, and I’ve known him since he was four, and that’s how he looked when he’d been at the honey.",
        ],
      ],
      a: [
        [
          "He stops being a judge today, in front of them.",
          -6,
          13,
          "Then it will be a very quiet supper at my mother’s house, Pharaoh, and it will be quiet for years. You’re right, though. I’d thank you not to tell anybody that I said so.",
        ],
        [
          "Let him pay back double.",
          3,
          4,
          "He’ll cry when I tell him, because he has always cried about money. But he’ll pay it, and the widow will have her field back by the time that she has to plough it.",
        ],
        [
          "Family is family. Say nothing.",
          10,
          -13,
          "I see. I asked you, Pharaoh, because I thought that you’d be better at this than I am. I’ll keep quiet, as you say, and I’ll be the one who explains it to the widow.",
        ],
      ],
    },
  },
  {
    id: "hrm",
    n: "Hermopolis",
    x: 7.4,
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
      "Pharaoh, I’m so pleased that you’ve come. I’ve been keeping a list of things to tell you, and it has grown so long that I’ve had to divide it into parts.",
      "Come in, Pharaoh, come in. Let me move some of these scrolls so that you can sit down. Not that one, if you don’t mind, because I’ve only just found my place in it.",
      "You’re welcome here, Pharaoh. I looked up how long it has been since you last came, and I wrote the number down, and then I thought it might be kinder not to read it to you.",
    ],
    fine: "My people are well, Pharaoh, and I’d tell you if they weren’t.",
    folk: [
      "He taught my boy to read. He didn’t send somebody to do it, he came himself, and he sat on our floor for the whole of one summer with his good robe in the dust.",
      "He means well by all of us, and I’d never hear a word against him. But there are whole months when he forgets that we’re here, and somebody has to go and remind him.",
      "A man came to him with a sad story, and he gave the man our seed corn. It was a very sad story and I cried at it myself. Then the time came to sow, and there wasn’t any seed.",
    ],
    deal: {
      t: "Copy the old lists of pharaohs for me, and I’ll fill your bins.",
      cost: {
        grain: 6,
      },
      get: {
        gold: 2,
      },
      say: "You want all of them copied? Oh, but that’s wonderful, Pharaoh. There are nineteen chests of them, and I don’t think you can have any idea of what you’ve just begun.",
    },
    case: {
      t: "A farmer has come to me with papers which show that his family has owned the temple garden for three hundred years. I’ve read them through four times, Pharaoh, and they’re genuine. The priests have also read them, and they’ve suggested to me, very politely, that old papers are easily lost.",
      ask: [
        [
          "How did the priests come to have the garden?",
          "A drought drove his family out of it for seven years, and when they came home there was a wall around it. They were told that it had always been there. So they kept the papers in a jar, Pharaoh, and every father showed his son where the jar was buried, and none of them could read what was in it.",
        ],
        [
          "What does the farmer want?",
          "I asked him that. I’d expected that he’d want the rent for three hundred years, and I had begun to work it out. He said that he’d like to sit under the fig tree, because his grandfather had told him about the fig tree.",
        ],
      ],
      a: [
        [
          "Give the farmer his garden.",
          9,
          12,
          "I hoped that you’d say so, Pharaoh. I’d hoped it so much that I had already made four copies and put them in four different houses.",
        ],
        [
          "Pay the farmer and keep the garden.",
          -3,
          2,
          "He’ll take what you give him, Pharaoh, and he’ll thank you for it. He was so happy when I told him that the papers were true that I don’t think he heard anything I said after that.",
        ],
        [
          "Lose the documents.",
          -16,
          -10,
          "I’ve lost a great many things in my life, Pharaoh, but I’ve never once done it on purpose. I don’t know how a person begins. ... I’ll do it when there’s nobody else in the room.",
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
      "They’ve only just begun to sweep the road for you, Pharaoh, so I’d take it as a kindness if you walked slowly and admired things.",
      "Welcome to Thebes, Pharaoh. The priests have asked me to give you their love, and I’ve promised them that I would say it as though I meant it.",
      "You’re a long way from home, Pharaoh. The priests heard of your coming before I did, and I’ve been wondering since then why nobody thought to tell the mayor.",
    ],
    fine: "It’s all quiet here, Pharaoh. If you can hear shouting, then that’s a festival, and if there wasn’t a festival today, then I expect that they’re practising for one.",
    folk: [
      "He goes and argues with the priests for us, and he loses nearly every time, and the next month he puts on his good sandals and goes back to argue again. I never knew a mayor to do that.",
      "On some days he belongs to the priests, and on other days he belongs to us. Before we go to him with anything, we send a child up the street to find out which day it is.",
      "The tombs across the river are being robbed, and the gold goes in at the back door of the mayor’s house. Everybody here knows about it. We’ve been waiting to see whether anybody would ever come and ask us.",
    ],
    deal: {
      t: "I’ll give stone for the new quay, and you’ll share the toll.",
      cost: {
        stone: 3,
      },
      get: {
        gold: 3,
      },
      say: "The priests will hear of it by tonight, Pharaoh, and by tomorrow they’ll have found an old writing which says that a third of it is theirs. You can leave that part to me.",
    },
    case: {
      t: "The priests want to pull down a whole street, Pharaoh, so that the god’s boat has room to turn when they carry it out at the festival. Sixty families live in that street. The boat has gone round that corner every year for four hundred years, and I’ve told them so, and they’ve told me that the god has never been comfortable.",
      ask: [
        [
          "Why do they want it done now?",
          "Because they’ve built a new boat, Pharaoh, and it’s half as long again as the old one. Somebody ought to have measured the corner before they covered it in gold. I believe that they know it, and I believe that they’d sooner pull down sixty houses than say so.",
        ],
        [
          "What do the families say?",
          "There’s a woman there called Tameket, and her house is the one on the corner. Every year she whitens the wall for the god to pass, and she stands her children in a row in front of it. She asked me what they’d done to offend him, and I’ve been thinking about it ever since.",
        ],
      ],
      a: [
        [
          "The houses stay.",
          -2,
          15,
          "Then I’ll have to go and tell them, Pharaoh, and I’d be very glad if you’d stand beside me when I do it. You needn’t speak. It would be enough if they could see you.",
        ],
        [
          "Build the families better houses first.",
          4,
          8,
          "That’s sensible, Pharaoh, and it’s going to be expensive, and there’ll be complaints from everybody at first. I’ll say that it was your idea as often as I can.",
        ],
        [
          "The god’s boat comes first.",
          7,
          -15,
          "They’ll be very pleased, Pharaoh. I mean that the priests will. I’ll go down to the street and tell the families myself, because I don’t think that it ought to come to them in a letter.",
        ],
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
      "Pharaoh! I was saying only this morning how lucky we are to have you. You can ask this man here if I wasn’t. He works for me, but he’s very truthful.",
      "You’ll find that we’re loyal here at Sais, Pharaoh. We say so every morning, all together, and I have somebody walk along the rows to see that everybody’s lips are moving.",
      "Has it been a year already, Pharaoh? You’ll find everything in perfect order. I’d only ask you to rest here for an hour first, and to keep away from the storehouse while you’re resting.",
    ],
    fine: "They’re so happy that it worries me, Pharaoh. I’ve had to ask some of them to be happy more quietly.",
    folk: [
      "He pays us on the day that he said he would, and when somebody dies he gives them a good funeral. We’ve had chiefs here who did neither, so we don’t ask for more.",
      "He counts the cloth in the evening, and then he counts us, and I’ve noticed that he goes more slowly over the cloth.",
      "My husband died owing him money, so he came and took my loom to pay for it. I’m a weaver, and that was the only thing I had to earn it back with. I’d like somebody to tell me what he thought I was going to do.",
    ],
    deal: {
      t: "I’ll take your linen for the gods, and pay in grain.",
      cost: {
        grain: 8,
      },
      get: {
        gold: 3,
      },
      say: "Then it’s sold, and to the gods, which I like best of all, because they’ve never once come back to me to say that the piece was short.",
    },
    case: {
      t: "Forty women have shut themselves in the weaving house and barred the door from the inside. They want to be paid in bread, and I’ve always paid them in thread. I was going to have the door broken down, Pharaoh, but it’s a very good door, and since you were on your way I thought that I’d ask you first.",
      ask: [
        [
          "What are they to do with thread?",
          "They can exchange it for bread, Pharaoh, at a stall in the market. I ought to tell you, since you’ll hear it from somebody, that the stall is mine. It doesn’t give a great deal of bread for the thread. I’d always thought of that as the clever part.",
        ],
        [
          "How long have they been in there?",
          "It’s four days now. Their children bring food in the evening and pass it in through the window, and then they all sing, the ones outside as well. My wife has begun to go down and listen to it. She says that it’s for the singing.",
        ],
      ],
      a: [
        [
          "Pay them in bread. All of it that’s owed.",
          -13,
          15,
          "All of it, Pharaoh? Do you know how many years I’ve … no, I see that you don’t, and I think that I’ll leave it there. They’ll have their bread.",
        ],
        [
          "Pay them half in bread.",
          2,
          3,
          "They talked about it for a long time, Pharaoh, and they sang while they talked, and I was in the song. But they’ve opened the door, and they’ve swept up behind them.",
        ],
        [
          "Break the door.",
          11,
          -15,
          "I’ll have it done tonight, Pharaoh, when the children have gone home. I’ll keep the hinges, because they’re bronze.",
        ],
      ],
    },
  },
  {
    id: "abd",
    n: "Abydos",
    x: 11.2,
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
      "You’ve come early, Pharaoh. I say it to everybody who comes here on their own feet, and I hope that you’ll take it as it’s meant.",
      "Welcome to Abydos, Pharaoh. We’ve kept a place for you up on the hill where the wind comes from the river, and there’s no hurry at all about it.",
      "The dead are very patient, Pharaoh, and they never mind how long they wait for anybody. I’ve spent my life among them, and I’ve never managed to learn it.",
    ],
    fine: "The living are well, Pharaoh, and I’ve had no complaints from the others.",
    folk: [
      "He knows whose every grave is, and he talks to them on his way to work in the morning. It troubled me when I first came here. Now I’m sorry on the days when I don’t hear him go by.",
      "He’s a kind man, and I’d tell anybody so. I only think that he’d be a little kinder to us if we were dead.",
      "There’s a tomb up there which has had a new door this year, and my roof has been open since the last flood. I’ve begun to think about moving into the tomb, and I’m not joking.",
    ],
    deal: {
      t: "I’ll send stone for the pilgrims’ road, and take a share of what they spend.",
      cost: {
        stone: 4,
      },
      get: {
        gold: 3,
      },
      say: "They’ll buy anything at all here if it has a beetle on it, Pharaoh. I used to be ashamed of that, and then we mended the well with the money.",
    },
    case: {
      t: "There’s a family living in the tomb of a pharaoh, up at the old end. He’s so old that nobody can read his name any longer. They’ve kept the place clean, and every night they put out a piece of bread for him, although they have very little of it themselves. The law says that they must die for it, Pharaoh. I’ve known about them since the winter.",
      ask: [
        [
          "Why didn’t you tell anybody?",
          "Because I would have had to use the word tomb, Pharaoh, and then somebody would have had to do something about it. I went up there to send them away. The mother asked me to take my sandals off at the door, out of respect for him, and I’ve worked here for forty years and I’d never thought of it.",
        ],
        [
          "Where did they live before?",
          "They had a house below the bank at the bend, where the river came through two years ago. They went from one door to another until the cold months. They told me that his was the only one that was open.",
        ],
      ],
      a: [
        [
          "Let them stay, as his keepers. Pay them.",
          2,
          14,
          "I’d hoped for that, Pharaoh, and I’d been afraid to say so. The little girl has named her doll after him. She had to make the name up, but it’s one more name than he had before she came.",
        ],
        [
          "Move them out, and find them a house.",
          -3,
          5,
          "Then I’ll carry their pots down the hill myself, Pharaoh. I expect that I’ll go on putting out his bread as well, now that he has got used to it.",
        ],
        [
          "The law’s the law.",
          3,
          -16,
          "The law is as you say, Pharaoh, and I’ve sworn to keep it. I’ll go up to them now, while I still can. ... I only wonder who’s going to bring him his bread.",
        ],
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
      "The falcon circled twice this morning, Pharaoh, and I told everybody that it meant you were coming, and here you are. I’m going to be impossible to live with for a month.",
      "We stand ready, Pharaoh, as we’ve always stood. Nobody has told us what it is that we’re ready for, but if it comes, then it will find us here.",
      "We’ve been standing ready for you for a very long time, Pharaoh, and I won’t pretend to you that nobody has sat down.",
    ],
    fine: "They’re all fit to fight, Pharaoh, down to the last one. I’d put the old men in front, because they’re the ones who are really angry.",
    folk: [
      "He’ll shout at you for dropping it, and while he’s still shouting he’ll have got hold of the other end to help you lift. I’ve known quiet men who never lifted anything, so I’ll keep him.",
      "He has us all march at the festival, up to the temple and back again, and I’m sixty. My knees would like you to know that there’s no enemy within ten days of here.",
      "He says that we’re his falcons, and he says it very beautifully. But I’ve seen how the falcon lives, in the temple, and somebody comes and feeds it twice a day.",
    ],
    deal: {
      t: "I need stone. I’ll give you grain for it.",
      cost: {
        grain: 8,
      },
      get: {
        stone: 7,
      },
      say: "You’ll have it, Pharaoh, and there isn’t better stone anywhere on the river. I’d ask you not to tell Memphis that I said so, but I’d be sorry if they never found out.",
    },
    case: {
      t: "Two boys have drawn the sacred falcon on the temple wall, very large, and they’ve given him the feet of a duck. The priests want their hands cut off for it. I went to look at it so that I could be angry, Pharaoh, and I have to tell you that it’s a really good drawing.",
      ask: [
        [
          "How old are they?",
          "The one is nine and the other is eleven. They brought back the ladder that they’d borrowed, and that’s how we caught them, because the man they had borrowed it from asked them what it had been for, and they told him.",
        ],
        [
          "Why did they do it?",
          "I asked them that, Pharaoh, and I used my loudest voice. The small one said that the falcon always looks so lonely up there, and that they thought he might like to be able to swim. The priests say that it’s an insult to the god. I’ve been trying to think of it as one.",
        ],
      ],
      a: [
        [
          "Make them clean it, and then teach them to paint.",
          4,
          13,
          "Then they’ll begin tomorrow, Pharaoh. One of them has already asked me whether they’ll be given blue, so I don’t think that they’ve understood it’s a punishment, and I don’t think I’ll explain it to them.",
        ],
        [
          "A beating, and send them home.",
          1,
          -2,
          "That’s what my father would have said, Pharaoh, and it’s what he did, too. I still have the marks. I’ll see to it that somebody does it who doesn’t enjoy it.",
        ],
        [
          "Give the priests what they want.",
          -4,
          -17,
          "They’re nine and eleven years old, Pharaoh. I thought that perhaps you hadn’t heard me say it. ... No. I see that you had.",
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
      "You’ve come all the way to the end, Pharaoh. Most of them get as far as Thebes, and wave in this direction, and go home and say that they’ve seen the south.",
      "Welcome to the island, Pharaoh. The river has been behaving very well this year. It’s the people who’ve been rising and falling.",
      "We’d begun to think that you had forgotten us, Pharaoh. They have maps in the north, I’ve been told, on which Egypt stops before it gets here.",
    ],
    fine: "My people come from everywhere, Pharaoh, so there’s nothing in the world that they agree about. I’ve always taken it as a sign of health.",
    folk: [
      "He speaks all four of our languages, and he’s bad at every one of them. When he makes a speech we bring the children, and I promise you that we love him for it.",
      "He’s a fair man. He’s so fair to everybody that I’ve never yet met anyone who came out of his house with the thing that they went in for.",
      "He talks to the chiefs in Kush more than he talks to us. My brother rows the messages over, and he says that nobody writes that many letters unless he’s getting ready for something.",
    ],
    deal: {
      t: "Open the road to Kush. I’ll send wine for the chiefs.",
      cost: {
        wine: 2,
      },
      get: {
        gold: 4,
      },
      say: "They’ll be very pleased with wine, Pharaoh. They’ll say that we’ve become civilised at last. I’ll open one jar on the way, so that I can swear to them that it’s good.",
    },
    case: {
      t: "A trader from Kush married a girl who was born here, and now her father has come and taken her back. He says that it can’t be a real marriage if he isn’t able to pronounce it. She’s sitting outside my door, Pharaoh. She has been there for six days, and she won’t come in, and she won’t go home with him either.",
      ask: [
        [
          "What does she say herself?",
          "She says that she was asked, and that she said yes, in front of eleven people, and that it was the same word in both languages. After that she told me that she’d said all of it already on the first day, and that she’d wait.",
        ],
        [
          "What is the father afraid of?",
          "He has no other child, Pharaoh, and it’s four days’ walk. He told me about the marriage for an hour, and about how it had been done all wrong, and then as he was leaving he asked me who was going to shut up the geese at night. I think that was the real question.",
        ],
      ],
      a: [
        [
          "It’s a real marriage. Take her home.",
          1,
          13,
          "She had already packed, Pharaoh. She’d packed before your boat came round the island. I’ll walk over to the old man’s house this evening, and see about the geese.",
        ],
        [
          "Ask the father what he wants for her.",
          2,
          -1,
          "He says that he’d take two goats and an apology, Pharaoh, and I think that he’d take the goats without it. She laughed when I told her, and it’s the first time that I’ve heard her do it.",
        ],
        [
          "The father decides.",
          3,
          -13,
          "Then she’ll walk there by herself, Pharaoh. It’s only four days. She asked me to tell you so, if that was what you decided, and she asked me to say it politely.",
        ],
      ],
    },
  },
];

export const CITY_LINES = {
  honest: [
    "They’re content, Pharaoh. I went round and asked them again before you came, because I hadn’t believed it the first time either.",
    "They’re not happy, Pharaoh. I think you should know that it’s me they’re unhappy with, because they’d have told you so themselves by this evening.",
    "They hate me, Pharaoh. I can hear them from this room at night when the wind is right. I thought it would be better if you had it from me before you had it from them.",
  ],
  house: [
    [
      "Come in and sit down, Pharaoh. Not on that chair, if you don’t mind, because I keep that one for people whom I’d like to leave early.",
      "You’ve walked all the way up the hill in this heat to see me, Pharaoh, so you’ll have the good wine, and I won’t hear a word about it.",
    ],
    [
      "Come in, Pharaoh. They’ll bring us something to drink, and then you can tell me what I can do for you.",
      "Sit down, Pharaoh. I haven’t been able to decide whether you’ve come here to see me or to look at me, so you’ll have to tell me which it is.",
    ],
    [
      "I suppose that you’ve come because there’s something you want, Pharaoh. I can’t remember a time when it was for anything else.",
      "If you’d told me that you were coming, Pharaoh, then I would have had the house made ready. I might also have gone out.",
    ],
  ],
  gift: [
    "For me, Pharaoh? You’ll make me proud, and I was hard enough to live with already. I’ll keep it where people will have to walk round it.",
    "I had them bring your gold up the street in an open chest, Pharaoh, and I had them bring it slowly, so that everybody would have time to come to their doors.",
    "By this evening there won’t be anybody in the city who doesn’t know which house the pharaoh’s friend lives in.",
  ],
  open: [
    "The news went down the street faster than the carts did, Pharaoh. An old woman stood up on a wall and called out, “For thou art the father of the orphan,” and I think that she’d been drinking, but she meant it.",
    "They didn’t wait to carry it home, Pharaoh. They sat down in the road and ate it there, all of them together, and somebody fetched a drum, and by the evening you’d have thought that there had been a wedding.",
  ],
  light: [
    "I told them that there’d be no collectors this year, Pharaoh. There was an old man at the front who asked me to say it again, more slowly, and when I had, he asked me whether I’d mind telling his wife.",
    "They’ll remember this, Pharaoh. I’ve seen what people here do with statues, and I can tell you that they’ll remember it for a good deal longer.",
  ],
  heavy: [
    "It’s all in your boats, Pharaoh. There were some doors that I had to send men to, and I’ve written down which ones, in case you should ever want to know what it cost.",
    "They’ve paid it, Pharaoh. They brought it out and put it down in front of me, and nobody said a single word, and I’ve been wishing ever since then that somebody had.",
  ],
  smoke: "There is smoke over ",
  crowd: "A crowd has been at the gate of ",
  gate: "Indeed, mirth has perished, it is no longer made. We came and asked politely, and we came back and asked loudly, and we’ve been standing here since the new moon. Take ",
  gate2: " away, Pharaoh, or else we’ll do it ourselves, and we won’t do it as gently as you would.",
  rebelHate: [
    "We told you what he was, and you went on sending him presents, and we stood here and watched the chests go in. Now he’s gone, and it’s me that you’ll have to talk to. I’d like you to turn your boat around.",
    "We used to sing your name in this street. Then we saw whose table your gold was on, and since that day I haven’t heard anybody sing it.",
  ],
  rebelOk: [
    "We never had any quarrel with you, Pharaoh. We had one with him, and that’s finished now. You can send your collectors when the harvest is in, as you always did, and we’d only ask you to tell them to knock.",
  ],
  crush:
    "It’s quiet now, Pharaoh. I’ve lived in this city all my life, and I’ve never heard it as quiet as this, and I don’t think that it means what we’d like it to mean.",
  heir: "I’ve watched my father do this work since I could walk, Pharaoh, and I know what I’d do differently. I won’t promise you that it will be better, because I’ve heard that promise made before.",
  rebel:
    "They want me to do it? But I sell fish, Pharaoh. I only came to see what the shouting was about. ... All right. Would somebody hold the fish?",
  fed: "They’ve gone home to cook, Pharaoh. I think that you’ve bought us a season with it. I don’t think that you’ve bought us two.",
  spy: [
    [
      "They love ",
      ", and they mean it. I’ve a woman who works in three different kitchens there, and in all that time nobody has looked to see who was listening before they said so.",
    ],
    [
      "They put up with ",
      ". My people didn’t find anybody who was sharpening anything. But when the tax boat goes past they all stop talking, and they don’t begin again until it’s round the bend.",
    ],
    [
      "“Righteousness is cast out, iniquity is in the midst of the council-hall.” Somebody has painted that on the gate at ",
      ", in letters as tall as a man. They want the leader gone, and they’ve already agreed between them on who’s to come after.",
    ],
  ],
  spy2: [
    "As for the leader, that one is your friend, and would be your friend if you had nothing to give.",
    "As for the leader, you’re liked well enough there, on the days when nothing has gone wrong.",
    "As for the leader, your messengers are met with a smile at that house, and when the door has closed behind them somebody spits.",
  ],
  come: [
    "You want me at court, Pharaoh, in front of all those people? Then you’ll have to give me an hour, because I own one good pair of sandals and I lent them to my brother.",
    "I’d begun to think that you would never ask me, Pharaoh. I only hope that you’ve told whoever it is whose chair I’ll be sitting in.",
  ],
  no: "I’m needed here, Pharaoh. That’s the polite way of saying it, and I’d be glad if we could leave it at that.",
  out: {
    priest:
      "I have washed that god’s feet every morning for forty years, Pharaoh, and I never once let the water be cold. Nobody is free from evil; all men alike do it. I’d like you to remember later on that I said it kindly.",
    general:
      "Then you’ll be wanting your helmet back, Pharaoh. This one that I’m wearing isn’t yours. The men gave it to me, and I’ll be keeping it.",
    governor:
      "I see, Pharaoh. I’ve sat in that council for so many years that I don’t quite know what I’ll do in the mornings. Would anybody mind if I took the cushion?",
    vizier:
      "Then these are the accounts, Pharaoh, and these over here are the other accounts. If I were you, I would read the second ones first, and I’d sit down to do it.",
  },
};
