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
    ["The god is pleased today, and so am I. Speak, Pharaoh."],
    ["Life, health, strength. The god listens. So do I."],
    ["The pharaoh honours us. It has been some time since the pharaoh honoured us."],
  ],
  general: [
    ["The men shouted your name at the drill this morning. Nobody told them to."],
    ["Son of Re. The men are fed. For now."],
    ["You sent for me. I was beginning to think you had forgotten the way to the barracks."],
  ],
  governor: [
    ["The canals run clean and the scribes are bored. That is how I like it."],
    ["Great lord. The middle lands send their respect, and some onions."],
    ["Great lord. We do our best with what is left to us."],
  ],
  queen: [
    ["Sit. Take that thing off your head before it takes your head off."],
    ["You look tired. Sit down and be nobody for a moment."],
    ["So you do remember where I live."],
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
