// What the masters of the guild quarters say, and what each answer costs. The prices to start a guild are the game's own
// (ideas/guilds/README.md). The orders are made up for this draft.
export const GUILDS = {
  artists: {
    name: "Artists’ quarter",
    who: "The master of the artists",
    start: "100 deben, 20 bolts, 200 blocks",
    ask: "Artists, to carve and paint.",
    young:
      "They’ve been drawing the same foot for a month, Pharaoh, and some of the feet are beginning to look like feet. Come back when they’ve grown, because then I’ll have something to show you.",
    thriving:
      "Every street here has its own work, Pharaoh. The carvers have the yard, the painters have the shade, and the obelisk has to go wherever there’s room for it. The statue behind me is nearly finished, but nobody has told me whose it is.",
    order: {
      say: "It’s my father’s. Finish it.",
      cost: "Gold for his name",
      text: "Then he’ll have his name on it by the feast, Pharaoh. My own father carved for him, and he always said that your father paid late and never once complained about a nose.",
    },
    after:
      "People come in from the villages just to stand in front of him, Pharaoh. An old man told me yesterday that it’s a good likeness, and then he asked me who it was.",
  },
  smiths: {
    name: "Smiths’ quarter",
    who: "The master of the smiths",
    start: "50 deben, 40 bars of copper, 20 logs",
    ask: "Smiths, to work the copper.",
    young:
      "None of them has lost a finger yet, Pharaoh, and it’s the second year. We let them carry the charcoal first, because by the time they’re tired of it they respect the fire.",
    thriving:
      "You’ll have seen our smoke before you saw Thebes, Pharaoh. We’re pouring a pair of doors today. It takes every furnace that we have, because if one of them runs cold while the metal is going in, then we break it all up and start again.",
    order: {
      say: "Pour them for Amun.",
      cost: "60 bars of copper",
      text: "Stand over there then, Pharaoh, where the wind is behind you. When they’re up, a man will be able to see the sun rise in them.",
    },
    after:
      "It took forty men to stand them up, Pharaoh, and now nobody wants to be the one who takes them to the temple, because everybody here likes to look at them.",
  },
  weavers: {
    name: "Weavers’ quarter",
    who: "The mistress of the weavers",
    start: "50 deben, 20 logs for looms",
    ask: "Weavers, to make linen.",
    young:
      "The cloth isn’t good yet, Pharaoh, but it’s cloth. The first piece that they finished went to the donkey, and the donkey has been very gracious about it.",
    thriving:
      "Mind your head, Pharaoh, because it’s a drying day. There are three hundred looms between here and the wall, and when they’re all going you can feel it in your teeth. Most of it stays white, since that’s what the temples pay for.",
    order: {
      say: "Dye it all for the feast.",
      cost: "Dye from the merchants",
      text: "All of it? Then I’ll need every pot in Thebes, Pharaoh, and I’m afraid that the river may be a little red tomorrow. Tell the priests before they start to wonder what it means.",
    },
    after:
      "My hands won’t be the same colour until the flood, Pharaoh, and nor will anybody else’s, so you can tell who belongs to us from across the market.",
  },
  boatmen: {
    name: "Boatmen’s quarter",
    who: "The master of the boat builders",
    start: "50 deben, 30 logs, 200 rolls, 5 bolts",
    ask: "Boatmen, to build and sail.",
    young:
      "They’ve built a boat, Pharaoh. It went to the bottom with a great deal of dignity, and they stood on the bank and talked about why. I’d rather have that than a boat that floats by luck.",
    thriving:
      "She’s sixty metres long, Pharaoh, and there isn’t a nail in her. We sew the planks together with rope, so that when she’s in the river the wood swells and she closes up by herself. All that she’s waiting for is a mast.",
    order: {
      say: "Give her a mast and a red sail.",
      cost: "Cedar from Byblos",
      text: "Red, so that they know who’s coming. We’ll have it up before you’re back at the harbour, Pharaoh, and then I only have to work out how she gets there.",
    },
    after:
      "The children count the days until she goes down to the water, Pharaoh. So do I, but I do it because I’m the one who said that the road was wide enough.",
  },
  winemakers: {
    name: "Winemakers’ quarter",
    who: "The master of the vineyard",
    start: "50 deben, 20 logs for the press",
    ask: "Winemakers, to plant vines.",
    young:
      "Vines don’t care who’s asking, Pharaoh. They take the years that they take. The children have learned to prune, though, and to leave the grapes alone, which was the harder lesson.",
    thriving:
      "They’ve been treading since before it was light, Pharaoh, and that’s why the singing has gone the way that it has. The jars stand open for a while, and then we seal them and write your name and the year on the shoulder.",
    order: {
      say: "Seal it, and send it to the temples.",
      cost: "200 jars",
      text: "The priests will write to thank you, Pharaoh, and it’ll be a better letter than usual. The donkeys can start as soon as the clay is dry.",
    },
    after:
      "That’s the last of the good year on its way, Pharaoh. I’ve kept two jars back, one for you and one so that I can be sure about yours.",
  },
  scribes: {
    name: "Scribes’ quarter",
    who: "The master of the scribes",
    start: "50 deben, 400 rolls of papyrus",
    ask: "Scribes, to write and to count.",
    young:
      "They write the same letter forty times, Pharaoh, and it’s always the one that says how lucky they are to be scribes. By now I think that nine of them believe it.",
    thriving:
      "You can hear them from the river, because they all read aloud at the same time. Half of them will count your grain one day, Pharaoh, and a few will read things that nobody has opened since the pyramids were built.",
    order: {
      say: "Put my reign on that wall.",
      cost: "Gold for carvers and paint",
      text: "Everything, Pharaoh? I ask because the wall is large, and the last three pharaohs asked me to leave things out.",
    },
    after:
      "The little ones practise their reading on it, Pharaoh. They’ve found a mistake near the top, and I’ve told them that it isn’t one.",
  },
};

export const EMPTY = {
  name: "Empty quarter",
  who: "The oldest woman in the street",
  text: "There used to be a guild here, Pharaoh, and you couldn’t hear yourself think. Now it’s goats. We’ve a hundred children between here and the wall with nothing to learn, so whose hands are you going to put them in?",
};
export const FADING =
  "I’d rather that you hadn’t seen it like this, Pharaoh. The supplies stopped, so the good ones went to other cities, and the rest of us sweep the sand out in the morning and it comes back in the afternoon. My son drives a donkey now. He says that he likes it.";
