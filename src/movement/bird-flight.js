// Birds that take off from where they stand, circle, and come down again. Nothing here ever jumps: a bird jumps up and beats
// hard, climbs into its circle, glides back down against its own speed, leans back and reaches for the ground with its feet, and
// folds its wings once it stands.
import { sky } from "../center-stage/on-the-way.js";
import { beating, putWild } from "../art/wild-models.js";
import { clamp, lerp, TAU } from "../lib/maths.js";
import { now, secondsPassed } from "./wild-steps.js";

const LEAPS = 0.28; // seconds in which it opens its wings, before its feet leave the ground
const CLIMBS = 2.2;
const SLOWEST = [3, 6]; // how long it takes to come down at least and at most
const LANDS = 0.75; // the last part of that, on its feet already and with its wings against the air
const FOLDS = 0.45;
const SETTLES = 1.4; // until it looks where it looked before
const smooth = (share) => share * share * (3 - 2 * share);
const nearest = (angle) => Math.atan2(Math.sin(angle), Math.cos(angle));

// Between two places, leaving the first and reaching the second with the given speeds, in `long` seconds.
function curve(from, leaving, to, reaching, share, long) {
  const [s2, s3] = [share * share, share * share * share];
  return from.map(
    (_, i) =>
      from[i] * (2 * s3 - 3 * s2 + 1) +
      leaving[i] * long * (s3 - 2 * s2 + share) +
      to[i] * (3 * s2 - 2 * s3) +
      reaching[i] * long * (s3 - s2),
  );
}

const flocks = new Map();
const LOST = 1.5; // seconds after which a bird that nobody has seen is simply where it should be

/** Moves one bird on. `home` is where it stands, { x, y, z, turn }, `wants` is whether it should be in the air, and
 * `circle(time)` gives [x, y, z] of its way through the air. Gives where it is, and in `act` what it does. */
export function flies(name, home, wants, circle, time, seconds = secondsPassed()) {
  const ground = [home.x, home.y, home.z];
  let bird = flocks.get(name);
  if (!bird || now() - bird.seen > LOST) {
    const place = wants ? circle(time) : ground;
    bird = { act: wants ? "circles" : "stands", age: 99, place, speed: [0, 0, 0], turn: home.turn, lean: 0 };
    flocks.set(name, bird);
  }
  bird.seen = now();
  bird.age += seconds;
  const begin = (act, more) =>
    Object.assign(bird, { act, age: 0, from: bird.place, leaving: bird.speed, ...more });
  const speedOf = (when) => {
    const [here, soon] = [circle(when), circle(when + 0.05)];
    return here.map((value, i) => (soon[i] - value) / 0.05);
  };

  if (bird.act === "stands" && wants) {
    begin("leaps");
  } else if (bird.act === "leaps" && bird.age >= LEAPS) {
    const ahead = [Math.cos(bird.turn) * 0.35, 1.1, -Math.sin(bird.turn) * 0.35];
    begin("climbs", { leaving: ahead });
  } else if (bird.act === "climbs" && bird.age >= CLIMBS) {
    begin("circles");
  } else if (
    (bird.act === "circles" || (bird.act === "lands" && bird.share < 0.6)) &&
    wants === (bird.act === "lands")
  ) {
    if (wants) {
      begin("climbs");
    } else {
      const far = Math.hypot(...ground.map((value, i) => value - bird.place[i]));
      const [awayX, awayZ] = [ground[0] - bird.place[0], ground[2] - bird.place[2]];
      const flat = Math.hypot(awayX, awayZ);
      const comes = flat > 0.2 ? [awayX / flat, awayZ / flat] : [Math.cos(home.turn), -Math.sin(home.turn)];
      begin("lands", { long: clamp(far * 1.5, ...SLOWEST), comes });
    }
  } else if (bird.act === "lands" && bird.age >= bird.long) {
    begin("folds", { off: nearest(bird.turn - home.turn) });
  } else if (bird.act === "folds" && bird.age >= SETTLES) {
    begin("stands");
  }

  const was = bird.place;
  if (bird.act === "climbs") {
    const share = clamp(bird.age / CLIMBS, 0, 1);
    const end = time - bird.age + CLIMBS;
    bird.place = curve(bird.from, bird.leaving, circle(end), speedOf(end), share, CLIMBS);
  } else if (bird.act === "circles") {
    bird.place = circle(time);
  } else if (bird.act === "lands") {
    bird.share = clamp(bird.age / bird.long, 0, 1);
    const reaching = [bird.comes[0] * 0.22, -0.12, bird.comes[1] * 0.22];
    bird.place = curve(bird.from, bird.leaving, ground, reaching, bird.share, bird.long);
  } else {
    bird.place = ground;
  }
  bird.place = [bird.place[0], Math.max(bird.place[1], home.y), bird.place[2]];
  const inTheAir = bird.act === "climbs" || bird.act === "circles" || bird.act === "lands";
  if (inTheAir && seconds > 0) {
    bird.speed = bird.place.map((value, i) => (value - was[i]) / seconds);
    const [x, , z] = bird.speed;
    if (Math.hypot(x, z) > 0.04) {
      const gap = nearest(-Math.atan2(z, x) - bird.turn);
      const round = clamp(gap, -4 * seconds, 4 * seconds);
      bird.turn += round;
      bird.lean = lerp(bird.lean, clamp((round / seconds) * -0.3, -0.5, 0.5), Math.min(1, seconds * 4));
    }
  } else if (bird.act === "folds") {
    bird.turn = home.turn + bird.off * (1 - smooth(clamp(bird.age / SETTLES, 0, 1)));
  } else if (!inTheAir) {
    bird.turn = bird.act === "leaps" ? bird.turn : home.turn;
    bird.lean = 0;
  }
  return bird;
}

