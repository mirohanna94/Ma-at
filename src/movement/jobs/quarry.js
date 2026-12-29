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
import {
  A_LOAD,
  AT_WORK,
  blocksCutOff,
  blocksOnSledge,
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
import { workAt } from "../river-clock.js";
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
const ON_SLEDGE = 0.1;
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

function walk(from, to, share, number, { holding, ...more } = {}) {
  const x = between(from[0], to[0], share);
  const z = between(from[1], to[1], share);
  const turn = toward(from, to);
  const way = WAYS_TO_CARRY[number % 3];
  const load = holding ? way.load : more.load;
  drawWalking(x, z, turn, Math.hypot(to[0] - from[0], to[1] - from[1]) * share, number, { ...more, load });
  if (holding) {
    const [sin, cos] = [Math.sin(turn), Math.cos(turn)];
    const lies = way.right ? turn + Math.PI / 2 : turn;
    putThing(
      holding,
      x + sin * way.ahead - cos * way.right,
      groundHeight(x, z) + way.up,
      z + cos * way.ahead + sin * way.right,
      lies,
    );
  }
}

// The first so many blocks of a stack, on something that points any way.
function drawStack(many, x, y, z, turn = 0) {
  if (many === A_LOAD) {
    putThing("blockStack", x, y, z, turn);
    return;
  }
  for (let i = 0; i < many; i++) {
    const [along, up, across] = blockInStack(i);
    const [cos, sin] = [Math.cos(turn), Math.sin(turn)];
    putThing("smallBlock", x + along * cos + across * sin, y + up, z - along * sin + across * cos, turn);
  }
}

function drawSledge(many, x, z, turn, roped) {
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
  if (!peopleShow(x, 4)) {
    return;
  }
  for (let i = 0; i < TEAMS * 2; i++) {
    const [manX, manZ] = splitterAt(x, z, i);
    const job = raised > 0 && i % 2 ? "hoe" : cut < 0.35 ? "dress" : "maul";
    worker(manX, manZ, [manX, z], job, 140 + i, time, { of: "stone" });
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
      const rough = 1 + 0.3 * (1 - shareOf(into, 0, SQUARED));
      const size = BLOCK.map((side) => side * rough);
      put(into < SQUARED ? "roughGranite" : "smallBlock", ...lies, {
        size: into < SQUARED ? size : 1,
        lift: 0.05,
      });
    }
    if (!people) {
      continue;
    }
    const mason = splitterAt(x, z, team * 2);
    const carrier = splitterAt(x, z, team * 2 + 1);
    if (seconds < SPLIT.apart) {
      // Two at a time pound the line, from both sides, and the others wait for the crack.
      const busy = seconds < SPLIT.second ? 0 : 1;
      [mason, carrier].forEach((spot, i) => {
        const job = team === busy ? "maul" : "watch";
        worker(...spot, [x + (busy - 0.5) * PIECE, z], job, 140 + team * 2 + i, time, { of: "stone" });
      });
    } else if (seconds < SPLIT.spread) {
      [mason, carrier].forEach((spot, i) =>
        worker(...spot, [spot[0], z], "hoe", 140 + team * 2 + i, time, { of: "stone" }),
      );
    } else if (seconds < SPLIT.inTwo) {
      const share = shareOf(seconds, SPLIT.spread, SPLIT.inTwo);
      walk(mason, works, share, number);
      // Round the end of the row, or through the gap that has just been made.
      const gap = [x + (team === 0 ? -0.39 : team === 1 ? 0.39 : 1.12), z];
      if (share < 0.5) {
        walk(carrier, gap, share * 2, number + 1);
      } else {
        walk(gap, takes, share * 2 - 1, number + 1);
      }
    } else if (seconds < SPLIT.done) {
      worker(...works, [middle, z], "maul", 140 + team * 2, time, { of: "stone" });
      worker(...takes, [middle, z], "watch", 141 + team * 2, time);
    } else {
      const rests = [middle - 0.12, z + 0.5];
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
        if (squaring) {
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
      const its = { takes, brings, middle, sledgeZ, time, into, carrying, changing };
      carryBlocks({ ...its, number: crewNumber(team, carrierIs) }, seconds);
    }
  }
}

// Old men are slower at it than young ones.
const beatOf = (number, time) => time * 3 * workerLook(number).pace + number * 1.7;

// Takes the block that the mason has just finished to the sledge, and is back before the next one is ready.
function carryBlocks({ takes, brings, middle, sledgeZ, time, number, into, carrying, changing }, seconds) {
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
  } else if (into < CARRIED) {
    walk(takes, brings, into / CARRIED, number, { holding: "smallBlock" });
  } else if (into < LAID_DOWN + 0.4) {
    const down = between(40, 15, shareOf(into, CARRIED, LAID_DOWN));
    drawAtWork(...brings, toward(brings, [middle, sledgeZ]), "lift", number, down);
    if (into < LAID_DOWN) {
      const z = brings[1] + 0.2;
      putThing("smallBlock", brings[0], groundHeight(brings[0], z) + down / 100, z);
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

function sitAndEat(quarry, team, i) {
  const { at, mat } = seatOf(quarry, team, i);
  const number = crewNumber(team, i);
  // Everybody eats and drinks in an order of their own.
  const helping = Math.floor(quarry.time / 11 + number * 0.37);
  const job = MEAL[(helping + number) % MEAL.length];
  drawAtWork(...at, toward(at, mat), job, number, quarry.time * 3 + number * 5.3, { eases: true });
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
  const [mason, carrier] = AT_WORK[shift];
  const [nextMason, nextCarrier] = AT_WORK[shift + 1];
  goes(mason, works, seatOf(quarry, team, mason).at, 0.3, 4.4);
  if (into > LAID_DOWN + 0.4) {
    goes(carrier, brings, seatOf(quarry, team, carrier).at, LAID_DOWN + 0.4, 5);
  }
  const [masonSat, carrierSat] = [seatOf(quarry, team, nextMason), seatOf(quarry, team, nextCarrier)];
  goes(nextMason, masonSat.at, works, 0.8, 4.9);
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
function roadAlong(points) {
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
    if (way > 0 && way < 1) {
      for (const { at } of crew.slice(0, 2)) {
        drawRope([sledgeX, sledgeZ], at);
      }
    }
    // Every block goes from hand to hand.
    for (let i = 0; i < A_LOAD && handing > 0; i++) {
      const share = (handing - i * HANDED_EVERY) / IN_THE_LINE;
      if (share > 0 && share < 1) {
        const from = sledgeZ - 0.1;
        const swings = Math.sin(share * Math.PI * 3) * 0.03;
        const ends = Math.sin(Math.min(1, Math.min(share, 1 - share) * 5) * (Math.PI / 2));
        const low = groundHeight(lane, sledgeZ) + 0.2;
        putThing("smallBlock", lane + swings, low + ends * 0.24, between(from, raftZ, share), 0);
      }
    }
  }
}

function drawRope([fromX, fromZ], [toX, toZ]) {
  const long = Math.hypot(toX - fromX, toZ - fromZ);
  const [x, z] = [(fromX + toX) / 2, (fromZ + toZ) / 2];
  putThing("rope", x, groundHeight(x, z) + 0.27, z, Math.atan2(fromZ - toZ, toX - fromX), [long, 1, 1]);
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
  if (peopleShow(spot.x, 4)) {
    speaksFrom("quarry", x - 0.75, z - 0.62);
    const roadX = spot.x - ROAD;
    const quay = [roadX, riverZ(roadX) + riverHalfWidth(roadX) + 0.45];
    drawCarrier([x + 1.35, z - 0.35], [x + 2.4, z - 0.75], JOB_NUMBERS + 160, time, "basket");
    drawCarrier(quay, [x - 1.3, z - 0.75], JOB_NUMBERS + 161, time, "waterYoke");
  }
}
