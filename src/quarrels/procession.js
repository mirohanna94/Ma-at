// Two gods' people in one market, another time. Four people carry their god past in his shrine, with the curtain closed. The
// woman with the onions prays to the other one. She whispers something to her grandson, and a fig flies. The shrine nearly
// falls. She pulls the boy out by his ear and both of them bow very low, until nobody is looking any more.
import { alwaysThere, drops, makeActor, makeProp, makeStage, smooth } from "./acting.js";

const HANGS = { strongBusy: 0, otherBusy: 0 };
const BOTH = { strongBusy: 1, otherBusy: 1 };
const MAT = [0.12, -0.47];
const SHE_STANDS = [MAT[0], MAT[1] - 0.3];
const FRUIT = [MAT[0] - 0.36, MAT[1] - 0.05];
const LEFT = Math.PI / 2; // those who come from the left look this way
const SINGS_BEHIND = 0.75; // and she comes so far after the last of them
const FOLLOW = 2.6; // seconds between the priest and those who carry, because people in the streets take smaller steps
const APART = 0.84; // between the two who carry it
const PACE = 0.42;
const STREET = 0.24;
const STOPS = -0.35; // where the one in front is when it hits him
const LEAD = 1.05; // how far the priest is in front
const TURNED = -Math.PI / 2;

const longOf = (points) =>
  points.slice(1).reduce((sum, [x, z], i) => sum + Math.hypot(x - points[i][0], z - points[i][1]), 0);
/** What is left of a way after so far. */
function from(points, gone) {
  let [at, ...rest] = points;
  while (rest.length > 1 && longOf([at, rest[0]]) < gone) {
    gone -= longOf([at, rest[0]]);
    [at, ...rest] = rest;
  }
  const share = gone / longOf([at, rest[0]]);
  return [[at[0] + (rest[0][0] - at[0]) * share, at[1] + (rest[0][1] - at[1]) * share], ...rest];
}
/** Their way home. If the houses are on the side they came from, they go round in front, so that nobody has to turn on the spot
 * with a god on his shoulders. */
function wayOn({ right, left, blocked = () => false }) {
  const homeFrom = (way) => [...way].reverse().slice(1);
  const straight = [[1.05, STREET], ...homeFrom(right)];
  if (straight[1][0] > 1) {
    return { points: straight, side: "right" };
  }
  const isOpen = (round) => round.every(([x, z]) => !blocked(x, z));
  for (const wide of [1, 0.75, 0.55]) {
    const round = [
      [1.2, STREET],
      [1.2 + 0.55 * wide, STREET + 0.26 * wide],
      [1.2 + 0.7 * wide, STREET + 0.76 * wide],
      [1.2 + 0.35 * wide, STREET + 1.21 * wide],
      [1.2 - 0.4 * wide, STREET + 1.36 * wide],
    ];
    if (isOpen(round)) {
      // Whichever street is on that side.
      const side = right[0][1] > 0.5 || left[0][1] <= 0.5 ? "right" : "left";
      const rest = homeFrom({ right, left }[side]).filter(([x, z]) => Math.hypot(x, z) > 1.3);
      return { points: [...round, ...rest], side };
    }
  }
  return { points: straight, side: "right" };
}
// So long after they go on, the shrine is in the middle, where one way ends and the next begins. The priest is there already.
const PASSES = 4;
const halfway = (one, other) => [(one[0] + other[0]) / 2, (one[1] + other[1]) / 2];
const upTo = (points, less) => from([...points].reverse(), less).reverse();

