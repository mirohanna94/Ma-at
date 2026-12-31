// The granite quarry. A big stone is freed from the rock and split with stone hammers, and masons square the pieces into small blocks
// that one man can carry. The blocks are stacked on sledges, dragged to the river and handed over to a raft, still in stacks.
// Only obelisks travel in one piece: see great-stone.js.
import { blockInStack } from "../../art/small-blocks.js";
import { groundHeight } from "../../art/ground.js";
import { putThing } from "../../art/river-life-models.js";
import { mealThings } from "../../daily-life/meals.js";
import { riverZ, workSpot } from "../../map/geography.js";
import { riverHalfWidth } from "../../map/river-shape.js";
import { state } from "../../rules/state.js";
import { ropesDown } from "../night-clock.js";
import {
  A_LOAD,
  AT_WORK,
  blocksCutOff,
  blocksOnSledge,
  BLOCK_TAKES,
  CARRIED,
  EMPTIES_LEFT_AT,
  emptySledgeAt,
  HALF_A_LOAD,
  HANDED_EVERY,
  haulAt,
  IN_THE_LINE,
  LAID_DOWN,
  ROCK,
  SPLIT,
  SPLIT_TAKES,
  SQUARED,
  teamAt,
  TEAMS,
  TIED,
  TIED_FROM,
} from "../quarry-times.js";
import { clamp } from "../../lib/maths.js";
import { moves } from "../errands.js";
import { turnBetween } from "../noticing.js";
import { workAt } from "../river-clock.js";
import { passes } from "../river-traffic.js";
import { workerLook } from "../looks.js";
import { drawAtWork, drawCarrier, drawWalking, landShows, peopleShow, waterTop } from "../river-people.js";
import { A_MONTH, worked } from "../trade-times.js";
import { shareOf } from "../yard-months.js";
import { cutGreatStone } from "./great-stone.js";
import { handsIn, JOB_NUMBERS, put, speaksFrom, worker } from "./job-tools.js";

const [LONG, HIGH, DEEP] = [1.25, 0.46, 0.58];
const PIECE = LONG / TEAMS;
const BLOCK = [0.22, 0.1, 0.11];
const APART = 0.78; // between the teams, once the pieces have been levered away from each other
const GAP = 0.03;
const SLEDGE_AWAY = 1.22;
const SLEDGE = [0.8, 0.9, 0.67];
export const ON_SLEDGE = 0.1;
const LANE = 0.56;
const ROAD = 2.5; // along the river from the middle of the rock
const RAFT = 1.65; // clear of the city's own dock
const ROUNDED = 0.4;
const FIRST = JOB_NUMBERS + 140;
const GATHERED = A_MONTH * 3 - 0.5;

const between = (from, to, share) => from + (to - from) * share;
const smooth = (share) => share * share * (3 - 2 * share);
const toward = ([x, z], [toX, toZ]) => Math.atan2(toX - x, toZ - z);

// Three ways to carry a block: against the chest, on the shoulder, or low in front with the arms hanging. `up`, `ahead` and
// `right` say where the block is then.
const WAYS_TO_CARRY = [
  { load: "inHands", up: 0.37, ahead: 0.2, right: 0 },
  { load: "blockOnShoulder", up: 0.545, ahead: 0.02, right: 0.1 },
  { load: "lowInHands", up: 0.25, ahead: 0.19, right: 0 },
];

// How somebody holds a block who stands there and looks that way.
function heldAt([x, z], turn, number) {
  const way = WAYS_TO_CARRY[number % 3];
  const [sin, cos] = [Math.sin(turn), Math.cos(turn)];
  return {
    x: x + sin * way.ahead - cos * way.right,
    y: groundHeight(x, z) + way.up,
    z: z + cos * way.ahead + sin * way.right,
    turn: way.right ? turn + Math.PI / 2 : turn,
  };
}

// ---- Tools ----

const TOOLS_OF = { maul: ["maul"], hoe: ["hoe"], dress: ["mallet", "chisel"] };
const CHANGES = 1; // seconds, from one tool to the next
const lyingTool = ([x, z], turn, name) => {
  const i = ["maul", "hoe", "mallet", "chisel"].indexOf(name);
  const [right, back] = [0.24 + (i % 2) * 0.09, -0.1 - Math.floor(i / 2) * 0.14];
  const [sin, cos] = [Math.sin(turn), Math.cos(turn)];
  const [thereX, thereZ] = [x + cos * right + sin * back, z - sin * right + cos * back];
  return {
    x: thereX,
    y: groundHeight(thereX, thereZ) + 0.05,
    z: thereZ,
    turn: turn + 0.3 + i,
    tilt: Math.PI / 2,
  };
};
const layDown = (name, { x, y, z, turn, tilt }) => putThing(name, x, y, z, turn, 1, tilt);

