// What everybody on the map looks like: how they're built, their skin, their hair and what they wear. The forty carved faces
// of the dialogs were the models (ideas/praying-people/README.md). A person's number decides who they are, so they look the
// same every time, and neighbours look different.
import { Color } from "three";

export const SKIN = new Color("#9c5530");
// The three skins of the carved faces, and how many people of each hundred have them.
const SKINS = [
  ["#ad6d42", 34],
  ["#935031", 42],
  ["#5e3421", 24],
];
const BLACK = "#1b1513";
const HAIRS = [
  [BLACK, 80],
  ["#1a2233", 7], // blue-black, as on several of the carved wigs
  ["#33211a", 13],
];
const GREY = "#8f8a81";
// Nearly everybody wore undyed linen, new or old. A few pieces are dyed.
const LINENS = [
  ["#ffffff", 46],
  ["#f0dfbd", 24],
  ["#d9c096", 16],
  ["#b99a6d", 8],
  ["#d3a28a", 3],
  ["#b3bfc4", 3],
];
const DYES = [
  ["#b5442e", 34],
  ["#d3a24a", 26],
  ["#4f7f86", 20],
  ["#46608f", 20],
];
// A sand-coloured cap would look like fair hair from high up.
const CAPS = [
  ["#ffffff", 60],
  ["#b3bfc4", 18],
  ["#4f7f86", 12],
  ["#b5442e", 10],
];
const LEATHER = [
  ["#7a4a2a", 60],
  ["#a8713f", 40],
];
const PLAIN = 0;
const HEM = 1;
const STRIPES = 2;
const NET = 3;
const COLOURS_OF_A_PATTERN = 4;
const GREY_SKIN = 4;
const STUBBLE = 1;
const SHAVED = 2;

const WOMAN_SIZE = 0.93;
const HOW_MANY = 256;

// Numbers that look thrown by dice, and are the same in every game.
function diceFrom(seed) {
  let last = seed;
  return () => {
    last = (last * 16807) % 2147483647;
    return last / 2147483647;
  };
}

function pick(dice, choices) {
  let left = dice() * choices.reduce((sum, [, many]) => sum + many, 0);
  return choices.find(([, many]) => (left -= many) < 0)?.[0] ?? choices[0][0];
}

function patterned(dice, choices) {
  const pattern = pick(dice, choices);
  return pattern + (pattern ? COLOURS_OF_A_PATTERN * Math.floor(dice() * 4) : 0);
}

// How fast somebody does everything, where 1 is usual. The old and the heavy are slower, and children are quicker.
function paceFor(body, build, seed, old) {
  const age = old ? 0.72 : body === "child" ? 1.15 : 1;
  return age * (1 - Math.max(0, build) * 0.14) * (0.9 + 0.2 * seed);
}

function makeLook({ body, build = 0, skin, linen = 0.95, seed = 0.5, style = 0, old = false, wears }) {
  const own = new Color(skin);
  return {
    body,
    build,
    linen,
    seed,
    style,
    pace: paceFor(body, build, seed, old),
    skin: own,
    wears: wears.map(([part, colour, pattern]) => ({
      part: body + "." + part,
      colour: new Color(colour),
      style: pattern,
    })),
    size: body === "woman" ? WOMAN_SIZE : 1,
    // From high up only a shade of them is left.
    fromFar: new Color(1, 1, 1).lerp(own, 0.35).multiplyScalar(1.12 * linen),
  };
}

function someone(dice, body, howManyOld = 0.12) {
  const old = dice() < howManyOld;
  const shape = dice() + dice() - 1; // most people are in the middle
  return {
    old,
    body,
    build: body === "child" ? shape * 0.3 : shape + (old ? 0.1 : 0),
    skin: new Color(pick(dice, SKINS)).multiplyScalar(0.9 + 0.2 * dice()),
    linen: 0.84 + 0.16 * dice(),
    seed: dice(),
    hair: old ? GREY : pick(dice, HAIRS),
  };
}

