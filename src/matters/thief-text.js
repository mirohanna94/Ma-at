// Everything said about a theft from the stores. How it should sound is in ideas/how-people-speak/README.md.

// `much` is what goes missing, and `sign` is what the neighbours have noticed.
export const GOODS = [
  {
    goods: "bread",
    food: 1,
    store: "the bakery",
    much: "a basket of bread every week",
    sign: "the dogs of the quarter follow {him:accused} home",
  },
  {
    goods: "beer",
    food: 1,
    store: "the brewery",
    much: "a jar of beer every night",
    sign: "there’s singing from {his:accused} house on days when there’s no feast",
  },
  {
    goods: "linen",
    store: "the weaving room",
    much: "a good sheet every week",
    sign: "{his:accused} donkey has been seen with a better cloth on its back than I have on mine",
  },
  {
    goods: "honey",
    food: 1,
    store: "the honey store",
    much: "a pot of honey every month",
    sign: "the bees come after {him:accused} as though {he:accused} were a tree in flower",
  },
  {
    goods: "lamp oil",
    store: "the lamp room",
    much: "a jug of oil every week",
    sign: "{his:accused} house is lit until morning, when mine has been dark since supper",
  },
  {
    goods: "copper",
    store: "the workshop",
    much: "a chisel’s weight of copper every week",
    sign: "{his:accused} neighbours hear hammering at night, and {he:accused}’s no smith",
  },
  {
    goods: "goose fat",
    food: 1,
    store: "the kitchen",
    much: "a jar of goose fat every week",
    sign: "you can smell {his:accused} cooking from the far end of the street",
  },
  {
    goods: "salt fish",
    food: 1,
    store: "the smokehouse",
    much: "a basket of fish every week",
    sign: "every cat in the street sits down outside {his:accused} door at sunset and waits",
  },
  {
    goods: "papyrus",
    store: "the scribes’ room",
    much: "a clean roll every week",
    sign: "I was sold onions at the market that were wrapped in a sheet from my own shelf",
  },
  {
    goods: "incense",
    store: "the temple store",
    much: "a measure of incense every month",
    sign: "{his:accused} house smells like a shrine, and I’ve never known {him:accused} to be so devout",
  },
  {
    goods: "barley",
    food: 1,
    store: "the granary",
    much: "a sack of barley every month",
    sign: "{his:accused} chickens are so fat that they can hardly get out of the road",
  },
];

export const CALLERS = ["Keeps the stores", "Writes the store lists", "Holds the key at night"];
export const ACCUSED = ["Carries for the stores", "Sweeps the stores", "Fills the jars"];
export const FELLOWS = ["Loads the donkeys", "Carries water to the stores", "Seals the jars"];

// Who somebody hungry was taking it for: as the pharaoh or an official says it, in the thief's own words, and at the gate.
export const MOUTHS = [
  {
    kept: "{his:accused} mother",
    mine: "my mother, who hasn’t left her bed since the winter",
    atGate: "There’s an old woman at the gate who was carried here on a door by her neighbours",
  },
  {
    kept: "the five children in the next house",
    mine: "the five children in the house next to mine, whose father went to the quarries and didn’t come back",
    atGate: "There are five children at the gate, and the eldest can’t be more than nine",
  },
  {
    kept: "an old soldier",
    mine: "an old man in our street who left his leg in Kush, and who has nobody else",
    atGate: "There’s an old soldier at the gate with one leg, who must have been walking since before dawn",
  },
  {
    kept: "{his:accused} sister and her twins",
    mine: "my sister, who has had twins since her husband died",
    atGate: "There’s a woman at the gate with a child on each arm",
  },
];

// Why somebody would accuse another of a theft that never happened: as the accused tells it, and as the accuser owns up.
export const GRUDGES = [
  {
    tells:
      "{caller} has owed me two sacks of barley since the last flood. I waited until the harvest, and then I waited until after the harvest, and last week I told {him:caller} that I’d take it to the judges.",
    admits:
      "I owe {him:accused} two sacks of barley, my lord, and I haven’t got them. I lay awake thinking about it, and it came to me that if {accused} were sent away, nobody would ever ask me for them again.",
  },
  {
    tells:
      "This work was promised to {caller}’s son before it was given to me. I didn’t know that when I took it, and I’ve been made to know it every day since then.",
    admits:
      "That place was promised to my son, Pharaoh, and he sits at home with nothing to do while a stranger has it. I’ve watched {him:accused} do my son’s work badly for a year. I wanted it to be true, and by the end I think that I believed it.",
  },
  {
    tells:
      "{caller} sleeps on the nights when {he:caller} ought to be watching the door. I found {him:caller} asleep with the lamp burning beside the straw, and I said that I’d have to tell somebody. It seems that {he:caller} has told somebody first.",
    admits:
      "{He:accused} found me asleep at the door, my lord, with a lamp burning beside me. You could have had me beaten for it. I thought that nobody would listen to {him:accused} about the lamp once {he:accused} was known to be a thief.",
  },
  {
    tells:
      "{caller} asked for a marriage between our two houses, and I refused it. The neighbours made a song out of it, and I’m sorry about the song, but I still wouldn’t have agreed.",
    admits:
      "I asked for a marriage between our houses, and {he:accused} refused me where the whole street could hear. They still sing about it when I go for water. I wanted {him:accused} to know what it is to be talked about.",
  },
];

export const OPENING = [
  "I’ve kept the door of {store} since I was young, my lord, and I never had to come to you before this. {Much} goes out of it, and it goes on the days when {accused} is working. Besides that, {sign}. I’ve brought {him:accused} here with me so that you can look at {him:accused} yourself before you send {him:accused} away.",
  "I count the {goods} at every new moon, Pharaoh, and at every new moon there’s less of it than my list says there should be. It comes to {much}. Nobody is in there alone as often as {accused} is, and {sign}. I’d ask you to get rid of {him:accused} today, before the others learn that it can be done.",
  "It gives me no pleasure to say this, because I’ve eaten my bread beside {accused} for years. But we’re losing {much}, and if I keep quiet about it, then at the next count it will be my name that’s asked for. You should know as well that {sign}. What else am I to think?",
];

