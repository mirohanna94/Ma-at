// A small stage for scenes that are placed by hand on dry land. A scene says where everybody goes and what their backs and
// hands do, second by second (src/movement/tracks.js). What a body does by itself is worked out here: feet stay where they
// were put down until somebody has to take a step, a shove goes through the back, and arms swing along.
// Heights are measured from the ground. +z is towards the player, and a `turn` of 0 looks that way.
import { Matrix4, Vector3 } from "three";
import { clamp, lerp, TAU } from "../lib/maths.js";
import { lookAt, makeKeyedPerson, placeBody } from "../movement/keyed-people.js";
import { makeTracks } from "../movement/tracks.js";
import { asideAt, keepApart } from "./keep-apart.js";

const STEP = 1 / 50;
const ANKLE = 0.03;
const ARM = 0.258;
const PALM = 0.05; // how far a hand stays from the middle of what it takes hold of

export const smooth = (value) => {
  const share = clamp(value, 0, 1);
  return share * share * (3 - 2 * share);
};

/** What moves on somebody. Three numbers are forward, up, and out to the side of the strong hand. For a hand they're counted
 * from between the shoulders, and out is away from the body for both. */
const USUAL = {
  x: 0,
  z: 0,
  turn: 0,
  hip: [0, 0.37, 0],
  bend: 0.03,
  lean: 0,
  twist: 0, // above 0 the strong hand is drawn back
  hipTurn: 0,
  nod: 0,
  look: 0,
  strong: [0.03, -0.25, 0.12],
  other: [0.03, -0.25, 0.12],
  strongBusy: 0, // 0 is an arm that hangs and swings along
  otherBusy: 0,
  stance: [0, 0], // how far the strong foot and the other one are in front
  wide: 0.05,
  strongKick: [0, 0], // a foot in the air: forward and up
  stick: [0, 1.1], // which way what they hold points: round to the strong side, and up
  fist: 0,
  eyes: 1,
};
const HANDS = ["other", "strong"]; // as keyed-people.js counts them
const FEET = ["otherFoot", "strongFoot"];

const nearest = (turn, from) => from + (((((turn - from + Math.PI) % TAU) + TAU) % TAU) - Math.PI);
export const towards = ([x, z], [toX, toZ]) => Math.atan2(toX - x, toZ - z);

