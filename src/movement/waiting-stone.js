// The stone that waits at Aswan, in stacks of eighteen blocks. It never comes or goes by itself. Three teams with a sledge each fetch
// it from the rock, drag it down to the bank, and hand it aboard a cedar boat that comes for it, block by block. The rules only say
// how many stacks there should be and whether they belong on the bank (src/rules/stone-boats.js). The teams work until it's so.
//
// There is one way for the sledges, from the stacks beside the rock to those on the bank. The teams stay in the same order on it:
// whoever goes to the bank first goes all the way in to the far end, and comes out last. So nobody has to get past anybody.
import { groundHeight } from "../art/ground.js";
import { lyingStill, putThing } from "../art/river-life-models.js";
import { CARGO_DECK } from "../art/sailing-boats.js";
import { IN_A_STACK } from "../art/small-blocks.js";
import { clamp } from "../lib/maths.js";
import { riverZ, workSpot } from "../map/geography.js";
import { fieldEdge, riverHalfWidth } from "../map/river-shape.js";
import { besideTheRock, IN_A_ROW, landingSpot, levelOf, placeInRow } from "../map/stone-landing.js";
import { state } from "../rules/state.js";
import { isAtTheBank, waitingAtQuarry } from "../rules/stone-boats.js";
import { STONE_SIZE } from "./boats.js";
import { carryOn, drawCarrying, drawWhatLies, newCarrying } from "./block-carriers.js";
import { drawRope, drawSledge, drawStack, ON_SLEDGE, roadAlong, spotInStack } from "./jobs/quarry.js";
import { bowAlong } from "./landing.js";
import { drawOars } from "./metal-boats.js";
import { landShows, peopleShow, waterTop } from "./river-people.js";
import { bend, hullSize, passes } from "./river-traffic.js";
import { drawHand, goesRound, goesWith, newHand } from "./steady-crew.js";

const STONE_IN_STACK = 0.5;
const MOST_STACKS = 16;
const TEAMS = 3;
const NUMBERS = 36400;
const HAULS = 0.62;
const DRAGS_EMPTY = 0.85;
const FORMATION = [
  [0.72, 0.13],
  [0.72, -0.13],
  [-0.6, 0.12],
  [-0.6, -0.12],
]; // ahead of the sledge and to its side: two pull and two push
const BESIDE = 0.88; // from the middle of a stack to the middle of a sledge, with room for people in between
const DEEP_IN = 6.2; // where the way begins, behind the last stack beside the rock
const KEEPS_OFF = 1.6; // between the middle of one sledge and the next, with their people
const PLACES_OFF = 3; // the same, in places for a stack
const LEVEL_HIGH = 0.309;
const HALF_SLEDGE = [0.35, 0.22];
const HALF_STACK = [0.23, 0.18];

const BOAT = 0.26;
const ON_DECK = [-0.34, 1.02];
const COMES_FROM = 24; // along the river, out of sight
const BOAT_PACE = 2.1;
const TURNS_IN_LENGTH = 1.3; // how far on she gets while she turns round
const HOMEWARDS = 1.1; // from the middle of the river
const GATHERS_WAY = 5; // seconds

let game = null;
let before = 0;
let stacks = []; // { at: "rock" or "bank", slot, many: blocks so far }
let teams = []; // in the order in which they stand on the way, from the rock to the bank
let boat = null;

const between = (from, to, share) => from + (to - from) * share;
const smooth = (share) => share * share * (3 - 2 * share);
const wanted = () => Math.min(MOST_STACKS, Math.round(waitingAtQuarry() / STONE_IN_STACK));
const spotOf = ({ at, slot }) =>
  at === "bank" ? { ...landingSpot(slot), turn: 0 } : { ...besideTheRock(slot), turn: Math.PI / 2 };
const onTheGround = (spot) => ({
  ...spot,
  y: groundHeight(spot.x, spot.z) + (spot.level ?? 0) * LEVEL_HIGH,
});

// ---- The way of the sledges ----