// Before you ask anything: what they do, for those who don't speak until they are spoken to.
export const SILENT = {
  stands: [
    "{He:accused} has listened to all of it without a word, my lord, and {he:accused} hasn’t once looked away from you. I can’t tell whether that’s pride or a clear heart. If you want an answer, I think you’ll have to put the question to {him:accused} yourself.",
  ],
  looksDown: [
    "{He:accused} hasn’t lifted {his:accused} eyes from the floor since {he:accused} came in, my lord, and {his:accused} hands are shaking. I’ve seen thieves stand like that, and I’ve seen honest people do it who had simply never been inside a palace. {He:accused} may answer if you ask {him:accused} gently.",
  ],
};

export const HEARD = {
  argues: {
    innocent: [
      "I’ve worked at {store} for nine years, and I’ve never taken so much as a handful home with me. Have it counted in front of you, my lord, and then ask each of us the same questions, because I’m not the only one who goes through that door.",
      "If {caller} has been saying this in the street, then I’m glad that {he:caller} has finally said it here, where I can answer it. I took nothing. I’ll swear to that by Amun and by your own life, and I’d like to hear {caller} swear to {his:caller} side of it too.",
    ],
    greedy: [
      "{caller} has wanted me gone since the day I came, and now {he:caller} has found a story to do it with. Before you ask what I carry home at night, my lord, you might ask what {he:caller} carries, because nobody ever has.",
    ],
    hungry: [
      "Yes, I took it, and I’d rather tell you so myself than have {caller} tell you for me. {Use}. I asked for help at the temple and I asked for it at {store}, and both times I was told to come back after the harvest, when it would have been too late to matter.",
    ],
  },
  stands: {
    innocent: [
      "I was waiting until {caller} had finished, because I was taught not to speak over anybody. I didn’t take it, my lord. I’ll swear to it at the temple if you send me there, and I’ll walk there today.",
    ],
    greedy: [
      "What would you like me to say, Pharaoh? If I tell you that I didn’t take it, {caller} will call me a liar, and if I say nothing, {he:caller} will tell you that I’m ashamed. I’d sooner that you went and looked than that you asked me.",
    ],
    hungry: [
      "I took it. {Use}. I won’t say that I’m sorry, because it would be a lie, and I’ve only ever done you the one wrong.",
    ],
  },
  babbles: {
    innocent: [
      "I didn’t, my lord, although I was in there on the evening that {caller} means, because I’d gone back for my sandals, and then I was afraid that somebody would ask why I was there, and so I went home the long way round. I can hear that it sounds worse now that I’ve said it. But I took nothing except the sandals, and those are mine.",
    ],
    greedy: [
      "It can’t have been me, my lord, because I was ill all that week, and my sister will tell you so. And in any case there was hardly any of it left by then. I mean that I’d heard there was hardly any left, since people talk about it all day and you can’t help hearing them.",
    ],
    hungry: [
      "Please don’t send soldiers to my house, my lord, because they’d be frightened, and they don’t know where it comes from. {Use}. I told them that it was given to me. I meant to put it all back after the harvest, and I’ve kept a count of it with knots in a string, so that I’d know how much I owed you.",
    ],
  },
  looksDown: {
    innocent: [
      "I don’t know how to answer, my lord, because nobody has ever accused me of anything before. I carry what I’m told to carry, and then I go home. If {caller} says that I did it, I don’t know what I could say that would make you believe me instead.",
    ],
    greedy: [
      "There may have been a little, once or twice, that didn’t go back to where it belonged. I’d never have called it {much}, though, and I don’t think that {caller} should have troubled you with it.",
    ],
    hungry: [
      "It was me, my lord. {Use}. I’d hoped to get through to the harvest without anybody having to know about it.",
    ],
  },
};

export const HOW = {
  greedy: [
    "I hid behind the big jars for two nights, until I couldn’t feel my own legs, and on the second night I saw {accused} come in with an empty basket and go out with a full one. I didn’t call out, because I was alone and it was dark, and I’m not as strong as I used to be.",
  ],
  hungry: [
    "I tie the door shut with a knot that my father taught me, and in the mornings I’ve been finding it tied by somebody who had tried hard to copy it. Only {accused} has ever watched me do it. I’ll say this much, whoever it is sweeps the floor before leaving.",
  ],
  framed: [
    "Everybody says so, my lord. If you walked down our street, you’d hear the same thing at every door. I can’t tell you that I saw it with my own eyes, but if it wasn’t {accused}, then who would you have me blame?",
  ],
  miscount: [
    "I know it from my list, which I’ve kept for eleven years without a mistake. The number that I’ve written down is larger than the number that’s on the shelves, and I can’t think of any way for that to happen unless somebody is helping it to.",
  ],
  spite: [
    "I know it from the way {he:accused} behaves when I come in, Pharaoh. An honest person would greet me, and {he:accused} turns {his:accused} face to the wall. If you had to work beside {him:accused} as I do, you’d have no doubt about it.",
  ],
  other: [
    "I saw somebody’s back going round the corner before sunrise with a load on it, and I called out {accused}’s name, and whoever it was began to run. I ask you, my lord, would {he:accused} have run if it had been somebody else?",
  ],
};

