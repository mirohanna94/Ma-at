// How much a pharaoh's own five sliders move in a reign, and whether a player who wants a different pharaoh can get one.
// Each player answers everybody in their own way: at random, or always with whatever pulls furthest towards one end.
// Run: node tools/pharaoh-over-time.mjs [games] [the most seasons]
import { execFile } from "node:child_process";
import { availableParallelism } from "node:os";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";

let dice = 1;
Math.random = () => (dice = (dice * 16807) % 2147483647) / 2147483647;

const { newGame } = await import("../src/rules/new-game.js");
const { passSeason } = await import("../src/rules/season.js");
const { beginTowns } = await import("../src/rules/towns.js");
const { followOrdersFrom } = await import("../src/rules/orders.js");
const { mattersPassMonth } = await import("../src/matters/matters.js");
const { visit } = await import("../src/events/audiences.js");
const { remember } = await import("../src/audience/what-if.js");
const { offered } = await import("../src/rules/what-you-would-say.js");
const { ENDS } = await import("../src/rules/sliders.js");
const stateModule = await import("../src/rules/state.js");
const now = () => stateModule.state;

const GAMES = Number(process.argv[2] || 60);
const SEASONS = Number(process.argv[3] || 21);
const MOST_ANSWERS = 12; // in one meeting, so that nobody asks questions for ever
const START = [1, 2, 1, 2, 1];
const COURT = ["priest", "general", "governor", "queen", "vizier"];

const pick = (list) => list[Math.floor(Math.random() * list.length)];
const allowed = (list) => list.filter((item) => !item.ok || item.ok());
const real = (list) => offered(list).filter((item) => !item.asking);

const placeOf = (slider) => now().king.tr[slider] + (now().king.lean?.[slider] || 0) / 2;

// `wants` is null, or { slider, way }: way is -1 for the first end and 1 for the second.
function answer(scene, wants) {
  for (let count = 0; scene?.opts && count < 60; count++) {
    const options = real(scene.opts);
    if (!options.length) {
      return;
    }
    let choice = pick(options);
    if (wants && count < MOST_ANSWERS && options.length > 1) {
      const seed = dice;
      const putBack = remember(now());
      const before = placeOf(wants.slider);
      const scores = options.map((option) => {
        try {
          option.f();
          return (placeOf(wants.slider) - before) * wants.way;
        } finally {
          putBack();
        }
      });
      dice = seed;
      const best = Math.max(...scores);
      choice = pick(options.filter((_, index) => scores[index] === best));
    }
    scene = choice.f();
  }
}

// Returns true when the reign is over.
function answerEverybody(wants) {
  for (let count = 0; now().q.length && count < 300; count++) {
    const scene = now().q.shift();
    if (scene.kind === "end") {
      return true;
    }
    if (scene.kind === "battle") {
      scene.done(Math.random() < 0.6, 0);
    } else if (scene.kind === "place") {
      const sites = allowed(scene.list);
      if (sites.length) {
        scene.pick(pick(sites).id);
      }
    } else {
      answer(scene, wants);
    }
  }
  return false;
}

function reign(seed, wants) {
  dice = seed * 7919;
  newGame();
  beginTowns();
  now().king.tr = [...START];
  now().king.lean = [0, 0, 0, 0, 0];
  let over = answerEverybody(wants);
  const steps = [0, 0, 0, 0, 0];
  let first = null;
  let seasons = 0;
  let last = [...now().king.tr];
  for (; seasons < SEASONS && !over; seasons++) {
    followOrdersFrom("vizier");
    for (let month = 0; month < 4 && !over; month++) {
      mattersPassMonth();
      over = answerEverybody(wants);
    }
    for (let count = 0; count < 2 && !over; count++) {
      const child = Math.random() < 0.4 && now().kids.findIndex((one) => one.at === "home" && one.age >= 5);
      answer(visit(typeof child === "number" && child >= 0 ? "kid" + child : pick(COURT)), wants);
      over = answerEverybody(wants);
    }
    if (!over) {
      passSeason();
      over = answerEverybody(wants);
    }
    now().king.tr.forEach((notch, slider) => {
      steps[slider] += Math.abs(notch - last[slider]);
      if (wants?.slider === slider && notch !== START[slider] && first === null) {
        first = seasons + 1;
      }
    });
    last = [...now().king.tr];
  }
  return { tr: now().king.tr, steps, first, seasons };
}

const PLAYERS = { "at random": null };
ENDS.forEach((ends, slider) =>
  ends.forEach((end, index) => (PLAYERS["wants " + end] = { slider, way: index ? 1 : -1 })),
);
// The players are shared out over the computer's processors. Each copy of this file prints its own rows.
const names = Object.keys(PLAYERS);
const only = process.argv[4];

function rowFor(wants) {
  const all = Array.from({ length: GAMES }, (_, game) => reign(game + 1, wants));
  const mean = (value) => Number((all.reduce((sum, one) => sum + value(one), 0) / GAMES).toFixed(1));
  const row = Object.fromEntries(
    ENDS.map((ends, slider) => [ends.join("-") + " " + START[slider], mean((one) => one.tr[slider])]),
  );
  row.steps = mean((one) => one.steps.reduce((sum, step) => sum + step));
  row.seasons = mean((one) => one.seasons);
  if (wants) {
    const moved = all
      .filter((one) => one.first)
      .map((one) => one.first)
      .sort((one, other) => one - other);
    row["got a step"] = Math.round((moved.length / GAMES) * 100) + "%";
    row["after seasons"] = moved[Math.floor(moved.length / 2)] ?? "";
  }
  return row;
}

if (only) {
  console.log(JSON.stringify(only.split(",").map((index) => [names[index], rowFor(PLAYERS[names[index]])])));
} else {
  const copies = Math.min(names.length, Math.max(1, availableParallelism()));
  const shares = Array.from({ length: copies }, (_, copy) =>
    names.map((_, index) => index).filter((index) => index % copies === copy),
  );
  const run = promisify(execFile);
  const printed = await Promise.all(
    shares.map((share) =>
      run(process.execPath, [fileURLToPath(import.meta.url), GAMES, SEASONS, share.join()]),
    ),
  );
  const rows = Object.fromEntries(
    printed.flatMap(({ stdout }) => JSON.parse(stdout.trim().split("\n").at(-1))),
  );
  console.log(
    `${GAMES} reigns each. 0 is the first end of a slider, 3 the second. All start at ${START.join(" ")}.`,
  );
  console.table(Object.fromEntries(names.map((name) => [name, rows[name]])));
}