let theWay = null;
function wayOfSledges() {
  if (!theWay) {
    const { x, z } = workSpot("quarry");
    const spurX = besideTheRock(0).x + BESIDE;
    const bank = Array.from({ length: IN_A_ROW }, (_, place) => landingSpot(place));
    const points = [
      [spurX, z + DEEP_IN],
      [spurX, bank[0].z + BESIDE],
      ...bank.map((spot) => [spot.x, spot.z + BESIDE]),
    ];
    const passed = [0];
    for (let i = 1; i < points.length; i++) {
      passed.push(
        passed[i - 1] + Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]),
      );
    }
    theWay = { ...roadAlong(points), z: z + DEEP_IN, x, bank, passed };
  }
  return theWay;
}
// How far along the way a sledge stands beside a stack, or behind this point along the river.
const farTo = ({ at, slot }) =>
  at === "bank" ? wayOfSledges().passed[placeInRow(slot) + 2] : wayOfSledges().z - besideTheRock(slot).z;
function farBehind(x) {
  const { bank, passed } = wayOfSledges();
  const place = clamp(Math.floor((x - bank[0].x) / (bank[1].x - bank[0].x)), 0, IN_A_ROW - 2);
  return passed[place + 2] + x - bank[place].x;
}

// New stone comes out of the rock itself, or from the blocks that lie in front of it (markQuarry in src/art/land-marks.js).
const CUT_AT = [
  { along: -0.94, away: -1.03, crews: 1 },
  { along: 0.9, away: -1.03, crews: 3 },
  { along: 2.7, away: -1.1, crews: 0 },
];

// ---- What there is to do ----

function newTeam(i) {
  const far = farTo({ at: "rock", slot: 6 - i * PLACES_OFF });
  const { x, z, heading } = wayOfSledges().at(far);
  return {
    i,
    far,
    sledge: { x, z, turn: heading, load: 0 },
    hands: FORMATION.map((_, n) => newHand(NUMBERS + i * 4 + n, ...sitsAt({ x, z, turn: heading }, n))),
    steps: [],
  };
}
// On both sides of the sledge.
function sitsAt({ x, z, turn }, n) {
  const [ahead, side] = [n < 2 ? 0.15 : -0.15, n % 2 ? 0.38 : -0.38];
  return [
    x + Math.sin(turn) * ahead + Math.cos(turn) * side,
    z + Math.cos(turn) * ahead - Math.sin(turn) * side,
  ];
}

function openGame() {
  const at = isAtTheBank() ? "bank" : "rock";
  stacks = [];
  for (let i = wanted(); i > 0; i--) {
    stacks.push({ at, slot: freeSlots(at)[0] });
  }
  teams = Array.from({ length: TEAMS }, (_, i) => newTeam(i));
  boat = null;
}

const goes = (to) => ({ kind: "goes", to });
const loads = (stack) => ({ kind: "loads", stack });
const unloads = (stack) => ({ kind: "unloads", stack });

const stackAt = (at, slot) => stacks.find((stack) => stack.at === at && stack.slot === slot);
// Places for a stack: on the ground first, on the bank from the far end and beside the rock from the near one.
function freeSlots(at) {
  const fromTheEnd = at === "bank" ? -1 : 1;
  return Array.from({ length: IN_A_ROW * 2 }, (_, slot) => slot)
    .filter((slot) => !stackAt(at, slot) && (slot < IN_A_ROW || stackAt(at, slot - IN_A_ROW)))
    .sort(
      (one, other) => levelOf(one) - levelOf(other) || (placeInRow(one) - placeInRow(other)) * fromTheEnd,
    );
}
// Stacks with nothing on top of them, the highest first.
const topStacks = (at) =>
  stacks
    .filter((stack) => stack.at === at && !stackAt(at, stack.slot + IN_A_ROW))
    .sort(
      (one, other) =>
        levelOf(other.slot) - levelOf(one.slot) || placeInRow(other.slot) - placeInRow(one.slot),
    );
