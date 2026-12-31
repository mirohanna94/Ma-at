// How many cities have a trade by the second and third reign, and how many keep it? Plays the same games with players who look after them in different ways.
// Run: node tools/guilds-over-time.mjs [games] [seasons]
let dice = 1;
Math.random = () => (dice = (dice * 16807) % 2147483647) / 2147483647;

const { newGame } = await import("../src/rules/new-game.js");
const { passSeason } = await import("../src/rules/season.js");
const { beginTowns } = await import("../src/rules/towns.js");
const { followOrdersFrom, sendCrew, spareGrain } = await import("../src/rules/orders.js");
const { mattersPassMonth } = await import("../src/matters/matters.js");
const { cityCrews, crewsAtHome } = await import("../src/rules/city-crews.js");
const { allGuilds, guildOf, guildsIn, guildsOf } = await import("../src/guilds/guilds.js");
const { CITIES } = await import("../src/text/cities.js");
const { TRADE_IDS, TRADES } = await import("../src/guilds/trades.js");
const { canStepUp, canTeach, canTeachIn, startGuild, stepUp } = await import("../src/guilds/teaching.js");
const { finishReign, reignVerdict, succession } = await import("../src/rules/reign.js");
const { sendLinenTo } = await import("../src/rules/linen.js");
const stateModule = await import("../src/rules/state.js");
const now = () => stateModule.state;

const GAMES = Number(process.argv[2] || 100);
const SEASONS = Number(process.argv[3] || 60);
const pick = (list) => list[Math.floor(Math.random() * list.length)];
const allowed = (list) => list.filter((item) => !item.ok || item.ok());

// Answers everything that is waiting, at random, and goes on into the next reign. Returns true when it's over.
function answerScenes() {
  for (let count = 0; now().q.length && count < 400; count++) {
    let scene = now().q.shift();
    if (scene.kind === "end") {
      finishReign(reignVerdict(), 1, true);
      if (now().over) {
        return true;
      }
      succession();
      continue;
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
      scene = pick(allowed(scene.opts))?.f();
    }
  }
  return false;
}

const [BUBASTIS, MEMPHIS, HERAKLEOPOLIS, HERMOPOLIS, , SAIS, , EDFU, ELEPHANTINE] = Array(9).keys();
// Who works at what besides the vizier's plan, and which guilds are begun, in this order.
const PLANS = {
  "only orders": { shops: [], start: [] },
  "looks after the first three": {
    shops: [
      [SAIS, "looms"],
      [ELEPHANTINE, "quarry"],
    ],
    start: [],
  },
  // `every` is how many seasons go by before they think of another school, and `until` the last reign in which they do.
  "ordinary player": { shops: [], every: 3 },
  "climbs from a school": { shops: [], every: 3, climbs: true },
  "in a hurry": { shops: [], every: 1 },
  "stops after two reigns": { shops: [], every: 3, until: 2 },
  "average player": {
    shops: [
      [SAIS, "looms"],
      [HERMOPOLIS, "scrolls"],
      [ELEPHANTINE, "quarry"],
    ],
    start: [[HERMOPOLIS, "papyrusmakers"]],
  },
  "keen player": {
    shops: [
      [SAIS, "looms"],
      [HERMOPOLIS, "scrolls"],
      [ELEPHANTINE, "quarry"],
      [HERAKLEOPOLIS, "wood"],
      [BUBASTIS, "mine"],
    ],
    start: [
      [HERMOPOLIS, "papyrusmakers"],
      [SAIS, "weavers"],
      [BUBASTIS, "miners"],
      [ELEPHANTINE, "scribes"],
    ],
  },
  "lives by its woods": {
    shops: [
      [SAIS, "looms"],
      [HERAKLEOPOLIS, "wood"],
      [ELEPHANTINE, "copper"],
    ],
    start: [
      [HERAKLEOPOLIS, "woodcutters"],
      [ELEPHANTINE, "boatmen"],
    ],
  },
};

const CAREFUL = { gold: 6, grain: 14 }; // what an ordinary player keeps back

// Opens a school in the first city that has no trade. It's any trade that they can pay for
// and that nobody has yet, which isn't clever of them.
// With `climbs` it's a school first, and a guild as soon as that can be paid for.
function opensASchool(climbs) {
  const city = CITIES.findIndex((_, index) => canTeachIn(index) && !guildsIn(index).length);
  if (city < 0 || now().gold < CAREFUL.gold || now().grain < CAREFUL.grain) {
    return 0;
  }
  const trades = TRADE_IDS.filter((trade) => !guildsOf(trade).length);
  return startGuild(city, pick(trades.length ? trades : TRADE_IDS), true, climbs) ? 1 : 0;
}

