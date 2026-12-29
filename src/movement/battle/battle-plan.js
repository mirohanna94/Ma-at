// Who fights whom, when, and how it ends. All of it is worked out before the first blow, from one number, so that the
// same number always gives the same battle, and another gives another. battle.js draws it.
// Places are on a floor of their own: `u` is towards the enemy, and `v` is along the front of the city.
import { armyNow, GUARD } from "./armies.js";
import { fallAt, LANDS, landsAfter } from "./fight-poses.js";
import { OVER, SEEN } from "../raid-clock.js";

export const IMPACT = 5.6; // the two lines meet
const BEAT = 0.92; // from one blow to the next
const APART = 0.33; // how far each stands from the middle of their fight
const GUARDS = 8; // in the line outside. There is one more for every place to fight inside the city
const SPREADS = 1.7; // how long it takes from the clash until every pair has room
const HOP = 0.32;
const ARCHERS = 5;
const IN_A_ROW = 7;
const WAITING = 5.1; // where those who have nobody to fight yet stand and shout
const HIGH_DEATHS = ["folds", "staggers", "topples", "spins"];
export const ENDINGS = ["lastMan", "backToBack", "rout"];

// The same row of numbers from 0 to 1 every time for the same seed.
function chances(seed) {
  let value = (seed * 7919 + 17) % 2147483647;
  return () => (value = (value * 48271) % 2147483647) / 2147483647;
}

// Where somebody in the band is at this moment, before the lines meet. `stop` is their place in it.
export function comingAt(comes, stop, late, time) {
  const left = Math.max(0, IMPACT + late - time);
  if (comes === "arrows") {
    const [stopped, running] = [2.5, 4.7];
    const away = time < stopped ? 3.9 + (stopped - time) * 3.5 : 3.9;
    return time < running + late
      ? { u: stop + away, moves: time < stopped, waits: time >= stopped }
      : { u: stop + 3.9 * Math.max(0, left / (IMPACT - running)), moves: left > 0 };
  }
  if (comes === "wall") {
    const [stopped, pushing] = [3.9, 5.1];
    const away = time < stopped ? 1.5 + (stopped - time) * 2.9 : 1.5;
    return time < pushing
      ? { u: stop + away, moves: time < stopped, waits: time >= stopped }
      : { u: stop + 1.5 * (left / (IMPACT + late - pushing)), moves: left > 0 };
  }
  return { u: stop + left * 3.1, moves: left > 0 };
}

