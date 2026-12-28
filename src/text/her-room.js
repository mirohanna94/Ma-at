// What the pharaoh's wife prays for when she thinks that nobody's there, and what she says when you come in.
// A prayer you overhear is true. The one exception is a wife who is plotting and guarded: she has heard your step, so she
// prays in the words they use at festivals. Nothing on screen points it out.

// `first` is what you hear at once, and `more` is what you hear if you stay.
export const PRAYERS = {
  plotOpen: () => ({
    first:
      "You’ve known me since I was small, so I won’t dress it up. Some people have asked me for something. They’re very polite about it, and they only ever come when he’s out on the river. I told them that I’d think about it, and that was true when I said it.",
    more: "If I say no, then I’ll have to tell him who they were, and he’ll want to know why I waited so long. I’d be glad if you sent him home kind. Or else make him so hard that I can stop minding. I can’t do this while he’s sometimes one and sometimes the other.",
  }),
  plotGuarded: () => ({
    first:
      "Hathor, lady of the sycamore, hear me for the sake of the pharaoh, the strong bull, beloved of Amun. May he live for ever, and may his enemies lie under his sandals. Give him a long reign and a quiet one.",
    more: "Give him sons, and give him victory over the nine bows, and let there be bread in the Two Lands for as long as he sits on the throne of Horus. I ask it as his loving wife.",
  }),
  child: ({ child, little, he, him, his }) => ({
    first: little
      ? `I’ve brought ${child}’s rattle again. I know that it makes a terrible noise, and that you’ve got enough of those in there already. It’s only that ${he} never would go to sleep without it, and I keep thinking that nobody will have told you.`
      : `I’ve brought ${child}’s cup again. I know that you’ve got cups there. It’s only that ${he} never would drink out of anybody else’s, and I keep thinking that somebody will have been too busy to notice.`,
    more: `I can say ${his} name in here. Out there they all look at the floor when I do it, and then I have to look after them. Tell ${him} that the ducks have come back, and that nobody has been given ${his} bed.`,
  }),
  due: () => ({
    first:
      "I think that it’s happened. I’ve counted the days four times, and it’s the same number every time. I haven’t told him yet, because he’d want to tell everybody, and if it comes to nothing I’d have to sit there while they were all kind to me.",
    more: "Let this one stay. I don’t mind what it is, and I don’t mind if it looks like his uncle. I’ll tell him when I’ve stopped being afraid, or when I can’t do up my belt, whichever comes first.",
  }),
  grudge: ({ why }) => ({
    first:
      "I was angry with him at supper, and I told him that I had a headache. It’s the third headache this month. He sent me the doctor, and the poor man looked in both my ears.",
    more: GRUDGE_PRAYERS[why] || GRUDGE_PRAYERS.any,
  }),
  home: ({ city, stopped }) => ({
    first: `The water will be going down at ${city} by now, and my mother will have all the mats out on the wall to dry. She does it every year, and every year she says that it’s the last time. I’d like to be there to hear her say it.`,
    more: stopped
      ? "I’m not going to ask him again. I’ve found out that it’s easier not to have asked. But if you’re passing that way, would you look in on them for me?"
      : "I know that he can’t leave whenever he likes. I only wish that he’d think of it by himself. If I ask, I’ll have to stand there and watch him count the days.",
  }),
  suspects: ({ name }) => ({
    first: `There’s something about ${name} that I don’t like, and I’ve nothing to show for it. It’s how he stops talking when I come into a room, and then begins again about the weather.`,
    more: "If I’m wrong about it, then don’t let me say it to my husband, because he’d believe me. That’s what frightens me. A man could lose his place because I slept badly.",
  }),
  longing: () => ({
    first:
      "The youngest can do up a sandal now. I watched it being done this morning, with the tongue sticking out, and I was so proud that I had to go and stand in the linen room.",
    more: "I’d like another, if you’ve one to spare. I haven’t said so to him. He’d say yes at once, to please me, and then I’d never know whether he’d wanted it as well.",
  }),
  warm: () => ({
    first:
      "Thank you for him. He came in last night with ink on his chin and fell asleep in the middle of telling me something, and I sat there for a long time wondering how it ended. I think that it was about a canal.",
    more: "He counts sacks in his sleep now. If there’s only a little to give out tonight, then let him have one night without any grain in it. I can wait. I’ve got everything else.",
  }),
  middling: () => ({
    first:
      "I’d like somebody to ask me something. It needn’t be important. They all tell me things, and then they bow, and I’ve worked out that nobody has asked me a question since the feast except for whether I’d finished with the plate.",
    more: "He used to. He’d come in and ask what I thought about some quarrel over a donkey, and he’d really wait for the answer. I’d give you a gold ring for one donkey.",
  }),
  cold: () => ({
    first:
      "I used to know his step from the far end of the passage, and I’d put my work down. Tonight I noticed that I’d stopped listening for it. I can’t even tell you when it was.",
    more: "I’m not unhappy about it, and I think that’s what frightened me. If he’s going to come back to me at all, then let it be soon, while I’d still be glad.",
  }),
};

