// Who should the wine be for? Plays the same games with no vineyard, and with Bubastis making wine for each purpose.
// Run: node tools/wine-over-time.mjs [games] [seasons]
let dice = 1;
Math.random = () => (dice = (dice * 16807) % 2147483647) / 2147483647;

const { newGame } = await import("../src/rules/new-game.js");
const { passSeason } = await import("../src/rules/season.js");
const { beginTowns } = await import("../src/rules/towns.js");
const { followOrdersFrom } = await import("../src/rules/orders.js");
const stateModule = await import("../src/rules/state.js");
const now = () => stateModule.state;

const GAMES = Number(process.argv[2] || 200);
const SEASONS = Number(process.argv[3] || 24);
const pick = (list) => list[Math.floor(Math.random() * list.length)];
const allowed = (list) => list.filter((item) => !item.ok || item.ok());

// Answers everything that is waiting, at random. Returns true when the reign is over.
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

const { mattersPassMonth } = await import("../src/matters/matters.js");
const { cityCrews, crewsAtHome } = await import("../src/rules/city-crews.js");
const { sendCrew, spareGrain } = await import("../src/rules/orders.js");
const { cellar, sendWineTo } = await import("../src/rules/wine.js");

const BUBASTIS = 0;
const crewOf = (city) => cityCrews().find((crew) => crew.city === city && crew.nth === 0);
const PLANS = {
  "no vineyard": null,
  "for the cellar": "cellar",
  "for the temples": "temples",
  "for the people": "people",
  "for ships abroad": "abroad",
};
const rows = {};
for (const [name, goal] of Object.entries(PLANS)) {
  const total = { seasons: 0, gold: 0, folk: 0, priests: 0, wine: 0, years: 0, good: 0, lots: 0 };
  for (let game = 1; game <= GAMES; game++) {
    dice = game * 7919;
    newGame();
    beginTowns();
    for (let season = 0; season < SEASONS; season++) {
      if (answerScenes()) {
        break;
      }
      // Whatever a random answer sent, this plan decides who works in the vineyard, and who the wine is for.
      for (const crew of cityCrews()) {
        if (crew.place === "vines") {
          sendCrew(crew, null);
        }
      }
      followOrdersFrom("vizier");
      for (const crew of cityCrews()) {
        if (crew.place === "vines") {
          sendCrew(crew, null);
        }
      }
      const crew = goal && crewOf(BUBASTIS);
      if (crew && crewsAtHome().includes(crew)) {
        sendCrew(crew, "vines");
      }
      if (goal) {
        sendWineTo(goal);
      }
      for (let month = 0; month < 4; month++) {
        mattersPassMonth();
        now().aud = Math.max(0, now().aud - 1);
        if (answerScenes()) {
          break;
        }
      }
      passSeason();
      total.seasons++;
      total.gold += now().gold;
      total.wine += now().wine;
      total.priests += now().fac.priests.L;
      total.folk += now().cities.reduce((sum, city) => sum + city.you, 0) / now().cities.length;
      for (const lot of cellar().lots) {
        total.lots++;
        total.good += lot.q > 1 ? 1 : 0;
      }
    }
  }
  const each = (number) => +(number / total.seasons).toFixed(2);
  rows[name] = {
    "gold in store": each(total.gold),
    "wine in store": each(total.wine),
    "how people feel": each(total.folk),
    "how the priests feel": each(total.priests),
    "good jars": +(total.good / total.lots).toFixed(2),
  };
}
console.table(rows);
