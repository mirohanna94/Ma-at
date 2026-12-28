// Where the people's children learn, on a stay in a city. Most of them learned their parents' work by doing it. A few
// boys went to a school beside the temple, to become scribes.
export const WHERE = {
  text: "Most of the children here learn what their fathers and mothers do, Pharaoh, and they learn it by standing next to them. There’s a school beside the temple as well, for the boys who are going to be scribes. I went to one like it. Which would you like to see?",
  trade: "Take me to where they work.",
  scribes: "Take me to the school.",
};

// Who is teaching in each city, and what they tell you, by city id.
export const TRADES = {
  bub: {
    n: "Tahat",
    f: 1,
    r: "Presses the wine",
    text: "They begin in the treading vat, Pharaoh, because they’re light and they like it, and after that it takes me ten years to teach them everything that isn’t treading. That boy at the end can already tell me which jar will turn to vinegar, and he does it by putting his ear to it. I don’t know how. I’ve never been able to.",
  },
  mem: {
    n: "Ptahemwia",
    r: "Teaches the young masons",
    text: "I give each of them a stone when they come to me, Pharaoh, and I tell them to make one side of it flat. It takes some of them a month. They all think that I’m wasting their time, until the day when I put two of the stones together and they can’t get a reed in between.",
  },
  her: {
    n: "Hednefer",
    r: "Mends the canal banks",
    text: "They carry the mud and I place it, Pharaoh, and when they’re taller they’ll place it and I’ll sit down. I’m teaching them to listen to the bank at night, because water makes a small noise for a long time before it makes a large one. My own father didn’t teach me that until it was too late for the lower field.",
  },
  hrm: {
    n: "Meryre",
    r: "Makes papyrus",
    text: "You have to cut the reed on the day that you use it, Pharaoh, and lay one row across the other, and beat it until they forget that they were ever two. The girls are better at it than the boys, because the boys want to go on hitting it. Everything that’s written in this city was written on something that a child here made.",
  },
  wst: {
    n: "Nebre",
    r: "Paints in the tombs",
    text: "I let them grind the colours for two years, Pharaoh, and then I let them do the stars on the ceiling, because nobody looks closely at the stars. That’s my son up there with the yellow. He has painted four thousand of them, and yesterday he asked me whether he could do a duck.",
  },
  sai: {
    n: "Takhat",
    f: 1,
    r: "Weaves linen",
    text: "My mother taught me on this loom, Pharaoh, and I’m teaching these three on it, and you can see where all our feet have worn the floor. The little one is still too short to reach across, so she tells the others when they’ve made a mistake. She’s never wrong, and they can’t bear her.",
  },
  abd: {
    n: "Ramose",
    r: "Carves the names of the dead",
    text: "Before I let them near a real stone, Pharaoh, they have to carve their own names a hundred times on broken ones. They complain about it. But somebody’s whole family is going to stand in front of that stone and read it aloud, and if the name is wrong, then they’ll have come all this way to feed a stranger.",
  },
  edf: {
    n: "Khnumose",
    r: "Casts copper",
    text: "They work the bellows with their feet, Pharaoh, two and two, and they sing so that they keep time, because if the fire drops then the whole pour is lost. I’ve had to forbid three of the songs. I tell them that an ordinary spear and a good one look just the same, and that the only person who ever finds out is the man who’s holding it.",
  },
  ele: {
    n: "Setka",
    r: "Cuts granite",
    text: "You can’t cut this stone with copper, Pharaoh. You have to pound it with a harder one, and wait, and pound it again, so the first thing that I teach them is how to be bored. The second is where to stand. I’ve got all my fingers, and I make them count them before I say anything else.",
  },
};

export const TRADE_QUESTION = {
  t: "Do they want to do this work?",
  text: "Nobody ever asked me that, Pharaoh, so I never thought of asking them. I’ll tell you what I do know. When there’s bread in the house they come here early, and when there isn’t they don’t come at all, because they’ve been sent out to look for some.",
};

export const SCHOOL = {
  n: "Amenemope",
  r: "Teaches the young scribes",
  text: "We have eleven boys at present, Pharaoh, and they sit on the ground and copy out what I read to them. They write on broken pots, because I won’t give papyrus to anybody who still draws faces inside the letters. There’s an old saying that a boy’s ears are on his back, and that he listens when he’s beaten. I’ve been teaching for thirty years, and I’ve found that he listens a good deal better when he’s curious.",
  question: "What becomes of them afterwards?",
  answer:
    "They count things, Pharaoh. They count your grain when it comes in and again when it goes out, and when the two numbers don’t agree, one of them has to have the courage to say so. I can teach any boy to count. The other part I can only hope for.",
};

export const STAY_WITH_THEM = {
  trade: "Stay all week, and let them teach you.",
  scribes: "Stay all week, and sit on the ground with them.",
};

export const STAYED = {
  trade:
    "You were the worst pupil that I’ve had in years, Pharaoh, and I say it with great respect. But not one of them has gone home early all week. When they’re old they’ll be telling people that they once showed the pharaoh how it’s done, and they’ll have to be good at it, or nobody will believe them.",
  scribes:
    "The boy beside you corrected your writing, Pharaoh, and then he turned round and saw who you were, and I thought that he’d stopped breathing. He was right, though, wasn’t he? He’s asked me since whether a scribe is allowed to correct a pharaoh. I told him that a good one has to.",
};

export const GOODBYE = "I won’t keep you from your work.";

// When a royal child has come along.
export const JOIN_THEM = "Sit down with them, {child}.";
export const JOINED = {
  trade:
    "They showed me how to do it, and then they let me do it wrong, and nobody was polite about it. There was one who said that I’d make a good one if I wasn’t busy being royal. Can we come back tomorrow?",
  scribes:
    "They don’t know as much as I do, but they’re much faster. They’ve all got hard places on their fingers from the reed. One of them asked me what it’s like to have a new sheet of papyrus every time, and I didn’t know what to say, because I’d never noticed.",
};
export const JOINED_BOOK = {
  trade: "Worked all week beside the children of {city}.",
  scribes: "Sat on the ground at the school in {city}.",
};
