// Smiths at work, as in the tombs of Rekhmire and of Nebamun and Ipuky: somebody treads the bellows, two men lift the crucible
// off the fire between a pair of rods and pour it out, and the piece is hammered with a stone in the fist, heated again, and hammered into shape.
import { groundHeight } from "../art/ground.js";
import { putThing } from "../art/river-life-models.js";
import { at, put, work } from "./bank-work.js";
import { blowsHard, piecesWay, STONE_LIES, tongsHand } from "./craft-poses.js";
import { smokeOf } from "./desert-life.js";
import { errand } from "./errand-plans.js";
import { drawErrand, onGround } from "./errands.js";
import { turnBetween } from "./noticing.js";
import { workerLook } from "./looks.js";
import { onTheMap } from "./river-people.js";
import { walks } from "./stone-and-clay.js";
import { metalPacked, PIECES_TOGETHER, RUBBED, TIED_ON } from "./packing-times.js";
import { PIECE_TAKES, PIECES_A_SEASON, piecesMade, SMITHY, smithyAt } from "./trade-times.js";
import { shareOf } from "./yard-months.js";

const BEATS = 3;
const PACKERS = 11000; // tells the packers apart from everybody else
const FIRE = [0.72, -0.12];
const MOULD = [0.04, 0.28];
const ANVIL = [-0.38, 0.36];
const STOCK = [1.12, 0.45];
const SMITH = [ANVIL[0] - 0.33, ANVIL[1]];
const COALS = [SMITH[0] + 0.03, SMITH[1] + 0.37];
const COALS_HIGH = 0.125;
const CRUCIBLE_LIFT = 0.13;
// The two at the crucible stand at the ends of the rods: the smith ahead of it and his helper behind.
const LIFTS_FROM = [FIRE[0] - 0.05, FIRE[1] + 0.1];
const POURS_AT = [0.2, 0.48]; // beside the mould, so that nobody steps in it
const WAY = [POURS_AT[0] - LIFTS_FROM[0], POURS_AT[1] - LIFTS_FROM[1]];
const AHEAD = WAY.map((part) => part / Math.hypot(...WAY));
const TO_MOULD = Math.atan2(MOULD[0] - POURS_AT[0], MOULD[1] - POURS_AT[1]);
const RODS = Math.atan2(-AHEAD[1], AHEAD[0]);
const REACH = 0.42;
const beyond = (spot, far) => [spot[0] + AHEAD[0] * far, spot[1] + AHEAD[1] * far];

const between = (from, to, share) => from + (to - from) * share;
const spotBetween = (from, to, share) => [between(from[0], to[0], share), between(from[1], to[1], share)];

// What each smithy makes: the metal, one finished piece, the bundle that they become, and where each lies in it.
const crossed = (i) => [i < 2 ? i * 0.036 - 0.018 : 0, i < 2 ? 0 : 0.024];
const nested = (i) => [0, i * 0.028];
const MAKES = {
  gold: { metal: "gold", piece: "goldPiece", bundle: "goldBag", lies: nested },
  spears: { metal: "copper", piece: "oneSpear", bundle: "spearBundle", lies: crossed },
  homes: { metal: "copper", piece: "bowlPiece", bundle: "bowlStack", lies: nested },
  tools: { metal: "copper", piece: "oneAdze", bundle: "adzeBundle", lies: crossed },
  temples: { metal: "copper", piece: "doorPiece" },
};
const PUT_DOWN = [-0.52, -0.2];
const BARS = 3; // beside the fire, at most
const PACKED = [-0.92, -0.2];
const PACKER = [-1.2, -0.16];

