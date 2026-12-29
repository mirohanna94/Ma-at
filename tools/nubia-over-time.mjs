// node tools/nubia-over-time.mjs   What becomes of Nubia under different governors, over 300 tries of 20 years each.
let dice = 1;
Math.random = () => (dice = (dice * 16807) % 2147483647) / 2147483647;
const { newGame } = await import("../src/rules/new-game.js");
const { nubia, nubiaPassesSeason } = await import("../src/lands/nubia.js");
const { rollNature } = await import("../src/rules/sliders.js");
const { state } = await import("../src/rules/state.js");
const now = () => state;

for (const gods of ["theirs", "ours", "torn"]) {
  const tally = { kept: 0, revolt: 0, cold: 0, gold: 0, years: 0 };
  for (let run = 0; run < 300; run++) {
    dice = run * 7919 + 13;
    newGame();
    const game = (await import("../src/rules/state.js")).state;
    Object.assign(game, { turn: 20, grain: 500 });
    const land = nubia();
    land.met = 1;
    land.gods = gods;
    land.under = {
      gov: { ...rollNature(), n: "Baki", from: "Thebes", look: {} },
      since: game.turn,
      unrest: gods === "torn" ? 52 : gods === "ours" ? 40 : 30,
      kept: 0,
    };
    const before = game.gold;
    let end = "kept";
    for (let season = 0; season < 60; season++) {
      game.season = season % 3;
      game.turn++;
      const news = nubiaPassesSeason();
      if (news?.kind === "revolt") {
        end = "revolt";
        tally.years += season / 3;
        break;
      }
      if (news?.kind === "cold") {
        end = "cold";
        tally.years += season / 3;
        break;
      }
    }
    tally[end]++;
    tally.gold += game.gold - before;
  }
  console.log(
    `gods ${gods}: still held after 20 years ${tally.kept}/300, rose ${tally.revolt}, governor kept it ${tally.cold}, gold per try ${(tally.gold / 300).toFixed(1)}, lost after ${(tally.years / Math.max(1, tally.revolt + tally.cold)).toFixed(1)} years on average`,
  );
}
void now;
