// Plays many games without a screen and measures how fast things fall apart and what it takes to stop it.
//   node tools/upkeep-over-time.mjs [games]
// Every season a random adviser decides who works where, and every scene gets a random answer. A temple and a quay stand
// from the start. The first half of the games never look after anything, the second half pay for both and for Osiris.
const games = Number(process.argv[2] || 60);
let dice = 1;
Math.random = () => (dice = (dice * 16807) % 2147483647) / 2147483647;
const { newGame } = await import("../src/rules/new-game.js");
const { passSeason } = await import("../src/rules/season.js");
const { followAdvice } = await import("../src/rules/advisers.js");
const { fitWorkers } = await import("../src/rules/work.js");
const { howWorn, monuments } = await import("../src/rules/upkeep.js");
const stateModule = await import("../src/rules/state.js");
const now = () => stateModule.state;
const pick = (list) => list[Math.floor(Math.random() * list.length)];
(void first, rest);

const SEASONS = 45;
for (const kept of [false, true]) {
  const looks = [0, 0, 0, 0];
  const seen = { stone: 0, unpaid: 0, crumbling: 0, lost: 0 };
  for (let game = 0; game < games / 2; game++) {
    dice = game * 7919 + 1;
    newGame();
    now().built.push(
      { type: "temple", at: "west", r: 1, king: "Test" },
      { type: "quay", at: "sphinx", r: 1, king: "Test" },
    );
    for (let turn = 0; turn < SEASONS; turn++) {
      if (kept) {
        monuments().forEach((thing) => thing.down || (thing.kept = 1));
      }
      followAdvice(pick(["vizier", "general", "priest"]));
      fitWorkers();
      passSeason();
      for (let i = 0; now().q.length && i < 200; i++) {
        const scene = now().q.shift();
        seen.crumbling += /crumbling|great Osiris, Pharaoh/.test(scene.text || "");
        const allowed = (scene.opts || []).filter((option) => !option.ok || option.ok());
        try {
          if (allowed.length) pick(allowed).f?.();
        } catch {
          // Some answers need the screen.
        }
      }
      now().away = null;
    }
    monuments().forEach((thing) => {
      looks[howWorn(thing)]++;
      seen.unpaid += thing.unpaid ? 1 : 0;
    });
    seen.lost += now().osiris.down ? 1 : 0;
    seen.stone += now().stone;
  }
  for (const key in seen) seen[key] = Math.round((seen[key] / (games / 2)) * 10) / 10;
  console.log(
    kept ? "looked after" : "left alone",
    "| whole, worn, crumbling, ruined:",
    looks.join(" "),
    "|",
    seen,
  );
}
