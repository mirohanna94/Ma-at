// Plays many games in which there is a miners' guild and the pharaoh wants a road to every gold mine, and counts how often the
// guild's master comes to say that it isn't worth it, how often he lies, what a lie costs and how it comes out.
//   node tools/miners-word-over-time.mjs [games] [what the pharaoh does: heed, close, look or ignore] [guild: yes or no] [seasons]
const [games = 60, does = "close", guild = "yes", seasons = 75] = process.argv.slice(2);
let dice = 1;
Math.random = () => (dice = (dice * 16807) % 2147483647) / 2147483647;

const { newGame } = await import("../src/rules/new-game.js");
const { passSeason } = await import("../src/rules/season.js");
const { followAdvice } = await import("../src/rules/advisers.js");
const { claimsBeforeGods, finishReign, reignVerdict, succession } = await import("../src/rules/reign.js");
const { laterPassesMonth } = await import("../src/rules/later.js");
const { matterStore } = await import("../src/matters/tools.js");
const { fitWorkers } = await import("../src/rules/work.js");
const { crewPlacesNow } = await import("../src/rules/orders.js");
const { isDry, minesNow } = await import("../src/mines/mines.js");
const { roadsWanted } = await import("../src/mines/mine-roads.js");
const { MINE_ROADS } = await import("../src/map/mine-road-ids.js");
const { canLay, isFinished, allRoads } = await import("../src/roads/roads.js");
const { begin } = await import("../src/roads/scenes.js");
const { minersMayWarn } = await import("../src/mines/miners-word.js");
const { cityCrews } = await import("../src/rules/city-crews.js");
const { guildsOf, makeGuildOf } = await import("../src/guilds/guilds.js");
const text = await import("../src/mines/miners-text.js");
const stateModule = await import("../src/rules/state.js");
const now = () => stateModule.state;

const pick = (list) => list[Math.floor(Math.random() * list.length)];
const allowed = (list) => list.filter((item) => !item.ok || item.ok());
const totals = {};
const count = (key, by = 1) => (totals[key] = Math.round(((totals[key] || 0) + by) * 100) / 100);
const HEARD = [
  [text.SPY_HEARD.found.slice(0, 40), "the spymaster found it out"],
  [text.SPY_HEARD.hint.slice(0, 40), "the spymaster hinted at smoke"],
  [text.OIL.open.slice(0, 40), "the woman who sells oil came"],
  [text.OUTLIVED.open.slice(0, 40), "the foreman wondered why it lasts"],
  [text.REPORT.medjay.caught.slice(0, 40), "the Medjay caught them"],
  [text.REPORT.medjay.warned.slice(0, 40), "the Medjay found warm ashes"],
  [text.REPORT.spy.caught.slice(0, 40), "a spy caught them"],
  [text.REPORT.spy.empty.slice(0, 40), "a spy said that nobody was there"],
  [text.COUNTED.fled.slice(0, 40), "he fled"],
  [text.WAS_RIGHT.road.slice(0, 40), "the mine ended as he said, with a road to it"],
  [text.WAS_RIGHT.noRoad.slice(0, 40), "the mine ended as he said, without a road"],
  [text.LOOKED.open.differs.slice(0, 40), "another miner found him out"],
];
const WISHES = {
  heed: text.WARNS.dig,
  close: text.WARNS.close,
  look: text.WARNS.look,
  ignore: text.WARNS.lay,
};
const WISE = [
  WISHES[does],
  text.LOOK_THERE.medjay,
  text.REPORT.bring,
  text.CAUGHT.dismiss,
  "Look in the hills",
  "Take everybody there.",
  "Take everybody there, and dig.",
];

function play(scene) {
  while (scene && scene.opts) {
    HEARD.forEach(([begins, key]) => scene.text?.startsWith(begins) && count(key));
    const options = allowed(scene.opts);
    const wish = WISE.find((words) => options.some(({ t }) => t.startsWith(words)));
    scene = (wish ? options.find(({ t }) => t.startsWith(wish)) : pick(options)).f();
  }
}
function answerScenes() {
  for (let i = 0; now().q.length && i < 400; i++) {
    const scene = now().q.shift();
    if (scene.kind === "battle") {
      scene.done(Math.random() < 0.55);
    } else if (scene.kind === "place") {
      const sites = allowed(scene.list);
      sites.length && scene.pick(pick(sites).id);
    } else if (scene.kind === "end") {
      const verdict = reignVerdict();
      claimsBeforeGods(verdict);
      finishReign(verdict, 1, Math.random() < 0.5);
      if (now().over) {
        return;
      }
      succession();
    } else {
      play(scene);
    }
  }
}
const keepGuild = (trade) => {
  if (!guildsOf(trade).length) {
    const crew = cityCrews().find((one) => !one.guild);
    crew && makeGuildOf(crew, trade);
  }
};

const seen = new Set();
const finished = [];
for (let game = 1; game <= games; game++) {
  dice = game * 7919;
  newGame();
  for (let season = 0; season < seasons; season++) {
    answerScenes();
    if (now().over) {
      break;
    }
    keepGuild("builders");
    if (guild === "yes") {
      keepGuild("miners");
    }
    const wanted = roadsWanted().find((id) => canLay(id));
    if (wanted) {
      count("roads the pharaoh wanted");
      const warned = minersMayWarn(wanted, () => begin(wanted));
      if (warned) {
        count("times the master came");
        play(warned);
      } else if (!minesNow().seams[MINE_ROADS[wanted].to].said || does === "ignore") {
        begin(wanted);
      }
    }
    followAdvice(pick(["vizier", "governor", "priest", "general"]));
    const miners = cityCrews().find(({ guild: id }) => guildsOf("miners").some((one) => one.id === id));
    if (crewPlacesNow().includes("mine")) {
      cityCrews().forEach((crew) => crew.place === "mine" && (crew.place = null));
      miners && (miners.place = "mine");
      now().at.mine = 2;
    }
    fitWorkers();
    count("seasons");
    count("seasons with gold to dig", isDry("gold") ? 0 : 1);
    passSeason();
    for (let month = 0; month < 4; month++) {
      matterStore().month++;
      laterPassesMonth(false);
    }
    for (const road of allRoads().filter(({ id }) => MINE_ROADS[id])) {
      const key = game + road.id + road.begun;
      if (isFinished(road) && !seen.has(key)) {
        seen.add(key);
        count("roads finished");
        finished.push({ at: now().turn, seam: minesNow().seams[MINE_ROADS[road.id].to] });
      }
    }
  }
  for (const { said } of Object.values(minesNow().seams)) {
    if (said) {
      count("of the times he came, lies", said.lie);
      count("mines dug in secret", said.secret ? 1 : 0);
      count("gold taken in secret", said.secret?.taken ?? 0);
      count("secret mines that came out", said.secret && said.known ? 1 : 0);
    }
  }
  count("games");
}
for (const { at, seam } of finished) {
  const used = (seam.dry ?? Infinity) - at;
  count("of those, used for less than two years", used < 6 ? 1 : 0);
  count("and for less than three", used < 9 ? 1 : 0);
}
console.table(totals);
