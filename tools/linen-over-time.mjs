// Is weaving worth it? Plays the same games with nobody weaving, and with Sais weaving for each purpose.
// Run: node tools/linen-over-time.mjs [games] [seasons]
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
const { sendLinenTo } = await import("../src/rules/linen.js");

const SAIS = 5;
const MEMPHIS = 1;
const crewOf = (city) => cityCrews().find((crew) => crew.city === city && crew.nth === 0);
const PLANS = {
  "nobody weaves": [null],
  "Sais, for the palace": [SAIS, "palace"],
  "Sais, sold abroad": [SAIS, "abroad"],
  "Sais, for the dead": [SAIS, "dead"],
  "beginners, sold abroad": [MEMPHIS, "abroad"],
};
const rows = {};
for (const [name, [maker, goal]] of Object.entries(PLANS)) {
  const total = { seasons: 0, gold: 0, grain: 0, folk: 0, linen: 0, cedar: 0, hungry: 0, spare: 0 };
  for (let game = 1; game <= GAMES; game++) {
    dice = game * 7919;
    newGame();
    beginTowns();
    for (let season = 0; season < SEASONS; season++) {
      if (answerScenes()) {
        break;
      }
      // Whatever a random answer sent, this plan decides who weaves, and who for.
      for (const crew of cityCrews()) {
        if (crew.place === "looms" && crew.city !== maker) {
          sendCrew(crew, null);
        }
      }
      followOrdersFrom("vizier");
      const crew = maker !== null && crewOf(maker);
      if (crew && crewsAtHome().includes(crew)) {
        sendCrew(crew, "looms");
      }
      if (goal) {
        sendLinenTo(goal);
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
      total.spare += spareGrain();
      total.folk += now().cities.reduce((sum, city) => sum + city.you, 0) / now().cities.length;
      total.linen += now().linen || 0;
      total.cedar += now().cedar || 0;
      total.hungry += now().grain <= 0 ? 1 : 0;
    }
  }
  const each = (number) => +(number / total.seasons).toFixed(2);
  rows[name] = {
    "gold in store": each(total.gold),
    "grain in store": each(total.grain),
    "linen in store": each(total.linen),
    "cedar in store": each(total.cedar),
    "how people feel": each(total.folk),
    "empty stores": each(total.hungry),
  };
}
console.table(rows);