// So many of them that the teams have room next to each other, in the order in which the teams stand on the way.
function wellApart(all, slotOf, most, at) {
  const chosen = [];
  for (const one of all) {
    const place = placeInRow(slotOf(one));
    if (
      chosen.length < most &&
      chosen.every((other) => Math.abs(placeInRow(slotOf(other)) - place) >= PLACES_OFF)
    ) {
      chosen.push(one);
    }
  }
  return chosen.sort(
    (one, other) => (placeInRow(slotOf(one)) - placeInRow(slotOf(other))) * (at === "bank" ? 1 : -1),
  );
}
const itself = (slot) => slot;
const newStack = (at, slot) => {
  const stack = { at, slot, many: 0 };
  stacks.push(stack);
  return stack;
};

// Everybody begins together, so the work is shared out once they have all finished.
function giveWork() {
  if (!teams.some(({ steps }) => steps.some(({ aside }) => !aside))) {
    const more = wanted() - stacks.length;
    const onTheBank = topStacks("bank");
    const beside = topStacks("rock");
    if (more < 0 && onTheBank.length) {
      callTheBoat(onTheBank, -more);
    } else if ((isAtTheBank() || more < 0) && beside.length) {
      dragToTheRiver(beside, isAtTheBank() ? TEAMS : -more);
    } else if (more > 0) {
      cutNew(isAtTheBank() ? "bank" : "rock", more);
    }
  }
  makeRoom();
}

function callTheBoat(onTheBank, most) {
  if (boat) {
    return;
  }
  // Two that lie next to each other go on the same boat.
  const [first] = onTheBank;
  const next = onTheBank.find(
    ({ slot }) => most > 1 && Math.abs(placeInRow(slot) - placeInRow(first.slot)) === 1,
  );
  const takes = [first, ...(next ? [next] : [])].sort(
    (one, other) => placeInRow(one.slot) - placeInRow(other.slot),
  );
  const { x } = spotOf(takes[0]);
  boat = { takes, has: [0, 0], turn: Math.PI / 2, x: x - COMES_FROM, goal: x };
  takes.forEach((stack, place) => {
    teams[TEAMS - takes.length + place].steps = [{ kind: "ships", stack, place }];
  });
}

function dragToTheRiver(beside, most) {
  const some = (many) => ({
    from: wellApart(beside, ({ slot }) => slot, many, "rock"),
    to: wellApart(freeSlots("bank"), itself, many, "bank"),
  });
  const all = some(Math.min(most, TEAMS));
  const { from, to } = some(Math.min(all.from.length, all.to.length));
  from.forEach((stack, i) => {
    const there = newStack("bank", to[i]);
    teams[TEAMS - from.length + i].steps = [
      goes(farTo(stack)),
      loads(stack),
      goes(farTo(there)),
      unloads(there),
    ];
  });
}

function cutNew(at, most) {
  const crews = state.at.quarry || TEAMS;
  const able = teams.filter(({ i }) => crews >= CUT_AT[i].crews);
  const places = wellApart(freeSlots(at), itself, Math.min(most, able.length), at);
  const working = at === "bank" ? able.slice(-places.length) : able.slice(0, places.length);
  const { x, z } = workSpot("quarry");
  working.forEach((team, i) => {
    const { along, away } = CUT_AT[team.i];
    const there = newStack(at, places[i]);
    team.steps = [
      goes(farBehind(x + along)),
      { kind: "loads", rock: { x: x + along, z: z + away, turn: 0 } },
      goes(farTo(there)),
      unloads(there),
    ];
  });
}

// Whoever has nothing to do moves out of the way of the others, and of nobody else.
const headsFor = ({ steps: [step], far }) => (step?.kind === "goes" ? step.to : far);
function makeRoom() {
  const idle = ({ steps }) => !steps.length || steps[0].aside;
  for (let round = 0; round < TEAMS; round++) {
    teams.forEach((team, i) => {
      if (!idle(team)) {
        return;
      }
      const least = i > 0 ? headsFor(teams[i - 1]) + KEEPS_OFF : -Infinity;
      const most = i < TEAMS - 1 ? headsFor(teams[i + 1]) - KEEPS_OFF : Infinity;
      const goal = Math.min(most, Math.max(least, headsFor(team)));
      if (Math.abs(goal - headsFor(team)) > 0.02) {
        team.steps = [{ ...goes(goal), aside: true }];
      }
    });
  }
}