// `posts` are the places by the walls where some of them will stand once the guard is beaten, and `places` are those on the
// roofs and in the streets with room for a fight.
export function planBattle({ seed, foe, posts: allPosts, places, blocked }) {
  const posts = [...allPosts];
  const chance = chances(seed);
  const pick = (list) => list[Math.floor(chance() * list.length)];
  const around = (size) => (chance() - 0.5) * 2 * size;
  const army = armyNow(foe);
  const ending = ENDINGS[seed % ENDINGS.length];
  const arrows = [];
  const dust = [];
  const loose = [];
  const sounds = [];
  const duels = [];

  // Each pair has ground of its own. The captain has the middle, and falls last.
  const middle = { u: 1.3, v: -0.5 };
  const spots = [
    [-0.55, -1.7],
    [1.05, -1.75],
    [2.6, -1.65],
    [-0.35, -0.45],
    [2.95, -0.5],
    [0.25, 0.65],
    [2.1, 0.65],
  ].map(([u, v]) => ({ u: u + around(0.15), v: v + around(0.1) }));
  const guards = Array.from({ length: GUARDS }, (_, i) => ({
    number: 200 + i,
    weapon: "spear",
    shield: "shield",
    gate: SEEN + 0.1 + i * 0.09,
    wall: { u: -0.02, v: ([3, 0, 1, 2, 4, 5, 6, 7][i] - 3.5) * 0.3 },
    front: true,
    spot: i ? spots[i - 1] : middle,
    falls: i ? 9.4 + ((i * 3) % 7) * 0.78 + chance() * 0.3 : OVER,
    duels: [],
  }));
  const last = guards
    .slice(1)
    .sort((one, other) => other.falls - one.falls)
    .slice(0, 3);
  if (ending === "backToBack") {
    [guards[0], ...last].forEach((guard, i) => {
      const angle = (i * Math.PI) / 2 + 0.4;
      guard.outwards = angle;
      guard.spot = { u: middle.u + Math.cos(angle) * 0.6, v: middle.v + Math.sin(angle) * 0.6 };
      guard.falls = OVER - [0, 0.5, 1.05, 1.7][i];
    });
  }

  const band = [];
  const join = (more) => {
    const weapon = pick(army.weapons);
    const man = {
      number: band.length,
      weapon,
      shield: chance() < army.shields ? "roundShield" : null,
      ...more,
    };
    man.blows = weapon === "spear" ? (army.spearBlows ?? army.blows) : army.blows;
    band.push(man);
    return man;
  };

  // Whom each of the guard fights. Some of them take one or two with them.
  const fight = (guard, man, from, to, guardWins) => {
    const duel = {
      guard,
      man,
      from,
      to,
      guardWins,
      spot: guard.spot,
      way: guard.outwards ?? chance() * 0.8 - 0.4,
      seed: Math.floor(chance() * 9973),
      turns: guard.outwards === undefined && !guard.levels,
      // Up on a roof each of them has something else under his feet.
      levels: guard.levels,
      // The first fight begins in the crush, where the lines meet, and they drive each other out of it.
      start: guard.duels.length || guard.levels ? null : { u: guard.wall.u + APART, v: guard.wall.v },
    };
    if (guard.levels) {
      duel.way = 0;
    }
    duels.push(duel);
    guard.duels.push(duel);
    (man.duels ??= []).push(duel);
    return duel;
  };
  const shotEarly =
    army.comes === "arrows"
      ? guards
          .slice(1)
          .filter((guard) => !last.includes(guard))
          .slice(0, 4)
      : [];
  guards.forEach((guard, i) => {
    if (shotEarly.includes(guard)) {
      guard.dies = {
        at: 3.5 + shotEarly.indexOf(guard) * 0.42,
        kind: pick(["topples", "staggers", "folds"]),
        arrow: true,
      };
      return;
    }
    let from = IMPACT + 0.35;
    const wins = i ? (guard.falls > 12 ? 1 : 0) : 2;
    for (let k = 0; k < wins; k++) {
      const to = from + (guard.falls - from) * (i ? 0.52 : [0.34, 0.5][k]);
      const man = join({ doomed: true });
      fight(guard, man, from, to, true);
      man.dies = { at: to, kind: pick(GUARD.deaths) };
      from = to + 0.45;
    }
    const man = join({ post: posts.shift() });
    if (ending === "rout" && last.includes(guard)) {
      guard.breaks = OVER - 2.9 + last.indexOf(guard) * 0.16;
      guard.falls = guard.breaks + 0.95 + last.indexOf(guard) * 0.36;
      fight(guard, man, from, guard.breaks, false);
      man.chases = guard;
      guard.dies = { at: guard.falls, kind: pick(["tumbles", "somersaults"]), running: true };
    } else {
      fight(guard, man, from, guard.falls, false);
      guard.dies = { at: guard.falls, kind: pick(army.deaths) };
    }
  });
  // Meanwhile others go over the wall and meet the rest of the guard on the roofs and in the streets.
  const up = (places ?? []).slice(0, posts.length - 3).map((place, i) => ({
    number: 212 + i,
    weapon: "spear",
    shield: "shield",
    spot: { u: place.u, v: place.v },
    levels: place.levels,
    comesUp: SEEN + 0.5 + i * 0.23,
    duels: [],
  }));
  up.forEach((guard, i) => {
    // How long it takes them to get there depends on how far it is.
    const first = IMPACT + 2 + Math.max(0, 1.6 - guard.spot.u) * 0.42 + i * 0.13;
    const falls = Math.min(OVER - 1.5, first + 3.4 + ((i * 5) % 8) * 0.5);
    let from = first;
    if (i % 3 === 1) {
      const man = join({ doomed: true, stop: { u: 1.5, v: -1 + i * 0.25 } });
      const to = first + 1.9;
      fight(guard, man, first, to, true);
      man.dies = { at: to, kind: pick(HIGH_DEATHS) };
      from = to + 0.6;
    }
    const near = from === first ? { stop: { u: 1.2 + (i % 2) * 0.45, v: (i - 3.5) * 0.3 } } : {};
    const man = join({ post: posts.shift(), ...near });
    const ends = Math.max(from + 1.6, falls);
    fight(guard, man, from, ends, false);
    guard.falls = ends;
    guard.dies = { at: ends, kind: pick(HIGH_DEATHS) };
  });
  for (let i = 0; posts.length; i++) {
    join({ post: posts.shift(), rushes: true, goesAt: OVER - 5 + i * 0.22 });
  }
  // The archers behind the guard get some of them on the way in.
  const shotDown = army.comes === "wall" ? 2 : army.comes === "charge" ? 7 : 5;
  for (let i = 0; i < shotDown; i++) {
    const at = army.comes === "charge" ? 2.9 + i * 0.36 : 4.75 + i * 0.13;
    join({
      doomed: true,
      dies: { at, kind: pick(["tumbles", "somersaults", "tumbles", "topples"]), arrow: true, coming: true },
    });
  }

  // Their places in the band: those who fight first are in front.
  const inOrder = band
    .map((man) => ({
      man,
      rank: man.dies?.coming
        ? 8 + chance() * 12
        : man.duels
          ? man.duels[0].from + chance()
          : 9 + chance() * 9,
    }))
    .sort((one, other) => one.rank - other.rank);
  inOrder.forEach(({ man }, i) => {
    const row = Math.floor(i / IN_A_ROW);
    const close = army.comes === "wall" ? 0.7 : 1;
    man.row = row;
    const [first] = man.duels ?? [];
    if (first?.start) {
      man.stop = placesInDuel(first, first.from).man;
    } else {
      const place = { u: 1.1 + row * 0.46 * close + around(0.06), v: ((i % IN_A_ROW) - 3) * 0.36 * close };
      man.stop ??= man.dies?.coming ? place : { u: WAITING + (i % 3) * 0.42, v: ((i % 5) - 2.6) * 0.42 };
    }
    man.late = (man.duels?.[0]?.start ? 0 : 0.2) + chance() * 0.08;
    man.leaps = army.comes === "charge" && !!man.duels?.[0]?.start && chance() < 0.7;
    man.shoots = army.comes === "arrows" && row < 3;
  });
  for (const duel of duels.filter(({ levels }) => levels)) {
    duel.path = overTheWall(duel.man.stop, duel);
    duel.leaves = duel.from - timeOver(duel.path);
  }
  const pole = inOrder.find(({ man }) => man.rushes)?.man;
  if (pole) {
    pole.weapon = "warPole";
  }
  band
    .filter((man) => man.rushes && man !== pole)
    .forEach((man, i) => {
      if (i % 2) {
        man.weapon = "torch";
      }
    });

  // Arrows, from both sides.
  const shoot = (at, from, to, hits) =>
    arrows.push({ at, from, to, takes: 0.42 + Math.hypot(to.u - from.u, to.v - from.v) * 0.055, hits });
  const archers = Array.from({ length: ARCHERS }, (_, i) => ({
    number: 230 + i,
    at: { u: -1.05 - (i % 2) * 0.28, v: (i - 2) * 0.46 },
    gate: SEEN + 0.05 + i * 0.12,
  }));
  band
    .filter((man) => man.dies?.arrow)
    .forEach((man, i) => {
      const flight = 0.62;
      const { u } = comingAt(army.comes, man.stop.u, man.late, man.dies.at);
      shoot(man.dies.at - flight, archers[i % ARCHERS].at, { u, v: man.stop.v, up: 0.5 }, true);
      arrows.at(-1).takes = flight;
    });
  for (let i = 0; i < 16; i++) {
    shoot(2.35 + i * 0.17, archers[i % ARCHERS].at, { u: 2 + chance() * 4.5, v: around(1.5), up: 0.02 });
  }
  if (army.comes === "arrows") {
    const shooters = band.filter((man) => man.shoots);
    for (let i = 0; i < 44; i++) {
      const man = shooters[i % shooters.length];
      const from = { u: man.stop.u + 3.9, v: man.stop.v };
      shoot(2.95 + Math.floor(i / shooters.length) * 0.8 + chance() * 0.2, from, {
        u: -1.3 + chance() * 1.9,
        v: around(1.3),
        up: 0.02,
      });
    }
    shotEarly.forEach((guard, i) => {
      const { stop } = shooters[i * 2];
      shoot(guard.dies.at - 0.6, { u: stop.u + 3.9, v: stop.v }, { ...guard.wall, up: 0.5 }, true);
      arrows.at(-1).takes = 0.6;
    });
  }

  // Where everybody who dies ends up, what they let go of, and the dust they raise.
  const markDeath = (one, from, towards, things) => {
    const { at, kind } = one.dies;
    Object.assign(one.dies, { from, towards });
    const end = fallAt(kind, 9);
    const hit = { u: from.u - Math.cos(towards) * end.back, v: from.v - Math.sin(towards) * end.back };
    dust.push({ at: at + landsAfter(kind), ...hit, size: 1.5 }, { at, ...from, size: 0.8 });
    sounds.push({ at, name: "clash" });
    things.filter(Boolean).forEach((name, i) => {
      const angle = towards + Math.PI + around(1.4);
      const far = 0.35 + chance() * 0.5;
      loose.push({
        at: at + 0.06,
        name,
        from,
        to: { u: from.u + Math.cos(angle) * far, v: from.v + Math.sin(angle) * far },
        turn: chance() * 6.28,
        spin: 5 + chance() * 9,
        high: 0.35 + i * 0.25,
      });
    });
  };
  // Up there somebody is knocked off the front of the city if that's close enough, or else he stays where he drops.
  const markFall = (duel, loser) => {
    const { levels, guardWins, to } = duel;
    const { guard, man } = placesInDuel(duel, to);
    const from = guardWins ? { ...man, y: levels[1] } : { ...guard, y: levels[0] };
    const open = !blocked?.(from);
    const towards = guardWins ? Math.PI : 0;
    Object.assign(loser.dies, { from, towards, up: true });
    sounds.push({ at: to, name: "clash" });
    if (from.v > -1.75 && from.y > 0.35 && open) {
      const land = { u: from.u + around(0.25), v: -0.5 + chance() * 0.25 };
      Object.assign(loser.dies, { kind: "thrown", land });
      dust.push({ at: to + 0.75, ...land, size: 1.6 });
    } else {
      dust.push({ at: to + landsAfter(loser.dies.kind), ...from, size: 0.7 });
    }
  };
  for (const duel of duels) {
    const loser = duel.guardWins ? duel.man : duel.guard;
    if (duel.levels) {
      markFall(duel, loser);
    } else if (!loser.dies?.running) {
      const { guard, man } = placesInDuel(duel, duel.to);
      const [from, other] = duel.guardWins ? [man, guard] : [guard, man];
      markDeath(loser, from, Math.atan2(other.v - from.v, other.u - from.u), [loser.weapon, loser.shield]);
    }
    for (let at = duel.to - BEAT; at > duel.from; at -= BEAT) {
      dust.push({ at, ...placesInDuel(duel, at).middle, size: 0.4 });
      sounds.push({ at, name: "clash" });
    }
  }
  for (const man of band.filter(({ dies }) => dies?.coming)) {
    const { u } = comingAt(army.comes, man.stop.u, man.late, man.dies.at);
    markDeath(man, { u, v: man.stop.v }, man.dies.kind === "topples" ? Math.PI : Math.PI, [
      man.weapon,
      man.shield,
    ]);
  }
  for (const guard of shotEarly) {
    markDeath(guard, guard.wall, 0, [guard.weapon, guard.shield]);
  }
  for (const guard of guards.filter(({ breaks }) => breaks)) {
    const { guard: from } = placesInDuel(guard.duels.at(-1), guard.breaks);
    guard.flees = from;
    const gone = (guard.falls - guard.breaks) * 2.5;
    // They run for the gate, with their backs to whoever comes after them.
    const angle = Math.atan2(-0.6 - from.v, -2.9 - from.u);
    guard.fleeing = angle;
    markDeath(guard, { u: from.u + Math.cos(angle) * gone, v: from.v + Math.sin(angle) * gone }, angle, []);
    loose.push(
      ...[guard.weapon, guard.shield].map((name, i) => ({
        at: guard.breaks + i * 0.1,
        name,
        from,
        to: { u: from.u + around(0.3), v: from.v + around(0.3) },
        turn: chance() * 6,
        spin: 4,
        high: 0.2,
      })),
    );
  }
  for (let i = 0; i < 9; i++) {
    dust.push({ at: IMPACT + chance() * 0.25, u: 0.2 + chance() * 0.6, v: (i - 4) * 0.28, size: 1.7 });
  }
  // The fights worth going close to: one up in the city and one on the ground, each with a while left to watch.
  const worthIt = (moment, list) => {
    const going = list.filter(({ from, to }) => from < moment + 0.5 && to > moment + 1.2);
    const [{ spot, levels } = {}] = going.sort((one, other) => one.to - other.to);
    return spot && { at: moment, spot, levels };
  };
  const high = duels.filter(({ levels }) => levels && Math.max(...levels) > 0.35);
  const close = [
    worthIt(IMPACT + 3.7, high),
    worthIt(
      IMPACT + 6,
      duels.filter(({ levels }) => !levels),
    ),
  ];
  return {
    army,
    ending,
    guards: [...guards, ...up],
    archers,
    band,
    duels,
    arrows,
    dust,
    loose,
    sounds,
    close: close.filter(Boolean),
  };
}

