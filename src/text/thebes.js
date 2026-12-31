// Thebes, where the city itself is what you choose from: what the signs say, and what people tell you at each place. The guild
// quarters have their own words in src/text/guild-quarters.js, and the neighbourhood in src/text/thebes-street.js.

// The signs on the places, by the name of the place in city-stay.js.
export const SIGNS = {
  house: "The leader’s house",
  houseNeeds: "The leader needs you",
  market: "Market",
  temple: "Temple of Amun",
  quay: "Harbour",
  lessons: "School",
  life: "House of Life",
  streets: "Where people live",
  camp: "Soldiers’ camp",
  granary: "Granary",
  empty: "Empty quarter",
  quarter: "{trade} quarter",
};

export const STREETS_PLACE = ["Where people live.", "The bread, the well, and whoever is shouting"];
export const FREE = {
  granary: ["Look into the granary.", "Doesn’t take a week"],
  quarter: ["The quarter of the {trade}.", "Doesn’t take a week"],
  empty: ["The empty quarter.", "Doesn’t take a week"],
};
// The scribe, after you've only looked in somewhere.
export const STILL_TIME = [
  "That was only a short walk, Pharaoh, so we still have the whole week in front of us. Where shall we go?",
  "They’re still holding the chair for you, Pharaoh, and nobody has minded waiting. Where would you like to go now?",
];

const BINS = [
  "nothing is left in any of the six bins",
  "one bin is all that’s left",
  "two of the six bins are full",
  "three of the six bins are full",
  "four of the six bins are full",
  "five of the six bins are full",
  "all six bins are full",
];
export const GRANARY = {
  scribe: "Scribe of the granary at Thebes",
  look: (bins) =>
    `You can see it as well as I can, Pharaoh: ${BINS[bins]}. I count them every evening, and then I send the number down the river to your palace, and I’ve never yet been thanked for a small one.`,
  bare: "There’s hardly anything left but dust and beetles, Pharaoh, and I’ve swept up the dust. I’d ask you not to come in here often until after the harvest, because it frightens people to see you look into an empty bin.",
  send: "Send grain to {city}.",
  sent: "I’ll have the donkeys loaded before you’ve turned round, Pharaoh, because I’ve heard how it is at {city}. The people here will count the sacks as they go past, so it might be as well if you were seen in the market this week.",
  open: "Give some to the people here.",
  opened:
    "Then I’d stand back from the gate, Pharaoh, because they’ll have heard you before I’ve finished writing it down.",
  asks: [
    {
      t: "Does any of it go missing?",
      text: "Some of it always does, Pharaoh. The mice take a little, and the damp takes a little, and I’ve written down both for eleven years. If I ever write that nothing was lost, then that’s the year when you should send somebody to look behind my own door.",
    },
    {
      t: "How long would this feed the city?",
      text: "One bin feeds Thebes for about a month, if everybody eats a little less than they’d like to. My father kept this place before me, and he used to say that you can hear how full it is by whether the children outside are playing or sitting down.",
    },
  ],
  leave: "Keep counting.",
};

export const PAINTERS = {
  t: "Put painters on the front towers.",
  text: "They can have the poles up today, Pharaoh. The paint on the left tower has been coming away for years, and people had begun to pick up the pieces and sell them. Whoever comes up that road will see the colours long before they see me.",
  note: "Painters are at work on the towers of the temple at Thebes.",
};

export const BYBLOS = {
  t: "Send a boat to Byblos for cedar.",
  text: "You see that gap along the quay, Pharaoh? That’s where the cedar boat used to lie, and the old sailors come down here to look at it and then go home again. I’ve had a crew waiting to hear you say that for two years, and they had her untied before you’d finished.",
  note: "A boat has left Thebes for Byblos, to buy cedar.",
  master: "Harbour master of Thebes",
  came: "She’s back, Pharaoh, and she’s so low in the water that I sent a boy running for ropes. They had to wait two months for the prince of Byblos to come out of his house, and then he wanted to talk about his grandfather. But it’s good cedar, and you can smell it from the end of the quay.",
  cameNote: "The boat from Byblos is home, with {cedar} cedar.",
  lost: "I’ve come myself, Pharaoh, because I wouldn’t send a boy to tell you this. A captain from Tyre saw our boat go onto the rocks in a storm, a day south of Byblos. Nineteen of the men got to the shore. The other eleven were from three streets in Thebes, and their mothers have been coming down to my quay to ask me when she’s due.",
  lostNote: "The boat that you sent to Byblos was wrecked. Eleven men drowned.",
  told: [
    {
      t: "I’ll go and tell their mothers with you.",
      text: "Then I’ll wait until you’re ready, Pharaoh. I’ve been trying since yesterday to walk up that street, and I’ve got as far as the well.",
    },
    {
      t: "Give each of their families bread for two years.",
      text: "I’ll see that it comes on the first day of every month, Pharaoh. It won’t stop them coming down to the quay, but at least they’ll have eaten.",
    },
    {
      t: "The sea does that.",
      text: "It does, Pharaoh. I’ve told people so myself, and I’ve never known it to help.",
    },
  ],
  store: "Bring it up to the stores.",
};

