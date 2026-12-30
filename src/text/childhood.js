// What is said while the player is the pharaoh's son and learns how the game works. Each lesson has one place here, so
// that it can be changed when the game does. Everything here has to be true of the buttons as they are now.

export const FATHER = "Ramesses";
export const MOTHER = "Tentamun";

// What stands over the land while the years go by, before each lesson.
export const AGES = {
  court: {
    age: 15,
    title: "You’re fifteen",
    text: "You were married this year, to Merytamun, and your father has had a cough since the winter.",
  },
  senet: {
    age: 17,
    title: "You’re seventeen",
    text: "You have a child of your own now, and your father doesn’t come down to the hall any more.",
  },
};

export const TAP_MEMPHIS = "Tap Memphis, and sail there with your father";
export const SKIP = "Skip to the throne";

// `lean` is how an answer pulls on who the boy becomes: brave, gentle, devout, generous, open. Minus is more of it.

export const ON_THE_ROOF = {
  river: (name) =>
    `Come up here beside me, ${name}, and mind the edge. A month ago you could have walked halfway across that river, and now it’s standing in the fields as far as you can see.`,
  willWe: "Are we all going to drown?",
  notAfraid: "I’m not afraid of it.",
  willWeAnswer: "No, it comes up like this every year. ",
  notAfraidAnswer: "Good, because it comes up like this every year. ",
};

export const THE_WORKERS = {
  ask: "When it goes down it leaves black mud, and everything that we eat grows out of that. Until then we live on the grain that’s counted up there in the corner, and the farmers have nothing to do, so I send them out in crews. Open Orders, and send one of them wherever you like.",
  whatIfEmpty: "What if the grain runs out?",
  empty:
    "Then somebody goes hungry, and I have to say who it will be. It has happened to me twice, and I can still tell you the names of the villages.",
  otherSigns: "What are the other signs for?",
  signs:
    "There’s stone for building, gold for buying what we can’t make ourselves, and wine for the feasts, and the last one is the people who work for me. If you forget which is which, touch the sign and it will tell you.",
  flood: "They’re on their way. Now end the season, and watch the river.",
  planting:
    "The water has gone down, and they’re planting in the mud while it’s still wet. There’s nothing to do now except wait for it to grow, so end the season again.",
  harvest:
    "This is the only time of the year when the store gets fuller instead of emptier. End the season once more, and keep an eye on the grain.",
  more: (before, after) =>
    `We started the year with ${before} coils of grain, and now we have ${after}. Nobody will thank you for it, because they won’t know that it could have gone another way, but I noticed.`,
  less: (before, after) =>
    `We started the year with ${before} coils of grain, and now we have ${after}. Everybody has eaten, but you can see where it would end if we did that every year, and that’s why I count it.`,
  done: "Can I do it again next year?",
};

// What he says while the boy moves the crews.
export const OVER_HIS_SHOULDER = {
  start: "Every seal is a crew from one of our cities. Open a scroll, and touch a seal to pick it up.",
  picked: "Now touch the work that you’d like them to do.",
  home: "They’ll be glad to stay at home. But send somebody out, because there’s plenty to be done.",
  canals:
    "That’s where I’d have sent them. A clean canal carries the water further, and we’ll see it at the harvest.",
  quarry:
    "Good, because we can’t build anything without stone, and it takes longer to cut than anybody thinks.",
  barracks: "They won’t bring anything home, but it’s better to have them trained before we need them.",
  mine: "That’s a hard place to send people, and some of them may not come back. But it’s where the gold is.",
  other: "That will keep them busy, and they’ll tell you themselves whether they liked it.",
  finish: " Send another if you like, or seal the orders.",
};

export const THE_COURT = {
  ask: "I can’t go down there and cough at them all morning, so you’re going to sit in the chair for me. A season has four months, and everybody you send for takes up one of them. I’ve left you two, so open Court and choose somebody.",
  whoFirst: "Who should I see?",
  first:
    "I won’t tell you that, because then it would be me who had chosen, and they’d know it. They all want something, and it all comes out of the same store, so ask a few questions before you promise anybody anything.",
};

export const THE_CITY = {
  ask: "You did well enough. That was one month, and I’d like us to spend the other one in Memphis, because a city that never sees us begins to wonder what it’s paying for. Open Cities, and touch Memphis on the river.",
  others: "What about the people I didn’t see?",
  never:
    "They don’t mind waiting for a season. But if you leave a man standing outside for a whole year, then he’ll find other people to talk to, and you won’t be told what they talk about.",
  onTheWay:
    "There are nine cities on this river, and each of them has its own god, its own people and its own leader, and they don’t often agree with each other.",
  goingHome:
    "They’ll remember that you came, you know. And when we get home, everybody at court will have saved up what they wanted to say to me.",
};

export const THE_BOARD = {
  ask: "The doctor says that I’m to rest, and I’ve rested until I’m sick of it. Sit down there, where I can see you, and I’ll teach you the game that my father taught me when he was ill. We’ll start near the end of the board, because I get tired, and whoever brings one piece home first has won.",
  go: "Sit down and play.",
  won: "I wasn’t being kind to you, you know. I was trying to stop you. I beat my own father twice, and I’ve remembered both of those evenings better than most of what I did afterwards. Leave the pieces where they are, and we’ll play again tomorrow.",
  lost: "I thought about letting you have it, but you’d have known, and then you’d never have been sure of me again. Leave the pieces where they are, and we’ll play again tomorrow.",
  stopped:
    "You’re right, it’s late, and I was losing track of whose turn it was. Leave the pieces where they are, and we’ll play again tomorrow.",
  lastSquare: "What’s the last square?",
  sun: "That’s the sun coming up. My father told me that the whole board is the road to the west. The water is where you can still be lost, and then there are the judges, and if your heart is light enough you walk out into the morning. I think about it more than I used to.",
  afraid: "Are you afraid?",
  notAfraid:
    "Not of the west. I kept the gods’ tables full in most years, and I tried not to lie to people more than I had to. I would have liked to see one more flood from the roof.",
  done: "Goodnight, Father.",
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
const TENS = ["twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];
export const inWords = (number) =>
  number < 20
    ? WORDS[number]
    : TENS[Math.floor(number / 10) - 2] + (number % 10 ? "-" + WORDS[number % 10] : "");
const capital = (text) => text[0].toUpperCase() + text.slice(1);

// What stands over the land after the game of senet. His father lives on for a while, and nobody can say for how long.
export function yearsGoBy(years) {
  return {
    title: `${capital(inWords(years))} years later`,
    text:
      years < 7
        ? "Your father got up again, although the doctor hadn’t expected it, and by the end you were winning more often than he was."
        : "Your father got up again, and he outlived the doctor who had told him to rest. After a while people stopped asking when it would be your turn.",
  };
}

export const ageOf = (child) => (child.age ? `who’s ${inWords(child.age)}` : "who was born this year");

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
      `You’ve been married to ${consort} for ${inWords(king.age - AGES.court.age)} years. You have a ${older.f ? "daughter" : "son"}, ${older.n}, ${ageOf(older)}, and a ${younger.f ? "girl" : "boy"} called ${younger.n}, ${ageOf(younger)}.`,
      "Feed your people, keep your oath, and raise somebody to follow you. When you die, your heart goes on the scale, and then you are whoever comes next. Your place is saved as you go.",
    ],
  };
}
