// Plays many games without a screen and shows how the pharaoh's stable grows, and how many can ride.
//   node tools/horses-over-time.mjs [games]
// The first four horses are always bought, young ones are always taught slowly, and scouts go out as soon as there are any.
// A random adviser decides who works where, but some people are kept in the barracks: nobody, or two hundred.
// Random advisers often let Egypt go hungry, so the last games have a pharaoh who farms well: there are always 60 grain.
const games = +process.argv[2] || 40;
let dice = 1;
Math.random = () => (dice = (dice * 16807) % 2147483647) / 2147483647;

const { newGame } = await import("../src/rules/new-game.js");
const { passSeason } = await import("../src/rules/season.js");
const { followAdvice } = await import("../src/rules/advisers.js");
const { stable, ridersReady } = await import("../src/horses/horses.js");
const { fitWorkers } = await import("../src/rules/work.js");
const { OFFER, YOUNG, DUTIES, HUNGER } = await import("../src/horses/text.js");
const stateModule = await import("../src/rules/state.js");

const pick = (list) => list[Math.floor(Math.random() * list.length)];
const WANTED = [OFFER.buy.t, YOUNG.slow.t, DUTIES.scout.t, HUNGER.share.t];
const asked = { hunger: 0 };

function answerScenes(state) {
  for (let i = 0; state.q.length && i < 60; i++) {
    let scene = state.q.shift();
    if (scene.text === undefined || scene.kind) {
      continue;
    }
    for (let step = 0; scene?.opts && step < 12; step++) {
      const open = scene.opts.filter((option) => !option.ok || option.ok());
      if (!open.length) {
        break;
      }
      asked.hunger += open.some(({ t }) => t === HUNGER.share.t) ? 1 : 0;
      scene = (open.find(({ t }) => WANTED.includes(t)) ?? pick(open)).f();
    }
  }
}

const table = {};
for (const [soldiers, least] of [
  [0, 0],
  [2, 0],
  [2, 60],
]) {
  const name = `${soldiers} hundred soldiers${least ? ", good farming" : ""}`;
  const years = {};
  asked.hunger = 0;
  for (let game = 1; game <= games; game++) {
    dice = game * 7919;
    newGame();
    for (let season = 1; season <= 60 && !stateModule.state.over; season++) {
      const { state } = stateModule;
      state.king.left = 30;
      answerScenes(state);
      followAdvice(pick(["vizier", "governor", "priest"]));
      state.at.barracks = soldiers;
      fitWorkers();
      state.grain = Math.max(state.grain, least);
      passSeason();
      if (season % 15 === 0) {
        const row = (years[`year ${season / 3}`] ??= { horses: 0, riders: 0, games: 0 });
        row.games++;
        row.horses += stable().herd + stable().young;
        row.riders += ridersReady();
      }
    }
  }
  for (const year in years) {
    const { horses, riders, games: played } = years[year];
    table[`${name}, ${year}`] = {
      horses: +(horses / played).toFixed(1),
      riders: +(riders / played).toFixed(1),
    };
  }
  console.log(`${name}: hunger asked ${(asked.hunger / games).toFixed(1)} times a game`);
}
console.table(table);
