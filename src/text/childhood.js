// What is said while the player is the pharaoh's son and learns how the game works. Each lesson has one place here, so
// that it can be changed when the game does. Everything here has to be true of the buttons as they are now.

export const FATHER = "Ramesses";
export const MOTHER = "Tentamun";

// The page before each lesson.
export const AGES = {
  workers: {
    age: 10,
    title: "You’re ten",
    wall: "masons-fresh",
    text: "Your father has begun sending for you in the mornings, when the other boys are at their writing. Today he wants you in the hall, because the river is up again, and there are hundreds of people waiting to be told what to do.",
  },
  court: {
    age: 13,
    title: "You’re thirteen",
    wall: "horus-fresh",
    text: "Your father has had a cough since the winter, and the doctor has told him to keep out of the smoke in the hall. The court still comes every morning, and somebody has to sit there and listen to it.",
  },
  city: {
    age: 15,
    title: "You’re fifteen",
    wall: "fishermen-fresh",
    text: "You can write now, and drive a chariot without falling out of it, and this year you were married to Merytamun. But you’ve hardly been further from home than a boat can go in a morning, and your father says that it’s time you were.",
  },
  senet: {
    age: 17,
    title: "You’re seventeen",
    wall: "senet-fresh",
    text: "You have a child of your own now. Your father doesn’t come down to the hall any more. This evening he has sent for you, and when you go in, the senet board is already on the bed.",
  },
};

// The line above the buttons while a lesson waits for the player.
export const HINTS = {
  workers: "Open Workers, and hear what your father’s advisers would do.",
  endFlood: "Press End season, and watch what happens to the land.",
  endPlanting: "They’re planting. Look at Workers again if you like, and then end the season.",
  endHarvest: "The grain is standing. When you’re ready, end the season and see what comes in.",
  court: "Open Court, and send for somebody. You have two months, and each person takes one.",
  courtAgain: "You have one month left. Open Court again, and choose who else you’ll see.",
  city: "Open Cities, tap Memphis on the river, and sail there with your father.",
  memphis: "Tap Memphis, and sail there with your father",
};

// `lean` is how an answer pulls on who the boy becomes: brave, gentle, devout, generous, open. Minus is more of it.

export const ON_THE_ROOF = {
  river: (name) =>
    `Come up here beside me, ${name}, and mind the edge. In the spring you could have walked halfway across that river, and now it’s standing in the fields as far as you can see. Your nurse tells me that you’ve been asking her whether we’re all going to drown.`,
  willWe: "Are we?",
  notAfraid: "I wasn’t frightened. I only asked.",
  notAfraidAnswer:
    "Good, and you were right to ask, because now and then it does come into the houses. Most years it only does what you see. ",
  answer:
    "It comes up like this every year, and nobody can plant while it’s here. When it goes down again it leaves black mud behind it, and everything that we eat grows out of that mud.",
  whatDoWeEat: "What do people eat while the fields are under water?",
  grain:
    "They eat what’s in the store. Look up in the corner, where the scribes keep the count for me. The ear of grain is the one to watch, because all of us eat from it in every season, and it’s only filled once a year, at the harvest. Each of those little coils of rope means a hundred sacks.",
  whatIfEmpty: "What happens if it runs out?",
  empty:
    "Then somebody goes hungry, and I have to say who it will be. It has happened to me twice. I can still tell you the names of the villages.",
  otherSigns: "What are the other signs for?",
  signs:
    "There’s stone for building, and gold for buying what we can’t make ourselves, and wine for the feasts. The last one is the people who’ve been called up to work for me. If you forget which is which, touch the sign and it will tell you.",
  done: "I’ll watch the grain.",
};