// ---- Block by block ----

const SIDE_BY_SIDE = [-0.12, 0.12, -0.36, 0.36];
const FROM_THE_EDGE = 0.13; // to the feet of whoever bends over it
const OF_A_STACK = 0.18; // from its middle to its edge
const OF_A_SLEDGE = 0.22;

// Where people stand between two places: each has a lane, to take a block at one end of it and put it down at the other.
function lanesBetween(from, to) {
  const [dx, dz] = [to.x - from.x, to.z - from.z];
  const far = Math.hypot(dx, dz) || 1;
  const [first, last] = [from.edge + FROM_THE_EDGE, far - to.edge - FROM_THE_EDGE];
  const middle = (first + last) / 2;
  const [takes, puts] = first < last ? [first, last] : [middle, middle];
  return SIDE_BY_SIDE.map((side) => {
    const at = (along) => [
      from.x + (dx / far) * along + (dz / far) * side,
      from.z + (dz / far) * along - (dx / far) * side,
    ];
    return { take: at(takes), put: at(puts) };
  });
}

// Block number n of a stack there, on the ground, on a sledge or on deck.
const blockIn = (spot) => (n) => {
  const { size = 1 } = spot;
  const { x, y, z, turn } = spotInStack(n, 0, 0, 0, spot.turn);
  return { x: spot.x + x * size, y: spot.y + y * size, z: spot.z + z * size, turn, size };
};
const outOfTheRock =
  ({ x, y, z }) =>
  () => ({ x, y: y + 0.12, z, turn: 0 });

// First everybody goes to their place, and then they carry.
function handOver(team, step, from, to, seconds) {
  if (!step.carrying) {
    const lanes = lanesBetween(from, to);
    team.does = "watch";
    team.faces = lanes.map(() => Math.atan2(from.x - to.x, from.z - to.z));
    const ready = team.hands
      .map((hand, i) => goesRound(hand, lanes[i].take, seconds, inTheWay()))
      .every(Boolean);
    if (ready && !step.waits) {
      team.hands.forEach((hand, i) => (hand.turn = hand.faces ?? team.faces[i]));
      const takes = from.rock ? outOfTheRock(from) : blockIn(from);
      step.carrying = newCarrying(IN_A_STACK, takes, blockIn(to.deck ?? to), lanes);
    }
    return false;
  }
  return carryOn(step.carrying, team.hands, seconds);
}

// ---- A team ----

// What people walk round: the sledges, and the stacks.
function inTheWay() {
  const lies = ({ x, z, turn }, [long, wide]) => ({ x, z, turn, long, wide });
  return [
    ...teams.map(({ sledge }) => lies({ ...sledge, turn: sledge.turn + Math.PI / 2 }, HALF_SLEDGE)),
    ...stacks
      .filter(({ slot, many }) => slot < IN_A_ROW && many !== 0)
      .map((stack) => lies(spotOf(stack), HALF_STACK)),
  ];
}

const sledgeTop = ({ sledge }) => ({
  x: sledge.x,
  y: groundHeight(sledge.x, sledge.z) + 0.02 + ON_SLEDGE,
  z: sledge.z,
  turn: sledge.turn + Math.PI / 2,
  edge: OF_A_SLEDGE,
});

