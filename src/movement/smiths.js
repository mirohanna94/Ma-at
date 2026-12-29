// Smiths at work, as in the tombs of Rekhmire and of Nebamun and Ipuky: somebody treads the bellows, two men lift the crucible
// off the fire between a pair of rods and pour it out, and the piece is hammered into shape while it cools.
import { groundHeight } from "../art/ground.js";
import { putThing } from "../art/river-life-models.js";
import { at, put, work } from "./bank-work.js";
import { smokeOf } from "./desert-life.js";
import { walks } from "./stone-and-clay.js";
import { metalPacked, PIECES_TOGETHER, RUBBED, TIED_ON } from "./packing-times.js";
import { PIECES_A_SEASON, piecesMade, SMITHY, smithyAt } from "./trade-times.js";
import { shareOf } from "./yard-months.js";

const BEATS = 3;
const PACKERS = 11000; // tells the packers apart from everybody else
const FIRE = [0.72, -0.12];
const MOULD = [0.04, 0.28];
const ANVIL = [-0.38, 0.36];
const STOCK = [1.12, 0.45];
const SMITH = [ANVIL[0] - 0.42, ANVIL[1] + 0.02];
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
  for (let i = 0; i < full; i++) {
    put(bundle, place, -0.94 + i * 0.22, -0.43, making === "gold" ? i : Math.PI / 2, 1, 0.035);
  }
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
function drawDoor(place, count) {
  const [x, z] = at(place, -0.82, -0.3);
  putThing("bareDoor", x, groundHeight(x, z) + 0.02, z, 0.12, 1);
  for (let i = 0; i < count; i++) {
    const high = 0.05 + Math.floor(i / 2) * 0.215;
    putThing("doorPiece", x - 0.095 + (i % 2) * 0.19, groundHeight(x, z) + 0.02 + high, z + 0.035, 0.12, 1);
  }
}