const GRUDGE_PRAYERS = {
  mercy:
    "He used to come home sick when he’d had to have somebody beaten. I don’t want him to be sick. I’d only like to know that he still could be.",
  bread:
    "There was a girl at the kitchen door this morning with a bowl, and she’d been told to say that it was for a dog. I gave her the bowl off my own table. I’d like him to have been the one who opened that door.",
  gods: "You’ll have noticed that I’ve been bringing you more than I used to. It’s to make up for him. I’d thought that perhaps you wouldn’t look too closely at who it came from.",
  truth:
    "Somebody asked me whether it was true, what he’d said, and I told them that I didn’t know. I did know. So now there are two of us.",
  justice:
    "They think that he was fair about it, or they say so. I’d like him to have to sit on the floor of that hall once, on the side where the other people sit.",
  wealth:
    "I don’t need the gold. I’d only like him to have thought about who’d have to go without it, before it was spent and not after.",
  soldiers:
    "The guards here have brothers, and I’ve seen how they stand since it happened. He thinks that they’re standing straight.",
  kin: "He’s careful with strangers. I’ve watched him do it, and he’s good at it. I’d like him to be as careful with the people who eat at his own table.",
  any: "He doesn’t have to be right every time. I’d like him to ask himself about it once, when there’s nobody there to agree with him.",
};

// When she catches you listening.
export const CAUGHT = {
  warm: "Is there somebody out there? Oh, it’s you. How long have you been standing on that step? No, don’t tell me, because I’d have to remember everything I said. Come in, you’re letting the cold in.",
  polite:
    "I can see your feet under the door. That was for her, you know, and not for you. I’d have told you in my own time, and I might have made it sound better. Come in, since you’re here.",
  cold: "So now you listen at doors. You could have asked me, any evening this year, and I’d have told you to your face. Well, come in. The whole passage doesn’t have to hear the rest.",
};

export const WHAT_IT_COST = {
  t: "I’m sorry. I ought to have knocked.",
  text: "Yes, you ought to have. I’m not very angry. It’s only that it’s the one place where I don’t have to think about how a thing sounds.",
};

// She has let you in, and the evening goes on. Said between one subject and the next.
export const GOES_ON = {
  warm: [
    "Have some of the figs. They’re from the tree by the pool, and I’ve been told not to eat them all myself. What else have you been keeping for me?",
    "You’ve stopped looking at the door. That’s usually when I start to believe that you’re staying. Go on, then.",
  ],
  polite: [
    "They’ll be wondering where you are. Let them. Was there something else?",
    "I’d thought that you’d be gone by now, so I haven’t got anything ready to say. You’ll have to choose.",
  ],
  cold: [
    "Was there anything else? I’m not hurrying you. I only like to know.",
    "I expect that you’re needed somewhere. You may as well say the rest of it first.",
  ],
};