// Somebody at the end of the mat rubs each new piece bright and ties it to the ones before it. Gold goes into a bag.
function drawPacked(place, making, number, beat, seconds, crowd) {
  const { piece, bundle, lies } = MAKES[making];
  if (making === "temples") {
    drawDoor(place, piecesMade(seconds));
    return;
  }
  put("goodsMat", place, -0.72, -0.26);
  const { begun, into, tied } = metalPacked(seconds);
  const full = Math.floor(tied / PIECES_TOGETHER);
  const together = tied - full * PIECES_TOGETHER;
  const tying = begun > tied && into > RUBBED ? shareOf(into, RUBBED, TIED_ON) : 0;
  if (making === "gold") {
    const inside = 0.45 + (together + tying) * 0.18;
    put(
      bundle,
      place,
      PACKED[0],
      PACKED[1] + 0.12,
      0,
      [0.7 + inside * 0.3, inside, 0.7 + inside * 0.3],
      0.035,
    );
  } else {
    for (let i = 0; i < together; i++) {
      const [across, up] = lies(i);
      put(piece, place, PACKED[0], PACKED[1] + across, Math.PI / 2, 1, 0.035 + up);
    }
    if (together + tying > 1 || (tying && together)) {
      put("cordAcross", place, PACKED[0], PACKED[1], 0, [0.018, 0.05 + tying * 0.01, 0.085], 0.033);
    }
  }
  if (begun > tied) {
    // It is pulled closer, held while it's rubbed, and joins the others.
    const comes = shareOf(into, 0.6, 1.8);
    const held = [PACKED[0] + 0.04, PACKED[1] + 0.13];
    const [across, up] = lies(together);
    const joins = shareOf(into, RUBBED, RUBBED + 1.5);
    const spot = joins
      ? spotBetween(held, [PACKED[0], PACKED[1] + across], joins)
      : spotBetween(PUT_DOWN, held, comes);
    if (making !== "gold" || joins < 1) {
      put(piece, place, ...spot, making === "gold" ? 0.2 : Math.PI / 2, 1, 0.035 + joins * up);
    }
  }
  if (!crowd) {
    return;
  }
  if (begun === tied) {
    work(place, ...PACKER, [1, 0.3], "sit", number, beat);
  } else if (into < RUBBED + 1.5) {
    work(place, ...PACKER, [1, 0], "mould", number, beat * 1.6);
  } else {
    work(place, ...PACKER, [1, 0], "tie", number, tying * 100);
  }
}

// The finished pieces are the panels of a temple's door.
const doorAt = (place) => at(place, -0.82, -0.3);
const doorSpot = (place, i) => {
  const [x, z] = doorAt(place);
  const y = groundHeight(x, z) + 0.07 + Math.floor(i / 2) * 0.215;
  return { x: x - 0.095 + (i % 2) * 0.19, y, z: z + 0.035, turn: 0.12 };
};
function drawDoor(place, count) {
  const [x, z] = doorAt(place);
  putThing("bareDoor", x, groundHeight(x, z) + 0.02, z, 0.12, 1);
  for (let i = 0; i < count; i++) {
    const spot = doorSpot(place, i);
    putThing("doorPiece", spot.x, spot.y, spot.z, spot.turn, 1);
  }
}

// Red-hot metal that cools: the same shape twice, and the hot one shrinks into the other. Towards the end the lump becomes the
// finished piece under the hammer.
function coolingPiece({ x, y, z, turn = 0.3 }, metal, flat, heat, left = 1) {
  const size = [0.15 + flat * 0.07, 0.05 - flat * 0.024, 0.09 + flat * 0.04].map((one) => one * left);
  putThing(metal + "Lump", x, y, z, turn, size);
  if (heat > 0) {
    const bigger = 1.04 * heat + 0.7 * (1 - heat);
    putThing("hotLump", x, y, z, turn, [size[0] * bigger, size[1] * (0.85 + heat * 0.3), size[2] * bigger]);
  }
}