function manWith(dice, clothes, hairs, howManyOld) {
  const him = someone(dice, "man", howManyOld);
  const hair = pick(
    dice,
    him.old
      ? [
          ["bald", 45],
          ["curls", 25],
          ["shaved", 15],
          ["cap", 15],
        ]
      : hairs,
  );
  const onHead = {
    shaved: [],
    cropped: [],
    curls: [["curls", him.hair, 1]],
    bald: [["bald", him.hair, 0]],
    bob: [["bob", him.hair, dice() < 0.5 ? 1 : 0]],
    wig: [["wig", him.hair, dice() < 0.4 ? 1 : 0]],
    ribbon: [
      ["curls", him.hair, 1],
      ["ribbon", pick(dice, DYES)],
    ],
    cap: [["cap", pick(dice, CAPS)]],
    headcloth: [
      [
        "headcloth",
        pick(dice, CAPS),
        patterned(dice, [
          [PLAIN, 40],
          [STRIPES, 60],
        ]),
      ],
    ],
    longcloth: [["longcloth", "#ffffff", STRIPES + COLOURS_OF_A_PATTERN * Math.floor(dice() * 4)]],
  }[hair];
  const chin = dice() < (him.old ? 0.5 : 0.28) ? STUBBLE : 0;
  return makeLook({
    ...him,
    style: chin + (hair === "shaved" ? SHAVED : 0) + (him.old ? GREY_SKIN : 0),
    wears: [...onHead, ...clothes(dice, him)],
  });
}

// ---- what men wear
const kilt = (
  dice,
  patterns = [
    [PLAIN, 70],
    [HEM, 30],
  ],
) => ["kilt", pick(dice, LINENS), patterned(dice, patterns)];
const loincloth = (dice) => ["loincloth", pick(dice, LINENS), PLAIN];
const sash = (dice) => ["sash", dice() < 0.65 ? "#ffffff" : pick(dice, DYES), PLAIN];

function forWork(dice) {
  const chosen = dice();
  if (chosen < 0.34) {
    return [loincloth(dice)];
  }
  if (chosen < 0.86) {
    return [kilt(dice), ...(dice() < 0.14 ? [sash(dice)] : [])];
  }
  return [
    [
      "tunic",
      pick(dice, LINENS),
      patterned(dice, [
        [PLAIN, 60],
        [HEM, 40],
      ]),
    ],
  ];
}

const forHeavyWork = (dice) =>
  dice() < 0.68 ? [loincloth(dice)] : [["kilt", pick(dice, LINENS.slice(1)), PLAIN]];

function forTown(dice) {
  const chosen = dice();
  const beads = dice() < 0.3 ? [["collar", "#ffffff", 0]] : [];
  if (chosen < 0.38) {
    return [kilt(dice), ...(dice() < 0.3 ? [sash(dice)] : beads)];
  }
  if (chosen < 0.62) {
    return [
      [
        "longkilt",
        pick(dice, LINENS),
        patterned(dice, [
          [PLAIN, 55],
          [HEM, 30],
          [STRIPES, 15],
        ]),
      ],
      ...beads,
    ];
  }
  if (chosen < 0.84) {
    return [
      [
        "tunic",
        pick(dice, LINENS),
        patterned(dice, [
          [PLAIN, 50],
          [HEM, 50],
        ]),
      ],
    ];
  }
  return [
    [
      "robe",
      pick(dice, LINENS.slice(0, 3)),
      patterned(dice, [
        [PLAIN, 70],
        [HEM, 30],
      ]),
    ],
  ];
}

