// How much do feluccas matter, and what happens to a pharaoh who never mends them? Plays the same games with papyrus, linen,
// acacia, gold and copper all being made, and three kinds of pharaoh.
// Run: node tools/feluccas-over-time.mjs [games] [seasons]
let dice = 1;
Math.random = () => (dice = (dice * 16807) % 2147483647) / 2147483647;

const { newGame } = await import("../src/rules/new-game.js");
const { passSeason } = await import("../src/rules/season.js");
const { beginTowns } = await import("../src/rules/towns.js");
const { mattersPassMonth } = await import("../src/matters/matters.js");
const { cityCrews, crewsAtHome } = await import("../src/rules/city-crews.js");
const { sendCrew } = await import("../src/rules/orders.js");
const { copperFound, loadsOnTheRiver } = await import("../src/rules/metals.js");
const river = await import("../src/rules/feluccas.js");
const { MENDING, CLUE, DROWNED, SLIP } = await import("../src/text/headman.js");
const stateModule = await import("../src/rules/state.js");
const now = () => stateModule.state;

const GAMES = Number(process.argv[2] || 100);
const SEASONS = Number(process.argv[3] || 24);
const pick = (list) => list[Math.floor(Math.random() * list.length)];
const allowed = (list) => list.filter((item) => !item.ok || item.ok());

const MENDS = [MENDING.store, MENDING.gold];
const REFUSES = [MENDING.wait, CLUE.leaves, CLUE.childDrop, CLUE.scribeDrop];
const WAYS = {
  "mends when asked": { likes: MENDS, avoids: REFUSES },
  "never mends": { likes: REFUSES, avoids: MENDS },
  "mends, and builds more": { likes: MENDS, avoids: REFUSES, builds: true },
};
const HEARD = {
  told: [MENDING.kind, MENDING.again.kind],
  rudely: [MENDING.rude, MENDING.again.rude],
  clue: [CLUE.child, CLUE.scribe],
  paid: [SLIP.open],
};
let heard;

function answerScenes(way) {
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
    for (const name in HEARD) {
      heard[name] += HEARD[name].includes(scene.text) ? 1 : 0;
    }
    heard.drowned += scene.opts?.some(({ t }) => t === DROWNED.feed) ? 1 : 0;
    while (scene && scene.opts) {
      const open = allowed(scene.opts);
      const wanted = open.filter(({ t }) => way.likes.includes(t));
      const rest = open.filter(({ t }) => !way.avoids.includes(t));
      scene = pick(wanted.length ? wanted : rest.length ? rest : open).f();
    }
  }
  return false;
}

const [MEMPHIS, HERMOPOLIS, THEBES, SAIS, EDFU] = [1, 3, 4, 5, 7];
const ORDERS = [
  [MEMPHIS, "mine"],
  [HERMOPOLIS, "scrolls"],
  [THEBES, "refine"],
  [SAIS, "looms"],
  [EDFU, "wood"],
];

const rows = {};
for (const [name, way] of Object.entries(WAYS)) {
  const total = { seasons: 0, feluccas: 0, walked: 0, by: { boat: 0, felucca: 0, donkey: 0 } };
  heard = { told: 0, rudely: 0, clue: 0, paid: 0, drowned: 0 };
  for (let game = 1; game <= GAMES; game++) {
    dice = game * 7919;
    newGame();
    beginTowns();
    now().gold = 4;
    let last = 0;
    for (let season = 0; season < SEASONS; season++) {
      if (answerScenes(way)) {
        break;
      }
      for (const [city, place] of ORDERS) {
        const crew = cityCrews().find((one) => one.city === city && one.nth === 0);
        if (crewsAtHome().includes(crew) && (copperFound() || place !== "copper")) {
          sendCrew(crew, place);
        }
      }
      now().grain = Math.max(now().grain, 60); // hunger is another question
      if (way.builds && river.feluccasKnown()) {
        river.buildFeluccas();
      }
      for (let month = 0; month < 4; month++) {
        mattersPassMonth();
        now().aud = Math.max(0, now().aud - 1);
        if (answerScenes(way)) {
          break;
        }
      }
      passSeason();
      for (const load of loadsOnTheRiver().filter(({ id }) => id > last)) {
        total.by[load.by] += load.n;
        last = load.id;
      }
      total.feluccas += now().feluccas?.n ?? 0;
      total.seasons++;
    }
  }
  const all = total.by.boat + total.by.felucca + total.by.donkey;
  const each = (count) => +(count / GAMES).toFixed(2);
  rows[name] = {
    seasons: each(total.seasons),
    "feluccas, on average": +(total.feluccas / total.seasons).toFixed(1),
    ...Object.fromEntries(
      Object.entries(total.by).map(([by, n]) => [`by ${by}`, `${Math.round((100 * n) / all)}%`]),
    ),
    ...Object.fromEntries(Object.entries(heard).map(([what, count]) => [what, each(count)])),
  };
}
console.table(rows);
