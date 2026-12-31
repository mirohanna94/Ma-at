// People who move a heap piece by piece, from one place to another. Everybody takes a block with both hands, turns round with it, and
// puts it down on the other side. A block only ever moves in somebody's hands, and the hands go where the block is.
import { lyingStill, putThing } from "../art/river-life-models.js";
import { clamp } from "../lib/maths.js";
import { night, settles } from "./night-clock.js";
import { turnBetween } from "./noticing.js";
import { drawAtWork, drawHandling, drawWalking, standingHeight } from "./river-people.js";

const TAKES = 0.8; // seconds, half of it to reach for the block
const PUTS = 0.75;
const TURNS = 0.5;
const PACE = 0.7;
const ONE_AFTER_THE_OTHER = 0.4;
const IN_A_LAYER = 6;
const AT_THE_CHEST = { up: 0.37, out: 0.2 };
const HANGING = { up: 0.36, out: 0.04 };

const smooth = (share) => share * share * (3 - 2 * share);
const between = (from, to, share) => from + (to - from) * share;
const toward = ([x, z], spot) => Math.atan2(spot.x - x, spot.z - z);
const nearest = (all, cost) => all.reduce((one, other) => (cost(other) < cost(one) ? other : one));

const aBlock = (n, { x, y, z, turn, size }) => putThing("smallBlock", x, y, z, turn, size ?? 1);

/** `from` and `to` give the place of piece number n. `lanes` has a place to take from and one to put down for everybody.
 * `draws` draws piece number n at a place, and `half` is from its middle to where a hand holds it. With `inOrder` everybody takes
 * their own pieces, one after the other, and each has its own place in the new heap. */
export const newCarrying = (
  many,
  from,
  to,
  lanes,
  { draws = aBlock, half = 0.112, inOrder = false } = {},
) => ({
  many,
  from,
  to,
  lanes,
  draws,
  half,
  inOrder,
  left: new Set(Array.from({ length: many }, (_, n) => n)),
  goesTo: new Set(), // places that a block is on its way to
  lies: new Set(),
  people: lanes.map((_, i) => ({ i, does: "waits", since: -i * ONE_AFTER_THE_OTHER })),
});

const layerOf = (n) => Math.floor(n / IN_A_LAYER);

function nextBlock({ left, from, inOrder, lanes }, [x, z], person) {
  if (inOrder) {
    return [...left].find((n) => n % lanes.length === person.i);
  }
  const top = Math.max(...[...left].map(layerOf));
  return nearest(
    [...left].filter((n) => layerOf(n) === top),
    (n) => Math.hypot(from(n).x - x, from(n).z - z),
  );
}

// The lowest layer first, and in it what is farthest away, so that nobody has to reach over a block.
function nextPlace({ many, goesTo, to }, [x, z], turn) {
  const free = Array.from({ length: many }, (_, n) => n).filter((n) => !goesTo.has(n));
  const low = layerOf(free[0]);
  return nearest(
    free.filter((n) => layerOf(n) === low),
    (n) => {
      const [dx, dz] = [to(n).x - x, to(n).z - z];
      const ahead = dx * Math.sin(turn) + dz * Math.cos(turn);
      return Math.abs(dx * Math.cos(turn) - dz * Math.sin(turn)) - ahead * 3;
    },
  );
}

const hasMore = ({ left, inOrder, lanes }, { i }) =>
  inOrder ? [...left].some((n) => n % lanes.length === i) : left.size > 0;

const DOES = {
  waits(carrying, person, hand, lane) {
    if (person.since < 0 || !hasMore(carrying, person)) {
      return;
    }
    const n = nextBlock(carrying, lane.take, person);
    carrying.left.delete(n);
    const block = carrying.from(n);
    Object.assign(person, {
      does: "takes",
      since: 0,
      n,
      block,
      turns: [hand.turn, toward(lane.take, block)],
    });
  },
  takes(carrying, person, hand, lane) {
    if (person.since >= TAKES) {
      const turn = Math.atan2(carrying.middle.x, carrying.middle.z);
      Object.assign(person, { does: "carries", since: 0, turns: [hand.turn, turn] });
    }
  },
  carries(carrying, person, hand, lane) {
    if (person.since >= person.lasts) {
      const n = carrying.inOrder ? person.n : nextPlace(carrying, lane.put, hand.turn);
      carrying.goesTo.add(n);
      const slot = carrying.to(n);
      Object.assign(person, { does: "puts", since: 0, n, slot, turns: [hand.turn, toward(lane.put, slot)] });
    }
  },
  puts(carrying, person, hand) {
    if (person.since >= PUTS / 2) {
      carrying.lies.add(person.n);
    }
    if (person.since >= PUTS) {
      const turn = Math.atan2(-carrying.middle.x, -carrying.middle.z);
      const next = hasMore(carrying, person) ? "comesBack" : "waits";
      Object.assign(person, { does: next, since: 0, turns: [hand.turn, turn] });
    }
  },
  comesBack(carrying, person) {
    if (person.since >= person.lasts) {
      Object.assign(person, { does: "waits", since: 0 });
    }
  },
};

