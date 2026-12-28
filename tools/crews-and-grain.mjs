// What a crew should cost in grain: how much each kind of flood leaves over once everybody has eaten, and how many
// crews that feeds all year round.
//   node tools/crews-and-grain.mjs [games] [seasons]
let dice = 1;
Math.random = () => (dice = (dice * 16807) % 2147483647) / 2147483647;

const { newGame } = await import("../src/rules/new-game.js");
const { passSeason } = await import("../src/rules/season.js");
const { beginTowns } = await import("../src/rules/towns.js");
const { crewsWorking } = await import("../src/rules/city-crews.js");
const { crewsCarryOn, followOrdersFrom, placeEveryone } = await import("../src/rules/orders.js");
const { crewsAskForMore } = await import("../src/rules/hungry-crews.js");
const { CREW_GRAIN, forecastHarvest, grainEaten } = await import("../src/rules/work.js");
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

// One quiet year for each flood, worked out from the rules without any events.
const quiet = {};
for (const flood of ["low", "fair", "good", "over"]) {
  newGame();
  beginTowns();
  now().flood = flood;
  let eaten = 0;
  for (const season of [0, 1, 2]) {
    now().season = season;
    placeEveryone();
    eaten += grainEaten();
    if (season === 1) {
      now().planted = { delta: now().at.delta, middle: now().at.middle, thebes: now().at.thebes };
    }
  }
  const harvest = forecastHarvest();
  quiet[flood] = {
    harvest,
    eaten,
    left: harvest - eaten,
    leftEachSeason: Number(((harvest - eaten) / 3).toFixed(1)),
  };
}
console.table(quiet);
console.log("What a crew eats in a season:", CREW_GRAIN, "and at the gold mine, 2 more for the first crew");

// Whole games, following one adviser, who never feeds more crews than the store can stand.
const rows = {};
for (const adviser of ["nobody", "vizier", "priest", "general", "governor"]) {
  const byFlood = { low: [], fair: [], good: [], over: [] };
  const total = { seasons: 0, grain: 0, gold: 0, built: 0, hungry: 0, asked: 0, opinion: 0 };
  for (let game = 1; game <= GAMES; game++) {
    dice = game * 7919;
    newGame();
    beginTowns();
    let over = answerScenes();
    let played = 0;
    while (played < SEASONS && !over) {
      if (adviser === "nobody") {
        crewsCarryOn();
      } else {
        followOrdersFrom(adviser);
      }
      if (played) {
        crewsAskForMore();
        total.asked += now().q.filter((scene) => scene.kind === "hungry-crew").length;
        answerScenes();
      }
      // The crews in the harvest season and the two after it are fed by the same flood.
      const crews = crewsWorking().length;
      if (now().season === 2) {
        byFlood[now().flood].push(crews);
      }
      passSeason();
      total.hungry += now().hungryYear ? 1 : 0;
      over = answerScenes();
      played++;
    }
    const land = now();
    total.seasons += played;
    total.grain += land.grain;
    total.gold += land.gold;
    total.built += land.built.length;
    total.opinion += land.cities.reduce((sum, city) => sum + city.you, 0) / land.cities.length;
  }
  const average = (list) => Number((list.reduce((sum, one) => sum + one, 0) / (list.length || 1)).toFixed(1));
  rows[adviser] = {
    ...Object.fromEntries(Object.entries(total).map(([key, sum]) => [key, Number((sum / GAMES).toFixed(1))])),
    ...Object.fromEntries(Object.entries(byFlood).map(([flood, list]) => ["crews " + flood, average(list)])),
  };
}
console.table(rows);