// Somebody whose work changes in the course of a month. `works` is a list of [from which second, job]. Every tool that they
// have lies beside them until they need it, and is laid down again afterwards.
function worksInTurn([x, z], look, works, kit, seconds, number, time) {
  const now = works.findLastIndex(([from]) => seconds >= from);
  const [from, job] = works[Math.max(0, now)];
  const [has, had] = [TOOLS_OF[job] ?? [], TOOLS_OF[works[now - 1]?.[1]] ?? []];
  const turn = toward([x, z], look);
  const into = (seconds - from) / CHANGES;
  const swaps = into < 1 && has.join() !== had.join();
  for (const tool of kit) {
    if (!has.includes(tool) && !(swaps && had.includes(tool))) {
      layDown(tool, lyingTool([x, z], turn, tool));
    }
  }
  if (!swaps) {
    worker(x, z, look, job, number, time, { of: "stone" });
    return;
  }
  const hands = {
    x: x + Math.sin(turn) * 0.2,
    y: groundHeight(x, z) + 0.37,
    z: z + Math.cos(turn) * 0.2,
    turn,
  };
  drawAtWork(x, z, turn, "stoop", JOB_NUMBERS + number, into * 100, { still: true });
  for (const tool of had) {
    moves(tool, hands, lyingTool([x, z], turn, tool), into * 2);
  }
  for (const tool of has) {
    moves(tool, lyingTool([x, z], turn, tool), hands, into * 2 - 1);
  }
}

// ---- Walking ----

function walk(from, to, share, number, { holding, ...more } = {}) {
  const x = between(from[0], to[0], share);
  const z = between(from[1], to[1], share);
  const turn = toward(from, to);
  const load = holding ? WAYS_TO_CARRY[number % 3].load : more.load;
  drawWalking(x, z, turn, Math.hypot(to[0] - from[0], to[1] - from[1]) * share, number, { ...more, load });
  if (holding) {
    const held = heldAt([x, z], turn, number);
    putThing(holding, held.x, held.y, held.z, held.turn);
  }
}

// Where block number i lies in a stack that points any way.
export function spotInStack(i, x, y, z, turn = 0) {
  const [along, up, across] = blockInStack(i);
  const [cos, sin] = [Math.cos(turn), Math.sin(turn)];
  return { x: x + along * cos + across * sin, y: y + up, z: z - along * sin + across * cos, turn };
}

// The first so many blocks of a stack.
export function drawStack(many, x, y, z, turn = 0, size = 1) {
  if (many === A_LOAD) {
    putThing("blockStack", x, y, z, turn, size);
    return;
  }
  for (let i = 0; i < many; i++) {
    const spot = spotInStack(i, 0, 0, 0, turn);
    putThing("smallBlock", x + spot.x * size, y + spot.y * size, z + spot.z * size, turn, size);
  }
}

export function drawSledge(many, x, z, turn, roped) {
  const y = groundHeight(x, z) + 0.02;
  putThing("stoneSledge", x, y, z, turn + Math.PI / 2, SLEDGE);
  drawStack(many, x, y + ON_SLEDGE, z, turn);
  if (roped > 0) {
    const [cos, sin] = [Math.cos(turn), Math.sin(turn)];
    for (const along of [-0.12, 0.12]) {
      const size = [0.02, 0.322, 0.36 * roped];
      putThing("cordAcross", x + along * cos, y + ON_SLEDGE, z - along * sin, turn, size);
    }
  }
}

// ---- The first month ----

function freeTheStone({ x, z, time }, seconds) {
  const outline = shareOf(seconds, 0, ROCK.outlined);
  const cut = shareOf(seconds, ROCK.outlined, ROCK.freed);
  const raised = shareOf(seconds, ROCK.freed, ROCK.raised);
  put(cut > 0 ? "trench" : "redLines", x, z, { lift: 0.07, size: cut > 0 ? 1 : Math.max(0.03, outline) });
  put("bigStone", x, z, {
    size: [1, 0.12 + cut * 0.88, 1],
    lift: 0.03 + smooth(raised) * 0.05,
    tilt: Math.sin(raised * Math.PI) * 0.06,
  });
  if (peopleShow(x, 4)) {
    splittersWork(x, z, seconds, time);
  }
}

// The six around the stone, from the first line until it lies in pieces. In the second month two at a time pound the line, from
// both sides, and the others wait for the crack.
const POUNDS = ROCK.outlined + (ROCK.freed - ROCK.outlined) * 0.35;
const LEVERS_DOWN = SPLIT.spread - CHANGES;
const splitterWorks = (team, i) => [
  [0, "dress"],
  [POUNDS, "maul"],
  ...(i ? [[ROCK.freed, "hoe"]] : []),
  [A_MONTH, team === 0 ? "maul" : "watch"],
  ...(team < 2 ? [[SPLIT.second, team === 1 ? "maul" : "watch"]] : []),
  [SPLIT.apart, "hoe"],
  // The masons take their hammers along.
  [LEVERS_DOWN, i ? "watch" : "maul"],
];
const SPLITTERS_KIT = ["maul", "hoe", "mallet", "chisel"];
function splittersWork(x, z, seconds, time) {
  for (let team = 0; team < TEAMS; team++) {
    for (const i of [0, 1]) {
      const spot = splitterAt(x, z, team * 2 + i);
      const pounds = seconds >= A_MONTH && seconds < SPLIT.apart;
      const line = x + ((seconds < SPLIT.second ? 0 : 1) - 0.5) * PIECE;
      const look = [pounds ? line : spot[0], z];
      worksInTurn(spot, look, splitterWorks(team, i), SPLITTERS_KIT, seconds, 140 + team * 2 + i, time);
    }
  }
}

