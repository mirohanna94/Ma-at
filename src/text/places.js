// Words for the workplaces, seasons, floods and buildings. "cap" is how many hands a place can hold, and "safe" how many an
// adviser will send where more would die.

export const WORKPLACES = {
  delta: {
    n: "Delta fields",
    t: "The widest, blackest land in Egypt. Nothing grows more in a fair year, but the land is flat, and a flood that comes too high drowns it.",
    field: 1,
    cap: 6,
  },
  middle: {
    n: "Middle fields",
    t: "A thin green ribbon under the cliffs, and much the same every year. The governor counts every sack, and says so.",
    field: 1,
    cap: 4,
  },
  thebes: {
    n: "Theban fields",
    t: "Narrow land in the shadow of Amun’s temple. The river comes here first, so a weak flood hurts it least.",
    field: 1,
    cap: 4,
  },
  canals: {
    n: "The canals",
    t: "Dig here and the next bad flood hurts less, too low or too high.",
    cap: 6,
  },
  site: {
    n: "Your monument",
    t: "Hauling and setting stone. Quickest while the river is high.",
    cap: 9,
  },
  quarry: {
    n: "Aswan quarry",
    t: "Red granite, a long way south. In the flood the boats load right beside the rock, and bring back twice as much as in any other season.",
    cap: 9,
  },
  old: {
    n: "The old pharaoh’s temple",
    t: "Cut stone, already here, laid by a pharaoh fifteen hundred years ago. Twice as quick as the quarry.",
    cap: 4,
  },
  ovens: {
    n: "Bread and beer",
    t: "The big ovens and the brewery. The loaves and the beer start as the same grain, and everyone in Egypt is paid in both. When the ovens are lit, people work better everywhere. Each hundred here uses 2 grain a season.",
    cap: 3,
  },
  vines: {
    n: "The vineyards",
    t: "Royal wine from the Delta. It’s land and hands that could have been bread. Plant and pick, like the fields. Wine buys feasts, gods and foreigners.",
    cap: 3,
  },
  mine: {
    n: "The gold mine",
    t: "Out in the eastern desert. No water, no shade, and gold in the rock for as long as it lasts. Every hundred here eats an extra grain, because it all has to be carried in, and without a road the first two hundred spend half of their time doing it. Send more than two hundred and they can reach the deep seams, where each hundred brings back twice the gold. There isn’t enough water for it. Each hundred eats more than the last, and people start to die.",
    cap: Infinity,
    safe: 2,
  },
  copper: {
    n: "The copper mine",
    t: "Out in the eastern desert, days away from the river. Without a road half of the time goes on carrying water. The copper is melted beside the mine, and the bars go by donkey and by boat to the people who work it.",
    cap: 4,
  },
  border: {
    n: "The border",
    t: "The last camp in Egypt, where the river comes out of Kush. The guards stop smugglers, and now and then the smugglers have gold.",
    cap: 6,
  },
  barracks: {
    n: "The barracks",
    t: "Men who drill and eat and do not farm. They win wars, and they guard doors.",
    cap: 8,
  },
};

export const SEASONS = [
  {
    n: "Flood",
    s: "The river covers the fields. Hands are free.",
  },
  {
    n: "Planting",
    s: "The water drops. Whoever is in the fields now becomes the harvest.",
  },
  {
    n: "Harvest",
    s: "Bring it in. Everyone knows you are rich.",
  },
];

export const FLOOD_TEXT = {
  low: [
    "The river came up short.",
    "The water never reached the outer fields. The measuring steps at Aswan are dry.",
  ],
  fair: ["A fair flood.", "The river came when it should and stopped where it should."],
  good: ["A great flood.", "Black mud, thick and deep. Old men are laughing."],
  over: ["The river came too high.", "It took houses, dykes and seed corn with it."],
};

export const BUILDINGS = {
  pyramid: {
    n: "A pyramid",
    t: "Nobody has built one in Egypt for centuries.",
    c: 26,
  },
  temple: {
    n: "A temple for Amun",
    t: "The priests will be very pleased.",
    c: 19,
  },
  obelisks: {
    n: "A pair of obelisks",
    t: "Quick, and everyone can read them.",
    c: 10,
  },
  fort: {
    n: "A fort",
    t: "The army fights better for every fort you hold.",
    c: 13,
  },
  quay: {
    n: "A quay",
    t: "Brings 1 gold every harvest, and caravans come home safer.",
    c: 8,
  },
};
