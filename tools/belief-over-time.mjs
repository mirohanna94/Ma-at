// Plays many whole games with random answers, and counts what comes of the gods people really pray to.
//   node tools/belief-over-time.mjs [how many games]
import { claimsBeforeGods, finishReign, reignVerdict, succession } from "../src/rules/reign.js";
import { followAdvice } from "../src/rules/advisers.js";
import { newGame } from "../src/rules/new-game.js";
import { passSeason } from "../src/rules/season.js";
import { state } from "../src/rules/state.js";

const games = +process.argv[2] || 60;
const SEASONS = 60;
const count = {};
const add = (what, size = 1) => (count[what] = (count[what] || 0) + size);
const OPENINGS = [
  ["the commander hesitated", /count to sixty|counted to sixty/],
  ["the heir sings", /^I know a song that you don’t know/],
  ["two gods quarrel", /^I’ve come before it gets worse/],
  ["what came of a quarrel", /^You’ll want to hear about the feast|what kind of quiet|dyer’s yard behind/],
  ["a secret was kept or used", /^You never told anybody|^I’ve done everything that you’ve asked/],
  ["what the spymaster saw at night", /^I’ve been walking about at night|who has come out/],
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
  for (let season = 0; !state.over && season < SEASONS; season++) {
    answerEverything();
    if (state.over) {
      break;
    }
    passSeason();
    followAdvice(["vizier", "priest", "general", "governor"][season % 4]);
    add("seasons");
  }
  const { banned, wrong, cities } = state.belief;
  add("gods still banned at the end", Object.keys(banned).length);
  add("worst wrong done to a god", Math.max(0, ...Object.values(wrong)));
  add("cities close to a quarrel", cities.filter((city) => city.quarrel >= 30).length);
  add("cities where it is a street fight", cities.filter((city) => city.quarrel >= 90).length);
  add("average contentment", state.cities.reduce((sum, city) => sum + city.folk, 0) / state.cities.length);
}
for (const [what, size] of Object.entries(count)) {
  console.log((size / games).toFixed(2).padStart(8) + "  " + what);
}
