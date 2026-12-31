// Words for putting a statue exactly where the pharaoh wants it, and for the people who come to talk about where it stands.

// What Ramesses II called his were much like these: "Beloved of Atum", "Ruler of Rulers".
export const NAMES_FOR = {
  pharaoh: [
    "{pharaoh}, Beloved of {god}",
    "{pharaoh}, Ruler of Rulers",
    "{pharaoh} Hears You",
    "Strong Is {pharaoh}",
  ],
  giant: ["{pharaoh}, Sun of Rulers", "{pharaoh}, Beloved of {god}", "The Whole Land Sees {pharaoh}"],
  god: ["Watcher of {god}", "{god} Is Awake", "Friend of {city}"],
};

export const PLACING = {
  title: {
    pharaoh: "Where in {city} will your statue stand?",
    giant: "Where in {city} will the giant stand?",
    god: "Where in {city} will the sphinx lie?",
    names: "Where in {city} will the stone stand?",
  },
  how: "Drag it to where you want it. Drag the ring to turn it.",
  name: "What is it called?",
  another: "Another name",
  left: "Turn left",
  right: "Turn right",
  seal: "Seal it here",
  back: "Not yet",
  pair: "It stands in line with the others.",
  meaning: {
    gate: "This is in the god’s way. The priests will have to carry the god round it.",
    beside: "Everybody who goes to the temple will pass it.",
    market: "The whole market will see it every day, whatever they think of you.",
    river: "Every boat that comes past will see it.",
    open: "It’s quiet here, and there’s room around it.",
  },
  blocked: {
    water: "Too close to the water.",
    house: "People live here.",
    temple: "This ground is the god’s.",
    statue: "Too close to another statue.",
    wall: "Too close to the wall.",
    stall: "There are market stalls here.",
    far: "Too far outside the city.",
  },
};

export const PLACED_NOTES = {
  put: {
    pharaoh: "A statue of you stands in {city} now: “{name}”.",
    giant: "A giant stands in {city} now, and it’s you: “{name}”.",
    god: "A new sphinx lies in {city}: “{name}”.",
    names: "The names of the dead stand in {city}, where everybody can read them.",
  },
  pair: "Two statues of you stand together in {city}. People have begun to meet between them.",
  four: "Four statues of you make a square in {city}. The people there already have a name for it, and so have their children.",
  boat: "The boatmen took the giant on board and sailed with it. They wouldn’t let anybody sneeze.",
  madeWay: "The golden {god} is coming up the way to the gate, so what you had put there was moved aside.",
  left: "The guild that was carving the giant at {city} is gone. It lies in the yard as far as they got.",
  noArtisans: "Only a guild of artisans can carve a giant.",
};

export const CITY_STATUES = {
  title: "Statue of {pharaoh}",
  giant: "Giant statue of {pharaoh}",
  sphinx: "Sphinx",
  namingStone: "The names of the dead",
  by: "Put here by {pharaoh}.",
  yours: "Put here by you.",
  was: "It was made for {pharaoh}. The name has been cut again.",
  turned: "Somebody has turned its face away.",
  fallen: "They have pulled it down.",
};

export const SPOT = {
  giantOpen:
    "I don’t know how to tell you this quietly, Pharaoh, so I’ll just say it. It’s finished. I’ve worked on it for so long that my daughter learned to walk holding on to its foot, and this morning she climbed off it by herself. When I stand at the bottom I can’t see the face. I have to trust that it’s still you up there. Where is it going?",
  noBoat:
    "They’ve asked every boatman on the bank, and they all look at the giant, and then at their boat, and then at their feet. It takes a big boat of cedar, one that boatmen built themselves, and there isn’t one free. So it can stay here with us, or it can wait.",
  another: "Show me the other cities.",
  anotherAnswer:
    "All of them, Pharaoh? I’ll fetch the scroll with the river on it. I’m not good with maps, but the boatmen are, and they’re already leaning in at the window.",
  other:
    "{city}. Yes, that’s this bend here. I’ve never been, Pharaoh, but one of the boatmen says that the ground is flat and that nobody there has ever been given anything by anybody, so they’ll be up early for it.",
  wait: "Let it wait until there’s a boat for it.",
  waitAnswer:
    "Then we’ll put a mat over it, Pharaoh, so that the birds don’t get used to it. I’ll come back when somebody has a boat.",
  thatOne: "{city}.",
  giant: {
    least:
      "{city}, Pharaoh? They don’t like you there, and this is a great deal of you all at once. I’ll have it hauled in by day, slowly, so that they can get it over with.",
    most: "They’ll need to widen their eyes, Pharaoh. I’ve got a cousin at {city}, and she says that they’ve been arguing for a month about who gets to hold the ropes.",
    home: "It’s staying here? Then I’ll see it every morning for the rest of my life. I’d better start liking the left ear.",
  },
};

