// What comes of it when nobody does anything. The followers of two gods meet in the street with sticks, stones and torches.
// Nobody is a soldier here, and nobody wins. A stall burns, a man goes down, and it stops when his mother gets in between.
// Then the same people who fought put out the fire together. No two of them do the same thing at the same time.
import { clamp } from "../lib/maths.js";
import {
  alwaysThere,
  drops,
  makeActor,
  makeProp,
  makeStage,
  meetSticks,
  smooth,
  waitingSpot,
} from "./acting.js";

const HANGS = { strongBusy: 0, otherBusy: 0 };
const BOTH = { strongBusy: 1, otherBusy: 1 };
const LEFT = Math.PI / 2; // those on the left look this way
const RIGHT = -Math.PI / 2;
const STALL = [-0.98, -0.78];
const ROOF = 0.8;

const CAST = {
  // name: [side, how big, where they stand before it begins]
  big: [-1, 1.09, [-0.62, 0.14]],
  torchLeft: [-1, 0.98, [-1.0, -0.2]],
  thrower: [-1, 0.97, [-0.95, 0.5]],
  wrestler: [-1, 1.03, [-0.72, -0.3]],
  slim: [1, 0.97, [0.62, 0.12]],
  torchRight: [1, 1.0, [0.98, -0.24]],
  hothead: [1, 0.95, [0.93, 0.47]],
  loser: [1, 1.02, [0.7, -0.32]],
  mother: [1, 0.92, [1.25, 0.3]],
};

// Nobody walks in anybody else's steps.
const LANES = {
  big: 0,
  torchLeft: -0.2,
  thrower: 0.2,
  wrestler: -0.1,
  slim: 0,
  torchRight: -0.22,
  hothead: 0.2,
  loser: -0.12,
  mother: 0.1,
};

