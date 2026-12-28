// The people who work in the palace. They are commoners, and their families live in the king's cities.
// {name} is the servant and {city} is where the family lives.

export const STAFF = {
  cook: {
    title: "Your cook",
    names: ["Hednakht", "Tjay", "Iny", "Mahu", "Senbi"],
    robe: "#f3ead3",
    family: "sister",
    cold: [
      "There was sand in your bread this morning. {name} says it’s the flour in {city}. It’s what they’re all eating there.",
      "Your soup came cold. {name} the cook had a letter from {city}, and had read it twice.",
    ],
    warm: [
      "{name} the cook made you honey cakes. The family in {city} sent the honey.",
      "There was an extra duck at supper. {name} the cook said it was from everyone in {city}.",
    ],
    worried:
      "It’s only that my sister lives in {city}, my pharaoh. She writes that they’re eating what they should be planting. Is the soup all right?",
    warns:
      "My pharaoh, somebody I don’t know was in my kitchen last night, asking which cup was yours. I said they were all yours. Then I followed them. They went to {faction}.",
  },
  barber: {
    title: "Your barber",
    names: ["Meryma", "Sabni", "Pehen", "Khuy", "Dagi"],
    robe: "#cdd9c4",
    family: "brother",
    cold: [
      "{name} the barber cut your chin this morning. It was a small cut. Nobody said sorry.",
      "{name} the barber used to talk about {city} the whole time. This morning you could hear the razor.",
    ],
    warm: [
      "{name} the barber told you a joke from {city}. It was about a donkey, and it went on for the whole shave.",
      "{name} the barber sang while you were shaved. It was bad, and it was cheerful.",
    ],
    worried:
      "Hold still, my pharaoh. ... My brother’s in {city}. He says that people there spit when they say your name. I told him you have a very ordinary chin. Hold still.",
    warns:
      "Don’t move, my pharaoh, and don’t look round. I shave other people too, and they forget I’ve got ears. It’s {faction}. It’s soon.",
  },
  door: {
    title: "Your doorkeeper",
    names: ["Wenamun", "Penno", "Amenkhay", "Baki", "Neferher"],
    robe: "#c98f5a",
    family: "mother",
    cold: [
      "{name} at the door kept you waiting outside your own palace. The bolt was stuck, apparently.",
      "{name} at the door didn’t get up when you came in. The news from {city} is bad.",
    ],
    warm: [
      "{name} at the door has a new sandal strap, and showed it to you. It came from {city}.",
      "{name} at the door sent somebody away because you looked tired.",
    ],
    worried:
      "I’m not one to leave the door, my pharaoh. But my mother’s in {city}, and she’s seventy, and she’s stopped writing about the neighbours. She always writes about the neighbours.",
    warns:
      "Somebody offered me a gold ring to forget the bolt tonight, my pharaoh. I took it, so they’d think I was stupid. Here it is. It was one of {faction}.",
  },
};

export const FAMILY_HELPED = "Bread? For them? ... You remembered the name of the place. I’ll write tonight.";
export const CITY_HELPED =
  "The whole of {city}? My pharaoh, they’ll think I did it. I’m going to let them think that for a day or two.";
export const TOLD_TO_WORK = "Yes, my pharaoh. ... Yes. Of course. It was only that you were there.";

export const THANKS =
  "I didn’t do it for a reward, my pharaoh. My {family} says you’re all right. That’s all.";