// Where the two stand at this moment. They go slowly round each other, whoever strikes steps in, and whoever is struck
// at gives way. In a grapple they are chest to chest.
export function placesInDuel(duel, time) {
  const { spot, way, seed, from, turns, start } = duel;
  const spread = start ? easing((time - from) / SPREADS) : 1;
  const wander = turns ? 0.13 : 0.03;
  const middle = {
    u:
      (start ? start.u + (spot.u - start.u) * spread : spot.u) +
      Math.sin(time * 0.9 + seed) * wander * spread,
    v:
      (start ? start.v + (spot.v - start.v) * spread : spot.v) +
      Math.cos(time * 0.7 + seed) * wander * spread,
  };
  const { share, guardStrikes, attack } = exchangeAt(duel, time);
  const round = turns ? Math.sin((time - from) * 1.1 + (seed % 7)) * 0.6 : Math.sin(time * 1.7 + seed) * 0.08;
  const held = attack === "grapple" ? Math.sin(Math.PI * clampShare((share - 0.12) / 0.8)) ** 0.5 : 0;
  const angle = (way + round) * spread + (turns ? held * Math.sin(share * 5) * 0.5 : 0);
  const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
  const steps = attack === "grapple" ? 0 : Math.sin(clampShare((share - 0.25) / 0.6) * Math.PI) * 0.12;
  const pushed =
    attack === "ram" ? Math.sin(clampShare((share - 0.42) / 0.58) * Math.PI) * 0.16 : steps * 0.45;
  const near = APART - held * 0.13;
  // Towards the other one is a smaller distance from the middle.
  const guardAt = near + (guardStrikes ? -steps : pushed);
  const manAt = near + (guardStrikes ? pushed : -steps);
  return {
    guard: { u: middle.u - cos * guardAt, v: middle.v - sin * guardAt },
    man: { u: middle.u + cos * manAt, v: middle.v + sin * manAt },
    middle,
    angle,
  };
}

