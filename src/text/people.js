// Names, titles and greetings of the court, the children, doctors, brides and grooms.

export const ROYAL_NAMES = {
  k: ["Sekhemkhau", "Neferkhau", "Userhat", "Amenkhau", "Hornefer", "Khaemwast"],
  kf: ["Neferure", "Khenset", "Maatka"],
  s: ["Ramose", "Pinu", "Khay", "Siamun", "Meryre"],
  d: ["Nesmut", "Tiaa", "Isetneferet", "Tameret", "Henut"],
  u: {
    priests: "Padiamun",
    army: "Yuput",
    gov: "Nakhtmin",
    family: "",
  },
};

export const COURT = {
  priest: {
    n: "Padiamun",
    r: "High priest of Amun",
    f: "priests",
  },
  general: {
    n: "Yuput",
    r: "Commander, a Libyan of the Delta",
    f: "army",
  },
  governor: {
    n: "Nakhtmin",
    r: "Governor of the middle lands",
    f: "gov",
  },
  queen: {
    n: "Merytamun",
    r: "Your great wife",
    f: "family",
  },
  vizier: {
    n: "Khaemope",
    r: "Your vizier",
  },
  eyes: {
    n: "Senu",
    r: "The pharaoh’s eyes and ears",
  },
  scribe: {
    n: "Ankhu",
    r: "Keeper of the house of books",
  },
};

export const FACTION_NAMES = {
  priests: "the priests of Amun",
  army: "the commander’s men",
  gov: "the governors",
  family: "your own house",
};

export const GREETINGS = {
  priest: [
    [
      "The god has been pleased with us lately, Pharaoh, and I’ve been sleeping well, and I put the two things together. I’m glad that you’ve come. What can I do for you?",
    ],
    [
      "Life, prosperity and health to you, Pharaoh. I’ve just come from the morning service, so you’ll forgive my wet feet. I’m listening.",
    ],
    [
      "It’s an honour to be sent for. It’s been some time since we were last honoured in that way, and the god has asked after you, and I’ve had to tell him that you were busy.",
    ],
  ],
  general: [
    [
      "The men shouted your name at the drill this morning, Pharaoh, and I hadn’t told them to. I pretended to be cross about it, because it spoiled the line. What do you need from us?",
    ],
    [
      "The men have been fed, Pharaoh, and they’ve been paid, and nobody has hit anybody since yesterday. I don’t often get to say all three at once.",
    ],
    [
      "You sent for me, so I’ve come. I’d begun to think that you’d forgotten the way to the barracks. The men have started a wager about it, and I’m sorry to say that I’ve put something on it myself.",
    ],
  ],
  governor: [
    [
      "The canals are clear, great lord, and my scribes have so little to do that they’ve taken up fishing. I wish that I could always come to you with news like that.",
    ],
    [
      "The middle lands send you their respect, great lord, and they’ve also sent you some onions, which are outside with my boatman. I hope that I find you well.",
    ],
    [
      "I’ve come as you asked, great lord. We’re doing the best that we can with what’s been left to us. I had a longer answer ready, but I thought that I’d wait and see what you wanted first.",
    ],
  ],
  queen: [
    [
      "Come and sit down, and take that thing off your head before it takes your head off. I’ve sent everybody away, and there’s some of the duck left.",
    ],
    [
      "You look tired. Sit down for a while, and don’t be anybody in particular. Whatever it is will still be there when you get up.",
    ],
    ["So you do remember where I live. I’d been wondering whether I ought to send you a map."],
  ],
};

export const CHILD_NAMES = {
  s: [
    "Ramose",
    "Pinu",
    "Khay",
    "Siamun",
    "Meryre",
    "Huy",
    "Nebre",
    "Amenhat",
    "Setna",
    "Wah",
    "Djau",
    "Paneb",
  ],
  d: ["Nesmut", "Tiaa", "Isetneferet", "Tameret", "Henut", "Baket", "Mutemwia", "Sheri", "Nubet", "Iaret"],
};

export const DOCTOR_NAMES = ["Iry", "Nebamun", "Pentju", "Hesire", "Gua", "Neferheb", "Wenenkhu"];
export const BRIDE_NAMES = ["Tausret", "Merit", "Senebtisi", "Nofret", "Hathor-em-heb", "Kawit", "Ashayet"];
export const GROOM_NAMES = ["Nakht", "Djehutymose", "Sobekhotep", "Ameny", "Intef"];
