// Plays seasons with the advisers' plans and prints what stands on the land after each, to judge how fast it grows.
//   node tools/land-over-time.mjs [seasons] [seed] [file to keep the saved game in]
import { writeFileSync } from "node:fs";

const [seasons = "30", seed = "5", keep] = process.argv.slice(2);
let dice = Number(seed);
Math.random = () => (dice = (dice * 16807) % 2147483647) / 2147483647;

const { newGame } = await import("../src/rules/new-game.js");
const { passSeason } = await import("../src/rules/season.js");
const { followAdvice } = await import("../src/rules/advisers.js");
const { countFarms } = await import("../src/rules/land.js");
const { claimsBeforeGods, finishReign, reignVerdict, succession } = await import("../src/rules/reign.js");
const { savedGame } = await import("../src/rules/saving.js");
const game = await import("../src/rules/state.js");

const pick = (list) => list[Math.floor(Math.random() * list.length)];

function answerEverything() {
  while (game.state.q.length) {
    let scene = game.state.q.shift();
    if (scene.kind === "end") {
      console.log("The reign ends, and an heir takes over.");
      const verdict = reignVerdict();
      claimsBeforeGods(verdict);
      finishReign(verdict, 1, true);
      if (game.state.over) {
        return false;
      }
      succession();
      continue;
    }
    if (scene.kind === "place") {
      scene.pick(pick(scene.list.filter((site) => !site.ok || site.ok())).id);
    } else if (scene.kind === "battle") {
      scene.done(true);
    } else {
      while (scene && scene.opts) {
        scene = pick(scene.opts.filter((option) => !option.ok || option.ok())).f();
      }
    }
  }
  return true;
}

newGame();
followAdvice("vizier");
for (let i = 1; i <= Number(seasons) && answerEverything(); i++) {
  passSeason();
  const { state } = game;
  const { farms, villages } = countFarms();
  const houses = state.land.cities.map((city) => Math.round(city.size)).join(" ");
  console.log(
    `${i}. ${farms} farms, ${villages} villages, ${Math.floor(state.land.ditches)} ditches, city houses ${houses}. ` +
      (state.land.news[0]?.t ?? "Nothing new"),
  );
  followAdvice(["vizier", "priest", "general", "governor"][i % 4]);
}
if (keep && answerEverything()) {
  writeFileSync(keep, savedGame());
}