export const COUNT = {
  short: [
    "I had two scribes count it, my lord, and I kept them apart until they’d finished, and they both came to the same number. {caller} is right that there’s less of it than there should be, and by about as much as {he:caller} told you. What the count can’t tell us is whose hands it left in.",
  ],
  right: [
    "I had two scribes count it, my lord, and I kept them apart until they’d finished, and they both came to the same number. All of the {goods} is there. Nothing is missing from {store}, and from the dust on the jars I don’t believe that anything has been missing since the flood.",
  ],
};

export const PRESSED = {
  greedy: {
    brave: [
      "Then some of it’s gone, and I’m not the only person there who has two hands. You’ve counted what’s in {store}, my lord, but nobody has found any of it in my house. Until somebody does, all that you have against me is what {caller} thinks.",
    ],
    timid: [
      "I sold it, my lord. There’s a man with a boat who comes on the night before the market, and he pays well and doesn’t ask where anything is from. The first time, I was so frightened that I couldn’t eat for two days. After that it was easy, and I think that’s the part I’m ashamed of.",
    ],
  },
  hungry: [
    "Then you know about it, my lord, and I needn’t carry it any longer. {Use}. I only ever took from the back, where it was oldest, and I took as little as I thought we could manage on.",
  ],
  framed: [
    "I know that some of it’s gone, because I’m the one who first told {caller} about it, at the beginning of the season. {He:caller} thanked me, and said that {he:caller} would look into it quietly and that I shouldn’t trouble anybody else. I’ve been wondering ever since why nothing came of it.",
  ],
  other: [
    "I didn’t take it, but I think that I know who did, and I’m not going to say the name. I’ve eaten at that family’s table since I was a child. If somebody has to be punished for my keeping quiet, my lord, then it had better be me.",
  ],
};

export const KEYS = {
  greedy: [
    "There’s {fellow}, and there’s me, and you may have both our houses searched today if you like. I’ll walk there with your men and open my door for them myself.",
  ],
  hungry: [
    "There’s {fellow}, and there’s me, and I’d let you search my house this afternoon. I don’t say that {accused} is wicked, my lord. I only say that it’s going, and that I’m the one who has to write it down.",
  ],
  framed: [
    "Nobody does, my lord. I have a key of my own, naturally, since I couldn’t lock up at night without one, but I don’t see why that should come into it. I walked all this way to help you, when I could just as well have stayed at home and said nothing.",
  ],
  other: [
    "{fellow} goes in with me in the mornings, but I’ve known {his:fellow} father for thirty years, and I’d suspect myself before I suspected anybody from that house. It hadn’t entered my mind until you asked me.",
  ],
};

export const FORWARD = {
  greedy: [
    "I’d hoped that somebody else would say it, my lord. I’ve seen {accused} at the quay before sunrise with a covered basket, talking to a man who had a boat but no nets. I told myself that it was no business of mine, and I went on telling myself that until you asked.",
  ],
  hungry: [
    "I know where it goes, because I followed {accused} one night, meaning to catch {him:accused} at it. It goes to {kept}. I stood outside the door and listened to them eating, and then I went home and told nobody. If that was wrong, then you should judge the two of us together.",
  ],
  framed: [
    "I’d be grateful if {caller} could be sent outside while I speak, because I’ll have to work under {him:caller} again tomorrow. The {goods} goes on the nights when {caller} has the key and nobody else does. I’ve seen a lamp moving about in there, my lord, and I saw the face of the person who was holding it.",
  ],
  other: [
    "It was me, my lord, and it wasn’t {accused}. {He:accused} has known about it all this time, and has stood here and let you ask {him:accused} questions sooner than say my name. I owed a man for a donkey that died before I’d finished paying for it, and I thought that I could put everything back before the next count.",
  ],
};

export const HIDES = [
  "Nobody has answered you, my lord. But {fellow} has moved, so that {he:fellow}’s standing behind the taller ones, and {accused} is taking great care not to look in that direction.",
];

export const WHY = {
  miscount: [
    "May I see the list, my lord? I made these marks with the old measure, and the jars were filled with the new one, which is larger. So I’ve been wrong at every new moon since the flood, and I’ve said {accused}’s name aloud in the street because of it. I don’t know how a person takes back a thing like that.",
  ],
  evades: [
    "Then there was a mistake in the counting, or else somebody heard that we were coming to you and put it all back in the night. I told you what I believed, Pharaoh. I hope that it isn’t a crime to be careful with what belongs to you.",
  ],
};

export const TOLD = {
  miscount: [
    "I don’t think that {he:caller} means me any harm, my lord. {His:caller} eyes have been getting worse for a year, and {he:caller} does the count by lamplight, and {he:caller}’s too proud to ask one of us to read the marks out. I’d have told {him:caller} so, if {he:caller} had come to me before {he:caller} came to you.",
  ],
  spite: ["{tells}"],
  framed: [
    "Somebody was going to be asked about it at the next count, my lord, and {caller} would sooner that it was me. I used to take {him:caller} bread when {he:caller} was on the door at night. I keep coming back to that.",
  ],
};

export const LAST = {
  greedy: [
    "I bought a door for my house, my lord, because we’d only ever had a curtain, and after that I bought a donkey. I gave some of it to the temple as well. I thought that if I gave them a share of it, the rest might not be held against me.",
  ],
  hungry: [
    "I did think of it. But people like me don’t come to the palace to ask for things, my lord, and I didn’t know which door one goes to. I know that a thief always has a reason, and I expect that you’ve heard better ones than mine.",
  ],
  framed: [
    "What would you like me to say? I’ve filled those shelves for twenty years, and I’ve gone home every night to a house with nothing on its own. I knew that somebody would be blamed for it in the end, my lord, and I found that I’d sooner choose who.",
  ],
  other: [
    "Because you’d have asked me how I knew, my lord, and then I’d have been the one who did it to {him:fellow}. I hoped that {he:fellow} would say it without being made to. I was going to wait a little longer.",
  ],
};

