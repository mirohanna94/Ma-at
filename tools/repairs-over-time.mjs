// Is there more than one good way to keep the cargo boats sound? Plays the same reigns with different guilds, where the boats
// carry stone and gold all the time, and every worn boat is mended with whatever that Egypt can get.
// Run: node tools/repairs-over-time.mjs [games] [seasons]
let dice = 1;
Math.random = () => (dice = (dice * 16807) % 2147483647) / 2147483647;

const { newGame } = await import("../src/rules/new-game.js");
const { beginTowns } = await import("../src/rules/towns.js");
const { cityCrews } = await import("../src/rules/city-crews.js");
const { makeGuildOf } = await import("../src/guilds/guilds.js");
const { boatNeedsMending } = await import("../src/events/boat-mending.js");
const { papyrusPassesSeason } = await import("../src/rules/papyrus-season.js");
const { caravansReturn, canSendForCedar, sendForCedar } = await import("../src/rules/trade.js");
const { fetchStone } = await import("../src/rules/stone-boats.js");
const metals = await import("../src/rules/metals.js");
const { sendCrew } = await import("../src/rules/orders.js");
const { feluccas } = await import("../src/rules/feluccas.js");
const boats = await import("../src/rules/boats.js");
const stateModule = await import("../src/rules/state.js");
const now = () => stateModule.state;

const GAMES = Number(process.argv[2] || 200);
const SEASONS = Number(process.argv[3] || 60);
const [BUBASTIS, HERMOPOLIS, SAIS, EDFU] = [0, 3, 5, 7];
const WAYS = {
  "boatmen only, never mends": { guilds: [], mends: false },
  "boatmen only, pays gold": { guilds: [], gold: true },
  "and woodcutters": { guilds: [[BUBASTIS, "woodcutters"]] },
  "and papyrus makers": { guilds: [[HERMOPOLIS, "papyrusmakers"]] },
  "and both": {
    guilds: [
      [BUBASTIS, "woodcutters"],
      [HERMOPOLIS, "papyrusmakers"],
    ],
  },
};
const crewFrom = (city) => cityCrews().find((crew) => crew.city === city);

// The master of the boatmen comes, and is given whatever there is.
function masterComes({ gold, mends = true }, sum) {
  let scene;
  boatNeedsMending((one) => (scene = one));
  const choose = (words) => scene.opts.find(({ t }) => words.test(t));
  if (scene && mends) {
    const wood = [/with acacia/, /with cedar/].map(choose).find((option) => option.ok());
    if (wood) {
      wood.f();
      sum.mended++;
    } else {
      const goods = ["papyrus", ...(gold ? ["gold"] : [])].find(canSendForCedar);
      const before = now().gold;
      if (goods) {
        sendForCedar(goods);
        sum.gold += before - now().gold;
      }
      boats.keepAtHome(boats.fleet().boats.find(({ warned }) => warned === now().turn));
    }
  } else if (mends && gold === undefined && !now().cedar && canSendForCedar("papyrus")) {
    sendForCedar("papyrus");
  }
  if (boats.boatWithTornSail()) {
    boats.newSail(boats.boatWithTornSail());
  }
}

const rows = {};
for (const [name, way] of Object.entries(WAYS)) {
  const { guilds, gold } = way;
  const sum = { sunk: 0, mended: 0, waits: 0, gold: 0, short: 0, stone: 0, worn: 0, boats: 0 };
  for (let game = 1; game <= GAMES; game++) {
    dice = game * 7919;
    newGame();
    beginTowns();
    cityCrews();
    now().acacia = 3; // what an Egypt with a few workshops has lying about
    now().linen = 5;
    for (const [city, trade] of [[EDFU, "boatmen"], ...guilds]) {
      makeGuildOf(crewFrom(city), trade);
      crewFrom(city).place = null;
    }
    if (guilds.some(([, trade]) => trade === "papyrusmakers")) {
      sendCrew(crewFrom(HERMOPOLIS), "scrolls");
    }
    boats.fleet();
    for (let season = 0; season < SEASONS; season++) {
      now().q = [];
      now().gold = Math.max(now().gold, gold ? 3 : 0);
      now().acacia = Math.max(now().acacia, 2); // cut by anybody
      // Whoever has no boat left is given one, so that every way is compared with a boat on the river.
      if (!boats.fleet().boats.length) {
        boats
          .fleet()
          .boats.push({ id: ++boats.fleet().id, n: "Falcon", built: now().turn, sail: now().turn });
      }
      feluccas().mended = now().turn; // the headman is another question
      const afloat = boats.fleet().boats.length;
      metals.sendLoad("gold", 1, EDFU);
      for (let month = 0; month < 4; month++) {
        metals.metalsMove();
        masterComes(way, sum);
      }
      sum.stone += fetchStone(2);
      sum.waits += boats.fleet().boats.filter((boat) => boat.waits).length;
      sum.worn += boats.fleet().boats.filter(boats.isWorn).length;
      sum.sunk += Math.max(0, afloat - boats.fleet().boats.length);
      now().turn++;
      now().season = now().turn % 3;
      boats.boatsPassSeason();
      papyrusPassesSeason();
      sum.short += now().papyrus?.short ? 1 : 0;
      caravansReturn();
    }
  }
  const reigns = (GAMES * SEASONS) / 24;
  const each = (number) => +(number / reigns).toFixed(2);
  rows[name] = {
    "lost a reign": each(sum.sunk),
    "mended a reign": each(sum.mended),
    "seasons tied up": each(sum.waits),
    "seasons worn": each(sum.worn),
    "gold for cedar": each(sum.gold),
    "seasons without papyrus": each(sum.short),
    "stone a season": +(sum.stone / GAMES / SEASONS).toFixed(2),
  };
}
console.table(rows);
