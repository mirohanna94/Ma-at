// Is it worth refining gold, or making weapons? Plays the same games with and without specialists.
// Run: node tools/metals-over-time.mjs [games] [seasons]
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
const { copperFound, weapons } = await import("../src/rules/metals.js");
const { armyStrength } = await import("../src/rules/battle.js");

const [MEMPHIS, THEBES, SAIS, EDFU] = [1, 4, 5, 7];
const crewOf = (city, nth = 0) => cityCrews().find((crew) => crew.city === city && crew.nth === nth);
const PLANS = {
  "one crew digs gold, nobody refines": { [SAIS]: "mine" },
  "the same, and Edfu refines": { [SAIS]: "mine", [EDFU]: "refine" },
  "the same, and beginners refine": { [SAIS]: "mine", [MEMPHIS]: "refine" },
  "two crews dig gold, nobody refines": { [SAIS]: "mine", [MEMPHIS]: "mine" },
  "the same, and Edfu refines ": { [SAIS]: "mine", [MEMPHIS]: "mine", [EDFU]: "refine" },
  "archers train, no copper": { [THEBES + "b"]: "barracks" },
  "archers train, copper, Edfu makes weapons": {
    [THEBES + "b"]: "barracks",
    [SAIS]: "copper",
    [EDFU]: "smithy",
  },
  "archers train, copper, beginners make weapons": {
    [THEBES + "b"]: "barracks",
    [SAIS]: "copper",
    [MEMPHIS]: "smithy",
  },
};
const rows = {};
for (const [name, plan] of Object.entries(PLANS)) {
  const total = {
    games: 0,
    seasons: 0,
    gold: 0,
    strength: 0,
    armed: 0,
    withArms: 0,
    armyWithArms: 0,
    spare: 0,
    copperAt: 0,
    found: 0,
  };
  for (let game = 1; game <= GAMES; game++) {
    dice = game * 7919;
    newGame();
    beginTowns();
    now().gold = 0;
    let made = 0;
    let known = false;
    for (let season = 0; season < SEASONS; season++) {
      if (answerScenes()) {
        break;
      }
      if (copperFound() && !known) {
        known = true;
        total.found++;
        total.copperAt += season;
      }
      for (const [key, place] of Object.entries(plan)) {
        const crew = crewOf(parseInt(key), key.endsWith("b") ? 1 : 0);
        if (
          crew &&
          crewsAtHome().includes(crew) &&
          (copperFound() || !["copper", "smithy"].includes(place))
        ) {
          sendCrew(crew, place);
        }
      }
      now().grain = Math.max(now().grain, 60); // hunger is another question
      total.spare += spareGrain();
      for (let month = 0; month < 4; month++) {
        mattersPassMonth();
        now().aud = Math.max(0, now().aud - 1);
        if (answerScenes()) {
          break;
        }
      }
      const paid = now().gold;
      if (process.env.CHECK && Number.isNaN(paid)) {
        console.log(name, game, season, now().log.slice(0, 5));
        process.exit();
      }
      passSeason();
      made += now().gold - paid;
      total.seasons++;
      total.strength += armyStrength();
      total.armed += weapons().men;
      if (weapons().men >= 1) {
        total.withArms++;
        total.armyWithArms += armyStrength();
      }
    }
    total.games++;
    total.gold += made;
  }
  const each = (number) => +(number / total.seasons).toFixed(2);
  rows[name] = {
    "gold a season": each(total.gold),
    "army of 5": each(total.strength),
    "army once it has weapons": +(total.armyWithArms / (total.withArms || 1)).toFixed(2),
    "hundreds armed": each(total.armed),
    "spare grain": each(total.spare),
    "copper known in": `${total.found} of ${total.games}, season ${(total.copperAt / (total.found || 1)).toFixed(1)}`,
  };
}
console.table(rows);
