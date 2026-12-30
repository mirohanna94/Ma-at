// What the land around the cities does: which city has the best of it in a new game, what a crew costs from the best and the
// worst, and how the land has changed after some years of orders.
//   node tools/city-land-over-time.mjs [games] [seasons]
let dice = 1;
Math.random = () => (dice = (dice * 16807) % 2147483647) / 2147483647;
const { newGame } = await import("../src/rules/new-game.js");
const { beginTowns } = await import("../src/rules/towns.js");
const { cityCrews, crewsAtHome, harvestOfCity } = await import("../src/rules/city-crews.js");
const { areaOf, kindOfLand, landOf } = await import("../src/rules/city-land.js");
const { crewsCarryOn, followOrdersFrom, placeEveryone, sendCrew } = await import("../src/rules/orders.js");
const { passSeason } = await import("../src/rules/season.js");
const { forecastHarvest, harvestByField } = await import("../src/rules/work.js");
const { CITIES } = await import("../src/text/cities.js");
const stateModule = await import("../src/rules/state.js");
const now = () => stateModule.state;
const GAMES = Number(process.argv[2] || 300);
const SEASONS = Number(process.argv[3] || 24);
const cities = CITIES.map((_, city) => city);
const average = (list) => list.reduce((sum, one) => sum + one, 0) / list.length;
const show = (value) => value.toFixed(1).padStart(5);

const best = cities.map(() => 0);
const harvests = [];
const costs = [];
const ofCity = cities.map(() => []);
for (let game = 0; game < GAMES; game++) {
  newGame();
  beginTowns();
  now().flood = "fair";
  now().season = 1;
  cityCrews().forEach((crew) => sendCrew(crew, null));
  placeEveryone();
  const { delta, middle, thebes } = now().at;
  now().planted = { delta, middle, thebes };
  now().season = 2;
  placeEveryone();
  const byField = harvestByField();
  harvests.push(forecastHarvest());
  best[cities.reduce((most, city) => (landOf(city) > landOf(most) ? city : most))]++;
  const lost = cities.map((city) => {
    const grain = harvestOfCity(city, byField[areaOf(city)]) * 4;
    ofCity[city].push(grain);
    return (grain * 0.4) / crewsAtHome().filter((crew) => crew.city === city).length;
  });
  costs.push([Math.max(...lost), Math.min(...lost)]);
}
console.log("In hundreds of sacks, in a normal year with everybody at home:");
harvests.sort((one, other) => one - other);
const at = (part) => harvests[Math.floor(part * (harvests.length - 1))] * 4;
console.log(`  harvest: ${at(0.05)} to ${at(0.95)}, most often about ${at(0.5)}`);
console.log(
  `  a crew costs ${show(average(costs.map(([most]) => most)))} from the best land, ${show(average(costs.map(([, least]) => least)))} from the worst`,
);
cities.forEach((city) => {
  const list = ofCity[city].sort((one, other) => one - other);
  console.log(
    `  ${CITIES[city].n.padEnd(14)} ${show(list[Math.floor(GAMES * 0.05)])} to ${show(list[Math.floor(GAMES * 0.95)])}   the best land in ${Math.round((best[city] / GAMES) * 100)}% of games`,
  );
});

const allowed = (list) => list.filter((item) => !item.ok || item.ok());
const pick = (list) => list[Math.floor(Math.random() * list.length)];
function answerScenes() {
  for (let count = 0; now().q.length && count < 400; count++) {
    let scene = now().q.shift();
    if (scene.kind === "end") {
      return true;
    }
    if (scene.kind === "battle") {
      scene.done(Math.random() < 0.6);
    } else if (scene.kind === "place") {
      const sites = allowed(scene.list);
      if (sites.length) {
        scene.pick(pick(sites).id);
      }
    } else {
      while (scene && scene.opts) {
        scene = pick(allowed(scene.opts)).f();
      }
    }
  }
  return false;
}
for (const adviser of ["vizier", "general", "governor"]) {
  const changed = [];
  const steps = [];
  let failed = 0;
  for (let game = 0; game < Math.min(GAMES, 60); game++) {
    newGame();
    beginTowns();
    const first = cities.map(landOf);
    const kinds = cities.map(kindOfLand);
    try {
      for (let season = 0; season < SEASONS && !answerScenes(); season++) {
        crewsCarryOn();
        followOrdersFrom(adviser);
        passSeason();
      }
    } catch {
      failed++;
      continue;
    }
    changed.push(average(cities.map((city) => Math.abs(landOf(city) - first[city]))));
    steps.push(cities.filter((city) => kindOfLand(city) !== kinds[city]).length);
  }
  console.log(
    `After ${SEASONS} seasons of the ${adviser}'s plans: ${show(average(steps))} of 9 cities have noticeably different land (average change ${average(changed).toFixed(2)}, ordinary land is 1)${failed ? `, ${failed} games stopped with an error` : ""}`,
  );
}
