// What is copper best used for? Plays the same games with Edfu making weapons, and with it making each kind of copper goods.
// Run: node tools/copper-goods-over-time.mjs [games] [seasons]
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
      const answers = allowed(scene.opts);
      scene = answers.length ? pick(answers).f() : null;
    }
  }
  return false;
}

const { mattersPassMonth } = await import("../src/matters/matters.js");
const { cityCrews } = await import("../src/rules/city-crews.js");
const { sendCrew } = await import("../src/rules/orders.js");
const { copperGoods, goodsOut, makeFromCopper } = await import("../src/rules/copper-goods.js");
const { weapons } = await import("../src/rules/metals.js");

const EDFU = 7;
const SAIS = 5;
const MEMPHIS = 1;
const ELEPHANTINE = 8;
const crewOf = (city) => cityCrews().find((crew) => crew.city === city && crew.nth === 0);
// Sais digs the copper, Memphis builds and Elephantine cuts stone each time, so the difference is only in what becomes of it.
const PLANS = {
  "nobody works it": [],
  weapons: ["smithy"],
  "bowls and mirrors": ["crafts", "homes"],
  tools: ["crafts", "tools"],
  "temple doors": ["crafts", "temples"],
};
const rows = {};
for (const [name, [shop, goal]] of Object.entries(PLANS)) {
  const total = Object.fromEntries(
    ["seasons", "gold", "stone", "folk", "priests", "army", "built", "homes", "men", "came"].map((key) => [
      key,
      0,
    ]),
  );
  for (let game = 1; game <= GAMES; game++) {
    dice = game * 7919;
    newGame();
    beginTowns();
    now().metals = {
      id: 0,
      loads: [],
      store: {},
      heap: 0,
      arms: { men: 0, q: 0 },
      found: 1,
      herders: "left",
    };
    for (let season = 0; season < SEASONS; season++) {
      if (answerScenes()) {
        break;
      }
      // Whatever a random answer sent, this plan decides who works copper.
      for (const crew of cityCrews()) {
        const wanted = crew.city === EDFU ? shop : undefined;
        if (["smithy", "crafts"].includes(crew.place) && crew.place !== wanted) {
          sendCrew(crew, null);
        }
      }
      followOrdersFrom("vizier");
      for (const [city, place] of [
        [EDFU, shop],
        [SAIS, "copper"],
        [MEMPHIS, "site"],
        [ELEPHANTINE, "quarry"],
      ]) {
        const crew = place && crewOf(city);
        if (crew && crew.place !== place && (place !== "site" || now().site)) {
          sendCrew(crew, place);
        }
      }
      if (goal) {
        makeFromCopper(goal);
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
      total.stone += now().stone;
      total.folk += now().cities.reduce((sum, city) => sum + city.you, 0) / now().cities.length;
      total.priests += now().fac.priests.L;
      total.army += now().fac.army.L;
      total.homes += goodsOut("homes");
      total.men += weapons().men;
    }
    total.built += now().built.length + (now().site ? now().site.p / now().site.c : 0);
    total.came += now().goods
      ? Object.keys(copperGoods()).filter((key) =>
          ["mirror", "fetched", "beaten", "weighed", "school", "cheap"].includes(key),
        ).length
      : 0;
  }
  const each = (number) => +(number / total.seasons).toFixed(2);
  rows[name] = {
    gold: each(total.gold),
    stone: each(total.stone),
    people: each(total.folk),
    priests: each(total.priests),
    soldiers: each(total.army),
    "buildings in a reign": +(total.built / GAMES).toFixed(2),
    "in homes": each(total.homes),
    "hundreds armed": each(total.men),
    "scenes in a reign": +(total.came / GAMES).toFixed(1),
  };
}
console.table(rows);