function drawFire(place, time, into, lit) {
  put(lit ? "hearth" : "coldHearth", place, ...FIRE);
  if (!lit) {
    return;
  }
  const [x, z] = at(place, ...FIRE);
  smokeOf(x, z, time + x, 0.8);
  const blown = into < SMITHY.molten ? 1 : 0.55;
  for (let i = 0; i < 5; i++) {
    const flicker = 0.6 + 0.4 * Math.sin(time * (9 + i * 1.7) + i * 2);
    const angle = i * 1.26;
    putThing("flame", x + Math.cos(angle) * 0.1, groundHeight(x, z) + 0.1, z + Math.sin(angle) * 0.1, i, [
      1,
      (0.5 + flicker * 0.8) * blown,
      1,
    ]);
  }
}

// The two skins under the feet of whoever blows the fire. One goes flat while the other fills.
function drawBellows(place, beat, blowing) {
  for (const side of [-1, 1]) {
    const full = blowing ? (1 - side * Math.sin(beat * 0.9)) / 2 : 0.4;
    put("bellows", place, FIRE[0] + side * 0.075, FIRE[1] + 0.46, 0, [1, 0.35 + full * 0.75, 1]);
  }
}

// The rods lie beside the fire until the two of them put one on each side of the crucible.
const RODS_LIE = [0.24, -0.34];
function drawRods(place, spot, lift, apart = 0.075) {
  for (const side of [-1, 1]) {
    const [x, z] = [spot[0] + Math.sin(RODS) * apart * side, spot[1] + Math.cos(RODS) * apart * side];
    put("darkPlank", place, x, z, RODS, [0.95, 0.018, 0.018], lift);
  }
}

function drawCrucible(place, spot, lift, tilt, metal) {
  put("crucible", place, ...spot, TO_MOULD, 1, lift, tilt);
  if (metal > 0) {
    put("moltenMetal", place, ...spot, TO_MOULD, [metal, 1, metal], lift, tilt);
  }
}

// Between the fire and the mould. The smith goes ahead, and on the way back his helper does.
function carryCrucible(place, share, number, back) {
  const [from, to] = back ? [POURS_AT, LIFTS_FROM] : [LIFTS_FROM, POURS_AT];
  walks(place, beyond(from, REACH), beyond(to, REACH), share, number, { load: "inHands" });
  walks(place, beyond(from, -REACH), beyond(to, -REACH), share, number + 2, { load: "inHands" });
  const spot = spotBetween(from, to, share);
  const lift = back ? between(0.4, 0.16, shareOf(share, 0.8, 1)) : between(0.16, 0.4, shareOf(share, 0, 0.2));
  drawCrucible(place, spot, lift, 0, back ? 0 : 1);
  drawRods(place, spot, lift + 0.03);
}

function pourMetal(place, share, number) {
  const tips = Math.sin(Math.min(1, share * 1.25) * Math.PI);
  work(place, ...beyond(POURS_AT, REACH), [-AHEAD[0], -AHEAD[1]], "lift", number, 40);
  work(place, ...beyond(POURS_AT, -REACH), AHEAD, "lift", number + 2, 40);
  drawCrucible(place, POURS_AT, 0.4, tips * 0.9, 1 - shareOf(share, 0.35, 0.8));
  drawRods(place, POURS_AT, 0.43);
  if (tips > 0.5) {
    const [x, z] = spotBetween(POURS_AT, MOULD, 0.5);
    const thick = 0.02 * Math.min(1, (tips - 0.5) * 5);
    put("hotLump", place, x, z, 0, [thick, 0.36, thick], 0.07);
  }
  const filled = shareOf(share, 0.2, 0.8);
  if (filled > 0) {
    put("hotLump", place, ...MOULD, 0.3, [0.156 * filled, 0.0575 * filled, 0.094 * filled], 0.06);
  }
}

// ---- The smith and his helper ----
// Their work from the moment that the crucible is back at the fire until they lift it again, which is well into the next piece.