export function streetFight({ looks, ways }) {
  const WAITS = ["big", "torchLeft", "thrower", "wrestler"];
  const WAITS_TOO = ["loser", "torchRight", "hothead", "slim", "mother"];
  const laneOf = (name, way) => {
    const lane = way.map(([x, z]) => [x, z + LANES[name]]);
    if (ways.fromOpenGround) {
      const number = Math.max(WAITS.indexOf(name), WAITS_TOO.indexOf(name));
      const isHome = Math.abs(way[0][0]) < Math.abs(way.at(-1)[0]);
      lane[isHome ? lane.length - 1 : 0] = waitingSpot(isHome ? way.at(-1) : way[0], number);
    }
    return lane;
  };
  const actors = {};
  Object.entries(CAST).forEach(([name, [side, scale]], i) => {
    const way = laneOf(name, side < 0 ? ways.left : ways.right);
    actors[name] = makeActor({
      name,
      look: looks[name],
      scale,
      seed: i * 3.7,
      at: way[0],
      turn: side < 0 ? LEFT : RIGHT,
    });
  });
  const { big, slim, torchLeft, torchRight, thrower, hothead, wrestler, loser, mother } = actors;
  const body =
    (who, part, up = 0) =>
    () => {
      const place = actors[who].person[part].clone();
      place.y += up;
      return place;
    };
  const STICK_UP = { strongBusy: 1, strong: [0.12, -0.02, 0.14], stick: [0.1, 1.35] };
  const GUARD = {
    strongBusy: 1,
    strong: [0.18, -0.08, 0.06],
    otherBusy: 1,
    other: [0.13, -0.14, 0.14],
    stick: [-0.25, 0.75],
    bend: 0.16,
    hip: [0, 0.34, 0],
    stance: [-0.1, 0.11],
    twist: -0.1,
    fist: 1,
  };

  // ---- They come, from both sides ----
  let met = 0;
  const waits = {
    big: 0.1,
    wrestler: 0.7,
    torchLeft: 1.1,
    thrower: 1.6,
    slim: 0.4,
    loser: 0.9,
    torchRight: 1.4,
    hothead: 1.9,
  };
  for (const [name, after] of Object.entries(waits)) {
    const [side, , stands] = CAST[name];
    const way = laneOf(name, side < 0 ? ways.left : ways.right);
    const actor = actors[name];
    actor.seen = [after, Infinity];
    const there = actor.walks(after, [...way.slice(1), stands], 0.72 + (after % 0.3) * 0.3);
    actor.faces(there - 0.15, side < 0 ? LEFT : RIGHT, 0.3);
    met = Math.max(met, there);
  }
  for (const holder of [big, slim, torchLeft, torchRight]) {
    holder.do(0.01, 0.01, STICK_UP);
  }
  const T = met + 0.2;
  const at = (after) => T + after;
  const gaze = {
    big: "slim",
    slim: "big",
    torchLeft: "hothead",
    torchRight: "thrower",
    thrower: "hothead",
    hothead: "thrower",
    wrestler: "loser",
    loser: "wrestler",
  };
  for (const [name, other] of Object.entries(gaze)) {
    actors[name].looks(T - 1.6 + CAST[name][2][1], other);
  }

  // ---- Shouting ----
  const shakesStick = (actor, from, times, pace, side = 0.1) => {
    let now = from;
    for (let i = 0; i < times; i++) {
      now = actor.moves(
        now,
        [pace * 0.45, { strong: [0.08, 0.17, 0.13], stick: [side, 1.5], bend: -0.05 }],
        [pace * 0.55, { strong: [0.16, 0.0, 0.13], stick: [side * 2, 0.9], bend: 0.12 }],
      );
    }
    return now;
  };
  shakesStick(big, at(-0.6), 3, 0.62);
  shakesStick(torchLeft, at(-0.9), 6, 0.55, 0.2);
  shakesStick(torchRight, at(-0.3), 5, 0.66, -0.2);
  // The slim one points his stick at him: you.
  slim.moves(
    at(-0.2),
    [0.3, { strong: [0.22, 0.0, 0.05], stick: [0, 0.05], bend: 0.1 }],
    [0.9, { strong: [0.23, 0.01, 0.05] }],
    [0.3, GUARD],
  );
  slim.walks(at(0.1), [[0.44, 0.12]], 0.4, RIGHT);
  big.moves(
    at(1.4),
    [0.2, { otherBusy: 1, other: [0.11, -0.05, 0.02], bend: -0.12 }],
    [0.14, { other: [0.05, -0.08, 0.0] }],
    [0.16, { other: [0.12, -0.04, 0.02] }],
    [0.14, { other: [0.05, -0.08, 0.0] }],
    [0.35, GUARD],
  ); // beats his chest
  wrestler.moves(
    at(0.2),
    [0.25, { ...BOTH, strong: [0.19, -0.06, 0.18], other: [0.19, -0.06, 0.18], fist: 0 }],
    [0.2, { strong: [0.1, -0.02, 0.18], other: [0.1, -0.02, 0.18] }],
    [0.25, { strong: [0.2, -0.08, 0.17], other: [0.2, -0.08, 0.17] }],
    [0.2, { strong: [0.1, -0.02, 0.18], other: [0.1, -0.02, 0.18] }],
    [0.4, HANGS],
  );
  let fists = at(0.4);
  loser.do(fists - 0.3, 0.3, {
    ...BOTH,
    fist: 1,
    other: [0.12, -0.12, 0.08],
    strong: [0.13, 0.02, 0.12],
    bend: 0.12,
  });
  for (let i = 0; i < 4; i++) {
    fists = loser.moves(
      fists,
      [0.17, { strong: [0.18, -0.03, 0.1] }],
      [0.19, { strong: [0.11, 0.07, 0.12] }],
    );
  }

  // ---- Stones ----
  const stones = [];
  const picksUp = (actor, from, spot) => {
    const stone = makeProp("thrownStone", 1.15);
    stones.push(stone);
    stone.goes(0, [spot[0], 0.018, spot[1]]);
    actor.looks(from, [spot[0], 0, spot[1]]);
    actor.moves(
      from,
      [0.32, { hip: [-0.05, 0.24, 0], bend: 0.85, strongBusy: 1, strong: [0.14, -0.27, 0.06] }],
      [0.1, {}],
      [0.3, { hip: [0, 0.37, 0], bend: 0.0, strong: [0.12, -0.12, 0.12] }],
    );
    actor.takes("strong", from + 0.36, from + 0.4, () => [spot[0], 0.03, spot[1]], {
      before: 0.28,
      after: 0.2,
      skin: 0.01,
    });
    stone.goes(from + 0.38, () => actor.hands[1], { takes: 0.05 });
    return stone;
  };
  // Leans back, steps into it, and lets go in front of his face.
  const throws = (actor, release, step) => {
    actor.moves(
      release - 0.62,
      [
        0.4,
        {
          twist: 0.75,
          hipTurn: 0.35,
          bend: -0.16,
          hip: [-0.08, 0.34, 0],
          strongBusy: 1,
          strong: [-0.15, 0.09, 0.15],
          otherBusy: 1,
          other: [0.2, 0.0, 0.09],
          stance: [-0.12, 0.05],
        },
      ],
      [0.08, { strong: [-0.17, 0.12, 0.13] }],
      [
        0.14,
        {
          twist: -0.35,
          hipTurn: -0.15,
          bend: 0.16,
          hip: [0.08, 0.34, 0],
          strong: [0.16, 0.13, 0.05],
          other: [0.02, -0.14, 0.14],
          stance: [-0.12, 0.17],
        },
      ],
      [0.16, { strong: [0.18, -0.12, -0.06], twist: -0.6, bend: 0.36 }],
      [0.45, { twist: 0, hipTurn: 0, bend: 0.08, hip: [0, 0.37, 0], stance: [0, 0], ...HANGS }],
    );
    actor.pushed(release - 0.2, step, 0.4, 0);
  };
  const FIRST = at(3.0);
  const first = picksUp(thrower, at(1.3), [-0.83, 0.56]);
  thrower.looks(at(1.75), "hothead");
  throws(thrower, FIRST, [0.1, 0]);
  const DUCK = FIRST + 0.42;
  first.goes(FIRST, () => [0.93, 0.6, 0.5], { takes: 0.42, high: 0.1, spins: 9 });
  drops(first, DUCK, [1.75, 0.62], { from: 0.02, falls: 0.42, rolls: [0.3, 0.04], low: 0.016 });
  hothead.looks(FIRST - 0.1, "thrower");
  hothead.moves(
    DUCK - 0.2,
    [
      0.17,
      { hip: [-0.05, 0.2, 0], bend: 0.75, ...BOTH, strong: [0.06, 0.13, 0.05], other: [0.06, 0.14, 0.04] },
    ],
    [0.3, {}],
    [0.4, { hip: [0, 0.37, 0], bend: 0.05, ...HANGS }],
  );
  hothead.looks(DUCK + 0.05, [1.8, 0.1, 0.6]);

  const SECOND = at(5.6);
  const second = picksUp(hothead, at(4.2), [1.05, 0.55]);
  hothead.looks(at(4.65), "torchLeft");
  hothead.faces(at(4.65), CAST.torchLeft[2], 0.3);
  throws(hothead, SECOND, [-0.12, -0.04]);
  const HIT = SECOND + 0.4;
  second.goes(SECOND, body("torchLeft", "chest", 0.07), { takes: 0.4, high: 0.09, spins: 8 });
  drops(second, HIT, [-0.86, -0.02], { from: 0.03, falls: 0.3, rolls: [0.07, 0.05], low: 0.016 });
  // It gets him on the shoulder. He spins round, and his torch falls and goes out in the dust.
  torchLeft.pushed(HIT, [-0.17, -0.06], 0.6, 1.4);
  torchLeft.knocked(HIT, { twist: 5 });
  torchLeft.do(HIT, 0.2, { hipTurn: 0.4, bend: 0.3 });
  torchLeft.moves(
    HIT + 0.05,
    [0.2, { strong: [0.02, -0.18, 0.18], stick: [0.9, -0.3] }],
    [
      0.35,
      {
        strongBusy: 0,
        strong: [0.04, -0.22, 0.12],
        otherBusy: 1,
        other: [0.11, -0.03, -0.12],
        hip: [-0.03, 0.31, 0],
        bend: 0.5,
        hipTurn: 0,
      },
    ],
  );
  torchLeft.takes(
    "other",
    HIT + 0.32,
    HIT + 5.5,
    () => torchLeft.person.shoulders[1].clone().applyMatrix4(torchLeft.person.at),
    { before: 0.22, skin: 0.03 },
  );
  torchLeft.looks(HIT + 0.1, () => torchLeft.hands[1]);
  torchLeft.do(HIT + 1.5, 0.6, { hip: [0, 0.36, 0], bend: 0.22 });
  torchLeft.looks(HIT + 1.6, "hothead");
  const dropped = makeProp((second) => (second < HIT + 1.1 ? "torchInTheAir" : "torchPutOut"), 1);
  dropped.goes(HIT + 0.16, () => torchLeft.hands[1]);
  drops(dropped, HIT + 0.17, [-1.12, 0.02], { from: 0.02, rolls: [0.05, 0.06], turn: 0.6 });

  // ---- They run at each other ----
  const RUN = at(6.3);
  big.do(RUN - 0.3, 0.25, { strong: [0.0, 0.16, 0.14], stick: [0.1, 2.1], bend: 0.1 });
  big.walks(RUN, [[-0.27, 0.13]], 1.0, LEFT);
  slim.do(RUN - 0.1, 0.25, { strong: [0.02, 0.15, 0.13], stick: [0.1, 2.0], bend: 0.05 });
  slim.walks(RUN + 0.1, [[0.25, 0.13]], 0.8, RIGHT);
  const CLASH = [RUN + 0.62, RUN + 1.32, RUN + 1.98];
  const blow = (actor, when, from, to, more = {}) =>
    actor.moves(
      when - 0.27,
      [0.15, { ...from, twist: 0.35, hip: [-0.03, 0.34, 0], bend: 0.02 }],
      [0.12, { ...to, twist: -0.15, hip: [0.05, 0.33, 0], bend: 0.22, ...more }],
    );
  const HIGH = [
    { strong: [0.02, 0.17, 0.12], stick: [0.2, 1.95] },
    { strong: [0.2, 0.05, 0.04], stick: [0, 0.7] },
  ];
  const LOW = [
    { strong: [0.05, -0.12, 0.22], stick: [1.6, 0.2] },
    { strong: [0.2, -0.17, 0.08], stick: [0, -0.15] },
  ];
  blow(big, CLASH[0], ...HIGH);
  blow(slim, CLASH[0] + 0.01, ...HIGH);
  blow(slim, CLASH[1], ...LOW);
  blow(big, CLASH[1] + 0.02, ...LOW);
  blow(big, CLASH[2], ...HIGH);
  blow(slim, CLASH[2] + 0.02, ...HIGH);
  for (const [i, clash] of CLASH.entries()) {
    big.knocked(clash, { bend: -1.1, twist: 1.5 });
    slim.knocked(clash, { bend: -1.6, twist: 1.8 });
    if (i < 2) {
      big.pushed(clash + 0.03, [-0.05, 0], 0.25, 0);
      slim.pushed(clash + 0.03, [0.05, 0], 0.25, 0);
      big.walks(clash + 0.32, [[-0.265, 0.13]], 0.4, LEFT);
      slim.walks(clash + 0.32, [[0.245, 0.13]], 0.4, RIGHT);
    }
  }
  // Stick against stick, and they push. The big one is the stronger.
  const LOCK = CLASH[2];
  big.do(LOCK + 0.1, 0.3, {
    hip: [0.06, 0.31, 0],
    bend: 0.36,
    stance: [-0.17, 0.1],
    otherBusy: 1,
    other: [0.17, 0.0, 0.05],
  });
  slim.do(LOCK + 0.1, 0.3, {
    hip: [0.05, 0.31, 0],
    bend: 0.33,
    stance: [-0.16, 0.1],
    otherBusy: 1,
    other: [0.17, 0.0, 0.05],
  });
  big.takes("other", LOCK + 0.35, LOCK + 1.6, body("slim", "chest", 0.05), { before: 0.25, skin: 0.062 });
  for (const [after, x, takes] of [
    [0.25, 0.06, 0.45],
    [0.75, -0.05, 0.35],
    [1.15, 0.15, 0.5],
  ]) {
    big.pushed(LOCK + after, [x, 0], takes, 0.25);
    slim.pushed(LOCK + after, [x, 0], takes, 0.25);
  }
  const BREAK = LOCK + 1.72;
  big.do(BREAK - 0.14, 0.14, { bend: 0.5, hip: [0.1, 0.32, 0] });
  slim.pushed(BREAK, [0.2, 0.03], 0.5, 1.2);
  slim.do(BREAK, 0.2, {
    other: [0.1, 0.05, 0.24],
    strong: [0.08, 0.02, 0.24],
    stick: [0.9, 1.1],
    bend: -0.05,
  });
  big.do(BREAK + 0.1, 0.3, {
    hip: [0, 0.34, 0],
    bend: 0.12,
    stance: [-0.1, 0.1],
    other: [0.13, -0.14, 0.14],
  });

  // A wide swing that would take his head off. He goes under it, and hits the big one on the thigh.
  const SWING = BREAK + 1.0;
  big.walks(BREAK + 0.45, [[-0.02, 0.13]], 0.75, LEFT);
  big.moves(
    SWING - 0.45,
    [
      0.33,
      {
        twist: 0.95,
        hipTurn: 0.4,
        strong: [-0.06, 0.03, 0.22],
        stick: [2.3, 0.3],
        hip: [-0.05, 0.33, 0],
        bend: 0.0,
      },
    ],
    [
      0.12,
      {
        twist: 0,
        hipTurn: 0,
        strong: [0.2, 0.05, 0.05],
        stick: [0.1, 0.12],
        hip: [0.07, 0.34, 0],
        bend: 0.14,
      },
    ],
    [0.13, { twist: -0.75, hipTurn: -0.35, strong: [0.08, 0.02, -0.14], stick: [-1.5, 0.05], bend: 0.22 }],
    [0.2, { strong: [0.04, -0.03, -0.17], stick: [-2.0, 0.0] }],
  );
  slim.moves(
    SWING - 0.2,
    [
      0.17,
      {
        hip: [-0.02, 0.185, 0],
        bend: 0.85,
        strong: [0.14, -0.16, 0.16],
        stick: [1.2, 0.0],
        other: [0.12, -0.2, 0.1],
        stance: [-0.12, 0.12],
      },
    ],
    [0.16, { strong: [0.08, -0.2, 0.2], stick: [1.7, 0.05], twist: 0.4 }],
  );
  const THIGH = SWING + 0.42;
  slim.moves(
    THIGH - 0.13,
    [0.13, { strong: [0.21, -0.17, 0.02], stick: [-0.1, 0.0], twist: -0.35, hip: [0.04, 0.22, 0] }],
    [0.2, { strong: [0.14, -0.18, -0.1], stick: [-1.1, 0.0] }],
    [0.35, { ...GUARD, twist: 0 }],
  );
  big.pushed(THIGH, [-0.1, 0.04], 0.45, 0.5);
  big.knocked(THIGH, { lean: 2.4, bend: 1.5 });
  big.moves(
    THIGH,
    [
      0.16,
      {
        hip: [0, 0.29, 0.03],
        bend: 0.42,
        lean: 0.14,
        twist: 0,
        hipTurn: 0,
        strongKick: [0.02, 0.05],
        strong: [0.12, -0.12, 0.12],
        stick: [0.3, 0.3],
      },
    ],
    [0.3, { strongKick: [0, 0] }],
    [0.4, { hip: [0, 0.33, 0], bend: 0.2, lean: 0.05 }],
  );
  big.looks(THIGH + 0.08, () => big.person.feet[1]);
  big.looks(THIGH + 0.75, "slim");
  // Now he is really angry.
  const ROARS = THIGH + 0.8;
  big.moves(
    ROARS,
    [
      0.3,
      {
        ...BOTH,
        strong: [0.02, -0.02, 0.25],
        other: [0.02, -0.02, 0.25],
        bend: -0.22,
        stick: [1.0, 0.7],
        lean: 0,
        nod: -0.25,
      },
    ],
    [0.45, {}],
    [0.2, { nod: 0 }],
  );
  slim.walks(ROARS + 0.1, [[0.46, 0.16]], 0.45, RIGHT);

  // Blow after blow from above. The slim one holds his stick over his head, and each time he sinks lower.
  const BLOWS = [ROARS + 1.55, ROARS + 2.2, ROARS + 2.85];
  big.walks(ROARS + 0.8, [[0.05, 0.15]], 0.65, LEFT);
  BLOWS.forEach((hit, i) => {
    big.moves(
      hit - 0.36,
      [
        0.23,
        {
          strong: [-0.02, 0.19, 0.1],
          stick: [0.1, 2.3],
          otherBusy: 1,
          other: [0.17, -0.02, 0.1],
          hip: [-0.05, 0.36, 0],
          bend: -0.15,
          twist: 0.4,
        },
      ],
      [
        0.13,
        {
          strong: [0.21, 0.03, 0.02],
          stick: [0, 0.45],
          hip: [0.08, 0.33, 0],
          bend: 0.36,
          twist: -0.25,
          other: [0.03, -0.14, 0.15],
        },
      ],
    );
    big.knocked(hit, { bend: -0.9 });
    slim.moves(
      hit - 0.2,
      [
        0.18,
        {
          strong: [0.15, 0.12, 0.13],
          stick: [-1.45, 0.12],
          otherBusy: 1,
          other: [0.13, 0.07, 0.14],
          bend: -0.05,
        },
      ],
      [
        0.1,
        {
          hip: [-0.03, [0.31, 0.25, 0.17][i], 0],
          bend: 0.12 + i * 0.12,
          strong: [0.12, 0.08 - i * 0.03, 0.13],
        },
      ],
    );
    slim.knocked(hit, { bend: 1.6 + i * 0.5 });
    slim.pushed(hit, [0.05, 0], 0.3, 0);
  });
  // With the third his stick flies out of his hand, and he's on one knee with nothing but his arm.
  const DOWN = BLOWS[2];
  const lost = makeProp("cudgelOnTheGround", 1);
  lost.goes(DOWN, () => slim.hands[1], { turn: 0.4 });
  drops(lost, DOWN + 0.01, [0.95, 0.55], { from: 0.3, falls: 0.5, rolls: [0.12, 0.05], turn: 2.1 });
  slim.do(DOWN + 0.05, 0.25, {
    hip: [-0.1, 0.14, 0],
    bend: 0.1,
    stance: [-0.2, 0.1],
    strong: [0.08, 0.13, 0.05],
    stick: [0, 1],
    other: [-0.06, -0.24, 0.2],
  });
  slim.do(DOWN + 0.4, 0.3, { bend: -0.14, strong: [0.12, 0.14, 0.02] });

  // ---- Meanwhile, behind them ----
  // Two take hold of each other's shoulders, go round, and one is thrown.
  const GRIPS = RUN + 0.85;
  wrestler.walks(RUN - 0.3, [[-0.17, -0.42]], 0.85, LEFT);
  loser.walks(RUN - 0.35, [[0.15, -0.42]], 0.85, RIGHT);
  const leans = {
    ...BOTH,
    hip: [-0.06, 0.3, 0],
    bend: 0.62,
    stance: [-0.12, 0.06],
    strong: [0.2, -0.04, 0.1],
    other: [0.2, -0.04, 0.1],
    fist: 0,
  };
  wrestler.do(GRIPS - 0.3, 0.3, leans);
  loser.do(GRIPS - 0.3, 0.3, leans);
  const HURLS = GRIPS + 2.75;
  for (const [one, other] of [
    [wrestler, "loser"],
    [loser, "wrestler"],
  ]) {
    for (const [hand, which] of [
      ["strong", 0],
      ["other", 1],
    ]) {
      one.takes(
        hand,
        GRIPS,
        one === wrestler ? HURLS + 0.15 : HURLS + 0.02,
        () => actors[other].person.shoulders[which].clone().applyMatrix4(actors[other].person.at),
        { before: 0.25, skin: 0.045 },
      );
    }
  }
  const ROUND = 9;
  for (const actor of [wrestler, loser]) {
    actor.do(GRIPS + 0.02, 0.01, {});
    actor.tracks.hold(GRIPS + 0.04, GRIPS + 0.05, "x", "z", "turn");
  }
  const [midX, midZ] = [0, -0.45];
  for (let i = 1; i <= ROUND; i++) {
    const share = i / ROUND;
    const angle = share * 1.9 + Math.sin(share * 9) * 0.12;
    const pull = Math.sin(share * 14) * 0.045;
    const when = GRIPS + share * (HURLS - GRIPS - 0.1);
    for (const [actor, side] of [
      [wrestler, -1],
      [loser, 1],
    ]) {
      const [x, z] = [midX + side * Math.cos(angle) * 0.165 + pull, midZ + side * Math.sin(angle) * 0.165];
      const faces = Math.atan2(
        midX - side * Math.cos(angle) * 0.165 - x + pull,
        midZ - side * Math.sin(angle) * 0.165 - z,
      );
      const before = actor.turnAt(when);
      actor.tracks.key(when, {
        x,
        z,
        turn: before + Math.atan2(Math.sin(faces - before), Math.cos(faces - before)),
      });
    }
  }
  const [wx, wz] = wrestler.where(HURLS);
  const [lx, lz] = loser.where(HURLS);
  const out = Math.hypot(lx - wx, lz - wz);
  wrestler.moves(
    HURLS - 0.25,
    [0.2, { twist: 0.4, hip: [-0.08, 0.28, 0] }],
    [0.2, { twist: -0.6, hip: [0.05, 0.33, 0], bend: 0.45 }],
    [0.4, { twist: 0, bend: 0.1, hip: [0, 0.37, 0], ...HANGS, stance: [0, 0] }],
  );
  loser.pushed(HURLS, [((lx - wx) / out) * 0.42, ((lz - wz) / out) * 0.3], 0.65, 1.6);
  const FALLS = HURLS + 0.55;
  loser.moves(
    HURLS + 0.05,
    [0.25, { strong: [0.1, 0.1, 0.22], other: [0.05, 0.02, 0.25], bend: -0.15 }],
    [
      0.25,
      {
        hip: [-0.2, 0.075, 0],
        bend: -0.3,
        strong: [-0.12, -0.22, 0.17],
        other: [-0.12, -0.22, 0.17],
        stance: [0.16, 0.1],
      },
    ],
  );
  loser.knocked(FALLS, { bend: 3 });
  loser.looks(HURLS + 0.2, "wrestler");
  wrestler.moves(FALLS + 0.3, [0.3, { strongBusy: 1, strong: [0.21, -0.06, 0.06] }], [0.8, {}], [0.4, HANGS]); // stay there
  loser.moves(
    FALLS + 1.3,
    [0.4, { bend: 0.3, other: [0.16, -0.2, 0.05], strong: [-0.08, -0.24, 0.15], stance: [0.05, 0.02] }],
    [0.5, { hip: [0, 0.33, 0], bend: 0.45 }],
    [0.4, { hip: [0, 0.37, 0], bend: 0.12, stance: [0, 0], ...HANGS }],
  );

  // The one with the torch throws it. It isn't meant for the stall.
  const TORCH = RUN + 3.1;
  torchRight.looks(RUN + 1, "thrower");
  torchRight.walks(RUN + 0.6, [[0.66, -0.3]], 0.6, RIGHT);
  torchRight.faces(TORCH - 1.0, [-0.9, 0.0], 0.3);
  throws(torchRight, TORCH, [-0.1, 0]);
  thrower.walks(RUN + 0.7, [[-0.66, 0.36]], 0.6, LEFT);
  thrower.looks(TORCH - 0.4, "torchRight");
  thrower.do(RUN + 1.4, 0.3, {
    ...BOTH,
    fist: 1,
    strong: [0.15, 0.03, 0.1],
    other: [0.14, -0.1, 0.1],
    bend: 0.15,
  });
  const LANDS = TORCH + 0.85;
  const flung = makeProp("torchInTheAir", 1.15);
  flung.goes(TORCH, () => torchRight.hands[1]);
  flung.goes(TORCH + 0.01, [STALL[0] + 0.12, ROOF + 0.03, STALL[1] + 0.05], {
    takes: 0.84,
    high: 0.45,
    spins: 13,
    turn: 0.4,
  });
  flung.goes(LANDS + 0.01, [STALL[0] + 0.12, ROOF + 0.02, STALL[1] + 0.05], { turn: 0.4 });
  const throwsHead = [LANDS - 0.7, LANDS + 0.4];
  thrower.looks(throwsHead[0], () => {
    const place = flung.where(now.second);
    return place ? [place.x, place.y, place.z] : [STALL[0], ROOF, STALL[1]];
  });
  thrower.moves(
    LANDS - 0.6,
    [0.25, { bend: -0.1, strong: [0.05, 0.12, 0.12], other: [0.05, 0.14, 0.1] }],
    [0.4, {}],
    [0.4, HANGS],
  );
  const now = { second: 0 };
  // One after the other they see that it burns.
  const FIRE = [STALL[0], ROOF, STALL[1]];
  const CATCHES = LANDS + 0.35;
  thrower.looks(throwsHead[1], FIRE);
  thrower.faces(CATCHES + 0.1, STALL, 0.4);
  torchLeft.looks(CATCHES + 0.9, FIRE);
  torchLeft.faces(CATCHES + 0.9, STALL, 0.5);
  torchRight.looks(CATCHES + 0.3, FIRE);
  torchRight.moves(CATCHES + 0.7, [
    0.4,
    { ...BOTH, strong: [0.06, 0.13, 0.03], other: [0.06, 0.13, 0.03], bend: 0.02 },
  ]); // what have I done
  hothead.looks(CATCHES + 1.2, FIRE);
  hothead.walks(RUN + 1.2, [[0.84, 0.56]], 0.4, RIGHT);
  wrestler.looks(FALLS + 1.7, FIRE);
  loser.looks(FALLS + 2.6, FIRE);

  // ---- His mother ----
  const NOW = DOWN + 0.95; // the blow that would have come
  big.moves(DOWN + 0.35, [
    0.45,
    {
      strong: [-0.04, 0.2, 0.1],
      stick: [0.1, 2.35],
      other: [0.17, -0.02, 0.1],
      hip: [-0.05, 0.36, 0],
      bend: -0.16,
      twist: 0.45,
    },
  ]);
  const IN_FRONT = [0.29, 0.17];
  const run = [...ways.right.slice(1), [0.95, 0.33], [0.5, 0.36], IN_FRONT];
  const from = mother.where(0);
  const far = [from, ...run]
    .slice(1)
    .reduce((sum, [x, z], i) => sum + Math.hypot(x - [from, ...run][i][0], z - [from, ...run][i][1]), 0);
  const RUNS = Math.max(0.5, NOW - far / 1.05 - 0.4);
  mother.seen = [RUNS, Infinity];
  mother.looks(RUNS, "slim");
  mother.walks(RUNS, run, 1.05);
  mother.do(NOW - 1.1, 0.4, { ...BOTH, strong: [0.18, 0.05, 0.1], other: [0.18, 0.05, 0.1], bend: 0.2 });
  mother.faces(NOW - 0.28, RIGHT, 0.26);
  mother.looks(NOW - 0.3, "big");
  mother.do(NOW - 0.3, 0.28, {
    strong: [0.09, 0.03, 0.25],
    other: [0.09, 0.03, 0.25],
    bend: -0.04,
    hip: [0, 0.35, 0],
    fist: 0,
  });
  // He stops with his arm in the air. It shakes.
  big.looks(NOW - 0.1, "mother");
  let trembles = NOW;
  for (let i = 0; i < 8; i++) {
    trembles = big.moves(
      trembles,
      [0.1, { strong: [-0.03, 0.195, 0.11] }],
      [0.1, { strong: [-0.04, 0.205, 0.095] }],
    );
  }
  for (const [name, after] of [
    ["hothead", 0.25],
    ["wrestler", 0.5],
    ["loser", 0.7],
    ["torchRight", 0.9],
  ]) {
    actors[name].looks(NOW + after, "mother");
  }
  slim.looks(NOW + 0.2, "mother");
  // She doesn't move. She says something to him, very quietly.
  mother.moves(
    NOW + 0.9,
    [0.5, { strong: [0.13, -0.1, 0.16], other: [0.13, -0.1, 0.16], bend: 0.06 }],
    [0.5, { strong: [0.19, -0.03, 0.03], strongBusy: 1, bend: 0.03 }],
    [0.4, { strong: [0.2, -0.05, 0.03] }],
  );
  const LOWERS = NOW + 1.75;
  big.moves(
    LOWERS,
    [
      0.9,
      {
        strong: [0.08, -0.16, 0.14],
        other: [0.05, -0.22, 0.12],
        stick: [0.5, 0.0],
        bend: 0.12,
        twist: 0,
        hip: [0, 0.36, 0],
        stance: [0, 0],
      },
    ],
    [0.5, { ...HANGS, bend: 0.24, nod: 0.1 }],
  );
  big.looks(LOWERS + 0.5, [0.05, 0.0, 0.35]);
  const LETS_GO = LOWERS + 1.15;
  const letGo = makeProp("cudgelOnTheGround", 1);
  letGo.goes(LETS_GO, () => big.hands[1], { turn: 0.3, lean: -0.7 });
  drops(letGo, LETS_GO + 0.01, [0.05, 0.36], { from: 0.01, falls: 0.26, rolls: [0.03, 0.05], turn: 0.8 });
  big.walks(LETS_GO + 0.6, [[-0.18, 0.17]], 0.3, LEFT);

  // ---- After that ----
  // She goes down beside her son, takes his face in her hands, and gets him up.
  const KNEELS = LETS_GO + 0.35;
  mother.faces(KNEELS, slim.where(KNEELS), 0.5);
  mother.looks(KNEELS, "slim");
  mother.do(KNEELS + 0.3, 0.6, {
    hip: [-0.08, 0.2, 0],
    bend: 0.35,
    stance: [-0.12, 0.08],
    ...BOTH,
    strong: [0.18, -0.02, 0.05],
    other: [0.18, -0.02, 0.05],
  });
  mother.takes("strong", KNEELS + 0.95, KNEELS + 2.2, body("slim", "head", -0.02), {
    before: 0.4,
    after: 0.4,
    skin: 0.07,
  });
  mother.takes("other", KNEELS + 1.05, KNEELS + 2.1, body("slim", "chest", 0.05), {
    before: 0.4,
    after: 0.4,
    skin: 0.062,
  });
  slim.do(DOWN + 2.6, 0.7, { strong: [0.12, -0.18, 0.04], bend: 0.22 });
  slim.do(KNEELS + 1.4, 0.4, { nod: 0.15 });
  const RISES = KNEELS + 2.45;
  loser.walks(RISES - 1.9, [[0.7, -0.12]], 0.5);
  loser.faces(RISES - 0.7, slim.where(RISES), 0.3);
  loser.looks(RISES - 1.6, "slim");
  loser.takes("other", RISES, RISES + 1.3, body("slim", "chest", 0.02), { before: 0.35, skin: 0.062 });
  loser.do(RISES - 0.4, 0.4, { bend: 0.35, hip: [-0.04, 0.32, 0] });
  loser.do(RISES + 0.2, 0.7, { bend: 0.04, hip: [0, 0.37, 0] });
  slim.do(RISES, 0.85, {
    hip: [0, 0.35, 0],
    bend: 0.26,
    stance: [0, 0],
    nod: 0,
    other: [0.14, -0.12, 0.06],
    strong: [0.1, -0.13, -0.06],
  }); // holds his arm
  mother.do(RISES - 0.05, 0.8, { hip: [0, 0.37, 0], bend: 0.06, stance: [0, 0], ...HANGS });

  // The stall: whoever is nearest throws sand on it, and nobody asks which god anybody prays to.
  const SAND = LETS_GO + 0.5;
  const heaps = [];
  const throwsSand = (actor, begins, spot, times, pace, by = []) => {
    const there = actor.walks(begins, [...by, spot], 0.8);
    actor.faces(there - 0.2, STALL, 0.3);
    actor.looks(begins, FIRE);
    let next = there;
    for (let i = 0; i < times; i++) {
      actor.moves(
        next,
        [
          0.32 * pace,
          {
            hip: [-0.07, 0.22, 0],
            bend: 0.95,
            ...BOTH,
            strong: [0.17, -0.27, 0.05],
            other: [0.17, -0.27, 0.05],
            fist: 0,
          },
        ],
        [0.1, {}],
        [
          0.3 * pace,
          { hip: [0.04, 0.36, 0], bend: 0.05, strong: [0.2, 0.05, 0.04], other: [0.2, 0.05, 0.04] },
        ],
        [0.14, { strong: [0.2, 0.11, 0.07], other: [0.2, 0.11, 0.07] }],
      );
      heaps.push({ at: next + (0.62 * pace + 0.12), who: actor.name });
      next += 0.86 * pace + 0.12 + i * 0.03;
    }
    actor.do(next, 0.4, { ...HANGS, hip: [0, 0.37, 0], bend: 0.08 });
    return next;
  };
  const done = Math.max(
    throwsSand(thrower, SAND - 1.1, [-1.2, -0.36], 6, 0.95),
    // Round the front, past the two who are on their knees.
    throwsSand(hothead, SAND - 0.6, [-0.94, -0.27], 4, 0.85, [
      [0.35, 0.62],
      [-0.45, 0.42],
    ]),
    throwsSand(wrestler, SAND + 0.3, [-0.44, -0.58], 4, 1.05),
  );
  torchRight.do(SAND + 0.4, 0.4, HANGS);
  throwsSand(torchRight, SAND + 0.8, [-0.66, -0.29], 3, 1.0);
  const OUT = done - 0.4;
  torchLeft.do(SAND, 0.4, { bend: 0.12 });
  torchLeft.walks(SAND - 1.6, [[-1.42, -0.12]], 0.45, Math.PI * 0.8);

  // They stand there and look at it. The two who threw stones at each other are side by side.
  const STANDS = done + 0.4;
  hothead.looks(STANDS + 0.6, "thrower");
  thrower.looks(STANDS + 1.1, "hothead");
  thrower.moves(
    STANDS + 0.2,
    [0.4, { strongBusy: 1, strong: [0.1, 0.13, 0.01] }],
    [0.5, { strong: [0.09, 0.12, -0.06] }],
    [0.5, HANGS],
  ); // wipes his face
  hothead.looks(STANDS + 2.0, [-0.8, 0, -0.5]);

  // ---- And home ----
  const homeRight = [...ways.right].reverse();
  const homeLeft = [...ways.left].reverse();
  const ends = [];
  const leaves = (actor, when, way, pace, by = []) => {
    actor.looks(when + 0.4, null);
    const gone = actor.walks(when, [...by, ...laneOf(actor.name, way)], pace);
    actor.seen = [actor.seen[0], gone];
    ends.push(gone);
    return gone;
  };
  const OFF = RISES + 1.5;
  const beside = [[0.8, 0.22]];
  mother.takes("other", RISES + 1.0, RISES + 3.4, body("slim", "chest", 0.0), {
    before: 0.4,
    after: 0.6,
    skin: 0.07,
  });
  slim.do(OFF, 0.4, { bend: 0.2, lean: 0.05 });
  leaves(slim, OFF, homeRight, 0.33, beside);
  leaves(mother, OFF + 0.05, homeRight, 0.33, [[0.72, 0.36]]);
  leaves(loser, OFF + 1.4, homeRight, 0.33, [[0.85, 0.02]]);
  // The big one watches them go. His friend comes and puts a hand on his shoulder, and he lets himself be led away.
  big.looks(OFF - 0.6, "slim");
  const COMES = Math.max(STANDS + 0.4, OFF + 1);
  const [bx, bz] = big.where(COMES);
  const reaches = wrestler.walks(COMES, [[bx - 0.27, bz - 0.13]], 0.5);
  wrestler.faces(reaches - 0.2, [bx, bz], 0.3);
  wrestler.looks(COMES, "big");
  wrestler.takes(
    "strong",
    reaches + 0.2,
    reaches + 1.6,
    () => big.person.shoulders[0].clone().applyMatrix4(big.person.at),
    { before: 0.4, skin: 0.05 },
  );
  big.looks(reaches + 0.5, "wrestler");
  big.do(reaches + 0.5, 0.6, { bend: 0.16, nod: 0 });
  leaves(big, reaches + 1.5, homeLeft, 0.38, [[-0.6, 0.24]]);
  leaves(wrestler, reaches + 1.7, homeLeft, 0.4, [[-0.62, 0.05]]);
  leaves(torchLeft, STANDS + 1.2, homeLeft, 0.42);
  leaves(thrower, STANDS + 3.2, homeLeft, 0.46, [[-1.0, 0.1]]);
  leaves(hothead, STANDS + 2.7, homeRight, 0.5, [
    [-0.35, 0.0],
    [0.5, 0.14],
  ]);
  leaves(torchRight, STANDS + 2.0, homeRight, 0.46, [
    [-0.3, -0.24],
    [0.5, -0.18],
  ]);

  if (ways.fromOpenGround) {
    alwaysThere(actors);
  }
  const lasts = Math.max(...ends) + 0.2;
  const stage = makeStage(actors, lasts);
  const stick = (from, until) => (second) => (second > from && second < until ? "cudgel" : null);
  const torch = (until) => (second) => (second < until ? "torch" : null);
  // How much of it burns: from the torch on the roof until the last of the sand.
  const burns = (second) =>
    smooth((second - CATCHES) / 5) * (1 - smooth((second - SAND - 0.6) / (OUT - SAND - 0.6)));
  const charred = (second) => clamp((second - CATCHES - 2.4) / 2.6, 0, 1);
  const FALLS_IN = CATCHES + 6.2;
  Object.assign(stage, {
    now,
    sideOf: (name) => (CAST[name] ? (CAST[name][0] < 0 ? "left" : "right") : undefined),
    holds: {
      big: stick(-1, LETS_GO),
      slim: stick(-1, DOWN),
      torchLeft: torch(HIT + 0.16),
      torchRight: torch(TORCH),
    },
    props: [
      ...stones.map((prop) => ({ prop, seen: [-1, Infinity] })),
      { prop: dropped, seen: [HIT + 0.15, Infinity] },
      { prop: flung, seen: [TORCH, CATCHES + 2.6] },
      { prop: lost, seen: [DOWN, Infinity] },
      { prop: letGo, seen: [LETS_GO, Infinity] },
    ],
    still: [
      { model: "jarsInStand", at: [STALL[0], STALL[1] - 0.02], size: 0.95 },
      { model: "fruitBasket", at: [STALL[0] + 0.32, STALL[1] + 0.16], size: 0.85 },
    ],
    dust: [
      [FALLS, "loser", 1.1],
      [DOWN + 0.15, "slim", 0.8],
      [BREAK + 0.2, "slim", 0.5],
      [HIT + 0.2, "torchLeft", 0.5],
      [FALLS_IN + 0.35, [STALL[0], STALL[1] + 0.1], 1.3],
    ],
    meets(second) {
      const near = Math.min(...CLASH.map((clash) => Math.abs(second - clash)));
      const locked = second > LOCK && second < BREAK ? 1 : 0;
      const blocks = Math.min(...BLOWS.map((hit) => Math.abs(second - hit)));
      meetSticks(big, slim, Math.max(locked, 1 - smooth((near - 0.02) / 0.09)), 0.12);
      meetSticks(big, slim, 1 - smooth((blocks - 0.03) / 0.08), 0.06);
    },
    more: (put, second, clock) =>
      drawStall(put, second, clock, { burns, charred, FALLS_IN, heaps, actors, CATCHES }),
    beats: {
      start: T,
      first: FIRST,
      second: SECOND,
      run: RUN,
      lock: LOCK,
      swing: SWING,
      thigh: THIGH,
      roars: ROARS,
      down: DOWN,
      hurls: HURLS,
      torch: TORCH,
      catches: CATCHES,
      now: NOW,
      letsGo: LETS_GO,
      kneels: KNEELS,
      sand: SAND,
      out: OUT,
      off: OFF,
      stands: STANDS,
    },
    CLASH,
    BLOWS,
  });
  return stage;
}