export const LATE = {
  warm: "It’s late, and one of us has to get up and be the pharaoh. Look at that lamp, it’s nearly dry.",
  polite:
    "It’s late. I’m glad that you came, and I’m going to say so now, because I might not think of it tomorrow.",
  cold: "It’s late, and the maids are asleep on their feet out there. We ought to let them go to bed.",
};

// ---- What she makes of how you rule

export const RULING = {
  open: "Do you want to know, or do you want to be told that it was all right? Because everybody’s talking about it, from the gate to the kitchens. They’re saying that {deed}. {why}",
  hidden: "I’m sure that you did whatever you thought was best. I don’t hear very much about it in here.",
  hiddenMore:
    "No, it isn’t. I thought that you’d take the first answer, because you generally do. They’re saying that {deed}. {why}",
  stillHidden: "It’s the answer that I’ve got. Would you like some more of the wine?",
  praise:
    "I’ll tell you what I heard, and I didn’t go looking for it. They’re saying that {deed}. The woman who does the linen told me, and she said it as if she’d done it herself. I was proud, and I didn’t know where to put my face.",
  hungry:
    "I’m not going to tell you how to count sacks. But the cook has started cutting the loaves thinner, and she hopes that I haven’t noticed, and I hope that she doesn’t know I have. If it’s like that in this house, I don’t like to think about the others.",
  well: "It’s quiet, and I mean that kindly. There’s bread, and nobody’s been to cry in my doorway since the new moon. I’ve noticed that you never ask me about it when it’s going well. You might enjoy it more if you did.",
};

export const WHY_SHE_MINDS = {
  mercy:
    "It frightened me. It wasn’t only that it was done. You came to supper afterwards and you were hungry.",
  bread:
    "I’ve never been hungry in my life, so I’ve no right to talk. But I can hear them at the gate from here, and you can’t from the hall.",
  gods: "I have to go in there every evening and look at her. What would you like me to say to her about it?",
  truth:
    "I wouldn’t mind it so much if you’d told me first. I was asked about it in front of people, and I had to find a face to put on.",
  justice:
    "I kept thinking about the other side of it. Somebody went home that night and had to tell a whole family what you’d decided.",
  wealth:
    "I know what it cost. I also know what the roof of the weavers’ house looks like, because I walked past it.",
  soldiers:
    "Some of those men have stood outside this door every night for years. They wouldn’t say a word to me about it, and I noticed that they didn’t.",
  kin: "It’s this family that has to live with it. You’ve only got to rule over it.",
  any: "I turned it over for days, and I couldn’t find the side of it that you must have been looking at.",
};

export const ANSWERS = {
  sorry: {
    t: "I was wrong about it. I knew it by the evening.",
    good: "Then why didn’t you say so by the evening? No, I’m not cross now. I don’t need you never to be wrong. I only can’t bear it when we’re both sitting here knowing it, and neither of us says anything.",
    bad: "You may be sorry, but that doesn’t mend anything. I’d rather that you’d had a reason. I could have argued with a reason.",
  },
  reason: {
    t: "Let me tell you what the other choices were.",
    good: "I didn’t know about that part. Nobody told me, and I didn’t ask, so that’s as much my fault as theirs. I still don’t like it. But I can see you standing there and having to pick one, and I couldn’t see that before.",
    bad: "That’s a very good answer, and I expect that the vizier liked it too. I wasn’t asking you what it was for. I was asking whether it kept you awake.",
  },
  gods: {
    t: "I’ve been afraid to ask the gods about it.",
    good: "Then we’ll go in and ask together, and I’ll do the talking, because she’s used to me. I’d thought that you didn’t mind what they thought. I’m so glad that you’re afraid.",
    bad: "They’re not the ones who have to be asked. You could begin with the people it happened to, since they live a good deal nearer.",
  },
  promise: {
    t: "I’ll do better. Ask me again in three months.",
    text: "I will, you know. I’ll tie a knot in my belt so that I don’t forget. All right. I’d rather have that than a clever answer.",
  },
  mine: {
    t: "That’s for me to judge.",
    text: "Yes. I thought that we’d get to that. I’ll go back to telling you that the figs are good this year.",
  },
};