// ---- The second month and the third ----

const splitterAt = (x, z, i) => [
  x + (Math.floor(i / 2) - 1) * 0.46 + (i % 2 ? 0.06 : -0.06),
  z + (i % 2 ? -0.64 : 0.64),
];

// Where the middle of each team's piece is, before and after the levers.
const pieceAt = (x, team, seconds) =>
  x +
  (team - 1) *
    (PIECE +
      GAP * shareOf(seconds, SPLIT.first, SPLIT.first + SPLIT_TAKES) +
      (APART - PIECE - GAP) * smooth(shareOf(seconds, SPLIT.apart, SPLIT.spread)));

// The line that the stone hammers have pounded so far. When it is deep enough the piece breaks away.
function drawGroove(x, z, long, alongX, since) {
  if (since <= 0 || since >= SPLIT_TAKES) {
    return;
  }
  const done = long * Math.min(1, (since / SPLIT_TAKES) * 1.4);
  const wide = 0.02 + (since / SPLIT_TAKES) * 0.025;
  put("groove", x, z, { size: alongX ? [done, 0.01, wide] : [wide, 0.01, done], lift: 0.05 + HIGH - 0.004 });
}

function drawPieces({ x, z }, seconds) {
  const inTwo = smooth(shareOf(seconds, SPLIT.done - 1.5, SPLIT.done));
  const second = shareOf(seconds, SPLIT.second + SPLIT_TAKES - 1, SPLIT.second + SPLIT_TAKES);
  for (let team = 0; team < TEAMS; team++) {
    const gone = blocksCutOff(seconds, team);
    // The last piece holds on to the middle one until it has been split off too.
    const middle = pieceAt(x, team, seconds) - (team === 2 ? GAP * (1 - second) : 0);
    for (const [row, side] of [0.5, -0.5].entries()) {
      const left = 1 - shareOf(gone, row * HALF_A_LOAD, (row + 1) * HALF_A_LOAD);
      if (left <= 0) {
        continue;
      }
      // It is cut away from the front.
      const deep = (DEEP / 2) * left;
      const back = z + side * (DEEP / 2 + GAP * inTwo) - DEEP / 4;
      put("roughGranite", middle, back + deep / 2, { size: [PIECE, HIGH, deep], lift: 0.05 });
    }
    drawGroove(middle, z, PIECE, true, seconds - SPLIT.inTwo + 1);
  }
  drawGroove(x - PIECE / 2, z, DEEP, false, seconds - SPLIT.first);
  drawGroove(x + PIECE / 2, z, DEEP, false, seconds - SPLIT.second);
}

