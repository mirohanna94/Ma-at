// Plays many games without a screen and counts how often wild animals attack and how many people die, with and without soldiers.
//   node tools/attacks-over-time.mjs [games]
// The same number of people is in the barracks all through a game: nobody, one hundred, or three hundred. An awake pharaoh
// sends soldiers to whatever gathers for as long as there are any, and the other one never looks.
const games = +process.argv[2] || 60;
let dice = 1;
Math.random = () => (dice = (dice * 16807) % 2147483647) / 2147483647;

const { newGame } = await import("../src/rules/new-game.js");
const { animalsPassMonth, animalsPassSeason, beastsNow, canSendSoldiers, driveOff, gatherings } =
  await import("../src/rules/animal-attacks.js");
const { headcount } = await import("../src/rules/work.js");
const stateModule = await import("../src/rules/state.js");

const SEASONS = 60; // twenty years
const table = {};
for (const [soldiers, awake] of [
  [0, false],
  [1, false],
  [1, true],
  [3, false],
  [3, true],
]) {
  const sum = { gathered: 0, "two at once": 0, "sent away": 0, "driven off": 0, attacks: 0, dead: 0 };
  let worst = 0;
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
      sum.gathered += gatherings().length;
      sum["two at once"] += gatherings().length > 1 ? 1 : 0;
      for (const gathering of awake ? [...gatherings()] : []) {
        if (canSendSoldiers()) {
          driveOff(gathering);
          sum["sent away"]++;
        }
      }
      for (let month = 0; month < 4; month++) {
        animalsPassMonth();
      }
      died += Math.round(before - headcount());
      sum["driven off"] += beastsNow().filter(({ met, months }) => met && months).length;
      sum.attacks += beastsNow().filter(({ alone }) => alone).length;
    }
    sum.dead += died;
    worst = Math.max(worst, died);
  }
  const averages = Object.entries(sum).map(([name, all]) => [name, +(all / games).toFixed(1)]);
  table[`${soldiers} hundred, ${awake ? "awake" : "asleep"}`] = { ...Object.fromEntries(averages), worst };
}
console.table(table);