/** Goes on with the work, and says whether all of it is done. */
export function carryOn(carrying, hands, seconds) {
  const { from, to, lanes, people, lies, many } = carrying;
  carrying.middle ??= { x: to(0).x - from(0).x, z: to(0).z - from(0).z };
  people.forEach((person, i) => {
    const [hand, lane] = [hands[i], lanes[i]];
    const far = Math.hypot(lane.put[0] - lane.take[0], lane.put[1] - lane.take[1]);
    person.lasts = Math.max(TURNS, far / PACE);
    person.since += seconds;
    DOES[person.does](carrying, person, hand, lane);
    const { does, since, turns } = person;
    const share = clamp(since / person.lasts, 0, 1);
    const along = { carries: share, puts: 1, comesBack: 1 - share }[does] ?? person.stays ?? 0;
    // Whoever has put down the last block stays there.
    person.stays = does === "waits" ? along : does === "puts" ? 1 : 0;
    const before = [hand.x, hand.z];
    hand.x = between(lane.take[0], lane.put[0], along);
    hand.z = between(lane.take[1], lane.put[1], along);
    // Turning round takes steps as well.
    const turning = turns ? smooth(clamp(since / (does === "takes" ? TAKES / 2 : TURNS), 0, 1)) : 1;
    if (turns) {
      hand.turn = turnBetween(turns[0], turns[1], turning);
    }
    hand.faces = hand.turn;
    const steps = does === "carries" || does === "comesBack" ? (seconds / TURNS) * 0.2 : 0;
    hand.walked += Math.max(steps, Math.hypot(hand.x - before[0], hand.z - before[1]));
    hand.walks = false;
  });
  return lies.size === many;
}

// Where the hands are, seen from somebody's feet, and how to draw it.
function reachFor(hand, { x, y, z }) {
  return { up: y + 0.05 - standingHeight(hand.x, hand.z), out: Math.hypot(x - hand.x, z - hand.z) };
}
const mix = (one, other, share) => ({
  up: between(one.up, other.up, share),
  out: between(one.out, other.out, share),
});
const inHands = (hand, { up, out }, turn, size = 1) => ({
  x: hand.x + Math.sin(hand.turn) * out,
  y: standingHeight(hand.x, hand.z) + up - 0.05,
  z: hand.z + Math.cos(hand.turn) * out,
  turn,
  size,
});
// A block looks the same from both sides.
const alike = (turn, like) => turn + Math.round((like - turn) / Math.PI) * Math.PI;

export function drawCarrying(carrying, hands, time, shown) {
  const { people, draws, half } = carrying;
  const dark = night.slept - (carrying.slept ?? night.slept);
  carrying.slept = night.slept;
  people.forEach((person, i) => {
    const hand = hands[i];
    if (person.does === "takes" || person.does === "puts") {
      const takes = person.does === "takes";
      settles(person, (takes ? TAKES : PUTS) / 2, takes, dark);
    }
    const { does, since, block, slot, n } = person;
    const { x, z, turn, number, walked } = hand;
    if (does === "carries" || does === "comesBack") {
      const loaded = does === "carries";
      if (loaded) {
        draws(n, inHands(hand, AT_THE_CHEST, turn));
      }
      if (shown) {
        const load = loaded ? "blockInHands" : undefined;
        drawWalking(x, z, turn, walked, number, { load, amount: 0.6, beat: time * 3 + number });
      }
      return;
    }
    if (does === "waits") {
      if (shown) {
        drawAtWork(x, z, turn, "watch", number, time * 3 + number * 1.7, { eases: true, still: true });
      }
      return;
    }
    const takes = does === "takes";
    const share = clamp(since / (takes ? TAKES : PUTS), 0, 1);
    const spot = takes ? block : slot;
    const there = reachFor(hand, spot);
    const down = smooth(clamp(share * 2, 0, 1));
    const up = smooth(clamp(share * 2 - 1, 0, 1));
    const [first, last] = takes ? [HANGING, AT_THE_CHEST] : [AT_THE_CHEST, HANGING];
    const reach = share < 0.5 ? mix(first, there, down) : mix(there, last, up);
    const holds = takes ? up : 1 - down;
    const askew = (alike(spot.turn, turn) - turn) * (share < 0.5 ? down : 1 - up);
    if (takes ? share < 0.5 : share >= 0.5) {
      lyingStill(() => draws(n, spot));
    } else {
      const size = between(spot.size ?? 1, 1, holds);
      draws(n, { ...inHands(hand, reach, turn + askew, size), lean: 0 });
    }
    if (shown) {
      drawHandling(x, z, turn, number, { ...reach, askew, half });
    }
  });
}

/** Everything that lies still: what hasn't been taken yet, and what has been put down. */
export function drawWhatLies({ left, lies, from, to, people, draws }) {
  // Whoever has just let go of one still has it drawn with them.
  const lettingGo = people.filter(({ does }) => does === "puts").map(({ n }) => n);
  lyingStill(() => {
    left.forEach((n) => draws(n, from(n)));
    lies.forEach((n) => !lettingGo.includes(n) && draws(n, to(n)));
  });
}
