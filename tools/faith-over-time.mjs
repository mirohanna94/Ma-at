// Plays many whole games with random answers, and counts what happens to the cities' gods.
//   node tools/faith-over-time.mjs [how many games]
import { claimsBeforeGods, finishReign, reignVerdict, succession } from "../src/rules/reign.js";
import { followAdvice } from "../src/rules/advisers.js";
import { newGame } from "../src/rules/new-game.js";
import { passSeason } from "../src/rules/season.js";
import { state } from "../src/rules/state.js";

const games = +process.argv[2] || 200;
const count = {};
const add = (what, size = 1) => (count[what] = (count[what] || 0) + size);
const OPENINGS = [
  ["the broken statue", /stack anything on it|slept beside|heard about our loss/],
  ["a priest accused", /^I’ve come about .* the priest of/],
  ["a city asks", /^I have an odd thing to ask/],
  ["an heir finds the statue", /^There’s a statue at/],
];

function answerEverything() {
  while (state.q.length) {
    let scene = state.q.shift();
    if (scene.kind === "battle") {
      scene.done(Math.random() < 0.6);
      continue;
    }
    if (scene.kind === "place") {
      const sites = scene.list.filter((site) => !site.ok || site.ok());
      if (sites.length) {
        scene.pick(sites[Math.floor(Math.random() * sites.length)].id);
      }
      continue;
    }
    if (scene.kind === "end") {
      const verdict = reignVerdict();
      claimsBeforeGods(verdict);
      finishReign(verdict, 1, Math.random() < 0.5);
      add("reigns");
      if (state.over) {
        return;
      }
      succession();
      continue;
    }
    OPENINGS.filter(([, opening]) => opening.test(scene.text || "")).forEach(([name]) => add(name));
    while (scene && scene.opts) {
      const options = scene.opts.filter((option) => !option.ok || option.ok());
      scene = options[Math.floor(Math.random() * options.length)].f();
    }
  }
}

for (let game = 0; game < games; game++) {
  newGame();
  followAdvice("vizier");
  for (let season = 0; !state.over && season < 600; season++) {
    answerEverything();
    if (state.over) {
      break;
    }
    passSeason();
    followAdvice(["vizier", "priest", "general", "governor"][season % 4]);
    add("seasons");
  }
  const turned = state.faith.cities.filter((city, index) => city.god !== index).length;
  add("cities with another god at the end", turned);
  add("games where at least one city turned", turned ? 1 : 0);
  add("average contentment", state.cities.reduce((sum, city) => sum + city.folk, 0) / state.cities.length);
}
for (const [what, size] of Object.entries(count)) {
  console.log((size / games).toFixed(2).padStart(8) + "  " + what);
}
