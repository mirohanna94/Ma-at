// How often a leader with soldiers threatens the pharaoh, who the men follow when he's told to go, and what an army costs.
// Run: node tools/armies-over-time.mjs [games] [seasons]
let dice = 1;
Math.random = () => (dice = (dice * 16807) % 2147483647) / 2147483647;

const { newGame } = await import("../src/rules/new-game.js");
const { passSeason } = await import("../src/rules/season.js");
const { beginTowns } = await import("../src/rules/towns.js");
const { followOrdersFrom, spareGrain } = await import("../src/rules/orders.js");
const { mattersPassMonth } = await import("../src/matters/matters.js");
const { finishReign, reignVerdict, succession } = await import("../src/rules/reign.js");
const army = await import("../src/army/companies.js");
const { guildsThatTrain, train, whyNot } = await import("../src/army/training.js");
const { sendCompany } = await import("../src/army/army-season.js");
const { visitCamp } = await import("../src/army/camp.js");
const character = await import("../src/army/character.js");
const { theyDefyYou } = await import("../src/army/standoff.js");
const stateModule = await import("../src/rules/state.js");
const now = () => stateModule.state;

const GAMES = Number(process.argv[2] || 60);
const SEASONS = Number(process.argv[3] || 60);
const pick = (list) => list[Math.floor(Math.random() * list.length)];
const allowed = (list) => list.filter((item) => !item.ok || item.ok());

const PLANS = {
  "no army": { most: 0, camp: 0 },
  "two companies, never visits": { most: 2, camp: 0 },
  "four companies, never visits": { most: 4, camp: 0 },
  "four companies, a month there each year": { most: 4, camp: 3 },
  "four companies, a month there each season": { most: 4, camp: 1 },
  "four companies, sent on to Thebes": { most: 4, camp: 0, home: 1 },
};
const COUNTS = ["vicious", "brothers", "paid", "glad", "threats", "killed", "alone", "some", "all", "hungry"];

const rows = {};
for (const [name, { most, camp, home }] of Object.entries(PLANS)) {
  const total = Object.fromEntries(
    [...COUNTS, "seasons", "men", "grain", "gold", "wars", "won"].map((key) => [key, 0]),
  );
  const watch = (text) => {
    total.threats += /isn’t something for a letter|commander for a good while now/.test(text);
    total.killed += /We killed (him|her) there/.test(text);
    total.glad += /already packed (his|her) bag|stood there and let it happen|we wouldn’t stand there/.test(
      text,
    );
    total.alone += /asked who was coming, Pharaoh, and nobody said yes/.test(text);
    total.some += /I’ve counted twice/.test(text);
    total.all += /^They’ve gone, Pharaoh/.test(text);
  };
  const play = (scene, away) => {
    while (scene?.opts) {
      watch(scene.text ?? "");
      const options = allowed(scene.opts);
      // Whoever threatens the pharaoh is always told to go, because that's what is being counted.
      const fired =
        options.find(({ t }) => t.includes("Get out of Egypt")) ??
        options.find(({ t }) => t.startsWith("Then go and ask"));
      scene = (fired ?? pick(options)).f(away);
    }
  };
  const answerScenes = () => {
    for (let count = 0; now().q.length && count < 400; count++) {
      const scene = now().q.shift();
      if (scene.kind === "end") {
        finishReign(reignVerdict(), 1, true);
        if (now().over) {
          return true;
        }
        succession();
      } else if (scene.kind === "battle") {
        const won = Math.random() < 0.5 + 0.17 * scene.cfg.lead;
        total.wars++;
        total.won += won;
        scene.done(won);
      } else if (scene.kind === "place") {
        const sites = allowed(scene.list);
        if (sites.length) {
          scene.pick(pick(sites).id);
        }
      } else {
        play(scene);
      }
    }
    return false;
  };
  for (let game = 1; game <= GAMES; game++) {
    dice = game * 7919;
    newGame();
    beginTowns();
    for (let season = 0; season < SEASONS && !answerScenes(); season++) {
      followOrdersFrom("vizier");
      for (const { city } of guildsThatTrain()) {
        for (const kind of ["spear", "bow"]) {
          const count = army.companies().length + army.trainingNow().length;
          if (count < most && !whyNot(city, kind) && spareGrain() > 4) {
            train(city, kind);
          }
        }
      }
      if (home) {
        army.companies().forEach((company) => sendCompany(company, army.THEBES));
      }
      const [first] = army.companies();
      if (camp && season % camp === 0 && first && !first.way && first.at !== army.AT_WAR) {
        play(visitCamp(first.at, "month"));
      }
      for (let month = 0; month < 4; month++) {
        mattersPassMonth();
        now().aud = Math.max(0, now().aud - 1);
        answerScenes();
      }
      if (now().over) {
        break;
      }
      now().hungryYear = 0;
      passSeason();
      total.seasons++;
      total.men += army.menIn(army.companies());
      const kind = character.characterOf(army.companies());
      if (kind) {
        total[kind]++;
      }
      total.grain += now().grain;
      total.gold += now().gold;
      total.hungry += now().hungryYear;
    }
  }
  const each = (count) => (count / GAMES).toFixed(2);
  rows[name] = {
    seasons: Math.round(total.seasons / GAMES),
    men: Math.round(total.men / total.seasons),
    grain: Math.round(total.grain / total.seasons),
    gold: Math.round(total.gold / total.seasons),
    "threats a game": each(total.threats),
    killed: each(total.killed),
    "went alone": each(total.alone),
    "took some": each(total.some),
    "took all": each(total.all),
    "glad to see one go": each(total.glad),
    ...Object.fromEntries(
      ["vicious", "brothers", "paid"].map((kind) => [
        kind,
        Math.round((100 * total[kind]) / total.seasons) + "%",
      ]),
    ),
    "battles won": Math.round((100 * total.won) / (total.wars || 1)) + "%",
    "short of bread": each(total.hungry),
  };
}
console.table(rows);