/** Draws a bird that has one model for standing, one named Flying and one named Wings. `pose` is how it stands when nothing
 * happens. Gives whether it's on the ground, so that whoever calls can add what it does there. */
export function drawBird(kind, bird, size, time, pose, { beat = 11, shoulder = 0.145 } = {}) {
  if (sky.clear) {
    return;
  }
  const { act, age, turn, lean } = bird;
  const [x, y, z] = bird.place;
  const left = act === "lands" ? bird.long - age : 99;
  const wingsOn = (angle, much, tilt) =>
    putWild(kind + "Wings", x, y + shoulder * size, z, turn, size * much, {
      legs: angle,
      jaw: angle * 0.35,
      tilt,
    });
  if (act === "stands") {
    putWild(kind, x, y, z, turn, size, pose);
  } else if (act === "leaps") {
    const share = smooth(clamp(age / LEAPS, 0, 1));
    putWild(kind, x, y, z, turn, size, { ...pose, tilt: 0.25 * share, neck: (pose.neck ?? 0) * (1 - share) });
    wingsOn(1.3, share, 0.25 * share);
  } else if (act === "folds") {
    const share = clamp(age / FOLDS, 0, 1);
    const walks = 1 - clamp(age / SETTLES, 0, 1);
    const settled = smooth(clamp(age / SETTLES, 0, 1));
    putWild(kind, x, y, z, turn, size, {
      legs: Math.sin(age * 14) * 0.3 * walks * Math.min(1, Math.abs(bird.off)),
      lift: Math.cos(age * 14) * 0.4 * walks * Math.min(1, Math.abs(bird.off)),
      neck: (pose.neck ?? 0) * settled,
      tilt: lerp(0.3 * (1 - share), pose.tilt ?? 0, settled),
    });
    wingsOn(lerp(0.9, 1.45, share), 1 - smooth(share), 0.3 * (1 - share));
  } else if (left < LANDS) {
    const share = smooth(clamp(1 - left / LANDS, 0, 1));
    const { legs } = beating(time * beat * 1.4, 1);
    putWild(kind, x, y, z, turn, size, {
      legs: -0.5 * (1 - share),
      neck: -0.15,
      tilt: lerp(0.55, 0.3, share),
    });
    wingsOn(lerp(legs + 0.25, 0.9, share ** 3), 1, lerp(0.55, 0.3, share));
  } else {
    // Hard on the way up, and with still wings for most of the way down.
    const braking = act === "lands" ? smooth(clamp((LANDS + 1.1 - left) / 1.1, 0, 1)) : 0;
    const glides = act === "lands" ? smooth(clamp(age / 0.8, 0, 1)) * (1 - braking) : 0;
    const climbs = act === "climbs" ? 1 - smooth(clamp(age / CLIMBS, 0, 1)) : 0;
    const { legs, jaw } = beating(time * beat * (1 + climbs * 0.5), 1 - glides * 0.85);
    // Its feet are where it stands, and its body is higher than that.
    putWild(kind + "Flying", x, y + shoulder * size, z, turn, size, {
      legs: legs + glides * 0.12,
      jaw,
      lean,
      tilt: climbs * 0.5 - glides * 0.18 + braking * 0.5,
    });
  }
  return act === "stands";
}

/** A circle in the air around a place, for `flies`. */
export const circleAround =
  ([x, z], ground, number, { reach = 2, high = 1.5, speed = 0.9 } = {}) =>
  (time) => {
    const angle = time * speed + ((number * 0.35) % TAU);
    return [
      x + Math.cos(angle) * reach,
      ground + high + (number % 5) * 0.09 + Math.sin(time * 0.8 + number) * 0.06,
      z + Math.sin(angle) * reach * 0.7,
    ];
  };
