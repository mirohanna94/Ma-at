// The water in the fight between two boats: every drop that flies, and the rings where they land. A drop is thrown at one moment
// from one place, and where it is afterwards follows from that, so the fight can be stopped or gone through backwards.
import { Vector3 } from "three";
import { putSplash } from "../art/splash-models.js";
import { clamp } from "../lib/maths.js";
import { unevenness } from "../map/land-spots.js";
import {
  ABOARD,
  COMES_UP,
  LEAVES_THE_BOAT,
  SLAP,
  SLAPS_WATER,
  SLIPS,
  SPITS,
  SPLASH,
  SWEEPS,
  when,
} from "./boat-fight-script.js";
import { deckAt, FALLS, sceneAt } from "./boat-fight-scene.js";

const TAU = Math.PI * 2;
const spot = new Vector3();

/** Everything the water does in one fight. Asks the scene where people are at the moments when water leaves them. */
export function makeWater(scene) {
  const drops = [];
  const rings = [];
  const walls = [];
  const foam = [];
  const top = scene.place.water;
  const at = ({ x, z }) => ({ x, z });
  let dice = 0;
  const any = (from = 0, to = 1) => from + (to - from) * unevenness(++dice, 11.3);
  const ring = (at, x, z, size, lasts = 1.8) => rings.push({ at, x, z, size, lasts });
  const throwDrop = (at, { x, y, z }, vx, vy, vz, size, rings = 0) => {
    // When it's back at the water, or on the deck if it falls into the boat.
    const high = Math.max(0, y - top);
    const lasts = (vy + Math.sqrt(Math.max(0, vy * vy + 2 * FALLS * high))) / FALLS;
    drops.push({ at, x, y, z, vx, vy, vz, size, lasts });
    if (rings) {
      ring(at + lasts, x + vx * lasts, z + vz * lasts, rings, 0.9);
    }
  };

  // He goes in: a wall of water all round, and then the tall one in the middle.
  sceneAt(scene, SPLASH);
  const { big } = scene.people;
  const inHere = big.chest.clone().lerp(big.belly, 0.5).setY(top);
  scene.splash.copy(inHere);
  walls.push(
    { at: SPLASH, ...at(inHere), wide: 0.62, deep: 0.4, high: 0.42, lasts: 0.62 },
    { at: SPLASH + 0.07, ...at(inHere), wide: 0.4, deep: 0.28, high: 0.62, lasts: 0.6 },
  );
  foam.push({ at: SPLASH + 0.05, ...at(inHere), size: 0.62, lasts: 2.6 });
  for (let i = 0; i < 190; i++) {
    const angle = (i / 190) * TAU + any(-0.1, 0.1);
    const [out, up] = [any(0.35, 1.05), any(0.6, 2.1)];
    // Long as he lies: further out at his head and his feet.
    spot.set(inHere.x + Math.cos(angle) * 0.26, top, inHere.z + Math.sin(angle) * 0.1);
    const [vx, vz] = [Math.cos(angle) * out * 0.8, Math.sin(angle) * out * 0.6 + 0.1];
    throwDrop(SPLASH + any(0, 0.09), spot, vx, up, vz, any(0.4, 1.5), i % 9 ? 0 : 0.13);
  }
  for (let i = 0; i < 80; i++) {
    spot.set(inHere.x + any(-0.05, 0.05), top, inHere.z + any(-0.04, 0.04));
    const up = any(1.2, 2.9);
    throwDrop(
      SPLASH + 0.2 + any(0, 0.16),
      spot,
      any(-0.12, 0.12),
      up,
      any(-0.08, 0.14),
      any(0.5, 1.8),
      i % 9 ? 0 : 0.12,
    );
  }
  [0, 0.2, 0.5].forEach((late, i) => ring(SPLASH + late, inHere.x, inHere.z, 1.35 - i * 0.25, 2.4));
  // His breath.
  for (let i = 0; i < 6; i++) {
    ring(
      when("under", 0.45 + i * 0.17),
      inHere.x + any(-0.12, 0.12),
      inHere.z + any(-0.08, 0.1),
      any(0.08, 0.18),
      0.6,
    );
  }

  // Up he comes.
  sceneAt(scene, COMES_UP + 0.08);
  const up = big.head.clone().setY(top);
  [0, 0.25, 0.55].forEach((late, i) => ring(COMES_UP + late, up.x, up.z, 0.95 - i * 0.2, 2));
  walls.push({ at: COMES_UP + 0.02, ...at(up), wide: 0.24, deep: 0.22, high: 0.2, lasts: 0.45 });
  foam.push({ at: COMES_UP, ...at(up), size: 0.36, lasts: 1.8 });
  for (let i = 0; i < 80; i++) {
    const angle = any(0, TAU);
    spot.set(up.x + Math.cos(angle) * 0.07, top, up.z + Math.sin(angle) * 0.07);
    throwDrop(
      COMES_UP + any(0, 0.1),
      spot,
      Math.cos(angle) * any(0.15, 0.6),
      any(0.7, 1.7),
      Math.sin(angle) * any(0.15, 0.6),
      any(0.4, 1.2),
    );
  }
  // A thin stream out of his mouth, up and over.
  for (let i = 0; i < 70; i++) {
    const late = SPITS + i * 0.0065;
    sceneAt(scene, late);
    spot.set(0, -0.02, 0.055).add(big.head);
    const strong = Math.sin(((i + 9) / 84) * Math.PI);
    throwDrop(
      late,
      spot,
      any(-0.03, 0.03) + 0.1,
      0.75 + strong * 0.45,
      0.3 + strong * 0.35,
      any(0.35, 0.6),
      i % 9 ? 0 : 0.08,
    );
  }

  // The pole that is knocked into the water, and what runs off it when it comes out.
  sceneAt(scene, SLAP + 0.1);
  const { small } = scene.people;
  const dips = small.pole.tip.clone().setY(top);
  for (let i = 0; i < 60; i++) {
    const angle = any(0, TAU);
    throwDrop(
      SLAP + 0.08 + any(0, 0.05),
      dips,
      Math.cos(angle) * any(0.1, 0.5),
      any(0.6, 1.5),
      Math.sin(angle) * any(0.1, 0.45),
      any(0.4, 1.1),
      i % 6 ? 0 : 0.1,
    );
  }
  walls.push({ at: SLAP + 0.07, ...at(dips), wide: 0.13, deep: 0.13, high: 0.2, lasts: 0.35 });
  ring(SLAP + 0.08, dips.x, dips.z, 0.5);
  ring(SLAP + 0.3, dips.x, dips.z, 0.4);
  for (let i = 0; i < 14; i++) {
    const late = when("slap", 0.8) + i * 0.09;
    sceneAt(scene, late);
    spot.copy(small.pole.tip);
    if (spot.y > top) {
      throwDrop(late, spot, any(-0.05, 0.05), 0.05, any(-0.05, 0.05), any(0.3, 0.6), i % 3 ? 0 : 0.07);
    }
  }

  // He slaps water at his mate.
  sceneAt(scene, SLAPS_WATER);
  const slaps = big.at.clone();
  spot.set(-0.03, 0.55, 0.24).applyMatrix4(slaps).setY(top);
  const from = spot.clone();
  const toMate = scene.people.mateOfBig.chest.clone().sub(from).setY(0).normalize();
  ring(SLAPS_WATER, from.x, from.z, 0.4, 1.1);
  for (let i = 0; i < 60; i++) {
    const fast = any(0.35, 1);
    throwDrop(
      SLAPS_WATER + any(0, 0.05),
      from,
      toMate.x * fast + any(-0.15, 0.15),
      any(0.8, 1.7),
      toMate.z * fast * 0.7 + any(-0.1, 0.1),
      any(0.4, 1.1),
    );
  }

  // He slides back at the first pull.
  sceneAt(scene, SLIPS + 0.1);
  const back = big.belly.clone().setY(top);
  walls.push({ at: SLIPS + 0.08, ...at(back), wide: 0.28, deep: 0.2, high: 0.18, lasts: 0.4 });
  ring(SLIPS + 0.1, back.x, back.z, 0.7, 1.6);
  ring(SLIPS + 0.35, back.x, back.z, 0.45, 1.5);
  for (let i = 0; i < 60; i++) {
    const angle = any(0, TAU);
    throwDrop(
      SLIPS + 0.08 + any(0, 0.07),
      back,
      Math.cos(angle) * any(0.1, 0.45),
      any(0.5, 1.3),
      Math.sin(angle) * any(0.1, 0.45),
      any(0.4, 1),
    );
  }

  // Water runs off him as he comes out, and drips for a while longer.
  const wet = [];
  for (const [begin, end, step] of [
    [when("heave", 0.35), when("heave", 0.95), 0.03],
    [when("again", 0.45), ABOARD + 0.2, 0.014],
    [ABOARD + 0.2, when("stands", 1.4), 0.045],
    [when("shake", 1.05), when("dries", 1.6), 0.11],
  ]) {
    for (let at = begin; at < end; at += step) {
      wet.push(at);
    }
  }
  wet.forEach((at, i) => {
    sceneAt(scene, at);
    const { feet, head, chest, belly, hands } = big;
    spot.copy(hands[i % 2]).applyMatrix4(big.at);
    const place = [belly, chest, spot, head, belly, feet[0]][i % 6];
    const { x, y, z } = place;
    spot.set(x + any(-0.05, 0.05), y - any(0, 0.05), z + any(-0.02, 0.07));
    const deck = scene.boats[1];
    // On the deck it stops at his feet.
    const overBoat = at > ABOARD ? deckAt(deck, deck.x - spot.x, 0) - top : 0;
    if (spot.y > top + overBoat) {
      const lasts = Math.sqrt((2 * (spot.y - top - overBoat)) / FALLS);
      drops.push({
        at,
        x: spot.x,
        y: spot.y,
        z: spot.z,
        vx: 0,
        vy: 0,
        vz: any(0, 0.05),
        size: any(0.35, 0.75),
        lasts,
      });
    }
  });

  // Like a dog.
  for (let i = 0; i < 230; i++) {
    const share = i / 230;
    const late = when("shake", 0.2 + share * 0.75);
    if (i % 8 === 0) {
      sceneAt(scene, late);
    }
    const { head, chest, belly } = big;
    spot.copy(share < 0.55 ? head : i % 2 ? chest : belly);
    const angle = any(0, TAU);
    const fast = any(0.4, 1.15) * Math.sin(((share + 0.08) / 1.12) * Math.PI);
    spot.x += Math.cos(angle) * 0.06;
    spot.z += Math.sin(angle) * 0.06;
    spot.y += any(-0.04, 0.05);
    throwDrop(
      late,
      spot,
      Math.cos(angle) * fast,
      any(0.05, 0.75),
      Math.sin(angle) * fast,
      any(0.3, 0.7),
      i % 16 ? 0 : 0.06,
    );
  }

  // The boats make rings whenever somebody lands in them.
  for (const [at, boat, size] of [
    [SWEEPS + 0.22, 0, 0.95],
    [LEAVES_THE_BOAT + 0.1, 1, 1.1],
    [when("givesWay", 0.4), 1, 0.75],
    [ABOARD + 0.1, 1, 1],
  ]) {
    sceneAt(scene, at);
    ring(at, scene.boats[boat].x, scene.place.z + 0.12, size, 1.7);
  }
  drops.sort((one, other) => one.at - other.at);
  return { drops, rings, walls, foam };
}

