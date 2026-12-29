// What every job costs and brings for up to three groups of people, worked out by the game's own rules for one sample season: now,
// and again as it could be two years later, when more cities have learned a trade.
// Run from the top of the repository: node ideas/orders-on-papyrus/making/numbers.mjs
import fs from "node:fs";
const rules = new URL("../../../src/", import.meta.url);
const from = (file) => import(new URL(file, rules));
let dice = 11;
Math.random = () => (dice = (dice * 16807) % 2147483647) / 2147483647;
const { newGame } = await from("rules/new-game.js");
const { beginTowns } = await from("rules/towns.js");
const orders = await from("rules/orders.js");
const { cityCrews, cityName, raiseCrew, skillAt } = await from("rules/city-crews.js");
const { crewsEat } = await from("rules/work.js");
const { shopWillMake } = await from("rules/metals.js");
const { woodWork } = await from("rules/acacia.js");
const { papyrusMade } = await from("rules/papyrus.js");
const { linenMade } = await from("rules/linen.js");
const statues = await from("rules/statues.js");
const { inUnits, hundredsOfSacks } = await from("text/amounts.js");
const { awayFrom, harvestOfCity } = await from("rules/city-crews.js");
const { areaOf, landPassSeason, rollLand } = await from("rules/city-land.js");
const { harvestByField } = await from("rules/work.js");
const { guildOf, makeGuildOf } = await from("guilds/guilds.js");
const now = await from("rules/state.js");

const CITIES = [
  "Sais",
  "Bubastis",
  "Memphis",
  "Herakleopolis",
  "Hermopolis",
  "Abydos",
  "Thebes",
  "Edfu",
  "Elephantine",
];
const JOBS = [
  "barracks",
  "smithy",
  "site",
  "quarry",
  "wood",
  "statues",
  "canals",
  "vines",
  "scrolls",
  "looms",
  "mine",
  "copper",
  "refine",
];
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
// The people of the sample game: more of them than a new game has, so that a city can have specialists and ordinary people.
// Each city's guilds now, and two years later. null is ordinary people.
const PEOPLE = {
  Sais: [
    [null, null],
    ["weavers", null],
  ],
  Bubastis: [
    [null, null],
    ["winemakers", null],
  ],
  Memphis: [
    ["builders", "builders", null],
    ["smiths", null, null],
  ],
  Herakleopolis: [
    [null, null],
    [null, null],
  ],
  Hermopolis: [[null], ["papyrusmakers"]],
  Abydos: [
    ["keepers", null],
    ["keepers", null],
  ],
  Thebes: [
    ["artists", "artists", null, null],
    ["artists", "artists", null, null],
  ],
  Edfu: [
    ["soldiers", "soldiers", "soldiers"],
    ["soldiers", "soldiers", "soldiers"],
  ],
  Elephantine: [[null], ["boatmen"]],
};
const crewsIn = (name) => cityCrews().filter((crew) => cityName(crew) === name);
const crews = CITIES.flatMap((name) => {
  while (crewsIn(name).length < PEOPLE[name][0].length) raiseCrew(crewsIn(name)[0].city);
  return crewsIn(name);
});
cityCrews().forEach((crew) => orders.sendCrew(crew, null));
const teach = (time) =>
  CITIES.forEach((name) =>
    crewsIn(name).forEach((crew, at) => {
      const trade = PEOPLE[name][time][at];
      const was = guildOf(crew);
      if (was && was.trade !== trade) {
        state.guilds.list = state.guilds.list.filter((guild) => guild !== was);
        delete crew.guild;
      }
      if (trade && was?.trade !== trade) makeGuildOf(crew, trade);
    }),
  );
const sum = (list) => list.reduce((all, one) => all + one, 0);
const thing = (amount, what) =>
  amount ? "+" + inUnits(`${Math.round(amount * 10) / 10} ${what}`) : "Nothing";

