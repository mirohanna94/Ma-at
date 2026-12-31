// The stone that waits at Aswan, in stacks of eighteen blocks. It never comes or goes by itself. Three teams with a sledge each fetch
// it from the rock, drag it down to the bank, and hand it aboard a cedar boat that comes for it, block by block. The rules only say
// how many stacks there should be and whether they belong on the bank (src/rules/stone-boats.js). The teams work until it's so.
import { groundHeight } from "../art/ground.js";
import { putThing } from "../art/river-life-models.js";
import { CARGO_DECK } from "../art/sailing-boats.js";
import { IN_A_STACK } from "../art/small-blocks.js";
import { clamp } from "../lib/maths.js";
import { riverZ, workSpot } from "../map/geography.js";
import { fieldEdge, riverHalfWidth } from "../map/river-shape.js";
import { besideTheRock, landingSpot } from "../map/stone-landing.js";
import { state } from "../rules/state.js";
import { isAtTheBank, waitingAtQuarry } from "../rules/stone-boats.js";
import { STONE_SIZE } from "./boats.js";
import { moves } from "./errands.js";
import { drawRope, drawSledge, drawStack, ON_SLEDGE, roadAlong, spotInStack } from "./jobs/quarry.js";
import { drawOars } from "./metal-boats.js";
import { landShows, peopleShow, waterTop } from "./river-people.js";
import { bend, hullSize, passes } from "./river-traffic.js";
import { drawHand, goesTo, goesWith, newHand } from "./steady-crew.js";

const STONE_IN_STACK = 0.5;
const MOST_STACKS = 16;
const TEAMS = 3;
const NUMBERS = 36400;
const EVERY = 0.32; // seconds between one block and the next
const IN_THE_LINE = 1.9;
const HANDS_OVER = IN_A_STACK * EVERY + IN_THE_LINE;
const HAULS = 0.62;
const DRAGS_EMPTY = 0.85;
const FORMATION = [
  [0.72, 0.13],
  [0.72, -0.13],
  [-0.6, 0.12],
  [-0.6, -0.12],
]; // ahead of the sledge and to its side: two pull and two push
const CORRIDOR = -1.8; // from the rock towards the river, where nothing stands

const BOAT = 0.26;
const ON_DECK = [-0.34, 1.02];
const COMES_FROM = 24; // along the river, out of sight
const BOAT_PACE = 2.1;
const TURNS = 4.5; // seconds

let game = null;
let before = 0;
let stacks = []; // { at: "rock" or "bank", slot, taken, coming }
let teams = [];
let boat = null;

const between = (from, to, share) => from + (to - from) * share;
const smooth = (share) => share * share * (3 - 2 * share);
const wanted = () => Math.min(MOST_STACKS, Math.round(waitingAtQuarry() / STONE_IN_STACK));
const spotOf = ({ at, slot }) =>
  at === "bank" ? { ...landingSpot(slot), turn: 0 } : { ...besideTheRock(slot), turn: Math.PI / 2 };
const onTheGround = (spot) => ({ ...spot, y: groundHeight(spot.x, spot.z) });
// Every third place first, so that the teams don't work on top of each other.
const inTurn = (slot) => Math.floor(slot / 8) * 8 + [0, 3, 6, 1, 4, 7, 2, 5].indexOf(slot % 8);
const TURNS_TAKEN = Array.from({ length: MOST_STACKS * 2 }, (_, slot) => slot).sort(
  (one, other) => inTurn(one) - inTurn(other),
);
const freeSlot = (at) =>
  TURNS_TAKEN.find((slot) => !stacks.some((stack) => stack.at === at && stack.slot === slot));

// Where a team rests with its sledge when there's nothing to fetch.
const homeOf = (i) => {
  const { x, z } = workSpot("quarry");
  return [x - 3.1, z - 0.6 + i * 1.05];
};
const rockFace = () => {
  const { x, z } = workSpot("quarry");
  return { x: x + 2.75, z: z - 0.75, turn: 0 };
};

