// Plays many games without a screen to see what a gold rush is worth, and shows where the gold went.
//   node tools/gold-rush.mjs [games] [seasons]
// The player follows the vizier's plan, moves people to or from the gold mine, buys grain whenever the stores run
// empty and can pay, never brings miners home, and otherwise answers at random. The same dice are used every time,
// so two runs of the same code give the same numbers.
let dice = 1;
Math.random = () => (dice = (dice * 16807) % 2147483647) / 2147483647;

const { newGame } = await import("../src/rules/new-game.js");
const { passSeason } = await import("../src/rules/season.js");
const { mineDeaths, mineGold } = await import("../src/rules/mine.js");
const { handsAt, headcount } = await import("../src/rules/work.js");
const { followAdvice } = await import("../src/rules/advisers.js");
const stateModule = await import("../src/rules/state.js");
const now = () => stateModule.state;

const GAMES = Number(process.argv[2] || 300);
const SEASONS = Number(process.argv[3] || 12);
const HUNDREDS_AT_MINE = [0, 2, 4, 6, 10];

const pick = (list) => list[Math.floor(Math.random() * list.length)];
const allowed = (list) => list.filter((item) => !item.ok || item.ok());

// Answers everything that is waiting. Returns true when the game is over.
function answerScenes(ledger) {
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
      const options = allowed(scene.opts);
      const grainShips = options.find((option) => /Buy grain/.test(option.t));
      const stay = options.find((option) => /that’s where they have to be/.test(option.t));
      const option = grainShips || stay || pick(options);
      const before = now().gold;
      scene = option.f();
      const change = now().gold - before;
      if (option === grainShips) {
        ledger.grainShips += change;
      } else {
        ledger.scenes += change;
      }
    }
  }
  return false;
}

function sendToMine(hundreds) {
  const at = now().at;
  while (at.mine > hundreds) {
    at.mine--;
    at.canals++;
  }
  const takeFrom =
    now().season === 0
      ? ["canals", "quarry", "barracks", "site", "ovens", "old", "delta"]
      : ["canals", "quarry", "site", "barracks", "old", "ovens", "vines", "thebes", "middle", "delta"];
  for (const place of takeFrom) {
    while (at.mine < hundreds && at[place] > 0) {
      at[place]--;
      at.mine++;
    }
  }
}

const rows = {};
for (const hundreds of HUNDREDS_AT_MINE) {
  const total = {
    start: 0,
    mined: 0,
    grainShips: 0,
    scenes: 0,
    other: 0,
    end: 0,
    died: 0,
    people: 0,
    opinion: 0,
    over: 0,
  };
  for (let game = 1; game <= GAMES; game++) {
    dice = game * 7919;
    newGame();
    let over = answerScenes(total);
    total.start += now().gold;
    for (let season = 0; season < SEASONS && !over; season++) {
      followAdvice("vizier");
      now().advice = null;
      sendToMine(hundreds);
      const mined = mineGold(handsAt("mine"));
      total.died += mineDeaths(now().at.mine);
      const before = now().gold;
      passSeason();
      total.mined += mined;
      total.other += now().gold - before - mined;
      over = answerScenes(total);
    }
    total.end += now().gold;
    total.people += headcount();
    const cities = now().cities;
    total.opinion += cities.reduce((sum, city) => sum + city.you, 0) / cities.length; // 0 hates the pharaoh, 100 loves
    total.over += over ? 100 : 0; // a percentage once averaged
  }
  rows[hundreds * 100 + " at the mine"] = Object.fromEntries(
    Object.entries(total).map(([name, sum]) => [name, Number((sum / GAMES).toFixed(1))]),
  );
}
console.table(rows);
