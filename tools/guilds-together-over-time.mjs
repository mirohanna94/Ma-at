// What guilds that work together are worth. Plays the same games with other guilds each time, and counts how often anybody comes, how
// much gold and stone there is, and who dies.   Run: node tools/guilds-together-over-time.mjs [games] [seasons]
let dice = 1;
Math.random = () => (dice = (dice * 16807) % 2147483647) / 2147483647;
const { newGame } = await import("../src/rules/new-game.js");
const { beginTowns } = await import("../src/rules/towns.js");
const { passSeason } = await import("../src/rules/season.js");
const { laterPassesMonth } = await import("../src/rules/later.js");
const { matterStore } = await import("../src/matters/tools.js");
const { cityCrews } = await import("../src/rules/city-crews.js");
const { fitWorkers } = await import("../src/rules/work.js");
const { guildsOf, makeGuildOf } = await import("../src/guilds/guilds.js");
const { fleet } = await import("../src/rules/boats.js");
const { feedTheFurnaces } = await import("../src/rules/acacia.js");
const { minesNow, isDry } = await import("../src/mines/mines.js");
const { finishReign, reignVerdict, succession } = await import("../src/rules/reign.js");
const { RISING } = await import("../src/text/before-the-flood.js");
const { AT_PEACE, AT_WAR, WANTED } = await import("../src/text/acacia-wanted.js");
const { CREAKS, FELL, HELD, PROPS } = await import("../src/mines/props-text.js");
const stateModule = await import("../src/rules/state.js");
const now = () => stateModule.state;
const GAMES = Number(process.argv[2] || 20);
const SEASONS = Number(process.argv[3] || 60);
const pick = (list) => list[Math.floor(Math.random() * list.length)];
const allowed = (list) => list.filter((item) => !item.ok || item.ok());

const HEARD = [
  [RISING.open, "stone before the flood"],
  [WANTED.open, "whose acacia"],
  [AT_WAR.open, "smiths in a war"],
  [AT_PEACE.open, "boatmen want it back"],
  [CREAKS.open, "a prop creaks"],
  [HELD.open, "it held"],
  [FELL.open, "the roof fell"],
].map(([text, name]) => [text.replace(/^.*?\{\w+\}/, "").slice(0, 30), name]);
const WISHES = [
  PROPS.yes,
  RISING.yearly,
  AT_WAR.burn,
  AT_PEACE.yes,
  "Look in the hills",
  "Take everybody there",
];

const WAYS = {
  none: [],
  woodcutters: ["woodcutters"],
  "woodcutters, miners": ["woodcutters", "miners"],
  boatmen: ["boatmen"],
  "boatmen, builders": ["boatmen", "builders"],
  "all six": ["woodcutters", "miners", "boatmen", "builders", "smiths", "scribes"],
};
const rows = {};
for (const [name, trades] of Object.entries(WAYS)) {
  const sum = { gold: 0, stone: 0, seasons: 0, "mine open": 0, propped: 0 };
  const heard = Object.fromEntries(HEARD.map(([, what]) => [what, 0]));
  const play = (scene) => {
    while (scene?.opts) {
      HEARD.forEach(([begins, what]) => scene.text?.includes(begins) && heard[what]++);
      const can = allowed(scene.opts);
      const wish = can.find(({ t }) => WISHES.some((words) => t.startsWith(words)));
      if (wish?.t === PROPS.yes) sum.propped++;
      scene = (wish ?? pick(can))?.f();
    }
  };
  for (let game = 1; game <= GAMES; game++) {
    dice = game * 7919;
    newGame();
    beginTowns();
    for (let season = 0; season < SEASONS && !now().over; season++) {
      while (now().q.length && !now().over) {
        const scene = now().q.shift();
        if (scene.kind === "battle") scene.done(Math.random() < 0.6);
        else if (scene.kind === "place") {
          const sites = allowed(scene.list);
          sites.length && scene.pick(pick(sites).id);
        } else if (scene.kind === "end") {
          finishReign(reignVerdict(), 1, true);
          now().over || succession();
        } else play(scene);
      }
      if (now().over) break;
      // The guilds are kept alive by hand: what they cost is another question (guilds-over-time.mjs).
      for (const trade of trades) {
        if (!guildsOf(trade).length) {
          const crew = cityCrews().find((one) => !one.guild);
          crew && makeGuildOf(crew, trade);
        }
        guildsOf(trade).forEach((guild) => (guild.how = "thriving"));
      }
      const store = fleet();
      if (!store.boats.length)
        store.boats.push({ id: ++store.id, n: "Another", built: now().turn, sail: now().turn });
      Object.assign(now(), { grain: Math.max(80, now().grain) });
      now().acacia = Math.min(8, (now().acacia || 0) + 1); // a crew in the woods, more or less
      feedTheFurnaces(true);
      const crews = cityCrews().filter(
        (crew) => !now().cities[crew.city].dead && !now().cities[crew.city].held,
      );
      crews.forEach((crew) => (crew.place = null));
      const free = (trade) =>
        crews.find((crew) => !crew.place && guildsOf(trade).some(({ id }) => id === crew.guild)) ??
        crews.find((crew) => !crew.place && !crew.guild);
      const jobs = [
        ["quarry", "builders"],
        ["quarry", "builders"],
        ["smithy", "smiths"],
      ];
      if (!isDry("gold")) jobs.unshift(["mine", "miners"]);
      for (const [job, trade] of jobs) {
        const crew = free(trade);
        crew && (crew.place = job);
      }
      now().at.mine = isDry("gold") ? 0 : 2;
      now().at.quarry = 4;
      fitWorkers();
      const { at, seams } = minesNow();
      const [seam, left] = [seams[at.gold], seams[at.gold].left];
      sum["mine open"] += isDry("gold") ? 0 : 1;
      now().site = null;
      now().stone = 0;
      passSeason();
      sum.gold += Math.max(0, left - seam.left);
      sum.stone += now().stone;
      sum.seasons++;
      for (let month = 0; month < 4; month++) {
        matterStore().month++;
        laterPassesMonth(false);
      }
    }
  }
  rows[name] = {
    "gold dug a year": +((3 * sum.gold) / sum.seasons).toFixed(2),
    "mine open": Math.round((100 * sum["mine open"]) / sum.seasons) + "%",
    "blocks a year": Math.round((300 * sum.stone) / sum.seasons),
    "props a game": +(sum.propped / GAMES).toFixed(2),
    ...Object.fromEntries(Object.entries(heard).map(([what, n]) => [what, +(n / GAMES).toFixed(2)])),
  };
}
for (const [name, row] of Object.entries(rows)) console.log(name.padEnd(22), JSON.stringify(row));
