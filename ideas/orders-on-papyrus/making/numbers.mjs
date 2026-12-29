// What every job costs and brings for up to three cities, worked out by the game's own rules for one sample season: with the
// guilds that a game begins with, and again as it could be two years later, when more cities have learned a trade.
// Run from the top of the repository: node ideas/orders-on-papyrus/making/numbers.mjs
import fs from "node:fs";
const rules = new URL("../../../src/", import.meta.url);
const from = (file) => import(new URL(file, rules));
let dice = 11;
Math.random = () => (dice = (dice * 16807) % 2147483647) / 2147483647;
const { newGame } = await from("rules/new-game.js");
const { beginTowns } = await from("rules/towns.js");
const orders = await from("rules/orders.js");
const { cityCrews, cityName, skillAt } = await from("rules/city-crews.js");
const { crewsEat } = await from("rules/work.js");
const { shopWillMake } = await from("rules/metals.js");
const { woodWork } = await from("rules/acacia.js");
const { papyrusMade } = await from("rules/papyrus.js");
const { linenMade } = await from("rules/linen.js");
const statues = await from("rules/statues.js");
const { inUnits, hundredsOfSacks } = await from("text/amounts.js");
const { guildOf, makeGuildOf } = await from("guilds/guilds.js");
const now = await from("rules/state.js");

const CITIES = ["Sais", "Bubastis", "Memphis", "Herakleopolis", "Hermopolis", "Abydos", "Thebes", "Edfu", "Elephantine"];
const JOBS = ["barracks", "smithy", "site", "quarry", "wood", "statues", "canals", "vines", "scrolls", "looms", "mine", "copper", "refine"];
newGame();
beginTowns();
const { state } = now;
state.q = [];
state.season = 1; // sowing, when every job brings something
state.site = { type: "temple", at: "karnak", p: 0, c: 19 };
state.metals = { id: 0, loads: [], store: {}, heap: 0, found: 1, arms: { men: 0, q: 0 } };
for (let city = 0; city < 9; city++) {
  state.metals.store[city] = { gold: 6, copper: 6 };
}
const crews = CITIES.map((name) => cityCrews().find((crew) => cityName(crew) === name && !crew.nth));
cityCrews().forEach((crew) => orders.sendCrew(crew, null));
const LATER = { Memphis: "smiths", Thebes: "artists", Sais: "weavers", Hermopolis: "papyrusmakers", Bubastis: "winemakers" };
const sum = (list) => list.reduce((all, one) => all + one, 0);
const thing = (amount, what) => (amount ? "+" + inUnits(`${Math.round(amount * 10) / 10} ${what}`) : "Nothing");

function brings(job, there) {
  if (job === "wood") return thing(sum(there.map((crew) => woodWork(crew).cut)), "acacia");
  if (job === "scrolls") return thing(sum(there.map(papyrusMade)), "papyrus");
  if (job === "looms") return thing(sum(there.map(linenMade)), "linen");
  if (job === "smithy") return `+weapons for ${Math.max(1, Math.round(shopWillMake(job)))}00 men`;
  if (job === "refine") return thing(shopWillMake(job), "gold");
  if (job === "statues") {
    const left = Math.min(...there.map((crew) => statues.seasonsLeft(crew, { what: statues.WHAT_TO_CARVE?.[0] ?? "statue", done: 0 })));
    return `${there.length > 1 ? there.length + " statues" : "A statue"} in ${left > 1 ? left + " seasons" : "a season"}`;
  }
  const { v, u, t } = orders.crewResult(job).result;
  if (job === "site") return orders.estimateText();
  if (job === "barracks") return `+${v}% training`;
  if (job === "canals") return `+${v}% flood walls`;
  return thing(v, u) + (t ? " " + t : "");
}
const workOut = () => JOBS.map((job) => {
  const cells = {};
  for (let mask = 1; mask < 512; mask++) {
    const there = crews.filter((_, city) => mask & (1 << city));
    if (there.length > 3) continue;
    there.forEach((crew) => orders.sendCrew(crew, job));
    const deaths = job === "mine" ? /About (\d+)/.exec(orders.crewResult(job).cost)?.[1] : null;
    cells[mask] = [+hundredsOfSacks(crewsEat()), brings(job, there), ...(deaths ? [`About ${deaths} will die of thirst`] : [])];
    there.forEach((crew) => orders.sendCrew(crew, null));
  }
  const best = crews.map((crew) => skillAt(crew, job));
  return { cells, best };
});
const times = [];
for (const teach of [{}, LATER]) {
  crews.forEach((crew, city) => teach[CITIES[city]] && makeGuildOf(crew, teach[CITIES[city]]));
  const table = workOut();
  times.push({
    guilds: crews.map((crew) => guildOf(crew)?.trade ?? null),
    spare: +hundredsOfSacks(orders.spareGrain()),
    brings: table.map((job) => job.cells),
    suits: table.map((job) => job.best),
  });
  table.forEach((job, i) => console.log(JOBS[i].padEnd(9), job.best.map((best) => best[0]).join(""), JSON.stringify([1, 2, 4, 16, 64, 128].map((mask) => job.cells[mask]))));
}
const out = `// Made by ../making/numbers.mjs from the game's own rules: now, and two years later. \`brings\` is by job, and then by which\n// cities are there (a bit for each one).\nconst TIMES = ${JSON.stringify(times)};\n`;
fs.writeFileSync(new URL("../draft/numbers.js", import.meta.url), out);
console.log(out.length, times.map((time) => [time.spare, time.guilds.join()]));