function squareAndStack(quarry, seconds) {
  const { x, z, time } = quarry;
  put("trench", x, z, { lift: 0.065, size: [1.24, 1, 1] });
  drawPieces({ x, z }, seconds);
  const people = peopleShow(x, 4);
  for (let team = 0; team < TEAMS; team++) {
    const { block, into, shift, squaring, changing, carrying } = teamAt(seconds, team);
    const middle = pieceAt(x, team, seconds);
    const sledgeZ = z + SLEDGE_AWAY;
    drawSledge(
      blocksOnSledge(seconds, team),
      sledgeX(x, team, seconds),
      sledgeZ,
      0,
      smooth(shareOf(seconds, TIED_FROM, TIED)),
    );
    const number = FIRST + team * 2;
    const row = Math.floor(block / HALF_A_LOAD);
    const face = z + DEEP / 2 - row * (DEEP / 2 + 0.02);
    const works = [middle - 0.08, face + 0.4];
    const lies = [works[0], face + 0.13];
    const takes = [middle + 0.21, face + 0.3];
    const brings = [middle + 0.21, sledgeZ - 0.36];
    if (seconds >= SPLIT.done && squaring) {
      // It is split off the piece, and lies in front of the mason while he squares it.
      const rough = 1 + 0.3 * (1 - shareOf(into, 0, SQUARED));
      const size = BLOCK.map((side) => side * rough);
      const comes = 0.18 * (1 - smooth(shareOf(into, 0, 0.7)));
      put(into < SQUARED ? "roughGranite" : "smallBlock", lies[0], lies[1] - comes, {
        size: into < SQUARED ? size : 1,
        lift: 0.05,
      });
    }
    if (!people) {
      continue;
    }
    const mason = splitterAt(x, z, team * 2);
    const carrier = splitterAt(x, z, team * 2 + 1);
    if (seconds < SPLIT.spread) {
      if (team === 0) {
        splittersWork(x, z, seconds, time);
      }
    } else if (seconds < SPLIT.inTwo) {
      toolsLeft([mason, carrier], z, ["mallet", "chisel"]);
      const share = shareOf(seconds, SPLIT.spread, SPLIT.inTwo);
      walk(mason, works, share, number, { load: "maul" });
      // Round the end of the row, or through the gap that has just been made.
      const gap = [x + (team === 0 ? -0.39 : team === 1 ? 0.39 : 1.12), z];
      if (share < 0.5) {
        walk(carrier, gap, share * 2, number + 1);
      } else {
        walk(gap, takes, share * 2 - 1, number + 1);
      }
    } else if (seconds < SPLIT.done) {
      toolsLeft([mason, carrier], z, ["mallet", "chisel"]);
      worker(...works, [middle, z], "maul", 140 + team * 2, time, { of: "stone" });
      worker(...takes, [middle, z], "watch", 141 + team * 2, time);
    } else {
      const rests = [middle - 0.12, z + 0.5];
      const bench = { works, lies, mason, kit: [middle - 0.08, z + DEEP / 2 + 0.4] };
      toolsLeft([mason, carrier], z, []);
      const inHand = masonsTools(bench, seconds, teamAt(seconds, team));
      if (seconds > TIED_FROM - 2) {
        crewGathers(quarry, team, seconds, [brings, rests]);
      }
      if (seconds > TIED) {
        continue;
      }
      const [masonIs, carrierIs] = AT_WORK[shift];
      if (changing) {
        changePlaces(quarry, { team, shift, into, works, takes, brings });
      } else {
        const itsMason = crewNumber(team, masonIs);
        if (inHand < 1 && inHand > 0) {
          drawAtWork(...works, toward(works, lies), "stoop", itsMason, inHand * 100, { still: true });
        } else if (squaring) {
          drawAtWork(...works, toward(works, lies), "dress", itsMason, beatOf(itsMason, time));
        } else {
          const job = seconds < TIED_FROM ? "watch" : "sit";
          drawAtWork(
            ...(job === "sit" ? rests : works),
            toward(works, [middle, sledgeZ]),
            job,
            itsMason,
            time * 3,
          );
        }
      }
      const before = block - 1;
      const itsRow = Math.floor(before / HALF_A_LOAD);
      const lay = [lies[0], z + DEEP / 2 - itsRow * (DEEP / 2 + 0.02) + 0.13];
      const slot = spotInStack(before, middle, groundHeight(middle, sledgeZ) + 0.02 + ON_SLEDGE, sledgeZ);
      const its = { takes, brings, middle, sledgeZ, time, into, carrying, changing, lay, slot };
      carryBlocks({ ...its, number: crewNumber(team, carrierIs) }, seconds);
    }
  }
}

// What the men who freed the stone have left behind. The masons took their hammers along.
function toolsLeft([mason, carrier], z, ofMason) {
  const all = [
    [mason, ["hoe", ...ofMason]],
    [carrier, SPLITTERS_KIT],
  ];
  for (const [spot, tools] of all) {
    for (const tool of tools) {
      layDown(tool, lyingTool(spot, toward(spot, [spot[0], z]), tool));
    }
  }
}

// The mason of each team lays down his mallet and chisel when somebody takes over, and the next one picks them up. Gives how far
// he has bent down for them: 0 or 1 while he doesn't.
const GRABS = 0.8;
function masonsTools({ works, lies, mason, kit }, seconds, { into, squaring, changing }) {
  const since = seconds - SPLIT.done;
  const turn = toward(works, lies);
  const hands = {
    x: works[0] + Math.sin(turn) * 0.2,
    y: groundHeight(...works) + 0.3,
    z: works[1] + Math.cos(turn) * 0.2,
    turn,
  };
  const onGround = (tool) => lyingTool(kit, Math.PI, tool);
  if (since < CHANGES) {
    // The hammer goes down, and the finer tools are taken from where they lay.
    moves("maul", hands, onGround("maul"), (since / CHANGES) * 2);
    for (const tool of TOOLS_OF.dress) {
      moves(tool, lyingTool(mason, Math.PI, tool), hands, (since / CHANGES) * 2 - 1);
    }
    return Math.max(0.01, since / CHANGES);
  }
  layDown("maul", onGround("maul"));
  if (squaring) {
    return 0;
  }
  const puts = shareOf(into, 0, GRABS);
  const takes = changing ? shareOf(into, BLOCK_TAKES - GRABS, BLOCK_TAKES) : 0;
  for (const tool of TOOLS_OF.dress) {
    if (takes > 0) {
      moves(tool, onGround(tool), hands, takes * 2 - 1);
    } else {
      moves(tool, hands, onGround(tool), puts * 2);
    }
  }
  return takes > 0 ? takes : puts < 1 ? Math.max(0.01, puts) : 0;
}

