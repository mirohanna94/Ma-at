// How long does a temple take now that boats fetch its stone, and how many boats go down doing it?
// Run: node tools/stone-over-time.mjs [games] [seasons]. The number of trips is TRIPS in src/rules/stone-boats.js.
let dice = 1;
Math.random = () => (dice = (dice * 16807) % 2147483647) / 2147483647;

const { newGame } = await import("../src/rules/new-game.js");
const { passSeason } = await import("../src/rules/season.js");
const { beginTowns } = await import("../src/rules/towns.js");
const { mattersPassMonth } = await import("../src/matters/matters.js");
const { cityCrews, crewsAtHome } = await import("../src/rules/city-crews.js");
const { sendCrew } = await import("../src/rules/orders.js");
const { fleet } = await import("../src/rules/boats.js");
const { waitingAtQuarry } = await import("../src/rules/stone-boats.js");
const { SITES } = await import("../src/map/sites.js");
const stateModule = await import("../src/rules/state.js");
const now = () => stateModule.state;

const GAMES = Number(process.argv[2] || 150);
const SEASONS = Number(process.argv[3] || 24);
const MOST_WAITING = 8;
const pick = (list) => list[Math.floor(Math.random() * list.length)];
const allowed = (list) => list.filter((item) => !item.ok || item.ok());

// Answers everything that is waiting, at random. Returns true when the reign is over. What to build is decided below.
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
    if (["place", "build"].includes(scene.kind)) {
      continue;
    }
    while (scene && scene.opts) {
      scene = pick(allowed(scene.opts)).f();
    }
  }
  return false;
}

const WAYS = {
  "one boat, never replaced": { boats: 1, copper: false },
  "one boat, a new one for each lost": { boats: 1, replaced: true, copper: false },
  "one boat that also carries copper": { boats: 1, replaced: true, copper: true },
  "two boats": { boats: 2, replaced: true, copper: false },
  "no boat": { boats: 0, copper: false },
};
const TEMPLE = { c: 19 };
const site = SITES.find(({ id }) => id === "thebes") || SITES[0];

const rows = {};
for (const [name, way] of Object.entries(WAYS)) {
  const took = [];
  let [seasons, games, sunk, forStone, idle, begun] = [0, 0, 0, 0, 0, 0];
  for (let game = 1; game <= GAMES; game++) {
    dice = game * 7919;
    newGame();
    beginTowns();
    fleet().boats = fleet().boats.slice(0, way.boats);
    while (fleet().boats.length < way.boats) {
      fleet().boats.push({ id: ++fleet().id, n: "Another", built: now().turn });
    }
    let started = null;
    for (let season = 0; season < SEASONS; season++) {
      if (answerScenes()) {
        break;
      }
      if (!now().site) {
        if (started !== null) {
          took.push(season - started);
        }
        now().site = { type: "temple", at: site.id, p: 0, ...TEMPLE };
        started = season;
        begun++;
      }
      // Two crews build and one cuts, unless a lot of stone is waiting already.
      const jobs = { 1: "site", 4: "site", 6: waitingAtQuarry() < MOST_WAITING ? "quarry" : null };
      for (const [city, place] of Object.entries(jobs)) {
        const crew = cityCrews().find((one) => one.city === +city && one.nth === 0);
        if (place && crewsAtHome().includes(crew)) {
          sendCrew(crew, place);
        }
      }
      if (way.copper) {
        const { sendLoad } = await import("../src/rules/metals.js");
        if (!now().metals?.loads.length) {
          sendLoad("copper", 2, 7);
        }
      }
      now().grain = Math.max(now().grain, 60); // hunger is another question
      const missing = way.boats - fleet().boats.length;
      if (way.replaced && missing > 0 && !fleet().building) {
        fleet().building = now().turn + 1; // the cedar was in store
      }
      idle += fleet().boats.length ? 0 : 1;
      const lost = () => {
        const { news } = fleet();
        if (news && !news.counted) {
          news.counted = 1;
          sunk++;
          forStone += news.thing === "stone" ? 1 : 0;
        }
      };
      for (let month = 0; month < 4; month++) {
        mattersPassMonth();
        lost();
        now().aud = Math.max(0, now().aud - 1);
        if (answerScenes()) {
          break;
        }
      }
      passSeason();
      lost();
      seasons++;
    }
    games++;
  }
  took.sort((one, other) => one - other);
  const at = (share) => took[Math.floor(took.length * share)] ?? "-";
  rows[name] = {
    "temples a reign": +(took.length / games).toFixed(2),
    "seasons each, middle": at(0.5),
    "quick tenth": at(0.1),
    "slow tenth": at(0.9),
    "boats lost a reign": +(sunk / games).toFixed(2),
    "with stone": +(forStone / games).toFixed(2),
    "seasons without a boat": `${Math.round((100 * idle) / seasons)}%`,
    "seasons a reign": +(seasons / games).toFixed(1),
  };
}
console.table(rows);
