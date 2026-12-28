// The people who work in the palace. They are commoners, and their families live in the king's cities.
// {name} is the servant and {city} is where the family lives.

export const STAFF = {
  cook: {
    title: "Your cook",
    names: ["Hednakht", "Tjay", "Iny", "Mahu", "Senbi"],
    robe: "#f3ead3",
    family: "sister",
    cold: [
      "There was sand in your bread this morning. {name} says that this is the flour they have in {city} now, and that everybody there eats it.",
      "Your soup was cold when it came. {name} the cook had been given a letter from {city}, and was found reading it for the second time.",
    ],
    warm: [
      "{name} the cook made you honey cakes, because the family in {city} had sent more honey than one household could eat.",
      "There was an extra duck at supper. {name} the cook said that it came from {city}, and that you were to be told so.",
    ],
    worried:
      "I’m sorry about the soup, Pharaoh. My sister lives in {city}, and she writes to me that they’ve begun to eat the grain that they were keeping to plant. I’ve been thinking about it all day, and I let the pot burn. What will they put in the ground, if they eat it now?",
    warns:
      "Somebody I don’t know came into my kitchen last night, Pharaoh, and asked me which cup was yours. I said that I couldn’t remember, and when he left I went after him in the dark with my shoes in my hand. He went in at a door that belongs to {faction}, and they were expecting him.",
  },
  barber: {
    title: "Your barber",
    names: ["Meryma", "Sabni", "Pehen", "Khuy", "Dagi"],
    robe: "#cdd9c4",
    family: "brother",
    cold: [
      "{name} the barber cut your chin this morning. It was only a small cut, but nobody said that they were sorry for it.",
      "{name} the barber always used to talk about {city} during your shave, and this morning didn’t say a word from beginning to end.",
    ],
    warm: [
      "{name} the barber told you a story from {city} about a man who sold the same donkey twice, and it lasted for the whole shave.",
      "{name} the barber sang while you were being shaved, because there’s good news from {city}.",
    ],
    worried:
      "If you’d hold still for me, Pharaoh. I had a letter from my brother in {city}, and he says that people there spit on the ground when they hear your name. He asked me how I can stand here every morning and do this for you, and I haven’t written back to him yet, because I don’t know what to say.",
    warns:
      "Please don’t turn your head, Pharaoh, because there’s somebody behind you in the passage. I shave other people in this palace besides you, and they talk over my head as though I were a chair. It’s {faction}, and from what I heard this morning, they don’t mean to wait much longer.",
  },
  door: {
    title: "Your doorkeeper",
    names: ["Wenamun", "Penno", "Amenkhay", "Baki", "Neferher"],
    robe: "#c98f5a",
    family: "mother",
    cold: [
      "{name} at the door kept you waiting outside your own palace this evening, and said that the bolt had stuck.",
      "{name} at the door didn’t get up when you came in. There has been bad news from {city}.",
    ],
    warm: [
      "{name} at the door has new sandals from {city}, and stopped you to show you how well they were made.",
      "{name} at the door sent two governors away this evening and told them to come back tomorrow, because you looked tired.",
    ],
    worried:
      "I don’t like to leave the door to speak to you, Pharaoh, but there’s nobody else that I can ask. My mother lives in {city}, and she’s seventy. Every month she has a letter written to me about what the neighbours have done, and now two months have gone by and nothing has come. Have you heard how things are there?",
    warns:
      "Somebody gave me this gold ring today, Pharaoh, and asked me to forget to bolt the door tonight. I took it, because I thought that if I refused, they’d only go and ask somebody else. I know the man by sight, and he serves {faction}. I’d like you to have the ring, because I don’t want it in my house.",
  },
};

export const FAMILY_HELPED =
  "You’d send bread to them, when you’ve never even met them? I’ll write tonight, Pharaoh, and tell them that it’s on its way, so that they can stop being afraid.";
export const CITY_HELPED =
  "I only meant to ask about my own family, Pharaoh, and you’ve fed the whole of {city}. When they hear that it was me who spoke to you, I don’t think that I’ll ever pay for a drink there again.";
export const TOLD_TO_WORK =
  "Yes, Pharaoh. I shouldn’t have troubled you with it. It was only that you were here, and I’d been wanting to tell somebody.";

export const THANKS =
  "I didn’t do it for a reward, Pharaoh. My {family} wrote to me that things are better at home than they’ve been for years, and I thought about who would come after you if they killed you.";
