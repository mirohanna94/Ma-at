// Plays games with the advisers' plans and prints what each city has put up for itself, to judge how fast they grow.
//   node tools/cities-over-time.mjs [games] [seasons]
const [games = "20", seasons = "45"] = process.argv.slice(2);
let dice = 1;
Math.random = () => (dice = (dice * 16807) % 2147483647) / 2147483647;

const { newGame } = await import("../src/rules/new-game.js");
const { passSeason } = await import("../src/rules/season.js");
const { followAdvice } = await import("../src/rules/advisers.js");
const { claimsBeforeGods, finishReign, reignVerdict, succession } = await import("../src/rules/reign.js");
const { cityLots } = await import("../src/map/city-lots.js");
const { CITIES } = await import("../src/text/cities.js");
const game = await import("../src/rules/state.js");

const pick = (list) => list[Math.floor(Math.random() * list.length)];

function answerEverything() {
  while (game.state.q.length) {
    let scene = game.state.q.shift();
    if (scene.kind === "end") {
      const verdict = reignVerdict();
      claimsBeforeGods(verdict);
      finishReign(verdict, 1, true);
      if (game.state.over) {
        return false;
      }
      succession();
    } else if (scene.kind === "place") {
      scene.pick(pick(scene.list.filter((site) => !site.ok || site.ok())).id);
    } else if (scene.kind === "battle") {
      scene.done(Math.random() < 0.6);
    } else {
      while (scene && scene.opts) {
        scene = pick(scene.opts.filter((option) => !option.ok || option.ok())).f();
      }
    }
  }
  return true;
}

const byThen = {};
const kinds = {};
let statuesDown = 0;
for (let i = 1; i <= Number(games); i++) {
  dice = i * 7919;
  newGame();
  followAdvice("vizier");
  for (let turn = 1; turn <= Number(seasons) && answerEverything(); turn++) {
    passSeason();
    const { state } = game;
    statuesDown += state.land.news.filter((news) => news.t.includes("pulled down its statue")).length;
    if (turn % 5 === 0) {
      state.land.cities.forEach((home, index) => {
        const row = ((byThen[turn] ??= {})[CITIES[index].n] ??= []);
        row.push([home.works.length, (home.wall ?? 0) / Math.max(1, cityLots(index, home.at).wall.length)]);
      });
    }
    followAdvice(["vizier", "priest", "general", "governor"][turn % 4]);
  }
  for (const home of game.state.land.cities) {
    for (const work of home.works) {
      kinds[work.kind] = (kinds[work.kind] ?? 0) + 1;
    }
  }
}
const mean = (list) => list.reduce((sum, value) => sum + value, 0) / list.length;
console.log("Things built and share of the new wall, on average:");
for (const turn in byThen) {
  const cities = Object.entries(byThen[turn]).map(
    ([name, rows]) =>
      `${name} ${mean(rows.map(([works]) => works)).toFixed(1)}/${Math.round(100 * mean(rows.map(([, wall]) => wall)))}%`,
  );
  console.log(`Season ${turn} (${Object.values(byThen[turn])[0].length} games): ${cities.join(", ")}`);
}
console.log("At the end:", kinds);
console.log("Statues of the pharaoh pulled down:", statuesDown);