const DOES = {
  goes(team, step, seconds, drawn) {
    const { sledge, hands } = team;
    const way = wayOfSledges();
    const onward = Math.sign(step.to - team.far) || 1;
    const placeOf = ([ahead, side]) => {
      const { x, z, heading } = way.at(team.far + ahead * onward);
      const faces = heading + (onward < 0 ? Math.PI : 0);
      return { at: [x + Math.cos(faces) * side, z - Math.sin(faces) * side], heading: faces };
    };
    if (Math.abs(step.to - team.far) < 0.001) {
      return true;
    }
    team.faces = hands.map((_, i) => placeOf(FORMATION[i]).heading);
    team.does = "watch";
    if (!step.ready) {
      step.ready = hands
        .map((hand, i) => goesRound(hand, placeOf(FORMATION[i]).at, seconds, inTheWay()))
        .every(Boolean);
      return false;
    }
    // Behind the next team, however far that has come.
    const ahead = teams[team.i + onward];
    const room = ahead ? (ahead.far - team.far) * onward - KEEPS_OFF : Infinity;
    step.fast = Math.min(1, (step.fast ?? 0) + seconds * 1.2);
    const pace = seconds * step.fast * (sledge.load ? HAULS : DRAGS_EMPTY);
    const goesOn = Math.max(0, Math.min(Math.abs(step.to - team.far), room, pace));
    team.far += goesOn * onward;
    const now = way.at(team.far);
    Object.assign(sledge, { x: now.x, z: now.z, turn: now.heading });
    if (goesOn < pace * 0.1) {
      step.fast = 0;
      hands.forEach((hand) => Object.assign(hand, { walks: false, load: undefined }));
      return false;
    }
    hands.forEach((hand, i) => {
      const { at, heading } = placeOf(FORMATION[i]);
      goesWith(hand, at, heading, i < 2 ? "haul" : "push");
      if (drawn && i < 2) {
        drawRope([sledge.x, sledge.z], at, 1);
      }
    });
    if (Math.abs(step.to - team.far) > 0.001) {
      return false;
    }
    hands.forEach((hand) => Object.assign(hand, { walks: false, load: undefined }));
    return true;
  },
  loads(team, step, seconds) {
    const from = onTheGround(step.rock ? { ...step.rock, rock: true } : spotOf(step.stack));
    const done = handOver(team, step, { edge: OF_A_STACK, ...from }, sledgeTop(team), seconds);
    if (step.carrying) {
      const { left, lies } = step.carrying;
      team.sledge.load = lies.size;
      if (step.stack) {
        step.stack.many = left.size;
      }
    }
    if (done && step.stack) {
      stacks.splice(stacks.indexOf(step.stack), 1);
    }
    return done;
  },
  unloads(team, step, seconds) {
    const to = { ...onTheGround(spotOf(step.stack)), edge: OF_A_STACK };
    const done = handOver(team, step, sledgeTop(team), to, seconds);
    if (step.carrying) {
      team.sledge.load = step.carrying.left.size;
      step.stack.many = step.carrying.lies.size;
    }
    return done;
  },
  ships(team, step, seconds) {
    const from = { ...onTheGround(spotOf(step.stack)), edge: OF_A_STACK };
    const deck = deckSpot(step.place);
    step.waits = !boat.moored;
    // The lanes end at the water's edge, and the blocks on deck.
    step.shore ??= { ...ashore(deck), edge: -FROM_THE_EDGE };
    const done = handOver(team, step, from, { ...deck, ...step.shore, deck }, seconds);
    if (step.carrying) {
      step.stack.many = step.carrying.left.size;
      boat.has[step.place] = step.carrying.lies.size;
    }
    if (done) {
      stacks.splice(stacks.indexOf(step.stack), 1);
      boat.full = (boat.full ?? 0) + 1;
    }
    return done;
  },
};

// ---- The boat ----

const edgeAt = (x) => (state.season === 0 ? fieldEdge(x) : riverHalfWidth(x));
const mooredOut = (x) => edgeAt(x) - 0.32;
// Clear of the side of the boat, at the water’s edge or up to the ankles in it.
const ashore = ({ x, z }) => ({ x, z: Math.max(z + 0.3, riverZ(x) + edgeAt(x) - 0.08) });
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