// Three sorts of soldier: spearmen with leather in front of the kilt, archers with crossed bands, and Medjay with a feather.
function forWar(dice) {
  const leather = pick(dice, LEATHER);
  const sort = dice();
  if (sort < 0.45) {
    return [
      kilt(dice, [
        [PLAIN, 60],
        [STRIPES, 40],
      ]),
      ["flap", leather],
    ];
  }
  if (sort < 0.75) {
    return [kilt(dice), ["sash", leather], ["sash2", leather]];
  }
  return [
    [
      "loincloth",
      pick(dice, [
        ["#b5442e", 50],
        ["#ffffff", 30],
        ["#a8713f", 20],
      ]),
    ],
    ["sash", leather],
    ["feather", "#ffffff"],
  ];
}

// ---- women and children
function aWoman(dice) {
  const her = someone(dice, "woman");
  const hair = pick(
    dice,
    her.old
      ? [
          ["knot", 40],
          ["long", 20],
          ["scarf", 40],
        ]
      : [
          ["long", 28],
          ["ribbon", 16],
          ["bob", 18],
          ["curls", 12],
          ["knot", 12],
          ["scarf", 8],
          ["headcloth", 6],
        ],
  );
  const onHead = {
    ribbon: [
      ["long", her.hair, 0],
      ["ribbon", dice() < 0.4 ? "#e2ad3d" : pick(dice, DYES)],
    ],
    long: [["long", her.hair, dice() < 0.3 ? 1 : 0]],
    bob: [["bob", her.hair, dice() < 0.6 ? 1 : 0]],
    curls: [["curls", her.hair, 1]],
    knot: [["knot", her.hair, 0]],
    scarf: [
      [
        "scarf",
        pick(dice, [
          ["#a8713f", 35],
          ["#ffffff", 35],
          ["#4f9a94", 30],
        ]),
        PLAIN,
      ],
    ],
    headcloth: [
      [
        "headcloth",
        pick(dice, [
          ["#b3bfc4", 50],
          ["#ffffff", 50],
        ]),
        STRIPES + COLOURS_OF_A_PATTERN * 3,
      ],
    ],
  }[hair];
  const chosen = dice();
  const beads = dice() < 0.42 ? [["collar", "#ffffff", 0]] : [];
  const belt = () => (dice() < 0.55 ? [["belt", pick(dice, DYES)]] : []);
  let clothes;
  if (chosen < 0.44) {
    clothes = [
      [
        "dress",
        pick(dice, LINENS),
        patterned(dice, [
          [PLAIN, 62],
          [HEM, 20],
          [NET, 18],
        ]),
      ],
      ...beads,
    ];
  } else if (chosen < 0.52) {
    clothes = [
      [
        "dress",
        pick(dice, [
          ["#c0533a", 50],
          ["#d8a95a", 50],
        ]),
        PLAIN,
      ],
      ...beads,
    ];
  } else if (chosen < 0.78) {
    clothes = [
      [
        "workdress",
        pick(dice, LINENS),
        patterned(dice, [
          [PLAIN, 60],
          [HEM, 40],
        ]),
      ],
      ...belt(),
    ];
  } else {
    clothes = [
      [
        "robe",
        pick(dice, LINENS.slice(0, 3)),
        patterned(dice, [
          [PLAIN, 60],
          [HEM, 40],
        ]),
      ],
      ...belt(),
    ];
  }
  return makeLook({ ...her, style: SHAVED + (her.old ? GREY_SKIN : 0), wears: [...onHead, ...clothes] });
}

function aWidow(dice) {
  const her = someone(dice, "woman");
  const blueGrey = pick(dice, [
    ["#b9c3cd", 55],
    ["#a3b2bd", 25],
    ["#cfd0cb", 20],
  ]);
  const clothes = dice() < 0.65 ? "dress" : "robe";
  const wears = [
    [her.old ? "scarf" : "loose", her.old ? blueGrey : her.hair, 0],
    [clothes, blueGrey, PLAIN],
  ];
  return makeLook({ ...her, style: SHAVED + (her.old ? GREY_SKIN : 0), wears });
}