export const PROMISE = {
  kept: "It’s been three months, and I’ve untied the knot in my belt. I’ve been listening to what they say about you in the kitchens, because they’re harder to please than I am, and there hasn’t been anything. You did what you told me you’d do. I wanted you to know that somebody was counting.",
  broken:
    "I said that I’d ask you again in three months, so I’m asking. You told me that you’d do better. And now they’re saying that {deed}. I’d believed you, you see. I’d gone about being pleased for weeks.",
  forgets: "I’d forgotten that I’d said it.",
  forgetsText:
    "I hadn’t. I think I’d rather you’d remembered and done it anyway, because then I’d have had something to be angry with.",
  again: "You’re right, and I’m ashamed of it.",
  againText: "Good. No, I don’t mean good. I mean that I can sit in the same room with ashamed. Come here.",
  thanks: "I did it so that you’d be pleased with me.",
  thanksText: "That’s a terrible reason to rule a country well, and I’m very happy with it.",
};

// ---- Dreams. What they mean comes from the dream book of the time: a mirror means a second wife, a big cat a big harvest,
// a deep well prison, a burning bed that your wife goes, a window that a god hears you, and your own death a long life.

export const HER_DREAMS = [
  {
    key: "mirror",
    text: "I dreamt that I was looking in that mirror over there, and it was my own face, only it wasn’t quite looking at me. I went and asked the woman who knows the book, and I wish I hadn’t. She says that when a man dreams it, it means another wife. She didn’t know what it meant if it’s the wife who has the dream. She went rather red.",
    opts: [
      {
        t: "There’s nobody else, and there won’t be.",
        warm: 1,
        L: 3,
        text: "You needn’t have said it so loudly, but I’m glad that you did. The girl outside will tell everybody by the morning. I’m going to have the mirror turned to the wall for a day or two all the same.",
      },
      {
        t: "Perhaps the mirror wants polishing.",
        text: "Perhaps it does. You do know that you haven’t answered me? I’ll have it polished, and then I’ll look again.",
      },
      {
        t: "A pharaoh may have as many wives as he likes.",
        L: -7,
        warm: -2,
        text: "I know what a pharaoh may do. I was telling you about a dream.",
      },
    ],
  },
  {
    key: "window",
    text: "I dreamt that I was leaning out of that window, the high one, which I couldn’t reach if I stood on the bed. I could see all the way down to the sea, and somebody was calling out, and I called back. The book says that’s one of the best there is. It means that a god has heard you. I’ve been trying all day to remember what it was that I’d asked for.",
    opts: [
      {
        t: "What would you like it to have been?",
        warm: 1,
        L: 2,
        text: "I’d like it to have been this, I think. You, sitting on that uncomfortable stool and asking me something. It isn’t much to climb out of a window for, is it? But I’d call back for it.",
      },
      {
        t: "Which god was it?",
        text: "It didn’t say. I’d hoped for Hathor, since she’s the one I’ve been talking to. It would be awkward if it was one of the others, and he’d been listening in.",
      },
    ],
  },
  {
    key: "fire",
    text: "I didn’t want to tell you this one. I dreamt that your bed was on fire, and you were asleep in it, and I stood there and couldn’t think of the word for water. The book says that it’s bad. It says that the man will drive his wife away. I don’t feel driven away. But then I thought, would I notice?",
    opts: [
      {
        t: "Tell me if I ever begin to.",
        warm: 1,
        L: 4,
        text: "I will. I’ll say the word for water, and you’ll know what it means. I’ve remembered it now. Isn’t that strange? It’s been gone since the morning.",
      },
      {
        t: "It’s only a dream, and it was only a bed.",
        text: "That’s what I told myself. I’ve had them put a jar of water next to yours, though, so if you fall over it in the night you’ll know who to blame.",
      },
      {
        t: "Then I’ll sleep somewhere else.",
        L: -3,
        text: "That wasn’t what I was asking for. I think that it was rather the opposite.",
      },
    ],
  },
];

