// How the first reign goes when the pharaoh is crowned at twenty-one to twenty-nine, next to an older pharaoh with children
// of ten and seven, as it was before.   node tools/first-reign.mjs [games]
let dice = 1;
Math.random = () => (dice = (dice * 16807) % 2147483647) / 2147483647;
const { newGame } = await import("../src/rules/new-game.js");
const { passSeason } = await import("../src/rules/season.js");
const { followAdvice } = await import("../src/rules/advisers.js");
const { visit } = await import("../src/events/audiences.js");
const { claimsBeforeGods, finishReign, reignVerdict, succession } = await import("../src/rules/reign.js");
const stateModule = await import("../src/rules/state.js");
const games = Number(process.argv[2] || 400);

function answer(scene) {
  while (scene && scene.opts) {
    const options = scene.opts.filter((option) => !option.ok || option.ok());
    scene = options.length ? options[Math.floor(Math.random() * options.length)].f() : null;
  }
}

function play(seed, start) {
  dice = seed * 7919;
  newGame();
  start(stateModule.state);
  const seen = { crowned: stateModule.state.king.age, seasons: 0, childScenes: 0, babyTalk: 0 };
  followAdvice("vizier");
  for (;;) {
    const state = stateModule.state;
    while (state.q.length) {
      const scene = state.q.shift();
      if (scene.kind === "end") {
        const verdict = reignVerdict();
        const heirs = state.kids.filter((child) => ["home", "journey", "fields"].includes(child.at));
        claimsBeforeGods(verdict);
        finishReign(verdict, 1, true);
        succession();
        return {
          ...seen,
          how: verdict.how,
          died: verdict.years,
          oldest: Math.max(0, ...heirs.map((child) => child.age)),
          house: stateModule.state.newHouse ? 1 : 0,
          regent: stateModule.state.regency ? 1 : 0,
        };
      }
      if (scene.kind === "battle") {
        scene.done(Math.random() < 0.6);
      } else if (scene.kind === "place") {
        const sites = scene.list.filter((site) => !site.ok || site.ok());
        if (sites.length) {
          scene.pick(sites[Math.floor(Math.random() * sites.length)].id);
        }
      } else {
        seen.childScenes += String(scene.who).startsWith("kid") ? 1 : 0;
        answer(scene);
      }
    }
    // Somebody who plays: a child each season, and whoever leads a faction that is getting impatient.
    const faction = ["priests", "army", "gov", "family"].sort((a, b) => state.fac[a].L - state.fac[b].L);
    const leader = { priests: "priest", army: "general", gov: "governor", family: "queen" };
    for (const who of [leader[faction[0]], leader[faction[1]], "kid" + (seen.seasons % 2)]) {
      if (who.startsWith("kid") && state.kids[+who[3]]?.at !== "home") {
        continue;
      }
      const small = who.startsWith("kid") && state.kids[+who[3]].age < 5;
      const scene = visit(who);
      seen.babyTalk += scene && small ? 1 : 0;
      answer(scene);
    }
    passSeason();
    followAdvice("vizier");
    seen.seasons++;
  }
}

const crownedLater = (state) => {
  state.king.age = 39;
  state.king.left = 14 + Math.floor(Math.random() * 8);
  state.kids[0].age = 10 + Math.floor(Math.random() * 4);
  state.kids[1].age = 6 + Math.floor(Math.random() * 4);
};

const now = Array.from({ length: games }, (unused, index) => play(index + 1, () => {}));
const crownedAt = (from, to) => now.filter((game) => game.crowned >= from && game.crowned <= to);
for (const [name, results] of [
  [
    "Before: crowned at about 39",
    Array.from({ length: games }, (unused, index) => play(index + 1, crownedLater)),
  ],
  ["The game now, crowned at 21 to 29", now],
  ["  of those, crowned at 21 to 23", crownedAt(21, 23)],
  ["  of those, crowned at 24 to 26", crownedAt(24, 26)],
  ["  of those, crowned at 27 to 29", crownedAt(27, 29)],
]) {
  const mean = (key) => (results.reduce((sum, item) => sum + item[key], 0) / results.length).toFixed(1);
  const share = (test) => Math.round((results.filter(test).length / results.length) * 100) + "%";
  console.log(`${name} (${results.length} games)`);
  console.log(
    `  seasons ${mean("seasons")}, years ${mean("died")}, scenes a child starts ${mean("childScenes")}, visits to a child under five ${mean("babyTalk")}`,
  );
  console.log(
    `  oldest heir at the end ${mean("oldest")}, needed a regent ${share((r) => r.regent)}, throne lost to another house ${share((r) => r.house)}, died of old age or illness ${share((r) => ["age", "ill"].includes(r.how))}`,
  );
}