export function makeActor({ name, look, scale = 1, seed = 0, at = [0, 0], turn = 0 }) {
  const tracks = makeTracks(USUAL);
  tracks.key(0, { x: at[0], z: at[1], turn });
  const knocks = [];
  const eyes = [{ at: 0, target: null }];
  const reaches = [];
  const read = (second) => tracks.read(second, {});
  const actor = {
    name,
    scale,
    tracks,
    knocks,
    eyes,
    reaches,
    /** Where they are then. */
    where(second) {
      const { x, z } = read(second);
      return [x, z];
    },
    turnAt: (second) => read(second).turn,
    /** From this second on, these numbers change to what's asked, in so many seconds. */
    do(second, takes, values) {
      tracks.hold(second, second + 1e-3, ...Object.keys(values));
      tracks.key(second + takes, values);
      return actor;
    },
    /** Several moments, one after the other: [seconds, values]. Gives back when the last one is over. */
    moves(second, ...moments) {
      let now = second;
      for (const [takes, values] of moments) {
        actor.do(now, takes, values);
        now += takes;
      }
      return now;
    },
    faces(second, place, takes = 0.35) {
      const [x, z] = actor.where(second);
      const to = typeof place === "number" ? place : towards([x, z], place);
      return actor.do(second, takes, { turn: nearest(to, actor.turnAt(second)) });
    },
    /** Walks past these places, and gives back when they get there. `turned` is which way they look, if not where they go. */
    walks(second, places, pace = 0.45, turned) {
      const points = [actor.where(second), ...places];
      const marks = [0];
      for (let i = 1; i < points.length; i++) {
        marks.push(
          marks[i - 1] + Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]),
        );
      }
      const far = marks.at(-1);
      if (far < 0.01) {
        return second;
      }
      // Half a step to get going, and half a step to stop.
      const eases = Math.min(0.45, far / pace);
      const lasts = far / pace + eases;
      const goneAt = (since) => {
        const starts = Math.min(since, eases);
        const stops = clamp(since - (lasts - eases), 0, eases);
        return (pace * (starts * starts - stops * stops)) / (2 * eases) + pace * Math.max(0, since - starts);
      };
      const placeAt = (gone) => {
        let i = 1;
        while (i < points.length - 1 && marks[i] < gone) {
          i++;
        }
        const share = clamp((gone - marks[i - 1]) / (marks[i] - marks[i - 1] || 1), 0, 1);
        return [0, 1].map((n) => lerp(points[i - 1][n], points[i][n], share));
      };
      const CORNER = 0.11;
      let last = actor.turnAt(second);
      const many = Math.max(3, Math.ceil(lasts / 0.12));
      tracks.hold(second, second + 1e-3, "x", "z", "turn");
      for (let i = 1; i <= many; i++) {
        const since = (i / many) * lasts;
        const gone = goneAt(since);
        const [behind, ahead] = [placeAt(Math.max(0, gone - CORNER)), placeAt(Math.min(far, gone + CORNER))];
        const at =
          i === many ? points.at(-1) : [0, 1].map((n) => (behind[n] + ahead[n] + placeAt(gone)[n] * 2) / 4);
        const wants = nearest(turned ?? towards(behind, ahead), last);
        last += clamp(wants - last, -0.75, 0.75);
        tracks.key(second + since, { x: at[0], z: at[1], turn: last });
      }
      return second + lasts;
    },
    /** Something pushes them: [x, z] is how far they are pushed, and `hard` how much of it goes through their back. */
    pushed(second, [dx, dz], takes = 0.6, hard = 1) {
      const { x, z, turn: faces } = read(second);
      tracks.hold(second, second + 1e-3, "x", "z");
      for (const [share, gone] of [
        [0.14, 0.3],
        [0.36, 0.64],
        [0.65, 0.9],
        [1, 1],
      ]) {
        tracks.key(second + takes * share, { x: x + dx * gone, z: z + dz * gone });
      }
      const long = Math.hypot(dx, dz) || 1;
      const forward = (dx * Math.sin(faces) + dz * Math.cos(faces)) / long;
      const aside = (dx * Math.cos(faces) - dz * Math.sin(faces)) / long;
      knocks.push({ at: second, bend: forward * 4.2 * hard, lean: aside * 3.4 * hard, twist: 0 });
      return second + takes;
    },
    knocked(second, { bend = 0, lean = 0, twist = 0 }) {
      knocks.push({ at: second, bend, lean, twist });
      return actor;
    },
    looks(second, target) {
      eyes.push({ at: second, target });
      return actor;
    },
    /** A hand goes to a place in the scene, is there from `from` to `until`, and comes back. `target` gives the place. */
    takes(hand, from, until, target, { before = 0.22, after = 0.3, skin = PALM } = {}) {
      reaches.push({ hand: HANDS.indexOf(hand), from, until, target, before, after, skin });
      return actor;
    },
  };
  actor.person = makeKeyedPerson({ tracks, mirror: 1, look, scale, seed });
  actor.person.has = 0;
  return actor;
}

// ---- What a body does by itself ----

const PARTS = 12; // the numbers that are kept for every step: two feet, the back and the pace
function homeOf(now, which, scale) {
  const aside = which ? now.wide : -now.wide;
  const ahead = now.stance[which ? 0 : 1] + now.hip[0] * 0.4;
  const [sin, cos] = [Math.sin(now.turn + now.hipTurn * 0.5), Math.cos(now.turn + now.hipTurn * 0.5)];
  return [now.x + (cos * aside + sin * ahead) * scale, now.z + (-sin * aside + cos * ahead) * scale];
}
const FEEL = ["x", "z", "turn", "hipTurn", "wide", "stance", "hip", "bend"];

function momentsOf({ tracks }, lasts) {
  const many = Math.ceil(lasts / STEP) + 27;
  return Array.from({ length: many }, (_, i) => tracks.read(i * STEP, {}, FEEL));
}

