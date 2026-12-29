// Names, and everything that is said about who is related to whom.

// For relatives who never come to court. Real names of the time, and nobody's at court or in the cities.
export const FAMILY_NAMES = {
  men: [
    ...[
      "Ameneminet",
      "Basa",
      "Besa",
      "Djedhor",
      "Djedmut",
      "Esamun",
      "Hapuseneb",
      "Harnakht",
      "Hednakht",
      "Anhurkhawy",
    ],
    ...[
      "Inherkau",
      "Amenwah",
      "Kaemwaset",
      "Kenna",
      "Khabekhnet",
      "Khonsumes",
      "Maanakhtuf",
      "Montuhotep",
      "Nakhy",
    ],
    ...[
      "Nebnefer",
      "Neferabu",
      "Neferhotep",
      "Pakhary",
      "Penamun",
      "Pennesut",
      "Qenherkhepshef",
      "Ramery",
      "Roma",
    ],
    ...["Sankhptah", "Simut", "Tjanuny", "Wesersatet", "Pashedu", "Amenakht", "Penniut", "Kasa", "Huynefer"],
  ],
  women: [
    ...[
      "Asetnofret",
      "Henuttawy",
      "Nodjmet",
      "Isetemkheb",
      "Tayuheret",
      "Nesikhonsu",
      "Baketwernel",
      "Gautseshen",
    ],
    ...[
      "Tentopet",
      "Mutnofret",
      "Iyneferty",
      "Naunakhte",
      "Webkhet",
      "Hunero",
      "Tuy",
      "Wabet",
      "Takhat",
      "Neferetiry",
    ],
    ...[
      "Sitre",
      "Meryetre",
      "Tjuyu",
      "Tanodjmet",
      "Henutmire",
      "Hatnofer",
      "Ruyu",
      "Mutemopet",
      "Tameket",
      "Werel",
    ],
    ...["Henutshenu", "Duatentopet", "Tameryt", "Baketamun", "Iset", "Beneret"],
  ],
};

// What somebody's father did. Written small, under his name.
export const TRADES = [
  "scribe of the granary",
  "keeper of the god’s geese",
  "boat captain",
  "chariot driver",
  "washer of the god’s linen",
  "scribe of the fields",
  "chief of the sandal makers",
  "doorkeeper of the temple",
  "keeper of cattle",
  "carpenter",
  "overseer of the vineyard",
  "captain of archers",
  "singer of Amun",
  "potter",
];

// How two relatives get on. `warm` ones stand by each other, and `cold` ones don't.
export const REASONS = {
  warm: [
    "They write to each other whenever a boat is going the right way.",
    "They grew up in the same house for some years, and each of them has named a child after the other.",
    "They share a tomb that isn’t finished yet, and they take turns to pay the painter.",
    "One of them once paid the other’s debts, and neither of them will say how much it was.",
  ],
  cold: [
    "They haven’t spoken since they divided their grandfather’s field, and one of them got the end with the well.",
    "One of them stood up in court against the other, over a donkey, and it was never forgiven.",
    "There was a quarrel at a burial about who should have paid for it, and they’ve not eaten together since.",
    "One of them asked the other for grain in a hungry year. He was told that there wasn’t any, and there was.",
  ],
};

export const RELATION = {
  brother: ["brother", "sister"],
  cousin: ["cousin", "cousin"],
  nephew: ["nephew", "niece"],
  uncle: ["uncle", "aunt"],
  inlaw: ["brother-in-law", "sister-in-law"],
  soninlaw: ["son-in-law", "daughter-in-law"],
  fatherinlaw: ["father-in-law", "mother-in-law"],
};

