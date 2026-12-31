// The words for src/events/only-from-you.js: what only a certain kind of pharaoh would say to somebody at court.
//   to      who hears it
//   only    who would say it, as in src/rules/what-you-would-say.js
//   text    what they answer: a line, or { any, and lines for the ends of their own sliders }
//   does    what comes of it: { did, tags, pulls, court, folk, training, grain, gold }
//   opts    what the pharaoh can say next: { t, text, mood, cost, does }, and one without `text` ends the talk
//   months  how long until it's heard of again, in LATER under the same id

export const SAYINGS = [
  {
    id: "lamp",
    to: "priest",
    only: "very devout",
    t: "Tomorrow I’ll wake him myself. I’ll carry the lamp in, and nobody else is to come.",
    does: { did: "You carried the lamp in to the god yourself", tags: { gods: 2 }, court: { priests: 8 } },
    mood: "pleased",
    text: {
      any: "You were in there for so long that I began to be anxious, Pharaoh, and then I heard you singing the morning hymn. You had two of the verses the wrong way round. I’ve been singing it for thirty years, and I liked it better your way.",
      grasping:
        "Of course, Pharaoh. I’d only mention that whoever carries the lamp is given the first of the bread, and I’ve always taken it home. I’m sure that he’ll be glad to see you.",
      doubting:
        "Then I’ll stay in bed, Pharaoh, for the first time in eleven years. ... How was it? Did you feel anything? I’m asking because I used to.",
    },
    opts: [
      {
        t: "I’ll do it on every feast day, for as long as I live.",
        mood: "pleased",
        does: { did: "You promised to wake the god yourself on every feast day", tags: { gods: 2, old: 1 } },
        text: "Then I’ll have a lamp made that fits your hand, Pharaoh. The old one was made for somebody much smaller. We don’t know who it was.",
      },
      { t: "Once was enough. He knows where I am." },
    ],
    months: [2, 4],
  },
  {
    id: "answered",
    to: "priest",
    only: "doubting",
    t: "In all these years, has he ever once answered you?",
    does: {
      did: "You asked the high priest whether the god had ever answered",
      tags: { gods: -1, truth: 1 },
      court: { priests: -3 },
    },
    mood: "hurt",
    text: {
      any: "People ask me that at funerals, Pharaoh, and I’ve something ready to say to them. I didn’t think that I’d need it in here. He’s never said a word that you could write down. I’ve gone in every morning all the same, and I’ve never once come out sorry that I went.",
      devout:
        "He answers every day, Pharaoh. You’re standing in it. I don’t know what else you’d call the river coming up. I’ll pray for you tonight, and I won’t tell you what I asked for.",
      doubting:
        "Would you shut the door, Pharaoh? ... No. Never. I thought that it would come when I was older. I’ve told so many people that he hears them, and I’ve watched them walk home happier, and I don’t know what I’d be if I stopped.",
    },
    opts: [
      {
        t: "Then what is all that gold for?",
        mood: "hurt",
        does: { did: "You asked what the god wanted with gold", tags: { gods: -2 }, court: { priests: -4 } },
        text: "It’s for the people who come to look at it, Pharaoh. A man who has carried mud all year stands in front of that wall, and for as long as he’s there, something in the world is as bright as he was told it would be. You may think that it’s a poor reason. I’ve never found a better one.",
      },
      {
        t: "Go on telling them that he hears. It does no harm.",
        does: {
          did: "You told the high priest to go on saying what neither of you was sure of",
          tags: { truth: -1, mercy: 1 },
        },
        text: "That’s what I’ve always told myself, Pharaoh. It sounds different when somebody else says it.",
      },
    ],
    months: [3, 6],
  },
  {
    id: "store",
    to: "priest",
    only: "grasping",
    t: "How much gold is lying in the god’s storeroom, where nobody ever sees it?",
    does: {
      did: "You took gold out of the god’s own storeroom",
      tags: { gods: -2, wealth: 2 },
      court: { priests: -10 },
      gold: 4,
    },
    mood: "afraid",
    text: {
      any: "It’s all written down, Pharaoh, every ring of it, and who gave it and what for. ... You’ve brought people with you to carry it. I see. Then I’d ask you to let me read out the names while they do it. It’s all that I can think of to do.",
      grasping:
        "Rather less than you’d think, Pharaoh. The list says forty rings. I’d go by what’s in the box, if I were you, and not by the list. Lists get old. I’d be happy to help you count it, and we needn’t trouble the scribes.",
      brave:
        "It’s behind me, Pharaoh, and I’m standing in the doorway. I can’t stop you, and I won’t shout. But you’ll have to ask me to move, out loud, so that he can hear you do it.",
    },
    opts: [
      {
        t: "Read them out, then. I’m listening.",
        mood: "hurt",
        does: { did: "You listened to the names of those who had given what you took", tags: { truth: 1 } },
        text: "Tabes, for a son who came home. The potters of the west bank, for a year without fever. Somebody who couldn’t write, for a reason that he wouldn’t tell us. ... There are a hundred and six of them, Pharaoh. You needn’t stay for all of it.",
      },
      { t: "He can have it back after the harvest." },
    ],
    months: [2, 5],
  },
  {
    id: "bout",
    to: "general",
    only: "brave",
    t: "Pick your best man. I’ll fight him now, in the yard, and he’s not to hold back.",
    does: {
      did: "You fought one of your own soldiers in the yard, and he didn’t hold back",
      tags: { soldiers: 2 },
      pulls: "facesThem",
      court: { army: 9 },
      training: 0.04,
    },
    mood: "pleased",
    text: {
      any: "He asked me three times whether you’d meant it, Pharaoh, and I told him that you had. You were on your back before the dust had settled. Then you got up and asked him to show you how he’d done it, and I’ve never heard a noise like the one they made.",
      timid:
        "I couldn’t watch, Pharaoh. I stood behind the granary, and I listened to the shouting, and I tried to work out what I’d say to your family. They tell me that you lost, and that you were laughing.",
      harsh:
        "He put you down twice, Pharaoh, and you got up twice. If you’d stayed down the second time, I’d have thought no less of you, but they would have. They’re already showing each other how you fell.",
    },
    opts: [
      {
        t: "What does he want for it?",
        does: { court: { army: 2 } },
        text: "I asked him that, Pharaoh. He’d like it to be written down somewhere that it happened, with his name in it, because his wife won’t believe him.",
      },
      {
        t: "Again next month. I’ll be ready for him.",
        mood: "pleased",
        does: { did: "You told the man who had beaten you that you’d be back", tags: { soldiers: 1 } },
        text: "He’ll be so frightened by then that you’ll probably win, Pharaoh, and it’ll be no use to either of you. I’ll find you somebody who has never heard of you.",
      },
      { t: "Help me to a chair, and don’t tell my wife." },
    ],
    months: [2, 4],
  },
  {
    id: "wayout",
    to: "general",
    only: "timid",
    t: "If they came for me at night, how would I get out of here?",
    does: {
      did: "You asked your commander for a way out of your own palace",
      tags: { soldiers: -1 },
      pulls: "doublesTheGuard",
      court: { army: -3 },
    },
    mood: "calm",
    text: {
      any: "You’d go down through the kitchens, Pharaoh, and past the place where they pluck the geese, and there’s a door there that’s only as high as your chest. I’ll have a boat kept under the wall. I hope that you’ll never see it. But I’d sooner be asked this than find out afterwards that you’d been wondering.",
      brave:
        "Out, Pharaoh? I’ve thought about how nobody would get in. I’ve never thought about you leaving. My father would have said that a pharaoh who has a way out will use it. I’ll find you one, since you’ve asked.",
      timid:
        "I’m so glad that you’ve asked me, Pharaoh. I’ve had a boat under the wall for two years now. I didn’t like to say so, in case you thought that I was expecting something.",
    },
    opts: [
      {
        t: "Who else knows about the boat?",
        text: "The man who bails it out, Pharaoh, and you, and I. He thinks that it’s for me.",
      },
      {
        t: "Put bread and blankets in it, for all of us.",
        cost: { grain: 1 },
        mood: "pleased",
        does: {
          did: "You had a boat made ready for your whole family",
          tags: { kin: 2 },
          court: { family: 3 },
        },
        text: "For all of you, Pharaoh. I’ll need a bigger boat, and I’m pleased about that. I’d been wondering whether I ought to ask.",
      },
      { t: "I’ll sleep better now." },
    ],
    months: [2, 5],
  },
  {
    id: "asleep",
    to: "general",
    only: "very harsh",
    t: "I walked past two guards last night who were asleep. Have them flogged where the others can see it.",
    does: {
      did: "You had two sleeping guards flogged in front of the rest",
      tags: { mercy: -2, justice: 1 },
      court: { army: -5 },
      training: 0.12,
    },
    mood: "calm",
    text: {
      any: "It’s been done, Pharaoh. One of them had been on his feet for two days, because I was short of men, and that’s my fault and not his. He didn’t say so. I’m saying it. But I’ll grant you that nobody in my camp has so much as blinked since then.",
      gentle:
        "I did it myself, Pharaoh, because I wouldn’t give the order to anybody else. They’re boys. I know both of their mothers. They thanked me afterwards, since they’re taught to, and I went and sat by the river.",
      harsh:
        "Twenty each, Pharaoh, and I counted. They’re good lads, and they’ll be better ones. I got the same when I was their age, and I’ve never slept well since.",
    },
    opts: [
      {
        t: "Give the tired one a night’s sleep, then, and put him back tomorrow.",
        does: { did: "You let a flogged guard sleep", tags: { mercy: 1 } },
        text: "He’ll have it, Pharaoh. I’ll tell him that it came from you, and I don’t know which of the two he’ll remember.",
      },
      {
        t: "Good. I’ll walk past again tonight.",
        does: { training: 0.04, court: { army: -2 } },
        text: "They know that you will, Pharaoh. There’s a boy on the roof whose only work is to watch your door.",
      },
    ],
    months: [2, 5],
  },
  {
    id: "buried",
    to: "governor",
    only: "generous",
    t: "Anybody who has buried a child since the last harvest pays nothing this year.",
    cost: { grain: 4 },
    does: {
      did: "You asked no tax of anybody who had buried a child",
      tags: { bread: 2, mercy: 2 },
      court: { gov: 4 },
      folk: 3,
    },
    mood: "hurt",
    text: {
      any: "I’ll need a moment, great lord. ... I’ll go from door to door and ask, because it isn’t a thing that one can have shouted in a market. There’ll be more of them than you think. I’d like you to know that before I bring you the number.",
      grasping:
        "That’s very handsome, great lord, and I’d only point out that they’ll all have buried somebody by the time I get there. I’ll have to ask to see the graves. No? Then I’ll take their word for it, and I’ll try not to add it up.",
      harsh:
        "I’ll do it, great lord. I’ve gone to those doors before with a stick and a list. I’ve often thought that somebody ought to have taken the list away from me.",
    },
    opts: [
      {
        t: "Bring me their names, and not only the number.",
        mood: "pleased",
        does: { did: "You asked for the names of the children who had died", tags: { mercy: 1, truth: 1 } },
        text: "Their names, great lord. Then I’ll take somebody with me who writes a good hand.",
      },
      { t: "Go today." },
    ],
    months: [3, 6],
  },
  {
    id: "geese",
    to: "governor",
    only: "grasping",
    t: "You’ve counted their barley. Now go back and count their geese.",
    does: {
      did: "You sent the tax men back to count the geese",
      tags: { wealth: 2, bread: -1 },
      court: { gov: -8 },
      folk: -3,
      grain: 7,
    },
    mood: "hurt",
    text: {
      any: "The geese, great lord. Then they’ll know that we’re coming, because there’s nothing in Egypt that makes so much noise about being counted. I’ll bring you what they’re worth in grain. I ought to say that nobody has ever asked for that before, and that people have been rather fond of it as a thing that nobody asked for.",
      grasping:
        "I’d wondered when you’d think of the geese, great lord. I thought of them years ago. There are ducks, too, and pigeons, and there’s a man at Hardai who has bees. I’ll make you a list.",
      gentle:
        "They give them names, great lord. I don’t say it to change your mind. I’ll go, and I’ll count them, and I’ll write down geese.",
    },
    opts: [
      {
        t: "And the ducks.",
        mood: "hurt",
        does: {
          did: "You had the ducks counted as well",
          tags: { wealth: 1, bread: -1 },
          folk: -2,
          grain: 2,
        },
        text: "And the ducks, great lord. I’ll buy another sheet of papyrus.",
      },
      {
        t: "Leave them one for the feast.",
        does: { did: "You left every house one goose", tags: { bread: 1 }, folk: 1 },
        text: "One for each house, great lord. They’ll spend all year deciding which.",
      },
    ],
    months: [2, 5],
  },
  {
    id: "supper",
    to: "governor",
    only: "very gentle",
    t: "Choose me a village, and a house in it that has had a bad year. I’ll go there for supper, and I’ll bring it with me.",
    cost: { grain: 1 },
    does: {
      did: "You took supper to a house that had had a bad year",
      tags: { mercy: 2, kin: 1 },
      court: { gov: 5 },
      folk: 3,
    },
    mood: "pleased",
    text: {
      any: "You sat on an upturned basket, great lord, and the grandmother told you about her knees until the lamp went out. I was outside with the whole village. Nobody spoke. They were all trying to hear what one says to a pharaoh, and it was mostly about her knees.",
      guarded:
        "It went well, great lord, as far as anybody could see. I’d gone there the day before and asked them not to tell you about the well. I think that you ought to know that. There’s something the matter with the well.",
      grasping:
        "It was very moving, great lord. I’ve had eleven other villages ask me this morning how bad a year one needs to have had.",
    },
    opts: [
      {
        t: "What did she want, and not like to ask for?",
        does: { did: "You asked what an old woman hadn’t liked to ask for", tags: { mercy: 1 } },
        text: "She’d like her son back from your quarry, great lord. She told me at the door. She said that I wasn’t to mention it, because you’d been so nice about the bread.",
      },
      { t: "I’ll go again." },
    ],
    months: [2, 5],
  },
  {
    id: "secret",
    to: "queen",
    only: "very open",
    t: "I want to tell you something that I’ve never told anybody. I’m not sure that I’m any good at this.",
    does: {
      did: "You told the one you’re married to what you were most afraid of",
      tags: { truth: 2, kin: 1 },
      court: { family: 10 },
    },
    mood: "calm",
    text: {
      any: "I know. You say it in your sleep. I’ve been waiting for you to say it when you were awake, because I didn’t want to be the one to bring it up. I’ve watched you at that chair for all this time, and I don’t know whether you’re good at it either. But I’ve seen you go back in every morning.",
      guarded:
        "Why are you telling me that? ... No, I’m glad. I’m only thinking about who else could have heard it. You shouldn’t say things like that near a window.",
      harsh:
        "Then get better at it. I mean that kindly. Everybody out there is going to tell you how wonderful you are, and somebody ought to be able to say to you: yes, that was a bad day, and what will you do tomorrow?",
    },
    opts: [
      {
        t: "What are you afraid of?",
        does: { court: { family: 3 } },
        text: "That one day you’ll stop telling me things, and that I’ll have to find out how you are from the vizier.",
      },
      {
        t: "Don’t tell the children.",
        text: "They’ve known for longer than I have. The small one does an impression of you, worrying.",
      },
    ],
    months: [2, 5],
  },
  {
    id: "behindback",
    to: "queen",
    only: "very guarded",
    t: "What do you say about me, when I’m not in the room?",
    does: {
      did: "You asked at home what was being said behind your back",
      tags: { truth: -1, kin: -1 },
      court: { family: -5 },
    },
    mood: "hurt",
    text: {
      any: "I say that you’re tired. I say that you’ve a great deal to think about. I’ve been saying it for so long that they’ve stopped asking me. Is somebody supposed to have told you something else? Is that what this is?",
      open: "I say that you used to talk to me. I’d have said it to your face, if you’d ever stood still for long enough. There. Now you’ve heard it, and you needn’t send anybody to listen at my door.",
      guarded:
        "What do you say about me? You first. ... No, I thought not. We’re very well matched, you and I. Pass me the figs.",
    },
    opts: [
      {
        t: "Nobody told me anything. I shouldn’t have asked.",
        does: {
          did: "You said at home that you shouldn’t have asked",
          tags: { truth: 1, kin: 1 },
          court: { family: 4 },
        },
        text: "No, you shouldn’t have. But I’d sooner have you ask me than have you wonder. Sit down.",
      },
      {
        t: "Somebody did.",
        mood: "hurt",
        does: {
          did: "You pretended that somebody had been telling tales about your family",
          tags: { truth: -2 },
          court: { family: -4 },
        },
        text: "Then I’d like to know who it was, because there are only four people whom I talk to, and now I’m going to be looking at every one of them.",
      },
    ],
    months: [2, 5],
  },
  {
    id: "stayin",
    to: "queen",
    only: "very timid",
    t: "I don’t want to go back in there today. Tell them that I’m ill.",
    does: {
      did: "You hid from your own court, and had it said that you were ill",
      tags: { truth: -1 },
      pulls: "waits",
      court: { family: 5, gov: -3, army: -3 },
    },
    mood: "calm",
    text: {
      any: "Then you’ve got a fever, and I’ve seen it myself, and nobody’s to come in. Take that thing off your head. I’ll sit by the door, and if the vizier wants to know how ill you are, then I’ll describe it to him until he goes away.",
      brave:
        "I’ll tell them, this once. But I’m going to say something as well. They can smell it, when somebody’s afraid of them. I grew up in a house like that. You’ll have to go in tomorrow, and you’ll have to walk slowly.",
      open: "I’m no good at lying, you know that. I’ll go red. ... All right. I’ll say that you’ve eaten something, and I’ll say it quickly.",
    },
    opts: [
      {
        t: "Stay in here with me.",
        mood: "pleased",
        does: { court: { family: 3 } },
        text: "I wasn’t going anywhere. Move over. We’ll let them run Egypt until supper, and see how much of it is left.",
      },
      {
        t: "No. You’re right. Give me the crown back.",
        mood: "pleased",
        does: {
          did: "You went back into the hall after all",
          pulls: "facesThem",
          tags: { soldiers: 1 },
          court: { gov: 3, army: 3 },
        },
        text: "There. Hold still, it’s crooked. Nobody in that room knows what your hands are doing, so long as you keep them on the chair.",
      },
    ],
    months: [1, 3],
  },
  {
    id: "nose",
    to: "vizier",
    only: "very harsh",
    t: "The next man who brings me a false count will lose his nose for it. Tell them all.",
    does: {
      did: "You had it cried that a false count would cost a man his nose",
      tags: { mercy: -3, justice: 1 },
      court: { gov: -7 },
      grain: 4,
    },
    mood: "afraid",
    text: {
      any: "It’s in the old laws, my lord, although nobody has asked for it in my time. I’ll have it read out. I should think that a good deal of grain will be found this week that had been mislaid.",
      gentle:
        "My lord, some of them can’t count. I don’t mean that they steal. I mean that they get as far as sixty, and somebody speaks to them. ... I’ll have it read out. I’ll go round afterwards, and I’ll check their numbers for them before you do.",
      grasping:
        "A very sound idea, my lord. Would that be for everybody? I only ask because I’ve just remembered something about last month’s figures.",
    },
    opts: [
      {
        t: "Everybody. You too.",
        mood: "afraid",
        does: { did: "You told your vizier that the law was meant for him as well", tags: { justice: 1 } },
        text: "Yes, my lord. I thought that you’d say so. I’ll count it again tonight.",
      },
      {
        t: "Not the ones who can’t count. Teach those.",
        does: { did: "You had the bad counters taught instead of punished", tags: { mercy: 1 } },
        text: "I’ll start with sixty-one, my lord.",
      },
    ],
    months: [2, 5],
  },
  {
    id: "steps",
    to: "vizier",
    only: "open",
    t: "Read the accounts out on the palace steps every month, the bad ones as well.",
    does: {
      did: "You had the palace accounts read out on the steps",
      tags: { truth: 3, justice: 1 },
      court: { gov: -3 },
      folk: 4,
    },
    mood: "calm",
    text: {
      any: "On the steps, my lord, in front of the fish sellers? I’ve read them out this morning, and nobody threw anything. A woman at the front asked me what we do with so many onions. I didn’t know. I’ve never been asked.",
      guarded:
        "I’d thought of a shorter list, my lord, for the steps. ... The whole one. I see. I’ll read it, but I’d like to stand near the door.",
      open: "I’ve wanted to do that for as long as I’ve had this work, my lord. I went through it all, and the part about the gold as well, and when I’d finished an old man said that he’d always thought we were worse.",
    },
    opts: [
      {
        t: "And what do we do with the onions?",
        mood: "pleased",
        does: { folk: 1 },
        text: "I went and asked, my lord. The cook sells them. She’s been doing it for years, and she buys shoes for the kitchen boys with it. I’ve put it into next month’s.",
      },
      { t: "If they ask you something, find out, and tell them." },
    ],
    months: [2, 5],
  },
  {
    id: "twosets",
    to: "vizier",
    only: "very guarded",
    t: "From now on you’ll keep two sets of accounts. The court will see the other one.",
    does: {
      did: "You had false accounts made for your own court",
      tags: { truth: -3 },
      court: { gov: 3, army: 2 },
      gold: 2,
    },
    mood: "afraid",
    text: {
      any: "I can do that, my lord. In the one that they see we’ll be a little poorer, I suppose, so that nobody asks for anything. I’ve never written down something that I knew to be false. I was surprised at how easily it went.",
      open: "I’ll do it because you’ve ordered me to, my lord. I’d like to put it on record that I don’t care for it. ... Which record should I put that in?",
      guarded:
        "I believe that you’ll find they’ve been kept since your father’s time, my lord. I’d wondered how to bring it up. This is the real one, and it’s better news than you’ve been given.",
    },
    opts: [
      {
        t: "Where will you keep the true ones?",
        text: "In a jar marked “lentils”, my lord. Nobody has ever wanted to look at lentils.",
      },
      {
        t: "You’re the only one who knows. Remember that.",
        mood: "afraid",
        does: { did: "You reminded your vizier who else knew", tags: { mercy: -1 } },
        text: "I’m not likely to forget it, my lord. I’ve been the only one who knew things before, and it’s bad for one’s sleep.",
      },
    ],
    months: [3, 6],
  },
];

