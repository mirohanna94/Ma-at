// How much acacia one crew brings in over many years, with and without a guild, and with and without growing new woods.
// Run: node tools/new-woods-over-time.mjs
let dice = 1;
Math.random = () => (dice = (dice * 16807) % 2147483647) / 2147483647;

const { newGame } = await import("../src/rules/new-game.js");
const { beginTowns } = await import("../src/rules/towns.js");
const { cityCrews } = await import("../src/rules/city-crews.js");
const { makeGuildOf } = await import("../src/guilds/guilds.js");
const { acaciaPassesSeason } = await import("../src/rules/acacia-season.js");
const woods = await import("../src/rules/acacia.js");
const stateModule = await import("../src/rules/state.js");
const now = () => stateModule.state;

const EDFU = 7;
const GAMES = 40;
const rows = {};
for (const guild of [false, true]) {
  for (const how of ["all", "few"]) {
    for (const newWoods of guild ? [true] : [false, true]) {
      const logs = { 10: 0, 20: 0, 30: 0 };
      let grown = 0;
      for (let game = 1; game <= GAMES; game++) {
        dice = game * 7919;
        newGame();
        beginTowns();
        const crew = cityCrews().find(({ city }) => city === EDFU);
        delete crew.guild;
        if (guild) {
          makeGuildOf(crew, "woodcutters");
        }
        Object.assign(crew, { place: "wood", men: 200, metal: { wood: 0 } });
        woods.cutTheWoods(how);
        woods.growNewWoods(newWoods && !guild);
        let cut = 0;
        for (let season = 0; season < 90; season++) {
          cut += woods.woodWork(crew).logs * 10;
          now().turn++;
          now().season = now().turn % 3;
          now().flood = "good";
          acaciaPassesSeason();
          Object.assign(now(), { q: [], log: [] });
          now().metals.loads = [];
          if (logs[(season + 1) / 3] !== undefined) {
            logs[(season + 1) / 3] += cut / GAMES;
          }
        }
        grown += Object.values(woods.woods().valleys).filter(({ planted }) => planted).length / GAMES;
      }
      const who = guild ? "woodcutters" : newWoods ? "ordinary people, with new woods" : "ordinary people";
      rows[`${who}, cut ${how}`] = {
        "logs in 10 years": Math.round(logs[10]),
        "20 years": Math.round(logs[20]),
        "30 years": Math.round(logs[30]),
        "new woods": +grown.toFixed(1),
      };
    }
  }
}
console.table(rows);
