// What the scribes can find out. `n` is on the stone, `about` goes in a sentence, and `gives` is what it changes. The first
// four can also be found by the House of Life (src/rules/learning.js), which looks for whatever it feels like. `guild` is the
// trade that has to be there to be asked (secrets.js).
export const FINDINGS = {
  sieve: {
    n: "A finer flour sieve",
    about: "flour sieves",
    gives: "Less sand in the bread, and everybody works a little better",
    ask: "How to keep the sand out of our bread.",
    begins:
      "Everybody will thank you for that one, Pharaoh, and the people with no teeth left most of all. We’ll begin with horsehair.",
    found:
      "It’s linen, Pharaoh, pulled tight over a hoop, and you have to shake it twice. I ate a whole loaf on the way here to be sure, and I didn’t hear anything.",
  },
  canal: {
    guild: "builders",
    n: "A better sluice gate",
    about: "sluice gates",
    gives: "Canals hold through bad floods",
    ask: "How to make a gate that holds in a bad flood.",
    begins:
      "Then I’ll need to send some of them out to stand in the mud, Pharaoh. It’ll be good for them. They’ve begun to think that water is a sign with three lines in it.",
    found:
      "The old gates open against the water, Pharaoh, and ours lets the water push it shut. We’ve all been looking at it for a thousand years, and it took a girl of eleven to ask why it opened that way.",
  },
  bow: {
    guild: "soldiers",
    n: "A stronger bow",
    about: "strong bows",
    gives: "The army fights better",
    ask: "How to make a stronger bow.",
    begins:
      "We’ll look in the old scrolls, Pharaoh, because the people who drove the foreigners out had something, and somebody will have written it down. If they didn’t, I’ll be very disappointed in them.",
    found:
      "It’s horn and wood and glue, Pharaoh, all bent the wrong way, and then you leave it alone for a year, which was the hard part. One of my scribes has shot it through a door. It was his own door.",
  },
  press: {
    guild: "winemakers",
    n: "A new wine press",
    about: "wine presses",
    gives: "More wine from each harvest",
    ask: "How to get more wine out of the same grapes.",
    begins: "I’ve had more people offer to help with that than I have pens, Pharaoh.",
    found:
      "It’s a bag, Pharaoh, with a stick at each end, and you twist it. That’s all it is. We’ve been standing in tubs since the pyramids, and it’s a bag.",
  },
  resin: {
    guild: "winemakers",
    n: "Resin in the wine jars",
    about: "keeping wine",
    gives: "Wine keeps twice as long before it turns to vinegar",
    ask: "How to stop our wine from turning to vinegar.",
    begins:
      "Some jars turn and some don’t, Pharaoh, and nobody has ever asked what the good ones have in common. We’ll ask. It’ll mean opening a lot of jars.",
    found:
      "It’s the inside of the jar, Pharaoh, and not the wine. If you wipe it with resin first, the air can’t get through the clay. It gives the wine a taste of trees, and by the third cup you like it.",
  },
  shedeh: {
    guild: "winemakers",
    n: "Shedeh, a wine for the gods",
    about: "cooking wine",
    gives: "Caravans and ships give a quarter more for your wine",
    ask: "What was in the jars that only the gods used to get.",
    begins:
      "Shedeh, Pharaoh? I’ve seen the word on old jars, and I’ve seen it in love songs, where the girl’s voice is always supposed to be like it. Nobody has written down what it is. The winemakers went very quiet when I asked them, so I think that somebody’s grandmother knew.",
    found:
      "It’s red wine, Pharaoh, and you strain it and warm it over a fire, and then you strain it again and warm it again, and you mustn’t ever let it boil. The master of the winemakers cried when I read it out to him. He said that his family had been boiling it for a hundred years.",
  },
  furnace: {
    guild: "smiths",
    n: "A furnace that burns less",
    about: "furnaces",
    gives: "Furnaces burn half as much acacia, and a guild of smiths needs half as much copper and wood",
    ask: "How to make smithing cheaper.",
    begins:
      "Then we’ll go and be shouted at by smiths, Pharaoh. They don’t like to be watched, and they like it even less when somebody’s writing.",
    found:
      "It wants to be taller and narrower, Pharaoh, with the pipe lower down. The smiths laughed at the drawing. Then they built one, to show us how wrong it was, and they’ve used it every day since.",
  },
  stores: {
    n: "Drier grain stores",
    about: "grain stores",
    gives: "About five sacks more out of every hundred, because the mice and the damp get less",
    ask: "How to lose less of our grain.",
    begins:
      "Nobody knows how much we lose, Pharaoh, because nobody has ever wanted to be the one who said it. We’ll weigh it going in and weigh it coming out.",
    found:
      "You build the floor on little legs, Pharaoh, so that the air goes underneath, and you put a stone collar round each leg, because a mouse can’t climb over it. We watched one try all night. I felt sorry for it in the end.",
  },
  cures: {
    guild: "physicians",
    n: "A book of cures",
    about: "cures",
    gives: "Fewer people die of any sickness, and physicians do better work",
    ask: "What really cures people, and what doesn’t.",
    begins:
      "I’ll send them to sit with the sick, Pharaoh, and write down who was given what, and who got up again. The doctors won’t like it. I think that some of them already know what we’ll find.",
    found:
      "We’ve got it in three parts, Pharaoh. There’s “I can treat this”, and “I’ll fight with this”, and “there’s nothing to be done”. The last part is the longest. But we’ve stopped people using mouse dung on wounds, and I believe that’s saved more of them than all the rest.",
  },
};

export const FOUND = {
  what: "They can read, Pharaoh, and they can count, and by now they’ve read everything in the house twice. I’d like to give them something that nobody knows yet. If all of them work on it, it’ll take them about a year, and a good deal of papyrus. What would you like to know?",
  asks: [
    {
      t: "Can’t they work on all of it at once?",
      text: "I tried that when I was young, Pharaoh. You end up with nine beginnings. They find things when they argue with each other, and for that they have to be talking about the same thing.",
    },
    {
      t: "What if we forget it all again?",
      text: "We’ll write it down, Pharaoh, and anybody who can read can have it after that. As long as I’ve got scribes, they’ll copy a scroll before it wears out. The only thing that I’m afraid of is a fire, so I’d keep a second copy in some other city.",
    },
  ],
  stopped:
    "The scribes have stopped working on {about}, because there’s no guild of {trade} left that they can ask.",
  nothing: "Let them read whatever they like for now.",
  nothingAnswer: "They’ll be very happy, Pharaoh, and completely useless. I’ll come and ask you again.",
  note: "The scribes’ guild has found something out: {what}.",
  copy: "Write it out again, and send the second one to another city.",
  copyAnswer:
    "I’ll give it to somebody with good handwriting and no imagination, Pharaoh. I’ve got just the man. He’s never changed a word in his life.",
  keep: "One scroll will do. Look after it.",
  keepAnswer:
    "It’s in the dry room, Pharaoh, on the top shelf, and I’ve told them that nobody’s to take a lamp in there. They all nodded. I’ll be moving the lamps as well.",
  lost: "I’ve had news from {city} that I don’t like to bring you, Pharaoh. We had one scroll there about {what}, and it’s gone. {why} The people who wrote it are dead, and there’s nobody left who was taught to read that kind of thing. We used to know how to do it, and now we only know that somebody did.",
  lostSorry: "Then somebody will have to find it out again.",
  lostAnswer:
    "They will, Pharaoh, if there are scribes to do it. I expect that it’s happened before. There are things in the old tombs that I’ve never been able to explain, and I think that somebody had them written down.",
};
