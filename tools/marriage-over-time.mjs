// How often a second marriage ends in a plot, for pharaohs who treat the first wife differently.
//   node tools/marriage-over-time.mjs [games]
let dice = 1;
Math.random = () => (dice = (dice * 16807) % 2147483647) / 2147483647;
const { newGame } = await import("../src/rules/new-game.js");
const { rollNature } = await import("../src/rules/sliders.js");
const { chooseBride } = await import("../src/marriage/again.js");
const { marriagePassesSeason } = await import("../src/marriage/marriage-season.js");
const { mendingOptions } = await import("../src/marriage/hurt.js");
const { ours } = await import("../src/marriage/store.js");
const { TURNED } = await import("../src/rules/turned.js");
const { readyToStrike } = await import("../src/rules/plotters.js");
const stateModule = await import("../src/rules/state.js");
const now = () => stateModule.state;
const GAMES = +(process.argv[2] || 400);

// How often the pharaoh sits with her, whether they try to mend it, and who told her.
const PHARAOHS = {
  "never looks up": { sees: 0, mends: 0, tells: 2 },
  "tells her himself, then forgets her": { sees: 0.15, mends: 0, tells: 0 },
  "sits with her now and then": { sees: 0.4, mends: 0, tells: 0 },
  "tries to mend it once there are signs": { sees: 0.4, mends: 0.6, tells: 1 },
};
const answer = (scene) => {
  for (let step = 0; scene?.opts?.length && step < 40; step++) {
    const open = scene.opts.filter((option) => !option.ok || option.ok());
    scene = open[Math.floor(Math.random() * open.length)].f();
  }
};
for (const [name, { sees, mends, tells }] of Object.entries(PHARAOHS)) {
  const ends = { plot: 0, peace: 0, neither: 0 };
  const seasons = [];
  for (let game = 0; game < GAMES; game++) {
    dice = 13 + game * 7919;
    newGame();
    Object.assign(now(), { q: [], kids: [], turn: 3, gold: 12 });
    now().king.t0 = 0;
    now().marriage = { reign: 1, people: {}, noChild: 1 };
    now().pers.queen = rollNature();
    chooseBride().opts[game % 3].f().opts[0].f().opts[tells].f();
    const { family } = now().fac;
    let end = "neither";
    for (let season = 0; season < 15 && end === "neither"; season++) {
      if (Math.random() < sees) {
        family.seen = 0;
        family.L += 5;
        if (ours().signs && Math.random() < mends) {
          answer(mendingOptions()[0]?.f());
        }
      }
      family.seen++;
      family.L = Math.max(0, family.L - 2.35 * family.amb);
      family.plot =
        family.L < TURNED ? family.plot + (TURNED - family.L) * 0.34 : Math.max(0, family.plot - 5);
      now().turn++;
      marriagePassesSeason();
      now().q.splice(0).forEach(answer);
      if (ours().peace) {
        end = "peace";
      } else if (readyToStrike("family")) {
        end = "plot";
        seasons.push(season + 1);
      }
    }
    ends[end]++;
  }
  const middle = seasons.sort((one, other) => one - other)[seasons.length >> 1];
  console.log(name.padEnd(40), JSON.stringify(ends), "they come after", middle ?? "-", "seasons");
}