function aChild(dice) {
  const child = someone(dice, "child");
  const girl = dice() < 0.5;
  const hair = pick(
    dice,
    girl
      ? [
          ["plait", 45],
          ["bob", 35],
          ["lock", 20],
        ]
      : [
          ["lock", 75],
          ["bob", 10],
          ["shaved", 15],
        ],
  );
  const onHead = hair === "shaved" ? [] : [[hair, pick(dice, HAIRS), 0]];
  const clothes = girl
    ? [
        "dress",
        pick(dice, LINENS),
        patterned(dice, [
          [PLAIN, 65],
          [HEM, 35],
        ]),
      ]
    : ["kilt", pick(dice, LINENS), PLAIN];
  return makeLook({ ...child, style: hair === "bob" ? 0 : SHAVED, wears: [...onHead, clothes] });
}

const WORKING_HAIR = [
  ["cropped", 22],
  ["curls", 24],
  ["bob", 14],
  ["shaved", 12],
  ["ribbon", 9],
  ["cap", 9],
  ["headcloth", 10],
];
const TOWN_HAIR = [
  ["cropped", 12],
  ["curls", 20],
  ["bob", 20],
  ["wig", 18],
  ["shaved", 12],
  ["cap", 7],
  ["headcloth", 5],
  ["longcloth", 6],
];
const SOLDIERS_HAIR = [
  ["curls", 34],
  ["bob", 26],
  ["headcloth", 24],
  ["ribbon", 16],
];

function crowd(seed, make) {
  const dice = diceFrom(seed);
  const people = [];
  while (people.length < HOW_MANY) {
    // Nobody has the same hair, or the same clothes and colour, as the two people before them. If ten throws don't do it,
    // the last one stays.
    const before = people.slice(-2);
    let throws = 0;
    let next = make(dice);
    while (throws++ < 10 && before.some((other) => looksLike(next, other))) {
      next = make(dice);
    }
    people.push(next);
  }
  return people;
}
function looksLike(one, other) {
  const same = (part) =>
    one.wears[part]?.part === other.wears[part]?.part &&
    one.wears[part]?.colour.getHex() === other.wears[part]?.colour.getHex();
  return same(0) || same(one.wears.length - 1);
}
const workers = crowd(11, (dice) => manWith(dice, forWork, WORKING_HAIR));
const heavyWorkers = crowd(23, (dice) => manWith(dice, forHeavyWork, WORKING_HAIR, 0.05));
const townsmen = crowd(37, (dice) => manWith(dice, forTown, TOWN_HAIR));
const soldiers = crowd(41, (dice) => manWith(dice, forWar, SOLDIERS_HAIR, 0.03));
// The Medjay all wear the same red cloth, a strap across the chest and a feather, so that everybody sees who they are.
const forTheWatch = (dice) => [
  ["loincloth", "#b5442e"],
  ["sash", pick(dice, LEATHER)],
  ["feather", "#ffffff"],
];
const women = crowd(53, aWoman);
const widows = crowd(67, aWidow);
const children = crowd(79, aChild);

const HEAVY_WORK = ["mine", "quarry", "copper", "canals", "site", "old"];

const from = (people, number) => people[Math.abs(Math.floor(number)) % HOW_MANY];

// While `draw` runs, everybody without a look of their own is a soldier.
let onlySoldiers = false;
export function asSoldiers(draw) {
  onlySoldiers = true;
  try {
    draw();
  } finally {
    onlySoldiers = false;
  }
}

export function workerLook(number, place) {
  if (onlySoldiers) {
    return soldierLook(number);
  }
  return from(HEAVY_WORK.includes(place) ? heavyWorkers : workers, number);
}
export const soldierLook = (number) => from(soldiers, number);
// Thrown the first time that somebody needs one.
let medjay = null;
export const medjayLook = (number) => {
  medjay ??= Array.from({ length: 24 }, (_, i) =>
    manWith(diceFrom(900 + i), forTheWatch, SOLDIERS_HAIR, 0.03),
  );
  return medjay[Math.abs(Math.floor(number)) % medjay.length];
};
export const womanLook = (number) => from(women, number);
export const manLook = (number) => from(townsmen, number);
export const widowLook = (number) => from(widows, number);
export const childLook = (number) => from(children, number);
// Anybody who lives in a town: nearly every other one is a woman.
export const townLook = (number) => ((number * 7) % 5 < 2 ? womanLook(number) : manLook(number));