function workOut(actor, lasts, moments) {
  const many = Math.ceil(lasts / STEP) + 2;
  const path = new Float32Array(many * PARTS);
  const { scale, knocks } = actor;
  const feet = [0, 1].map((which) => {
    const at = homeOf(moments[0], which, scale);
    return { at, from: at, to: at, since: 0, takes: 0, high: 0 };
  });
  const back = { bend: 0, lean: 0, twist: 0 };
  const speed = { bend: 0, lean: 0, twist: 0 };
  let [paceX, paceZ] = [0, 0];
  let knock = 0;
  const waiting = [...knocks].sort((one, other) => one.at - other.at);
  for (let i = 0; i < many; i++) {
    const now = moments[i];
    const next = moments[i + 1];
    paceX = lerp(paceX, (next.x - now.x) / STEP, 0.4);
    paceZ = lerp(paceZ, (next.z - now.z) / STEP, 0.4);
    const pace = Math.hypot(paceX, paceZ);
    const brisk = pace / scale; // short legs have to hurry
    feet.forEach((foot, which) => {
      const other = feet[1 - which];
      if (foot.takes) {
        foot.since += STEP;
        const share = clamp(foot.since / foot.takes, 0, 1);
        const gone = smooth(share);
        foot.at = [0, 1].map((n) => lerp(foot.from[n], foot.to[n], gone));
        foot.up = Math.sin(share * Math.PI) * foot.high;
        if (share === 1) {
          foot.takes = 0;
          foot.up = 0;
        }
        return;
      }
      const home = homeOf(now, which, scale);
      const off = Math.hypot(home[0] - foot.at[0], home[1] - foot.at[1]);
      const least = clamp(brisk * 0.27, 0.042, 0.17) * scale;
      const otherHome = homeOf(now, 1 - which, scale);
      const otherOff = Math.hypot(otherHome[0] - other.at[0], otherHome[1] - other.at[1]);
      if (
        off > least &&
        (!other.takes || off > least * (brisk > 1 ? 1.3 : brisk > 0.7 ? 1.6 : 2.4)) &&
        (other.takes || off >= otherOff)
      ) {
        foot.takes = clamp(0.36 - brisk * 0.17, 0.15, 0.34);
        foot.since = 0;
        foot.from = foot.at;
        const lands = moments[Math.min(moments.length - 1, i + Math.round(foot.takes / STEP))];
        const to = homeOf(lands, which, scale);
        const on = pace > 0.12 ? least * 0.85 : 0; // a walker puts the foot down ahead
        foot.to = [to[0] + (paceX / (pace || 1)) * on, to[1] + (paceZ / (pace || 1)) * on];
        foot.high = clamp(off * 0.3, 0.018, 0.06) + clamp(pace - 0.6, 0, 1) * 0.05;
      }
    });
    while (knock < waiting.length && waiting[knock].at <= i * STEP) {
      for (const name in speed) {
        speed[name] += waiting[knock][name];
      }
      knock++;
    }
    for (const name in back) {
      speed[name] += (-back[name] * 105 - speed[name] * 12) * STEP;
      back[name] += speed[name] * STEP;
    }
    const forward = paceX * Math.sin(now.turn) + paceZ * Math.cos(now.turn);
    path.set(
      [
        ...feet.flatMap((foot) => [foot.at[0], foot.up ?? 0, foot.at[1]]),
        back.bend + clamp(forward, -0.6, 1.3) * 0.13,
        back.lean,
        back.twist,
        pace,
      ],
      i * PARTS,
    );
  }
  return path;
}

const own = new Float32Array(PARTS);
function ownMovement(path, second) {
  const at = clamp(second / STEP, 0, path.length / PARTS - 2);
  const first = Math.floor(at);
  for (let i = 0; i < PARTS; i++) {
    own[i] = lerp(path[first * PARTS + i], path[(first + 1) * PARTS + i], at - first);
  }
  return own;
}

// ---- Everybody at one second ----

const inverse = new Matrix4();
const goal = new Vector3();
const goalBefore = new Vector3();
const reach = new Vector3();
const away = new Vector3();

function within(hand, shoulder) {
  away.copy(hand).sub(shoulder);
  const far = away.length();
  if (far > ARM) {
    hand.copy(shoulder).addScaledVector(away, ARM / far);
  }
}

/** `actors` by name. A scene is ready once everything has been said to them. */
export function makeStage(actors, lasts) {
  const each = (make) =>
    Object.fromEntries(Object.entries(actors).map(([name, actor]) => [name, make(actor, name)]));
  const moments = each((actor) => momentsOf(actor, lasts));
  const shifts = keepApart(actors, moments, STEP);
  const paths = each((actor, name) => {
    // Once it's over, everybody stays where they are.
    actor.shift = shifts[name].slice(0, 2 * (Math.floor(lasts / STEP) + 1));
    moments[name].forEach((moment, i) => {
      moment.x += shifts[name][i * 2];
      moment.z += shifts[name][i * 2 + 1];
    });
    return workOut(actor, lasts, moments[name]);
  });
  return { actors, paths, lasts };
}