const clampShare = (share) => Math.min(1, Math.max(0, share));
const easing = (share) => clampShare(share) ** 2 * (3 - 2 * clampShare(share));

// Which blow it is, counted back from the last one, and how far it has come. The winner strikes the last.
export function beatAt({ to }, time) {
  const beats = (time - to) / BEAT + LANDS;
  const beat = Math.floor(beats);
  return { beat, share: beats - beat, winnerStrikes: beat % 2 === 0 };
}

// Every blow has its own answer, so that what one of them does fits what the other one does.
const ANSWERED = {
  overhead: ["raises", "leansBack"],
  sweep: ["duck", "leansBack"],
  stab: ["aside", "aside", "leansBack"],
  ram: ["givesWay"],
  grapple: ["grapple"],
};
export function exchangeAt(duel, time) {
  const { beat, share, winnerStrikes } = beatAt(duel, time);
  const guardStrikes = winnerStrikes === duel.guardWins;
  const blows = guardStrikes ? GUARD.blows : duel.man.blows;
  const number = Math.abs((duel.seed + beat * 31) % 97);
  // Once in a while they get hold of each other, but never for the last blow.
  const attack = beat < 0 && number % 4 === 1 ? "grapple" : blows[number % blows.length];
  const answers = ANSWERED[attack];
  return { beat, share, guardStrikes, attack, answer: beat ? answers[number % answers.length] : "givesWay" };
}

