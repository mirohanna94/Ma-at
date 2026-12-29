// Plays many games without a screen and counts how long mines last, how often another one is found, what a road to them is worth,
// and how often an enemy walks down it.
//   node tools/mines-over-time.mjs [games] [hundreds who dig] [roads: yes or no] [seasons]
// The pharaoh always looks near the mine first and moves as soon as something is found. Other scenes are answered at random.
const [games = 150, hundreds = 2, roads = "yes", seasons = 90] = process.argv.slice(2);
let dice = 1;
Math.random = () => (dice = (dice * 16807) % 2147483647) / 2147483647;

const { newGame } = await import("../src/rules/new-game.js");
const { passSeason } = await import("../src/rules/season.js");
const { followAdvice } = await import("../src/rules/advisers.js");
const { claimsBeforeGods, finishReign, reignVerdict, succession } = await import("../src/rules/reign.js");
const { fitWorkers } = await import("../src/rules/work.js");
const { crewPlacesNow } = await import("../src/rules/orders.js");
const { MINE_ROADS } = await import("../src/map/mine-road-ids.js");
const { isDry, minesNow } = await import("../src/mines/mines.js");
const { roadsWanted } = await import("../src/mines/mine-roads.js");
const { allRoads, canLay, isFinished } = await import("../src/roads/roads.js");
const { begin } = await import("../src/roads/scenes.js");
const { cityCrews } = await import("../src/rules/city-crews.js");
const { guildsOf, makeGuildOf } = await import("../src/guilds/guilds.js");
const stateModule = await import("../src/rules/state.js");
const now = () => stateModule.state;

const pick = (list) => list[Math.floor(Math.random() * list.length)];
const allowed = (list) => list.filter((item) => !item.ok || item.ok());
const totals = {};
const count = (key, by = 1) => (totals[key] = (totals[key] || 0) + by);
const lasted = [];
const WISE = [
  /^Take everybody there, and carry/,
  /^Take everybody there/,
  /^Go to the other place/,
  /^Look in the hills/,
];

function choose(options) {
  for (const wish of WISE) {
    const wanted = options.find(({ t }) => wish.test(t));
    if (wanted) {
      return wanted;
    }
  }
  return pick(options);
}

function answerScenes() {
  for (let i = 0; now().q.length && i < 400; i++) {
    let scene = now().q.shift();
    if (scene.kind === "battle") {
      scene.done(Math.random() < 0.55);
    } else if (scene.kind === "place") {
      const sites = allowed(scene.list);
      if (sites.length) {
        scene.pick(pick(sites).id);
      }
    } else if (scene.kind === "end") {
      const verdict = reignVerdict();
      claimsBeforeGods(verdict);
      finishReign(verdict, 1, Math.random() < 0.5);
      if (now().over) {
        return;
      }
      succession();
    } else {
      while (scene && scene.opts) {
        scene = choose(allowed(scene.opts)).f();
      }
    }
  }
}

for (let game = 1; game <= games; game++) {
  dice = game * 7919;
  newGame();
  let dug = 0; // seasons at the mine that is being dug
  let where = minesNow().at.gold;
  let last = 0;
  for (let season = 0; season < seasons; season++) {
    answerScenes();
    if (now().over) {
      break;
    }
    if (roads === "yes") {
      if (!guildsOf("builders").length) {
        const crew = cityCrews().find(({ guild }) => !guild);
        crew && makeGuildOf(crew, "builders");
      }
      const wanted = roadsWanted().find((id) => canLay(id));
      wanted && begin(wanted);
    }
    followAdvice(pick(["vizier", "governor", "priest", "general"]));
    now().at.mine = crewPlacesNow().includes("mine") ? Number(hundreds) : 0;
    fitWorkers();
    count("seasons");
    count("seasons with gold to dig", isDry("gold") ? 0 : 1);
    if (now().at.mine) {
      dug++;
      count("seasons that somebody dug");
    }
    count("hundreds digging, all seasons together", now().at.mine);
    const wasDry = isDry("gold");
    const { gold } = now();
    const seam = minesNow().seams[where];
    const { left } = seam;
    passSeason();
    count("dug out of the ground", left - seam.left);
    count("gold more or less in the treasury", Math.max(0, now().gold - gold));
    if (isDry("gold") && !wasDry) {
      lasted.push(dug);
      count("mines that ran dry");
    }
    if (minesNow().at.gold !== where) {
      where = minesNow().at.gold;
      dug = 0;
      count("times the miners moved");
    }
    const { invasion } = now();
    if (invasion && invasion.id !== last) {
      last = invasion.id;
      count("marches");
    }
    if (invasion?.mineRoad && invasion.id === last && !invasion.counted) {
      invasion.counted = 1;
      count("marches down a mine road");
    }
  }
  const laid = allRoads().filter((road) => MINE_ROADS[road.id] && isFinished(road));
  count("mine roads finished", laid.length);
  count("of those, carried on from another", laid.filter(({ id }) => MINE_ROADS[id].on).length);
  count("games");
}
lasted.sort((one, other) => one - other);
const at = (share) => lasted[Math.floor(lasted.length * share)];
console.table(totals);
console.log(
  `Seasons that a mine was dug before it ran dry: ${[0.1, 0.25, 0.5, 0.75, 0.9].map(at).join(", ")} (from the shortest tenth to the longest)`,
);
