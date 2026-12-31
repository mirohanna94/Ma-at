// What everybody does at the festival of drunkenness, second by second. There are two scenes. In the night the lamps are lit, people
// drink and dance, two men quarrel and make up, and a goose finds a cup. In the morning the drums wake those who are asleep,
// and the goddess is carried out to them. How a list of moments is read is in way-of-a-guest.js, and festival.js draws it.
//
// The middle is where they dance: on the quay of a great temple, or on the bank of a small city. The temple is far back, at -z, and
// the river in front. Lengths are in the size of one person. For those `onBank`, z is how far they are from the water.
import { wayOf } from "./way-of-a-guest.js";

export const NIGHT_TAKES = 29;
export const DAWN_TAKES = 26;
export const BEAT = 0.46; // seconds from one stroke on the drum to the next

const [RIGHT, LEFT, BACK] = [Math.PI / 2, -Math.PI / 2, Math.PI];
const RING = 0.95;
const onRing = (angle) => [Math.sin(angle) * RING, Math.cos(angle) * RING];

// ---- The night ----

/** Where the lamps stand, and when each is lit and burns out in the morning. */
export const LAMPS = [
  { x: 0.62, z: 1.92, lit: 1.2, out: 9 },
  { x: -0.72, z: 1.92, lit: 4, out: 6.5 },
  { x: 1.75, z: 1.4, lit: 7.8, out: 13 },
  { x: -1.55, z: 1.3, lit: 3.4, out: 11 },
  { x: -2.25, z: 0.15, lit: 6, out: 14.5 },
  { x: 2.35, z: 0.35, lit: 10.1, out: 5 },
  { x: 1.4, z: -1.15, lit: 2.2, out: 12 },
  { x: -1.35, z: -1.15, lit: 6.4, out: 8 },
];

// The three who dance go round together, a third of the way from each other.
const dancer = (look, angle, then) => ({
  look,
  at: onRing(angle),
  faces: angle + BACK,
  does: "watch",
  then: [[4.4, "does", "clap"], [6.8, "rounds", 15, 1.9], ...then],
});
const ends = (angle) => angle + 1.9 * Math.PI * 2;