// What comes of each of them, months later.
export const LATER = {
  lamp: {
    who: "folk",
    mood: "pleased",
    text: "They’re saying in the market that you went in to the god by yourself, Pharaoh, before it was light, and sang to him. My mother gets up in the dark to bake. She says that it’s good to know that somebody else is up.",
    opts: [
      {
        t: "What does she sing, while she’s baking?",
        mood: "pleased",
        does: { folk: 1 },
        text: "The same one, Pharaoh, as it happens. She has two of the verses the wrong way round.",
      },
      { t: "Tell her good morning from me." },
    ],
  },
  answered: {
    who: "priest",
    mood: "calm",
    text: {
      any: "You asked me whether he’d ever answered me, Pharaoh, and I haven’t slept properly since. So I asked the others. The boy who sweeps told me that he’d never expected an answer. He said that he only likes to tell somebody how the day went. I think that he may be the only one of us who has understood it.",
      doubting:
        "I’ve stopped going in, Pharaoh. I send the boy with the lamp, and I sit in the room with the linen. Nobody has noticed. I thought that you’d understand, and there’s nobody else whom I can tell.",
    },
    opts: [
      {
        t: "Go in tomorrow, and tell him how the day went.",
        mood: "pleased",
        does: {
          did: "You sent a tired priest back in to his god",
          tags: { gods: 2, mercy: 1 },
          court: { priests: 6 },
        },
        text: "That’s a strange thing to hear from you, Pharaoh. I’ll try it. I’ll begin with the breakfast.",
      },
      {
        t: "If there’s nobody in there, then at least you can rest.",
        mood: "hurt",
        does: {
          did: "You told the high priest that there was nobody in the temple",
          tags: { gods: -2 },
          court: { priests: -6 },
        },
        text: "I’d hoped that you’d argue with me, Pharaoh. I see now that it’s why I came.",
      },
    ],
  },
  store: {
    who: "priest",
    mood: "hurt",
    text: "A man came to the temple to see the ring that he’d given for his wife’s life, Pharaoh. She lived, and he comes every year on the day to look at it. I showed him the empty place, and I said that it had gone to be cleaned. He’s sitting on the steps. He says that he doesn’t mind waiting.",
    opts: [
      {
        t: "Find it, and give it back to him to give again.",
        cost: { gold: 1 },
        mood: "pleased",
        does: {
          did: "You gave back the ring that a man had given for his wife’s life",
          tags: { gods: 1, mercy: 1, bread: 1 },
          court: { priests: 5 },
        },
        text: "It had been melted, Pharaoh, so I had another made. He looked at it for a long time, and then he said that they’d cleaned it very well.",
      },
      {
        t: "Let him wait.",
        mood: "hurt",
        does: {
          did: "You left a man waiting for a gift that you had taken",
          tags: { mercy: -2, gods: -1 },
          court: { priests: -4 },
        },
        text: "He went home at dark, Pharaoh. He said that he’d come back next year, and that perhaps it would be ready by then.",
      },
    ],
  },
  bout: {
    who: "general",
    mood: "calm",
    text: "Do you remember the man who put you on your back in the yard, Pharaoh? He’s asked to be moved. He can’t buy his own beer any more, and he says that every young fool in the city wants to fight the man who knocked down the pharaoh. He’s lost two teeth. He’d like to go somewhere quiet, such as the border.",
    opts: [
      {
        t: "Bring him here. He can stand at my door.",
        mood: "pleased",
        does: {
          did: "You put the man who had beaten you at your own door",
          tags: { soldiers: 2 },
          court: { army: 5 },
        },
        text: "He’s there now, Pharaoh, and nobody has come within ten steps of it. I ought to have thought of that years ago.",
      },
      {
        t: "Send him to the border, with my thanks.",
        does: { did: "You let a tired soldier go somewhere quiet", tags: { mercy: 1 } },
        text: "He wept, Pharaoh. I’ve seen him pull an arrow out of his own leg, and he wept because nobody at the border would know who he was.",
      },
    ],
  },
  wayout: {
    who: "general",
    mood: "hurt",
    text: "They’ve found your boat, Pharaoh. One of the kitchen boys went to hide in it, and there were the oars. Nobody has said anything to me. But I noticed yesterday that three of the cooks had their sandals on, indoors, and that there was a bundle beside the oven. They think that you know something.",
    opts: [
      {
        t: "Sink it, and let them watch.",
        mood: "pleased",
        does: {
          did: "You sank your own way out, where everybody could see it",
          tags: { soldiers: 2 },
          pulls: "facesThem",
          court: { army: 6 },
          folk: 1,
        },
        text: "It went down in front of the whole kitchen, Pharaoh. The cook cried, and then she took off her sandals.",
      },
      {
        t: "Tell them that it’s for fishing.",
        mood: "calm",
        does: { did: "You said that your way out was a fishing boat", tags: { truth: -2 } },
        text: "I told them so, Pharaoh. They asked me what you’d caught.",
      },
    ],
  },
  asleep: {
    who: "general",
    mood: "hurt",
    text: "There was a fire at the granary last night, Pharaoh, and it’s out, and we lost very little. One of my men had seen it begin. He didn’t leave his post to tell anybody, because he’d seen what became of the last two who weren’t where they should have been. He stood there and watched it, and called out as loudly as he could.",
    opts: [
      {
        t: "He did as he was told. Leave him alone.",
        does: {
          did: "You didn’t punish a guard who had been too frightened to move",
          tags: { mercy: 1, justice: 1 },
          court: { army: 3 },
        },
        text: "I will, Pharaoh. He’s lost his voice. He’d been shouting for an hour.",
      },
      {
        t: "Tell them that they may use their heads. I should have said so at first.",
        mood: "pleased",
        does: {
          did: "You told your guards that you’d frightened them too much",
          tags: { truth: 2, mercy: 1 },
          court: { army: 7 },
        },
        text: "I’ll tell them in those words, Pharaoh. I don’t think that anybody has ever told them so before, and they may need to hear it twice.",
      },
    ],
  },
  buried: {
    who: "governor",
    mood: "hurt",
    text: "I’ve finished with the doors, great lord. It was two hundred and eleven. At one of them there was a man who wouldn’t take it. He said that he’d had a daughter, and that she wasn’t worth four sacks to him, and he’d thank me not to write it down like that. So I sat down on his step, and he told me about her instead. I’ve brought you what he said.",
    opts: [
      {
        t: "Read it to me.",
        mood: "pleased",
        does: {
          did: "You listened to a man’s words about his daughter",
          tags: { mercy: 1, kin: 1 },
          folk: 2,
        },
        text: "She was called Nub, great lord. She was six, and she was afraid of nothing except frogs. She used to walk in front of the ox so that it wouldn’t be lonely. ... That’s the end of it. He made me read it back to him.",
      },
      {
        t: "Let him pay, then, if he’d rather.",
        does: { did: "You let a proud man pay what he wanted to pay", tags: { justice: 1 }, grain: 1 },
        text: "He did, great lord, all four sacks. He carried them himself, and he wouldn’t let me help.",
      },
    ],
  },
  geese: {
    who: "governor",
    mood: "calm",
    text: "I’ve been to count the geese again, great lord, and there aren’t any. There isn’t a goose between here and Hardai. I asked, and people told me very sadly that there’d been a sickness. It was a quiet walk home, until I came to the marsh. Somebody has built a fence out there in the reeds, and I should say that there are nine hundred of them behind it, all shouting.",
    opts: [
      {
        t: "Bring them in.",
        mood: "hurt",
        does: {
          did: "You took nine hundred hidden geese",
          tags: { wealth: 2, mercy: -1, bread: -1 },
          folk: -4,
          grain: 5,
        },
        text: "We’ve got most of them, great lord. The children had been taking turns to feed them, and they walked behind us the whole way. I’ll be glad when you’ve thought of something else to count.",
      },
      {
        t: "I’ve never heard of any marsh.",
        mood: "pleased",
        does: {
          did: "You looked the other way about nine hundred geese",
          tags: { bread: 2, mercy: 1 },
          folk: 4,
        },
        text: "Neither have I, great lord. It’s remarkable how far a sound carries over water, and how hard it is to say what it was.",
      },
    ],
  },
  supper: {
    who: "governor",
    mood: "calm",
    text: "You’ll remember the house where you went to supper, great lord, with the grandmother and her knees. She’s kept the basket that you sat on. Nobody’s allowed to put anything in it. And her neighbours have begun to go in of an evening and sit on the floor, and I think that it’s to be near it. She’s got nine people in there every night, and she says that she’s never had such trouble finding enough bread.",
    opts: [
      {
        t: "Send her a sack every month.",
        cost: { grain: 2 },
        mood: "pleased",
        does: {
          did: "You sent bread every month to a house where the whole lane came to sit",
          tags: { bread: 2, mercy: 1 },
          folk: 2,
        },
        text: "I’ll take the first one myself, great lord. I’d like to see the basket.",
      },
      {
        t: "Tell her that it was a very comfortable basket.",
        mood: "pleased",
        does: { folk: 1 },
        text: "She knows, great lord. She’s told everybody that you said so at the time.",
      },
    ],
  },
  secret: {
    who: "queen",
    mood: "calm",
    text: {
      any: "Do you remember what you told me, about not being sure that you were any good at it? I’ve been listening to the women who come here, and they’re all married to somebody important. I asked them whether their husbands had ever said anything like that. Nobody spoke for a while. Then one of them asked me what I’d answered, because she thought that she might need it.",
      grasping:
        "I made a mistake. I told my sister what you’d said to me, about not being any good at this. I told her that it was the best thing about you. She’s told it to somebody without the last part. I’m sorry. You’ll hear it at court, I should think, and it’ll have grown.",
    },
    opts: [
      {
        t: "Let them know it. It’s true.",
        mood: "pleased",
        does: {
          did: "You didn’t mind that people knew you doubted yourself",
          tags: { truth: 2 },
          court: { family: 5 },
          folk: 2,
        },
        text: "You’re the strangest person who has ever sat in that chair. I hope that somebody writes it down.",
      },
      {
        t: "I’d sooner that it stayed in this room.",
        does: { court: { family: 1 } },
        text: "Then it will. But I’m not sorry that you said it, and I’d like you to say the next one as well.",
      },
    ],
  },
  behindback: {
    who: "queen",
    mood: "calm",
    text: "You asked me once what I say about you when you’re not in the room. I’ve noticed something since then. People stop talking when I come in now. The maid does it, and the cook. They think that I’ve been told to listen. So nobody says anything about you to me any more, good or bad, and I thought that you’d like to know what your question had cost us.",
    opts: [
      {
        t: "I’m sorry. I’ll tell them so myself.",
        mood: "pleased",
        does: {
          did: "You told your own household that nobody had been set to listen",
          tags: { truth: 2, kin: 1 },
          court: { family: 8 },
        },
        text: "You went into the kitchen? In front of everybody? ... I’d have liked to see that. The cook has just told me something dreadful about you. I’m so pleased.",
      },
      {
        t: "Then at least they’re careful.",
        mood: "hurt",
        does: {
          did: "You were glad that people at home were afraid to talk",
          tags: { truth: -2, kin: -1 },
          court: { family: -6 },
        },
        text: "Yes. They’re very careful. It’s like living with statues.",
      },
    ],
  },
  stayin: {
    who: "vizier",
    mood: "calm",
    text: "I was so sorry to hear that you’d been ill that day, my lord. I’ve had a visit from the doctor. He’s rather upset, because he’d been told about your fever by the fish seller, and nobody had sent for him. He’s asked me what you had. I said that I’d ask you, and I’d like us both to say the same thing.",
    opts: [
      {
        t: "I wasn’t ill. I couldn’t face them.",
        mood: "calm",
        does: {
          did: "You told your vizier that you had only been afraid",
          tags: { truth: 2 },
          pulls: "facesThem",
        },
        text: "No, my lord. I thought as much. My own father was a judge for forty years, and he was sick behind the same wall every morning before he went in. I’ll tell the doctor that it was the figs.",
      },
      {
        t: "It was the figs.",
        does: { did: "You blamed the figs", tags: { truth: -1 } },
        text: "The figs, my lord. I’ll have to speak to the gardener, then, and he’ll swear that there was nothing wrong with them. I’ll tell him that I believe him.",
      },
    ],
  },
  nose: {
    who: "vizier",
    mood: "hurt",
    text: "Somebody has brought in a false count, my lord. I’ve been hoping that nobody would. He’s nineteen, and it’s his first year, and he put down four hundred and six when it was four hundred and sixty. It was too little, so he’d nothing to gain by it. He’s outside. He walked here by himself, and he’s got a cloth with him.",
    opts: [
      {
        t: "I gave my word. Do it.",
        mood: "hurt",
        does: {
          did: "You had a young scribe’s nose cut off for a mistake",
          tags: { mercy: -3, justice: -1 },
          court: { gov: -8 },
          folk: -4,
        },
        text: "It’s done, my lord. He asked whether he might keep his work. I said yes. I’ve sat across from him since then, and I must tell you that he’s never been wrong again, and that I can’t look at him.",
      },
      {
        t: "Fold up your cloth, and go home. Count it again tomorrow.",
        mood: "pleased",
        does: {
          did: "You let off a young scribe who had made a mistake",
          tags: { mercy: 3 },
          court: { gov: 5 },
        },
        text: "He sat down on the floor, my lord. I’ve given him some water. I think that I’ll have some as well.",
      },
    ],
  },
  steps: {
    who: "vizier",
    mood: "pleased",
    text: "I was reading out the accounts on the steps this morning, my lord, as you ordered, and somebody at the back shouted that I’d added it up wrong. He was a boat builder. I asked him to come up and show me, and he was right. It’s been wrong since the spring. We’ve found six sacks that we never knew we had, and he’s asked whether we’ll be reading them out next month as well, because he’d like to bring his brother.",
    opts: [
      {
        t: "Give him one of the sacks.",
        mood: "pleased",
        does: {
          did: "You rewarded a boat builder for finding a mistake in your accounts",
          tags: { truth: 2, bread: 1 },
          folk: 3,
          grain: 5,
        },
        text: "He took it home on his head, my lord, with half the street behind him. I expect to be corrected a good deal from now on.",
      },
      {
        t: "Ask him whether he’d like some work.",
        mood: "pleased",
        does: {
          did: "You asked a boat builder to check your accounts",
          tags: { justice: 2, truth: 1 },
          folk: 2,
          grain: 6,
        },
        text: "He says that he’s got work, my lord. But he’ll look them over for us on the day before a feast, if we’ll have beer.",
      },
    ],
  },
  twosets: {
    who: "vizier",
    mood: "afraid",
    text: "I’ve got to tell you something about the two sets of accounts, my lord. I was ill last week, and my assistant took the wrong jar. He’s read them the true ones. He read them to the commander, and the high priest, and three of the governors, and he told me afterwards how interested they’d all been, and how many questions they’d asked about the gold.",
    opts: [
      {
        t: "Say that somebody forged them.",
        mood: "afraid",
        does: {
          did: "You said that your own true accounts were a forgery",
          tags: { truth: -3, justice: -1 },
          court: { gov: -4, army: -4, priests: -4 },
        },
        text: "I’ve said so, my lord. They were very polite about it. The commander asked me whether the forger would like to come and work for him, since he’d been so exact.",
      },
      {
        t: "Then let them see both, side by side. I’ll sit there while they read.",
        mood: "calm",
        does: {
          did: "You showed your court both sets of accounts, and stayed while they read them",
          tags: { truth: 3, justice: 1 },
          court: { gov: 3, army: 3, priests: 3 },
        },
        text: "Nobody spoke for a long time, my lord. Then the commander asked for a stool, and said that they might as well begin with the onions.",
      },
    ],
  },
};