function placeActor(actor, path, second, clock) {
  const { person, scale } = actor;
  const { now } = person;
  actor.tracks.read(second, now);
  const [asideX, asideZ] = asideAt(actor.shift, second, STEP);
  now.x += asideX;
  now.z += asideZ;
  const mine = ownMovement(path, second);
  const { x, z, turn } = now;
  now.root = [0, 0, 0];
  now.dive = now.fall = 0;
  now.frontFree = now.backFree = 1;
  now.face = turn + Math.PI / 2;
  now.bend += mine[6];
  now.lean += mine[7];
  now.twist += mine[8];
  actor.pace = mine[9];
  // Everybody breathes, and nobody stands quite still.
  now.bend += Math.sin(clock * 1.9 + person.seed) * 0.012;
  now.lean += Math.sin(clock * 0.8 + person.seed * 1.7) * 0.014;
  const [sin, cos] = [Math.sin(turn), Math.cos(turn)];
  const local = (which) => {
    const [dx, dz] = [mine[which * 3] - x, mine[which * 3 + 2] - z];
    const kick = which ? now.strongKick : [0, 0];
    return [
      (dx * sin + dz * cos) / scale + kick[0],
      ANKLE + mine[which * 3 + 1] / scale + kick[1],
      (dx * cos - dz * sin) / scale,
    ];
  };
  now.front = local(0);
  now.back = local(1);
  // A long step pulls the hips down by itself. Walking, they also go a little from side to side.
  placeBody(person, clock, x, 0, z);
}

function eyeTarget(stage, target, out) {
  if (typeof target === "string") {
    const [who, part = "head"] = target.split(".");
    return out.copy(stage.actors[who].person[part]);
  }
  const place = typeof target === "function" ? target() : target;
  return place.isVector3 ? out.copy(place) : out.set(...place);
}

function turnHead(stage, actor, second) {
  const { eyes, person } = actor;
  let i = eyes.length - 1;
  while (i > 0 && eyes[i].at > second) {
    i--;
  }
  const share = smooth((second - eyes[i].at) / 0.22);
  const amount = (one) => (one?.target ? 1 : 0);
  const much = lerp(amount(eyes[i - 1]), amount(eyes[i]), i ? share : 1) * person.now.eyes;
  if (much < 0.01) {
    return;
  }
  const seen = eyes[i].target ?? eyes[i - 1].target;
  eyeTarget(stage, seen, goal);
  if (eyes[i].target && eyes[i - 1]?.target && share < 1) {
    goal.lerpVectors(eyeTarget(stage, eyes[i - 1].target, goalBefore), goal, share);
  }
  lookAt(person, goal, much);
}

function placeHands(actor, second) {
  const { person, scale } = actor;
  const { now, middle, shoulders, hands } = person;
  inverse.copy(person.at).invert();
  for (const which of [0, 1]) {
    const name = HANDS[which];
    const sign = which ? 1 : -1;
    const busy = now[name + "Busy"];
    const [forward, up, out] = now[name];
    // An arm that hangs goes along with the foot on the other side.
    const foot = which ? now.front : now.back;
    const between = (now.front[0] + now.back[0]) / 2;
    const swing = (foot[0] - between) * clamp(actor.pace * 2.2, 0, 1) * 0.95;
    const run = clamp(actor.pace - 0.75, 0, 0.6);
    const hand = hands[which];
    hand.set(
      middle.x + sign * lerp(0.125, out, busy),
      middle.y + lerp(-0.255 + Math.abs(swing) * 0.25 + run * 0.17, up, busy),
      middle.z + lerp(0.015 + swing + run * 0.1, forward, busy),
    );
    for (const { hand: whose, from, until, target, before, after, skin } of actor.reaches) {
      if (whose !== which) {
        continue;
      }
      const much =
        second < from ? smooth(1 - (from - second) / before) : 1 - smooth((second - until) / after);
      if (much > 0) {
        const place = target(second);
        reach.set(...(place.isVector3 ? [place.x, place.y, place.z] : place)).applyMatrix4(inverse);
        away.copy(shoulders[which]).sub(reach).setLength(skin);
        hand.lerp(reach.add(away), much);
      }
    }
    within(hand, shoulders[which]);
    (actor.hands ??= [new Vector3(), new Vector3()])[which].copy(hand).applyMatrix4(person.at);
  }
  // What the strong hand holds.
  const [round, up] = now.stick;
  actor.stick ??= { from: new Vector3(), way: new Vector3(), local: new Vector3(), tip: new Vector3() };
  actor.stick.local.set(Math.sin(round) * Math.cos(up), Math.sin(up), Math.cos(round) * Math.cos(up));
  actor.stick.way.copy(actor.stick.local).transformDirection(person.at);
  actor.stick.from.copy(actor.hands[1]);
  actor.stick.tip.copy(actor.stick.from).addScaledVector(actor.stick.way, STICK * scale);
}
export const STICK = 0.36; // from the hand to the end
/** Two sticks that have to meet go through one place. `share` says how much. */
export function meetSticks(one, other, share, high = 0.12) {
  if (share <= 0) {
    return;
  }
  goal.copy(one.stick.from).add(other.stick.from).multiplyScalar(0.5);
  goal.y += high;
  for (const actor of [one, other]) {
    away.copy(goal).sub(actor.stick.from).normalize();
    actor.stick.way.lerp(away, share).normalize();
    actor.stick.local.copy(actor.stick.way).transformDirection(inverse.copy(actor.person.at).invert());
    actor.stick.tip.copy(actor.stick.from).addScaledVector(actor.stick.way, STICK * actor.scale);
  }
}

