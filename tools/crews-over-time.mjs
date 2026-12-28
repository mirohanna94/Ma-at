// Plays 200 games without a screen and shows how skilled the quarry and building crews become.
//   node tools/crews-over-time.mjs
// Every season a random adviser decides who works where, and every scene is answered at random. So this shows what
// happens to a pharaoh who doesn't look after their crews.
let dice = 1;
Math.random = () => (dice = (dice * 16807) % 2147483647) / 2147483647;

const { newGame } = await import("../src/rules/new-game.js");
const { passSeason } = await import("../src/rules/season.js");
const { followAdvice } = await import("../src/rules/advisers.js");
const { crewLevel } = await import("../src/rules/crews.js");
const stateModule = await import("../src/rules/state.js");
const now = () => stateModule.state;

const pick = (list) => list[Math.floor(Math.random() * list.length)];
const allowed = (list) => list.filter((item) => !item.ok || item.ok());

function answerScenes() {
  for (let count = 0; now().q.length && count < 400; count++) {
    let scene = now().q.shift();
    if (scene.kind === "end") {
      return true;
    }
    if (scene.kind === "battle") {
      scene.done(Math.random() < 0.6);
    } else if (scene.kind === "place") {
      const sites = allowed(scene.list);
      if (sites.length) {
        scene.pick(pick(sites).id);
      }
    } else {
      while (scene && scene.opts) {
        scene = pick(allowed(scene.opts)).f();
      }
    }
  }
  return false;
}

const rows = {};
for (let game = 1; game <= 200; game++) {
  dice = game * 7919;
  newGame();
  let over = answerScenes();
  for (let season = 1; season <= 18 && !over; season++) {
    followAdvice(pick(["vizier", "governor", "priest", "general"]));
    now().advice = null;
    passSeason();
    over = answerScenes();
    if (season % 6 === 0) {
      for (const place of ["quarry", "site"]) {
        const name = `${place}, season ${season}`;
        rows[name] = rows[name] || { beginners: 0, practiced: 0, skilled: 0, elite: 0 };
        rows[name][["beginners", "practiced", "skilled", "elite"][crewLevel(place)]]++;
      }
    }
  }
}
console.table(rows);