const LATE = PIECE_TAKES;
const MOULD_SIDE = [MOULD[0], MOULD[1] + 0.38];
const ANVIL_SIDE = [ANVIL[0] + 0.09, ANVIL[1] + 0.4];
const AROUND = [ANVIL[0] + 0.02, ANVIL[1] - 0.34];
const { lifted, atTheMould, poured, backAtFire, onTheAnvil, shaped, finished, putAway, inTheFire } = SMITHY;
const { toTheCoals, offTheCoals } = SMITHY;
// He sits at the anvil on a low stool, with a stone in his fist and no handle to it. Metal that is hammered grows hard and would
// crack, so halfway through he puts it on the coals beside him, without getting up.
const SMITHS_WORK = errand(
  beyond(LIFTS_FROM, REACH),
  [
    { to: MOULD_SIDE },
    { does: "stoop", lasts: 1.1, faces: [0, -1], name: "takes" },
    { to: ANVIL_SIDE, load: "inHands", name: "brings" },
    { does: "stoop", lasts: 1.1, faces: [-0.2, -1], name: "puts" },
    { to: SMITH },
    { does: "reachStone", until: onTheAnvil, faces: [1, 0], name: "grips" },
    { does: "hammerSitting", until: toTheCoals, faces: [1, 0], loops: true, name: "hammers" },
    { does: "heatPiece", until: offTheCoals, faces: [1, 0], name: "heats" },
    { does: "hammerSitting", until: finished, faces: [1, 0], loops: true, name: "finishes" },
    { does: "reachStone", lasts: 1, faces: [1, 0], beat: (share) => (1 - share) * 100, name: "rests" },
    { does: "wipeBrow", until: putAway + 0.2, faces: [1, 0], loops: true },
    { to: AROUND },
    { to: beyond(LIFTS_FROM, REACH) },
    { does: "watch", until: lifted + LATE, faces: [0.6, -0.6], loops: true },
  ],
  backAtFire,
);

const barSpot = (n) => [
  STOCK[0] - 0.1 + (n % 3) * 0.14,
  STOCK[1],
  0.02 + Math.floor(n / 3) * 0.05,
  { turn: 0.2 },
];
const BY_STOCK = [STOCK[0] - 0.05, STOCK[1] - 0.27];
const BY_FIRE = beyond(LIFTS_FROM, -REACH);
const BY_GOODS = [PUT_DOWN[0] + 0.02, PUT_DOWN[1] + 0.27];
const PAST_FIRE = [0.24, -0.14];
// The bar he takes is the last one on the pile, before the porter has brought another.
const helpersWork = (metal, piece, goesTo) =>
  errand(
    BY_FIRE,
    [
      { does: "watch", until: LATE + 0.5, faces: AHEAD, loops: true },
      { to: BY_STOCK },
      {
        does: "stoop",
        lasts: 1,
        faces: [0, 1],
        takes: { thing: metal + "Bar", from: barSpot(BARS - 1) },
        name: "takes",
      },
      { to: BY_FIRE },
      {
        does: "handOver",
        until: LATE + inTheFire,
        faces: [FIRE[0] - BY_FIRE[0], FIRE[1] - BY_FIRE[1]],
        puts: { thing: metal + "Bar", to: [...FIRE, CRUCIBLE_LIFT + 0.06, { turn: 0.6 }] },
      },
      { to: PAST_FIRE },
      { to: AROUND },
      { does: "watch", until: finished + 0.7, faces: [0, 1], loops: true },
      {
        does: "stoop",
        lasts: 0.9,
        faces: [0, 1],
        takes: { thing: piece, from: [...ANVIL, 0.23] },
        name: "lifts",
      },
      { to: BY_GOODS },
      { does: "stoop", until: putAway, faces: [-0.05, -1], puts: { thing: piece, to: goesTo } },
      { to: PAST_FIRE },
      { to: BY_FIRE },
      { does: "watch", until: lifted + LATE, faces: AHEAD, loops: true },
    ],
    backAtFire,
  );

