// Do you feel it when you have weavers, papyrus makers, or both? Plays the same whole games with and without each guild. Whoever has
// fine papyrus to spare sends it to Byblos for cedar.
// Run: node tools/weavers-and-papyrus-over-time.mjs [games] [seasons]
let dice = 1;
Math.random = () => (dice = (dice * 16807) % 2147483647) / 2147483647;

const { newGame } = await import("../src/rules/new-game.js");
const { passSeason } = await import("../src/rules/season.js");
const { beginTowns } = await import("../src/rules/towns.js");
const { followOrdersFrom } = await import("../src/rules/orders.js");
const stateModule = await import("../src/rules/state.js");
const now = () => stateModule.state;

const GAMES = Number(process.argv[2] || 120);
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
      scene = pick(allowed(scene.opts)).f();
    }
  }
  return false;
}

const { mattersPassMonth } = await import("../src/matters/matters.js");
const { cityCrews, crewsAtHome } = await import("../src/rules/city-crews.js");
const { sendCrew, spareGrain } = await import("../src/rules/orders.js");
const { stoneComing } = await import("../src/rules/stone-boats.js");
const { roomLeft } = await import("../src/rules/feluccas.js");
const { makeGuildOf } = await import("../src/guilds/guilds.js");
const { sailsAreFine, papyrusIsFine } = await import("../src/guilds/benefits.js");
const { canSendForCedar, sendForCedar } = await import("../src/rules/trade.js");
const { storesAreCounted } = await import("../src/rules/papyrus.js");

const [BUBASTIS, HERMOPOLIS] = [0, 3];
const WEAVERS = [BUBASTIS, "weavers", "looms"];
const PAPYRUS = [HERMOPOLIS, "papyrusmakers", "scrolls"];
const PLANS = {
  "neither guild": [],
  "practised crews, no guilds": [
    [BUBASTIS, null, "looms"],
    [HERMOPOLIS, null, "scrolls"],
  ],
  weavers: [WEAVERS],
  "papyrus makers": [PAPYRUS],
  "both guilds": [WEAVERS, PAPYRUS],
};
const crewOf = (city) => cityCrews().find((crew) => crew.city === city && crew.nth === 0);
const rows = {};
for (const [name, plan] of Object.entries(PLANS)) {
  const total = {
    seasons: 0,
    gold: 0,
    grain: 0,
    linen: 0,
    cedar: 0,
    blind: 0,
    room: 0,
    stone: 0,
    sails: 0,
    fine: 0,
  };
  for (let game = 1; game <= GAMES; game++) {
    dice = game * 7919;
    newGame();
    beginTowns();
    for (const [city, trade] of plan) {
      if (trade) {
        makeGuildOf(crewOf(city), trade);
      }
    }
    for (let season = 0; season < SEASONS; season++) {
      if (answerScenes()) {
        break;
      }
      followOrdersFrom("vizier");
      for (const [city, , place] of plan) {
        const crew = crewOf(city);
        if (crew && crewsAtHome().includes(crew)) {
          sendCrew(crew, place);
        }
      }
      if (!now().caravan && canSendForCedar("papyrus")) {
        sendForCedar("papyrus");
      }
      for (let month = 0; month < 4; month++) {
        mattersPassMonth();
        now().aud = Math.max(0, now().aud - 1);
        if (answerScenes()) {
          break;
        }
      }
      const { k, n, t, from } = now().caravan ?? {};
      if (from === "papyrus" && k === "cedar" && t === 1) {
        total.cedar += n;
      }
      total.room += roomLeft();
      passSeason();
      total.seasons++;
      total.gold += now().gold;
      total.grain += now().grain;
      total.linen += now().linen ?? 0;
      total.blind += storesAreCounted() ? 0 : 1;
      total.sails += sailsAreFine() ? 1 : 0;
      total.fine += papyrusIsFine() ? 1 : 0;
      total.stone += stoneComing(9).comes;
    }
  }
  const each = (number) => +(number / total.seasons).toFixed(2);
  rows[name] = {
    gold: each(total.gold),
    grain: each(total.grain),
    linen: each(total.linen),
    "cedar for papyrus, a reign": +((total.cedar / total.seasons) * 24).toFixed(1),
    "stone the boats can bring": each(total.stone),
    "seasons uncounted": each(total.blind),
    "fine sails": each(total.sails),
    "fine papyrus": each(total.fine),
  };
}
console.table(rows);