// ---- What there is to do ----

function newTeam(i) {
  const [x, z] = homeOf(i);
  return {
    i,
    sledge: { x, z, turn: Math.PI, load: 0 },
    hands: FORMATION.map((_, n) =>
      newHand(NUMBERS + i * 4 + n, x - 0.45 - (n % 2) * 0.3, z - 0.2 + n * 0.14),
    ),
    steps: [],
  };
}

function openGame() {
  const at = isAtTheBank() ? "bank" : "rock";
  stacks = Array.from({ length: wanted() }, (_, slot) => ({ at, slot }));
  teams = Array.from({ length: TEAMS }, (_, i) => newTeam(i));
  boat = null;
}

// Beside a stack, with room for a line of people in between.
const besideStack = (spot) => (spot.turn ? [spot.x + 0.78, spot.z] : [spot.x, spot.z + 0.72]);
// From one place to another by way of the corridor behind the quarry.
function wayBetween([fromX, fromZ], [toX, toZ]) {
  const lane = workSpot("quarry").z + CORRIDOR;
  return roadAlong([
    [fromX, fromZ],
    ...(Math.abs(fromX - toX) < 0.6
      ? []
      : [
          [fromX, lane],
          [toX, lane],
        ]),
    [toX, toZ],
  ]);
}

const goes = (to) => ({ kind: "goes", to });
const loads = (stack) => ({ kind: "loads", stack });
const unloads = (stack) => ({ kind: "unloads", stack });

function drag(team, stack) {
  const slot = freeSlot("bank");
  const there = { at: "bank", slot, taken: team.i, many: 0 };
  stack.taken = team.i;
  stacks.push(there);
  team.steps = [
    goes(besideStack(spotOf(stack))),
    loads(stack),
    goes(besideStack(spotOf(there))),
    unloads(there),
  ];
}

function cutNew(team) {
  const at = isAtTheBank() ? "bank" : "rock";
  const there = { at, slot: freeSlot(at), taken: team.i, many: 0 };
  stacks.push(there);
  const face = rockFace();
  team.steps = [
    goes([face.x - 0.95, face.z]),
    { kind: "loads", rock: face },
    goes(besideStack(spotOf(there))),
    unloads(there),
  ];
}

function giveWork() {
  const goal = wanted();
  const leaving = stacks.filter(({ ships }) => ships).length;
  let many = stacks.length - leaving - stacks.filter(({ hauled }) => hauled).length;
  for (const team of teams) {
    if (team.steps.length) {
      continue;
    }
    const free = (at) =>
      stacks
        .filter((stack) => stack.at === at && stack.taken === undefined)
        .sort((one, other) => inTurn(one.slot) - inTurn(other.slot))[0];
    if (many > goal && free("bank")) {
      boat ??= newBoat();
      if (boat.takes.length < 2 && !boat.leaves) {
        // Two that lie next to each other go on the same boat.
        const beside = boat.takes.length ? boat.takes[0].slot + 1 : -1;
        const next = stacks.find(
          ({ at, slot, taken }) => at === "bank" && slot === beside && taken === undefined,
        );
        const stack = next ?? free("bank");
        Object.assign(stack, { taken: team.i, ships: true });
        boat.takes.push(stack);
        boat.x ??= spotOf(stack).x - COMES_FROM;
        boat.goal ??= spotOf(stack).x;
        team.steps = [{ kind: "ships", stack, place: boat.takes.length - 1 }];
        many--;
        continue;
      }
    }
    if ((isAtTheBank() || many > goal) && free("rock")) {
      const stack = free("rock");
      stack.hauled = true;
      drag(team, stack);
    } else if (many < goal) {
      cutNew(team);
      many++;
    }
  }
}

// ---- Block by block ----