// The tongs lie between the mould and the anvil when nobody needs them.
const TONGS_LIE = [-0.28, 0.68];
function drawTongs(place, lump, hands, held) {
  const rest = onGround(place, ...TONGS_LIE, 0.03);
  const turn = turnBetween(0, hands.turn, held);
  for (const side of [-1, 1]) {
    const across = { x: Math.cos(turn) * 0.022 * side, z: -Math.sin(turn) * 0.022 * side };
    const out = { x: Math.sin(hands.turn), z: Math.cos(hands.turn) };
    const middle = {
      x: (hands.x - out.x * 0.05 + lump.x) / 2 + across.x,
      y: (hands.y + lump.y) / 2,
      z: (hands.z - out.z * 0.05 + lump.z) / 2 + across.z,
    };
    const mix = (key) => between(rest[key] + (key === "z" ? side * 0.02 : 0), middle[key], held);
    const tilt = held * Math.atan2(hands.y - lump.y, 0.3);
    putThing("darkPlank", mix("x"), mix("y"), mix("z"), turn - Math.PI / 2, [0.34, 0.014, 0.014], 0, -tilt);
  }
}

const tongsLie = (place) => {
  const there = onGround(place, ...TONGS_LIE, 0.03);
  drawTongs(place, there, there, 0);
};

const mixed = (from, to, share) => ({
  x: between(from.x, to.x, share),
  y: between(from.y, to.y, share),
  z: between(from.z, to.z, share),
  turn: 0.3,
});

// Where the piece is from the mould to the anvil, and what it looks like.
function drawPiece(place, making, late, now, hand) {
  const { metal, piece } = MAKES[making];
  const { takes, brings, puts, grips, heats, rests } = SMITHS_WORK.named;
  const [mould, anvil] = [onGround(place, ...MOULD, 0.06), onGround(place, ...ANVIL, 0.23)];
  const smooth = (share) => share * share * (3 - 2 * share);
  let [spot, held] = [late < brings.begins ? mould : anvil, 0];
  if (now && late >= takes.begins && late < puts.ends) {
    const { hands } = now;
    const out = {
      ...hands,
      x: hands.x + Math.sin(hands.turn) * 0.16,
      z: hands.z + Math.cos(hands.turn) * 0.16,
    };
    if (late < brings.begins) {
      held = smooth(shareOf(late, takes.begins, takes.begins + 0.5));
      spot = mixed(mould, out, smooth(shareOf(late, takes.begins + 0.5, takes.ends)));
    } else if (late < puts.begins) {
      [spot, held] = [{ ...out, turn: 0.3 }, 1];
    } else {
      held = 1 - smooth(shareOf(late, puts.begins + 0.6, puts.ends));
      spot = mixed(out, anvil, smooth(shareOf(late, puts.begins, puts.begins + 0.55)));
    }
    drawTongs(place, spot, hands, held);
  } else if (hand && late >= grips.begins && late < rests.ends) {
    // He keeps hold of it with the tongs, also while it lies on the coals.
    const away = shareOf(late, heats.begins, heats.ends);
    const out = piecesWay(late < heats.ends ? away : 0);
    spot = mixed(anvil, onGround(place, ...COALS, COALS_HIGH), out);
    spot.y += Math.sin(out * Math.PI) * 0.07;
    held =
      smooth(shareOf(late, grips.begins + 0.45, grips.ends)) *
      (1 - smooth(shareOf(late, rests.begins, rests.begins + 0.55)));
    const grip = hand(tongsHand(late < heats.ends ? away : 0));
    drawTongs(place, spot, { ...grip, turn: Math.atan2(spot.x - grip.x, spot.z - grip.z) }, held);
  } else {
    tongsLie(place);
  }
  const first = shareOf(late, onTheAnvil, toTheCoals);
  const hammered = first * 0.4 + shareOf(late, offTheCoals, finished) * 0.6;
  // It cools under the stone, glows again on the coals, and has cooled for good when it's done.
  const heat =
    late < toTheCoals
      ? 1 - shareOf(late, poured, onTheAnvil) * 0.15 - first * 0.6
      : Math.max(
          0,
          0.25 +
            shareOf(late, toTheCoals + 1, offTheCoals - 1) * 0.7 -
            shareOf(late, offTheCoals, shaped + 1) * 0.95,
        );
  const turned = shareOf(late, shaped, finished);
  if (turned < 1) {
    coolingPiece(spot, metal, hammered, heat, 1 - turned * 0.9);
  }
  if (turned > 0) {
    putThing(piece, anvil.x, anvil.y, anvil.z, 0, 0.35 + smooth(turned) * 0.65);
  }
}