// Old men are slower at it than young ones.
const beatOf = (number, time) => time * 3 * workerLook(number).pace + number * 1.7;

// Takes the block that the mason has just finished to the sledge, and is back before the next one is ready.
const PICKS_UP = 0.6;
function carryBlocks(its, seconds) {
  const { takes, brings, middle, sledgeZ, time, number, into, carrying, changing, lay, slot } = its;
  if (seconds > TIED_FROM) {
    const beat = shareOf(seconds, TIED_FROM, TIED) * 100;
    drawAtWork(...brings, toward(brings, [middle, sledgeZ]), "tie", number, beat);
  } else if (!carrying || into > 4.2) {
    if (!changing) {
      drawAtWork(
        ...takes,
        toward(takes, [middle - 0.08, takes[1] - 0.2]),
        "watch",
        number,
        time * 3 + number,
      );
    }
  } else if (into < PICKS_UP) {
    // He turns round as he straightens up.
    const share = into / PICKS_UP;
    const turn = turnBetween(toward(takes, lay), toward(takes, brings), smooth(clamp(share * 2 - 1, 0, 1)));
    drawAtWork(...takes, turn, "stoop", number, share * 100, { still: true });
    const from = { x: lay[0], y: groundHeight(...lay) + 0.05, z: lay[1], turn: 0 };
    moves("smallBlock", from, heldAt(takes, turn, number), share * 2 - 1);
  } else if (into < CARRIED) {
    walk(takes, brings, shareOf(into, PICKS_UP, CARRIED), number, { holding: "smallBlock" });
  } else if (into < LAID_DOWN + 0.4) {
    const down = between(40, 15, shareOf(into, CARRIED, LAID_DOWN));
    drawAtWork(...brings, toward(brings, [middle, sledgeZ]), "lift", number, down);
    if (into < LAID_DOWN) {
      const held = heldAt(brings, toward(brings, [middle, sledgeZ]), number);
      moves("smallBlock", held, slot, shareOf(into, CARRIED, LAID_DOWN));
    }
  } else if (!changing) {
    walk(brings, takes, shareOf(into, LAID_DOWN + 0.4, 4.2), number);
  }
}

// ---- Sitting down in between ----

// Two mats with bread and beer, one at each end of the stone. Two of every team sit there while the other two work.
const MATS = [
  [-1.8, 0.62],
  [1.85, 0.5],
];
const SEATS = [
  [MATS[0], 0.37, 0],
  [MATS[0], -0.16, -0.32],
  [MATS[0], -0.37, 0.02],
  [MATS[0], 0.18, -0.32],
  [MATS[1], -0.37, 0.02],
  [MATS[1], 0.16, -0.32],
];
const seatOf = ({ x, z }, team, i) => {
  const [mat, right, away] = SEATS[team * 2 + (i % 2)];
  return { at: [x + mat[0] + right, z + mat[1] + away], mat: [x + mat[0], z + mat[1] + 0.1] };
};
const MEAL = ["eat", "drink", "eat", "laughSitting", "drink"];

// A loaf and a cup belong to every seat. They stand there until somebody takes one of them, and are put back afterwards.
const A_HELPING = 11;
const REACHES_FOR_IT = 0.6;
const BESIDE_THEM = { loaf: [0.17, 0.13], cup: [0.23, 0.05] };
const IN_THE_MEAL = { eat: "loaf", drink: "cup" };
const seated = new Set();
function seatThings(quarry, team, i, held, share = 0) {
  const { at, mat } = seatOf(quarry, team, i);
  const turn = toward(at, mat);
  const spot = ([right, ahead], y) => ({
    x: at[0] - Math.cos(turn) * right + Math.sin(turn) * ahead,
    y: groundHeight(...at) + y,
    z: at[1] + Math.sin(turn) * right + Math.cos(turn) * ahead,
    turn,
  });
  for (const [thing, lies] of Object.entries(BESIDE_THEM)) {
    if (thing !== held || share < 1) {
      moves(thing, spot(lies, 0.05), spot([0.09, 0.13], 0.21), thing === held ? share : 0);
    }
  }
}

function sitAndEat(quarry, team, i) {
  const { at, mat } = seatOf(quarry, team, i);
  const number = crewNumber(team, i);
  // Everybody eats and drinks in an order of their own.
  const since = quarry.time / A_HELPING + number * 0.37;
  const into = (since % 1) * A_HELPING;
  const job = MEAL[(Math.floor(since) + number) % MEAL.length];
  const held = IN_THE_MEAL[job];
  const share = Math.min(1, into / REACHES_FOR_IT, (A_HELPING - into) / REACHES_FOR_IT);
  seated.add(team * 2 + (i % 2));
  seatThings(quarry, team, i, held, share);
  const does = held && share < 1 ? "sit" : job;
  drawAtWork(...at, toward(at, mat), does, number, quarry.time * 3 + number * 5.3, { eases: true });
}

