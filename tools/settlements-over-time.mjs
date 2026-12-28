// Plays many games with the advisers' plans and prints how the small towns do, and how often they send somebody to court.
//   node tools/settlements-over-time.mjs [games] [seasons]
const [games = "40", seasons = "45"] = process.argv.slice(2);
let dice = 1;
Math.random = () => (dice = (dice * 16807) % 2147483647) / 2147483647;

const { newGame } = await import("../src/rules/new-game.js");
const { passSeason } = await import("../src/rules/season.js");
const { followAdvice } = await import("../src/rules/advisers.js");
const { claimsBeforeGods, finishReign, reignVerdict, succession } = await import("../src/rules/reign.js");
const { livingSettlements, settlements } = await import("../src/rules/settlements.js");
const game = await import("../src/rules/state.js");
const { SETTLEMENT_VISITS } = await import("../src/text/settlements.js");

const pick = (list) => list[Math.floor(Math.random() * list.length)];
const asked = Object.values(SETTLEMENT_VISITS).map((visit) => visit.text.split("{town}")[0]);
let visits = 0;
let played = 0;
let reigns = 0;

function answerEverything() {
  while (game.state.q.length) {
    let scene = game.state.q.shift();
    if (scene.kind === "end") {
      reigns++;
      const verdict = reignVerdict();
      claimsBeforeGods(verdict);
      finishReign(verdict, 1, true);
      if (game.state.over) {
        return false;
      }
      succession();
    } else if (scene.kind === "place") {
      scene.pick(pick(scene.list.filter((site) => !site.ok || site.ok())).id);
    } else if (scene.kind === "battle") {
      scene.done(true);
    } else {
      visits += asked.some((text) => scene.text?.startsWith(text)) ? 1 : 0;
      while (scene && scene.opts) {
        scene = pick(scene.opts.filter((option) => !option.ok || option.ok())).f();
      }
    }
  }
  return true;
}

const towns = [];
const people = [];
const firsts = [];
for (let seed = 1; seed <= Number(games); seed++) {
  dice = seed * 7919;
  newGame();
  followAdvice("vizier");
  let first = 0;
  for (let i = 1; i <= Number(seasons) && answerEverything(); i++) {
    passSeason();
    played++;
    followAdvice(["vizier", "priest", "general", "governor"][i % 4]);
    const living = livingSettlements();
    first ||= living.length ? i : 0;
    (towns[i] ??= []).push(living.length);
    (people[i] ??= []).push(living.reduce((sum, id) => sum + settlements()[id].size, 0));
  }
  firsts.push(first || Infinity);
}

const middle = (list) => [...list].sort((one, other) => one - other)[Math.floor(list.length / 2)];
console.log("First town appears in season", middle(firsts), "(earliest " + Math.min(...firsts) + ")");
for (let i = 3; i < towns.length; i += 6) {
  const [least, most] = [Math.min(...towns[i]), Math.max(...towns[i])];
  console.log(
    `Season ${i}: ${middle(towns[i])} towns (${least} to ${most}), ${Math.round(middle(people[i]))} houses in all`,
  );
}
console.log(`${visits} visits in ${played} seasons and ${reigns} reigns`);