// What the two of them do now, with the metal that they hold.
function smithsWork(place, making, number, beat, seconds, crowd) {
  const { piece, into } = smithyAt(seconds);
  const { metal, piece: finishedPiece } = MAKES[making];
  const [seatX, seatZ] = at(place, ...SMITH);
  const smithsOwn = (spot) => onTheMap(seatX, seatZ, Math.PI / 2, number, workerLook(number), spot);
  const stoneLies = () => {
    const { x, z } = smithsOwn([STONE_LIES[0], 0, STONE_LIES[1]]);
    putThing("handStone", x, groundHeight(x, z) + 0.07, z, 0, 1);
  };
  put("lowStool", place, SMITH[0] - 0.05, SMITH[1]);
  put("coalBowl", place, ...COALS);
  if (into >= lifted && into < backAtFire) {
    tongsLie(place);
    stoneLies();
    if (into < atTheMould) {
      carryCrucible(place, shareOf(into, lifted, atTheMould), number);
    } else if (into < poured) {
      pourMetal(place, shareOf(into, atTheMould, poured), number);
    } else {
      carryCrucible(place, shareOf(into, poured, backAtFire), number, true);
      coolingPiece(onGround(place, ...MOULD, 0.06), metal, 0, 1);
    }
    return;
  }
  const late = into < lifted ? into + LATE : into;
  const current = into < lifted ? piece - 1 : piece; // which piece they are busy with
  const goesTo =
    making === "temples" ? (where) => doorSpot(where, current) : [...PUT_DOWN, 0.035, { turn: Math.PI / 2 }];
  const helper = helpersWork(metal, finishedPiece, goesTo);
  const { lifts } = helper.named;
  const { grips, heats, rests } = SMITHS_WORK.named;
  const middle = ({ begins, ends }) => (begins + ends) / 2;
  if (late < middle(grips) || late >= middle(rests) || current < 0 || !crowd) {
    stoneLies();
  }
  let now;
  if (crowd) {
    if (current < 0 && late < rests.ends) {
      // At the beginning of the season there is nothing on the anvil yet.
      work(place, ...SMITH, [1, 0], "lookAbout", number, beat);
    } else {
      const hot = late < heats.ends + 3.5;
      now = drawErrand(place, SMITHS_WORK, late, number, { clock: beat, of: hot ? "spark" : "nothing" });
    }
    const early = current < 0 && late > lifts.begins && late < putAway;
    if (early) {
      work(place, ...AROUND, [0, 1], "watch", number + 2, beat);
    } else {
      drawErrand(place, helper, late, number + 2, { clock: beat });
    }
  }
  if (current >= 0 && late < (crowd ? lifts.begins : putAway)) {
    drawPiece(place, making, late, now, now && smithsOwn);
  } else {
    tongsLie(place);
  }
  // The rods are laid beside the crucible just before it's lifted, and put away when it's back.
  const ready = Math.max(
    shareOf(late, lifted + LATE - 1.2, lifted + LATE),
    1 - shareOf(late, backAtFire, backAtFire + 1.2),
  );
  const eased = ready * ready * (3 - 2 * ready);
  const lift = between(0.03, 0.19, eased) + Math.sin(ready * Math.PI) * 0.12;
  drawRods(place, spotBetween(RODS_LIE, LIFTS_FROM, eased), lift, between(0.04, 0.075, eased));
}