function emptySeats(quarry) {
  for (let seat = 0; seat < SEATS.length; seat++) {
    if (!seated.has(seat)) {
      seatThings(quarry, Math.floor(seat / 2), seat % 2);
    }
  }
  seated.clear();
}

function drawMeals(quarry, seconds) {
  MATS.forEach(([right, away], i) =>
    mealThings({ x: quarry.x + right, z: quarry.z + away }, FIRST + i, quarry.time),
  );
  if (!peopleShow(quarry.x, 4)) {
    return;
  }
  for (let team = 0; team < TEAMS; team++) {
    const { shift, changing } = teamAt(seconds, team);
    for (let i = 0; i < CREW.length; i++) {
      const pushing = i > 1 && seconds < EMPTIES_LEFT_AT(team) + SITS_DOWN;
      if (seconds < SPLIT.done ? i < 2 || pushing : changing || AT_WORK[shift].includes(i)) {
        continue;
      }
      if (seconds <= TIED_FROM - 2) {
        sitAndEat(quarry, team, i);
      }
    }
  }
}

// The two who have eaten get up and take over. The carrier puts down his last block before he goes to sit down.
function changePlaces(quarry, { team, shift, into, works, takes, brings }) {
  const goes = (i, from, to, start, end) => {
    const share = shareOf(into, start, end);
    const number = crewNumber(team, i);
    const { at, mat } = seatOf(quarry, team, i);
    if (share <= 0 && from === at) {
      sitAndEat(quarry, team, i);
    } else if (share <= 0) {
      drawAtWork(...from, toward(from, works), "watch", number, quarry.time * 3);
    } else if (share < 1) {
      walk(from, to, share, number, { group: number });
    } else {
      drawAtWork(...to, to === at ? toward(at, mat) : toward(to, works), "watch", number, quarry.time * 3);
    }
  };
  const bends = (i, share) =>
    drawAtWork(...works, Math.PI, "stoop", crewNumber(team, i), share * 100, { still: true });
  const [mason, carrier] = AT_WORK[shift];
  const [nextMason, nextCarrier] = AT_WORK[shift + 1];
  if (into >= GRABS) {
    goes(mason, works, seatOf(quarry, team, mason).at, GRABS, 4.5);
  } else {
    bends(mason, into / GRABS);
  }
  if (into > LAID_DOWN + 0.4) {
    goes(carrier, brings, seatOf(quarry, team, carrier).at, LAID_DOWN + 0.4, 5);
  }
  const [masonSat, carrierSat] = [seatOf(quarry, team, nextMason), seatOf(quarry, team, nextCarrier)];
  if (into < BLOCK_TAKES - GRABS) {
    goes(nextMason, masonSat.at, works, 0.7, BLOCK_TAKES - GRABS);
  } else {
    bends(nextMason, (into - BLOCK_TAKES + GRABS) / GRABS);
  }
  goes(nextCarrier, carrierSat.at, takes, 0.4, 4.6);
}

// ---- The empty sledges ----

const PARKED = 2.35;
const PARKED_APART = 1.15;
const PUSHES_FROM = 0.6;
const SITS_DOWN = 5; // seconds, on the way from the sledge to the mat
const sledgeX = (x, team, seconds) =>
  between(x + PARKED + team * PARKED_APART, x + (team - 1) * APART, emptySledgeAt(seconds, team));

// Two men push each empty sledge from where it stood to its team, and then sit down to eat.
function bringEmpties(quarry, seconds) {
  const { x, z, time } = quarry;
  for (let team = 0; team < TEAMS; team++) {
    const at = sledgeX(x, team, seconds);
    const come = emptySledgeAt(seconds, team);
    const since = seconds - EMPTIES_LEFT_AT(team);
    if (come <= 0 || since > SITS_DOWN) {
      continue;
    }
    for (const i of [2, 3]) {
      const number = crewNumber(team, i);
      const place = [at + PUSHES_FROM, z + SLEDGE_AWAY + (i === 2 ? 0.12 : -0.12)];
      if (come < 1) {
        const pushed = x + PARKED + team * PARKED_APART - at;
        drawWalking(...place, HEADS_OUT, pushed + i * 0.05, number, {
          load: "push",
          amount: 0.7,
          beat: time * 3,
        });
      } else {
        walk(place, seatOf(quarry, team, i).at, since / SITS_DOWN, number, { group: number });
      }
    }
  }
}

// ---- The last month ----

// Two pull on the rope and two push: how far before the sledge each of them walks, and how far to the side.
const CREW = [
  [0.72, 0.13],
  [0.72, -0.13],
  [-0.6, 0.12],
  [-0.6, -0.12],
];
const HEADS_OUT = -Math.PI / 2;
const crewNumber = (team, i) => (i < 2 ? FIRST + team * 2 + i : FIRST + 10 + team * 2 + i);