// From where he stands, over the wall at the side of the city, and from roof to roof to the man he is after.
// `roof` gives the height there, and nothing outside the walls.
const SIDE_WALL = -1.15;
function overTheWall(from, duel) {
  const to = placesInDuel(duel, duel.from).man;
  const wallAt = Math.min(-1.15, Math.max(-2.8, to.v));
  const points = [from, { u: SIDE_WALL + 0.45, v: wallAt }, { u: SIDE_WALL, v: wallAt, onTop: true }];
  const steps = Math.max(0, Math.ceil((SIDE_WALL - to.u) / 0.62) - 1);
  for (let i = 1; i <= steps; i++) {
    const share = i / (steps + 1);
    points.push({
      u: SIDE_WALL + (to.u - SIDE_WALL) * share,
      v: wallAt + (to.v - wallAt) * share,
      onTop: true,
    });
  }
  points.push({ ...to, y: duel.levels[1] });
  return points;
}
const lengthOf = (one, other) => Math.hypot(other.u - one.u, other.v - one.v);
// How long somebody takes to run and jump along these places.
export const stepTakes = (one, other) =>
  one.onTop || other.onTop || other.y !== undefined || one.y !== undefined
    ? Math.max(HOP, lengthOf(one, other) / 2.4)
    : lengthOf(one, other) / 2.9;
const timeOver = (points) => points.slice(1).reduce((sum, point, i) => sum + stepTakes(points[i], point), 0);