// People in a line between two places. Block number n leaves the one stack from the top and arrives in the other from the bottom.
function lineBetween(from, to, i) {
  const [dx, dz] = [to.x - from.x, to.z - from.z];
  const far = Math.hypot(dx, dz) || 1;
  const along = 0.16 + ((i + 0.5) / 4) * 0.68;
  const side = i % 2 ? 0.14 : -0.14;
  return {
    place: [from.x + dx * along + (dz / far) * side, from.z + dz * along - (dx / far) * side],
    turn: Math.atan2((-dz / far) * side, (dx / far) * side),
  };
}

function handOver(from, to, since, drawn) {
  const left = IN_A_STACK - clamp(Math.floor(since / EVERY) + 1, 0, IN_A_STACK);
  const come = clamp(Math.floor((since - IN_THE_LINE) / EVERY) + 1, 0, IN_A_STACK);
  if (drawn) {
    for (let n = come; n < IN_A_STACK - left; n++) {
      const share = clamp((since - n * EVERY) / IN_THE_LINE, 0, 1);
      const start = from.rock
        ? { x: from.x + 0.2, y: from.y + 0.12, z: from.z, turn: 0, size: 1 }
        : { ...spotInStack(IN_A_STACK - 1 - n, from.x, from.y, from.z, from.turn), size: 1 };
      const lands = to.size ?? 1;
      const [along, up, across] = [0, 0, 0];
      const end = { ...spotInStack(n, along, up, across, to.turn), size: lands };
      Object.assign(end, { x: to.x + end.x * lands, y: to.y + end.y * lands, z: to.z + end.z * lands });
      const inHands = (at) => ({
        x: between(from.x, to.x, at),
        y: between(from.y, to.y, at) + 0.42,
        z: between(from.z, to.z, at),
        turn: from.turn,
        size: between(1, lands, at),
      });
      if (share < 0.2) {
        moves("smallBlock", start, inHands(0.2), share / 0.2);
      } else if (share > 0.8) {
        moves("smallBlock", inHands(0.8), end, (share - 0.8) / 0.2);
      } else {
        moves("smallBlock", inHands(share), inHands(share), 0);
      }
    }
  }
  return { left, come, done: since >= HANDS_OVER };
}

// ---- A team ----

function lineUp(team, from, to, seconds) {
  const lines = team.hands.map((_, i) => lineBetween(from, to, i));
  team.faces = lines.map(({ turn }) => turn);
  return team.hands.map((hand, i) => goesTo(hand, lines[i].place, seconds)).every(Boolean);
}

const sledgeTop = ({ sledge }) => ({
  x: sledge.x,
  y: groundHeight(sledge.x, sledge.z) + 0.02 + ON_SLEDGE,
  z: sledge.z,
  turn: sledge.turn + Math.PI / 2,
});

