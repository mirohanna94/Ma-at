// Plays many games of twenty years without a screen, with and without the builders' guild working on the cities, and counts
// how many cities are lost and how long they lie in ruins.
//   node tools/city-walls-over-time.mjs [games]
// Scenes are answered at random, except that no city is given away, and battles are won as in tools/enemies-over-time.mjs.
const [games = 200] = process.argv.slice(2);
let dice = 1;
Math.random = () => (dice = (dice * 16807) % 2147483647) / 2147483647;

const { newGame } = await import("../src/rules/new-game.js");
const { passSeason } = await import("../src/rules/season.js");
const { followAdvice } = await import("../src/rules/advisers.js");
const { placeEveryone } = await import("../src/rules/orders.js");
const { crewOfGuild } = await import("../src/guilds/guilds.js");
const { buildersGuild, cityWork, isWalled, workNeeded } = await import("../src/guilds/city-walls.js");
const { orderCityWork } = await import("../src/guilds/city-walls-scenes.js");
const { heldCity, march } = await import("../src/invasion/enemies.js");
const { claimsBeforeGods, finishReign, reignVerdict, succession } = await import("../src/rules/reign.js");
const stateModule = await import("../src/rules/state.js");
const now = () => stateModule.state;

const pick = (list) => list[Math.floor(Math.random() * list.length)];
// Nobody who has read the choices gives a city away.
const allowed = (list) =>
  list.filter((item) => (!item.ok || item.ok()) && !item.t?.startsWith("Put the people on boats"));

function answerScenes() {
  for (let i = 0; now().q.length && i < 400; i++) {
    let scene = now().q.shift();
    if (scene.kind === "battle") {
      scene.done(Math.random() < 0.55 + 0.15 * (scene.cfg.me - scene.cfg.foe));
    } else if (scene.kind === "place") {
      const sites = allowed(scene.list);
      if (sites.length) {
        scene.pick(pick(sites).id);
      }
    } else if (scene.kind === "end") {
      const verdict = reignVerdict();
      claimsBeforeGods(verdict);
      finishReign(verdict, 1, Math.random() < 0.5);
      if (now().over) {
        return false;
      }
      succession();
    } else {
      while (scene && scene.opts) {
        scene = pick(allowed(scene.opts)).f();
      }
    }
  }
  return true;
}

// Ruined cities first, and then a wall for whichever an enemy is most likely to want.
const MOST_WANTED = [5, 0, 8, 2, 6, 7, 1, 3, 4];
function workOnCities() {
  const guild = buildersGuild();
  if (!guild) {
    return;
  }
  crewOfGuild(guild).place = cityWork() ? "works" : null;
  placeEveryone();
  if (!cityWork()) {
    const wanted = (what) => MOST_WANTED.find((city) => workNeeded(city) === what);
    const what = wanted("rebuild") !== undefined ? "rebuild" : "wall";
    if (wanted(what) !== undefined) {
      orderCityWork(what, wanted(what));
    }
  }
}

const table = {};
for (const player of ["leaves the cities alone", "walls and rebuilds them"]) {
  const sums = {
    seasons: 0,
    marches: 0,
    "cities lost": 0,
    "lost with a wall": 0,
    "of them, let in": 0,
    sieges: 0,
    "ended well": 0,
    "in ruins": 0,
    walls: 0,
    stone: 0,
  };
  for (let game = 1; game <= games; game++) {
    dice = game * 7919;
    newGame();
    let last = 0;
    let held = -1;
    let sieged = 0;
    let settled = 0;
    let season = 0;
    for (; season < 60 && answerScenes() && !now().over; season++) {
      followAdvice(pick(["vizier", "governor", "priest", "general"]));
      if (player.startsWith("walls")) {
        workOnCities();
      }
      passSeason();
      const invasion = march();
      if (invasion && invasion.id !== last) {
        last = invasion.id;
        sums.marches++;
      }
      if (invasion?.siege && sieged !== invasion.id) {
        sieged = invasion.id;
        sums.sieges++;
      }
      if (invasion?.siege && invasion.over && settled !== invasion.id) {
        settled = invasion.id;
        sums["ended well"] += invasion.over === "won" || invasion.over === "gone" ? 1 : 0;
      }
      if (heldCity() >= 0 && held < 0 && now().cities[heldCity()].highWall?.broken === 1) {
        sums["lost with a wall"]++;
        sums["of them, let in"] += invasion.opened || invasion.quiet ? 1 : 0;
      }
      sums["cities lost"] += heldCity() >= 0 && held < 0 ? 1 : 0;
      held = heldCity();
      sums["in ruins"] += now().cities.filter((city) => city.wrecked && !city.held).length;
    }
    sums.seasons += season;
    sums.walls += now().cities.filter((_, city) => isWalled(city)).length;
    sums.stone += now().stone;
  }
  table[player] = Object.fromEntries(
    Object.entries(sums).map(([name, sum]) => [name, Math.round((sum / games) * 100) / 100]),
  );
}
console.table(table);
