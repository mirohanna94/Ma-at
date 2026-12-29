// Plays many games without a screen and counts how often wild animals attack and how many people die, with and without soldiers.
//   node tools/attacks-over-time.mjs [games]
// The same number of people is in the barracks all through a game: nobody, one hundred, or three hundred.
const games = +process.argv[2] || 60;
let dice = 1;
Math.random = () => (dice = (dice * 16807) % 2147483647) / 2147483647;

const { newGame } = await import("../src/rules/new-game.js");
const { animalsPassSeason, beastsNow } = await import("../src/rules/animal-attacks.js");
const { headcount } = await import("../src/rules/work.js");
const stateModule = await import("../src/rules/state.js");

const SEASONS = 60; // twenty years
const table = {};
for (const soldiers of [0, 1, 3]) {
  const sum = { attacks: 0, "driven off": 0, dead: 0, "worst game": 0, "help asked": 0 };
  for (let game = 1; game <= games; game++) {
    dice = game * 7919;
    newGame();
    const { state } = stateModule;
    state.at.barracks = soldiers;
    let died = 0;
    for (let season = 0; season < SEASONS; season++) {
      Object.assign(state, { turn: state.turn + 1, season: (state.season + 1) % 3, q: [] });
      const before = headcount();
      animalsPassSeason();
      died += Math.round((before - headcount()) * 100) / 100;
      const now = beastsNow();
      sum.attacks += now ? 1 : 0;
      sum["driven off"] += now?.met ? 1 : 0;
      sum["help asked"] += state.q.length;
    }
    sum.dead += died;
    sum["worst game"] = Math.max(sum["worst game"], died);
  }
  table[`${soldiers} hundred soldiers`] = Object.fromEntries(
    Object.entries(sum).map(([name, all]) => [name, name === "worst game" ? all : +(all / games).toFixed(1)]),
  );
}
console.table(table);
