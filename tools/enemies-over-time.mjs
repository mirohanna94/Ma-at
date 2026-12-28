// Plays many games without a screen and counts how often enemies march, how it ends, and how long peace lasts.
//   node tools/enemies-over-time.mjs [games] [careful]
// Every season a random adviser decides who works where. Scenes are answered at random, except that `careful` puts seven
// hundred in the barracks once an enemy has been seen. Battles are won as often as a sensible player wins on the senet
// board: about 55 in 100 when even, and 15 more or less for each point of strength.
const [games = 300, careful] = process.argv.slice(2);
let dice = 1;
Math.random = () => (dice = (dice * 16807) % 2147483647) / 2147483647;

const { newGame } = await import("../src/rules/new-game.js");
const { passSeason } = await import("../src/rules/season.js");
const { followAdvice } = await import("../src/rules/advisers.js");
const { claimsBeforeGods, finishReign, reignVerdict, succession } = await import("../src/rules/reign.js");
const { heldCity, marching } = await import("../src/invasion/enemies.js");
const { fitWorkers } = await import("../src/rules/work.js");
const stateModule = await import("../src/rules/state.js");
const now = () => stateModule.state;

const pick = (list) => list[Math.floor(Math.random() * list.length)];
const allowed = (list) => list.filter((item) => !item.ok || item.ok());
const count = (table, key, by = 1) => (table[key] = (table[key] || 0) + by);
const totals = {};
const endings = {};
const reasons = {};
const perGame = {};
const strength = {};

function answerScenes() {
  for (let i = 0; now().q.length && i < 400; i++) {
    let scene = now().q.shift();
    if (scene.kind === "battle") {
      const { me, foe, place } = scene.cfg;
      if (marching()) {
        count(strength, `ours ${me}, theirs ${foe}`);
      }
      const won = Math.random() < 0.55 + 0.15 * (me - foe);
      count(
        totals,
        place === "the palace"
          ? "attacks on the palace"
          : marching()
            ? won
              ? "battles won"
              : "battles lost"
            : "other battles",
      );
      scene.done(won);
    } else if (scene.kind === "place") {
      const sites = allowed(scene.list);
      if (sites.length) {
        scene.pick(pick(sites).id);
      }
    } else if (scene.kind === "end") {
      const verdict = reignVerdict();
      count(totals, "reigns");
      claimsBeforeGods(verdict);
      finishReign(verdict, 1, Math.random() < 0.5);
      if (now().over) {
        return;
      }
      succession();
    } else {
      while (scene && scene.opts) {
        scene = pick(allowed(scene.opts)).f();
      }
    }
  }
}

for (let game = 1; game <= games; game++) {
  dice = game * 7919;
  newGame();
  let last = 0;
  let over = 0;
  for (let season = 0; season < 600; season++) {
    answerScenes();
    if (now().over) {
      break;
    }
    followAdvice(pick(["vizier", "governor", "priest", "general"]));
    if (careful && marching()) {
      now().at.barracks = 7;
      fitWorkers();
    }
    passSeason();
    count(totals, "seasons");
    count(totals, "seasons with a city lost", heldCity() >= 0 ? 1 : 0);
    const invasion = now().invasion;
    if (invasion && invasion.id !== last) {
      last = invasion.id;
      count(totals, "marches");
      count(reasons, `${invasion.foe}, ${invasion.why}`);
      over = 0;
    }
    if (invasion && invasion.over && !over) {
      over = 1;
      count(endings, invasion.over);
    }
  }
  count(perGame, `${last} marches`);
}
console.table(totals);
console.table(endings);
console.table(reasons);
console.table(perGame);
console.table(strength);