export const SCROLL = {
  title: "The scroll of families",
  open: "The scroll of families",
  ask: "Bring me the scroll of families.",
  askSub: "Who is related to whom",
  close: "Roll it up",
  groups: { palace: "The palace", court: "The court", cities: "The cities" },
  own: "This is your own house. Those with a face hold a place today, and the others are only written down.",
  taken: {
    street:
      "{name} was an orphan from the streets of Thebes, and is your child by a contract with two witnesses.",
    city: "{name} was born in the ruling house of {city}, and is your child by a contract with two witnesses.",
    boy: "{name} is the child of the pharaoh before you and his second wife, and is yours by a contract with two witnesses.",
    husband: "{name} was born to another woman, and is brought up in the palace as one of the family.",
  },
  nobody:
    "As far as anybody has written down, none of {name}’s family holds a place at court or leads a city.",
  gap: "There’s a space left beside {name}. The scribe has written in the margin: “He calls somebody in the letters his brother, but people say that of cousins and uncles too, and he didn’t like it when I asked.”",
  gapHer:
    "There’s a space left beside {name}. The scribe has written in the margin: “She calls somebody in the letters her brother, but people say that of cousins and uncles too, and she didn’t like it when I asked.”",
  find: "Have the scribes find out who it is",
  findCost: "Costs 1 gold. You’ll hear at the end of the season",
  finding: "The scribes are asking about {name}. They’ll tell you at the end of the season.",
  busy: "The scribes can look into this once they’re back from asking about {name}.",
};

export const NOTES = {
  written: "The scribes have written something new in the scroll of families.",
  mourning: {
    killed: "{other} has heard that you had {name}, {his} {relation}, put to death.",
    exile: "{other} has heard that you sent {name}, {his} {relation}, out of Egypt.",
    dismiss: "{other} has heard that you sent {name}, {his} {relation}, home from court.",
  },
  // When nobody at court knows that they are related.
  strange: {
    killed: "{other} is in mourning, and won’t say who has died.",
    exile: "{other} is angry about something, and says that it’s nothing.",
    dismiss: "{other} has been short with your messengers, and nobody knows why.",
  },
  glad: "{other} has heard what became of {name}, {his} {relation}, and doesn’t seem sorry.",
  raised: "{other} is pleased that {name}, {his} {relation}, has a place at court.",
};

export const CANDIDATE = {
  ask: "Do you have family in my service?",
  none: "No, Pharaoh. My people have always stayed where they were born, and I’m the first of them to come this far. My mother asked me to look at everything and tell her about it.",
  tells:
    "Yes, Pharaoh, and I’d rather that you heard it from me. {other}, {place}, is my {relation}. I haven’t asked for any help with this, but you’d be right to wonder about it.",
  hides:
    "Nobody that you’d have heard of, Pharaoh. I have some people here and there, as everybody does, and I call most of them my brother, but I don’t see them very often.",
};

export const FOUND = {
  tells:
    "You asked us to find out about {one}, Pharaoh, and we’ve found it, in the old tax lists of all places. {other}, {place}, is {his} {relation}. {how} {why} I’ve written it in where the space was.",
  asks: [
    {
      t: "Does {one} know that you’ve been asking?",
      text: "I’m afraid so, Pharaoh. We were careful, but we had to knock on a good many doors, and people who’ve been asked about their neighbours like to tell them so. Nobody has said anything to me about it yet.",
    },
    {
      t: "Why was it never written down?",
      text: "People aren’t asked about their families when they come here, Pharaoh, only about their work. And everybody calls everybody his brother. I’ve seen it written of a cousin, and of an uncle, and once of a man who had only sold the other one a boat.",
    },
  ],
  thanks: "Good work. Leave it where I can read it.",
  thanksAnswer:
    "It’s in the scroll now, Pharaoh, and it’ll stay there. Whoever comes after us will be able to see at a glance what took us a season.",
};

