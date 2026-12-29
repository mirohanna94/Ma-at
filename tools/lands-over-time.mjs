// node tools/lands-over-time.mjs   What becomes of Libya and Canaan under different men and gods, 300 tries of 20 years.
let dice = 1;
Math.random = () => (dice = (dice * 16807) % 2147483647) / 2147483647;
const { newGame } = await import("../src/rules/new-game.js");
const { libya } = await import("../src/lands/libya.js");
const { canaan } = await import("../src/lands/canaan.js");
const { rollNature } = await import("../src/rules/sliders.js");
const stateModule = await import("../src/rules/state.js");

const START = { theirs: 30, ours: 38, torn: 50 };
for (const [name, store] of [
  ["libya", libya],
  ["canaan", canaan],
]) {
  for (const gods of ["theirs", "ours", "torn"]) {
    const tally = { kept: 0, lost: 0, years: 0 };
    for (let run = 0; run < 300; run++) {
      dice = run * 7919 + 13;
      newGame();
      const game = stateModule.state;
      Object.assign(game, { turn: 20, grain: 500 });
      const land = store();
      Object.assign(land, { met: 1, gods });
      land.under = {
        gov: { ...rollNature(), n: "Baki", from: "Thebes", look: {} },
        since: game.turn,
        unrest: START[gods],
        kept: 0,
      };
      const pass = (await import(`../src/lands/${name}.js`))[`${name}PassesSeason`];
      let season = 0;
      for (; season < 60 && store().under; season++) {
        game.season = season % 3;
        game.turn++;
        game.grain = 500;
        pass();
        // Nobody answers the letters in this trial: a governor who has gone cold is counted as lost.
        if (store().under?.cold) {
          delete store().under;
        }
        game.q.length = 0;
      }
      if (store().under) {
        tally.kept++;
      } else {
        tally.lost++;
        tally.years += season / 3;
      }
    }
    console.log(
      `${name}, gods ${gods}: held after 20 years ${tally.kept}/300, lost after ${(tally.years / Math.max(1, tally.lost)).toFixed(1)} years on average`,
    );
  }
}
