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
    story:
      "She’s older than I am, Pharaoh, and she brought me up, so I always thought that she’d know what to do about anything. This is the first time that she’s ever asked me. I don’t want anything from you. It helps to have said it.",
    stranger:
      "I would, Pharaoh. He had good sandals, and he walked straight past the bread without looking at it, so he hadn’t come because he was hungry. I’d know the sandals before I’d know the face.",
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
    story:
      "We learned to shave people together, Pharaoh, on our uncles, and he was always better at it than I was. It ought to have been him standing here. I think that’s why he minds so much what people say about you, because he’d have been proud of it.",
    stranger:
      "I’ve shaved him, Pharaoh, so I’d know him in the dark. He has a scar under his chin that he always tells me to be careful of, and he’s never once asked me what my name is.",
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
    story:
      "She can’t write, Pharaoh, so she has to pay somebody to do it for her, and he leaves out whatever he thinks is boring. She found out about it, and now she makes him read it all back to her. That’s why I can’t believe that she’d just forget.",
    stranger:
      "Yes, Pharaoh. I’ve opened this door to him a hundred times, and he’s always been polite to me. That’s what I keep thinking about, because he was just as polite when he asked me to do this.",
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

// What the letters from home say, if you ask. It depends on what is wrong there.
export const LETTERS_SAY = {
  greedyLeader:
    "They say that the leader’s own storehouse is full, Pharaoh, and that there’s a man at the door to stop people from looking. I haven’t seen it myself. But three different people have written the same thing to me, and they aren’t people who agree with each other.",
  angryWithYou:
    "They have enough to eat, for the most part. It’s you that they’re angry with, Pharaoh, and I’m sorry to be the one who has to say it. They think that you only remember {city} when there’s something that you want from it.",
  hungry:
    "It’s mostly about bread, Pharaoh. The people who still have some are hiding it from the people who don’t, so neighbours who have known each other all their lives have stopped going to each other’s houses. I’ve never heard of that happening there before.",
};

export const WATCHES_FOR_HIM =
  "Then I’ll go on just as usual, Pharaoh, and if he comes back I’ll send you word that the bread is burnt. I’d only ask you not to tell anybody else about it, because I don’t know who his friends are here.";
export const KEEPS_AWAY =
  "I’ve worked in this palace for a long time, Pharaoh, and I don’t think that anybody has ever told me to be careful before. I’ll keep away from him. But I’ll keep my ears open, because I can’t very well shut them.";

export const THANKS =
  "I didn’t do it for a reward, Pharaoh. My {family} wrote to me that things are better at home than they’ve been for years, and I thought about who would come after you if they killed you.";

// When you go and find them at their work in the palace. `family` is what they say about the one who writes to them.
export const AT_WORK = {
  cook: {
    warm: "Pharaoh, you’ve come at the right moment, because the first loaves are just out and nobody has counted them yet. Take the one at the end. It’s a little crooked, and I’d only have to explain it to somebody.",
    calm: "Mind the step, Pharaoh, it’s wet. We don’t often see you down here, and I’m afraid that they’ll all stand up straight now and let the porridge burn.",
    cold: "I didn’t know that you were coming, Pharaoh. You’ll have to forgive the state of the place. If something was wrong with your supper, then I’d rather that you told me so than sent somebody.",
    family:
      "My sister taught me to bake, Pharaoh, and she did it by hitting my hands with a spoon whenever I opened the oven too early. I still wait a little longer than I need to. If you’ve ever thought that the bread was good, then it’s her that you ought to thank.",
  },
  barber: {
    warm: "Lean back, Pharaoh, and shut your eyes. I’ve warmed the oil for you, and I’ve told them at the door that you’re not to be found until I’ve finished, so you may as well enjoy it.",
    calm: "If you’d lean back a little, Pharaoh. You’ve been frowning again, and it makes the skin hard to follow. It won’t take long, and you needn’t talk to me unless you’d like to.",
    cold: "If you’d keep still, Pharaoh. My hands aren’t very steady today, and I’d be sorry to have an accident with everybody looking at me.",
    family:
      "My brother has the better hands of the two of us, Pharaoh, and he’ll tell you so himself. But he can’t stop talking, and he tells one customer about the last one, and that’s why he’s shaving fishermen and I’m here.",
  },
};

export const FROM_HOME = {
  warm: "Only good things, Pharaoh. They tell me that there’s bread in every house in {city}, and they’ve begun to complain about the neighbours’ music, which nobody has the strength to do in a hungry year.",
  calm: "Nothing much, Pharaoh. Somebody’s roof has come down, and somebody has married the wrong cousin. In {city} that’s called a quiet year, and people there are glad to have one.",
};
