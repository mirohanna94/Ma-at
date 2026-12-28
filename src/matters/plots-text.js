// What a plot in a city can be, who could be behind it, and what people say about them.
// {city}, {leader} and the suspects' names can be used anywhere. `off` is what happens if nobody stops it.

export const SCHEMES = {
  grain: {
    rumour:
      "The granary at {city} is full, Pharaoh. The letter says so three times. I’ve never had to say that a full thing was full.",
    signs: [
      "The granary’s full, Pharaoh. Everybody’s been told to say so.",
      "The grain boats leave at night here. They sit very low in the water, for empty boats.",
    ],
    own: "It was going to rot, Pharaoh. I was saving it. ... In Byblos.",
    off: "The granary at {city} is empty, Pharaoh. They’d stacked full sacks in front of nothing. It was very nicely stacked.",
    cost: { grain: 6, folk: -9, you: -6 },
  },
  tombs: {
    rumour:
      "Gold’s got cheap in {city}, Pharaoh. Old gold. A woman bought a fish with a finger ring, and the finger’s name was on it.",
    signs: [
      "There are fresh footprints on the hill of the dead, Pharaoh. Going up light, and coming down heavy.",
      "I bought a cup last week with somebody’s name on it. I looked him up. He’s been dead for four hundred years.",
    ],
    own: "They weren’t using it, Pharaoh. I did ask. I stood there and I asked out loud.",
    off: "They’ve opened eleven tombs at {city}, Pharaoh. The families are standing on the hill with lamps. Nobody knows which bones are whose.",
    cost: { god: -12, you: -7 },
  },
  spears: {
    rumour:
      "The coppersmiths at {city} are working nights, Pharaoh. I asked what they’re making. Pots, they said. I asked to see a pot.",
    signs: [
      "My cousin’s making spears, Pharaoh. He says that they’re for a play.",
      "The young men have stopped coming to market. They’re all out in the reeds, learning to stand in a line.",
    ],
    own: "They’re only spears, Pharaoh. A spear doesn’t mean anything until somebody points it.",
    off: "{city} has shut its gate to your tax men, Pharaoh. There’s a line of boys on the wall with new spears. They look very frightened, and very pleased.",
    cost: { bond: -14, you: -8 },
  },
  seal: {
    rumour:
      "I’ve had a letter from {city}, Pharaoh, thanking you for the new beer tax. I didn’t know that we had a new beer tax. Do we have a new beer tax?",
    signs: [
      "We’ve all paid your new tax, Pharaoh. The one for having windows. ... You look surprised.",
      "I’ve got an order with your seal on it. It’s a lovely seal. The bird’s facing the wrong way.",
    ],
    own: "You’ve got so many orders, Pharaoh. I only added a few. Some of them were quite good.",
    off: "People in {city} have been paying taxes that you never asked for, Pharaoh. They burned one of your letters in the square. It was a real one.",
    cost: { you: -14, folk: -5 },
  },
  statue: {
    rumour:
      "The god at {city} looks different, Pharaoh. The priests say it’s the light. It’s been the light for a month.",
    signs: [
      "That’s not our god, Pharaoh. I’ve prayed to him for sixty years. He’s got a different chin.",
      "The god’s been put on a lighter cart. Four men used to carry him. Now it’s two, and they’re chatting.",
    ],
    own: "He’s wood, Pharaoh, under the gold. He was always wood. I just thought that somebody should have the gold.",
    off: "The god of {city} fell over at the festival, Pharaoh, and he floated. Everybody saw. Gold doesn’t float.",
    cost: { god: -14, folk: -5 },
  },
};

// Everyone a plot can point to, besides the city's leader. `f` is left to chance.
export const SUSPECTS = {
  priest: "Second priest of the temple",
  scribe: "Keeps the lists",
  guard: "Leads the Medjay here",
  merchant: "Owns most of the boats",
  steward: "Runs the leader’s house",
};

// Five things you can notice about somebody. Each witness saw one of them. Yes comes first, then no.
export const TRAITS = {
  tall: {
    known: ["Tall", "Short"],
    seen: [
      "Somebody came past in the night, and had to duck under the washing",
      "Somebody came past in the night, and walked straight under the washing without ducking",
    ],
  },
  left: {
    known: ["Left-handed", "Right-handed"],
    seen: [
      "I found a rope that they’d used. It was tied by somebody left-handed. I had to stand backwards to undo it",
      "I found a rope that they’d used. It was tied the ordinary way, by somebody right-handed",
    ],
  },
  incense: {
    known: ["Smells of incense", "Smells of onions"],
    seen: [
      "I was behind a door. I didn’t see a face, but I smelled incense",
      "I was behind a door. I didn’t see a face, but I smelled onions",
    ],
  },
  limp: {
    known: ["Has a limp", "Walks fast"],
    seen: [
      "I heard them go by in the dark. One long step, one short. Somebody with a limp",
      "I heard them go by in the dark. Quick, even steps. No limp",
    ],
  },
  cough: {
    known: ["Has a cough", "Hums"],
    seen: [
      "Whoever does it has a cough. I heard it all the way up the lane",
      "Whoever does it hums. Quite a cheerful tune, considering",
    ],
  },
};