export const YOUR_DREAMS = [
  {
    t: "I was looking down into a deep well.",
    text: "Oh, I don’t like that one. The book says it’s prison. But I don’t see who’d put you in prison, unless it’s this palace, and you’ve been in that since you were seven. Could you see the water, or was it too dark? Because my grandmother always said that it only counts if you couldn’t see the water.",
    after: [
      {
        t: "It was too dark to see.",
        text: "Then come out into the garden with me tomorrow, before the hall opens. It isn’t much of a cure, but I’ve noticed that you never dream about wells when you’ve had some air.",
        L: 2,
        warm: 1,
      },
      {
        t: "I could see my own face in it.",
        text: "Then it’s all right. Then it’s only you down there, and you’ve got out of worse things than yourself.",
      },
    ],
  },
  {
    t: "There was a cat, as big as a donkey.",
    text: "That’s a good one! That’s a big harvest, everybody knows that. What was it doing? Was it pleased with you? I’d tell the farmers about it, if I were you. I don’t say that it’s true, but they’d work as if it was.",
    after: [
      {
        t: "It was sitting on the vizier.",
        text: "And did he mind? No, don’t tell me what the book says about that. I want to think that it hasn’t got a page for it.",
        L: 2,
        warm: 1,
      },
      {
        t: "It was only looking at me.",
        text: "They do that. I expect that it was waiting for you to say something sensible, the same as the rest of us.",
      },
    ],
  },
  {
    t: "I dreamt that I was dead.",
    text: "Come here. No, it’s good, it’s one of the good ones. It means that you’ll have a long life. I know that it doesn’t feel like that when you wake up. Was I there?",
    after: [
      {
        t: "You were holding my hand.",
        text: "Then I’d got there in time. That’s all I wanted to know. If I’m ever late, you’re to wait for me, and I don’t care who’s holding the scales.",
        L: 5,
        warm: 2,
      },
      {
        t: "I couldn’t find you.",
        text: "Then I was looking for you somewhere else, that’s all it was. You know what I’m like in a crowd. I’d have found you.",
        L: 3,
        warm: 1,
      },
    ],
  },
];

// ---- Her family, in the city she came from

export const HOME = {
  ask: "My cousin wrote to me from {city}. The wall by the well has fallen down again, and my mother has told everybody that it’s going to be mended because her daughter’s married to the pharaoh. And my father’s knees are bad, and he says that they’re not. I’d love to go home and see for myself. I was only thinking about it. You needn’t look like that.",
  go: "Then we’ll go to {city}, you and I, before the year’s out.",
  goText:
    "Do you mean it? I’m going to write to them tonight, so if you didn’t mean it, you’ll have to say so before the boy leaves. They’ll kill the goose. She’s been saving that goose for nothing in particular since I got married.",
  wall: "I’ll have the wall mended.",
  wallSub: "Costs 2 stone",
  wallText:
    "She’ll be unbearable about it. She’ll stand next to it and wait for people to come past. Thank you. It isn’t the same as going, and I think that you know that, but it’s kind.",
  no: "I can’t leave the palace for that. Not this year.",
  noText:
    "No, I know. There’s always something, isn’t there? I’ll write and tell them about the knees. I mean, I’ll ask.",
  stops: "No, that’s all right. I shan’t bring it up again. Tell me about something else.",
  went: "I keep thinking about {city}. My mother gave you the good chair, and you didn’t know that it’s got a short leg, and you sat there being pharaoh and tipping. They’ve talked about nothing else since. There’s only one thing. My uncle has written, and he’d like to know whether there’s some work at court for his son. I did tell you that this would happen.",
  post: "Find the boy something to do.",
  postText:
    "He can’t spell and he’s very willing. The governors will say that it’s because he’s my cousin, and they’ll be quite right. My mother will never speak ill of you again, and I want you to understand how rare that is.",
  noPost: "I can’t give out posts to cousins.",
  noPostText:
    "No, you can’t, and I’ll tell him that. I’ll be honest with you, I’m a little relieved. He put a goat on the roof once and then he couldn’t get it down.",
  forgot:
    "I had a letter from {city}. They had the goose ready, and they waited until the end of the harvest, and then they ate it. My mother says to tell you that it was very good, and that they quite understand. I’d told them that you’d promised. I wish that I hadn’t told them.",
  sorry: "I’m sorry. I ought to have made the time.",
  sorryText:
    "Yes. I don’t think that I’ll ask again for a while. It’s not to punish you. I just can’t keep unpacking the same box.",
  busy: "The country had to come first.",
  busyText:
    "It generally does. I’d only like to come second now and then, and I seem to be somewhere after the canals.",
};