const DOES = {
  goes(team, step, seconds, drawn) {
    const { sledge, hands } = team;
    step.way ??= wayBetween([sledge.x, sledge.z], step.to);
    step.far ??= 0;
    const placeOf = ([ahead, side]) => {
      const { x, z, heading } = step.way.at(step.far + ahead);
      return { at: [x + Math.cos(heading) * side, z - Math.sin(heading) * side], heading };
    };
    if (!step.ready) {
      step.ready = hands.map((hand, i) => goesTo(hand, placeOf(FORMATION[i]).at, seconds)).every(Boolean);
      team.does = "watch";
      team.faces = hands.map(() => placeOf([0, 0]).heading);
      return false;
    }
    step.fast = Math.min(1, (step.fast ?? 0) + seconds * 1.2);
    step.far = Math.min(step.way.long, step.far + seconds * step.fast * (sledge.load ? HAULS : DRAGS_EMPTY));
    const now = step.way.at(step.far);
    Object.assign(sledge, { x: now.x, z: now.z, turn: now.heading });
    hands.forEach((hand, i) => {
      const { at, heading } = placeOf(FORMATION[i]);
      goesWith(hand, at, heading, i < 2 ? "haul" : "push");
      if (drawn && i < 2) {
        drawRope([sledge.x, sledge.z], at, 1);
      }
    });
    if (step.far < step.way.long) {
      return false;
    }
    hands.forEach((hand) => Object.assign(hand, { walks: false, load: undefined }));
    return true;
  },
  loads(team, step, seconds, drawn) {
    const from = onTheGround(step.rock ? { ...step.rock, rock: true } : spotOf(step.stack));
    const to = sledgeTop(team);
    if (step.since === undefined) {
      step.since = lineUp(team, from, to, seconds) ? 0 : undefined;
      team.does = "watch";
      return false;
    }
    step.since += seconds;
    team.does = "handOver";
    const { left, come, done } = handOver(from, to, step.since, drawn);
    team.sledge.load = come;
    if (step.stack) {
      step.stack.many = left;
      if (done) {
        stacks.splice(stacks.indexOf(step.stack), 1);
      }
    }
    return done;
  },
  unloads(team, step, seconds, drawn) {
    const to = onTheGround(spotOf(step.stack));
    const from = sledgeTop(team);
    if (step.since === undefined) {
      step.since = lineUp(team, from, to, seconds) ? 0 : undefined;
      team.does = "watch";
      return false;
    }
    step.since += seconds;
    team.does = "handOver";
    const { left, come, done } = handOver(from, to, step.since, drawn);
    team.sledge.load = left;
    step.stack.many = come;
    if (done) {
      delete step.stack.taken;
    }
    return done;
  },
  ships(team, step, seconds, drawn) {
    const from = onTheGround(spotOf(step.stack));
    const to = deckSpot(step.place);
    if (step.since === undefined) {
      const inLine = lineUp(team, from, { ...to, ...ashore(to) }, seconds);
      team.does = "watch";
      step.since = inLine && boat.moored ? 0 : undefined;
      return false;
    }
    step.since += seconds;
    team.does = "handOver";
    const { left, come, done } = handOver(from, to, step.since, drawn);
    step.stack.many = left;
    boat.has[step.place] = come;
    if (done) {
      stacks.splice(stacks.indexOf(step.stack), 1);
      boat.full = (boat.full ?? 0) + 1;
    }
    return done;
  },
};

// ---- The boat ----

const newBoat = () => ({ takes: [], has: [0, 0], turn: Math.PI / 2 });
const edgeAt = (x) => (state.season === 0 ? fieldEdge(x) : riverHalfWidth(x));
const mooredOut = (x) => edgeAt(x) - 0.32;
// The last in the line stands at the water's edge, or up to the ankles in it.
const ashore = ({ x, z }) => ({ x, z: Math.max(z + 0.2, riverZ(x) + edgeAt(x) - 0.08) });
function deckSpot(place) {
  const forward = ON_DECK[place] * BOAT;
  const x = boat.moored ? boat.x : boat.goal;
  const z = boat.moored ? boat.z : riverZ(x) + mooredOut(x);
  const turn = boat.moored ? boat.turn : Math.PI / 2;
  return {
    x: x + Math.sin(turn) * forward,
    y: waterTop() + CARGO_DECK * BOAT,
    z: z + Math.cos(turn) * forward,
    turn: turn + Math.PI / 2,
    size: STONE_SIZE,
  };
}