// She goes round in half a circle, away from the bank, and then back down the river.
function turnsBack(boat) {
  const lane = (x) => bend(x, HOMEWARDS);
  const from = mooredOut(boat.goal);
  const wide = (from - lane(boat.goal)) / 2;
  const angle = (2 * boat.gone) / (wide + TURNS_IN_LENGTH);
  if (angle < Math.PI) {
    boat.x = boat.goal + TURNS_IN_LENGTH * Math.sin(angle);
    boat.d = from - wide * (1 - Math.cos(angle));
    const [forward, aside] = [TURNS_IN_LENGTH * Math.cos(angle), -wide * Math.sin(angle)];
    const slope = riverZ(boat.x + 0.5) - riverZ(boat.x - 0.5);
    const bow = Math.atan2(forward, aside + forward * slope);
    boat.turn = between(Math.PI / 2, bow, Math.min(1, angle));
    boat.rounded = boat.gone;
  } else {
    boat.x = boat.goal - (boat.gone - boat.rounded);
    boat.d = lane(boat.x);
    boat.turn = bowAlong(lane, boat.x, -1);
  }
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
    boat.gone = (boat.gone ?? 0) + seconds * BOAT_PACE * smooth(clamp(boat.leaves / GATHERS_WAY, 0, 1));
    turnsBack(boat);
    if (boat.x < boat.goal - COMES_FROM) {
      boat = null;
      return;
    }
  } else {
    boat.d = out(boat.x);
    // At the bank she lies straight, where the crews expect her deck.
    const arrives = clamp(1 - (boat.goal - boat.x) / 2, 0, 1);
    boat.turn = between(bowAlong(out, boat.x, 1), Math.PI / 2, arrives);
  }
  boat.z = riverZ(boat.x) + boat.d;
  boat.y = waterTop() + Math.sin(time * 1.4) * 0.012;
  passes("stone boat", boat.x, boat.d, ...hullSize("cedarBoat", BOAT), seconds);
}

function drawBoat(time) {
  if (!boat || !landShows(boat.x)) {
    return;
  }
  const rows = boat.leaves > GATHERS_WAY * 0.4;
  const tied = boat.moored || boat.leaves;
  const name = rows ? "cedarBoatRowing" : tied ? "cedarBoatTiedUp" : "cedarBoat";
  putThing(name, boat.x, boat.y, boat.z, boat.turn, BOAT);
  ON_DECK.forEach((along, place) => {
    const [x, z] = [boat.x + Math.sin(boat.turn) * along * BOAT, boat.z + Math.cos(boat.turn) * along * BOAT];
    if (teams.some(({ steps: [step] }) => step?.kind === "ships" && step.place === place && step.carrying)) {
      return; // block by block
    }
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
      team.faces = team.hands.map((_, i) => team.sledge.turn + (i % 2 ? Math.PI / 2 : -Math.PI / 2));
      team.hands.forEach((hand, i) => goesRound(hand, sitsAt(team.sledge, i), seconds, inTheWay()));
    }
  }
  lyingStill(() => drawBoat(time));
  if (!seen) {
    return;
  }
  const inWork = teams.map(({ steps: [step] }) => step?.carrying && step.stack);
  for (const stack of stacks) {
    if (inWork.includes(stack)) {
      continue; // block by block
    }
    const { x: atX, y, z, turn } = onTheGround(spotOf(stack));
    lyingStill(() => drawStack(stack.many ?? IN_A_STACK, atX, y, z, turn));
  }
  if (!teams.here) {
    return;
  }
  const people = peopleShow(x, 5);
  for (const team of teams) {
    const [step] = team.steps;
    const carrying = step?.carrying;
    const ofTheSledge = carrying && step.kind !== "ships";
    const { load, x: atX, z: atZ, turn } = team.sledge;
    lyingStill(() => drawSledge(ofTheSledge ? 0 : load, atX, atZ, turn + Math.PI / 2, 0));
    if (carrying) {
      drawWhatLies(carrying);
      drawCarrying(carrying, team.hands, time, people);
    } else if (people) {
      team.hands.forEach((hand, i) =>
        drawHand(hand, { does: team.does, turn: team.faces[i], load: hand.load, time, seconds }),
      );
    }
  }
}
