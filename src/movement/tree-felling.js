// What becomes of a tree. Nothing appears or vanishes: two people chop it until it falls, its branches are cut off and pulled away
// one by one, the trunk is dragged off on ropes, and there it's chopped into logs, which are stacked. A number from 0 to 1 says
// how far they have come since it began to fall, so whoever asks for it decides how long that takes.
import { groundHeight } from "../art/ground.js";
import { treeSize, treeTurn } from "../art/acacia-marks.js";
import { BRANCH_AT, LOGS_IN_TREE, TRUNK_LONG } from "../art/acacia-models.js";
import { putThing } from "../art/river-life-models.js";
import { Euler, Vector3 } from "three";
import { clamp, lerp } from "../lib/maths.js";
import { GROWN } from "../rules/acacia.js";
import { drawAtWork, drawWalking } from "./river-people.js";

export const TREE_TAKES = 56; // seconds, if everybody works at their usual pace
const LIES = Math.PI * 0.47; // how far over it falls
const FALLS = [0, 1.7];
const LOPPED = [5, 10, 15]; // when each branch comes off
const PULLED_IN = 9; // the time to pull a branch away
const DRAGGED = [27, 40]; // the trunk
const CHOPPED = 43; // when the first log comes off
const EACH_LOG = 3.4;
const LIFTED_IN = 2.2;
const ROPE = 0.34;

const place = new Euler(0, 0, 0, "YXZ");
const spot = new Vector3();
const smooth = (share) => share * share * (3 - 2 * share);
const during = (now, from, to) => clamp((now - from) / (to - from), 0, 1);
const face = (from, to) => Math.atan2(to[0] - from[0], to[1] - from[1]);
const between = (from, to, share) => [lerp(from[0], to[0], share), lerp(from[1], to[1], share)];
const apart = (from, to) => Math.hypot(to[0] - from[0], to[1] - from[1]);
const beside = ([x, z], turn, ahead, across = 0) => [
  x + Math.sin(turn) * ahead + Math.cos(turn) * across,
  z + Math.cos(turn) * ahead - Math.sin(turn) * across,
];
const put = (name, [x, z], turn, size, lift = 0.02, tilt = 0) =>
  putThing(name, x, groundHeight(x, z) + lift, z, turn, size, tilt);

/** Two with axes at a tree that is still standing, one on each side of it. `share` is how far they are through it, and the chips
 * pile up at its foot. */
export function chopTree(tree, number, beat, share = 1, out = 0.3) {
  for (const side of [-1, 1]) {
    const at = [tree.x + side * out, tree.z + out * 0.4];
    drawAtWork(at[0], at[1], face(at, [tree.x, tree.z]), "chop", number + (side + 1) / 2, beat + side * 1.6);
  }
  put("woodChips", [tree.x, tree.z + 0.16], treeTurn(tree), 0.2 + 0.8 * share);
}

// Walks from one place to another between two moments, or works where they are.
function somebody(number, now, steps, beat) {
  const step = steps.findLast(({ from }) => now >= from) ?? steps[0];
  const { at, to, from, until, load, does = "watch", looks } = step;
  if (to && now < until) {
    const share = during(now, from, until);
    const [x, z] = between(at, to, share);
    drawWalking(x, z, face(at, to), apart(at, to) * share, number, { load });
    return;
  }
  const [x, z] = to ?? at;
  drawAtWork(x, z, face([x, z], looks ?? [x, z + 1]), does, number, beat, { still: true });
}

/** Where the logs of a tree are stacked: `order` is 0 for the first tree that was brought to this yard. */
export function logPlace(yard, order, log) {
  const all = order * LOGS_IN_TREE + log;
  const [layer, along] = [Math.floor(all / 4) % 4, all % 4];
  return [yard.x + 0.62 + Math.floor(all / 16) * 0.4, yard.z + (along - 1.5) * 0.092, 0.05 + layer * 0.08];
}