// Cities with a grown guild, and with one that wants for nothing, as each reign ends.
function countReign(name, reign) {
  const grown = allGuilds().filter(({ how }) => how !== "learning");
  const cities = (list) => new Set(list.map(({ city }) => city)).size;
  const sums = ((reigns[name] ??= {})[reign] ??= { games: 0, cities: 0, thriving: 0, standing: 0 });
  sums.games++;
  sums.cities += cities(grown);
  sums.thriving += cities(grown.filter(({ how }) => how === "thriving"));
  sums.standing += now().cities.filter((city) => !city.dead && !city.held).length;
}

const rows = {};
const reigns = {};
for (const [name, { shops, start = [], every, until = Infinity, climbs }] of Object.entries(PLANS)) {
  const total = {
    seasons: 0,
    gold: 0,
    grain: 0,
    folk: 0,
    linen: 0,
    acacia: 0,
    stone: 0,
    hungry: 0,
    spare: 0,
    well: 0,
    all: 0,
  };
  const ends = {};
  let begun = 0;
  for (let game = 1; game <= GAMES; game++) {
    dice = game * 7919;
    newGame();
    beginTowns();
    const wanted = [...start];
    let reign = now().reign;
    for (let season = 0; season < SEASONS; season++) {
      if (answerScenes()) {
        break;
      }
      if (now().reign !== reign) {
        countReign(name, reign);
        reign = now().reign;
      }
      sendLinenTo("palace");
      const working = new Map(cityCrews().map((crew) => [crew, crew.place]));
      followOrdersFrom("vizier");
      for (const [city, place] of shops) {
        const crew =
          crewsAtHome().find(
            (one) => one.city === city && TRADES[guildOf(one)?.trade]?.best.includes(place),
          ) || crewsAtHome().find((one) => one.city === city && !one.guild);
        if (crew && !working.get(crew)?.startsWith("mar") && spareGrain() > 6) {
          sendCrew(crew, place);
        }
      }
      if (every && season % every === 0 && now().reign <= until) {
        begun += opensASchool(climbs);
      }
      const school = climbs && now().gold >= CAREFUL.gold && allGuilds().find(canStepUp);
      if (school) {
        stepUp(school, true);
      }
      const [next] = wanted;
      if (next && canTeach(...next) && now().grain > 25 && startGuild(...next)) {
        wanted.shift();
        begun++;
      }
      for (let month = 0; month < 4; month++) {
        mattersPassMonth();
        now().aud = Math.max(0, now().aud - 1);
        if (answerScenes()) {
          break;
        }
      }
      passSeason();
      total.seasons++;
      const grown = allGuilds().filter(({ how }) => how !== "learning");
      total.all += grown.length;
      total.well += grown.filter(({ how }) => how === "thriving").length;
      total.gold += now().gold;
      total.grain += now().grain;
      total.stone += now().stone;
      total.spare += spareGrain();
      total.folk += now().cities.reduce((sum, city) => sum + city.you, 0) / now().cities.length;
      total.linen += now().linen || 0;
      total.acacia += now().acacia || 0;
      total.hungry += now().grain <= 0 ? 1 : 0;
    }
    for (const guild of allGuilds()) {
      const key = guild.trade;
      ends[key] ??= {};
      ends[key][guild.how] = (ends[key][guild.how] || 0) + 1;
    }
  }
  const each = (number) => +(number / total.seasons).toFixed(2);
  rows[name] = {
    guilds: each(total.all),
    thriving: each(total.well),
    begun: +(begun / GAMES).toFixed(2),
    gold: each(total.gold),
    grain: each(total.grain),
    spare: each(total.spare),
    linen: each(total.linen),
    acacia: each(total.acacia),
    stone: each(total.stone),
    people: each(total.folk),
    "empty stores": each(total.hungry),
    years: +(total.seasons / GAMES / 3).toFixed(1),
  };
  console.log(name, JSON.stringify(ends));
}
console.table(rows);
for (const [name, list] of Object.entries(reigns)) {
  console.log(`Cities with a trade as each reign ends: ${name}`);
  console.table(
    Object.fromEntries(
      Object.entries(list).map(([reign, { games, ...sums }]) => [
        `reign ${reign}`,
        {
          games,
          ...Object.fromEntries(Object.entries(sums).map(([key, sum]) => [key, +(sum / games).toFixed(1)])),
        },
      ]),
    ),
  );
}