// Once a load is tied, two men go to its rope. The two who sat on the mat come to push.
function crewGathers({ x, z, time }, team, seconds, starts) {
  const ready = smooth(shareOf(seconds, TIED, GATHERED - 1));
  for (const [ahead, side] of ready > 0.02 ? CREW.slice(0, 2) : []) {
    const sledge = [x + (team - 1) * APART, z + SLEDGE_AWAY];
    drawRope(sledge, [sledge[0] - ahead * ready, sledge[1] + side * ready], 0);
  }
  CREW.forEach(([ahead, side], i) => {
    const place = [x + (team - 1) * APART - ahead, z + SLEDGE_AWAY + side];
    const pusher = i > 1;
    const from = pusher ? seatOf({ x, z }, team, i).at : starts[i];
    const share = pusher
      ? shareOf(seconds, TIED_FROM - 2, GATHERED - (2 - team) * 0.8)
      : shareOf(seconds, TIED, GATHERED);
    if (share <= 0) {
      return;
    }
    if (share < 1) {
      walk(from, place, share, crewNumber(team, i));
    } else {
      drawAtWork(...place, HEADS_OUT, i % 2 ? "watch" : "talk", crewNumber(team, i), time * 3 + i);
    }
  });
}

// A road through these points, with its corners rounded off. It goes on in a straight line before its beginning.
export function roadAlong(points) {
  const legs = points.slice(1).map((to, i) => Math.hypot(to[0] - points[i][0], to[1] - points[i][1]));
  const spotAt = (far) => {
    let leg = 0;
    let left = far;
    while (leg < legs.length - 1 && left > legs[leg]) {
      left -= legs[leg++];
    }
    const [from, to] = [points[leg], points[leg + 1]];
    return [0, 1].map((axis) => between(from[axis], to[axis], left / legs[leg]));
  };
  return {
    long: legs.reduce((sum, leg) => sum + leg, 0),
    at(far) {
      const [before, here, after] = [-ROUNDED, 0, ROUNDED].map((step) => spotAt(far + step));
      const [x, z] = [0, 1].map((axis) => (before[axis] + here[axis] * 2 + after[axis]) / 4);
      return { x, z, heading: toward(before, after) };
    },
  };
}

function haulToTheRaft({ x, z, spot, time }, seconds) {
  put("trench", x, z, { lift: 0.065, size: [1.24, 1, 1] });
  // The way down to the river runs between the end of the rock and the city wall.
  const roadX = spot.x - ROAD;
  const raftX = spot.x - RAFT;
  const quayZ = riverZ(raftX) + riverHalfWidth(raftX) + 0.35;
  const raftZ = quayZ - 0.85;
  const deck = waterTop() + 0.05 + Math.sin(time * 1.1) * 0.01;
  passes("quarry raft", raftX, raftZ - riverZ(raftX), 0.95, 0.4, 0);
  putThing("raft", raftX, deck, raftZ, Math.PI / 2, 1.2);
  const people = peopleShow(spot.x, 4);
  for (let sledge = 0; sledge < TEAMS; sledge++) {
    const { way, effort, linedUp, handing, onSledge, onRaft } = haulAt(seconds, sledge);
    const lane = raftX + (sledge - 1) * LANE;
    const follow = roadAlong([
      [x + (sledge - 1) * APART, z + SLEDGE_AWAY],
      [roadX, z + SLEDGE_AWAY],
      [roadX, quayZ + 2.4],
      [lane, quayZ + 1.3],
      [lane, quayZ + 0.85],
    ]);
    const gone = way * follow.long;
    const { x: sledgeX, z: sledgeZ, heading: pointed } = follow.at(gone);
    drawSledge(onSledge, sledgeX, sledgeZ, pointed + Math.PI / 2, onSledge === A_LOAD ? 1 : 0);
    drawStack(onRaft, lane, deck + 0.085, raftZ);
    if (!people) {
      continue;
    }
    if (sledge === 1) {
      speaksFrom("quarry", sledgeX + 0.3, sledgeZ);
    }
    // Two pull on the rope and two push. Then all four stand in a line and hand the blocks over.
    const crew = CREW.map(([ahead, side]) => {
      const { x: manX, z: manZ, heading } = follow.at(gone + ahead);
      return { ahead, heading, at: [manX + Math.cos(heading) * side, manZ - Math.sin(heading) * side] };
    });
    const lineAt = (i) => [lane + (i % 2 ? 0.13 : -0.13), between(quayZ + 0.42, quayZ - 0.28, i / 3)];
    crew.forEach(({ ahead, heading, at }, i) => {
      const number = crewNumber(sledge, i);
      const place = lineAt([2, 3, 0, 1][i]);
      if (way <= 0) {
        drawAtWork(...at, heading, i % 2 ? "watch" : "talk", number, time * 3 + i);
      } else if (way < 1) {
        const load = ahead > 0 ? "haul" : "push";
        const beat = time * 3 + i * 2.1;
        drawWalking(...at, heading, gone + i * 0.06, number, { load, amount: effort, beat });
      } else if (linedUp < 1) {
        const beside = [place[0] + (i % 2 ? 0.2 : -0.2), at[1]];
        const from = ahead > 0 ? at : linedUp < 0.3 ? at : beside;
        const share =
          ahead > 0 ? linedUp : shareOf(linedUp, linedUp < 0.3 ? 0 : 0.3, linedUp < 0.3 ? 0.3 : 1);
        walk(from, ahead < 0 && linedUp < 0.3 ? beside : place, share, number);
      } else {
        const busy = onRaft < A_LOAD;
        const turn = i % 2 ? -Math.PI / 2 : Math.PI / 2;
        const job = busy ? "handOver" : i % 3 ? "talk" : "watch";
        drawAtWork(...place, turn, job, number, time * 3 + i, { still: busy });
      }
    });
    // The ropes lie on the ground until they are taken up, and are dropped beside the raft.
    const taut = Math.min(1, effort * 4, way > 0 ? 1 : 0) * (1 - Math.min(1, linedUp * 3));
    for (const { at } of crew.slice(0, 2)) {
      drawRope([sledgeX, sledgeZ], at, taut);
    }
    // Every block goes from hand to hand.
    for (let i = 0; i < A_LOAD && handing > 0; i++) {
      const share = (handing - i * HANDED_EVERY) / IN_THE_LINE;
      if (share > 0 && share < 1) {
        const top = groundHeight(sledgeX, sledgeZ) + 0.02 + ON_SLEDGE;
        const lay = spotInStack(A_LOAD - 1 - i, sledgeX, top, sledgeZ, pointed + Math.PI / 2);
        const goesTo = spotInStack(i, lane, deck + 0.085, raftZ);
        const alongTheLine = (at) => ({
          x: lane + Math.sin(at * Math.PI * 3) * 0.03,
          y: groundHeight(lane, sledgeZ) + 0.44,
          z: between(sledgeZ - 0.1, raftZ, at),
          turn: 0,
        });
        if (share < 0.2) {
          moves("smallBlock", lay, alongTheLine(0.2), share / 0.2);
        } else if (share > 0.8) {
          moves("smallBlock", alongTheLine(0.8), goesTo, (share - 0.8) / 0.2);
        } else {
          moves("smallBlock", alongTheLine(share), alongTheLine(share), 0);
        }
      }
    }
  }
}

