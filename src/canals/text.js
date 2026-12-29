// Everything that is said and written about the canals. What the real ones were like is in the Sebayt (src/text/sebayt.js).

export const CANAL_PLANS = {
  where: {
    text: "I’d dig where there’s good soil and no water on it, Pharaoh, and I know two places like that. In a few years you wouldn’t recognise either of them.",
  },
  arm: {
    pick: "Behind Hermopolis, where the river used to have another arm",
    text: "There was once a second arm of the river, Pharaoh. It left the Nile beside Abydos and ran along the edge of the desert, behind Hermopolis and Herakleopolis, all the way to the Fayum. It’s full of sand now, and people graze goats on it. We’d dig it out from this end, so Abydos would have water first, and the others after that, and there’d be fields on both sides of it.",
  },
  edfu: {
    pick: "Behind Edfu, where there has never been water",
    text: "The people of Edfu have a strip of fields so narrow that you can throw a stone across it, Pharaoh, and behind that there’s nothing until Libya. We’d bring the water in above the city and lead it round the back, and let it end in a pond. It’s shorter than the other one, but nobody has ever dug there, so I can’t promise you what’s under the sand.",
  },
  dig: {
    asks: [
      {
        t: "Who’ll be glad of it?",
        text: "Whoever gets a field from it, Pharaoh, and that’s mostly younger sons who’d have had nothing. And you will, in a year when the river’s too low, because a canal holds on to its water after the Nile has gone down.",
      },
      {
        t: "Who won’t?",
        text: "The herders, Pharaoh. They’ve grazed their goats along there since their grandfathers’ time, and nobody can graze a goat on somebody else’s wheat for long.",
      },
      {
        t: "Couldn’t you dig one at Elephantine?",
        text: "It’s an island of granite with some more granite beside it, Pharaoh. I could dig there for the rest of my life, and you’d have a very fine hole.",
      },
    ],
    begin: "Dig it.",
    begun:
      "We’ll start at the river and work inland, Pharaoh, and we’ll leave a bank of earth standing at the front until the end. I’ve seen what happens to people who take that away too early.",
  },
};

export const CANAL_NOTES = {
  begun: "The builders have begun to dig out {road}.",
  short: "There was no {thing} for the people digging {road}, so they put down their hoes.",
  finished: "Water is running the whole length of {road}.",
  reached: "The water has come as far as {city}, and the land there is turning green.",
  sand: "Mud is filling {road}, and nobody has been sent to clear it. The fields beside it are drying out.",
  covered: "{Road} is dry, and the desert has taken the fields beside it.",
  clean: "The builders cleared the mud out of {road}, and the fields are green again.",
};

// As in src/roads/text.js: the third word of an answer is what it does.
export const CANAL_SCENES = {
  finished: {
    who: "Farmer from the new fields",
    open: "I’m the fourth of five brothers, Pharaoh, so I was never going to have a field. My father used to say it as a joke. Now I’ve got one, and it’s black, and there’s water at the end of it that I can hear from my bed. I walked here because I wanted to see who’d done it.",
    ask: {
      t: "What was there before?",
      text: "Sand, Pharaoh, and one thorn tree. I’ve kept the tree. I sit under it and look at my barley.",
    },
    options: [
      [
        "Thank the people who dug it, and not me.",
        "I did, Pharaoh. I took them a basket of onions, the first thing that came up, and a man with no skin left on his hands cried over them. He said that it was the onions.",
        "thanks",
      ],
      [
        "Then you’ll be able to pay tax on it this year.",
        "This year, Pharaoh? I’ve only got seed for half of it. I suppose that I’ll sow the half and pay for the whole.",
        "tax",
      ],
    ],
  },
  against: {
    who: "Herder from the edge of the desert",
    open: "You’ve made the desert green, Pharaoh, and everybody tells me how beautiful it is. I had sixty goats on that land, and my father had a hundred. Last week a man I’d never seen before threw a stone at one of them, because she was standing in his lettuce. She was standing where she’s always stood.",
    ask: {
      t: "Can’t you graze them somewhere else?",
      text: "Further out there’s a bush every hundred steps, Pharaoh, and she’d walk off more than she ate. I’ve sold twenty already, and I cried like a child over the last of them.",
    },
    options: [
      [
        "You’ll have a field there like the others.",
        "Me, with a hoe? My goats will laugh at me, Pharaoh. But my sons are young enough to learn, and I’d like them to stay near me. Thank you.",
        "field",
      ],
      [
        "After the harvest your goats may go into the stubble.",
        "They’d like that, Pharaoh, and what they leave behind is good for the soil, though the farmers will need to be told so by somebody with a stick.",
        "stubble",
      ],
      [
        "More people eat from that land now than ever ate from your goats.",
        "I know, Pharaoh. I’ve counted them as well. I only wish that one of them was me.",
        "away",
      ],
    ],
  },
};
