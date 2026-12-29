// Who fights whom, when, and how it ends. All of it is worked out before the first blow, from one number, so that the
// same number always gives the same battle, and another gives another. battle.js draws it.
// Places are on a floor of their own: `u` is towards the enemy, and `v` is along the front of the city.
import { armyNow, GUARD } from "./armies.js";
import { fallAt, LANDS, landsAfter } from "./fight-poses.js";
import { OVER, SEEN } from "../raid-clock.js";

export const IMPACT = 5.6; // the two lines meet
const BEAT = 0.92; // from one blow to the next
const APART = 0.33; // how far each stands from the middle of their fight
const GUARDS = 12;
const ARCHERS = 5;
const IN_A_ROW = 7;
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

// `posts` are the places by the walls where some of them will stand once the guard is beaten.
export function planBattle({ seed, foe, posts: allPosts }) {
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

  // The places where they fight, three deep. The captain has the middle one, and falls last.
  const spots = [{ u: 0.5, v: 0 }];
  for (const v of [-1, 0, 1]) {
    for (const u of [-0.65, 0.5, 1.55, 2.6]) {
      if (u !== 0.5 || v) {
        spots.push({ u: u + around(0.16), v: v * 0.92 + around(0.12) });
      }
    }
  }
  const order = spots.slice(1).sort(() => chance() - 0.5);
  const guards = Array.from({ length: GUARDS }, (_, i) => ({
    number: 200 + i,
    weapon: "spear",
    shield: "shield",
    gate: SEEN + 0.1 + i * 0.09,
    wall: i < 8 ? { u: -0.02, v: (i - 3.5) * 0.3 } : { u: -0.42, v: (i - 9.5) * 0.62 },
    front: i < 8,
    spot: i ? order[i - 1] : spots[0],
    falls: i ? 7 + ((i * 5) % 11) * 0.42 + chance() * 0.2 : OVER,
    way: chance() * 6.28,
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
      guard.spot = { u: 0.5 + Math.cos(angle) * 0.62, v: Math.sin(angle) * 0.62 };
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
      way: guard.outwards ?? chance() * 0.9 - 0.45,
      seed: chance() * 99,
      turns: guard.outwards === undefined,
    };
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
    const wins = i ? (guard.falls > 9 ? 1 : 0) : 2;
    for (let k = 0; k < wins; k++) {
      const to = from + (guard.falls - from) * (i ? 0.52 : [0.34, 0.5][k]);
      const man = join({ doomed: true });
      fight(guard, man, from, to, true);
      man.dies = { at: to, kind: pick(GUARD.deaths) };
      from = to + 0.45;
    }
    const man = join({ post: posts.shift() });
    if (ending === "rout" && last.includes(guard)) {
      guard.breaks = 9.9 + last.indexOf(guard) * 0.16;
      guard.falls = guard.breaks + 0.95 + last.indexOf(guard) * 0.36;
      fight(guard, man, from, guard.breaks, false);
      man.chases = guard;
      guard.dies = { at: guard.falls, kind: pick(["tumbles", "somersaults"]), running: true };
    } else {
      fight(guard, man, from, guard.falls, false);
      guard.dies = { at: guard.falls, kind: pick(army.deaths) };
    }
  });
  while (posts.length) {
    join({ post: posts.shift(), rushes: true });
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
  const places = band
    .map((man) => ({
      man,
      rank: man.dies?.coming
        ? 8 + chance() * 12
        : man.duels
          ? man.duels[0].from + chance()
          : 9 + chance() * 9,
    }))
    .sort((one, other) => one.rank - other.rank);
  places.forEach(({ man }, i) => {
    const row = Math.floor(i / IN_A_ROW);
    const close = army.comes === "wall" ? 0.7 : 1;
    man.row = row;
    man.stop = {
      u: 0.5 + row * 0.46 * close + around(0.06),
      v: ((i % IN_A_ROW) - 3) * 0.36 * close + around(0.05),
    };
    man.late = row * 0.13 + chance() * 0.08;
    man.leaps = army.comes === "charge" && row === 0 && chance() < 0.7;
    man.shoots = army.comes === "arrows" && row < 3;
  });
  const pole = places.find(({ man }) => man.rushes)?.man;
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
  for (const duel of duels) {
    const loser = duel.guardWins ? duel.man : duel.guard;
    if (!loser.dies?.running) {
      const { guard, man } = placesInDuel(duel, duel.to);
      const [from, other] = duel.guardWins ? [man, guard] : [guard, man];
      markDeath(loser, from, Math.atan2(other.v - from.v, other.u - from.u), [loser.weapon, loser.shield]);
    }
    for (let at = duel.to - BEAT; at > duel.from; at -= BEAT) {
      dust.push({ at, ...duel.spot, size: 0.55 });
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
    const angle = Math.atan2(-0.8 - from.v, -2.9 - from.u);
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
  return { army, ending, guards, archers, band, duels, arrows, dust, loose, sounds };
}

// Where the two stand at this moment. They go slowly round each other, and whoever strikes steps in.
export function placesInDuel({ spot, way, seed, from, to, guardWins, turns }, time) {
  const angle =
    way + (turns ? Math.sin((time - from) * 1.1 + seed) * 0.55 : Math.sin(time * 1.7 + seed) * 0.12);
  const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
  const { share, winnerStrikes } = beatAt({ to }, time);
  const step = Math.max(0, Math.sin(Math.min(1, Math.max(0, (share - 0.25) / 0.6)) * Math.PI)) * 0.13;
  const push = winnerStrikes === guardWins ? step : -step; // towards the enemy when the guard strikes
  return {
    guard: { u: spot.u - cos * APART + cos * push, v: spot.v - sin * APART + sin * push },
    man: { u: spot.u + cos * APART + cos * push, v: spot.v + sin * APART + sin * push },
    angle,
  };
}

// Which blow it is, counted back from the last one, and how far it has come. The winner strikes the last.
export function beatAt({ to }, time) {
  const beats = (time - to) / BEAT + LANDS;
  const beat = Math.floor(beats);
  return { beat, share: beats - beat, winnerStrikes: beat % 2 === 0 };
}