// ---- The stall ----

const FLAMES = 17;
const SMOKES = 16;
const GRAINS = 12;
function drawStall(put, second, clock, { burns, charred, FALLS_IN, heaps, actors, CATCHES }) {
  const [x, z] = STALL;
  const black = charred(second);
  const fallen = smooth((second - FALLS_IN) / 0.45);
  const fire = burns(second);
  put(black > 0.5 ? "burntPoles" : "stallPoles", x, 0, z, 0, 1);
  // The roof burns from the middle outwards. Then one side of it comes down.
  const high = ROOF * (1 - fallen) + 0.2 * fallen;
  if (black < 0.75) {
    put("stallRoof", x, high, z, 0, 1, 0.17 * (1 - fallen));
  } else {
    put(
      "burntRoof",
      x + fallen * 0.05,
      high,
      z + fallen * 0.1,
      fallen * 0.2,
      1,
      0.17 + fallen * 0.35,
      fallen * 0.34,
    );
  }
  if (black > 0) {
    put("ash", x, 0.002, z + 0.05, 0, black);
  }
  const spread = clamp((second - CATCHES) / 4, 0.12, 1);
  for (let i = 0; i < FLAMES && fire > 0.03; i++) {
    const across = (((i * 0.618) % 1) - 0.5) * 0.85 * spread;
    const deep = (((i * 0.382) % 1) - 0.5) * 0.36 * spread;
    const flicker = 0.75 + Math.sin(clock * (9 + (i % 4)) + i * 2.1) * 0.2 + Math.sin(clock * 17 + i) * 0.12;
    const size = fire * (1.6 + ((i * 0.27) % 1) * 2.2);
    const low = i % 3 === 0 && black > 0.4 ? 0.06 : high;
    put("flame", x + 0.1 * (1 - spread) + across, low, z + deep, i * 1.3, [
      size,
      size * flicker * 1.25,
      size,
    ]);
  }
  const smokes = Math.max(fire, black * 0.45 * (1 - smooth((second - FALLS_IN - 22) / 14)));
  for (let i = 0; i < SMOKES && smokes > 0.04; i++) {
    const rise = (clock * 0.17 + i / SMOKES) % 1;
    const swell = Math.sin(Math.min(1, rise * 1.6) * Math.PI * 0.5) * (1 - rise) ** 0.6;
    put(
      "smoke",
      x + rise * 0.8 + Math.sin(i * 4 + clock * 0.4) * 0.05,
      high + 0.1 + rise * 2.2,
      z + Math.sin(i * 7) * 0.08,
      i,
      Math.max(0.01, swell * smokes * 3),
    );
  }
  // Sand, a double handful at a time.
  for (const { at, who } of heaps) {
    const since = second - at;
    if (since < 0 || since > 0.6) {
      continue;
    }
    const [fromX, fromZ] = actors[who].where(at);
    for (let i = 0; i < GRAINS; i++) {
      const share = clamp((since - (i % 4) * 0.02) / 0.5, 0, 1);
      const [toX, toZ] = [x + (((i * 0.618) % 1) - 0.5) * 0.6, z + (((i * 0.382) % 1) - 0.5) * 0.3];
      const [startX, startZ] = [fromX + (x - fromX) * 0.3, fromZ + (z - fromZ) * 0.3];
      const size = 0.12 + (i % 3) * 0.06;
      if (share > 0 && share < 1) {
        put(
          "dustPuff",
          startX + (toX - startX) * share,
          0.62 + (high * 0.8 - 0.62) * share + share * (1 - share) * 0.7,
          startZ + (toZ - startZ) * share,
          i,
          size,
        );
      }
    }
  }
}