// The priest whose god has to go round it.
export const IN_THE_WAY = {
  role: "Priest from {city}",
  open: "We carried {god} out to the river yesterday, Pharaoh, as we do every year, and we got as far as your statue. I was at the front, on the left. You can’t turn a god’s boat in a narrow place, because the men behind you can’t see. So we stood there. Then we lifted {god} over the corner of the plinth, twelve of us, with our arms straight up, and an old man in the crowd began to cry, and I don’t think that he was moved. I’ve come to ask whether it has to be exactly there.",
  asks: [
    {
      t: "Was the god hurt?",
      text: "No, Pharaoh. The gold is a little thinner on one side now, where it touched your shoulder. We’ve turned that side to the wall. I’ve told {god} that it was an accident, and I’d like to be able to go on saying so.",
    },
  ],
  move: "You’re right. I’ll move it.",
  moveAnswer:
    "You will? Thank you, Pharaoh. I had a much longer speech. My brother and I practised it on the boat, he was you, and he was very rude to me.",
  leave: "It stays. The god can go round.",
  leaveAnswer:
    "Round, Pharaoh. Through the street of the potters, then, because there isn’t another one. They’ll be very honoured. They’ll have to take their washing in.",
  greet: "Then let {god} stop there every year, and greet me.",
  greetAnswer:
    "Stop on purpose? If it’s on purpose, then it isn’t in the way. It’s a visit. I’ll have to ask the others, Pharaoh, but I think that you’ve just saved us from the potters.",
};

// People have begun to bring things to a statue with a name.
export const BREAD = {
  role: "Woman from {city}",
  open: "I hope that I’m allowed to ask this, Pharaoh. It’s about “{name}”. I put an onion in front of it in the spring, because my son was on a boat and I’d already asked everybody else. And he came home. I didn’t say anything to anybody, only to my sister. Now there’s bread there every morning, and beer, and yesterday somebody had left a very small shoe. They say the whole name when they ask for something. Nobody says “the statue” any more. Is it all right? The priest’s boy told me that it’s only a stone.",
  asks: [
    {
      t: "What do they ask it for?",
      text: "What you’d ask anybody for who looked as if they had time, Pharaoh. A cow that won’t get up. A girl who won’t look at somebody. There’s a man who comes only to complain about his neighbour, and I don’t think that he wants anything done, he just wants to be heard with the name and everything.",
    },
  ],
  let: "Let them. I hope that it listens better than I do.",
  letAnswer:
    "You’re not so bad, Pharaoh. Oh, I shouldn’t have said that. I’ll tell them that it’s allowed. They’ll be glad, and one or two of them will be disappointed, because they liked it better when it was a secret.",
  table: "Have a stone table put there, and give the bread to whoever is hungry in the evening.",
  tableAnswer:
    "So that it’s eaten, and not only by dogs? I’ll see to that myself, Pharaoh. I know who’s hungry. I’ve been sitting there since the spring, and you find out who looks at the bread and who looks at the statue.",
  gods: "Tell them to take their bread to the god.",
  godsAnswer:
    "Yes, Pharaoh. I’ll tell them. The temple’s a long way in, though, and there’s a door, and somebody who stands at it. That was the good thing about the other one. It was just there, on the way home.",
};