// Asked for once, in the first reign that comes to it: whether a street is pulled down so that the god's boat can turn.
export const STREET = {
  text: "Before we go in, Pharaoh, I’d like you to look at these people. The priests want to pull down a whole street, so that the god’s boat has room to turn when they carry it out at the festival. Sixty families live there, and these are some of them. I told the priests that I’d do nothing until you’d seen their faces.",
  asks: [
    {
      t: "Why can’t the boat turn where it is?",
      text: "Because they’ve made it longer, Pharaoh. It’s carried by thirty men now, and it used to be twenty. Last year they had to put the god down on the ground while they worked out who should walk backwards, and the priests have been ashamed of it ever since.",
    },
    {
      t: "How long have these people lived there?",
      text: "That old woman was born in the house that she lives in, and so was her mother. The man next to her built his own two years ago, with his brothers, and he’s told me what every single brick cost him. I didn’t ask him, Pharaoh. He wanted somebody to know.",
    },
  ],
  keep: {
    t: "The houses stay.",
    sub: "The priests won’t like it",
    text: "Listen to them, Pharaoh. I’ll go and tell the priests myself, and I’ll walk there slowly, so that these people have time to get home and tell the others.",
    note: "You kept a street of Thebes from being pulled down for the god’s boat.",
  },
  build: {
    t: "Build the families better houses first.",
    text: "That’s sensible, Pharaoh, although it’s going to be expensive. I’ll tell the priests that they’ll have their road when the last family has a roof, and not a day sooner. The old woman wants to know whether she can take her door with her.",
    note: "Sixty families at Thebes were given new houses, and the god’s boat has room to turn.",
  },
  god: {
    t: "The god’s boat comes first.",
    sub: "Sixty families lose their homes",
    text: "The priests will be very pleased, Pharaoh. I’ll have to ask you to go in ahead of me now, because somebody has to tell these people, and I’d sooner that you didn’t have to hear it.",
    note: "A street at Thebes was pulled down, so that the god’s boat could turn.",
  },
  // about a year later
  later: {
    who: {
      keep: "Priest who carries the god’s boat",
      build: "Woman from the new houses",
      god: "Man who used to live in the street",
    },
    keep: {
      text: "We carried the god out at the festival, Pharaoh, and we did what we could with the corner. I was one of the four who had to walk backwards. An old woman came out of her house and told us how to get round it, because she’s watched us do it for sixty years, and in the end we did as she said. The high priest hasn’t mentioned it to you, has he?",
      ask: "Was the god angry?",
      answer:
        "I had him on my shoulder, Pharaoh, and he didn’t feel any heavier than usual. I think that he was pleased to stop outside a kitchen for a while.",
    },
    build: {
      text: "We’ve been in the new houses since the flood, Pharaoh, and I’ve walked all the way here to tell you that the roof doesn’t leak. My husband says that nobody goes to the palace to say that. I told him that you must hear about every roof in Egypt that does, so you might like to hear about one that doesn’t.",
      ask: "Do you miss the old street?",
      answer:
        "I miss the step. We’d all sat on it for so long that it had a dip in the middle. My mother had her old door put in the new wall, and she still goes out and says good evening to it.",
    },
    god: {
      text: "I had a house at Thebes, Pharaoh, until the god’s boat needed the room. I’ve built another one, down where the water comes in. I went to the festival, because I wanted to see it. The boat turned where my bed used to be, and it had space to spare on both sides. It would have gone round if they’d only taken the house on the corner.",
      ask: "What do you want from me?",
      answer:
        "I wanted to tell somebody who could have done it differently. There was nobody else that I could think of.",
      give: "Build him a house on higher ground.",
      gave: "For me, Pharaoh? There were sixty of us. I’ll take it, because I’ve got four children and the water is rising. But I’ll have to walk past the others when I carry the bricks.",
    },
    leave: "Thank you for telling me.",
  },
};