// Talking to somebody at court about a relative. The keys are the ends of the sliders.
export const TALK = {
  ask: "{other} is your {relation}.",
  askSecret: "You never told me that {other} is your {relation}.",
  secret: {
    any: "No, I didn’t, Pharaoh, and I ought to have done. {how} When I came here I was asked about my work, and nobody asked me about my family, and by the time that I thought of saying it, it would have looked as if I’d been hiding it.",
    open: "Haven’t I said so? I was certain that I’d told somebody, Pharaoh, because I tell everybody everything. {how} I’m sorry that you had to hear it from a scribe.",
    guarded:
      "I’d like to know who has been asking about me, Pharaoh. It’s true, and I didn’t mention it, because I thought that people here would make more of it than there is. I see that they have.",
    timid:
      "I was afraid of what you’d think, Pharaoh. {how} I meant to tell you in the first month, and then I meant to tell you in the second, and after that I began to hope that nobody would ever find out.",
    brave:
      "No, I didn’t, and I’ll tell you why, Pharaoh. I wanted to be judged by what I do. {how} I’d do the same again, but I won’t deny it now that you’ve asked me.",
  },
  known: {
    any: "Yes, Pharaoh, that’s right. {how} I don’t suppose that it’s any secret, because the scribes have it written down.",
    guarded:
      "Yes, Pharaoh. I wasn’t aware that you took an interest in my family. May I ask what has brought it up?",
    open: "Yes, Pharaoh, and I could tell you stories about it until the lamps go out. {how} We used to be put in the same bath.",
  },
  letters: "What do you write to each other about?",
  warm: "We write about our children, for the most part, Pharaoh, and about who has died, and what the river is doing. {why} I’d show you the letters, if you could read the handwriting.",
  plotting:
    "It’s only family matters, Pharaoh. There’s nothing in them that would interest you. In fact I burnt the last few, because we had mice in the box.",
  cold: "We don’t, Pharaoh. {why} If I want to know how things are over there, I ask the boatmen, like everybody else.",
  // Decisions.
  praise: "Write and say that you’re well treated here.",
  praiseSub: "What gets written depends on what {name} thinks of you",
  praiseAnswer:
    "I’ll write tonight, Pharaoh. I expect that {other} will believe it more from me than from one of your heralds.",
  praiseCool: "If you wish it, Pharaoh. I’ll write that you asked me to say so.",
  peace: "Make peace with each other. I’ll pay for the feast.",
  peaceSub: "Costs 2 gold",
  peaceAnswer:
    "You’d do that, Pharaoh? I don’t know if {other} will come. But if it’s your table, then neither of us has to be the one who asked first, and I think that may be all that we were waiting for.",
  forbid: "From now on, you’ll write no letters without showing them to me.",
  forbidAnswer:
    "As you wish, Pharaoh. I’ll bring them here before they’re sealed. I hope that you’ll be patient with the parts about my teeth.",
  watched: "I only wanted you to know that I know.",
  watchedAnswer:
    "Then I know it, Pharaoh. I’ll remember that you read what your scribes write. I don’t believe that your father always did.",
};

