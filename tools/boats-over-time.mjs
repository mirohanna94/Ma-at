// How often do boats sink, and is a boat worth its cedar? Plays the same games with boats, with donkeys only, and buying
// cedar for a new boat whenever one is lost.
// Run: node tools/boats-over-time.mjs [games] [seasons]
let dice = 1;
Math.random = () => (dice = (dice * 16807) % 2147483647) / 2147483647;

const { newGame } = await import("../src/rules/new-game.js");
const { passSeason } = await import("../src/rules/season.js");
const { beginTowns } = await import("../src/rules/towns.js");
const { mattersPassMonth } = await import("../src/matters/matters.js");
const { cityCrews, crewsAtHome } = await import("../src/rules/city-crews.js");
const { sendCrew } = await import("../src/rules/orders.js");
const { copperFound, weapons } = await import("../src/rules/metals.js");
const { guildOf, makeGuildOf } = await import("../src/guilds/guilds.js");
const boats = await import("../src/rules/boats.js");
const stateModule = await import("../src/rules/state.js");
const now = () => stateModule.state;

const GAMES = Number(process.argv[2] || 300);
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

const [MEMPHIS, SAIS, EDFU] = [1, 5, 7];
const THEBES = 4;
const ORDERS = { [MEMPHIS]: "mine", [SAIS]: "copper", [EDFU]: "smithy", [THEBES]: "refine" };
// A guild that is looked after, at Bubastis.
function boatmenAtHome() {
  const crew = cityCrews().find(({ city }) => city === 0);
  if (guildOf(crew)?.trade !== "boatmen") {
    makeGuildOf(crew, "boatmen");
  }
}
const WAYS = {
  "boats, never replaced": () => {},
  "a new boat for each one lost, no boatmen": () => replaceThem(),
  "a new boat for each one lost, boatmen": () => {
    boatmenAtHome();
    replaceThem();
  },
  "donkeys only": () => (boats.fleet().boats = []),
};
function replaceThem() {
  if (boats.fleet().boats.length < 2 && !boats.fleet().building && !boats.fleet().yard) {
    if (boats.canBuild()) {
      boats.buildBoat();
    } else if (!now().caravan && (now().cedar || 0) < boats.boatTakes("cedar").cedar && now().gold >= 3) {
      now().gold -= 3;
      now().caravan = { k: "cedar", n: 4, t: 2 };
    } else if (!now().caravan && (now().linen || 0) < boats.boatTakes("cedar").linen && now().gold >= 3) {
      now().gold -= 3;
      now().caravan = { k: "linen", n: 3, t: 2 };
    }
  }
}

const rows = {};
for (const [name, way] of Object.entries(WAYS)) {
  const total = { seasons: 0, sunk: 0, games: 0, gold: 0, armed: 0, boats: 0, never: 0 };
  for (let game = 1; game <= GAMES; game++) {
    dice = game * 7919;
    newGame();
    beginTowns();
    now().gold = 0;
    let sunk = 0;
    for (let season = 0; season < SEASONS; season++) {
      if (answerScenes()) {
        break;
      }
      for (const [city, place] of Object.entries(ORDERS)) {
        const crew = cityCrews().find((one) => one.city === +city && one.nth === 0);
        const needsCopper = ["copper", "smithy"].includes(place);
        if (crewsAtHome().includes(crew) && (copperFound() || !needsCopper)) {
          sendCrew(crew, place);
        }
      }
      now().grain = Math.max(now().grain, 60); // hunger is another question
      way();
      for (let month = 0; month < 4; month++) {
        const before = boats.fleet().boats.length;
        mattersPassMonth();
        sunk += boats.fleet().boats.length < before ? 1 : 0;
        now().aud = Math.max(0, now().aud - 1);
        if (answerScenes()) {
          break;
        }
      }
      const paid = now().gold;
      passSeason();
      total.gold += now().gold - paid;
      total.armed += weapons().men;
      total.boats += boats.fleet().boats.length;
      total.seasons++;
    }
    total.games++;
    total.sunk += sunk;
    total.never += sunk ? 0 : 1;
  }
  const each = (number) => +(number / total.seasons).toFixed(2);
  rows[name] = {
    "seasons a reign": +(total.seasons / total.games).toFixed(1),
    "boats lost a reign": +(total.sunk / total.games).toFixed(2),
    "reigns that lost none": `${Math.round((100 * total.never) / total.games)}%`,
    "boats at a time": each(total.boats),
    "gold a season": each(total.gold),
    "hundreds armed": each(total.armed),
  };
}
console.table(rows);