// What somebody at court would do: the choice they favour, and why. Nobody here says "Pharaoh", so that a wife can say it.
export const ADVICE = {
  nothing: {
    kind: [
      "count",
      "I’d have it counted before I believed either of them. It costs you an hour, and if {caller} is mistaken, then {accused} doesn’t have to pay for it.",
    ],
    harsh: [
      "sack",
      "I’d send {accused} away and be done with it. There may be some injustice in it, but every other person who works at {store} will have heard of it by tonight, and you won’t have to do it twice.",
    ],
    sly: [
      "leave",
      "I’d let it go. Everybody takes a little, and if you begin to count what goes missing from {store}, then people will wonder where you mean to stop counting.",
    ],
  },
  short: {
    kind: [
      "forward",
      "Somebody else in this room knows about it. Look at how carefully they’re all standing. I’d ask them, and I’d ask them kindly.",
    ],
    harsh: [
      "sack",
      "It’s short, as {caller} said it was, and I haven’t heard anybody else’s name. I’d send {accused} away. You can’t keep a whole court waiting over some {goods}.",
    ],
    sly: [
      "payback",
      "Does it matter who took it? Have {accused} pay it back. You’ll have your {goods}, and you’ll have somebody at {store} who’s afraid of you, which is worth more.",
    ],
  },
  accused: {
    kind: [
      "payback",
      "{He:accused} did it, and {he:accused} should make it good. But I’d leave {him:accused} the work to do it with. If you take that away, {he:accused} will only have to steal from somebody else.",
    ],
    harsh: [
      "sack",
      "{He:accused} has robbed you, and everybody here knows it. I don’t see what there is left to think about.",
    ],
    sly: [
      "payback",
      "I’d have it paid back twice over, and I’d have it paid to the palace and not to {store}. Then we’d all have gained something by it.",
    ],
  },
  hungry: {
    kind: [
      "feed",
      "You can’t punish {him:accused} for that and then eat your supper tonight. Feed them. We have more grain than they could get through in their whole lives.",
    ],
    harsh: [
      "payback",
      "I’m sorry for them, truly. But if you let it pass, then everybody who’s hungry will know that the way to be fed is to steal first and tell you about it afterwards. It ought to be paid back.",
    ],
    sly: [
      "feed",
      "Feed them, and do it at the front gate at midday. It’s very little grain, and people will be talking about how good you are until the flood.",
    ],
  },
  fellow: {
    kind: [
      "fellowPays",
      "{He:fellow} owned up to it when {he:fellow} could have let {accused} take the blame. I’d let {him:fellow} pay it back, and I’d leave the two of them to sort out the rest.",
    ],
    harsh: [
      "fellowGoes",
      "{He:fellow} stood there and listened while you questioned {accused} about it. I could forgive the {goods}, but I wouldn’t forgive that.",
    ],
    sly: [
      "fellowPays",
      "Let {him:fellow} pay it back, and let {him:fellow} know that you could have done worse. People who’ve been let off are very useful afterwards.",
    ],
  },
  caller: {
    kind: [
      "turn",
      "{caller} would have watched {accused} lose everything, and gone home to supper. I’d send {him:caller} away, and I’d do it while {accused} is here to see it.",
    ],
    harsh: [
      "turn",
      "{He:caller} stole from you, and then came here and lied to you about it. {He:caller} can’t stay.",
    ],
    sly: [
      "leave",
      "I’d keep {caller} just where {he:caller} is. You know something about {him:caller} now, and {he:caller} knows that you know it. You’ll never have a more obedient keeper at {store}.",
    ],
  },
  nobody: {
    kind: [
      "sorry",
      "{accused} has to walk home past all those people. I’d have {caller} tell them that it wasn’t true, and I’d have it done today, before the story sets hard.",
    ],
    harsh: [
      "turn",
      "If anybody can come here and call an honest person a thief, and lose nothing by it, then you’ll have a queue of them tomorrow. I’d make {caller} the last.",
    ],
    sly: [
      "leave",
      "Nothing was taken, so there’s nothing to settle. I’d send them home. I wouldn’t spend a whole morning on people who’ll be quarrelling again by tonight.",
    ],
  },
};

export const WATCH = [
  "I’ll ask the Medjay for a man whom none of them has met, my lord, and he can wait inside. Until he has something to tell us, they can all go back to their work, and I’ll let them think that you’ve lost interest.",
];

export const WATCHED = {
  greedy: [
    "You asked me to have {store} watched, my lord, over the missing {goods}. On the ninth night {accused} came in with a basket. There was a man waiting for {him:accused} on the river, and when he saw the Medjay’s lamp he rowed away and left {him:accused} standing there with it.",
  ],
  hungry: [
    "You asked me to have {store} watched, my lord, over the missing {goods}. It was {accused} who came for it. The Medjay followed {him:accused} instead of stopping {him:accused}, and he saw it go to {kept}. He asked me whether he’d done right, and I told him that I’d ask you.",
  ],
  framed: [
    "You asked me to have {store} watched, my lord, over the missing {goods}. {accused} never came near it. It was {caller} who came, on the sixth night, with {his:caller} own key and two empty sacks, and {he:caller} told the Medjay that {he:caller} was only making sure that the door was locked.",
  ],
  other: [
    "You asked me to have {store} watched, my lord, over the missing {goods}. It was {fellow} who came for it, and {accused} came running after {him:fellow} to make {him:fellow} put it back. They’re both outside now, and each of them has asked me to blame only the one.",
  ],
  miscount: [
    "You asked me to have {store} watched, my lord, over the missing {goods}. I had it counted on the first day and again on the last, and the two numbers agree. Nobody has taken anything. I think that {caller} has been reading {his:caller} own list wrongly.",
  ],
  spite: [
    "You asked me to have {store} watched, my lord, over the missing {goods}. I had it counted on the first day and again on the last, and nothing has gone. The Medjay did notice that {caller} never speaks to {accused} at all, except to tell other people about {him:accused}.",
  ],
};