export const NIGHT = {
  drummer: {
    look: ["woman", 11],
    at: [-0.35, -1.95],
    does: "holdsDrum",
    then: [[4, "does", "drums"]],
  },
  flute: { look: ["man", 24], at: [0.2, -2], does: "watch", then: [[4.2, "does", "flute"]] },
  singer: { look: ["man", 7], at: [0.75, -1.9], does: "watch", then: [[4.4, "does", "clap"]] },

  lightsLeft: {
    look: ["woman", 3],
    at: [-3.05, 1.9],
    does: "holdsLamp",
    faces: RIGHT,
    then: [
      [0.1, "goes", -1.72, 1.66, { holds: "lamp" }],
      [2.9, "does", "lights", 2.7],
      [4.2, "goes", -2.25, 0.62, { holds: "lamp", pace: 1 }],
      [5.8, "does", "lights", BACK],
      [7, "goes", -2.95, 0.72, { holds: "lamp" }],
      [8.4, "does", "sitsWithLamp", 1.9],
      [15, "does", "laughSitting", 1.9],
      [21, "does", "sitsAsleep", 1.9],
    ],
  },
  lightsBack: {
    look: ["man", 31],
    at: [1.75, -2.5],
    faces: -0.3,
    does: "holdsLamp",
    then: [
      [0.1, "goes", 1.45, -1.6, { holds: "lamp" }],
      [1.7, "does", "lights", -0.1],
      [2.9, "goes", -1.25, -1.55, { holds: "lamp", pace: 1.05 }],
      [6, "does", "lights", -0.2],
      [7.4, "goes", -1.6, -1.75, { holds: "lamp" }],
      [9, "does", "sitsWithLamp", 0.6],
      [16, "does", "clapsSitting", 0.6],
    ],
  },
  boy: {
    look: ["child", 5],
    size: 0.68,
    at: [1, 2.1],
    faces: -2,
    does: "holdsLamp",
    then: [
      [0.1, "does", "lights", -2],
      [2, "goes", -0.34, 2.12, { holds: "lamp", pace: 1 }],
      [3.7, "does", "lights", -2],
      [4.8, "goes", 2.12, 1.72, { holds: "lamp", pace: 1.25 }],
      [7.4, "does", "lights", -2.36],
      [8.3, "goes", 2.05, 0.72, { holds: "lamp", pace: 1.25 }],
      [9.7, "does", "lights", 2.4],
      [11, "goes", 1.95, 0.62, { holds: "lamp" }],
      [11.9, "does", "sitsWithLamp", -2.2],
      [22, "does", "sitsAsleep", -2.2],
    ],
  },

  // He drinks alone, and is the first to go.
  oldMan: {
    look: ["man", 40],
    at: [-2.85, -0.05],
    faces: RIGHT,
    does: "drinksUp",
    then: [
      [9.6, "does", "sitsAsleep"],
      [12, "does", "liesBack"],
    ],
  },
  // She has a shawl on her knees, and in the end he gets it.
  neighbour: {
    look: ["woman", 18],
    at: [-2.35, -0.55],
    faces: 0.25,
    does: "sitsWithCloth",
    then: [
      [15, "goes", -3.05, -0.52, { holds: "cloth", pace: 0.7 }],
      [16.9, "does", "covers", 0],
      [20.2, "does", "watch", 0.3],
      [21.6, "goes", -2.4, -0.55, { pace: 0.7 }],
      [23.3, "does", "sits", 0.4],
    ],
  },
  // He is given a cup, and then nobody can keep him on his mat.
  young: {
    look: ["man", 13],
    at: [-1.75, 0.1],
    faces: RIGHT,
    does: "holdsOut",
    then: [
      [5.8, "does", "drinksUp"],
      [9.2, "does", "watch"],
      [10.35, "goes", -0.3, 0.02, { pace: 1.2 }],
      [12.2, "rounds", 5.2, 3],
      [17.6, "does", "sways"],
      [18.8, "does", "sits", -0.6],
      [20, "does", "liesBack"],
      [25.6, "does", "liesSide"],
    ],
  },
  pours: {
    look: ["woman", 27],
    at: [-0.95, -0.8],
    faces: 0,
    does: "holdsJar",
    then: [
      [1.2, "goes", -1.2, 0.1, { holds: "jar" }],
      [2.6, "does", "pours", LEFT],
      [5.4, "goes", -0.95, 1.45, { holds: "jar", pace: 1 }],
      [8.2, "goes", 0.6, 1.45, { holds: "jar" }],
      [10.3, "does", "pours", RIGHT],
      [14, "does", "drinksFromJar", 0.4],
      [18, "does", "dancesWithJar", 0.2],
    ],
  },
  // Nobody knows who that is, in a borrowed cloak.
  stranger: {
    look: ["man", 9],
    cloak: true,
    at: [1.15, 1.45],
    faces: LEFT,
    does: "holdsOut",
    then: [
      [13.8, "does", "drinksUp", -2.1],
      [22, "does", "sits", -2.4],
    ],
  },

  // They hit each other, and then they cry about it.
  angry: {
    look: ["man", 16],
    at: [1.95, 0],
    faces: RIGHT,
    does: "drinksUp",
    then: [
      [8.4, "does", "protest"],
      [11, "goes", 2.4, 0.02, { pace: 1.3 }],
      [11.8, "does", "shoves"],
      [13.4, "does", "watch"],
      [15.2, "goes", 2.86, 0.06, { pace: 0.6 }],
      [16.5, "does", "embrace", RIGHT],
      [21, "does", "sits", 0.15],
      [23, "does", "drinksUp", 0.15],
    ],
  },
  weeps: {
    look: ["man", 33],
    at: [2.75, 0.05],
    faces: LEFT,
    does: "laughSitting",
    then: [
      [9, "does", "protest"],
      [12.1, "slides", 3.16, 0.08, 0.5],
      [13.4, "does", "weepsStanding"],
      [16.5, "does", "embrace"],
      [21, "does", "sits", -0.1],
      [23, "does", "laughSitting", -0.1],
    ],
  },
  laughs: {
    look: ["woman", 30],
    at: [2.3, -0.62],
    faces: 0,
    does: "drinksUp",
    then: [
      [9.5, "does", "watchesSitting", 0.3],
      [13, "does", "laughSitting", 0.3],
      [20, "does", "drinksUp", 0],
    ],
  },

  dancerOne: dancer(["woman", 5], 0.9, [[21.9, "does", "dance", ends(0.9) + Math.PI]]),
  dancerTwo: dancer(["woman", 14], 0.9 + (Math.PI * 2) / 3, [
    [21.9, "does", "watch", ends(0.9 + (Math.PI * 2) / 3) + Math.PI],
    [22.6, "does", "sits"],
    [23.8, "does", "laughSitting"],
  ]),
  dancerThree: dancer(["woman", 21], 0.9 + (Math.PI * 4) / 3, [
    [21.9, "does", "clap", ends(0.9 + (Math.PI * 4) / 3) + Math.PI],
  ]),

  // One of the six who stay sober. He goes round with water, and turns people on their sides.
  sober: {
    look: ["man", 28],
    at: [3.1, 1.7],
    faces: LEFT,
    does: "holdsJar",
    then: [
      [5, "goes", 2.8, 0.95, { holds: "jar", pace: 0.7 }],
      [7, "does", "holdsJar", -2.6],
      [19.2, "goes", 1.95, 1.05, { holds: "jar", pace: 0.95 }],
      [21.5, "goes", 0.62, 0.34, { holds: "jar", pace: 0.95 }],
      [24, "does", "setsDownJar", -1.9],
      [25.2, "does", "turnsHim", -1.9],
      [27.2, "does", "watch", -1.9],
    ],
  },
};

