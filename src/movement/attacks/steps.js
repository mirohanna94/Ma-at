// What the attacks are made of: movements told as a list of moments, bodies that fly and fall, water that splashes, and blood.
import { putFish } from "../../art/fish-models.js";
import { groundHeight } from "../../art/ground.js";
import { putThing } from "../../art/river-life-models.js";
import { clamp, lerp, TAU } from "../../lib/maths.js";
import { unevenness } from "../../map/land-spots.js";
import { drawRing } from "../fish.js";
import { waterTop } from "../river-people.js";

export const smooth = (share) => share * share * (3 - 2 * share);
// From 0 to 1 between two moments.
export const between = (now, from, to) => smooth(clamp((now - from) / (to - from), 0, 1));
// 1 between the two inner moments and 0 outside the outer ones.
export const during = (now, from, full, until, over) =>
  Math.min(between(now, from, full), 1 - between(now, until, over));

// `moments` is a list of [when, ...values]. Gives the values now, going smoothly from each moment to the next. With `even`
// they go on at the same speed instead of slowing down at each one.
export function told(now, moments, even = false) {
  const next = moments.findIndex(([when]) => when > now);
  if (next <= 0) {
    return moments.at(next).slice(1);
  }
  const [from, to] = [moments[next - 1], moments[next]];
  const share = (now - from[0]) / (to[0] - from[0]);
  return from.slice(1).map((value, i) => lerp(value, to[i + 1], even ? share : smooth(share)));
}
// The same, and which way somebody who moves like that is looking.
export function toldAhead(now, moments, even) {
  const here = told(now, moments, even);
  const [soonX, soonZ] = told(now + 0.12, moments, even);
  const far = Math.hypot(soonX - here[0], soonZ - here[1]);
  return { here, way: [soonX - here[0], soonZ - here[1]], moving: clamp(far / 0.02, 0, 1) };
}

// ---- Bodies in the air ----

// Where something that was thrown is: `share` of the way from one place to the other, and `high` at the top of it.
export const flung = (from, to, share, high) => [
  lerp(from[0], to[0], share),
  lerp(from[1], to[1], share) + high * 4 * share * (1 - share),
  lerp(from[2], to[2], share),
];

// ---- Water and blood ----

// Water thrown up at one moment, `ago` seconds ago.
export function splash(x, z, ago, strong = 1) {
  if (ago < 0 || ago > 1.6) {
    return;
  }
  const top = waterTop();
  drawRing(x, z, ago / 1.5, 0.62 * strong, false);
  drawRing(x, z, (ago - 0.18) / 1.4, 0.4 * strong, false);
  const drops = Math.round(26 * strong);
  for (let i = 0; i < drops; i++) {
    const chance = unevenness(i * 1.7, x + strong);
    const other = unevenness(x, i * 2.3);
    const angle = (i / drops + chance * 0.1) * TAU;
    const up = (1.5 + chance * 1.5) * Math.sqrt(strong);
    const height = up * ago - 2.6 * ago * ago;
    if (height > -0.02) {
      const out = (0.12 + other * 0.75) * ago * strong + 0.1 * strong;
      putThing(
        "waterPiece",
        x + Math.cos(angle) * out,
        top + height,
        z + Math.sin(angle) * out,
        angle,
        (0.9 + other * 1.3) * (1 - ago / 1.7),
        ago * 9 + i,
      );
    }
  }
}

// Somebody or something that beats the water for a while.
export function churn(x, z, now, strength) {
  if (strength > 0.05) {
    for (let i = 0; i < 3; i++) {
      const beat = now * 1.9 + i / 3;
      const round = Math.floor(beat);
      const aside = unevenness(round, i) - 0.5;
      splash(x + aside * 0.4, z + (unevenness(i, round) - 0.5) * 0.3, (beat - round) * 0.9, 0.5 * strength);
    }
  }
}

export function bloodInWater(x, z, size) {
  if (size > 0.02) {
    putFish("blood", x, waterTop() + 0.014, z, x, size);
  }
}
export function bloodOnGround(x, z, size) {
  if (size > 0.02) {
    putFish("blood", x, groundHeight(x, z) + 0.035, z, x, size);
  }
}

// What a heavy foot or a falling man throws up from dry ground.
export function dust(x, z, ago, strong = 1) {
  if (ago < 0 || ago > 0.8) {
    return;
  }
  const y = groundHeight(x, z) + 0.03;
  for (let i = 0; i < 9 * strong; i++) {
    const chance = unevenness(i * 1.3, z);
    const angle = (i / 9 / strong) * TAU + chance;
    const height = (0.9 + chance) * ago - 2.4 * ago * ago;
    const out = (0.1 + (0.5 + chance * 0.5) * ago) * strong;
    putThing(
      "earthPiece",
      x + Math.cos(angle) * out,
      y + Math.max(0, height),
      z + Math.sin(angle) * out,
      angle,
      (1.2 + chance * 1.4) * (1 - ago / 0.8),
      ago * 8,
    );
  }
}
