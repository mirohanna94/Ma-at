// How often crews from two cities quarrel, over whole games with random answers. Run: node tools/crew-quarrels.mjs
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
const { crewsWhoClash } = await import("../src/rules/quarrels.js");
const { cityCrews, crewsWorking } = await import("../src/rules/city-crews.js");

const rows = {};
for (const adviser of ["vizier", "priest", "general"]) {
  const total = {
    seasons: 0,
    crews: 0,
    "a pair dislike each other": 0,
    complaints: 0,
    torn: 0,
    deaths: 0,
    love: 0,
    sent: 0,
    gold: 0,
  };
  for (let game = 1; game <= GAMES; game++) {
    dice = game * 7919;
    newGame();
    beginTowns();
    let over = answerScenes();
    for (let season = 0; season < SEASONS && !over; season++) {
      followOrdersFrom(adviser);
      total.seasons++;
      total.crews += crewsWorking().length;
      total["a pair dislike each other"] += crewsWhoClash() ? 1 : 0;
      for (let month = 0; month < 4 && !over; month++) {
        const before = now().quarrel?.step || 0;
        mattersPassMonth();
        const step = now().quarrel?.step || 0;
        if (step > before) {
          total[["", "complaints", "torn", "deaths"][step]]++;
        }
        over = answerScenes();
      }
      if (!over) {
        passSeason();
        over = answerScenes();
      }
    }
    total.love += cityCrews().reduce((sum, crew) => sum + crew.love, 0) / cityCrews().length;
    total.sent += cityCrews().length;
    total.gold += now().gold;
  }
  for (const key in total) {
    total[key] = Number((total[key] / GAMES).toFixed(2));
  }
  rows[adviser] = total;
}
console.table(rows);
