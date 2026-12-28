// How often people at court want something from the season's work, how often they're listened to, and what it does to
// what they think of the pharaoh, over whole games with random answers. Run: node tools/agendas-over-time.mjs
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
const { agendasNow } = await import("../src/rules/agendas.js");
const { cityCrews } = await import("../src/rules/city-crews.js");
const { crewPlacesNow, sendCrew, spareGrain } = await import("../src/rules/orders.js");
const { AGENDAS, STONES } = await import("../src/text/agendas.js");

// Gives one crew to everybody who asks, as long as there's grain for it.
function listenToEverybody() {
  for (const crew of cityCrews()) {
    sendCrew(crew, null);
  }
  for (const { agenda } of agendasNow()) {
    const place = AGENDAS[agenda].places.find((wanted) => crewPlacesNow().includes(wanted));
    const crew = cityCrews().find((free) => !free.place && !now().cities[free.city].held);
    if (place && crew && spareGrain() > 0) {
      sendCrew(crew, place);
    }
  }
}

const PLAYERS = {
  "listens to everybody": listenToEverybody,
  "follows the vizier": () => followOrdersFrom("vizier"),
  "follows the general": () => followOrdersFrom("general"),
  "sends nobody": () => cityCrews().forEach((crew) => sendCrew(crew, null)),
};

const rows = {};
for (const player in PLAYERS) {
  const total = { seasons: 0, asking: 0, listenedTo: 0, stopped: 0, allFour: 0, twoAtOne: 0 };
  const loyalty = {};
  for (let game = 1; game <= GAMES; game++) {
    dice = game * 7919;
    newGame();
    beginTowns();
    let over = answerScenes();
    for (let season = 0; season < SEASONS && !over; season++) {
      PLAYERS[player]();
      const agendas = agendasNow();
      const behind = STONES.map(({ n }) => agendas.filter(({ stone }) => stone === n).length);
      total.seasons++;
      total.asking += agendas.length;
      total.listenedTo += agendas.filter(({ crews }) => crews).length;
      total.allFour += behind.every(Boolean) ? 1 : 0;
      total.twoAtOne += behind.some((count) => count > 1) ? 1 : 0;
      total.stopped += agendas.filter(({ who, crews }) => !crews && now().unheeded?.[who] === 2).length;
      for (let month = 0; month < 4 && !over; month++) {
        mattersPassMonth();
        over = answerScenes();
      }
      if (!over) {
        passSeason();
        over = answerScenes();
      }
    }
    for (const faction in now().fac) {
      loyalty[faction] = (loyalty[faction] || 0) + now().fac[faction].L / GAMES;
    }
  }
  const { seasons } = total;
  const share = (count) => Number((count / seasons).toFixed(2));
  rows[player] = {
    "asking a season": share(total.asking),
    "listened to": share(total.listenedTo),
    "all four stones": share(total.allFour),
    "two at one stone": share(total.twoAtOne),
    "stopped asking, a game": Number((total.stopped / GAMES).toFixed(1)),
    ...Object.fromEntries(Object.entries(loyalty).map(([faction, love]) => [faction, Math.round(love)])),
  };
}
console.table(rows);