export const LATER = {
  praiseWarm: {
    text: "I’ve had an answer from {other}, Pharaoh, and I thought that you’d like to hear a piece of it. It says that people there had been told that you never listen to anybody, and that it was good to have it from somebody who sits in the room. It was read out at supper.",
    asks: [
      {
        t: "Who had told them that I don’t listen?",
        text: "The letter doesn’t say who it was, Pharaoh, only that it was somebody who came through on a boat and ate a great deal. I could ask, but I think that you’d get a better answer if you went there and were seen to listen.",
      },
    ],
    gift: "Send something to {other} from me.",
    giftSub: "Costs 1 gold",
    giftAnswer:
      "I’ll put it on the next boat, Pharaoh, and I’ll say that you thought of it by yourself, because you did.",
    end: "I’m glad to hear it.",
    endAnswer:
      "So am I, Pharaoh. I hadn’t written for too long, and it was you who made me sit down and do it.",
  },
  praiseCold: {
    text: "You ought to see this, my lord. {name} wrote to {other}, as you asked. It says that you’re a good master, and that you told {him} to say so, and that it would be wise not to answer. The boatman had been given a copy too, and he’s been reading it aloud on the quay.",
    asks: [
      {
        t: "Did {he} mean it as a joke?",
        text: "I’ve read it four times to decide that, my lord. If it’s a joke, then it’s the kind that people make when they’d like to say something else and don’t dare. I’d ask what it is that {he}’d like to say.",
      },
    ],
    laugh: "Then let them laugh. It’s true that I asked for it.",
    laughAnswer:
      "That’s generous, my lord. I’ll let it be known that you laughed as well, and then there’ll be nothing left in it for anybody to read aloud.",
    angry: "Tell {him} that I’ve read it.",
    angryAnswer:
      "I’ll tell {him}, my lord. I don’t think that there’ll be any more letters for a while, or none that we’ll see.",
  },
  peace: {
    text: "We had the feast, Pharaoh. For the first hour nobody said anything except to the musicians. Then {other} asked me whether the old well still had a crack in it, and I said that it had, and we both began to laugh, and I couldn’t tell you why. We’re going to mend it together.",
    asks: [
      {
        t: "Which of you was in the wrong?",
        text: "I’d have told you without stopping to think, a month ago, Pharaoh. Now I’m not certain, and I find that I don’t want to look into it.",
      },
    ],
    end: "May it hold.",
    endAnswer:
      "It may not, Pharaoh, because we’re a bad-tempered family. But if it breaks now, at least it’ll be about something new.",
  },
  hidden: {
    text: "{name} has been showing you {his} letters, my lord, as you ordered. But my people have found some that you weren’t shown. They went to {other} inside a jar of dried fish. I’ve got one of them here, and I haven’t opened it.",
    open: "Open it.",
    plot: "It asks how many men could be spared, my lord, and by what month, and it says to burn this one like the others. There’s no name on it. I don’t think that it needs one.",
    harmless:
      "It’s about a daughter, my lord. She wants to marry somebody whom nobody likes, and {name} is asking what to do about it. At the end it says that it’s hard to write about such things when somebody else is going to read them.",
    return: "Give it back to {him}, and say that I didn’t read it.",
    returnAnswer:
      "I’ll do it myself, my lord. I’m not sure whether that was wise or not, but I’d have liked to see the look on {his} face when {he} hears it.",
    sorry: "Then I won’t ask to see any more of them.",
    sorryAnswer:
      "I’ll pass that on, my lord. It’ll be a relief to me too, because I was the one who had to read about the teeth.",
    enough: "I’ve seen enough. I know what this is.",
    enoughAnswer:
      "Then I’ll have the house watched from today, my lord, front and back, and you can decide when we go in. They’ve no idea that this one never arrived.",
  },
  body: {
    text: "I haven’t come about the taxes or the river, Pharaoh. {name} was my {relation}. {told} I know what was said about {himB}, and I haven’t come to argue about it. But nobody has been allowed to bury {himB}, and without a burial there’s nothing left of a person anywhere. I’d like to take {himB} home.",
    toldKnown: "You’ll have seen it in your scribes’ scroll.",
    toldHidden: "I don’t think that anybody here knew it, and I’m not certain that I was wise to tell you.",
    asks: [
      {
        t: "Do you believe that {heB} deserved it?",
        text: "I believe that you’d thought about it, Pharaoh, or I hope so. I knew somebody who taught me to swim, and you knew somebody else, and I expect that both of them were real. It doesn’t change what I’m asking you for.",
      },
    ],
    give: "Take {himB} home, and bury {himB} as you’d bury anybody.",
    giveAnswer:
      "Thank you, Pharaoh. I’ll do it quietly. I’ll never be able to like what you did, but I’ll be able to say that you let us have {himB} back, and people will ask me that before they ask me anything else.",
    quiet: "Take {himB}, but nobody carves {hisB} name on anything.",
    quietAnswer:
      "Then we’ll know the place, and nobody else will. I’ll take that, Pharaoh, because it’s more than I had when I came in. I won’t pretend that it’s enough.",
    refuse: "No. {HeB} stays where {heB} is.",
    refuseAnswer:
      "Then I’ve had my answer, Pharaoh, and so have the people who are waiting for me at the quay. I’ll have to tell them something.",
  },
};

// When the spymaster is related to the one he is asked to watch.
export const SPY = {
  honest:
    "Before I tell you what I found, Pharaoh, you ought to know that {name} is my {relation}, because you’d be right to ask why I hadn’t said so. I followed {him} all the same. I’m sorry to have to bring you this. ",
  covers:
    "I put my best man outside that house for nine nights, Pharaoh, and there’s nothing in it. {name} eats {his} supper and goes to bed. If I were you I’d let {him} alone, and I’d have us look at one of the others.",
};