// The five places in a city: who talks to you there, and how they begin. `why` is what they say if you ask why they are
// telling you, when it's true and when it isn't.
export const PLACES = {
  market: {
    r: "Sells figs",
    f: 1,
    begins: [
      "You’re blocking the figs, Pharaoh. Come round this side.",
      "Buy something, Pharaoh, so that it looks natural.",
    ],
    honest: "Because I live here, Pharaoh. You’re going home on that boat, and I’m not.",
    liar: "Why? No reason! ... I had a cousin who wanted that job, that’s all. It’s got nothing to do with it.",
  },
  temple: {
    r: "Sweeps the temple",
    begins: [
      "I sweep, Pharaoh. People don’t see me, so I see them.",
      "Mind the wet floor, Pharaoh. And mind who’s behind you.",
    ],
    honest: "I asked the god if I should. He didn’t say no.",
    liar: "I was told that you’d ask me, Pharaoh. ... I mean that I thought you might.",
  },
  house: {
    r: "Pours the wine",
    begins: [
      "More wine, Pharaoh? Lean in, as if you’re choosing.",
      "I only pour, Pharaoh. But I pour very slowly.",
    ],
    honest: "Nobody’s ever asked me anything before, Pharaoh. I’ve been saving it up.",
    liar: "It’s what everybody’s saying, Pharaoh. Well. It’s what I was saying, and then everybody was.",
  },
  quay: {
    r: "Ties up the boats",
    begins: [
      "Hold this rope, Pharaoh. Just while we talk.",
      "I count boats, Pharaoh. I count what gets on them, too. Nobody asked me to.",
    ],
    honest: "My brother drowned loading at night, Pharaoh. They said that there wasn’t a boat.",
    liar: "Somebody’s paid for my new rope, Pharaoh. I can’t say who. ... I shouldn’t have said that there was somebody.",
  },
  streets: {
    r: "Doesn’t give a name",
    begins: [
      "Nice cloak. Your feet are too clean for it.",
      "You’re new. Sit there. Not there, that’s Kasa’s.",
    ],
    honest: "You bought me a beer and didn’t ask my name. Nobody clean does that.",
    liar: "Same reason I tell anybody anything, friend. I got paid. ... Not by you.",
  },
};

// If you go back to a place, somebody else tells you whether the first one could be trusted.
export const SECOND_VISIT = {
  true: [
    "You talked to {witness}, didn’t you? That one doesn’t lie, Pharaoh. It’s cost {him:witness} two husbands and a job.",
    "{witness} told you what {he:witness} saw? Good. {He:witness} told us as well. We told {him:witness} to keep quiet.",
  ],
  false: [
    "{witness}? I wouldn’t, Pharaoh. {He:witness} was asleep that night. I know, because I was the one snoring.",
    "{witness} has new sandals, Pharaoh. Since the day before you came. I’d think about that.",
  ],
};

export const NOTHING_NEW = [
  "That’s all that anybody here knows, Pharaoh. We’ve started making things up, so I’d go now.",
];

export const WRONG = [
  "Me? ... I held the lamp for you when you arrived, Pharaoh. I’d been so looking forward to it.",
  "No, Pharaoh. But I’ll tell you something. Whoever it really is just heard you say my name.",
  "I’ve got six children and a pension, Pharaoh. I haven’t got a plot. I’d have liked to be asked, honestly.",
];

export const CAUGHT = {
  trial: {
    t: "You’ll be tried, here, in front of everybody.",
    did: "You put {culprit} on trial in {city}",
    tags: { justice: 3, truth: 2 },
    city: { you: 10, folk: 5 },
    text: "In front of everybody? ... My mother comes to those.",
  },
  leave: {
    t: "Be out of Egypt by morning.",
    did: "You sent {culprit} out of Egypt",
    tags: { mercy: 1, justice: 1 },
    city: { you: 4 },
    text: "By morning. That’s generous, Pharaoh. I’d packed. I always thought that it’d be about now.",
  },
  keep: {
    t: "You work for me now.",
    sub: "Brings 4 gold, and nobody is told",
    did: "You made a deal with {culprit} in {city}",
    tags: { justice: -2, truth: -2, wealth: 1 },
    gain: { gold: 4 },
    text: "Oh, thank goodness. The hours were terrible. ... What would you like stolen?",
    keeps: 1,
  },
};