export function drawRope([fromX, fromZ], [toX, toZ], taut) {
  const long = Math.hypot(toX - fromX, toZ - fromZ);
  const [x, z] = [(fromX + toX) / 2, (fromZ + toZ) / 2];
  putThing(
    "rope",
    x,
    groundHeight(x, z) + between(0.03, 0.27, taut * (1 - ropesDown())),
    z,
    Math.atan2(fromZ - toZ, toX - fromX),
    [long, 1, 1],
  );
}

export function animateQuarry(time) {
  const spot = workSpot("quarry");
  if (!landShows(spot.x)) {
    return;
  }
  const now = workAt(spot.x);
  const hands = handsIn("quarry", now);
  const x = spot.x - 2.15;
  const z = spot.z + 2.25;
  put("graniteFloor", x, z, { lift: 0 });
  if (!hands) {
    put("sandDrift", x - 0.3, z, { size: 1.3 });
    put("chips", x + 0.6, z + 0.3, { size: 1.2 });
    return;
  }
  const quarry = { x, z, spot, now, hands, time };
  if (state.site?.type === "obelisks") {
    cutGreatStone(quarry);
    return;
  }
  const seconds = worked(now);
  const broken = Math.round(shareOf(seconds, ROCK.outlined, A_MONTH * 2.7) * 7);
  for (let i = 0; i < broken; i++) {
    // Behind the stone and at its ends, out of the way of whoever carries.
    const [along, away] = i < 4 ? [-1.1 + i * 0.72, -0.84] : [i % 2 ? 1.32 : -1.32, i * 0.3 - 1.5];
    put("chips", x + along, z + away, { turn: i, size: 1 + hands * 0.08 });
  }
  if (now.month === 4) {
    haulToTheRaft(quarry, seconds);
    return;
  }
  drawMeals(quarry, seconds);
  if (now.month === 1) {
    freeTheStone(quarry, seconds);
    for (let team = 0; team < TEAMS; team++) {
      drawSledge(0, sledgeX(x, team, seconds), z + SLEDGE_AWAY, 0, 0);
    }
  } else {
    squareAndStack(quarry, seconds);
    if (peopleShow(x, 4)) {
      bringEmpties(quarry, seconds);
    }
  }
  emptySeats(quarry);
  if (peopleShow(spot.x, 4)) {
    speaksFrom("quarry", x - 0.75, z - 0.62);
    const roadX = spot.x - ROAD;
    const quay = [roadX, riverZ(roadX) + riverHalfWidth(roadX) + 0.45];
    drawCarrier([x + 1.25, z - 0.5], [x + 1.3, z + 1.95], JOB_NUMBERS + 160, time, "basket");
    drawCarrier(quay, [x - 1.3, z - 0.75], JOB_NUMBERS + 161, time, "waterYoke");
  }
}