export const JUDGE = {
  nothing: [
    "All that you’ve heard so far is what they say about each other, my lord. But it’s yours to decide, and they’ll go home and live with it, whichever way it falls.",
  ],
  short: [
    "We know that some of the {goods} is gone, my lord, and we don’t know for certain who has had it. You may decide on that much if you wish to.",
  ],
  accused: ["There isn’t much doubt left about who took it, my lord. What remains is what you want done."],
  fellow: [
    "So it was {fellow}, my lord, and {accused} would have let you punish the wrong person. What do you want done with them?",
  ],
  caller: [
    "Then the one who came here to report the thief is the thief, my lord. They’re all waiting to hear what you’ll do about it.",
  ],
  nobody: [
    "Nothing was stolen, my lord, but {accused} has been called a thief in front of the whole court, and that has been done to {him:accused} whether or not it was true. What would you like to happen now?",
  ],
};

export const UNHEARD = {
  brave: [
    "You haven’t asked me anything, my lord. I’ll go if you tell me to go, but I’d like it to be known in my street that I was sent away by somebody who had heard what I had to say.",
  ],
  timid: [
    "My lord, I don’t know whether I’m allowed to speak. If I am, there’s something that I’d like to say before I go.",
  ],
};

export const SENT = {
  innocent: {
    brave: [
      "Then I’ll go, since there’s nothing else that I can do. But I’ve told you the truth in front of all these people, my lord, and I think that one day you’ll have cause to remember it.",
    ],
    timid: [
      "I’ve worked there for nine years, my lord. May I go in and fetch my cup and my other sandals first, or will somebody say that I stole those as well?",
    ],
  },
  greedy: {
    brave: [
      "I’ve had worse days than this one. There are other stores in Egypt, my lord, and I don’t suppose that all of them have somebody like {caller} at the door.",
    ],
    timid: [
      "I’ll go quietly, my lord. I’d been waiting for somebody to say it for so long that it’s nearly a relief.",
    ],
  },
  hungry: {
    brave: [
      "I knew what it would cost me when I did it. I’d only ask you to send somebody there tonight to say that I’m not coming, because otherwise they’ll wait up for me.",
    ],
    timid: [
      "Yes, my lord. I’ll have to think of what to tell them on the way home, and it isn’t a very long walk.",
    ],
  },
};

export const PAYS = {
  innocent: [
    "You’re asking me to pay for something that I didn’t take. I’ll do it, my lord, because I need the work. But I won’t say that I did it, neither now nor on the day when I’ve finished paying.",
  ],
  greedy: [
    "That will take me until the flood after next. But I’d sooner owe it than be sent away for it, my lord, and I’m grateful to you.",
  ],
  hungry: [
    "I’d always meant to pay it back, and it will be easier now that I needn’t do it in secret. Thank you, my lord. I’ll begin with the next new moon.",
  ],
};

export const FED = [
  "I’d made up my mind that I was going to lose the work, Pharaoh, and all the way here I was thinking about how I’d tell them. Now I’ll have to go home and tell them this instead, and I don’t know how to begin.",
];

export const FELLOW = {
  pays: [
    "I’ll pay all of it, my lord, if it takes me until I’m old. I don’t know what I’ll do about {accused}. There’s no measure for what I owe {him:accused}.",
  ],
  goes: [
    "That’s just, my lord, and I won’t argue against it. I only ask you not to hold any of it against {accused}, who told me twice to put it back.",
  ],
};

export const SORRY = {
  miscount: [
    "I’ll do it this evening at the well, when they’re all there, because that’s where I said the other thing. I’d like {accused} to be standing beside me, if {he:accused} can bear to.",
  ],
  spite: [
    "In front of the whole street, my lord? I’d sooner have paid you a fine. But I’ll say it, and I suppose that they’ll all enjoy it very much.",
  ],
};

export const TURNED = {
  framed: [
    "I’ve held that key for twenty years, Pharaoh, and in all that time nobody gave me anything but the key. I took what I thought that I was owed. I’m sorry that I said it was {accused}, and I’d have been sorrier if you’d believed me.",
  ],
  miscount: [
    "You’d send me away for a mistake? I’ve served {store} since I was a child, and I came here because I believed that it was my duty to. I’d have been safer if I’d looked at the shelves and said nothing.",
  ],
  spite: [
    "Then {accused} has got what I wanted for {him:accused}, except that it’s happened to me. I’ll go, my lord. I think that they had a verse ready for this already.",
  ],
  any: [
    "I came here to tell you that you were being robbed, and you’re sending me away for it. Nobody from {store} will ever come to you again, my lord, whatever they may see there.",
  ],
};

// Told that they took it themselves. Those who are only mistaken say the same as those who are right.
export const BLAMED = {
  owns: [
    "I knew that you’d come to it, my lord, from the way that you were looking at me. Yes. I have the only key, and I’ve been carrying it home under my cloak since the flood. {accused} never touched any of it.",
  ],
  framed: [
    "Me, my lord? I’m the one who told you that it was going. Would a thief walk all the way to the palace and ask you to look into it? I might have expected {accused} to say such a thing, but I didn’t expect to hear it from you.",
  ],
  spite: [
    "I’ve never taken so much as a crumb out of {store}, my lord, and you may search my house for as long as you like. If I’ve been too quick to speak about {accused}, then that’s another matter, and I’d sooner be asked about it by itself.",
  ],
  honest: [
    "I came here because I thought that somebody ought to tell you, my lord. I could have kept quiet, and then it would have been your loss and not mine. Have my house searched, if that’s what you think of me. You’ll find one good pot and a goose.",
    "Then I don’t understand what I should have done, my lord. If I’d said nothing, you’d have asked me at the next count why I’d hidden it from you, and now that I’ve told you about it, you say that it was me.",
  ],
};

