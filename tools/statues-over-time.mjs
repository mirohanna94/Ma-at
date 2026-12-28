// Is carving worth it? Plays the same games with nobody carving, and with Abydos carving each kind of stone.
// Run: node tools/statues-over-time.mjs [games] [seasons]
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
const { sendCrew } = await import("../src/rules/orders.js");
const { carveNext } = await import("../src/rules/statues.js");

const ABYDOS = 6;
const crewOf = (city) => cityCrews().find((crew) => crew.city === city && crew.nth === 0);
const PLANS = {
  "nobody carves": [null],
  "statues of the pharaoh": [ABYDOS, "pharaoh"],
  sphinxes: [ABYDOS, "god"],
  "names of the dead": [ABYDOS, "names"],
};
const rows = {};
for (const [name, [maker, goal]] of Object.entries(PLANS)) {
  const total = { seasons: 0, gold: 0, grain: 0, folk: 0, stone: 0, priests: 0, army: 0, made: 0, fallen: 0 };
  for (let game = 1; game <= GAMES; game++) {
    dice = game * 7919;
    newGame();
    beginTowns();
    for (let season = 0; season < SEASONS; season++) {
      if (answerScenes()) {
        break;
      }
      // Whatever a random answer sent, this plan decides who carves, and what.
      for (const crew of cityCrews()) {
        if (crew.place === "statues" && crew.city !== maker) {
          sendCrew(crew, null);
        }
      }
      followOrdersFrom("vizier");
      const crew = maker !== null && crewOf(maker);
      if (crew && crewsAtHome().includes(crew)) {
        sendCrew(crew, "statues");
      }
      if (goal) {
        carveNext(goal);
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
      total.stone += now().stone;
      total.priests += now().fac.priests.L;
      total.army += (now().fac.army.L + now().fac.gov.L) / 2;
    }
    total.made += now().carving?.made.length || 0;
    const works = now().land.cities.flatMap((city) => city.works || []);
    total.fallen += works.filter((work) => work.given && work.fallen).length;
  }
  const each = (number) => +(number / total.seasons).toFixed(2);
  rows[name] = {
    "gold in store": each(total.gold),
    "grain in store": each(total.grain),
    "stone in store": each(total.stone),
    "how people feel": each(total.folk),
    "how soldiers and officials feel": each(total.army),
    "how the priests feel": each(total.priests),
    "finished in a reign": +(total.made / GAMES).toFixed(1),
    "pulled down": +(total.fallen / GAMES).toFixed(2),
  };
}
console.table(rows);