// It stands in a market where they can't stand the pharaoh.
export const MUD = {
  role: "Potter from {city}",
  open: "They sent me because I’ve got the least to lose, Pharaoh. It’s your statue, in our market. Somebody hung a basket over its head on the first day, and everybody laughed, and then it was every day. On market days they ask it the price of bread, and then they wait for it to answer. I do the voice. I’m not proud of it. But I’ve been thinking that if you put yourself in the middle of people who can’t buy bread, then somebody’s going to ask you about it, and I thought that you might like to know what they ask.",
  asks: [
    {
      t: "What do you say, when you do my voice?",
      text: "“Has anybody tried eating less?” That’s the one that they always want again, Pharaoh. I’m sorry. You said that you wanted to know.",
    },
  ],
  bread: "Share out twenty sacks of grain in front of it, this week.",
  breadAnswer:
    "From the statue’s own feet? That would, yes. I’d have to find something else to do with the voice. I’ll take the basket down myself, Pharaoh. It’s my basket.",
  laugh: "Go on doing the voice. Come and tell me what they laugh at.",
  laughAnswer:
    "You want me to come back and do you, for you? I’ll need a cup of beer first, Pharaoh. But all right. I’ll leave out the walk.",
  guards: "Put guards on it. The next one who laughs can laugh in the quarry.",
  guardsAnswer:
    "It’ll be quiet, then. I’ll tell them. You should know that it’s only a market because people talk there, Pharaoh. If they’ve got to be careful, they’ll put their onions down somewhere else.",
};

// A new pharaoh, and the statue of the one before.
export const HEIR = {
  role: "Keeper of the road at {city}",
  open: "I look after the statues at {city}, Pharaoh. I wash them, and I chase the goats off. When there’s a new pharaoh I always come and ask, because if I don’t, then somebody else decides it at night with a hammer. {before} chose the place for “{name}” down to the width of a hand. They had us move it three times. What would you like me to do with it?",
  asks: [
    {
      t: "What do people there say about it?",
      text: "They still say good morning to it, Pharaoh, some of them. The young ones have started to say it to the plinth, because that’s as high as they look. It takes about twenty years before nobody says it any more. I’ve timed it.",
    },
  ],
  leave: "Leave it as it is, and keep washing it.",
  leaveAnswer:
    "I was hoping for that, Pharaoh. I’d only just got the birds off the crown. I’ll tell “{name}” that you asked, if that isn’t a foolish thing to do. I talk to all of them.",
  turn: "Turn it round, with its face away from the people.",
  turnAnswer:
    "To look at nothing? We can do that with four poles and some fat, Pharaoh. It’ll be done by supper. I had one like that when I started. People used to walk round to the front to see who it was, and I don’t think that anybody had thought of that.",
  own: "Cut my name where {before}’s was.",
  ownAnswer:
    "The face as well, or only the name? Only the name, then. That’s what most of them say. You’ll be able to feel the old one with your thumb, Pharaoh, if you ever come and stand close to it, but nobody ever does.",
  move: "It’s in the wrong place. I’ll find it a better one.",
  moveAnswer:
    "So will the next one, I expect, Pharaoh. I’ll keep the sledge. I’ve learned not to give the sledge back.",
};

// A giant that was never finished.
export const UNFINISHED = {
  role: "Watchman of the yard at {city}",
  open: "There’s a giant lying in the yard at {city}, Pharaoh, and nobody’s told me to stop guarding it, so I haven’t. It’s {before}, as far as the {part}. After that it’s only stone, with the lines still drawn on it in red. The artisans who could do the rest are gone. Children play that they’re the ones who wake it up. I’m not asking for anything. I only wondered if somebody knew that it was there.",
  parts: ["crown", "shoulders", "knees"],
  leave: "Let it lie. People ought to see that not everything gets finished.",
  leaveAnswer:
    "I’ll stay on, then, Pharaoh. It’s good to lean against in the evening. The stone keeps warm for an hour after the sun’s gone, and I’ve never told anybody that, because then they’d all come.",
  cut: "Cut it into blocks. We need the stone.",
  cutAnswer:
    "The face too? I’ll ask them to begin at the other end, Pharaoh, and perhaps they’ll have enough before they get there. I know that it’s only stone. It’s just that it’s been looking at me for years.",
  cutSub: "{stone} blocks of stone come back",
  finish: "The artisans are back at {city}. Let them finish it, with my face.",
  finishAnswer:
    "Yours? There’s a good deal of nose there already, Pharaoh, and I’m not sure how much of it they can take off. But they’ll be glad. One of them asked me last week if he could just touch it.",
  finishSub: "They go on with it as soon as nothing else is in their yard",
};
