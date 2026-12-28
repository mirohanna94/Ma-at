// A man comes home after many years, and his wife says that she's never seen him before.
//
// Soldiers and boatmen were away for years, and some never came back. A wife who'd been left could marry again, and the
// house she lived in might be her own. The case itself is invented.
import { pick } from "../rules/random.js";
import { nature } from "./asking.js";
import { draw, stranger } from "./tools.js";

const WENT = [
  { went: "went with the army to Kush", years: "nine", far: "Kush" },
  { went: "went for cedar on a boat to Byblos", years: "eleven", far: "Byblos" },
  {
    went: "went with the quarrymen to the eastern desert",

    years: "ten",
    far: "the desert",
  },
  { went: "went to the oases to guard a well", years: "twelve", far: "the oases" },
];
const HOUSES = [
  { house: "house by the canal", mark: "a scar on his knee, from a sickle" },
  { house: "house behind the potters’ sheds", mark: "a finger that never set straight" },
  { house: "house with the blue door", mark: "a burn on his arm, from the bread oven" },
  { house: "house beside the date palms", mark: "a tooth that he broke on a stone in the lentils" },
];

export const husband = {
  id: "husband",
  weight: 4,
  title: "A man who says that he’s {wife}’s husband",

  make() {
    return {
      truth: { himself: 3, stranger: 3, forgotten: 2, friend: 2 },
      people: {
        caller: { ...stranger("Has come a long way", { f: 0 }), ...nature() },
        wife: { ...stranger("Her husband never came home", { f: 1 }), ...nature() },
        second: { ...stranger("Mends nets", { f: 0 }), ...nature() },
        mate: stranger("Has been there and come back", { f: 0, old: 1 }),
      },
      parts: { ...draw("husband.went", WENT), ...draw("husband.houses", HOUSES) },
    };
  },

  open: {
    who: "caller",
    mood: "hurt",
    text: [
      "My name’s {caller}, my lord. I {went}, and it’s been {years} years, and I’ve walked most of the way home. I found my own {house}, and there was a man sitting in front of it, mending a net. My wife came to the door. She looked at me, and she told him that she’d never seen me before in her life.",
      "I’d like you to tell a woman who I am, Pharaoh. I {went}, and they kept us there for {years} years, and nobody would carry a letter. {wife} is my wife. She has another husband now, and I could forgive her that, because I was gone for so long. But she says that I’m not me.",
      "I don’t know what one has to bring to prove one’s own name, my lord. I’m {caller}. I {went} {years} years ago, and I left a wife behind me in a {house}. Now she’s shut the door on me, and the neighbours can’t say, because they’re new there, or else they won’t.",
    ],
  },

  asks: {
    hear: {
      t: "{wife}, do you know this man?",
      who: "wife",
      mood: { himself: "afraid", stranger: "angry", forgotten: "hurt", friend: "hurt" },
      text: {
        himself: [
          "No, my lord. My husband died in {far}. I waited for him for five years, and I put bread out for him at every festival, and then I stopped waiting. I’ve two small children now. I don’t know this man, and I’d like to go home to them.",
        ],
        stranger: [
          "I do not, my lord. My {caller} was shorter than he is, and he couldn’t have told a story like that to save his life. I don’t know who this man has been talking to. He’s got hold of my husband’s name, and I’d like him to give it back.",
        ],
        forgotten: [
          "I’ve looked and looked at him, my lord, and I can’t tell you that I do. I was fifteen when we were married, and we had one winter together. This is an old man with grey in his hair. If he’s {caller}, then I ought to feel something, and I only feel sorry for him.",
        ],
        friend: [
          "He isn’t my husband, my lord. But he knows things. He knew what we’d called the dog. I shut the door because he frightened me, and then I stood behind it for a long time, because I wanted to hear what else he’d say.",
        ],
      },
    },
    tell: {
      t: "{caller}, tell me something that only her husband would know.",
      who: "caller",
      mood: { himself: "hurt", stranger: "calm", forgotten: "calm", friend: "afraid" },
      text: {
        himself: [
          "She sings when she’s frightened, my lord. She doesn’t know that she does it. It’s always the same song, about a duck. She was singing it behind the door, after she’d shut it on me.",
        ],
        stranger: [
          "She has a {house}, my lord, and there’s a fig tree at the back of it, and her mother’s name was the same as hers. He had, I mean I have, {mark}. You may look at it if you like. I could tell you all day long.",
        ],
        forgotten: [
          "We weren’t together for long, my lord, so there isn’t much. She burned the bread on the first morning and she cried, and I ate all of it. I told her that I liked it like that. I did it every day after that, and I don’t think she ever found out.",
        ],
        friend: [
          "She used to put a pebble in his sandal when he was going to be away for the night, my lord, so that he’d think of her. In my sandal. I’ve always thought that it was the best thing I ever heard about anybody.",
        ],
      },
    },
    second: {
      t: "{second}, what did she tell you about her first husband?",
      who: "second",
      mood: { himself: "afraid", stranger: "angry", forgotten: "calm", friend: "calm" },
      text: {
        himself: [
          "That he was dead, my lord, and that he’d been a good man. I’ve never asked for more than that. When this one came to the door she dropped a full jar of oil. She said that it had slipped. I’ve been married to her for four years, and I’ve never known her to drop anything.",
        ],
        stranger: [
          "She told me all about him, my lord, and I’ve told other people, because he was a brave man and I’m proud to come after him. I told it to a whole beer house, once. I’ve been trying to remember who was sitting there.",
        ],
        forgotten: [
          "Very little, my lord, and I think that it’s because there was very little. She was a child, and so was he. She once told me that she was ashamed because she couldn’t call his face to mind any more.",
        ],
        friend: [
          "That he had a friend in {far}, my lord. There was one letter, in the first year, and it was all about him. The two of them shared a blanket and a cooking pot. She used to say that he’d never be lonely while he had that friend.",
        ],
      },
    },
    mate: {
      t: "Find me somebody who was in {far} in those years.",
      who: "mate",
      when: ({ hear, tell }) => hear && tell,
      shows: true,
      text: {
        himself: [
          "That’s {caller}, my lord. I’d know him with a sack over his head. He talked about {wife} every night until we threw things at him. And if you’ll forgive me, she knows him too. I was standing beside her when he came in, and she took hold of the doorpost.",
        ],
        stranger: [
          "I knew {caller}, my lord, and I helped to bury him, in the second summer. He had {mark}, on the other side from this fellow’s. This one’s never been to {far}. I asked him what we used to call the cook, and he told me that he’d forgotten.",
        ],
        forgotten: [
          "He’s {caller}, my lord. I came home with him, as far as the fork in the road. He told me that he was afraid she wouldn’t know him, and I laughed at him. I said that a wife always knows. I wish that I hadn’t said it.",
        ],
        friend: [
          "{caller} is dead, my lord. That man there is the one who carried him. They were always together, and we used to mix up their names to annoy them. {caller} made him promise to go and see that she was all right. I suppose that he got to the door, and couldn’t say it.",
        ],
      },
    },
    last: {
      t: "Now that it’s been said, {wife}, what do you want?",
      who: "wife",
      mood: { himself: "hurt", stranger: "calm", forgotten: "afraid", friend: "hurt" },
      when: ({ known }) => known,
      text: {
        himself: [
          "I knew him before he’d opened his mouth, my lord. I knew him from how he shut the gate. I’ve got two children who call another man their father, and he’s a good father. I thought that if I said it firmly enough, then {caller} would go away and be alive somewhere else.",
        ],
        stranger: [
          "I want to know how he died, my lord. Nobody ever told me. If that old man was there, then I’d like to sit down with him somewhere, and I don’t mind what you do with the other one.",
        ],
        forgotten: [
          "I don’t know, my lord. I can’t go home with him, because I don’t know him, and I can’t send him away, because he ate the bread. I never knew about that. May I have some time to talk to him?",
        ],
        friend: [
          "I’d like him to come and eat with us, my lord. {second} says so as well. He’s been standing in our lane for three days with something to tell me, and I shut the door in his face.",
        ],
      },
    },
  },

  oaths: {
    wife: {
      when: ({ hear }) => hear,
      lies: ["himself"],
      claim: "this man isn’t the husband that I had",
      unclear: "forgotten", // she can't tell, and she isn't lying
      punishedBy: ["home"],
      owns: {
        himself:
          "It’s him. It’s {caller}. I’ve two children by another man, and I was so afraid of what would happen to them that I looked my own husband in the face and told him that I didn’t know him.",
      },
    },
    caller: {
      when: ({ oaths = {} }) => oaths.wife && oaths.wife.sworn,
      lies: ["stranger", "friend"],
      claim: "I’m {caller}, and that I was married to {wife}",
      punishedBy: ["away"],
      owns: {
        stranger:
          "I’m not him. I never met him. I heard about him in a beer house, and about the {house}, and I’d had nowhere to sleep since the harvest.",
        friend:
          "I’m not {caller}. He died, and I was with him. He asked me to come here and look after her, and all the way home I practised how I’d tell her, and when she opened the door I said that I was him.",
      },
    },
  },

  judge: {
    unsure: [
      "One of them is wrong about who he is, my lord, and it’s been {years} years, so it may not even be a lie. If you send her home with a stranger, then you’ve done a terrible thing. If you send away her husband, then you’ve done another.",
    ],
    himself: [
      "He’s her husband, my lord, and she knew it. There’s also a second husband, who has done nothing wrong, and there are two small children. I don’t believe that there’s a way of settling this that everybody will like.",
    ],
    stranger: [
      "He isn’t {caller}, my lord. {caller} is dead. This man heard about a widow with a house, and he thought that he’d try it.",
    ],
    forgotten: [
      "He’s her husband, my lord, and she honestly didn’t know him. Nobody here has done anything wrong, and that makes it a good deal harder.",
    ],
    friend: [
      "He’s the friend, my lord, and not the husband. He told a lie, and I think it was the only way that he could find to keep a promise.",
    ],
  },

  advice: {
    unsure: {
      kind: [
        "tell",
        "I’d let him talk. A man who’s been away for {years} years will have gone over every stone of that house in his mind. Then I’d find somebody else who was in {far}, and ask about him.",
      ],
      harsh: [
        "away",
        "She says that she doesn’t know him, and she’s the one who’d have to live with him. I’d send him away.",
      ],
      sly: [
        "keep",
        "It’s all about a house, when you look at it closely. I’d take the house until they’ve settled who’s who, and I expect that they’ll be quick about it.",
      ],
    },
    himself: {
      kind: [
        "choose",
        "I’d let her choose, and I’d let her do it without all of us looking at her. She was left alone for {years} years. It wasn’t his fault, but it wasn’t hers.",
      ],
      harsh: ["home", "He’s her husband, and she lied to your face about it. Send her home with him."],
      sly: [
        "guard",
        "Give him a post here and a room of his own. He’ll be grateful, she’ll be grateful, and you’ll have a soldier who’s been to {far}.",
      ],
    },
    stranger: {
      kind: [
        "away",
        "He has to go, and not only for her sake. She’s had to lose the same husband twice this week.",
      ],
      harsh: ["away", "He stole a dead man’s name. I’d put him on a boat today, and I’d choose a slow one."],
      sly: ["guard", "He nearly had us all believing him. I could find work for somebody who can do that."],
    },
    forgotten: {
      kind: [
        "choose",
        "Let them talk, and let her decide. She may find that she remembers him, or she may only find that she likes him.",
      ],
      harsh: ["home", "He’s her husband. She’ll get used to his face again."],
      sly: [
        "guard",
        "Find him work here. She can come and look at him when she wants to, and nobody has to decide.",
      ],
    },
    friend: {
      kind: [
        "guard",
        "He kept his promise as well as he could. I’d give him some work near here, so that he can go and eat with them now and then.",
      ],
      harsh: ["away", "He lied to a widow about her husband. I’m sorry for him, but he ought to go."],
      sly: [
        "guard",
        "Somebody who’d walk all that way for a promise is worth having near you. I’d give him a post.",
      ],
    },
  },

  ways: {
    home: {
      t: "He’s your husband, {wife}. Go home with him.",
      style: "harsh",
      did: "You sent {wife} home with a man she said she didn’t know",
      tags: { old: 2, kin: -1, mercy: -2 },
      reply: {
        who: "wife",
        mood: "hurt",
        text: {
          himself: [
            "Yes, my lord. I’ll have to tell the children something on the way. {caller}, there’s a loose tile by the door. You used to know about it.",
          ],
          any: [
            "I’ve told you that I don’t know him, my lord, and you’re sending me home with him. What am I to do with {second}? He’s standing just there. He made the beds this morning.",
          ],
        },
      },
    },
    choose: {
      t: "The house is {wife}’s, and she’ll say who lives in it.",
      style: "kind",
      did: "You let {wife} choose who lived in her house",
      tags: { mercy: 2, justice: 1, old: -1 },
      reply: {
        who: "wife",
        mood: { stranger: "pleased", any: "hurt" },
        text: {
          himself: [
            "Then it’s {second}, my lord. I’d like you to look at me while I say it, {caller}, because I couldn’t look at you before. I didn’t stop because I wanted to. I stopped because I had to eat, and get up in the mornings.",
          ],
          stranger: [
            "Then I’ve chosen, my lord, and I chose four years ago. As for that man, he may have a loaf of bread from me, because he does look hungry, and he may eat it on the road.",
          ],
          any: [
            "I’ll go home with {second}, my lord. But I’d like this man to come to supper on the feast days, if he’ll do that. I don’t want him to be out there in the lane by himself.",
          ],
        },
      },
    },
    away: {
      t: "You’re not her husband. Leave, and don’t go near that house again.",
      style: "fair",
      did: "You sent {caller} away from {wife}’s house",
      tags: { justice: 1, mercy: -1 },
      reply: {
        who: "caller",
        mood: "hurt",
        text: {
          stranger: [
            "I’ll go, my lord. I’d only meant to stay until the cold was over. I’d been him for so many days that I’d begun to look forward to seeing her.",
          ],
          friend: [
            "Yes, my lord. I made a bad job of it. If somebody would tell her that he wasn’t in any pain, I’d be glad. It isn’t quite true, but he told me to say it.",
          ],
          any: [
            "I lived for {years} years on coming home, my lord. It was the only thing that they couldn’t take from us. I don’t know where one goes, after that. I’ll start with the road that I came by, because I know it.",
          ],
        },
      },
    },
    guard: {
      t: "There’s work and a bed for {caller} here. The house stays as it is.",
      cost: { grain: 1 },
      did: "You gave a man with no home a place at the palace",
      tags: { mercy: 2, soldiers: 1 },
      reply: {
        who: "caller",
        mood: "calm",
        text: [
          "That’s more than I’d looked for, my lord. I can stand at a gate. I’ve had a great deal of practice at that. Would it be one where I could see the river road? I’d only like to know that they go past sometimes.",
        ],
      },
    },
    keep: {
      t: "Until I know whose it is, the house is mine.",
      style: "greedy",
      reports: "away",
      did: "You took {wife}’s house while two men argued over it",
      tags: { justice: -3, wealth: 1, kin: -1 },
      reply: {
        who: "wife",
        mood: "angry",
        text: [
          "The house was my mother’s, my lord, and it never belonged to either of them. I came here because a man was standing at my door. I didn’t think that I’d be going back to find another one there.",
        ],
      },
    },
  },

  reports: {
    home: [
      "I sent the wife home with the first husband, Pharaoh. He was there before the other one was, and somebody had to go first.",
    ],
    choose: [
      "I let {wife} say for herself which of them she’d have, Pharaoh. It took her no time at all, and it took me a long while to get the other one to stand up again.",
    ],
    away: [
      "That man who said that he was somebody’s husband has gone, Pharaoh. I had him walked to the edge of the town, and he didn’t give us any trouble.",
    ],
  },

  echoes: {
    home: {
      himself: {
        months: [3, 8],
        who: "caller",
        mood: "hurt",
        text: "You gave me back my wife, my lord, and I’ve come to ask you to undo it. She’s good to me. She cooks, and she’s mended everything I own. But {second} stands at the end of the lane every evening, and the children run out to him, and she watches them from the window and sings that song about the duck.",
        opts: [
          {
            t: "Then let her go to him, and I’ll find you a place here.",
            did: "You let {wife} go back to {second}",
            tags: { mercy: 2, kin: 2 },
            text: "I’ll tell her tonight, my lord. I’ve been trying to think of how to do it so that she needn’t thank me.",
          },
          {
            t: "Give it time. You’ve only just come home.",
            did: "You told {caller} to go on being {wife}’s husband",
            tags: { old: 1, mercy: -1 },
            text: "I waited for {years} years, my lord, so I know how it’s done. I’d only thought that I’d finished with it.",
          },
        ],
      },
      stranger: {
        months: [1, 4],
        who: "second",
        mood: "angry",
        text: "The man whom you sent home with {wife} has gone, my lord, and so have the bed, the loom and her mother’s earrings. He stayed for nineteen days. She told you that she didn’t know him. I’d like you to say something to her, because she won’t speak of it to me.",
        opts: [
          {
            t: "She was right, and I should have listened to her. Tell her that I said so.",
            did: "You owned that you’d wronged {wife}",
            tags: { truth: 2, justice: 1 },
            text: "I’ll tell her in just those words, my lord. I’ve moved back in. We’re sleeping on the floor, and we’ve slept worse.",
          },
          {
            t: "Have him found, and I’ll pay for what he took.",
            cost: { gold: 1 },
            did: "You paid for what a false husband stole",
            tags: { justice: 2, mercy: 1 },
            text: "Thank you, my lord. It’s the earrings that she minds about. The rest was only furniture.",
          },
        ],
      },
      forgotten: {
        months: [3, 9],
        who: "wife",
        mood: "calm",
        text: "You sent me home with a man whom I didn’t know, my lord, and I was very angry with you. He sleeps by the door, and he’s never once asked me for anything. Last week he burned the bread. He looked at me, and I ate all of it. {second} comes on feast days. It isn’t what I’d have chosen, but I’ve stopped being angry.",
      },
      friend: {
        months: [2, 6],
        who: "wife",
        mood: "hurt",
        text: "He told me, my lord, on the third night. He isn’t {caller}, he only carried him. He’d meant to tell me at the door. I’ve cried a good deal, and he’s sat with me, and now I’d like to have my own husband back, if you please. I mean {second}.",
        opts: [
          {
            t: "Of course. Go home to {second}.",
            did: "You put {wife}’s marriage back as it was",
            tags: { kin: 2, justice: 1 },
            text: "Thank you, my lord. The other one is going to live next door. He’s already mended the fence, so that the dog can’t get out.",
          },
          {
            t: "And the man who lied? Should I punish him?",
            did: "You asked {wife} what should be done about the man who lied",
            tags: { justice: 1, mercy: 1 },
            text: "He walked all the way from {far} to tell me that my husband had talked about me, my lord. He just told it to me in the wrong order. I’d like you to leave him alone.",
          },
        ],
      },
    },
    choose: {
      stranger: {
        months: [2, 7],
        who: "vizier",
        text: "Do you remember the man who said that he was {wife}’s husband, my lord? He’s in the next district, and he’s somebody else’s now. I’ve written to the people there. It seems that she’s been told, and that she says he’s better than the one she lost.",
      },
      himself: {
        months: [3, 9],
        who: "caller",
        mood: "calm",
        text: "{wife} chose {second}, my lord, and I’ve come to tell you that I’m still here. I’ve a boat now, and I take people across. She came down with the children last week, and none of us knew what to say, so I took them over and back twice. The little one asked me who I was, and I said that I was the ferryman.",
      },
      any: {
        months: [3, 9],
        who: "second",
        mood: "pleased",
        text: "The man who came from {far} has supper with us on feast days, my lord, as {wife} wished. I didn’t care for it to begin with. But he knows how to sharpen anything, and the children fight about who’s to sit beside him. I thought that you’d like to be told that it’s turned out so quietly.",
      },
    },
    away: {
      himself: {
        months: [2, 7],
        who: "wife",
        mood: "hurt",
        text: "I lied to you, my lord. The man whom you sent away was my husband, and I knew it. I thought that I’d feel safe when he’d gone. I hear the gate at night, and it’s only the wind, and I go out to look. I don’t want him back. I want somebody to find him and give him a coat.",
        opts: [
          {
            t: "I’ll have him looked for, and he’ll have a place here.",
            cost: { grain: 1 },
            did: "You had {wife}’s first husband looked for",
            tags: { mercy: 2, kin: 1 },
            text: "He’ll have gone back along the river, my lord. He never did like a road that he didn’t know. Would you tell him that I said it was him?",
          },
          {
            t: "You had your chance to say that in front of him.",
            did: "You wouldn’t look for a man that you’d wrongly sent away",
            tags: { mercy: -2, truth: 1 },
            text: "Yes, my lord. I had it for a whole morning, and he was looking at me the whole time.",
          },
        ],
      },
      forgotten: {
        months: [3, 8],
        who: "wife",
        mood: "hurt",
        text: "I’ve remembered something, my lord, and it’s too late to be of any use. I was burning the bread, as I always do, and I thought of a boy who used to eat it and say that he liked it. That was {caller}. He told you about it, and I stood there and didn’t know what he was talking about.",
        opts: [
          {
            t: "I’ll send after him, and tell him that you’ve remembered.",
            did: "You sent word to {caller} that he’d been remembered",
            tags: { kin: 2, mercy: 1 },
            text: "He may not want to come, my lord, and I wouldn’t blame him. But I’d like him to know that somebody does know him.",
          },
          {
            t: "Let him be. You have a husband.",
            did: "You told {wife} to leave the past alone",
            tags: { old: -1, kin: -1 },
            text: "I have, my lord, and he’s a dear man. I’ll leave it, then. I don’t know what I’d hoped that you’d say.",
          },
        ],
      },
      stranger: {
        months: [2, 7],
        who: "mate",
        text: "I served with the real {caller}, my lord, and I was with him when he died in {far}. I heard that somebody had been using his name, so I went to see {wife}, and I told her how it was at the end. She gave me his sandals. They’re too small, but I didn’t like to say so.",
      },
      friend: {
        months: [3, 8],
        who: "second",
        mood: "calm",
        text: "We found a bundle by our door, my lord. It had a knife in it, and a pebble with a hole through it, and {wife} says that she put that pebble into her husband’s sandal on the day that he left. So the man whom you sent away had been with him. We’ve been asking on the river for him ever since. We’d like to give him his supper.",
        opts: [
          {
            t: "I’ll have the river posts look out for him.",
            did: "You had a dead man’s friend looked for",
            tags: { mercy: 2, kin: 1 },
            text: "He walks with his head down, my lord, as though he were carrying something. I think that they’ll know him by that.",
          },
          {
            t: "He lied to her. Let him go.",
            did: "You wouldn’t look for a dead man’s friend",
            tags: { mercy: -2 },
            text: "He did, my lord. But he came all that way in order to do it, and I can’t stop thinking about that.",
          },
        ],
      },
    },
    guard: {
      stranger: {
        months: [2, 7],
        who: "general",
        mood: "angry",
        text: "That man you gave me for the gate, Pharaoh, the one who was somebody’s husband. He’s told the others that he’s your cousin, and three of them have been doing his night watch. He’s also the best I’ve ever had at finding out who’s lying at the door. What shall I do with him?",
        opts: [
          {
            t: "Keep him on the door, and tell the others whose cousin he isn’t.",
            did: "You kept a liar at your gate, to catch liars",
            tags: { truth: -1, soldiers: 1 },
            text: "I’ll tell them tonight, Pharaoh. He’ll have a new story by the morning, but I’ll be ready for it.",
          },
          {
            t: "Put him on a boat.",
            did: "You sent a false husband off on a boat",
            tags: { justice: 1 },
            text: "I’ll do it myself. I’ll count the oars first.",
          },
        ],
      },
      any: {
        months: [3, 9],
        who: "caller",
        mood: "pleased",
        text: "I asked you for a gate where I could see the river road, my lord, and you remembered it. {wife} goes past to the market with a basket on her head, and she’s begun to wave. Yesterday the little boy brought me a fig. I’ve stood at worse gates than this one.",
      },
    },
    keep: {
      any: {
        months: [2, 7],
        who: "second",
        mood: "angry",
        text: "We’ve been living in my brother’s yard since you took the {house}, my lord. There are five of us now, because the man from {far} had nowhere to go either, and {wife} couldn’t leave him out in the wind. Nobody argues about who’s married to whom any more. We argue about the roof.",
        opts: [
          {
            t: "Have the house back. I was wrong to take it.",
            did: "You gave {wife} her house back",
            tags: { justice: 2, truth: 1 },
            text: "I’ll go and tell her before you change your mind, my lord. I don’t mean that you would.",
          },
          {
            t: "It belongs to the palace now.",
            did: "You kept {wife}’s house",
            tags: { justice: -2, wealth: 1 },
            text: "Then I’ll go back and see about the roof. I did tell her that it would be no use, but she said that you had a kind face.",
          },
        ],
      },
    },
    left: {
      any: {
        months: [1, 4],
        who: "vizier",
        text: "That man is still sitting in front of {wife}’s house, my lord, since nobody has told him whether he lives there. {second} has built him a bit of shade. I’ve asked them all to come back, and they say that they’re waiting to see what the weather does.",
      },
    },
  },
};