// Red-hot metal that cools: the same shape twice, and the hot one shrinks into the other.
function coolingPiece(place, spot, metal, lift, flat, heat) {
  const size = [0.15 + flat * 0.07, 0.05 - flat * 0.024, 0.09 + flat * 0.04];
  put(metal + "Lump", place, ...spot, 0.3, size, lift);
  if (heat > 0) {
    const bigger = 1.04 * heat + 0.7 * (1 - heat);
    put(
      "hotLump",
      place,
      ...spot,
      0.3,
      [size[0] * bigger, size[1] * (0.85 + heat * 0.3), size[2] * bigger],
      lift,
    );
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

function carryCrucible(place, share, number) {
  walks(place, beyond(LIFTS_FROM, REACH), beyond(POURS_AT, REACH), share, number, { load: "inHands" });
  walks(place, beyond(LIFTS_FROM, -REACH), beyond(POURS_AT, -REACH), share, number + 2, { load: "inHands" });
  drawCrucible(place, spotBetween(LIFTS_FROM, POURS_AT, share), 0.42, 0, true, RODS);
}

function drawCrucible(place, spot, lift, tilt, metal, rods) {
  put("crucible", place, ...spot, TO_MOULD, 1, lift, tilt);
  if (metal) {
    put("moltenMetal", place, ...spot, TO_MOULD, 1, lift, tilt);
  }
  if (rods !== undefined) {
    for (const side of [-1, 1]) {
      const [x, z] = [spot[0] + Math.sin(rods) * 0.075 * side, spot[1] + Math.cos(rods) * 0.075 * side];
      put("darkPlank", place, x, z, rods, [0.95, 0.018, 0.018], lift + 0.03);
    }
  }
}

function pourMetal(place, share, number) {
  const tips = Math.sin(Math.min(1, share * 1.25) * Math.PI);
  work(place, ...beyond(POURS_AT, REACH), [-AHEAD[0], -AHEAD[1]], "lift", number, 40);
  work(place, ...beyond(POURS_AT, -REACH), AHEAD, "lift", number + 2, 40);
  drawCrucible(place, POURS_AT, 0.4, tips * 0.9, share < 0.75, RODS);
  if (tips > 0.5) {
    const [x, z] = spotBetween(POURS_AT, MOULD, 0.5);
    put("hotLump", place, x, z, 0, [0.02, 0.36, 0.02], 0.07);
  }
  const filled = shareOf(share, 0.2, 0.8);
  if (filled > 0) {
    put("hotLump", place, ...MOULD, 0.3, [0.15 * filled, 0.03, 0.09 * filled], 0.06);
  }
}

// The smith: hammers one piece, then helps to pour the next.
function smithWorks(place, making, number, time, seconds) {
  const { metal, piece: finishedPiece } = MAKES[making];
  const beat = time * BEATS + number;
  const { piece, into } = smithyAt(seconds);
  const { lifted, atTheMould, poured, onTheAnvil, finished, putAway } = SMITHY;
  const late = into + 36; // how old the piece before this one is
  const hammering = into >= onTheAnvil || (piece > 0 && late < finished);
  if (into >= poured && into < onTheAnvil) {
    const heat = 1 - shareOf(into, poured, onTheAnvil) * 0.15;
    const moves = shareOf(into, onTheAnvil - 2, onTheAnvil);
    const spot = spotBetween(MOULD, ANVIL, moves);
    coolingPiece(place, spot, metal, 0.06 + Math.sin(moves * Math.PI) * 0.12 + moves * 0.17, 0, heat);
    const from = beyond(POURS_AT, REACH);
    const walked = shareOf(into, onTheAnvil - 2.5, onTheAnvil);
    if (walked > 0) {
      walks(place, from, SMITH, walked, number);
    } else {
      work(place, ...from, [MOULD[0] - from[0], MOULD[1] - from[1]], "watch", number, beat);
    }
  } else if (hammering) {
    const old = into >= onTheAnvil ? into : late;
    const share = shareOf(old, onTheAnvil, finished);
    const heat = Math.max(0, 0.85 - share * 1.15);
    coolingPiece(place, ANVIL, metal, 0.23, share, heat);
    work(place, ...SMITH, [1, 0], "maul", number, beat, { of: heat > 0.1 ? "spark" : "nothing" });
  } else if (into < lifted) {
    if (piece > 0 && late < putAway - 2) {
      put(finishedPiece, place, ...ANVIL, 0, 1, 0.23);
    }
    const goes = shareOf(into, lifted - 2.5, lifted);
    const waits = beyond(LIFTS_FROM, REACH);
    if (goes > 0) {
      walks(place, SMITH, waits, goes, number);
    } else {
      work(place, ...SMITH, [1, 0], into < 12 ? "wipeBrow" : "lookAbout", number, beat);
    }
  } else if (into < atTheMould) {
    carryCrucible(place, shareOf(into, lifted, atTheMould), number);
  } else {
    pourMetal(place, shareOf(into, atTheMould, poured), number);
  }
}

// The helper brings metal to the fire, helps to pour, and puts the finished piece with the others.
function helperWorks(place, making, number, time, seconds) {
  const beat = time * BEATS + number;
  const { piece, into } = smithyAt(seconds);
  const { metal, piece: finishedPiece } = MAKES[making];
  const byStock = [STOCK[0] - 0.05, STOCK[1] - 0.22];
  const byFire = beyond(LIFTS_FROM, -REACH);
  const byMould = beyond(POURS_AT, -REACH);
  const { inTheFire, lifted, poured, finished, putAway } = SMITHY;
  const late = into + 36;
  const byAnvil = [ANVIL[0] + 0.1, ANVIL[1] - 0.36];
  const byGoods = [-0.5, 0.02];
  if (into >= lifted && into < poured) {
    return; // he is one of the two at the crucible
  }
  if (into < 2) {
    walks(place, byMould, byStock, into / 2, number);
  } else if (into < 3.2) {
    work(place, ...byStock, [0.05, 0.22], "mould", number, beat);
  } else if (into < inTheFire) {
    walks(place, byStock, byFire, shareOf(into, 3.2, inTheFire), number, { holding: metal + "Bar", size: 1 });
  } else if (piece > 0 && late >= finished - 2 && late < putAway + 2.5) {
    if (late < finished) {
      walks(place, byFire, byAnvil, shareOf(late, finished - 2, finished), number);
    } else if (late < putAway - 2) {
      work(place, ...byAnvil, [-0.1, 0.36], "watch", number, beat);
    } else if (late < putAway) {
      walks(place, byAnvil, byGoods, shareOf(late, putAway - 2, putAway), number, {
        holding: finishedPiece,
      });
    } else {
      walks(place, byGoods, byFire, shareOf(late, putAway, putAway + 2), number);
    }
  } else if (into < lifted) {
    work(place, ...byFire, AHEAD, "watch", number, beat);
  } else {
    work(place, ...byMould, AHEAD, "watch", number, beat);
  }
}

export function drawSmithy(place, making, number, time, seconds, crowd) {
  const { metal } = MAKES[making];
  const { piece, into } = smithyAt(seconds);
  const beat = time * BEATS + number;
  drawFire(place, time, into, true);
  const onTheFire = into < SMITHY.lifted || into >= SMITHY.poured + 1.5;
  if (onTheFire) {
    const melts = shareOf(into, SMITHY.inTheFire + 1, SMITHY.molten);
    const holds = into >= SMITHY.inTheFire && into < SMITHY.lifted;
    drawCrucible(place, FIRE, CRUCIBLE_LIFT, 0, holds && melts > 0.5);
    if (holds && melts <= 0.5) {
      put(metal + "Bar", place, ...FIRE, 0.6, 1 - melts, CRUCIBLE_LIFT + 0.06);
    }
  }
  drawBellows(place, beat + 1, into < SMITHY.molten);
  put("claySlab", place, ...MOULD, 0.3);
  put("anvilStone", place, ...ANVIL);
  // The stock goes down by one bar for each piece.
  const left = PIECES_A_SEASON - piece - (into > 3.2 ? 1 : 0);
  for (let i = 0; i < left; i++) {
    put(
      metal + "Bar",
      place,
      STOCK[0] - 0.1 + (i % 3) * 0.14,
      STOCK[1] + (i % 2) * 0.03,
      0.2,
      1.1,
      0.02 + Math.floor(i / 3) * 0.05,
    );
  }
  drawPacked(place, making, number + PACKERS, beat, seconds, crowd);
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
    smithWorks(place, making, number, time, seconds);
    helperWorks(place, making, number + 2, time, seconds);
  }
}