// ---- The porter, who brings metal from the store and takes the finished bundles there ----

const STORE = [1.2, 1.32];
const PORTER_WAITS = [1.52, 0.92];
const PORTER_PUTS = 24; // seconds into a piece: after the helper has taken his
const inStore = (n) => [
  STORE[0] - 0.12 + (n % 2) * 0.15,
  STORE[1],
  0.03 + Math.floor(n / 2) * 0.05,
  { turn: 0.1 },
];
const bundleSpot = (i, turn) => [-0.94 + i * 0.22, -0.43, 0.035, { turn }];
const storedBundle = (i, turn) => [STORE[0] - 0.42 - i * 0.22, STORE[1], 0.03, { turn }];
const BUNDLE_TRIPS = [4, 7]; // in which pieces he comes for one
const roundFront = [
  [1.42, 0.7],
  [1.42, -0.86],
];
const porterStarts = PORTER_PUTS - 4;
const portersRound = (making, n) => {
  const { metal, bundle } = MAKES[making];
  const which = making === "temples" ? -1 : BUNDLE_TRIPS.indexOf(n);
  const turn = making === "gold" ? which : Math.PI / 2;
  const [byStore, byStock] = [
    [STORE[0], STORE[1] - 0.3],
    [STOCK[0] + 0.02, STOCK[1] + 0.3],
  ];
  const fetches =
    which < 0
      ? []
      : [
          ...roundFront.map((to) => ({ to })),
          { to: [bundleSpot(which)[0], -0.72] },
          {
            does: "stoop",
            lasts: 1,
            faces: [0, 1],
            takes: { thing: bundle, from: bundleSpot(which, turn) },
            name: "lifts",
          },
          ...roundFront.toReversed().map((to) => ({ to })),
          { to: [storedBundle(which)[0], STORE[1] - 0.3] },
          {
            does: "stoop",
            lasts: 1,
            faces: [0, 1],
            puts: { thing: bundle, to: storedBundle(which, turn) },
            name: "stores",
          },
        ];
  const bar = { thing: metal + "Bar" };
  return errand(
    PORTER_WAITS,
    [
      { to: byStore },
      {
        does: "stoop",
        lasts: 1,
        faces: [0, 1],
        takes: { ...bar, from: inStore(PIECES_A_SEASON - 1 - n) },
        name: "takes",
      },
      { to: byStock },
      { does: "stoop", lasts: 1, faces: [0, -1], puts: { ...bar, to: barSpot(BARS - 1) }, name: "puts" },
      ...fetches,
      { to: PORTER_WAITS },
      { does: "watch", lasts: 999, faces: [-1, -0.6], loops: true },
    ],
    n * PIECE_TAKES + porterStarts,
  );
};