/**
 * A tree from the moment it's cut through (`share` 0) until it's a stack of logs (1).
 * `tree` is { x, z }, `yard` where it's dragged to, and `number` the first of four people.
 * `age` is how many seasons old the tree is, `falls` the direction, `bigger` for trees that are drawn at another size than people,
 * `order` how many trees were brought here before, `taken` how many of its logs have been carried away again, and with
 * `alone` nobody is drawn.
 */
export function treeBecomesLogs(
  tree,
  share,
  yard,
  number,
  { age = GROWN, falls = treeTurn(tree), bigger = 1, order = 0, taken = 0, alone = false } = {},
) {
  const now = share * TREE_TAKES;
  const beat = now * 3;
  const size = treeSize(age, tree) * bigger;
  const root = [tree.x, tree.z];
  const top = beside(root, falls, TRUNK_LONG * size);
  const heap = [yard.x - 0.55, yard.z - 0.1];
  // It falls slowly at first, and bounces once.
  const down = during(now, ...FALLS);
  const bounce = Math.sin(during(now, FALLS[1], FALLS[1] + 0.5) * Math.PI) * 0.03;
  const tilt = LIES * (down ** 2.4 - bounce);

  // The branches, each where it grew until it's cut off, and then on its way to the heap of brushwood.
  BRANCH_AT.forEach((from, i) => {
    place.set(tilt, falls, 0);
    spot
      .set(...from)
      .multiplyScalar(size)
      .applyEuler(place);
    const gone = smooth(during(now, LOPPED[i] + 1, LOPPED[i] + 1 + PULLED_IN));
    const grew = [tree.x + spot.x, tree.z + spot.z];
    const lies = [heap[0] - 0.12 * i, heap[1] + (i - 1) * 0.24 - order * 0.12];
    const [x, z] = between(grew, lies, gone);
    const height = lerp(
      groundHeight(tree.x, tree.z) + spot.y,
      groundHeight(x, z) + 0.12 * size,
      during(gone, 0, 0.08),
    );
    // On the heap it's pressed down and broken up for the ovens.
    const pressed = smooth(during(now, LOPPED[i] + 1 + PULLED_IN, LOPPED[i] + 8 + PULLED_IN));
    const big = size * (1 - 0.35 * pressed);
    putThing("acaciaBranch" + i, x, height, z, falls, [big, big, big * (1 - 0.5 * pressed)], tilt);
  });

  // The trunk, and then the logs that it's cut into.
  const way = face(root, [yard.x, yard.z]);
  const dragged = during(now, ...DRAGGED);
  const lying = [yard.x, yard.z];
  const swing = Math.atan2(Math.sin(way - falls), Math.cos(way - falls));
  const turn = falls + swing * smooth(during(dragged, 0, 0.12));
  const foot = between(root, beside(lying, way, -TRUNK_LONG * size), dragged);
  const cutUp = clamp(Math.floor((now - CHOPPED) / EACH_LOG) + 1, 0, LOGS_IN_TREE);
  if (!cutUp) {
    putThing(
      "acaciaTrunk",
      foot[0],
      groundHeight(tree.x, tree.z) + 0.03 * dragged,
      foot[1],
      turn,
      size,
      tilt,
    );
  }
  const long = (TRUNK_LONG * size) / LOGS_IN_TREE;
  for (let log = cutUp ? 0 : LOGS_IN_TREE; log < LOGS_IN_TREE - taken; log++) {
    const lay = beside(foot, turn, (LOGS_IN_TREE - 0.5 - log) * long);
    const [x, z, lift] = logPlace(yard, order, log);
    const since = now - CHOPPED - log * EACH_LOG;
    const moved = smooth(during(since, 0.6, 0.6 + LIFTED_IN));
    const [atX, atZ] = between(lay, [x, z], moved);
    const height = lerp(0.045 * size, lift, moved) + Math.sin(moved * Math.PI) * 0.22;
    put("acaciaLog", [atX, atZ], lerp(turn - Math.PI / 2, 0, moved), lerp(size, 1, moved), height);
  }
  if (now > LOPPED[0]) {
    put("woodChips", beside(top, falls, -0.05), falls, 0.35 + 0.5 * during(now, ...[LOPPED[0], LOPPED[2]]));
  }
  if (cutUp) {
    put("woodChips", [yard.x - 0.1, yard.z + 0.12], 1, 0.3 + cutUp * 0.12);
  }
  if (alone) {
    return;
  }

  // Two with axes go from the crown to the yard, and two pull. All four are at the ropes when the trunk is dragged.
  const pullers = [0, 1, 2, 3].map((i) => {
    const across = i % 2 ? 0.1 : -0.1;
    const ahead = TRUNK_LONG * size + ROPE + Math.floor(i / 2) * 0.24;
    return {
      begins: beside(root, way, ahead, across),
      ends: beside(lying, way, ahead - TRUNK_LONG * size, across),
    };
  });
  if (now > DRAGGED[0] - 2 && now < DRAGGED[1]) {
    for (const across of [-1, 1]) {
      const [x, z] = beside(foot, turn, TRUNK_LONG * size * 0.9, across * 0.03);
      putThing("towRope", x, groundHeight(x, z) + 0.06, z, turn + across * 0.1, [1, 1, ROPE + 0.42], -0.42);
    }
  }
  const pulls = ({ begins, ends }, from, at) => [
    { from, until: DRAGGED[0] - 0.6, at, to: begins },
    { from: DRAGGED[0] - 0.6, at: begins, does: "watch", looks: beside(begins, way, 1) },
    { from: DRAGGED[0], until: DRAGGED[1], at: begins, to: ends, load: "haul" },
  ];
  for (const side of [0, 1]) {
    const stands = beside(root, falls, TRUNK_LONG * size * 0.8, side ? 0.3 : -0.3);
    const safe = beside(root, falls, -0.35, side ? 0.4 : -0.4);
    const block = [yard.x - 0.1 + (side ? 0.16 : -0.16), yard.z + (side ? 0.3 : -0.3)];
    somebody(
      number + side,
      now,
      [
        { from: 0, at: safe, does: "watch", looks: top },
        { from: 2.4, until: 4, at: safe, to: stands, load: "axe" },
        { from: 4, at: stands, does: "chop", looks: top },
        ...pulls(pullers[side], LOPPED[2] + 2, stands),
        { from: DRAGGED[1], until: DRAGGED[1] + 1.4, at: pullers[side].ends, to: block, load: "axe" },
        { from: DRAGGED[1] + 1.4, at: block, does: "chop", looks: [yard.x, yard.z] },
        { from: TREE_TAKES - 0.1, at: block, does: "sit", looks: heap },
      ],
      beat + side * 1.6,
    );
  }
  for (const side of [0, 1]) {
    const waits = beside(root, falls, TRUNK_LONG * size + 0.45, side ? 0.4 : -0.4);
    const mine = side ? [1] : [0, 2]; // the branches that this one pulls away
    const goes = mine.flatMap((i) => {
      const [begin, end] = [LOPPED[i] + 1, LOPPED[i] + 1 + PULLED_IN];
      const lies = beside(heap, face(waits, heap), 0.3);
      return [
        { from: begin, until: end - 1, at: waits, to: lies, load: "haul" },
        { from: end - 1, until: LOPPED[2] - 0.5, at: lies, to: waits },
        { from: Math.max(end, LOPPED[2] - 0.5), at: i === 2 ? lies : waits, does: "watch", looks: top },
      ];
    });
    const last = side ? waits : beside(heap, face(waits, heap), 0.3);
    const stack = [yard.x + 0.4, yard.z + (side ? 0.32 : -0.32)];
    somebody(
      number + 2 + side,
      now,
      [
        { from: 0, at: waits, does: "watch", looks: top },
        ...goes.filter(({ from, until = Infinity }) => until > from),
        ...pulls(pullers[2 + side], DRAGGED[0] - 1.6, last),
        { from: DRAGGED[1], until: DRAGGED[1] + 1.4, at: pullers[2 + side].ends, to: stack },
        { from: DRAGGED[1] + 1.4, at: stack, does: "lift", looks: [yard.x + 0.6, yard.z] },
        { from: TREE_TAKES - 0.1, at: stack, does: "sit", looks: heap },
      ].sort((one, other) => one.from - other.from),
      beat + side * 2,
    );
  }
}