// What an ordinary leader, who has led the same three companies for a while, can take with them.
const taken = {};
for (const seasons of [2, 4, 8, 16]) {
  for (const months of [0, 2, 4]) {
    const ends = { killed: 0, alone: 0, some: 0, all: 0, gone: 0 };
    for (let game = 1; game <= 300; game++) {
      dice = game * 104729;
      newGame();
      beginTowns();
      const city = 7;
      character.leading(city).way = "plain";
      for (let i = 0; i < 3; i++) {
        army.addCompany(i % 2 ? "bow" : "spear", city, {
          his: army.NEW_LEADER + Math.min(9, seasons) * 5 + Math.max(0, seasons - 9) * 2,
          you: Math.max(36, 42 - seasons * 1.5),
        });
      }
      for (let month = 0; month < months; month++) {
        let scene = visitCamp(city, "month");
        while (scene?.opts) {
          scene = pick(allowed(scene.opts)).f();
        }
      }
      let scene = theyDefyYou({ who: "noble" + city, leaves: { replace() {}, next: () => null } });
      let how = "";
      while (scene?.opts) {
        how =
          (/We killed/.test(scene.text) && "killed") ||
          (/nobody said yes/.test(scene.text) && "alone") ||
          (/I’ve counted twice/.test(scene.text) && "some") ||
          (/^They’ve gone, Pharaoh/.test(scene.text) && "all") ||
          how;
        const options = allowed(scene.opts);
        scene = (
          options.find(({ t }) => t.startsWith("Then go and ask") || t.startsWith("Let them go")) ??
          options.at(-1)
        ).f();
      }
      ends[how]++;
      ends.gone += now().armies.left?.gone ?? 0;
    }
    taken[`led them for ${seasons} seasons, you came for ${months} months`] = {
      ...Object.fromEntries(
        ["killed", "alone", "some", "all"].map((how) => [how, Math.round(ends[how] / 3) + "%"]),
      ),
      "men gone": Math.round(ends.gone / 300),
    };
  }
}
console.table(taken);