const LONGEST = 2.2;
const DROP = 0.0115;
export function drawWater({ drops, rings, walls, foam }, second, scene) {
  const y = scene.place.water + 0.012;
  for (const { at, x, z, size, lasts } of rings) {
    const share = (second - at) / lasts;
    if (share > 0 && share < 1) {
      const wide = size * (0.12 + 0.88 * Math.sqrt(share));
      putSplash("ripple", x, y, z, [wide, 1, wide], (1 - share) ** 1.3 * Math.min(1, share * 12));
    }
  }
  for (const { at, x, z, size, lasts } of foam) {
    const share = (second - at) / lasts;
    if (share > 0 && share < 1) {
      const wide = size * (0.4 + 0.6 * Math.sqrt(share));
      putSplash("foam", x, y - 0.002, z, [wide, 1, wide * 0.8], (1 - share) ** 1.6 * 0.8);
    }
  }
  for (const { at, x, z, wide, deep, high, lasts } of walls) {
    const share = (second - at) / lasts;
    if (share > 0 && share < 1) {
      const out = 0.45 + 0.55 * Math.sqrt(share);
      // Up fast, and down again slowly.
      const up = high * Math.sin(Math.PI * share ** 0.6);
      putSplash("wall", x, y - 0.01, z, [wide * out, up, deep * out], clamp((1 - share) * 2.4, 0, 0.9));
    }
  }
  for (const drop of drops) {
    if (drop.at > second) {
      break;
    }
    const since = second - drop.at;
    if (since > drop.lasts || since > LONGEST) {
      continue;
    }
    const { x, y: from, z, vx, vy, vz, size } = drop;
    const falls = vy - FALLS * since;
    // Fast drops are long and thin.
    const long = 1 + Math.min(1.4, Math.abs(falls) * 0.55);
    const now = DROP * size * (0.55 + 0.45 * Math.min(1, since * 9));
    const thin = now / Math.sqrt(long);
    const high = from + vy * since - (FALLS * since * since) / 2;
    putSplash("drop", x + vx * since, high, z + vz * since, [thin, now * long, thin], 1);
  }
}
