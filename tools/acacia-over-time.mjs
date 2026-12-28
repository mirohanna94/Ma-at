// Is acacia worth it, and how fast do the woods go? Plays the same games with nobody cutting, and with each way of cutting.
// Run: node tools/acacia-over-time.mjs [games] [seasons]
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
const { changeCrews, sendCrew } = await import("../src/rules/orders.js");
const { cutTheWoods, feedTheFurnaces, wildGrown } = await import("../src/rules/acacia.js");

const HERAKLEOPOLIS = 2;
const MEMPHIS = 1;
const crewOf = (city) => cityCrews().find((crew) => crew.city === city && crew.nth === 0);
// Who cuts, how, and whether the goldsmiths of Memphis burn it. In every plan two crews dig gold and Memphis refines it.
const PLANS = {
  "nobody cuts": [null, "all", false],
  "cut it all": [HERAKLEOPOLIS, "all", false],
  "cut it all, and burn it": [HERAKLEOPOLIS, "all", true],
  "cut a few, and burn them": [HERAKLEOPOLIS, "few", true],
  "only plant": [HERAKLEOPOLIS, "plant", false],
};
const rows = {};
for (const [name, [maker, how, burns]] of Object.entries(PLANS)) {
  const total = { seasons: 0, gold: 0, grain: 0, folk: 0, acacia: 0, trees: 0, hungry: 0 };
  for (let game = 1; game <= GAMES; game++) {
    dice = game * 7919;
    newGame();
    beginTowns();
    for (let season = 0; season < SEASONS; season++) {
      if (answerScenes()) {
        break;
      }
      // Whatever a random answer sent, this plan decides who cuts, and how.
      for (const crew of cityCrews()) {
        if (crew.place === "wood" && crew.city !== maker) {
          sendCrew(crew, null);
        }
      }
      followOrdersFrom("vizier");
      changeCrews("mine", 2);
      const crew = maker !== null && crewOf(maker);
      if (crew && crewsAtHome().includes(crew)) {
        sendCrew(crew, "wood");
      }
      const smiths = cityCrews().find((one) => one.city === MEMPHIS && one.nth === 0);
      if (smiths && crewsAtHome().includes(smiths)) {
        sendCrew(smiths, "refine");
      }
      if (maker !== null) {
        cutTheWoods(how);
        feedTheFurnaces(burns);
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
      total.grain += now().grain;
      total.folk += now().cities.reduce((sum, city) => sum + city.you, 0) / now().cities.length;
      total.acacia += now().acacia || 0;
      total.trees += wildGrown(HERAKLEOPOLIS);
      total.hungry += now().grain <= 0 ? 1 : 0;
    }
  }
  const each = (number) => +(number / total.seasons).toFixed(2);
  rows[name] = {
    "gold in store": each(total.gold),
    "grain in store": each(total.grain),
    "acacia in store": each(total.acacia),
    "trees left": each(total.trees),
    "how people feel": each(total.folk),
    "empty stores": each(total.hungry),
  };
}
console.table(rows);
