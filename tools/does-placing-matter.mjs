// Plays many games without a screen to see how much it matters where the pharaoh sends people.
//   node tools/does-placing-matter.mjs [games] [seasons]
// Every player answers scenes with the same dice and only places workers differently, so the differences between rows
// come from the placing. The same dice are used every time.
let dice = 1;
Math.random = () => (dice = (dice * 16807) % 2147483647) / 2147483647;

const { newGame } = await import("../src/rules/new-game.js");
const { passSeason } = await import("../src/rules/season.js");
const { workersAtHome, FIELDS, floodYield, headcount } = await import("../src/rules/work.js");
const { landYield } = await import("../src/rules/farmland.js");
const { followAdvice, planFrom } = await import("../src/rules/advisers.js");
const { WORKPLACES } = await import("../src/text/places.js");
const stateModule = await import("../src/rules/state.js");
const now = () => stateModule.state;

const GAMES = Number(process.argv[2] || 200);
const SEASONS = Number(process.argv[3] || 24);
const pick = (list) => list[Math.floor(Math.random() * list.length)];
const allowed = (list) => list.filter((item) => !item.ok || item.ok());

// Answers everything that is waiting. Returns true when the reign is over.
function answerScenes() {
  for (let count = 0; now().q.length && count < 400; count++) {
    let scene = now().q.shift();
    if (scene.kind === "end") {
      return true;
    }
    if (scene.kind === "battle") {
      scene.done(Math.random() < 0.6);
      continue;
    }
    if (scene.kind === "place") {
      const sites = allowed(scene.list);
      if (sites.length) {
        scene.pick(pick(sites).id);
      }
      continue;
    }
    while (scene && scene.opts) {
      scene = pick(allowed(scene.opts)).f();
    }
  }
  return false;
}

// Moves the farmers of the vizier's plan into the fields in the order given, and leaves everyone else alone.
function farmIn(order) {
  const at = now().at;
  let farmers = FIELDS.reduce((sum, field) => sum + at[field], 0);
  for (const field of FIELDS) {
    at[field] = 0;
  }
  for (const field of order) {
    at[field] = Math.min(farmers, WORKPLACES[field].cap);
    farmers -= at[field];
  }
}

const bestFirst = () => [...FIELDS].sort((one, other) => landYield(other) - landYield(one));

const follow = (adviser) => {
  followAdvice(adviser);
  now().advice = null;
};

const PLAYERS = {
  "always the vizier": () => follow("vizier"),
  "always the priest": () => follow("priest"),
  "always the general": () => follow("general"),
  "always the governor": () => follow("governor"),
  "a different adviser each season": () => follow(pick(["vizier", "priest", "general", "governor"])),
  "vizier, best fields for the flood": () => {
    follow("vizier");
    if (now().season === 1) {
      farmIn(bestFirst());
    }
  },
  "vizier, worst fields for the flood": () => {
    follow("vizier");
    if (now().season === 1) {
      farmIn(bestFirst().reverse());
    }
  },
};

const rows = {};
for (const [name, place] of Object.entries(PLAYERS)) {
  const total = { seasons: 0, grain: 0, gold: 0, built: 0, people: 0, opinion: 0, changed: 0 };
  for (let game = 1; game <= GAMES; game++) {
    dice = game * 7919;
    newGame();
    let over = answerScenes();
    let played = 0;
    let moved = 0;
    const before = {};
    while (played < SEASONS && !over) {
      place();
      const at = now().at;
      const season = now().season;
      // How many hundreds stand somewhere else than in the same season a year ago.
      if (before[season]) {
        moved += FIELDS.concat(Object.keys(at).filter((spot) => !FIELDS.includes(spot))).reduce(
          (sum, spot) => sum + Math.max(0, at[spot] - before[season][spot]),
          0,
        );
      }
      before[season] = { ...at };
      passSeason();
      over = answerScenes();
      played++;
    }
    const land = now();
    total.seasons += played;
    total.grain += land.grain;
    total.gold += land.gold;
    total.built += land.built.length;
    total.people += headcount();
    total.opinion += land.cities.reduce((sum, city) => sum + city.you, 0) / land.cities.length;
    total.changed += played > 3 ? moved / (played - 3) : 0;
  }
  rows[name] = Object.fromEntries(
    Object.entries(total).map(([key, sum]) => [key, Number((sum / GAMES).toFixed(1))]),
  );
}
console.table(rows);

// What a hundred farmers bring in, by flood: is there a real choice?
newGame();
const perHundred = {};
for (const flood of ["low", "fair", "good", "over"]) {
  now().flood = flood;
  perHundred[flood] = Object.fromEntries(
    FIELDS.map((field) => [field, Number((floodYield() * landYield(field) * 5.6).toFixed(1))]),
  );
}
console.table(perHundred);