export const THE_WORKERS = {
  ask: "All of those people have been called up to work for me, and with the fields under water they’re free to dig or to build. My advisers will each tell you where they’d send them. You can do what one of them says, or decide for yourself. I’d like to see what you do with them this season.",
  whatIfWrong: "What if I get it wrong?",
  wrong:
    "Then we’ll have less of something next year, and you’ll know why, which is more than most people can say. I’ve sent them to the wrong place more often than I’d like you to tell your mother.",
  go: "I’ll do it.",
  followed: (adviser) =>
    `So you listened to ${adviser}. It was honest advice, I think, but he sees his own part of the country better than he sees the rest, and so do the other three. If you always listen to the same one, the others will notice it before you do. Now let the season go by, and we’ll see what comes of it.`,
  ownWay:
    "You didn’t take anybody’s advice. I did the same at your age, and some of it even worked. They’ll forgive you for it as long as you go on asking them. Now let the season go by, and we’ll see what comes of it.",
  planting:
    "The water has gone down, and look how black it is. What goes into the ground now is what we’ll bring in at the harvest, so this is the season to think about bread, whatever anybody tells you about stone. You can look at the workers again if you want to, or leave it as it is.",
  harvest:
    "There it is, and it’s a better colour than last year’s. This is the only season when the store gets fuller instead of emptier. Everything that we eat until this time next year has to come in now.",
  more: (before, after) =>
    `We had ${before} coils in the store when we started, and now we have ${after}. That’s a whole year in which nobody had to come and stand at the gate. People won’t thank you for it, because they won’t know that it could have gone another way, but I noticed.`,
  less: (before, after) =>
    `We had ${before} coils in the store when we started, and now we have ${after}. Everybody has eaten, so it isn’t a bad year. But if we did the same thing again for a few years, you can see where it would end, and that’s why I count it.`,
  done: "Can I do it again next year?",
};

export const THE_COURT = {
  ask: "I can’t go down there and cough at them all morning, so you’re going to sit in the chair for me. A season is four months, and whoever you send for takes up one of them. I’ve left you two. Once somebody is in front of you, you can ask as many questions as you like, so ask before you promise anybody anything.",
  whoFirst: "Who should I see?",
  first:
    "I won’t tell you that, because then it would be me who had chosen, and they’d know it. They all want something, and it all comes out of the same store. You’ll do less harm by listening than by being quick.",
  go: "I’ll go down.",
  after: (missed) =>
    `You did well enough. I know, because they’ve all been up here to tell me about it. ${missed} wanted to know what he’d done wrong, since you didn’t send for him.`,
  noTime: "I didn’t have time to see everybody.",
  never:
    "Nobody ever does. They don’t mind waiting for a season. But if you leave a man standing outside for a whole year, then he’ll find other people to talk to, and you won’t be told what they talk about.",
  howChoose: "How do you choose?",
  choose:
    "I try to see the one whom I least want to see. It’s usually because I know what he’s going to say, and that I’ll have to do something about it.",
  done: "I’ll remember that.",
};

export const THE_CITY = {
  ask: "Ptahmose has been writing to me from Memphis for a year to come and look at what his people are making, and I’ve run out of excuses. I’d like you to come with me. It will take a month, and nobody at court will be heard until we’re back, but there are nine cities on this river, and they can’t all come to us.",
  go: "I’ll come with you.",
};

export const THE_BOARD = {
  ask: "The doctor says that I’m to rest, and I’ve rested until I’m sick of it. Sit down there, where I can see you. My father taught me this game when he was ill, and I never understood why he picked that moment, and now I do. We’ll have two pieces each, and start halfway along, because I get tired.",
  go: "Sit down and play.",
  won: "I wasn’t being kind to you, you know. I was trying to stop you. I beat my own father twice, and I’ve remembered both of those evenings better than most of what I did afterwards.",
  lost: "I thought about letting you have it, but you’d have known, and then you’d never have been sure of me again. You were closer than you think.",
  stopped:
    "You’re right, it’s late, and I was losing track of whose turn it was. It doesn’t matter who was ahead. I only wanted you to know how it goes.",
  lastSquare: "What’s the last square?",
  sun: "That’s the sun coming up. My father told me that the whole board is the road to the west. The water is where you can still be lost, and then there are the judges, and if your heart is light enough you walk out into the morning. I think about it more than I used to.",
  afraid: "Are you afraid?",
  notAfraid:
    "Not of the west. I kept the gods’ tables full in most years, and I tried not to lie to people more than I had to. I would have liked to see one more flood from the roof.",
  done: "We’ll play again tomorrow.",
  goodnight: "Yes. Leave the pieces where they are.",
  goodnightDone: "Goodnight, Father.",
};

