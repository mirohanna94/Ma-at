// Plays many games without a screen, giving one big order each season, to see whether every season brings something
// and whether what Memphis learns matters.
//   node tools/one-order-a-season.mjs [games] [seasons]
// Scenes are answered at random with the same dice for every row.
let dice = 1;
Math.random = () => (dice = (dice * 16807) % 2147483647) / 2147483647;

const { newGame } = await import("../src/rules/new-game.js");
const { passSeason } = await import("../src/rules/season.js");
const { beginTowns } = await import("../src/rules/towns.js");
const { followOrderFrom, giveOrder, ordersNow } = await import("../src/rules/orders.js");
const { TOWN_CRAFTS } = await import("../src/text/orders.js");
const stateModule = await import("../src/rules/state.js");
const now = () => stateModule.state;

const GAMES = Number(process.argv[2] || 200);
const SEASONS = Number(process.argv[3] || 24);
const pick = (list) => list[Math.floor(Math.random() * list.length)];
const allowed = (list) => list.filter((item) => !item.ok || item.ok());
const TRADES = ["masons", "boats", "farmers"];

// Returns true when the reign is over.
function answerScenes(trade) {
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
    if (scene.kind === "learn") {
      scene.opts.find((option) => option.t === TOWN_CRAFTS[trade].learn).f();
      continue;
    }
    while (scene && scene.opts) {
      scene = pick(allowed(scene.opts)).f();
    }
  }
  return false;
}

const first = (wanted) => wanted.find((order) => ordersNow().includes(order));
// The biggest thing that is possible, while the store is full enough.
const sensible = (order) => () =>
  giveOrder(
    now().season > 0 && now().grain < 45
      ? "farm"
      : first([now().stone < 6 ? "stone" : order, order, "stone", "farm"]),
  );

const PLAYERS = {
  "always the vizier": () => followOrderFrom("vizier"),
  "always the priest": () => followOrderFrom("priest"),
  "always the general": () => followOrderFrom("general"),
  "always the governor": () => followOrderFrom("governor"),
  "a builder": sensible("build"),
  "a gold digger": sensible("rush"),
  "orders at random": () => giveOrder(pick(ordersNow())),
};

const rows = {};
for (const [name, order] of Object.entries(PLAYERS)) {
  for (const trade of TRADES) {
    const total = { seasons: 0, grain: 0, gold: 0, built: 0, hungry: 0, opinion: 0, grown: 0, quiet: 0 };
    for (let game = 1; game <= GAMES; game++) {
      dice = game * 7919;
      newGame();
      beginTowns();
      let over = answerScenes(trade);
      let played = 0;
      while (played < SEASONS && !over) {
        order();
        const { stone, gold, dyke, training, site } = now();
        const before = [Math.floor(stone), gold, dyke, training, site ? site.p : 0, now().built.length];
        const harvest = now().season !== 0;
        passSeason();
        const land = now();
        const after = [
          Math.floor(land.stone),
          land.gold,
          land.dyke,
          land.training,
          land.site ? land.site.p : 0,
          land.built.length,
        ];
        // A quiet season is one where nothing at all got bigger, and nothing was planted or brought in.
        total.quiet += !harvest && after.every((value, index) => value <= before[index]) ? 1 : 0;
        total.hungry += land.hungryYear ? 1 : 0;
        over = answerScenes(trade);
        played++;
      }
      const land = now();
      total.seasons += played;
      total.grain += land.grain;
      total.gold += land.gold;
      total.built += land.built.length;
      total.opinion += land.cities.reduce((sum, city) => sum + city.you, 0) / land.cities.length;
      total.grown += land.towns.memphis.level ? 100 : 0; // a percentage once averaged
    }
    rows[name + ", " + trade] = Object.fromEntries(
      Object.entries(total).map(([key, sum]) => [key, Number((sum / GAMES).toFixed(1))]),
    );
  }
}
console.table(rows);