function brings(job, there) {
  if (job === "wood") return thing(sum(there.map((crew) => woodWork(crew).cut)), "acacia");
  if (job === "scrolls") return thing(sum(there.map(papyrusMade)), "papyrus");
  if (job === "looms") return thing(sum(there.map(linenMade)), "linen");
  if (job === "smithy") return `+weapons for ${Math.max(1, Math.round(shopWillMake(job)))}00 men`;
  if (job === "refine") return thing(shopWillMake(job), "gold");
  if (job === "statues") {
    const left = Math.min(
      ...there.map((crew) =>
        statues.seasonsLeft(crew, { what: statues.WHAT_TO_CARVE?.[0] ?? "statue", done: 0 }),
      ),
    );
    return `${there.length > 1 ? there.length + " statues" : "A statue"} in ${left > 1 ? left + " seasons" : "a season"}`;
  }
  const { v, u, t } = orders.crewResult(job).result;
  if (job === "site") return orders.estimateText();
  if (job === "barracks") return `+${v}% training`;
  if (job === "canals") return `+${v}% flood walls`;
  return thing(v, u) + (t ? " " + t : "");
}
// People of one city and one trade are alike, so the numbers are kept by kind of people. "0,0,3" is two groups of the first
// kind and one of the fourth.
const times = [];
for (const time of [0, 1]) {
  teach(time);
  const names = crews.map((crew) => `${cityName(crew)} ${guildOf(crew)?.trade ?? ""}`);
  const kinds = names.map((name) => [...new Set(names)].indexOf(name));
  const groups = new Map();
  const add = (there, next) => {
    if (there.length)
      groups.set(
        there
          .map((at) => kinds[at])
          .sort((a, b) => a - b)
          .join(),
        there,
      );
    for (let at = next; at < crews.length && there.length < 3; at++) add([...there, at], at + 1);
  };
  add([], 0);
  const table = JOBS.map((job) => {
    const cells = {};
    for (const [key, there] of groups) {
      const sent = there.map((at) => crews[at]);
      sent.forEach((crew) => orders.sendCrew(crew, job));
      const deaths = job === "mine" ? /About (\d+)/.exec(orders.crewResult(job).cost)?.[1] : null;
      cells[key] = [
        +hundredsOfSacks(crewsEat()),
        brings(job, sent),
        ...(deaths ? [`About ${deaths} will die of thirst`] : []),
      ];
      sent.forEach((crew) => orders.sendCrew(crew, null));
    }
    return { cells, best: crews.map((crew) => skillAt(crew, job)) };
  });
  times.push({
    guilds: crews.map((crew) => guildOf(crew)?.trade ?? null),
    kinds,
    spare: +hundredsOfSacks(orders.spareGrain()),
    brings: table.map((job) => job.cells),
    suits: table.map((job) => job.best),
  });
  console.log(new Set(names).size, "kinds of people,", groups.size, "ways to send them");
}
// The harvest of every city, with everybody at home and farming, in six new games, and again two years later under the orders that the
// draft begins with.
const STANDING = {
  Memphis: "site",
  Hermopolis: "canals",
  Thebes: "mine",
  Edfu: "barracks",
  Elephantine: "quarry",
};
state.flood = "fair";
const harvests = () => {
  crews.forEach((crew) => orders.sendCrew(crew, null));
  Object.assign(state, { season: 1 });
  orders.placeEveryone();
  const { delta, middle, thebes } = state.at;
  Object.assign(state, { season: 2, planted: { delta, middle, thebes } });
  const areas = harvestByField();
  return CITIES.map((_, at) => {
    const { city } = crews.find((crew) => cityName(crew) === CITIES[at]);
    // harvestOfCity takes off what isn't farmed now, twice: at sowing and at the harvest. The draft does that itself.
    const farmed = 1 - 0.4 * awayFrom(city);
    return Math.max(1, Math.round((harvestOfCity(city, areas[areaOf(city)]) / farmed) * 4));
  });
};
const lands = [];
for (let game = 0; game < 6; game++) {
  rollLand();
  const first = harvests();
  CITIES.forEach(
    (name) =>
      STANDING[name] &&
      orders.sendCrew(
        crewsIn(name).find((crew) => name === "Memphis" || name === "Edfu" || !guildOf(crew)) ??
          crewsIn(name)[0],
        STANDING[name],
      ),
  );
  for (let season = 0; season < 6; season++) landPassSeason(awayFrom);
  lands.push([first, harvests()]);
}
lands.push(...lands.splice(0, 3)); // the draft begins with a green Sais and a dry Edfu
console.log(lands.map((land) => land.join("  ")).join("\n"));
const out = `// Made by ../making/numbers.mjs from the game's own rules: now, and two years later. \`brings\` is by job, and then by the\n// kinds of people who are there. CREW_CITIES says which city each crew is from.\nconst CREW_CITIES = ${JSON.stringify(crews.map((crew) => CITIES.indexOf(cityName(crew))))};\nconst TIMES = ${JSON.stringify(times)};\n// What each city would bring in at the harvest, in hundreds of sacks, in six games: now, and two years later.\nconst LANDS = ${JSON.stringify(lands)};\n`;
fs.writeFileSync(new URL("../draft/numbers.js", import.meta.url), out);
console.log(
  out.length,
  times.map((time) => [time.spare, time.guilds.join()]),
);