export const BACK = [
  "As you wish, my lord. I’ll ask them all to stay where they are. {caller} may want some water first, and I think that {accused} would too.",
];

export const CALLER_PAYS = {
  framed: [
    "I’ll pay it, my lord. I’d carried that key for so long that it had worn a hole in my belt. I don’t know who’ll believe that I gave it up because I was tired, but that’s what I’ll have to say at home.",
  ],
  any: [
    "I’m to pay for it, my lord, when I’m the one who came to tell you that it was going? Here’s the key. I hope that whoever has it next will know better than to count anything.",
  ],
};

// What each of them would swear to, when it would be a lie, and what they say if they can’t go through with it.
export const OATHS = {
  accused: {
    lies: ["greedy", "hungry"],
    claim: "I took none of the {goods} from {store}",
    punishedBy: ["sack", "payback"],
    owns: {
      hungry: "I took it, my lord. {Use}.",
      any: "It was me who took the {goods}. I could stand in your hall and tell you that I hadn’t, my lord, and I could have gone on saying so until the lamps went out, but I can’t say it to him.",
    },
    adds: {
      truth: "other",
      text: "But I ask you not to make me swear that I don’t know who did.",
    },
  },
  caller: {
    lies: ["framed", "spite"],
    claim: "what I told the pharaoh about {accused} is the truth as I know it",
    punishedBy: ["turn", "callerPays"],
    owns: {
      framed:
        "It isn’t true about {accused}. I have the key, and I took the {goods} myself, and I’ve let people spit at {him:accused} in the street for it.",
      any: "I don’t believe that anything was ever taken. {admits}",
    },
  },
};

export const LEFT = {
  short: [
    "If that’s your judgement, then I’ll open the door tomorrow as I always do. But by tonight they’ll all have heard that nothing happens to people who take things, and I’m the one who’ll have to stand there and watch them learn it.",
  ],
  right: [
    "Yes, my lord. We’ll walk back together, I suppose, since it’s the same road. I don’t know what we’ll talk about.",
  ],
};

export const REPORTS = {
  sack: [
    "The matter of the {goods} is settled, Pharaoh. I’ve sent {accused} away, and I’ve told the others why, so I don’t expect that we’ll hear of it again.",
  ],
  payback: [
    "I spoke to them both about the {goods}, Pharaoh. {accused} will keep the work and pay back what’s missing, a little at every new moon, and {caller} will write it down.",
  ],
  leave: [
    "I listened to both of them for most of the morning, Pharaoh, and I sent them back to their work. I couldn’t find it in me to ruin somebody over some {goods}.",
  ],
};