// What he says over the senet board, each line once, when it's needed.
export const SENET_LESSONS = {
  throw:
    "Throw the four sticks. We count the red sides that land facing up, so you can get one, two, three or four, and if there are none at all, then it’s a five.",
  choose:
    "Yours are the pale ones. You can move whichever of them you like, by as many squares as you threw. Touch one, and you’ll see where it would land.",
  again: "A one, a four or a five gives you another throw, so you’ll go again after this.",
  swap: "You could land on my piece with that, if you want to. Then we change places, and I have to go back to where you were standing.",
  pair: "When two of yours stand next to each other, I can’t push either of them off. It’s the same with mine, so look before you count on it.",
  beauty:
    "You’re getting near the end now. The fifth square from the end is the House of Beauty, and every piece has to stop there before it can go any further.",
  last: "That’s the House of Beauty. A five takes you straight home from there. But a one puts you in the water, and then you have to go all the way back to the middle.",
  three: "The square that you’re on now only lets you go with a three.",
  two: "The square that you’re on now only lets you go with a two.",
};

export const FATHER_AT_SENET = {
  swap: [
    "I’m sorry, but I wanted that square, and you’d left it open for me.",
    "Back you go. My father used to do that to me, and I never saw it coming either.",
  ],
  swapped: [
    "I was hoping that you hadn’t seen that.",
    "You waited for that one, didn’t you? I would have done the same.",
  ],
  wet: ["Into the water. Everybody falls in sooner or later, and it only costs you a little time."],
  wetme: ["And that’s me in the water. Don’t laugh, it makes me laugh as well, and then I cough."],
  off: ["One of mine is home. You’d better hurry up with yours."],
  offyou: ["There he goes. That’s one of yours home."],
  three: ["I’ve got them in a row now, and you can’t get past until I move."],
  stuck: ["You’ve got nowhere to go with that one, so it’s my turn."],
  stuckme: ["I can’t move with that, so it’s your turn again."],
  five: ["That’s a five, and you don’t see many of those."],
};

const WORDS =
  "no one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split(
    " ",
  );
export const inWords = (number) =>
  number < 20 ? WORDS[number] : "twenty" + (number > 20 ? "-" + WORDS[number - 20] : "");
const capital = (text) => text[0].toUpperCase() + text.slice(1);

// The page after the game of senet. His father lives on for a while, and nobody can say for how long.
export function yearsGoBy(years) {
  return {
    title: years === 1 ? "A year later" : `${capital(inWords(years))} years later`,
    text:
      years === 1
        ? "Your father did see one more flood from the roof, with a servant on each side to hold him up. You played senet on most evenings after that, and he complained about the doctor through every game. Then the cough came back with the cold weather."
        : years < 6
          ? `Your father got up again, although the doctor hadn’t expected it, and he saw ${inWords(years)} more floods from the roof. He came down to the hall when he could, and when he couldn’t, you sat in the chair for him. The board stayed beside his bed, and by the end you were winning more often than he was.`
          : `Your father got up again that spring, and he outlived the doctor who had told him to rest. He ruled for another ${inWords(years)} years, with you beside him in the hall, and in the evenings he still got the board out. After a while people stopped asking when it would be your turn, and so did you.`,
  };
}

const ageOf = (child) => (child.age ? `who’s ${inWords(child.age)}` : "who was born this year");

// The page between his father's death and his own coronation.
export function accession({ king, consort, kids }, afterChildhood) {
  const [older, younger] = kids;
  return {
    title: `You’re ${inWords(king.age)}`,
    text: [
      (afterChildhood
        ? "1070 BC. Your father died in the night. The board is still beside the bed, with the pieces where the two of you left them. "
        : "1070 BC. The last Ramesses is dead, and he was your father. ") +
        "The priests hold the south, the Libyans hold the spears, and you’re the pharaoh.",
      `You’ve been married to ${consort} for ${inWords(king.age - AGES.city.age)} years. You have a ${older.f ? "daughter" : "son"}, ${older.n}, ${ageOf(older)}, and a ${younger.f ? "girl" : "boy"} called ${younger.n}, ${ageOf(younger)}.`,
      "Feed your people, keep your oath, and raise somebody to follow you. When you die, your heart goes on the scale, and then you are whoever comes next. Your place is saved as you go.",
    ],
  };
}