export function procession({ looks, ways }) {
  const comes = [...ways.left.slice(0, -1), [-1.05, STREET], [STOPS, STREET]];
  const person = (name, scale, seed, at, turn) =>
    makeActor({ name, look: looks[name], scale, seed, at, turn });
  // Where no street is near, all of them stand there and wait, in the order they walk in.
  const isWaiting = ways.fromOpenGround;
  const boysWay = isWaiting
    ? [[ways.right[0][0], ways.right[0][1] - 0.55], ...ways.right.slice(1)]
    : ways.right;
  const inFront = from(comes, APART);
  const front = person("front", 1.03, 2, inFront[0], LEFT);
  const behind = person("behind", 1.02, 6, comes[0], LEFT);
  const priest = person("priest", 0.99, 9, isWaiting ? from(comes, APART + 0.6)[0] : comes[0], LEFT);
  const singer = person(
    "singer",
    0.93,
    13,
    isWaiting ? [comes[0][0] - SINGS_BEHIND, comes[0][1]] : comes[0],
    LEFT,
  );
  const seller = person("seller", 0.93, 14, SHE_STANDS, 0);
  const boy = person("boy", 0.66, 17, boysWay[0], TURNED);
  const actors = { front, behind, priest, singer, seller, boy };
  const now = { second: 0 };
  const body =
    (who, part, up = 0) =>
    () => {
      const place = actors[who].person[part].clone();
      place.y += up;
      return place;
    };

  // ---- Her grandson comes running, and gets a fig ----
  const BOY_STANDS = [0.4, -0.52];
  boy.seen = [0.1, Infinity];
  const there = boy.walks(0.1, [...boysWay.slice(1), [0.62, -0.3], BOY_STANDS], 0.72);
  boy.faces(there - 0.1, SHE_STANDS, 0.3);
  boy.looks(there - 1, "seller");
  seller.looks(there - 1.4, "boy");
  boy.moves(
    there,
    [0.25, { strongBusy: 1, strong: [0.2, -0.02, 0.05] }],
    [0.9, {}],
    [0.2, { strong: [0.17, 0.03, 0.06] }],
  );
  const fig = makeProp("fig", 1);
  const fallen = makeProp("fig", 1);
  /** She takes a fig out of the basket and gives it to him. Gives back when he has it. */
  const gives = (what, begins) => {
    const lies = [FRUIT[0], 0.1, FRUIT[1]];
    what.goes(0, lies);
    seller.walks(begins, [[-0.03, -0.72]], 0.5, -0.9);
    const takes = begins + 0.95;
    seller.looks(begins + 0.1, lies);
    seller.moves(
      takes - 0.45,
      [
        0.4,
        { ...BOTH, strong: [0.15, -0.2, 0.04], other: [0.1, -0.2, 0.08], bend: 0.7, hip: [-0.03, 0.31, 0] },
      ],
      [0.15, {}],
      [0.45, { bend: 0.1, hip: [0, 0.37, 0], strong: [0.15, -0.12, 0.04], otherBusy: 0 }],
    );
    seller.takes("strong", takes, takes + 0.05, () => lies, { before: 0.35, after: 0.3, skin: 0.015 });
    what.goes(takes + 0.04, () => seller.hands[1], { takes: 0.05 });
    seller.looks(takes + 0.4, "boy");
    const back = seller.walks(takes + 0.25, [SHE_STANDS], 0.5, 1.2);
    seller.do(back - 0.2, 0.3, { strong: [0.18, -0.1, 0.03], bend: 0.3 });
    const has = back + 0.35;
    boy.takes("strong", has, has + 0.05, () => seller.hands[1], { before: 0.3, skin: 0.02 });
    what.goes(has + 0.04, () => boy.hands[1], { takes: 0.06 });
    boy.do(has + 0.1, 0.4, { strong: [0.12, -0.05, 0.05] });
    seller.do(has + 0.15, 0.4, { ...HANGS, bend: 0.05 });
    return has;
  };
  const HAS = gives(fig, there + 0.2);

  // ---- They carry their god through the market ----
  const whole = longOf(inFront);
  const walks = whole / PACE + 0.45;
  const T0 = Math.max(5, HAS + 4.3 - walks);
  const HIT = T0 + walks - 0.28;
  front.walks(T0, inFront.slice(1), PACE);
  behind.walks(T0, upTo(comes, APART).slice(1), PACE);
  const LEADS = [STOPS + LEAD, STREET];
  isWaiting
    ? priest.walks(T0 - (LEAD - 0.6) / PACE, [...from(comes, APART + 0.6).slice(1), LEADS], PACE)
    : priest.walks(T0 - (APART + LEAD) / PACE, [...comes.slice(1), LEADS], PACE);
  singer.walks(isWaiting ? T0 : T0 + SINGS_BEHIND / PACE, upTo(comes, APART + SINGS_BEHIND).slice(1), PACE);
  const UNDER = { ...BOTH, strong: [0.07, -0.005, 0.115], other: [0.07, -0.005, 0.115], fist: 1, bend: 0.06 };
  front.do(0, 0.01, UNDER);
  behind.do(0, 0.01, UNDER);
  front.looks(0, null);
  behind.looks(0.1, null);
  const PRAYS = { ...BOTH, strong: [0.17, 0.08, 0.12], other: [0.17, 0.08, 0.12], fist: 0, nod: -0.08 };
  priest.do(0, 0.01, PRAYS);
  // The girl behind them sings and claps, not quite in time with her feet.
  let claps = T0 + 1.4;
  singer.do(0, 0.01, { ...BOTH, strong: [0.17, -0.05, 0.08], other: [0.17, -0.05, 0.08], bend: -0.04 });
  while (claps < HIT - 0.4) {
    claps = singer.moves(
      claps,
      [0.13, { strong: [0.18, -0.03, 0.012], other: [0.18, -0.03, 0.012] }],
      [0.27, { strong: [0.17, -0.05, 0.08], other: [0.17, -0.05, 0.08] }],
    );
  }

  // ---- She sees them come ----
  const SEES = HAS + 0.5;
  seller.looks(SEES, "priest");
  boy.looks(HAS + 0.15, () => boy.hands[1]);
  boy.looks(SEES + 0.5, "priest");
  boy.faces(SEES + 0.5, [-0.7, STREET], 0.4);
  seller.do(SEES + 0.2, 0.4, { ...BOTH, strong: [0.08, -0.13, 0.0], other: [0.1, -0.15, 0.0], bend: -0.04 }); // folds her arms
  // She bends down to him and says something behind her hand.
  const WHISPERS = HIT - 2.6;
  seller.faces(WHISPERS - 0.2, BOY_STANDS, 0.35);
  seller.moves(
    WHISPERS,
    [0.4, { bend: 0.62, hip: [-0.02, 0.33, 0], strong: [0.13, 0.05, 0.06], otherBusy: 0 }],
    [0.75, {}],
    [0.35, { bend: 0.04, hip: [0, 0.37, 0], ...HANGS }],
  );
  seller.looks(WHISPERS, "boy");
  boy.looks(WHISPERS + 0.25, "seller");
  boy.looks(WHISPERS + 1.0, () => boy.hands[1]);
  boy.looks(WHISPERS + 1.45, "front");
  seller.faces(WHISPERS + 1.3, 0, 0.4);
  seller.looks(WHISPERS + 1.35, [-1.5, 0.7, -0.4]); // she's looking at something else altogether

  // ---- The fig ----
  const LETS_GO = HIT - 0.4;
  boy.faces(LETS_GO - 0.95, [STOPS, STREET], 0.3);
  boy.moves(
    LETS_GO - 0.6,
    [
      0.38,
      {
        twist: 0.75,
        hipTurn: 0.35,
        bend: -0.16,
        hip: [-0.08, 0.34, 0],
        ...BOTH,
        strong: [-0.15, 0.09, 0.15],
        other: [0.2, 0.02, 0.09],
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
    [0.35, { twist: 0, hipTurn: 0, bend: 0.02, hip: [0, 0.37, 0], stance: [0, 0] }],
    // Oh.
    [0.2, { ...BOTH, strong: [0.08, 0.05, 0.03], other: [0.08, 0.05, 0.03], fist: 0 }],
  );
  fig.goes(LETS_GO, body("front", "head", 0.02), { takes: 0.4, high: 0.09, spins: 8 });
  drops(fig, HIT, [STOPS + 0.16, STREET - 0.17], {
    from: 0.04,
    falls: 0.34,
    rolls: [0.07, -0.04],
    low: 0.014,
  });

  // His knee gives way, and the god leans forward.
  const DEEP = HIT + 0.42;
  front.knocked(HIT, { bend: 1.8, lean: 2.2 });
  front.moves(
    HIT + 0.02,
    [0.4, { hip: [-0.02, 0.2, 0], bend: 0.2, stance: [0.14, -0.14], lean: -0.06 }],
    [0.55, { hip: [-0.02, 0.21, 0] }],
    [0.3, { hip: [-0.02, 0.24, 0], bend: 0.28 }],
    [0.75, { hip: [0, 0.37, 0], bend: 0.06, stance: [0, 0], lean: 0 }],
  );
  behind.knocked(DEEP - 0.2, { bend: 2.2 });
  behind.moves(
    HIT + 0.2,
    [0.3, { hip: [-0.05, 0.33, 0], bend: 0.0, stance: [-0.12, 0.1] }],
    [1.0, { hip: [-0.05, 0.32, 0] }],
    [0.7, { hip: [0, 0.37, 0], bend: 0.06, stance: [0, 0] }],
  );
  behind.looks(HIT + 0.15, "front");
  front.looks(HIT + 0.25, [STOPS + 0.2, 0, STREET - 0.18]);
  singer.looks(HIT + 0.1, "front");
  singer.do(HIT + 0.2, 0.25, { ...BOTH, strong: [0.08, 0.06, 0.03], other: [0.08, 0.06, 0.03], bend: -0.08 });
  singer.do(HIT + 2.6, 0.5, HANGS);
  // The priest hears it, comes back, and gets his hands under it.
  priest.looks(HIT + 0.25, "front");
  priest.do(HIT + 0.2, 0.3, { nod: 0 });
  const helps = priest.walks(HIT + 0.3, [[STOPS + 0.3, STREET]], 0.8, TURNED);
  priest.do(HIT + 0.35, 0.3, { strong: [0.19, 0.0, 0.12], other: [0.19, 0.0, 0.12], bend: 0.24 });
  for (const [hand, side] of [
    ["strong", 1],
    ["other", 0],
  ]) {
    priest.takes(
      hand,
      helps,
      HIT + 2.0,
      () => front.person.shoulders[side].clone().applyMatrix4(front.person.at),
      { before: 0.3, after: 0.4, skin: 0.05 },
    );
  }
  priest.do(HIT + 1.3, 0.7, { bend: 0.02 });

  // ---- Who was that? ----
  seller.looks(HIT + 0.15, "front");
  seller.do(HIT + 0.2, 0.25, { strongBusy: 1, strong: [0.08, 0.06, 0.02], bend: -0.05 });
  seller.moves(
    HIT + 0.9,
    [0.14, { bend: 0.1 }],
    [0.14, { bend: 0.0 }],
    [0.14, { bend: 0.09 }],
    [0.3, { bend: 0 }],
  ); // that isn't a cough
  boy.looks(HIT + 0.2, "front");
  const RUNS = HIT + 1.05;
  boy.do(RUNS - 0.05, 0.2, HANGS);
  const HIDES = boy.walks(
    RUNS,
    [
      [0.42, -0.8],
      [0.3, -0.98],
    ],
    0.7,
  );
  boy.faces(HIDES - 0.1, -0.5, 0.3);
  boy.do(HIDES, 0.3, {
    ...BOTH,
    strong: [0.12, -0.05, 0.05],
    other: [0.12, -0.05, 0.1],
    hip: [0, 0.33, 0],
    bend: 0.12,
  });
  boy.takes("other", HIDES + 0.2, HIDES + 3.3, body("seller", "belly", -0.02), { before: 0.3, skin: 0.08 });
  boy.looks(HIDES, "priest");
  const ASKS = HIT + 2.35;
  priest.looks(ASKS - 0.3, "boy");
  priest.do(ASKS - 0.2, 0.3, HANGS);
  const before = priest.walks(
    ASKS,
    [
      [-0.02, 0.0],
      [-0.2, -0.24],
    ],
    0.55,
  );
  priest.faces(before - 0.2, [0.22, -0.85], 0.25);
  priest.looks(before - 0.2, "boy");
  // That one. Behind you.
  priest.moves(
    before,
    [0.25, { strongBusy: 1, strong: [0.2, -0.02, 0.04], bend: 0.14 }],
    [0.2, { strong: [0.16, 0.0, 0.05] }],
    [0.18, { strong: [0.21, -0.04, 0.04], bend: 0.18 }],
    [0.9, {}],
  );
  seller.looks(before - 0.8, "priest");
  seller.do(before - 0.6, 0.3, { strongBusy: 0, bend: 0.0 });
  // Mine? She turns round, and there he is.
  seller.moves(
    before + 0.45,
    [0.25, { ...BOTH, strong: [0.12, -0.08, 0.2], other: [0.12, -0.08, 0.2], bend: -0.04 }],
    [0.45, {}],
    [0.3, HANGS],
  );
  const EAR = before + 1.75;
  seller.faces(EAR - 0.65, [0.3, -0.98], 0.4);
  seller.looks(EAR - 0.7, "boy");
  boy.looks(EAR - 0.4, "seller");
  seller.do(EAR - 0.3, 0.3, { strongBusy: 1, strong: [0.16, -0.03, 0.08], bend: 0.25 });
  const BOWS = EAR + 1.5;
  seller.takes("strong", EAR, BOWS - 0.1, body("boy", "head", 0.0), {
    before: 0.25,
    after: 0.4,
    skin: 0.055,
  });
  boy.do(EAR, 0.2, { lean: -0.2, ...HANGS, hip: [0, 0.36, 0], bend: 0.05 });
  boy.knocked(EAR, { lean: -1.5 });
  const out = boy.walks(
    EAR + 0.15,
    [
      [0.44, -0.84],
      [0.42, -0.66],
    ],
    0.42,
  );
  seller.walks(EAR + 0.2, [[0.17, -0.7]], 0.2, 1.3);
  boy.faces(Math.max(out - 0.1, BOWS - 0.4), [0.42, 0.3], 0.3);
  seller.faces(BOWS - 0.35, 0.25, 0.35);
  // Both of them bow, she the lowest of all.
  const LOW = {
    bend: 0.95,
    hip: [-0.07, 0.34, 0],
    ...BOTH,
    strong: [0.1, -0.24, 0.05],
    other: [0.1, -0.24, 0.05],
  };
  boy.looks(BOWS - 0.2, null);
  seller.looks(BOWS - 0.2, null);
  boy.do(BOWS + 0.1, 0.5, { ...LOW, lean: 0 });
  seller.do(BOWS, 0.6, LOW);
  priest.looks(BOWS + 0.3, "seller");
  priest.moves(BOWS + 0.3, [0.5, { ...HANGS, bend: 0.02 }], [0.25, { nod: 0.18 }], [0.3, { nod: 0 }]);

  // ---- And on they go ----
  const TURNS = BOWS + 1.35;
  const leads = priest.walks(TURNS, [[0.05, 0.05], LEADS], 0.55);
  priest.faces(leads - 0.1, LEFT, 0.35);
  priest.looks(TURNS, "front");
  priest.do(leads, 0.5, PRAYS);
  front.looks(HIT + 2.2, "seller");
  behind.looks(HIT + 2.6, "seller");
  singer.looks(HIT + 2.4, "seller");
  const GOES = leads + 0.35;
  for (const actor of [front, behind, priest, singer]) {
    actor.looks(GOES, null);
  }
  const { points: home, side: homeSide } = wayOn(ways);
  if (isWaiting) {
    home.push([home.at(-1)[0] + 1.6, home.at(-1)[1]]);
  }
  const ends = {
    priest: priest.walks(GOES, home, PACE),
    front: front.walks(GOES + FOLLOW, [LEADS, ...upTo(home, APART)], PACE),
    behind: behind.walks(GOES + FOLLOW, [[STOPS, STREET], ...upTo(home, APART * 2)], PACE),
  };
  ends.singer = singer.walks(
    GOES + FOLLOW + 0.9,
    [[STOPS, STREET], ...(isWaiting ? upTo(home, APART * 2 + SINGS_BEHIND) : home)],
    PACE,
  );
  let sings = GOES + 1.2;
  while (sings < ends.singer - 0.6) {
    sings = singer.moves(
      sings,
      [0.13, { ...BOTH, strong: [0.18, -0.03, 0.012], other: [0.18, -0.03, 0.012], bend: -0.04 }],
      [0.27, { strong: [0.17, -0.05, 0.08], other: [0.17, -0.05, 0.08] }],
    );
  }

  // ---- She stays down until they have gone by ----
  const PEEKS = GOES + FOLLOW + 3.2;
  seller.looks(PEEKS, "singer");
  const RISES = GOES + FOLLOW + 4.3;
  seller.do(RISES, 0.6, { bend: 0.0, hip: [0, 0.37, 0], ...HANGS });
  boy.do(RISES + 0.5, 0.4, { bend: 0.03, hip: [0, 0.37, 0], ...HANGS });
  boy.looks(RISES + 0.7, "seller");
  boy.faces(RISES + 0.8, SHE_STANDS, 0.35);
  // And then he gets the best one out of the basket.
  const PRIZE = gives(fallen, RISES + 0.9);
  seller.do(PRIZE + 0.5, 0.3, { strongBusy: 1, strong: [0.18, -0.03, 0.08], bend: 0.18 });
  seller.takes("strong", PRIZE + 0.85, PRIZE + 1.5, body("boy", "head", 0.05), {
    before: 0.3,
    after: 0.4,
    skin: 0.045,
  });
  boy.looks(PRIZE + 0.3, () => boy.hands[1]);
  boy.do(PRIZE + 1.0, 0.3, { strong: [0.08, 0.05, 0.02] }); // a bite
  boy.looks(PRIZE + 1.3, "seller");
  seller.do(PRIZE + 1.7, 0.4, { ...HANGS, bend: 0.03 });
  // He runs off, and picks up the other one as well.
  const OFF = PRIZE + 1.9;
  const lies = fig.where(OFF);
  const beside = [lies.x + 0.12, lies.z - 0.08];
  boy.looks(OFF, [lies.x, 0, lies.z]);
  const picks = boy.walks(OFF, [[0.44, -0.3], beside], 0.6) + 0.1;
  boy.faces(picks - 0.3, [lies.x, lies.z], 0.25);
  boy.moves(
    picks - 0.25,
    [0.3, { hip: [-0.05, 0.22, 0], bend: 0.85, ...BOTH, other: [0.14, -0.27, 0.06] }],
    [0.08, {}],
    [0.3, { hip: [0, 0.37, 0], bend: 0.05, other: [0.12, -0.08, 0.1] }],
  );
  boy.takes("other", picks + 0.03, picks + 0.08, () => [lies.x, 0.025, lies.z], {
    before: 0.25,
    after: 0.2,
    skin: 0.01,
  });
  fig.goes(picks + 0.06, () => boy.hands[0], { takes: 0.05 });
  boy.looks(picks + 0.5, null);
  ends.boy = boy.walks(picks + 0.4, [...boysWay].reverse(), 0.75);
  seller.looks(OFF + 0.2, "boy");
  seller.faces(OFF + 0.4, 0, 0.5);
  // Her eyes go back to where the god went, and she shakes her head.
  seller.looks(picks + 1.4, [2.2, 0.7, 0.4]);
  const shakes = seller.moves(
    picks + 1.8,
    [0.2, { look: 0.22 }],
    [0.25, { look: -0.22 }],
    [0.25, { look: 0.18 }],
    [0.25, { look: 0 }],
  );
  seller.looks(shakes, null);

  const lasts = Math.max(...Object.values(ends), shakes) + 0.4;
  priest.seen = [T0 - (APART + LEAD) / PACE, ends.priest];
  front.seen = [T0, ends.front];
  behind.seen = [T0, ends.behind];
  singer.seen = [T0 + SINGS_BEHIND / PACE, ends.singer];
  boy.seen = [0.1, ends.boy];
  seller.seen = [-1, lasts + 1];

  if (isWaiting) {
    alwaysThere(actors);
  }
  const stage = makeStage(actors, lasts);
  /** The shrine rests on four shoulders, so it leans when one of the men goes down. */
  const shrine = () => {
    const [one, other] = [front, behind].map(({ person: who }) => who.middle.clone().applyMatrix4(who.at));
    const middle = one.clone().add(other).multiplyScalar(0.5);
    const long = Math.hypot(one.x - other.x, one.z - other.z);
    return {
      x: middle.x,
      y: middle.y + 0.035,
      z: middle.z,
      turn: Math.atan2(one.x - other.x, one.z - other.z),
      tilt: Math.atan2(other.y - one.y, long),
    };
  };
  Object.assign(stage, {
    now,
    shrine,
    holds: {},
    together(name, second) {
      return ["front", "behind", "singer", "more"].includes(name)
        ? halfway(front.where(second), behind.where(second))
        : null;
    },
    // The figs are with the boy, and "more" is the shrine.
    sideOf: (name, second) =>
      !name || name === "boy"
        ? "right"
        : second < GOES + (name === "priest" ? 0 : PASSES)
          ? "left"
          : homeSide,
    props: [
      { prop: fig, seen: [there + 0.2, isWaiting ? Infinity : ends.boy - 0.3] },
      { prop: fallen, seen: [RISES + 0.9, isWaiting ? Infinity : ends.boy - 0.3] },
    ],
    still: [
      { model: "greensOnMat", at: [MAT[0], MAT[1]], size: 1 },
      { model: "fruitBasket", at: FRUIT, size: 0.9 },
      { model: "grainBasket", at: [MAT[0] - 0.33, MAT[1] - 0.27], size: 0.8 },
    ],
    dust: [[DEEP - 0.05, "front", 0.6]],
    more(put, second) {
      const size = isWaiting
        ? 1
        : smooth(Math.min(second - T0, Math.min(ends.front, ends.behind) - second) / 0.5);
      if (size > 0.01) {
        const { x, y, z, turn, tilt } = shrine();
        put("carriedShrine", x, y * size, z, turn, size, tilt);
      }
    },
    beats: {
      has: HAS,
      whispers: WHISPERS,
      hit: HIT,
      asks: ASKS,
      ear: EAR,
      bows: BOWS,
      goes: GOES,
      rises: RISES,
      prize: PRIZE,
      off: OFF,
    },
  });
  return stage;
}
