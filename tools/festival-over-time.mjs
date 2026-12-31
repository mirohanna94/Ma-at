// Is the winemakers' guild worth having, and what does a festival of drunkenness do? Plays the same games in each way, with
// Bubastis in the vineyard.
// Run: node tools/festival-over-time.mjs [games] [seasons]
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

const { ASKS_YOU } = await import("../src/festival/text.js");
const { lastFestival } = await import("../src/festival/held.js");
const { makeGuildOf } = await import("../src/guilds/guilds.js");
const openings = ["first", "angry", "again", "yours"].map((kind) =>
  ASKS_YOU[kind].split("{")[0].slice(0, 40),
);
const isTheirs = (scene) => openings.some((words) => scene.text?.startsWith(words));

// Answers everything that is waiting, at random, except when the winemakers ask. Returns true when the reign is over.
function answerScenes(festival) {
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
    if (isTheirs(scene)) {
      const places = scene.opts.slice(0, -1);
      const wanted = { one: places[0], everywhere: places.at(-1) }[festival];
      scene = wanted && allowed([wanted]).length ? wanted.f() : scene.opts.at(-1).f();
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
const { sendWineTo } = await import("../src/rules/wine.js");

const BUBASTIS = 0;
const crewOf = (city) => cityCrews().find((crew) => crew.city === city && crew.nth === 0);
const PLANS = {
  "no vineyard": {},
  "a vineyard, no guild": { vines: 1 },
  "a guild, no festival": { vines: 1, guild: 1 },
  "a festival in one city": { vines: 1, guild: 1, festival: "one" },
  "a guild, wine kept": { vines: 1, guild: 1, goal: "cellar" },
  "a festival everywhere": { vines: 1, guild: 1, festival: "everywhere", goal: "cellar" },
};
const rows = {};
for (const [name, { vines, guild, festival, goal = "abroad" }] of Object.entries(PLANS)) {
  const total = { seasons: 0, gold: 0, grain: 0, folk: 0, you: 0, low: 0, wine: 0, held: 0, last: 0 };
  for (let game = 1; game <= GAMES; game++) {
    dice = game * 7919;
    newGame();
    beginTowns();
    if (guild) {
      makeGuildOf(crewOf(BUBASTIS), "winemakers");
    }
    let seen = null;
    for (let season = 0; season < SEASONS; season++) {
      if (answerScenes(festival)) {
        break;
      }
      // Whatever a random answer sent, this plan decides who works in the vineyard.
      const sendHome = () =>
        cityCrews()
          .filter(({ place }) => place === "vines")
          .forEach((crew) => sendCrew(crew, null));
      sendHome();
      followOrdersFrom("vizier");
      sendHome();
      const crew = vines && crewOf(BUBASTIS);
      if (crew && crewsAtHome().includes(crew)) {
        sendCrew(crew, "vines");
      }
      if (vines) {
        sendWineTo(goal);
      }
      for (let month = 0; month < 4; month++) {
        mattersPassMonth();
        now().aud = Math.max(0, now().aud - 1);
        if (answerScenes(festival)) {
          break;
        }
      }
      const held = lastFestival()?.turn ?? null;
      if (held !== seen) {
        total.held++;
        seen = held;
      }
      passSeason();
      const standing = now().cities.filter((city) => !city.dead && !city.held);
      const mean = (field) => standing.reduce((sum, city) => sum + city[field], 0) / (standing.length || 1);
      total.seasons++;
      total.gold += now().gold;
      total.grain += now().grain;
      total.wine += now().wine;
      total.folk += mean("folk");
      total.you += mean("you");
      total.low += standing.filter((city) => city.folk < 40).length;
    }
  }
  const each = (number) => +(number / total.seasons).toFixed(1);
  rows[name] = {
    "seasons a reign": +(total.seasons / GAMES).toFixed(1),
    festivals: +(total.held / GAMES).toFixed(1),
    gold: each(total.gold),
    grain: each(total.grain),
    wine: each(total.wine),
    "how content": each(total.folk),
    "how they feel about you": each(total.you),
    "angry cities": each(total.low),
  };
}
console.table(rows);
