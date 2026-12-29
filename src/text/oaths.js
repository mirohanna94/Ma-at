// The oaths a new king can swear, and the confessions read out at the weighing of the heart.

export const OATHS = {
  builder: {
    n: "I will raise two monuments, and my name will stand on them.",
    s: "Raise two monuments",
    need: 2,
    k: "build",
  },
  warrior: {
    n: "I will bring home the gold of Kush.",
    s: "Win a war in Kush",
    need: 1,
    k: "war",
  },
  pious: {
    n: "The gods’ tables will never be bare while I live.",
    s: "Fill the gods’ tables four times",
    need: 4,
    k: "offer",
  },
  giver: {
    n: "No village in the Two Lands will go hungry.",
    s: "Let no village go hungry",
    need: 0,
    k: "fed",
  },
};

export const CONFESSIONS = {
  hunger: {
    d: "I have not caused shedding of tears.",
    m: "You kept your stores and cut the villages’ bread.",
    w: 1.4,
  },
  tables: {
    d: "I have not minished oblations.",
    m: "You took the bread off the gods’ tables.",
    w: 1,
  },
  strip: {
    d: "I have not carried off the stones of those who came before.",
    m: "You pulled down the old pharaoh’s temple.",
    w: 1,
  },
  false: {
    d: "I have accused no man falsely.",
    m: "You seized someone who had done nothing.",
    w: 1.5,
  },
  lie: {
    d: "I did not speak lies.",
    m: "You looked at them and lied.",
    w: 1,
  },
  greed: {
    d: "I was not avaricious.",
    m: "You squeezed the governors for grain they did not have.",
    w: 1,
  },
  deaf: {
    d: "I was not deaf to truthful words.",
    m: "They asked and asked to be heard.",
    w: 0.8,
  },
  scorn: {
    d: "I have not spoken scornfully.",
    m: "You remember what you said to your child.",
    w: 0.8,
  },
  name: {
    d: "I have not cut a name from its stone.",
    m: "You had his name chiselled out.",
    w: 1.2,
  },
  blood: {
    d: "I have not put my own blood to death.",
    m: "It was your own family.",
    w: 2,
  },
  crush: {
    d: "I have not set spears against the hungry.",
    m: "You cleared the gate with soldiers.",
    w: 1.3,
  },
  robbers: {
    d: "I have not shut my eyes to a wrong.",
    m: "You knew who robbed the tombs.",
    w: 1,
  },
  doctor: {
    d: "I have not killed a man for telling the truth.",
    m: "He tried to save a life, and you had his head.",
    w: 1.1,
  },
  forced: {
    d: "I have not taken from anyone what was theirs.",
    m: "Your child begged for another life, and you said no.",
    w: 0.9,
  },
  gold: {
    d: "I have not set gold above a man.",
    m: "They were still knocking when you sent the diggers to the other gallery.",
    w: 1.5,
  },
  thirst: {
    d: "I have not let anyone go thirsty for my gain.",
    m: "You knew how much water there was, and you sent them anyway.",
    w: 1.4,
  },
  worked: {
    d: "I have not made any man work beyond his strength.",
    m: "They were sick, and you sent them back to the fields.",
    w: 1,
  },
  unburied: {
    d: "I have not taken from the dead what was theirs.",
    m: "There were people lying in the sand with nothing around them, and you knew.",
    w: 1.2,
  },
  water: {
    d: "I have not turned back the water when it should flow.",
    m: "You let a city go dry.",
    w: 1.1,
  },
  leftbehind: {
    d: "I have not left anyone to go hungry.",
    m: "The old people sat by the gate and told you to go on ahead.",
    w: 0.8,
  },
  kill: {
    d: "I have not killed where I could have forgiven.",
    m: "They were kneeling when you gave the word.",
    w: 1.2,
  },
};