function drawStores(place, making, number, beat, seconds, crowd) {
  const { metal, bundle } = MAKES[making];
  const n = Math.floor((seconds - porterStarts) / PIECE_TAKES);
  const now = portersRound(making, Math.max(0, n));
  const { takes, puts, lifts, stores } = now.named;
  put("goodsMat", place, STORE[0] - 0.28, STORE[1], 0, [1.05, 1, 0.8], 0.014);
  const left = PIECES_A_SEASON - 1 - n + (seconds < takes.begins ? 1 : 0);
  for (let i = 0; i < Math.min(left, PIECES_A_SEASON); i++) {
    const [along, away, up, { turn }] = inStore(i);
    put(metal + "Bar", place, along, away, turn, 1, up);
  }
  // Beside the fire there is one fewer between the moment that the helper takes one and the porter's next visit.
  const { into } = smithyAt(seconds);
  const taken = helpersWork(metal, "oneSpear").named.takes.begins - LATE;
  const missing =
    into >= taken && seconds < Math.floor(seconds / PIECE_TAKES) * PIECE_TAKES + (puts.ends % PIECE_TAKES);
  for (let i = 0; i < BARS - (missing ? 1 : 0); i++) {
    const [along, away, up, { turn }] = barSpot(i);
    put(metal + "Bar", place, along, away, turn, 1, up);
  }
  if (making !== "temples") {
    const full = Math.floor(metalPacked(seconds).tied / PIECES_TOGETHER);
    for (let i = 0; i < full; i++) {
      const trip = BUNDLE_TRIPS[i];
      const turn = making === "gold" ? i : Math.PI / 2;
      const lies = n < trip || (n === trip && seconds < lifts.begins);
      const stored = n > trip || (n === trip && seconds >= stores.ends);
      if (lies || stored) {
        const [along, away, up] = lies ? bundleSpot(i) : storedBundle(i);
        put(bundle, place, along, away, turn, 1, up);
      }
    }
  }
  if (crowd) {
    drawErrand(place, now, seconds, number, { clock: beat });
  }
}

// The goldsmith does the small work, on a stool at a little fire. A reed with a tip of clay blows it hot, and a balance stands by.
const GOLDSMITH = [0.32, 1.08];
const SMALL_FIRE = [0.32, 0.72];
function drawGoldsmith(place, number, beat, time, crowd) {
  put("lowStool", place, GOLDSMITH[0], GOLDSMITH[1] + 0.05);
  put("fireStand", place, ...SMALL_FIRE);
  put("scales", place, 0.86, 0.84, 0.3, 0.62);
  const blown = blowsHard(beat);
  for (let i = 0; i < 3; i++) {
    const flicker = 0.7 + 0.3 * Math.sin(time * (11 + i * 2) + i * 2);
    const [along, away] = [Math.cos(i * 2.1) * 0.03, Math.sin(i * 2.1) * 0.03 - blown * 0.03];
    put(
      "flame",
      place,
      SMALL_FIRE[0] + along,
      SMALL_FIRE[1] + away,
      i,
      [0.6, (0.4 + blown * 0.8) * flicker, 0.6],
      0.25,
    );
  }
  if (crowd) {
    work(place, ...GOLDSMITH, [0, -1], "blowPipe", number, beat, { still: true });
  }
}

export function drawSmithy(place, making, number, time, seconds, crowd) {
  const { metal } = MAKES[making];
  const { into } = smithyAt(seconds);
  const beat = time * BEATS + number;
  drawFire(place, time, into, true);
  if (into < lifted || into >= backAtFire) {
    const melts = into < lifted ? shareOf(into, inTheFire, SMITHY.molten) : 0;
    drawCrucible(place, FIRE, CRUCIBLE_LIFT, 0, melts);
    if (melts > 0 && melts < 1) {
      put(metal + "Bar", place, ...FIRE, 0.6, 1 - melts * 0.95, CRUCIBLE_LIFT + 0.06);
    }
  }
  drawBellows(place, beat + 1, into < SMITHY.molten);
  put("claySlab", place, ...MOULD, 0.3);
  put("anvilStone", place, ...ANVIL);
  drawStores(place, making, number + PACKERS + 1, beat, seconds, crowd);
  drawPacked(place, making, number + PACKERS, beat, seconds, crowd);
  if (making === "gold") {
    drawGoldsmith(place, number + PACKERS + 2, beat, time, crowd);
  }
  smithsWork(place, making, number, beat, seconds, crowd);
  if (crowd) {
    work(
      place,
      FIRE[0],
      FIRE[1] + 0.46,
      [0, -1],
      into < SMITHY.molten ? "tread" : "wipeBrow",
      number + 1,
      beat,
      {},
    );
  }
}