// ---- Who she thinks is dangerous. She may be right, or mistaken, or saying it for a reason of her own. She sounds the same.

export const WARNING = {
  priest: {
    text: "I don’t trust {name}. I know that he says all the right things. But he asked me the other day how you’ve been sleeping, and he didn’t ask it like somebody who hoped that you slept well.",
    why: "It isn’t only that. He’s started sending me presents. They’re small ones, and he never mentions them. I’ve never known a priest give anything away without mentioning it.",
  },
  general: {
    text: "Have you noticed how {name} counts the people in a room when he comes into it? I know that soldiers do it. But he did it at our own supper, and he counted the doors as well.",
    why: "I asked him about it, as a joke, and he laughed a little too late. Perhaps it’s nothing. I’ve been wrong about soldiers before. I thought that your father’s commander was going to murder us all, and he was only shy.",
  },
  governor: {
    text: "I’d be careful of {name}, if I were you. His wife was wearing a collar at the feast that was better than mine. I don’t mind that at all. But I know what you pay him.",
    why: "I asked her where it came from, and she said that it was her grandmother’s, and then I heard her tell somebody else that it was new. It may be that she’s only vain. But one of those two things isn’t true.",
  },
  eyes: {
    text: "I know that you’re fond of {name}, and so I’ve been putting off saying this. A man who listens at doors for you will listen at yours too. I’ve seen him in my passage twice this month, and nobody had sent him.",
    why: "He said that he was looking for the cat. I’d think about how much you hear that comes only from him. If he told you something about me, for instance, whom would you ask?",
  },
  ask: "What makes you say so?",
  watch: "I’ll have him followed.",
  watchText:
    "Then do it quietly. If I’m wrong about him, I’d never forgive myself, and he’d never forgive me either.",
  trust: "I’d trust him with my life.",
  trustText:
    "I know that you would. That’s why I said it to you and not to somebody else. I’ve told you now, and I’ll leave it alone.",
  thanks: "I’ll keep my eyes open. Thank you for telling me.",
  thanksText:
    "I feel better for having said it. I may be imagining it all. There’s not much to do in here in the evenings except to think about people.",
};

// ---- When you'd like to stay

export const STAY = {
  ask: "Send the maids away.",
  yes: "The maids? What would we want to do that for? They were just going to do my hair. ... You’ve gone pink. You’ve ruled this whole country since you got up this morning, and you’ve gone pink. Say something nice to me first, and I’ll think about it.",
  lines: [
    {
      t: "I’ve thought about you all day. I agreed to a canal, and I couldn’t tell you where it is.",
      text: "Then there’s going to be a very surprised farmer somewhere. I hope that he’s pleased with it. Go on, tell them that they can go to bed, all of them. And shut the door properly this time. It sticks.",
    },
    {
      t: "That lamp has been on your side all evening. I’m jealous of it.",
      text: "Did you think of that by yourself, or did you get it from one of those poems? I don’t mind which. I’d like to hear it again with the door shut. Go home, girls. Yes, now. You can fold those tomorrow.",
    },
    {
      t: "The pharaoh commands it.",
      wrong: true,
      text: "Does he? Then he’d better go and find somebody whom he can command. I was expecting my husband.",
    },
  ],
  light: "Put out the lamp.",
  dark: "You’ve got cold feet. I’d have thought that a god’s would be warm.",
  goodnight: "Good night.",
};

