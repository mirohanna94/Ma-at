// What do the cities remember, and does it change how they feel? Plays random reigns, with and without the memories.
// Run: node tools/memories-over-time.mjs [games] [seasons]
let dice = 1;
Math.random = () => (dice = (dice * 16807) % 2147483647) / 2147483647;

const { newGame } = await import("../src/rules/new-game.js");
const { passSeason } = await import("../src/rules/season.js");
const { beginTowns } = await import("../src/rules/towns.js");
const { followOrdersFrom } = await import("../src/rules/orders.js");
const stateModule = await import("../src/rules/state.js");
const now = () => stateModule.state;

const GAMES = Number(process.argv[2] || 100);
const SEASONS = Number(process.argv[3] || 24);
const pick = (list) => list[Math.floor(Math.random() * list.length)];
const allowed = (list) => list.filter((item) => !item.ok || item.ok());

// Answers everything that is waiting, at random. Returns true when the reign is over.
function answerScenes() {
  for (let count = 0; now().q.length && count < 400; count++) {
    let scene = now().q.shift();
    if (scene.kind === "end") {
      return true;
    }
    if (scene.kind === "battle") {
      scene.done(Math.random() < 0.6);
      continue;
    }
    if (scene.kind === "place") {
      const sites = allowed(scene.list);
      if (sites.length) {
        scene.pick(pick(sites).id);
      }
      continue;
    }
    while (scene && scene.opts) {
      const answers = allowed(scene.opts);
      scene = answers.length ? pick(answers).f() : null;
    }
  }
  return false;
}

const { mattersPassMonth } = await import("../src/matters/matters.js");
const { cityCrews } = await import("../src/rules/city-crews.js");

const { sendCrew } = await import("../src/rules/orders.js");
const { memoriesOf, memoriesPull } = await import("../src/rules/city-moods.js");

const counts = {};
const rows = {};
for (const remembering of [true, false]) {
  const total = { seasons: 0, you: 0, folk: 0, hate: 0, love: 0, held: 0, liked: 0, pull: 0, cities: 0 };
  for (let game = 1; game <= GAMES; game++) {
    dice = game * 7919;
    newGame();
    beginTowns();
    for (let season = 0; season < SEASONS; season++) {
      if (answerScenes()) {
        break;
      }
      followOrdersFrom("vizier");
      const crew = pick(cityCrews());
      if (!crew.place) {
        sendCrew(crew, pick(["mine", "barracks", "quarry"]));
      }
      for (let month = 0; month < 4; month++) {
        mattersPassMonth();
        now().aud = Math.max(0, now().aud - 1);
        if (answerScenes()) {
          break;
        }
      }
      if (!remembering) {
        now().cities.forEach((city) => delete city.recalls);
      }
      passSeason();
      total.seasons++;
      for (const city of now().cities.filter(({ dead, held }) => !dead && !held)) {
        const memories = memoriesOf(city);
        total.cities++;
        total.you += city.you;
        total.folk += city.folk;
        total.hate += city.you < 22;
        total.love += city.you >= 74;
        total.held += memories.length;
        total.liked += memories.filter(({ liked }) => liked).length;
        total.pull += memoriesPull(city);
        if (remembering) {
          for (const { key, liked, turn } of memories) {
            if (turn >= now().turn - 1) {
              counts[key] = counts[key] || { liked: 0, hated: 0 };
              counts[key][liked ? "liked" : "hated"]++;
            }
          }
        }
      }
    }
  }
  const each = (number) => +(number / total.cities).toFixed(2);
  rows[remembering ? "they remember" : "they forget"] = {
    "seasons in a reign": +(total.seasons / GAMES).toFixed(1),
    "think of you": each(total.you),
    content: each(total.folk),
    "can't stand you": each(total.hate),
    "love you": each(total.love),
    "memories in a city": each(total.held),
    "good ones": each(total.liked),
    pull: each(total.pull),
  };
}
console.table(rows);
console.log("Made in a hundred reigns, counting each city:");
console.table(
  Object.fromEntries(
    Object.entries(counts).map(([key, { liked, hated }]) => [
      key,
      { liked: Math.round((liked * 100) / GAMES), hated: Math.round((hated * 100) / GAMES) },
    ]),
  ),
);
