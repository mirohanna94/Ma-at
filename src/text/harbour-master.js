// Words for the harbour master, who loads the cedar boats. Kind or gruff by nature, which says nothing about whether they like
// the pharaoh.

export const ROLE = "Harbour master";

export const GOLD = {
  open: {
    kind: "I’m sorry to come up here about a boat, Pharaoh. We’ve put {gold} gold on the {boat} for {city}, because she was the one at the quay. She hasn’t been mended for {years} years. She may well get there, as she always has. But if I’d said nothing and she didn’t, I’d have to come up here with that instead.",
    rude: "The {boat}’s a wreck that hasn’t sunk yet, Pharaoh, and there’s {gold} gold on her for {city}. Nobody’s mended her for {years} years. I loaded her because that’s what I’m told to do. Now I’m telling you, so that you can’t say that nobody did.",
  },
  asks: [
    {
      t: "What’s wrong with her?",
      kind: "The reeds between her planks have rotted, Pharaoh. You can put your finger in, and I’ve asked people not to. There’s always a boy down there bailing, and he used to get some sleep.",
      rude: "Put your foot on the third plank from the front, Pharaoh, and you’ll be wet up to the knee. That’s what’s wrong with her.",
    },
    {
      t: "Why did you put the gold on her, then?",
      kind: "It’s the heaviest thing we have, Pharaoh, and the feluccas can’t take much of it. If I leave it on the bank, I need four men to sit on it all night, and then I need somebody to watch the four men.",
      rude: "Where else would I put it? On my head? The feluccas are full of holes too, only smaller ones.",
    },
  ],
  mend: { cedar: "Mend her with cedar first.", acacia: "Mend her with acacia first." },
  mended: {
    kind: "Thank you, Pharaoh. We’ll take everything off her, turn her over tonight, and have it all back on board before the month is out. The boy will be glad.",
    rude: "Good. ... I’d a whole speech ready for when you said no. She’ll be dry before the month is out, Pharaoh.",
  },
  split: "Don’t put all of it on her.",
  divided: {
    kind: "I’ll take half of it off her, Pharaoh, and the others will find room for it somewhere. Then whatever the river wants, it can’t have everything.",
    rude: "Half on, half off. My men have just carried it on, Pharaoh, so I’ll let you imagine what they’re going to say about that.",
  },
  noRoom: {
    kind: "I’ve looked, Pharaoh, and nobody else has any room this month. It’ll have to stay where it is, and I’ll go and pray for a while.",
    rude: "On what, Pharaoh? Everything else is full. It stays where it is.",
  },
  send: "She’ll get there. Let her go.",
  sent: {
    kind: "Yes, Pharaoh. I’ll go down and see her off myself.",
    rude: "As you like. I’ve said it, and you’ve heard it.",
  },
};

// At the quay, while the pharaoh moves goods about.
export const QUAY = {
  greet: {
    kind: "We’ve loaded them as we always do, Pharaoh. If you’d like something somewhere else, tell me, and we’ll carry it over.",
    rude: "It’s all where it should be, Pharaoh. But you’re here now, so tell me what you want moved.",
  },
  worn: {
    kind: "I’d keep anything that you’d miss off the {boat}, Pharaoh. She needs mending.",
    rude: "The {boat} leaks. I wouldn’t put my lunch on her.",
  },
  full: {
    kind: "She’s full, Pharaoh. If you want that on her, something else has to come off first.",
    rude: "She’s full. Take something off, or we’ll all be swimming.",
  },
  some: {
    kind: "Only some of it fitted, Pharaoh, and now she’s full. The rest has stayed where it was.",
    rude: "That’s as much as she’ll hold. The rest stays where it was.",
  },
  nowFull: {
    kind: "That’s on board, Pharaoh, and now she’s full.",
    rude: "It’s on. And that’s her full.",
  },
  moved: {
    kind: "They’re carrying it over now, Pharaoh.",
    rude: "Right. You heard, all of you. Pick it up again.",
  },
  floats: {
    kind: "We’ll take it off again, Pharaoh. The feluccas have room for it.",
    rude: "Off it comes. The feluccas can have it.",
  },
  walks: {
    kind: "We’ll take it off, Pharaoh, but the feluccas haven’t room for all of it. Some of it will have to go by donkey, and that takes about a season.",
    rude: "Off it comes. There’s no room on the feluccas, so it’ll be walking, and you’ll see it again in about a season.",
  },
  gone: "They’ve left, Pharaoh.",
};

export const QUAY_PANEL = {
  title: "At the quay",
  go: "Go to the quay",
  loading: "The {boat} is being loaded",
  room: "Room for {room}",
  full: "Full",
  empty: "Nothing on board",
  built: "Built {years} ago",
  builtNow: "Built this year",
  mended: "Mended {years} ago",
  mendedNow: "Mended this year",
  felucca: "On feluccas",
  donkey: "By donkey",
  donkeySlow: "About a season",
  pick: "Choose something to move it. They leave when the month is over.",
  where: "Where should it go?",
  here: "Put it here",
  bank: "Take it off",
  leave: "That’s all",
  goes: "for {city}",
};