// The others, on the bank to both sides. They keep to themselves: [x, how far from the water, the way they look, whether it's a
// woman, what they do]
export const OTHERS = [
  [-3.85, 1.6, 1.2, 0, "drinksUp"],
  [-4.4, 2.2, 0.9, 1, "laughSitting"],
  [-4.95, 1.65, 1.6, 1, "clapsSitting"],
  [-5.6, 2.25, 1.1, 0, "sitsAsleep"],
  [-6.05, 1.55, 1.7, 1, "drinksUp"],
  [-3.7, 2.45, 0.6, 0, "clapsSitting"],
  [-6.8, 2.1, 1.3, 1, "laughSitting"],
  [3.8, 1.1, -1.3, 1, "clapsSitting"],
  [4.25, 1.8, -1.1, 0, "drinksUp"],
  [4.9, 1.2, -1.7, 1, "laughSitting"],
  [5.15, 2.15, -1, 0, "drinksUp"],
  [5.8, 1.5, -1.5, 0, "sitsAsleep"],
  [3.75, 2.4, -0.6, 1, "drinksUp"],
  [6.6, 1.9, -1.4, 0, "laughSitting"],
];

/** The cups that people let go of: whose, and when. */
export const DROPPED = [
  { who: "oldMan", at: 10.6 },
  { who: "young", at: 9.3 },
];
export const COVERED = { who: "oldMan", from: 18.1, until: 19.2 };

// The goose has found the old man's cup, and doesn't walk as straight afterwards.
export const GOOSE = {
  at: [-4.2, 2.1],
  faces: RIGHT,
  then: [
    [11.4, "goes", -2.45, 1.2, { pace: 0.7 }],
    [15, "goes", -2.55, 0.42, { pace: 0.6 }],
    [16.4, "does", "drinks", 2.95],
    [21.4, "goes", -2, 0.72, { pace: 0.45 }],
    [23.4, "goes", -1.95, 1.05, { pace: 0.4 }],
    [24.8, "goes", -1.3, 0.98, { pace: 0.4 }],
    [27, "does", "sits", 0.6],
  ],
};

// ---- The morning ----

const sleeper = (look, at, faces, does, wakes, then = []) => ({
  look,
  at,
  faces,
  does,
  then: [
    [wakes, "does", "sitsUp", faces],
    [wakes + 1.7, "does", "stretch", faces],
    ...then,
    [Math.max(wakes + 3.4, then.length ? then.at(-1)[0] + 1.6 : 0), "does", "watch", Math.atan2(-at[0], -5)],
    [15 + ((wakes * 7) % 10) / 6, "does", "adore", Math.atan2(-at[0], -2.6 - Math.min(at[1], 1))],
  ],
});

