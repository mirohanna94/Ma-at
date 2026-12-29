// How long do a temple and a pyramid take with builders, artisans, both or neither, and what are they worth in the end?
// Run: node tools/great-works-over-time.mjs
let dice = 1;
Math.random = () => (dice = (dice * 16807) % 2147483647) / 2147483647;

const { newGame } = await import("../src/rules/new-game.js");
const { beginTowns } = await import("../src/rules/towns.js");
const { cityCrews } = await import("../src/rules/city-crews.js");
const { sendCrew } = await import("../src/rules/orders.js");
const { passSeason } = await import("../src/rules/season.js");
const { makeGuildOf } = await import("../src/guilds/guilds.js");
const { isBare } = await import("../src/guilds/great-works.js");
const { BUILDINGS } = await import("../src/text/places.js");
const stateModule = await import("../src/rules/state.js");

const [MEMPHIS, HERMOPOLIS, THEBES] = [1, 3, 4];
const PLENTY = { stone: 200, grain: 200, gold: 50, linen: 40 };

function build(type, builders, artisans, hands) {
  newGame();
  beginTowns();
  const crewFrom = (city) => cityCrews().find((crew) => crew.city === city);
  const { state } = stateModule;
  Object.assign(state, PLENTY, { season: 1, built: [] });
  state.site = { type, p: 0, c: BUILDINGS[type].c ?? 12, at: "sphinx" };
  if (!builders) {
    state.guilds.list = state.guilds.list.filter(({ trade }) => trade !== "builders");
    delete crewFrom(MEMPHIS).guild;
  }
  if (artisans) {
    makeGuildOf(crewFrom(THEBES), "artists");
  }
  [MEMPHIS, HERMOPOLIS].slice(0, hands).forEach((city) => sendCrew(crewFrom(city), "site"));
  let seasons = 0;
  while (state.site && seasons < 90) {
    // enough of everything, and no scenes, so that only the guilds make a difference
    Object.assign(state, PLENTY, { q: [], over: null, sick: null, invasion: null });
    passSeason();
    seasons++;
  }
  return { seasons, bare: state.built.some(isBare) };
}

for (const type of ["temple", "pyramid", "obelisks"]) {
  for (const hands of [1, 2]) {
    for (const [who, builders, artisans] of [
      ["both guilds", 1, 1],
      ["builders only", 1, 0],
      ["artisans only", 0, 1],
      ["neither", 0, 0],
    ]) {
      const tries = Array.from({ length: 20 }, () => build(type, builders, artisans, hands));
      const seasons = tries.reduce((sum, one) => sum + one.seasons, 0) / tries.length;
      const bare = tries.filter((one) => one.bare).length;
      console.log(
        `${type}, ${hands} crew${hands > 1 ? "s" : ""}, ${who}: ${seasons.toFixed(1)} seasons, ${bare} of 20 with bare walls`,
      );
    }
  }
}