// Why not tonight. Each one is a real reason, and most of them can be mended.
export const NOT_TONIGHT = {
  grief:
    "No. Not yet. I’d only be somewhere else. But don’t go. Could you just sit there, on that side, until I’m asleep? You don’t have to say anything.",
  due: "Not tonight. I’m so tired lately, and I couldn’t tell you why. It’s nothing. I’ll tell you if it’s something. You could rub my feet, if you’re looking for something to do.",
  grudge:
    "No. You can’t come in here and be charming, when I’ve been angry with you since the beginning of the month. You could ask me what it’s about. I’d tell you, if you asked me properly and then listened to it.",
  cold: "I don’t think so. We’re very polite to each other, you and I, and I wouldn’t like to spoil it. Come again and talk to me. Come twice. I’m not saying it to be unkind.",
  quick:
    "You’ve been in here for about as long as it takes to eat a fig. Sit down. Talk to me. I’m not a door that you knock on.",
  stay: "I’ll sit with you.",
  go: "Then I’ll say good night.",
};

// ---- If there's a child

export const NEWS = {
  text: "Sit down a moment, and don’t call anybody. I’ve been keeping something from you, and I’m not sorry, because I wanted to be certain first. There’s going to be a child. I’ve known for a while. I’ve been going about with it like somebody who’s got a honey cake up her sleeve.",
  joy: "Come here. Are you well?",
  joyText:
    "I’m well, and I’m sick every morning, and I cried at a duck. You’re not to tell the whole court yet. You may tell one person. I know that it’ll be the vizier, and that he’ll write it down.",
  afraid: "I’m afraid for you.",
  afraidText:
    "So am I. I’ve got Taweret by the bed, and Bes on the headrest, and the doctor wants to do something with two bags of grain. We’ll be afraid together, and then we’ll forget to be, and then it’ll be here.",
  which: "Is it a boy or a girl?",
  whichText:
    "How would I know? It hasn’t said. The doctor thinks that he can find out, and it’s got something to do with barley. I told him that I’d do it, but that he wasn’t to stand there while I did.",
};

export const GRAIN = {
  text: "I’ve finished the test, Pharaoh, and I’ve done it by the old books. She’s wetted two bags every day with her own water, one of barley and one of emmer wheat, with dates and sand mixed in. If neither of them had grown, there’d be no child. {sign}",
  boy: "They’ve both come up, so there’s certainly a child. And the barley was up two days before the emmer, which means that it will be a boy.",
  girl: "They’ve both come up, so there’s certainly a child. And the emmer was up two days before the barley, which means that it will be a girl.",
  sure: "How sure are you?",
  sureText:
    "About the child, Pharaoh, I’m sure enough to have told the midwife. About whether it’s a boy or a girl, the books are quite certain. I’ve kept a list of my own, and I’ve been right about as often as not. I haven’t liked to mention that to the books.",
  why: "Why should barley know?",
  whyText:
    "I’ve wondered about that, Pharaoh. My teacher said that whatever makes a child grow will make other things grow as well, and I’ve always thought that sensible. He said that barley was for boys because the word for it is a manly sort of word. I thought that part rather less sensible, but he was holding a stick.",
  thanks: "Thank you. You may keep the barley.",
  wrong:
    "I’ve come about the grain, Pharaoh. I told you that it would be {said}, and I’ve now met the child, and I see that it isn’t. I’ve been over it with my assistant, and we think that somebody must have moved the bags. I’d like you to know that I was right about there being a child.",
  wrongAnswer: "You were right about the part that mattered.",
  wrongText:
    "That’s generous of you, Pharaoh. I’ve written it on my list, and I’ve been very honest about it. That makes eleven of each.",
};