function boatGoesOn(seconds, time) {
  if (!boat) {
    return;
  }
  const out = (x) => {
    const near = smooth(clamp(1 - Math.abs(x - boat.goal) / 6, 0, 1));
    return between(bend(x, 1.5), mooredOut(boat.goal), near);
  };
  const waitsFor = boat.takes.length;
  if (!boat.moored && !boat.leaves) {
    const left = boat.goal - boat.x;
    boat.x += Math.min(left, seconds * clamp(left * 0.9, 0.12, BOAT_PACE));
    boat.moored = left < 0.01;
  } else if (
    boat.moored &&
    boat.full === waitsFor &&
    !teams.some(({ steps }) => steps[0]?.kind === "ships")
  ) {
    Object.assign(boat, { moored: false, leaves: 0.001 });
  }
  if (boat.leaves) {
    boat.leaves += seconds;
    const turned = smooth(clamp(boat.leaves / TURNS, 0, 1));
    boat.turn = Math.PI / 2 + Math.PI * turned; // away from the bank
    boat.d = between(
      mooredOut(boat.goal),
      bend(boat.x, 1.1),
      smooth(clamp(boat.leaves / (TURNS * 1.3), 0, 1)),
    );
    boat.x -= seconds * BOAT_PACE * smooth(clamp((boat.leaves - TURNS * 0.6) / 4, 0, 1));
    if (boat.x < boat.goal - COMES_FROM) {
      boat = null;
      return;
    }
  } else {
    boat.d = out(boat.x);
  }
  boat.z = riverZ(boat.x) + boat.d;
  boat.y = waterTop() + Math.sin(time * 1.4) * 0.012;
  passes("stone boat", boat.x, boat.d, ...hullSize("cedarBoat", BOAT), seconds);
}

function drawBoat(time) {
  if (!boat || !landShows(boat.x)) {
    return;
  }
  const rows = boat.leaves > TURNS * 0.5;
  const tied = boat.moored || boat.leaves;
  const name = rows ? "cedarBoatRowing" : tied ? "cedarBoatTiedUp" : "cedarBoat";
  putThing(name, boat.x, boat.y, boat.z, boat.turn, BOAT);
  ON_DECK.forEach((along, place) => {
    const [x, z] = [boat.x + Math.sin(boat.turn) * along * BOAT, boat.z + Math.cos(boat.turn) * along * BOAT];
    drawStack(boat.has[place], x, boat.y + CARGO_DECK * BOAT, z, boat.turn + Math.PI / 2, STONE_SIZE);
  });
  if (rows) {
    drawOars({ position: boat, rotation: { y: boat.turn }, scale: { x: BOAT } }, time);
  }
}

// ---- Each frame ----

export function animateWaitingStone(time) {
  if (game !== state) {
    game = state;
    before = time;
    openGame();
  }
  const seconds = clamp(time - before, 0, 0.25);
  before = time;
  const { x } = workSpot("quarry");
  const seen = landShows(x);
  giveWork();
  boatGoesOn(seconds, time);
  // Somebody has to be there to be drawn, but nobody walks up from nowhere while the pharaoh looks on.
  const busy = stacks.length > 0 || state.at.quarry > 0 || teams.some(({ steps }) => steps.length);
  if (!seen || teams.here === undefined || busy) {
    teams.here = busy;
  }
  for (const team of teams) {
    const [step] = team.steps;
    if (step) {
      if (DOES[step.kind](team, step, seconds, seen)) {
        team.steps.shift();
      }
    } else {
      // They stay where they finished, and sit down beside their sledge.
      team.does = "sit";
      const { x: sledgeX, z: sledgeZ } = team.sledge;
      team.faces = team.hands.map((_, i) => (i % 2 ? Math.PI / 2 : -Math.PI / 2));
      team.hands.forEach((hand, i) =>
        goesTo(hand, [sledgeX + (i % 2 ? -0.42 : 0.42), sledgeZ + (i < 2 ? -0.2 : 0.2)], seconds),
      );
    }
  }
  drawBoat(time);
  if (!seen) {
    return;
  }
  for (const stack of stacks) {
    const { x: atX, y, z, turn } = onTheGround(spotOf(stack));
    drawStack(stack.many ?? IN_A_STACK, atX, y, z, turn);
  }
  if (!teams.here) {
    return;
  }
  const people = peopleShow(x, 5);
  for (const team of teams) {
    drawSledge(team.sledge.load, team.sledge.x, team.sledge.z, team.sledge.turn + Math.PI / 2, 0);
    if (people) {
      team.hands.forEach((hand, i) =>
        drawHand(hand, { does: team.does, turn: team.faces[i], load: hand.load, time, seconds }),
      );
    }
  }
}