/** Puts everybody where they are at one second. `clock` goes on when the scene stands still, for hair and breath. */
export function stageAt(stage, second, clock = second) {
  const all = Object.entries(stage.actors);
  for (const [name, actor] of all) {
    placeActor(actor, stage.paths[name], second, clock);
  }
  for (const [, actor] of all) {
    turnHead(stage, actor, second);
  }
  for (const [, actor] of all) {
    placeHands(actor, second);
  }
  stage.meets?.(second);
  return stage;
}

// ---- Things ----

/** Something that is carried, thrown, dropped or picked up. `at` gives [x, y, z] and how it is turned, and each place holds until
 * the next one. `takes` is how long it is on its way there, and `high` how much of a bow it goes in. */
export function makeProp(model, size = 1) {
  const places = [];
  const prop = {
    model,
    size,
    goes(
      second,
      at,
      { takes = 0.001, high = 0, turn = 0, tilt = 0, lean = 0, spins = 0, size: big = 1 } = {},
    ) {
      places.push({ second, at, takes, high, turn, tilt, lean, spins, big });
      return prop;
    },
    gone(second) {
      places.push({ second, at: null });
      return prop;
    },
    where(second) {
      let i = places.length - 1;
      while (i >= 0 && places[i].second > second) {
        i--;
      }
      const now = places[i];
      if (!now?.at) {
        return null;
      }
      const list = (at) => {
        const place = typeof at === "function" ? at(second) : at;
        return place.isVector3 ? [place.x, place.y, place.z] : place;
      };
      const [x, y, z] = list(now.at);
      const from = places[i - 1];
      const share = clamp((second - now.second) / now.takes, 0, 1);
      if (share === 1 || !from?.at) {
        return { x, y, z, turn: now.turn, tilt: now.tilt, lean: now.lean, size: size * now.big };
      }
      const [fromX, fromY, fromZ] = list(from.at);
      const spin = now.spins * share;
      return {
        x: lerp(fromX, x, share),
        y: lerp(fromY, y, share) + share * (1 - share) * 4 * now.high,
        z: lerp(fromZ, z, share),
        turn: lerp(from.turn, now.turn, share),
        tilt: lerp(from.tilt, now.tilt, share) + spin,
        lean: lerp(from.lean, now.lean, share),
        size: size * lerp(from.big, now.big, share),
      };
    },
  };
  return prop;
}

/** Falls from where it is, jumps a little, and rolls on to where it stays. */
export function drops(
  prop,
  second,
  [x, z],
  { from, falls = 0.32, rolls = [0, 0], low = 0.008, ...lies } = {},
) {
  const [hopX, hopZ] = [x + rolls[0] * 0.5, z + rolls[1] * 0.5];
  prop.goes(second, [x, low, z], { takes: falls, high: from ?? 0.05, spins: TAU });
  prop.goes(second + falls, [hopX, low, hopZ], { takes: 0.18, high: 0.05, spins: TAU });
  prop.goes(second + falls + 0.18, [x + rolls[0], low, z + rolls[1]], {
    takes: 0.35,
    spins: TAU,
    ...lies,
  });
  return prop;
}