// What comes back later: the way it was settled, then what was true all along.
export const ECHOES = {
  sack: {
    greedy: {
      months: [3, 10],
      who: "vizier",
      text: "The {goods} has come out right at every count since you sent {accused} away, my lord. I hear that {he:accused} has a stall down by the river now, and that it was remarkably well stocked from the first day.",
    },
    hungry: {
      months: [2, 5],
      who: "vizier",
      mood: "hurt",
      text: "{AtGate}, my lord, asking for {accused}. It seems that the {goods} was never for {him:accused} at all, and that nobody has brought them anything to eat since you sent {him:accused} away.",
      opts: [
        {
          t: "Find {accused}, and give back the work.",
          did: "You gave {accused} the work back",
          tags: { mercy: 2, justice: 1 },
          text: "We found {him:accused} hauling mud for the brickmakers, my lord. {He:accused} asked me to tell you that next time {he:accused}’ll come to you before {he:accused} takes anything, and I said that I hoped there wouldn’t be a next time.",
        },
        {
          t: "Bring them in and feed them.",
          cost: { grain: 1 },
          did: "You fed the hungry at your gate",
          tags: { bread: 1, mercy: 1 },
          text: "They’ve eaten, my lord, and I’ve told the kitchen to expect them tomorrow, because I didn’t think that you meant only the once.",
        },
        {
          t: "I can’t feed everybody who comes to the gate.",
          did: "You turned hungry people away from your gate",
          tags: { mercy: -2, bread: -1 },
          text: "No, my lord, you can’t. I’ll go down and tell them so myself, because I don’t think that I should ask the guard to do it.",
        },
      ],
    },
    framed: {
      months: [2, 6],
      who: "vizier",
      mood: "afraid",
      text: "The {goods} is still going missing, my lord, although {accused} has been gone for months. So I had {caller}’s house searched, and we found it under the floor, packed in straw as carefully as if it had been a child.",
      opts: [
        {
          t: "Bring {accused} back, and tell everybody that I was wrong.",
          did: "You said that you’d been wrong about {accused}",
          tags: { truth: 2, justice: 2 },
          text: "I told {him:accused} in the street outside {his:accused} house, my lord, and {he:accused} asked me to say it a second time, louder, because the neighbours had come out to listen.",
        },
        {
          t: "Send {caller} away, and don’t say why.",
          did: "You hid that {accused} had been innocent",
          tags: { justice: -1, truth: -2 },
          text: "It will be done, my lord. {accused}’s neighbours will go on thinking what they think of {him:accused}, but I understand why you’d rather that they didn’t think it of us.",
        },
      ],
    },
    other: {
      months: [2, 6],
      who: "fellow",
      mood: "hurt",
      text: "You sent {accused} away over the {goods}, my lord, and it was me who took it. {He:accused} knew that, and never said so, and I let {him:accused} go. I’ve tried to live with it, and I find that I can’t.",
      opts: [
        {
          t: "Then go and bring {accused} back, and take that place yourself.",
          did: "You put right what you’d done to {accused}",
          tags: { justice: 2, truth: 1 },
          text: "I’ll leave today, my lord. I’ve known for a while where {he:accused} went. I’ve walked past the house four times.",
        },
        {
          t: "You’ve told the truth. {accused} can come back, and you can stay.",
          did: "You forgave {fellow} for owning up",
          tags: { mercy: 2, truth: 1 },
          text: "I’d come here ready for something else, my lord. I’ll tell {accused} what you said, and then I’ll ask {him:accused} whether {he:accused} can stand to work beside me.",
        },
      ],
    },
    miscount: {
      months: [2, 5],
      who: "caller",
      mood: "afraid",
      text: "It’s about the {goods}, Pharaoh, and about {accused}. I’ve been reading the measure wrongly since the flood. Nothing was ever missing. {He:accused} has lost the work because of my bad eyes, and nobody knows it yet except for the two of us.",
      opts: [
        {
          t: "Then go and tell {accused}, and bring {him:accused} back with you.",
          did: "You had the truth told about {accused}",
          tags: { truth: 2, justice: 1 },
          text: "I’ll go today. I’ve been thinking all night about what I’d say, my lord, and I believe that I’d feel better if {he:accused} shouted at me.",
        },
        {
          t: "Nobody needs to hear about this.",
          did: "You hid that {accused} never stole anything",
          tags: { truth: -2, justice: -1 },
          text: "As you wish, my lord. I pass {his:accused} house on the way home every evening. I’ll find another way to walk.",
        },
      ],
    },
    spite: {
      months: [3, 8],
      who: "vizier",
      mood: "hurt",
      text: "I’ve learned something about {caller}, my lord, who accused {accused} over the {goods}. There was a quarrel between them, and it was going on long before any of this. I had the old lists counted again, and I don’t believe that anything was ever taken.",
    },
  },
  payback: {
    greedy: {
      months: [4, 9],
      who: "caller",
      mood: "angry",
      text: "{accused} has paid back everything, my lord, just as you ordered, and it was all paid in {goods}. I’ve been looking at it for some time now, and I’m nearly certain that it’s ours.",
    },
    hungry: {
      months: [4, 9],
      who: "accused",
      mood: "pleased",
      text: "I brought the last of it this morning, Pharaoh, so that’s the whole debt paid. You’ll want to know about the others. They’re eating well enough to complain about the cooking, and I’ve never been so glad to be complained at.",
    },
    miscount: {
      months: [3, 7],
      who: "caller",
      mood: "afraid",
      text: "I’ve come about {accused}’s debt, my lord. {He:accused} has paid back all of the missing {goods}, and now we have more of it than we’ve ever had, and I’m beginning to be afraid that none of it was missing.",
    },
    any: {
      months: [3, 7],
      who: "accused",
      mood: "hurt",
      text: "I’ve paid back all of the {goods}, my lord, and I’ve come to say that I never took it. I didn’t want to say so before I’d finished, because you’d have thought that I was trying to get out of paying.",
    },
  },
  leave: {
    greedy: {
      months: [2, 6],
      who: "caller",
      mood: "angry",
      text: "You told us all to go back to work, my lord, and {accused} did. We’re losing twice as much {goods} as we were before, and last week I saw {him:accused} showing a younger one how it’s done.",
    },
    hungry: {
      months: [3, 8],
      who: "caller",
      mood: "calm",
      text: "Nothing has gone missing since you let {accused} be, my lord. There was somebody hungry behind it all, and they’ve found work now. This morning {he:accused} left a duck on my table without saying anything, and I haven’t said anything about it either.",
    },
    framed: {
      months: [3, 8],
      who: "vizier",
      text: "It has come out who was taking the {goods}, my lord. It was {caller}, who had accused {accused} of it. I’ve no doubt that if you’d been quicker to judge, {he:caller} would still be holding the key.",
    },
    other: {
      months: [3, 8],
      who: "vizier",
      text: "Somebody has been putting {goods} back into {store} at night, my lord, a little at a time. I know who it is, and I believe that {accused} does too. I thought that you might like us both to go on not knowing it.",
    },
    miscount: null,
    spite: {
      months: [3, 8],
      who: "accused",
      mood: "hurt",
      text: "You sent {caller} and me back to work together, my lord, and {he:caller} has told the whole street that you didn’t think me worth punishing. I’d like to be moved to some other place, if there is one.",
    },
  },
  feed: {
    any: {
      months: [4, 9],
      who: "accused",
      mood: "pleased",
      text: "They’re all well, Pharaoh, and they ask me what you’re like. I say that you’re very tall. I hope that you don’t mind it, but they’d so clearly made up their minds.",
    },
  },
  fellowPays: {
    any: {
      months: [4, 10],
      who: "vizier",
      text: "{fellow} has finished paying for the {goods}, my lord. I’m told that {accused} paid a part of it without telling {him:fellow}, and that {he:fellow}’s now trying to pay that back as well.",
    },
  },
  fellowGoes: {
    any: {
      months: [3, 8],
      who: "accused",
      mood: "hurt",
      text: "I had some news of {fellow}, my lord. {He:fellow}’s cutting reeds in the Delta, and {his:fellow} children are with my family until {he:fellow} can send for them. I don’t say that you were wrong. I only thought that you’d want to know how it went on.",
    },
  },
  sorry: {
    miscount: {
      months: [2, 6],
      who: "vizier",
      mood: "pleased",
      text: "{accused} does the counting at {store} now, my lord, and {caller} writes down the numbers that {he:accused} calls out. They bicker over it from morning to night, and the lists have never been so good.",
    },
    any: {
      months: [2, 6],
      who: "accused",
      mood: "calm",
      text: "{caller} stood up at the well and said what you told {him:caller} to say, my lord. Half of the street has apologised to me since then, and the other half says that you must have had your reasons. I’m grateful to you for the first half.",
    },
  },
  turn: {
    greedy: {
      months: [2, 6],
      who: "vizier",
      text: "You sent {caller} away over the {goods}, my lord, and {accused} was given the keys. I’ve been to look at {store}. It’s very clean, and there’s almost nothing in it.",
    },
    hungry: {
      months: [2, 5],
      who: "accused",
      mood: "hurt",
      text: "It was me who took the {goods}, my lord, and {caller} told you the truth. {Use}. I let you send {him:caller} away for it, because I didn’t see how else they’d eat, and I haven’t slept well since then.",
      opts: [
        {
          t: "Fetch {caller} back. You may both keep your work.",
          did: "You forgave {accused} for owning up",
          tags: { mercy: 2, truth: 1 },
          text: "Both of us, my lord? {caller} will be impossible to live with, and I’ll be glad of every day of it.",
        },
        {
          t: "Fetch {caller} back. You’ll have to leave.",
          did: "You sent {accused} away for owning up",
          tags: { justice: 1, mercy: -2 },
          text: "I thought that you might say so. I’d still rather have told you, my lord.",
        },
      ],
    },
    framed: {
      months: [3, 8],
      who: "vizier",
      mood: "pleased",
      text: "We lifted the floor of {caller}’s old house, my lord, and there was more {goods} under it than there is in {store}. {accused} has asked me to thank you for listening, and has sent you a basket of figs.",
    },
    other: {
      months: [3, 8],
      who: "vizier",
      text: "The {goods} has gone on disappearing since you sent {caller} away, my lord, so {he:caller} can’t have been the one who took it. {He:caller} told you that somebody was stealing from you, and {he:caller} was right.",
    },
    miscount: {
      months: [2, 5],
      who: "vizier",
      mood: "hurt",
      text: "I passed {caller} on the road, my lord, whom you sent away over the {goods}. {He:caller}’s nearly blind now, and a child leads {him:caller} about. {He:caller} asked me whether the lists were being kept properly.",
    },
    spite: {
      months: [3, 8],
      who: "vizier",
      text: "It’s been quiet at {store} since you sent {caller} away, my lord. Three other people have come to me to tell me what {he:caller} used to say about them, and I wish that they’d come before.",
    },
  },
  callerPays: {
    framed: {
      months: [3, 8],
      who: "accused",
      mood: "calm",
      text: "You let {caller} pay for the {goods}, my lord, and {he:caller} pays a little at every new moon, and I’m the one who has to write it down. For the first two months {he:caller} wouldn’t look at me. Last month {he:caller} asked me how my mother was.",
    },
    greedy: {
      months: [3, 7],
      who: "caller",
      mood: "hurt",
      text: "I’ve finished paying for the {goods}, my lord, and I never had any of it. {accused} has bought a second donkey. I’m not asking you for the key back. I only wanted to see whether you’d look at me while I told you.",
      opts: [
        {
          t: "I was wrong. Take the key, and take back what you paid.",
          cost: { grain: 1 },
          did: "You gave {caller} back the key, and what {he:caller} had paid",
          tags: { justice: 2, truth: 2 },
          text: "I’d been so sure that you’d send me home, my lord, that I told them not to wait for me with supper. I’ll go by {store} on the way, and I’ll count what’s left.",
        },
        {
          t: "It’s settled, and I won’t open it again.",
          did: "You wouldn’t hear {caller}, who had paid for another’s theft",
          tags: { justice: -2, truth: -1 },
          text: "Then it’s settled, my lord. I’ll know another time that it’s cheaper to be robbed than to tell you about it.",
        },
      ],
    },
    miscount: {
      months: [2, 6],
      who: "vizier",
      text: "The new keeper has counted the {goods} at {store}, my lord, and there’s too much of it, by just as much as you made {caller} pay. {caller} had been reading the measure wrongly. {He:caller} has been paying us for what we never lost.",
    },
    spite: {
      months: [3, 8],
      who: "accused",
      mood: "calm",
      text: "I hold the key now that {caller} used to hold, my lord. Nothing was ever missing, and I think that you knew it. {He:caller} still tells people things about me, but it’s harder to be believed when everybody knows what you’ve paid.",
    },
    any: {
      months: [2, 6],
      who: "vizier",
      text: "We’re still losing {goods}, my lord, although {caller} gave up the key and has paid for all that was missing. I’ve asked the new keeper why nobody told me about it, and I was told that they’d all seen what happens to the person who does.",
    },
  },
  bribe: {
    any: {
      months: [2, 6],
      who: "caller",
      mood: "angry",
      text: "You were told that {accused} had been sent away over the {goods}, my lord. {He:accused} was at work this morning, and {he:accused} was at work yesterday. {He:accused} says that it was all arranged with {handler}, who has had a share of it ever since.",
      opts: [
        {
          t: "Then I’ll take it up with {handler}.",
          to: -12,
          did: "You caught {handler} taking bribes",
          tags: { justice: 2, truth: 1 },
          text: "I was afraid that you wouldn’t believe me, my lord. I went to the door twice yesterday and came away again.",
        },
        {
          t: "You’d be wise not to repeat that.",
          did: "You looked away while {handler} took bribes",
          tags: { justice: -2, truth: -1, wealth: 1 },
          text: "I see, my lord. Then I’ve walked a long way to learn something that everybody else at {store} already knew.",
        },
      ],
    },
  },
  left: {
    any: {
      months: [1, 3],
      who: "caller",
      mood: "angry",
      text: "I came to you about the {goods}, Pharaoh, and I waited outside until the lamps were put out. It’s still going, and now they all know that I told you about it and that nothing was done.",
    },
  },
};