export const DAWN = {
  drumLeft: {
    look: ["man", 28],
    at: [-0.55, -5.6],
    does: "holdsDrum",
    then: [
      [0.2, "goes", -1.9, -2.6, { holds: "drum", pace: 1.15 }],
      [4, "goes", -1.95, -1.35, { holds: "drum", pace: 0.95 }],
      [6.6, "goes", -1.95, 0.75, { holds: "drum", pace: 0.95 }],
      [9.5, "goes", -1.9, 1.65, { holds: "drum", pace: 0.95 }],
      [11.5, "does", "drums", BACK],
    ],
  },
  drumRight: {
    look: ["woman", 11],
    at: [0.55, -6],
    does: "holdsDrum",
    then: [
      [0.2, "goes", 0.8, -2.6, { holds: "drum", pace: 1.1 }],
      [3.9, "goes", 1.85, -1.1, { holds: "drum", pace: 0.95 }],
      [6.7, "goes", 1.75, 0.75, { holds: "drum", pace: 0.95 }],
      [9, "goes", 2.2, 1.75, { holds: "drum", pace: 0.95 }],
      [11.2, "does", "drums", BACK],
    ],
  },
  rattle: {
    look: ["woman", 2],
    at: [0, -5.4],
    does: "holdsRattle",
    then: [
      [1, "goes", 0.05, -1.5, { holds: "rattle", pace: 0.9 }],
      [6.2, "goes", 0.42, -0.42, { holds: "rattle", pace: 0.9 }],
      [8, "does", "shakesRattle", -0.9],
      [12.2, "goes", 1, -1.1, { holds: "rattle" }],
      [13.9, "does", "shakesRattle", -2.6],
    ],
  },

  oldMan: sleeper(["man", 40], [-2.85, -0.05], RIGHT, "liesBack", 9.6),
  neighbour: sleeper(["woman", 18], [-2.4, -0.55], 0.4, "sitsAsleep", 6.4),
  young: sleeper(["man", 13], [-0.05, 0.2], -0.6, "liesSide", 11.4),
  pours: sleeper(["woman", 27], [0.35, 1.5], 0.5, "liesBack", 10.4),
  stranger: { ...sleeper(["man", 9], [1.15, 1.45], -2.4, "sitsAsleep", 9.2), cloak: true },
  lightsLeft: sleeper(["woman", 3], [-2.95, 0.72], 1.9, "sitsAsleep", 8.6),
  lightsBack: sleeper(["man", 31], [-1.35, -1.75], 0.8, "liesBack", 4.9),
  boy: { ...sleeper(["child", 5], [2.45, 1.05], -2.2, "liesSide", 8), size: 0.68 },
  angry: sleeper(["man", 16], [2.86, 0.06], 0.15, "sitsAsleep", 7.2, [[10.4, "does", "laugh", 1.2]]),
  weeps: sleeper(["man", 33], [3.16, 0.08], -0.1, "sitsAsleep", 7.7, [[10.7, "does", "laugh", -1.2]]),
  laughs: sleeper(["woman", 30], [2.45, -0.62], 0.2, "sitsAsleep", 5.8),
  dancerOne: sleeper(["woman", 5], [-0.72, 0.95], 0.9, "liesSide", 9.4),
  dancerTwo: sleeper(["woman", 14], [1.05, 0.55], 0.2, "sitsAsleep", 7.4),
  dancerThree: sleeper(["woman", 21], [1.05, -0.15], -0.3, "sitsAsleep", 6.9),

  // They carry a friend home on a door, along the water, and he has a great deal to explain to them.
  carriesFront: {
    look: ["man", 19],
    at: [-9.6, 0.75],
    onBank: true,
    faces: RIGHT,
    does: "carriesBehind",
    then: [
      [11.5, "goes", -3.95, 0.75, { holds: "behind", pace: 0.95 }],
      [18.2, "does", "carriesBehind", RIGHT],
    ],
  },
  carriesRear: {
    look: ["man", 36],
    at: [-10.72, 0.75],
    onBank: true,
    faces: RIGHT,
    does: "carriesLow",
    then: [
      [11.5, "goes", -5.07, 0.75, { holds: "low", pace: 0.95 }],
      [18.2, "does", "carriesLow", RIGHT],
    ],
  },
};

export const DAWN_GOOSE = {
  at: [-0.75, 1.75],
  faces: 0.6,
  does: "sits",
  then: [
    [11.4, "does", "looksUp", 0.2],
    [13, "goes", -1.5, 1.95, { pace: 0.4 }],
    [16, "does", "looksUp", BACK],
  ],
};

// The goddess comes from the gate of the temple on the shoulders of four priests, and two go before her with incense. How far
// that is depends on the city: 0 is the gate, and 1 is where they stop, in front of everybody.
export const GODDESS = { sets: 3, stands: 20.5, stops: -2.65 };
export const INCENSE = { aside: 0.34, ahead: 1.05 };

const read = (people) =>
  Object.entries(people).map(([name, person]) => ({ name, ...person, way: wayOf(person) }));
const seated = ([x, z, faces, isWoman, does], i) => ({
  name: "other" + i,
  onBank: true,
  look: [isWoman ? "woman" : "man", 50 + i * 3],
  at: [x, z],
  faces,
  does,
});

export const SCENES = {
  night: {
    takes: NIGHT_TAKES,
    people: read({ ...NIGHT, ...Object.fromEntries(OTHERS.map((one, i) => ["other" + i, seated(one, i)])) }),
    goose: wayOf(GOOSE),
  },
  dawn: {
    takes: DAWN_TAKES,
    people: read({
      ...DAWN,
      ...Object.fromEntries(
        OTHERS.map((one, i) => [
          "other" + i,
          {
            ...sleeper(
              seated(one, i).look,
              one.slice(0, 2),
              one[2],
              ["liesSide", "sitsAsleep", "liesBack"][i % 3],
              5.2 + ((i * 5) % 14) * 0.45,
            ),
            onBank: true,
          },
        ]),
      ),
    }),
    goose: wayOf(DAWN_GOOSE),
  },
};
