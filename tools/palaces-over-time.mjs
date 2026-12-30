// How often the rooms of the palace change, who asks to move in, and what enemies in the house do, over many reigns.
//   node tools/palaces-over-time.mjs [games]
let dice = 1;
Math.random = () => (dice = (dice * 16807) % 2147483647) / 2147483647;
const { newGame } = await import("../src/rules/new-game.js");
const { palacePassesSeason } = await import("../src/palace/palace-season.js");
const { inRoom, isEnemy, lodgers, SLOTS } = await import("../src/palace/store.js");
const stateModule = await import("../src/rules/state.js");
const now = () => stateModule.state;
const GAMES = +(process.argv[2] || 200);
const SEASONS = 24;

const inHouse = {};
const scenes = {};
let changes = 0;
let withEnemy = 0;
let seasonsWithScene = 0;
const plans = new Set();
const answer = (scene) => {
  const { who } = scene;
  for (let step = 0; scene?.opts?.length && step < 8; step++) {
    const open = scene.opts.filter((option) => !option.ok || option.ok());
    scene = open[Math.floor(Math.random() * open.length)].f();
    scene = scene && { who, ...scene };
  }
};
for (let game = 0; game < GAMES; game++) {
  dice = 13 + game * 7919;
  newGame();
  now().q = [];
  for (let season = 0; season < SEASONS; season++) {
    now().turn++;
    const before = SLOTS.map(inRoom).join();
    palacePassesSeason();
    seasonsWithScene += now().q.length > 0;
    for (let scene; (scene = now().q.shift());) {
      const title = scene.id ?? scene.title ?? scene.text?.toString().slice(0, 40);
      scenes[title] = (scenes[title] ?? 0) + 1;
      answer(scene);
    }
    changes += before !== SLOTS.map(inRoom).join();
    withEnemy += lodgers().some(isEnemy);
    SLOTS.forEach((slot) => (inHouse[inRoom(slot)] = (inHouse[inRoom(slot)] ?? 0) + 1));
  }
  plans.add(SLOTS.map(inRoom).join());
}
const all = GAMES * SEASONS;
console.log("Different palaces after", SEASONS, "seasons:", plans.size, "of", GAMES);
console.log("A room changes once in", (all / changes).toFixed(1), "seasons");
console.log("Somebody comes about the house once in", (all / seasonsWithScene).toFixed(1), "seasons");
console.log("An enemy lives in the house in", ((100 * withEnemy) / all).toFixed(1) + "% of seasons");
console.log("What the rooms hold, in % of seasons:");
for (const [what, times] of Object.entries(inHouse).sort((one, other) => other[1] - one[1])) {
  console.log("  " + what.padEnd(10), ((100 * times) / all).toFixed(1));
}
console.log("Who comes, and how often in a reign of six years:");
for (const [what, times] of Object.entries(scenes).sort((one, other) => other[1] - one[1])) {
  console.log("  " + what.padEnd(42), (times / GAMES).toFixed(2));
}
