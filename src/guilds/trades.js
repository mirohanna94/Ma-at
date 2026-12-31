// The fourteen trades that a city can have a guild for: what a guild's people are best at, and what it needs. The amounts
// are the game's own units (src/text/amounts.js). `best` is the work they were taught. A trade without any is done at home.
// The words are in text.js, what each trade gives back is in benefits.js, and the plan is in ideas/guilds/README.md.
//
// A need is { thing: amount }. `or` is what would do instead, for each one of what is missing. `soft` things make the guild better at its work, but
// it doesn't fall apart without them.
// Beginning is cheap, about what the guild then takes in a year. Keeping it alive is what costs.
export const MASTERS_GOLD = 2;
// People can also climb there: first a school, and then a guild. Each of the two steps costs a third of the goods and a little
// gold, so both together are less than a guild from nothing.
export const A_STEP = { goods: 1 / 3, gold: 0.5 };

export const TRADES = {
  scribes: { best: [], start: { papyrus: 1.5 }, yearly: { papyrus: 3, grain: 1 } },
  builders: {
    best: ["site", "quarry", "old", "canals", "works"],
    start: { stone: 3 },
    yearly: { stone: 3, grain: 4 },
  },
  artists: {
    best: ["statues"],
    start: { gold: 1, linen: 0.5, stone: 1 },
    yearly: { gold: 2, linen: 1, stone: 1, grain: 1 },
  },
  smiths: {
    best: ["smithy", "crafts", "refine"],
    start: { copper: 1, acacia: 0.5 },
    yearly: { copper: 2, acacia: 1, grain: 1 },
  },
  soldiers: {
    best: ["barracks", "border"],
    start: { weapons: 0.5 },
    yearly: { weapons: 0.5, grain: 2 },
    or: { weapons: { gold: 2 } },
  },
  // They bring the timber in, and the boatmen make boats of it.
  woodcutters: {
    best: ["wood"],
    start: { copper: 0.5, grain: 1 },
    yearly: { copper: 0.5, grain: 3 },
    or: { copper: { gold: 1 } }, // axes can be bought, if nobody has found any copper
  },
  boatmen: {
    best: ["shipyard"],
    start: { acacia: 1, linen: 0.2 },
    yearly: { acacia: 1, linen: 0.2, grain: 1 },
  },
  merchants: {
    best: [],
    start: { linen: 2 },
    yearly: { linen: 2, grain: 1 },
    or: { linen: { wine: 0.6 } },
  },
  keepers: { best: [], start: { linen: 2 }, yearly: { linen: 3, grain: 1 } },
  physicians: {
    best: [],
    start: { wine: 0.5, linen: 0.5, myrrh: 0.5 },
    yearly: { wine: 0.5, linen: 0.5, grain: 1, myrrh: 0.5, herbs: 1, honey: 0.5 },
    soft: ["myrrh", "herbs", "honey"],
  },
  winemakers: { best: ["vines"], start: { acacia: 0.5 }, yearly: { acacia: 1, grain: 1 } },
  papyrusmakers: { best: ["scrolls"], start: {}, yearly: { grain: 1 } },
  weavers: { best: ["looms"], start: { acacia: 0.5 }, yearly: { acacia: 0.5, grain: 1 } },
  miners: { best: ["mine", "copper"], start: { grain: 1 }, yearly: { grain: 3 } },
};
// How many times what ordinary people do there. Anything else that a guild is best at is in city-crews.js.
export const MINERS_WORTH = { mine: 1.5, copper: 2 };

export const TRADE_IDS = Object.keys(TRADES);

// Which guild people who keep doing this work would like to become.
export const tradeFor = (place) => TRADE_IDS.find((trade) => TRADES[trade].best.includes(place));

// Where the game begins, by the id of the city, so that it holds wherever a city is on the map.
export const FIRST_GUILDS = { edf: "soldiers", mem: "builders", abd: "keepers" };
