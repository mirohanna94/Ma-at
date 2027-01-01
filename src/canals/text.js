// Everything that is said and written about the canals. What the real ones were like is in the Sebayt (src/text/sebayt.js).

export const CANAL_PLANS = {
  where: {
    text: "I’d dig where there’s good soil and no water on it, Pharaoh, and there’s more of that than you’d think. These are the places that I’d look at first, because my people could walk there from home.",
  },
  elsewhere: {
    pick: "Where else could you dig?",
    text: "Further off, Pharaoh, so we’d be sleeping in tents, but the ground doesn’t care where we come from.",
  },
  // Said by whoever leads the digging when there's no guild of builders, or when its people are busy with a wall.
  byHand: {
    who: "Headman of the ditch-diggers",
    text: "You don’t need a builders’ guild for a canal, Pharaoh. Anybody who can clean out a ditch can dig one, and we’ve all been cleaning out ditches since we could walk. It’s only that builders know where to put the next man, and we stand in each other’s way. They’d do in one year what takes us five. But we’d get there. These are the places that I’d look at first.",
  },
  // To a town that grew in the desert without water. {town} is its name.
  town: {
    pick: "Out to {town}, where they carry every jar",
    text: "The people at {town} live on what they can carry, Pharaoh. There’s a way through for a canal, and I’ve walked it, and it’s sand and gravel nearly all along. The further it is, the longer it takes, that’s all. We’d have fields on both sides of it by the time that we got there, and I think that you’d find a good many more people at the end of it than there are now.",
  },
  wadi: {
    pick: "Behind Bubastis, down the dry valley towards the Red Sea",
    text: "There’s a valley behind Bubastis that runs east, Pharaoh, as straight as if somebody had meant it. It’s dry now, but you can see from the soil that the river used to spill into it. We’d let the water in at the top and stop at a lake before the sea. My father always said that a man could go on digging there and sail from the Nile to the Red Sea, and my mother always said that he should finish the roof first.",
  },
  sais: {
    pick: "Behind Sais, along the edge of the Libyan desert",
    text: "Sais has water on three sides, Pharaoh, and people there still fight over fields, because every handful of soil has somebody’s name on it. West of the last arm of the river there’s nothing but sand, and the Libyans bring their goats there in the winter. We’d lead the water out along the edge of it. It’s easy digging, but I’d like a few soldiers to stand beside us while we do it.",
  },
  memphis: {
    pick: "Opposite Memphis, past Heliopolis",
    text: "On the bank opposite Memphis, Pharaoh, where the vines are. The fields there stop after a few steps, and then it’s sand all the way to the hills. We’d take the water out of the river above the vines and bring it back into the long arm, past Heliopolis, so the priests of Ra could wash without sending anybody down to the bank with a jar.",
  },
  karnak: {
    pick: "Behind Thebes, below the hills",
    text: "Thebes has the richest god in Egypt, Pharaoh, and it buys its onions from other people. Behind the city there’s nothing between the last house and the hills. We’d go round the back of it with the water, and you’d have fields where they throw their broken pots now. It’s the longest way round that I’ve ever paced out, and if the city goes on growing you’ll have people asking to build on it before the first harvest.",
  },
  fayum: {
    pick: "Further on from the old arm, round the back of the Fayum",
    text: "Now that the old arm’s running, Pharaoh, there’s more water going into the Fayum than it knows what to do with. We could lead it on round the back of the lake, where nobody has ever lived. There’s no city there to thank you. But it’s a lot of land, and there are plenty of younger sons in Herakleopolis.",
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
        t: "What happens to the trees that are in the way?",
        text: "They come down before anybody digs, Pharaoh, all of them. You’ll get the wood for your store, and the people who live beside them will tell you that their grandmothers sat under them. Nothing will grow there again but reeds.",
      },
      {
        t: "Couldn’t you dig one at Elephantine?",
        text: "It’s an island of granite with some more granite beside it, Pharaoh. I could dig there for the rest of my life, and you’d have a very fine hole.",
      },
    ],
    begin: "Dig it.",
    trees:
      "There are trees in the way, so first we’ll cut those down, Pharaoh, every one of them, and pull the roots up, or they’ll drink the canal dry before anybody else gets to it. You’ll have the wood. After that we’ll start at the water and work inland.",
    begun:
      "We’ll start at the river and work inland, Pharaoh, and we’ll leave a bank of earth standing at the front until the end. I’ve seen what happens to people who take that away too early.",
  },
};

export const CANAL_NOTES = {
  begun: "The builders have begun to dig out {road}.",
  cut: "The builders cut down every tree in the way of {road} and pulled up the roots. It gave you {wood} acacia.",
  cutYoung:
    "The builders cut down the young trees in the way of {road}, and wove baskets out of them for the earth.",
  short: "There was no {thing} for the people digging {road}, so they put down their hoes.",
  finished: "Water is running the whole length of {road}.",
  reached: "The water has come as far as {city}, and the land there is turning green.",
  sand: "Mud is filling {road}, and nobody has been sent to clear it. The fields beside it are drying out.",
  covered: "{Road} is dry, and the desert has taken the fields beside it.",
  allFields: "The last field along {road} has been sown, and everything that the water reaches is green.",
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

// As the planting begins, in a year with more people to do it.
export const MORE_HANDS = "Families are growing. There are {people} more people to work in the Two Lands.";
export const SETTLERS_CAME =
  "Families have moved onto the new land beside the water, and there are {people} more people to work in the Two Lands.";
