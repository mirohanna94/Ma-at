// Two gods' people in one market. A man carries bread to his god's temple and walks into one who prays to the other. Words,
// a finger, a shove, and he sits in the dust among his loaves. Their friends hold them back, and then the woman whose onions
// they're trampling has had enough of both of them.
import { drops, makeActor, makeProp, makeStage } from "./acting.js";

const HANGS = { strongBusy: 0, otherBusy: 0 };
const BOTH = { strongBusy: 1, otherBusy: 1 };
const MAT = [0.12, -0.47];
const LOAVES = 6;

// The friend and the brother each walk a little to the side of the one they belong to.
const besideThem = (way, aside) => way.map(([x, z]) => [x, z + aside]);

/** `ways` says from where each of them comes, and where they go: lists of places, the last of them next to the market. */
export function marketPush({ looks, ways }) {
  const beside = -0.3;
  const [friendsWay, brothersWay] = [besideThem(ways.left, beside), besideThem(ways.right, beside)];
  const baker = makeActor({
    name: "baker",
    look: looks.baker,
    scale: 1.06,
    seed: 1,
    at: ways.left[0],
    turn: Math.PI / 2,
  });
  const friend = makeActor({
    name: "friend",
    look: looks.friend,
    scale: 0.99,
    seed: 4,
    at: friendsWay[0],
    turn: Math.PI / 2,
  });
  const buyer = makeActor({
    name: "buyer",
    look: looks.buyer,
    scale: 0.98,
    seed: 7,
    at: ways.right[0],
    turn: -Math.PI / 2,
  });
  const brother = makeActor({
    name: "brother",
    look: looks.brother,
    scale: 1.01,
    seed: 11,
    at: brothersWay[0],
    turn: -Math.PI / 2,
  });
  const seller = makeActor({
    name: "seller",
    look: looks.seller,
    scale: 0.93,
    seed: 14,
    at: [MAT[0], MAT[1] - 0.3],
    turn: 0,
  });
  const actors = { baker, friend, buyer, brother, seller };
  const body =
    (who, part, skin = 0) =>
    () => {
      const { person } = actors[who];
      const place = person[part].clone();
      place.y += skin;
      return place;
    };

  // ---- They come ----
  const B = [0.02, -0.03];
  const C = [0.42, -0.06];
  let now = buyer.walks(0.2, [...ways.right.slice(1), [0.5, 0.06], B], 0.6);
  buyer.faces(now - 0.1, Math.PI, 0.5);
  brother.walks(0.9, [...brothersWay.slice(1), C], 0.6);
  const there = Math.max(now, brother.walks(0.9, [], 0.5));
  brother.faces(there + 0.5, [0.02, -0.4], 0.5);
  seller.looks(now - 1, "buyer");
  buyer.looks(now, "seller");
  brother.looks(there + 0.6, "buyer");

  const long = (places) =>
    places.slice(1).reduce((sum, [x, z], i) => sum + Math.hypot(x - places[i][0], z - places[i][1]), 0);
  const way = [...ways.left, [-0.62, 0.13], [-0.09, 0.125]];
  const PACE = 0.58;
  const comes = Math.max(0.3, there + 2.8 - long(way) / PACE);
  const T = baker.walks(comes, way.slice(1), PACE) - 0.25; // they bump into each other
  const at = (after) => T + after;

  // The buyer points at the onions and asks what they cost. She holds up her fingers. He throws up his hands.
  buyer.do(now + 0.3, 0.4, { strongBusy: 1, strong: [0.2, -0.13, 0.03], bend: 0.18 });
  buyer.do(now + 1.3, 0.3, {
    strong: [0.12, -0.06, 0.2],
    otherBusy: 1,
    other: [0.12, -0.06, 0.2],
    bend: -0.02,
  });
  seller.do(now + 0.9, 0.3, { strongBusy: 1, strong: [0.17, 0.02, 0.09], bend: 0.12 });
  seller.do(now + 1.9, 0.4, {
    strong: [0.12, -0.12, 0.05],
    otherBusy: 1,
    other: [0.12, -0.12, 0.05],
    bend: 0,
  });
  buyer.do(now + 2.2, 0.4, { ...HANGS, bend: 0.06 });
  brother.do(there + 1.2, 0.4, { ...BOTH, strong: [0.12, -0.14, 0.0], other: [0.13, -0.16, 0.0] });

  // ---- The bump ----
  baker.do(0, 0.01, { ...BOTH, strong: [0.15, -0.2, 0.085], other: [0.15, -0.2, 0.085], bend: -0.03 });
  baker.looks(at(-0.9), "buyer");
  baker.do(at(-0.45), 0.35, { twist: -0.22, lean: 0.05 });
  baker.knocked(at(0), { twist: 3.2, lean: -2.4 });
  baker.do(at(0.05), 0.2, { strong: [0.17, -0.13, 0.09], other: [0.14, -0.26, 0.09], lean: -0.06 });
  baker.do(at(0.3), 0.3, { strong: [0.15, -0.2, 0.085], other: [0.15, -0.2, 0.085], lean: 0, twist: 0 });
  buyer.pushed(at(0), [0.13, -0.05], 0.55, 1.2);
  buyer.knocked(at(0), { twist: -3.4 });
  buyer.do(at(0.05), 0.16, { ...BOTH, strong: [0.08, -0.08, 0.24], other: [0.1, -0.04, 0.25], bend: 0.22 });
  buyer.do(at(0.6), 0.4, { ...HANGS, bend: 0.02 });
  seller.looks(at(0.15), "baker");
  brother.looks(at(0.25), "baker");
  brother.do(at(0.3), 0.3, { ...HANGS });
  buyer.looks(at(0.35), "baker");
  buyer.faces(at(0.45), [0.0, 0.3], 0.45);

  // He looks at his bread in the dust, and then at who did it.
  baker.looks(at(0.35), [-0.12, 0, 0.42]);
  baker.do(at(0.5), 0.3, { bend: 0.16 });
  baker.looks(at(1.35), "buyer");
  baker.faces(at(1.2), [0.15, -0.08], 0.4);
  baker.do(at(1.3), 0.3, { bend: -0.05 });
  buyer.moves(
    at(1.2),
    [0.25, { ...BOTH, strong: [0.12, -0.1, 0.21], other: [0.12, -0.1, 0.21], bend: -0.02 }], // what do you want from me?
    [0.18, { strong: [0.13, -0.06, 0.23], other: [0.13, -0.06, 0.23], lean: 0.06 }],
    [0.5, { strong: [0.12, -0.11, 0.21], other: [0.12, -0.11, 0.21], lean: 0 }],
    [0.35, HANGS],
  );

  // ---- He puts the basket down and goes up to him ----
  const DOWN = [-0.2, 0.24];
  baker.moves(
    at(1.9),
    [0.45, { hip: [-0.06, 0.24, 0], bend: 0.95, strong: [0.2, -0.27, 0.08], other: [0.2, -0.27, 0.08] }],
    [0.12, {}],
    [0.4, { hip: [0, 0.37, 0], bend: -0.05, ...HANGS }],
  );
  baker.faces(at(1.75), DOWN, 0.3);
  baker.faces(at(2.4), [0.15, -0.08], 0.35);
  baker.walks(at(2.5), [[-0.13, 0.06]], 0.6);
  buyer.walks(at(2.6), [[0.12, -0.03]], 0.4, -Math.PI / 2 - 0.1);
  baker.faces(at(3.1), [0.15, -0.05], 0.2);
  // There lies the god's bread. And you, and you, and you.
  baker.moves(
    at(2.95),
    [
      0.25,
      { otherBusy: 1, other: [0.04, -0.12, 0.24], strongBusy: 1, strong: [0.08, -0.16, 0.1], bend: 0.05 },
    ],
    [0.4, { other: [0.02, -0.14, 0.24] }],
    [0.3, { otherBusy: 0, strong: [0.08, -0.03, 0.07], bend: 0.12, hip: [0.02, 0.365, 0] }],
  );
  const JABS = [at(4.1), at(4.55), at(5.05)];
  JABS.forEach((jab, i) => {
    baker.do(jab - 0.18, 0.12, { strong: [0.07, -0.05, 0.09], twist: 0.16, bend: 0.1 });
    baker.do(jab - 0.05, 0.07, { twist: -0.18, bend: 0.17 + i * 0.03 });
    baker.takes("strong", jab, jab + 0.08, body("buyer", "chest", 0.03), {
      before: 0.1,
      after: 0.16,
      skin: 0.062,
    });
    buyer.knocked(jab, { bend: -1.3 - i * 0.5 });
  });
  buyer.do(at(4.1), 0.3, { bend: -0.05 });
  buyer.looks(at(4.15), "baker.chest");
  buyer.looks(at(4.8), "baker");
  friend.walks(comes + 1.3, [...friendsWay.slice(1), [-0.72, 0.2]], 0.58);
  friend.looks(at(0.2), "baker");
  friend.looks(at(3), "buyer");
  friend.walks(at(3.4), [[-0.52, 0.12]], 0.4);

  // ---- The slap, and the shove ----
  const SLAP = at(5.55);
  baker.do(at(5.3), 0.2, { strong: [0.19, -0.04, 0.05], twist: -0.12 });
  buyer.do(SLAP - 0.25, 0.17, { otherBusy: 1, other: [0.12, 0.03, 0.17], twist: -0.25 });
  buyer.do(SLAP - 0.05, 0.13, { other: [0.13, -0.13, -0.04], twist: 0.25 });
  baker.do(SLAP, 0.12, { strong: [0.1, -0.14, 0.26], twist: 0.3 });
  baker.do(SLAP + 0.25, 0.3, { ...HANGS, twist: 0, bend: 0.05 });
  const SHOVE = at(6.3);
  buyer.moves(
    SHOVE - 0.42,
    [
      0.26,
      {
        ...BOTH,
        strong: [0.05, -0.08, 0.1],
        other: [0.05, -0.08, 0.1],
        hip: [-0.07, 0.33, 0],
        bend: 0.02,
        twist: 0,
      },
    ],
    [
      0.16,
      {
        strong: [0.22, -0.05, 0.06],
        other: [0.22, -0.05, 0.06],
        hip: [0.07, 0.34, 0],
        bend: 0.3,
        stance: [-0.1, 0.12],
      },
    ],
    [0.22, { hip: [0.09, 0.345, 0], bend: 0.34 }],
    [0.55, { ...HANGS, hip: [0, 0.37, 0], bend: 0.04, stance: [0, 0] }],
  );
  for (const hand of ["strong", "other"]) {
    const aside = hand === "strong" ? -0.05 : 0.05;
    const chest = body("baker", "chest", 0.02);
    buyer.takes(
      hand,
      SHOVE - 0.02,
      SHOVE + 0.12,
      () => {
        const place = chest();
        place.z += aside;
        return place;
      },
      { before: 0.13, after: 0.3, skin: 0.062 },
    );
  }
  // Back, back, over his own basket, and down.
  baker.pushed(SHOVE, [-0.3, 0.13], 0.7, 1.5);
  const SITS = SHOVE + 0.72;
  baker.moves(
    SHOVE + 0.05,
    [0.2, { ...BOTH, strong: [0.12, 0.1, 0.2], other: [0.1, -0.02, 0.24], bend: -0.22 }],
    [0.17, { strong: [-0.02, 0.14, 0.24], other: [0.14, 0.12, 0.18], hip: [-0.05, 0.34, 0] }],
    [0.15, { strong: [0.1, 0.02, 0.25], other: [-0.03, 0.12, 0.23], bend: -0.05, hip: [-0.1, 0.27, 0] }],
    [
      0.16,
      {
        hip: [-0.2, 0.075, 0],
        bend: -0.3,
        strong: [-0.12, -0.22, 0.17],
        other: [-0.12, -0.22, 0.17],
        stance: [0.16, 0.1],
      },
    ],
  );
  baker.knocked(SITS, { bend: 3.2 });
  baker.do(SITS + 0.2, 0.4, { bend: -0.2 });
  baker.looks(SHOVE + 0.1, [0.2, 1.2, 0]);
  baker.looks(SITS + 0.25, "buyer");
  // Everybody sees it. The brother can't help laughing, and his friend can.
  seller.looks(SHOVE + 0.3, "baker");
  seller.do(SHOVE + 0.2, 0.25, {
    ...BOTH,
    strong: [0.09, 0.05, 0.07],
    other: [0.09, 0.05, 0.07],
    bend: -0.08,
  });
  brother.looks(SHOVE + 0.2, "baker");
  let laugh = SITS + 0.25;
  brother.do(laugh, 0.25, { ...BOTH, strong: [0.12, -0.24, 0.0], other: [0.12, -0.22, 0.01], bend: -0.12 });
  for (let i = 0; i < 5; i++) {
    laugh = brother.moves(laugh + 0.02, [0.13, { bend: 0.22 }], [0.15, { bend: 0.06 }]);
  }
  brother.do(laugh, 0.4, { ...HANGS, bend: 0.03 });
  buyer.moves(
    SITS + 0.3,
    [0.25, { strongBusy: 1, strong: [0.18, -0.1, 0.1], bend: 0.1 }], // down there is where you belong
    [0.18, { strong: [0.2, -0.18, 0.08] }],
    [0.18, { strong: [0.18, -0.08, 0.1] }],
    [0.18, { strong: [0.2, -0.18, 0.08] }],
    [0.4, HANGS],
  );

  // ---- He gets up, and he isn't laughing ----
  // His friend gets out of the way of his fall.
  friend.walks(SHOVE + 0.05, [[-0.57, -0.09]], 0.6, 1.2);
  // His friend comes round in front of him, so that they face each other, and pulls him up by both hands.
  const helper = [-0.17, -0.06];
  const inFront = friend.walks(SITS + 0.05, [[-0.4, -0.16], helper], 0.72);
  friend.faces(inFront - 0.3, baker.where(SITS + 1), 0.35);
  friend.looks(SITS + 0.1, "baker");
  buyer.walks(SITS + 0.75, [[0.3, -0.02]], 0.4, -Math.PI / 2);
  baker.looks(inFront - 0.7, "friend");
  baker.faces(inFront - 0.3, helper, 0.35);
  const UP = inFront + 0.4;
  baker.do(UP - 0.45, 0.35, {
    ...BOTH,
    strong: [0.2, -0.02, 0.07],
    other: [0.2, -0.02, 0.07],
    bend: 0.2,
  });
  baker.looks(UP + 0.7, "buyer");
  friend.do(UP - 0.4, 0.35, {
    bend: 0.5,
    hip: [-0.06, 0.31, 0],
    ...BOTH,
    strong: [0.2, -0.16, 0.07],
    other: [0.2, -0.16, 0.07],
    stance: [0.06, -0.06],
  });
  for (const [hand, held] of [
    ["strong", 0],
    ["other", 1],
  ]) {
    friend.takes(hand, UP - 0.05, UP + 0.6, () => baker.hands[held], {
      before: 0.25,
      after: 0.25,
      skin: 0.02,
    });
  }
  baker.moves(
    UP - 0.05,
    [0.2, { bend: 0.4, stance: [0.02, 0.02] }],
    [0.45, { hip: [0, 0.33, 0], bend: 0.45 }],
    [0.25, { hip: [0, 0.37, 0], bend: 0.12, ...HANGS, stance: [0, 0] }],
  );
  // He leans back to pull.
  friend.do(UP + 0.1, 0.45, { bend: -0.08, hip: [-0.09, 0.35, 0] });
  friend.do(UP + 0.75, 0.3, { ...HANGS, hip: [0, 0.37, 0], bend: 0.03, stance: [0, 0] });

  // His friend catches him round the chest. The brother gets in between.
  const GOES = UP + 1.0;
  baker.walks(GOES, [[-0.17, 0.12]], 0.85);
  baker.do(GOES, 0.25, {
    ...BOTH,
    strong: [0.12, -0.08, 0.13],
    other: [0.12, -0.08, 0.13],
    fist: 1,
    bend: 0.2,
  });
  friend.walks(GOES + 0.16, [[-0.38, 0.13]], 1.1, Math.PI / 2);
  const HELD = GOES + 0.62;
  for (const hand of ["strong", "other"]) {
    friend.takes(hand, HELD, HELD + 2.7, body("baker", hand === "strong" ? "belly" : "chest"), {
      before: 0.25,
      after: 0.35,
      skin: 0.055,
    });
  }
  brother.walks(
    SITS + 1.9,
    [
      [0.34, 0.2],
      [0.16, 0.17],
      [0.0, 0.07],
    ],
    0.65,
    -Math.PI / 2,
  );
  brother.looks(GOES - 0.2, "baker");
  brother.do(GOES + 0.1, 0.3, {
    ...BOTH,
    strong: [0.18, -0.08, 0.05],
    other: [-0.06, -0.12, 0.2],
    bend: 0.05,
  });
  brother.takes("strong", HELD + 0.05, HELD + 2.4, body("baker", "chest", 0.02), {
    before: 0.2,
    skin: 0.062,
  });
  brother.takes("other", HELD + 0.2, HELD + 2.4, body("buyer", "belly", 0.03), { before: 0.3, skin: 0.062 });
  // He pulls, and his friend pulls back.
  for (const [after, x] of [
    [0.05, 0.06],
    [0.75, -0.07],
    [1.35, 0.075],
    [2.05, -0.12],
  ]) {
    baker.pushed(HELD + after, [x, 0], 0.55, 0.8);
    friend.pushed(HELD + after + (x > 0 ? 0.08 : -0.05), [x, 0], 0.55, 0.6);
    friend.do(HELD + after, 0.3, { hip: [x > 0 ? -0.03 : -0.08, 0.33, 0], bend: x > 0 ? 0.28 : 0.05 });
    baker.do(HELD + after, 0.25, { bend: x > 0 ? 0.4 : 0.05, twist: x > 0 ? -0.2 : 0.15 });
  }
  let shakes = HELD + 0.1;
  for (let i = 0; i < 4; i++) {
    shakes = baker.moves(
      shakes,
      [0.16, { strong: [0.14, 0.12, 0.15] }],
      [0.17, { strong: [0.2, 0.0, 0.12] }],
    );
  }
  buyer.walks(GOES, [[0.3, -0.02]], 0.5, -Math.PI / 2);
  buyer.looks(GOES, "baker");
  // Come on, then. Let him go.
  let beckons = GOES + 0.7;
  buyer.do(beckons - 0.3, 0.28, {
    ...BOTH,
    strong: [0.18, -0.12, 0.16],
    other: [0.18, -0.12, 0.16],
    bend: -0.1,
  });
  for (let i = 0; i < 4; i++) {
    beckons = buyer.moves(
      beckons,
      [0.17, { strong: [0.09, -0.05, 0.17], other: [0.09, -0.05, 0.17] }],
      [0.2, { strong: [0.19, -0.12, 0.16], other: [0.19, -0.12, 0.16] }],
    );
  }

  // ---- That's enough ----
  const ANGRY = HELD + 0.6;
  seller.do(ANGRY - 0.9, 0.35, {
    strong: [0.1, -0.24, 0.09],
    other: [0.02, -0.2, 0.12],
    bend: 0.75,
    hip: [-0.04, 0.3, 0],
  }); // takes her onions
  seller.do(ANGRY - 0.4, 0.35, { strong: [0.1, -0.1, 0.14], bend: 0.05, hip: [0, 0.37, 0], ...BOTH });
  seller.looks(ANGRY - 0.9, [MAT[0], 0, MAT[1]]);
  seller.looks(ANGRY - 0.4, "buyer");
  const arrives = seller.walks(
    ANGRY,
    [
      [0.42, -0.56],
      [0.52, -0.33],
      [0.42, -0.16],
    ],
    0.72,
  );
  seller.faces(arrives - 0.25, [0.28, -0.02], 0.25);
  const hits = (when, who, [dx, dz]) => {
    seller.moves(
      when - 0.32,
      [0.2, { strong: [0.0, 0.16, 0.13], twist: 0.4, bend: -0.08, stick: [0.1, 2.0] }],
      [0.12, { strong: [0.21, 0.02, 0.02], twist: -0.3, bend: 0.28, stick: [0, 0.1] }],
      [0.12, { strong: [0.17, -0.12, 0.02], stick: [0, -0.4] }],
    );
    seller.takes("strong", when, when + 0.03, body(who, "neck", 0.03), {
      before: 0.09,
      after: 0.15,
      skin: 0.13,
    });
    actors[who].pushed(when, [dx, dz], 0.4, 0.8);
    actors[who].do(when - 0.05, 0.14, {
      ...BOTH,
      strong: [0.09, 0.14, 0.05],
      other: [0.08, 0.15, 0.05],
      bend: 0.42,
      hip: [-0.02, 0.32, 0],
      fist: 0,
    });
  };
  const FIRST = arrives + 0.35;
  buyer.looks(FIRST + 0.1, "seller");
  hits(FIRST, "buyer", [-0.02, 0.07]);
  hits(FIRST + 0.55, "buyer", [0.05, 0.1]);
  baker.looks(FIRST + 0.2, "seller");
  brother.looks(FIRST + 0.15, "seller");
  friend.looks(FIRST + 0.15, "seller");
  brother.walks(FIRST + 0.5, [[0.12, 0.33]], 0.6, -Math.PI);
  brother.do(FIRST + 0.3, 0.3, { ...HANGS, bend: 0.0 });
  buyer.walks(FIRST + 0.95, [[0.5, 0.17]], 0.7, -2.4);
  // And don't you smile.
  const NEXT =
    seller.walks(
      FIRST + 0.85,
      [
        [0.14, -0.05],
        [-0.0, -0.02],
      ],
      0.7,
    ) + 0.3;
  seller.looks(FIRST + 0.9, "baker");
  baker.do(HELD + 2.75, 0.3, { twist: 0, bend: 0.02, ...HANGS, fist: 0 });
  seller.faces(NEXT - 0.5, baker.where(NEXT), 0.25);
  hits(NEXT, "baker", [-0.08, 0.05]);
  friend.do(NEXT - 0.1, 0.25, {
    ...BOTH,
    strong: [0.14, -0.04, 0.16],
    other: [0.14, -0.04, 0.16],
    bend: -0.12,
  }); // not me
  friend.walks(NEXT, [[-0.62, 0.16]], 0.5, Math.PI / 2);

  // ---- Home, both of you ----
  const TELLS = NEXT + 0.65;
  seller.faces(TELLS - 0.2, 0, 0.35);
  seller.looks(TELLS, "baker");
  seller.moves(
    TELLS,
    [
      0.28,
      {
        ...BOTH,
        other: [0.05, 0.03, 0.25],
        strong: [0.06, -0.2, 0.17],
        bend: 0.05,
        twist: 0,
        stick: [0.4, 0.6],
      },
    ], // you, that way
    [0.55, { other: [0.05, 0.04, 0.26] }],
    [0.3, { strong: [0.05, 0.03, 0.25], other: [-0.02, -0.2, 0.17], stick: [1.4, 0.2] }], // and you, that way
    [0.6, { strong: [0.05, 0.04, 0.26] }],
    [0.4, { strong: [-0.03, -0.2, 0.17], other: [-0.03, -0.2, 0.17], stick: [0.6, 0.3], bend: 0.02 }], // hands on her hips
  );
  seller.looks(TELLS + 0.8, "buyer");
  baker.do(NEXT + 0.4, 0.4, { ...HANGS, bend: 0.12, hip: [0, 0.37, 0] });
  buyer.do(TELLS - 0.2, 0.5, { ...HANGS, bend: 0.06, hip: [0, 0.37, 0] });

  // He picks up his bread, and his friend helps him.
  const PICKS = TELLS + 0.5;
  const basketAt = [-0.47, 0.27];
  baker.looks(PICKS, [basketAt[0], 0, basketAt[1]]);
  baker.walks(PICKS, [[-0.33, 0.2]], 0.5);
  baker.faces(PICKS + 0.35, basketAt, 0.3);
  baker.do(PICKS + 0.4, 0.4, {
    hip: [-0.05, 0.17, 0],
    bend: 0.6,
    ...BOTH,
    strong: [0.17, -0.25, 0.07],
    other: [0.17, -0.25, 0.07],
    stance: [0.06, -0.08],
  });
  friend.faces(PICKS + 0.2, [-0.45, 0.4], 0.3);
  friend.walks(PICKS + 0.3, [[-0.6, 0.3]], 0.45, 1.3);
  friend.do(PICKS + 0.5, 0.4, {
    hip: [-0.05, 0.17, 0],
    bend: 0.65,
    ...BOTH,
    strong: [0.12, -0.2, 0.08],
    other: [0.12, -0.2, 0.08],
    stance: [-0.08, 0.06],
  });
  friend.looks(PICKS + 0.3, [-0.4, 0, 0.4]);

  const basket = makeProp("emptyMarketBasket", 1);
  const inHands = () => {
    const [one, other] = baker.hands;
    return [(one.x + other.x) / 2, (one.y + other.y) / 2 - 0.035, (one.z + other.z) / 2];
  };
  const lands = baker.where(SITS);
  const TIPPED = { tilt: 1.35, turn: 0.7 };
  const RIGHTED = PICKS + 0.95;
  basket.goes(0, inHands);
  basket.goes(at(2.42), [DOWN[0], 0, DOWN[1]], { takes: 0.08 });
  basket.goes(SITS - 0.12, [...[lands[0] - 0.22, 0.045, lands[1] + 0.2]], {
    takes: 0.3,
    high: 0.1,
    ...TIPPED,
  });
  basket.goes(RIGHTED - 0.25, [basketAt[0], 0, basketAt[1]], { takes: 0.25, high: 0.03 });

  const loaves = Array.from({ length: LOAVES }, (_, i) => makeProp("oneLoaf", 0.95));
  const inBasket = (i) => () => {
    const place = basket.where(stageNow.second);
    const around = i * 2.4;
    return [
      place.x + Math.cos(around) * 0.036,
      place.y + 0.06 + (i % 2) * 0.018,
      place.z + Math.sin(around) * 0.036,
    ];
  };
  const stageNow = { second: 0 };
  // Two fall when they bump, and the rest when he sits on it.
  const SPOTS = [
    [-0.05, 0.33],
    [0.09, 0.27],
    [lands[0] + 0.1, lands[1] + 0.32],
    [lands[0] - 0.12, lands[1] + 0.36],
    [lands[0] + 0.24, lands[1] + 0.22],
    [lands[0] - 0.3, lands[1] + 0.05],
  ];
  loaves.forEach((loaf, i) => {
    loaf.goes(0, inBasket(i));
    const early = i < 2;
    const falls = early ? at(0.06 + i * 0.07) : SITS - 0.04 + (i % 3) * 0.05;
    drops(loaf, falls, SPOTS[i], {
      from: early ? 0.05 : 0.12,
      rolls: [0.05 - (i % 3) * 0.04, 0.05],
      turn: i,
    });
  });
  // Picked up one after the other: each hand goes to a loaf, and then to the basket.
  let last = RIGHTED;
  const turnOf = { baker: RIGHTED + 0.05, friend: RIGHTED - 0.1 };
  [
    ["baker", 2, "strong"],
    ["friend", 5, "strong"],
    ["friend", 3, "other"],
    ["baker", 0, "strong"],
    ["friend", 4, "strong"],
    ["baker", 1, "strong"],
  ].forEach(([who, i, hand]) => {
    const begins = turnOf[who];
    const lies = loaves[i].where(begins);
    const actor = actors[who];
    const [x, z] = actor.where(begins);
    const far = Math.hypot(lies.x - x, lies.z - z);
    let takes = begins + 0.4;
    if (far > 0.24) {
      // A step towards it, bent down as he is.
      const share = (far - 0.2) / far;
      takes = actor.walks(begins, [[x + (lies.x - x) * share, z + (lies.z - z) * share]], 0.5) + 0.1;
    } else {
      actor.faces(begins, [lies.x, lies.z], 0.3);
    }
    actor.looks(begins, [lies.x, 0, lies.z]);
    const wrist = HAND_OF[hand];
    actor.takes(hand, takes, takes + 0.02, () => [lies.x, 0.03, lies.z], {
      before: 0.3,
      after: 0.15,
      skin: 0.01,
    });
    loaves[i].goes(
      takes,
      () => {
        const place = actor.hands[wrist];
        return [place.x, place.y - 0.03, place.z];
      },
      { takes: 0.05 },
    );
    let back = takes + 0.45;
    // Too far from the basket, he brings it back.
    const [nowX, nowZ] = actor.where(takes);
    const wayBack = Math.hypot(nowX - basketAt[0], nowZ - basketAt[1]);
    if (wayBack > 0.32) {
      const share = (wayBack - 0.27) / wayBack;
      const spot = [nowX + (basketAt[0] - nowX) * share, nowZ + (basketAt[1] - nowZ) * share];
      back = Math.max(back, actor.walks(takes + 0.1, [spot], 0.5) + 0.05);
    }
    actor.takes(
      hand,
      back,
      back + 0.04,
      () => {
        const place = basket.where(stageNow.second);
        return [place.x, place.y + 0.13, place.z];
      },
      { before: 0.32, after: 0.25, skin: 0.01 },
    );
    loaves[i].goes(back + 0.02, inBasket(i), { takes: 0.14 });
    turnOf[who] = back + 0.12;
    last = Math.max(last, back + 0.2);
  });

  // Up with the basket, a last look back, and off.
  const LEAVES = last + 0.1;
  baker.walks(LEAVES - 0.05, [[-0.33, 0.2]], 0.5, -1.0);
  baker.faces(LEAVES + 0.45, basketAt, 0.2);
  for (const hand of ["strong", "other"]) {
    const aside = hand === "strong" ? 0.07 : -0.07;
    baker.takes(
      hand,
      LEAVES + 0.75,
      LEAVES + 0.9,
      () => {
        const faces = baker.person.now.turn;
        return [basketAt[0] + Math.cos(faces) * aside, 0.05, basketAt[1] - Math.sin(faces) * aside];
      },
      { before: 0.3, after: 0.35, skin: 0.01 },
    );
  }
  basket.goes(LEAVES + 0.9, inHands, { takes: 0.25 });
  baker.do(LEAVES + 0.95, 0.5, {
    hip: [0, 0.37, 0],
    bend: 0.0,
    stance: [0, 0],
    strong: [0.15, -0.2, 0.085],
    other: [0.15, -0.2, 0.085],
  });
  friend.do(LEAVES + 0.2, 0.5, { hip: [0, 0.37, 0], bend: 0.03, stance: [0, 0], ...HANGS });
  friend.looks(LEAVES + 0.2, "baker");
  const home = [...ways.left].reverse();
  baker.looks(LEAVES + 1.4, "buyer");
  baker.looks(LEAVES + 3.4, null);
  friend.looks(LEAVES + 2.6, null);
  const gone = baker.walks(LEAVES + 1.9, home, 0.5);
  const goneToo = friend.walks(LEAVES + 2.2, [...friendsWay].reverse(), 0.5);

  // The buyer goes backwards for a few steps, spits, and turns away. His brother pulls him along by the arm.
  const OFF = TELLS + 1.9;
  buyer.looks(TELLS + 1.0, "seller");
  buyer.looks(OFF + 0.2, "baker");
  buyer.walks(OFF, [[0.78, 0.2]], 0.35, -Math.PI / 2);
  buyer.moves(
    OFF + 0.3,
    [0.3, { strongBusy: 1, strong: [0.2, -0.02, 0.08], bend: 0.05 }],
    [0.2, { strong: [0.21, -0.07, 0.06] }],
    [0.2, { strong: [0.2, 0.0, 0.08] }],
    [0.4, HANGS],
  );
  brother.walks(
    OFF - 0.3,
    [
      [0.55, 0.36],
      [0.95, 0.3],
    ],
    0.6,
  );
  brother.faces(OFF + 0.7, [0.78, 0.2], 0.3);
  brother.looks(OFF, "buyer");
  brother.takes("strong", OFF + 1.35, OFF + 2.3, () => buyer.hands[0], { before: 0.3, skin: 0.03 });
  const out = [...ways.right].reverse();
  buyer.pushed(OFF + 1.7, [0.1, 0.03], 0.5, 0.7);
  buyer.looks(OFF + 2.2, null);
  brother.looks(OFF + 2.4, null);
  const away = brother.walks(OFF + 1.9, [...brothersWay].reverse(), 0.5);
  const awayToo = buyer.walks(OFF + 2.3, out, 0.5);

  // She watches them go, wipes her hands, and goes back to her onions.
  const ALONE = Math.max(OFF + 2.6, LEAVES + 2.6);
  seller.looks(LEAVES + 1, "baker");
  seller.looks(ALONE, null);
  const back = seller.walks(
    ALONE,
    [
      [0.4, -0.2],
      [0.5, -0.45],
      [0.42, -0.68],
      [MAT[0], MAT[1] - 0.3],
    ],
    0.45,
  );
  seller.do(ALONE - 0.1, 0.4, {
    strong: [0.1, -0.16, 0.13],
    other: [0.02, -0.25, 0.12],
    otherBusy: 0,
    bend: 0.05,
  });
  seller.faces(back, 0, 0.4);
  seller.looks(back, [MAT[0], 0, MAT[1]]);
  const LAYS = back + 0.6;
  seller.do(LAYS - 0.35, 0.35, { bend: 0.75, hip: [-0.04, 0.3, 0], strong: [0.1, -0.24, 0.09] });
  let wipes = seller.moves(LAYS + 0.1, [
    0.4,
    { bend: 0.03, hip: [0, 0.37, 0], ...BOTH, strong: [0.13, -0.12, 0.02], other: [0.13, -0.15, 0.02] },
  ]);
  for (let i = 0; i < 3; i++) {
    wipes = seller.moves(
      wipes,
      [0.14, { strong: [0.13, -0.16, 0.02], other: [0.13, -0.11, 0.02] }],
      [0.14, { strong: [0.13, -0.11, 0.02], other: [0.13, -0.16, 0.02] }],
    );
  }
  seller.looks(wipes, [2, 0.5, 1]);
  // She shakes her head.
  wipes = seller.moves(
    wipes,
    [0.4, HANGS],
    [0.2, { look: 0.25 }],
    [0.25, { look: -0.25 }],
    [0.25, { look: 0.2 }],
    [0.25, { look: 0 }],
  );
  seller.looks(wipes, null);

  const lasts = Math.max(gone, goneToo, away, awayToo, wipes) + 0.3;
  const stage = makeStage(actors, lasts);
  Object.assign(stage, {
    now: stageNow,
    props: [basket, ...loaves].map((prop) => ({ prop, seen: [-1, Infinity] })),
    holds: { seller: (second) => (second > ANGRY - 0.55 && second < LAYS ? "bunchOfOnions" : null) },
    still: [
      { model: "greensOnMat", at: [MAT[0], MAT[1]], size: 1 },
      { model: "fruitBasket", at: [MAT[0] - 0.36, MAT[1] - 0.05], size: 0.9 },
      { model: "grainBasket", at: [MAT[0] - 0.33, MAT[1] - 0.27], size: 0.8 },
    ],
    dust: [
      [SITS, "baker", 1],
      [SHOVE + 0.25, "baker", 0.5],
      [FIRST, "buyer", 0.4],
    ],
    beats: {
      bump: T,
      slap: SLAP,
      shove: SHOVE,
      sits: SITS,
      up: UP,
      held: HELD,
      first: FIRST,
      next: NEXT,
      leaves: LEAVES,
    },
  });
  return stage;
}
const HAND_OF = { other: 0, strong: 1 };