export const LOOKS = {
  plain: makeLook({ body: "man", skin: SKIN, style: 0, wears: [["loincloth", "#ffffff"]] }),
  priest: makeLook({
    body: "man",
    skin: "#a8623a",
    style: SHAVED,
    build: 0.35,
    wears: [["loincloth", "#ffffff"]],
  }),
  // Somebody who doesn't want to be known, in a cloak that smells of goat.
  borrowedCloak: makeLook({
    body: "man",
    skin: "#935031",
    linen: 0.9,
    wears: [
      ["longcloth", "#6f5338", PLAIN],
      ["tunic", "#7a5a3c", PLAIN],
    ],
  }),
};

// ---- on the royal barge
// The best rowers of the Two Lands: strong men, all in the same white cloth. On one side of the barge they have blue ribbons and on the other red ones.
const BLUE_RIBBON = "#3b6490";
const RED_RIBBON = "#b5442e";
const BLUE_STRIPES = STRIPES + COLOURS_OF_A_PATTERN;
const GOLD_STRIPES = STRIPES + COLOURS_OF_A_PATTERN * 3;
const ROYAL_BLUE = "#2c5cab";
const ROWERS_HAIR = ["curls", "bob", "curls", "cropped", "bob", "curls"];

function aRower(dice, i) {
  const him = someone(dice, "man", 0);
  const hair = ROWERS_HAIR[(i >> 1) % ROWERS_HAIR.length];
  const ribbon = i % 2 ? RED_RIBBON : BLUE_RIBBON;
  return makeLook({
    ...him,
    build: 0.15 + dice() * 0.5,
    linen: 0.96,
    style: dice() < 0.3 ? STUBBLE : 0,
    wears: [
      ...(hair === "cropped" ? [] : [[hair, him.hair, hair === "curls" ? 1 : 0]]),
      ["ribbon", ribbon],
      ["loincloth", "#ffffff", PLAIN],
    ],
  });
}

let onTheBarge = null;
export function bargeLooks() {
  if (!onTheBarge) {
    const dice = diceFrom(97);
    const royal = { skin: "#9c5530", linen: 1, build: 0.05 };
    onTheBarge = {
      rowers: Array.from({ length: 12 }, (_, i) => aRower(dice, i)),
      caller: makeLook({
        body: "man",
        skin: "#935031",
        build: 0.55,
        style: SHAVED,
        wears: [
          ["longkilt", "#ffffff", HEM],
          ["sash", RED_RIBBON],
          ["collar", "#ffffff", 0],
        ],
      }),
      steersman: makeLook({
        body: "man",
        skin: "#5e3421",
        build: 0.2,
        style: GREY_SKIN + STUBBLE,
        wears: [
          ["curls", GREY, 1],
          ["kilt", "#ffffff", HEM + COLOURS_OF_A_PATTERN],
          ["sash", BLUE_RIBBON],
        ],
      }),
      king: makeLook({
        ...royal,
        body: "man",
        wears: [
          ["longcloth", ROYAL_BLUE, GOLD_STRIPES],
          ["collar", "#ffffff", 0],
          ["longkilt", "#ffffff", BLUE_STRIPES],
        ],
      }),
      queen: makeLook({
        ...royal,
        body: "woman",
        style: SHAVED,
        wears: [
          ["headcloth", ROYAL_BLUE, GOLD_STRIPES],
          ["collar", "#ffffff", 0],
          ["dress", "#ffffff", PLAIN],
        ],
      }),
    };
  }
  return onTheBarge;
}
