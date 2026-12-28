// Plays many games with the advisers' plans and random answers, and prints how far the desert comes to life beside how
// content the cities are. A second set of games has cities that a careful pharaoh has kept happy.
//   node tools/desert-over-time.mjs [games] [seasons]
const [games = "40", seasons = "30"] = process.argv.slice(2);
let dice = 1;
Math.random = () => (dice = (dice * 16807) % 2147483647) / 2147483647;

const { newGame } = await import("../src/rules/new-game.js");
const { passSeason } = await import("../src/rules/season.js");
const { followAdvice } = await import("../src/rules/advisers.js");
const { claimsBeforeGods, finishReign, reignVerdict, succession } = await import("../src/rules/reign.js");
const { desertMemory, MOST_DESERT } = await import("../src/rules/desert.js");
const game = await import("../src/rules/state.js");

const pick = (list) => list[Math.floor(Math.random() * list.length)];

function answerEverything() {
  while (game.state.q.length) {
    let scene = game.state.q.shift();
    if (scene.kind === "end") {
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
      while (scene && scene.opts) {
        scene = pick(scene.opts.filter((option) => !option.ok || option.ok())).f();
      }
    }
  }
  return true;
}

const middle = (list) => [...list].sort((one, other) => one - other)[Math.floor(list.length / 2)];
const contentNow = () =>
  game.state.cities.reduce((sum, city) => sum + (city.dead || city.held ? 0 : city.folk), 0) /
  game.state.cities.length;

function play(name, kindness) {
  const alive = [];
  const content = [];
  for (let seed = 1; seed <= Number(games); seed++) {
    dice = seed * 7919;
    newGame();
    followAdvice("vizier");
    for (let i = 1; i <= Number(seasons) && answerEverything(); i++) {
      for (const city of game.state.cities) {
        city.folk = Math.min(100, city.folk + kindness);
      }
      passSeason();
      followAdvice(["vizier", "priest", "general", "governor"][i % 4]);
      (alive[i] ??= []).push((desertMemory().alive / MOST_DESERT) * 100);
      (content[i] ??= []).push(contentNow());
    }
  }
  console.log(name);
  for (let i = 3; i < alive.length; i += 3) {
    const [least, most] = [Math.min(...alive[i]), Math.max(...alive[i])].map(Math.round);
    console.log(
      `  Season ${i}: ${Math.round(middle(alive[i]))}% of the desert lived in (${least} to ${most}), ` +
        `cities ${Math.round(middle(content[i]))} of 100 content`,
    );
  }
}
play("Random answers", 0);
play("Cities kept happy", 2);
