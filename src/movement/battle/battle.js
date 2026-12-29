// Draws the battle outside a city that battle-plan.js has worked out, as it stands at one moment.
import { Object3D } from "three";
import { putThing } from "../../art/river-life-models.js";
import { clamp, lerp } from "../../lib/maths.js";
import { farFromStreams } from "../../map/waters.js";
import { unevenness } from "../../map/land-spots.js";
import { hairOf, PERSON_SIZE } from "../people.js";
import { OVER } from "../raid-clock.js";
import { standingHeight } from "../river-people.js";
import { dressedAs, drawPerson, drawThing } from "../skeleton.js";
import { beatAt, comingAt, IMPACT, placesInDuel } from "./battle-plan.js";
import {
  answer,
  beatsShield,
  blow,
  charging,
  cheers,
  fallAt,
  fallPose,
  LANDS,
  onGuard,
  running,
  shooting,
} from "./fight-poses.js";

const SIZE = PERSON_SIZE * 0.9;
const STRIDE = 0.08;
const RUNNING = 2.9;
const KNEES = 0.11;
const ANSWERS = ["block", "duck", "block", "givesWay"];
const SINKS = 3; // how many seconds the dead take to go, long after it's over

const stamp = new Object3D();
stamp.rotation.order = "YXZ";
const holder = new Object3D();
holder.rotation.order = "YXZ";

// The floor the battle was planned on, laid out in front of this city.
export const floorOf = (side, x, z) => ({
  side,
  x,
  z,
  at: ({ u, v }) => [x + side * u, z + v],
  from: ({ x: placeX, z: placeZ }) => ({ u: (placeX - x) * side, v: placeZ - z }),
  turn: (angle) => Math.atan2(Math.cos(angle) * side, Math.sin(angle)),
});

function drawBody(floor, spot, angle, pose, number, body = {}, sunk = 0) {
  const { back = 0, up = 0, turn = 0, pitch = 0, sway = 0, drop = 0 } = body;
  const [x, z] = floor.at({ u: spot.u - Math.cos(angle) * back, v: spot.v - Math.sin(angle) * back });
  const lies = Math.min(1, Math.abs(Math.sin(pitch)));
  // Whoever goes through a ditch or an arm of the river is in it to the knees.
  const wades = farFromStreams(x, z) > 0 ? 0 : KNEES * (1 - lies);
  stamp.position.set(x, standingHeight(x, z) + up + lies * 0.055 - wades - drop * 0.02 - sunk, z);
  stamp.rotation.set(pitch, floor.turn(angle) + turn, sway);
  stamp.scale.setScalar(SIZE * (0.95 + unevenness(number, 1) * 0.1));
  stamp.updateMatrix();
  drawPerson(stamp.matrix, pose, hairOf(number));
}

function drawDead(floor, { dies, number }, time) {
  const since = time - dies.at;
  const sunk = clamp((time - OVER - 16) / SINKS, 0, 1) * 0.25;
  if (sunk < 0.25) {
    drawBody(
      floor,
      dies.from,
      dies.towards,
      fallPose(dies.kind, since),
      9000 + number,
      fallAt(dies.kind, since),
      sunk,
    );
  }
}

// Runs from one place to the next. Gives null once they're there.
function onTheWay(points, gone) {
  let left = gone;
  for (let i = 1; i < points.length; i++) {
    const [from, to] = [points[i - 1], points[i]];
    const length = Math.hypot(to.u - from.u, to.v - from.v);
    if (left < length) {
      const share = left / length;
      return {
        spot: { u: lerp(from.u, to.u, share), v: lerp(from.v, to.v, share) },
        angle: Math.atan2(to.v - from.v, to.u - from.u),
      };
    }
    left -= length;
  }
  return null;
}

function drawDuellist(floor, duel, time, one, isGuard) {
  const places = placesInDuel(duel, time);
  const spot = isGuard ? places.guard : places.man;
  const angle = places.angle + (isGuard ? 0 : Math.PI);
  const { beat, share, winnerStrikes } = beatAt(duel, time);
  const strikes = winnerStrikes === (duel.guardWins === isGuard);
  const number = Math.abs(Math.floor(duel.seed * 7) + beat * 5);
  const blows = isGuard ? ["stab", "ram", "stab"] : one.blows;
  // The last blow goes through whatever is held up against it.
  const pose = strikes
    ? blow(blows[number % blows.length], share, one.weapon, one.shield)
    : answer(beat === 0 ? "givesWay" : ANSWERS[number % ANSWERS.length], share, one.weapon, one.shield);
  drawBody(floor, spot, angle, pose, 9000 + one.number);
}

function drawGuard(floor, gate, one, time, comes) {
  const number = 9000 + one.number;
  const comesOut = onTheWay([gate, { u: -1.4, v: one.wall.v * 0.5 }, one.wall], (time - one.gate) * RUNNING);
  if (time < one.gate) {
    return;
  }
  if (one.dies && time >= one.dies.at) {
    drawDead(floor, one, time);
    return;
  }
  if (comesOut) {
    drawBody(
      floor,
      comesOut.spot,
      comesOut.angle,
      charging(((time - one.gate) * RUNNING) / STRIDE, "spear", "shield", false),
      number,
    );
    return;
  }
  const [first] = one.duels;
  if (!first || time < IMPACT) {
    // Shoulder to shoulder, low behind the shields, and under them while the arrows come.
    const underArrows = comes === "arrows" && time > 3 && time < 5;
    const pose = onGuard(
      time * 0.6 + one.number,
      "spear",
      "shield",
      underArrows ? "block" : one.front ? "low" : "ready",
    );
    drawBody(floor, one.wall, 0, pose, number);
    return;
  }
  const from = placesInDuel(first, first.from).guard;
  if (time < first.from) {
    // Thrown back by the weight of them.
    const share = (time - IMPACT) / (first.from - IMPACT);
    const spot = { u: lerp(one.wall.u, from.u, share), v: lerp(one.wall.v, from.v, share) };
    drawBody(floor, spot, 0, answer("givesWay", 0.3 + share * 0.5, "spear", "shield"), number, {
      sway: Math.sin(share * 9) * 0.12,
    });
    return;
  }
  if (one.breaks && time >= one.breaks) {
    const gone = (time - one.breaks) * 2.5;
    const spot = {
      u: one.flees.u + Math.cos(one.fleeing) * gone,
      v: one.flees.v + Math.sin(one.fleeing) * gone,
    };
    drawBody(floor, spot, one.fleeing, running(gone / STRIDE, 0), number);
    return;
  }
  const next = one.duels.findIndex(({ to }) => time < to);
  const duel = one.duels[next];
  if (time >= duel.from) {
    drawDuellist(floor, duel, time, one, true);
    return;
  }
  // Turns from the one who is down to the one who comes next.
  const before = one.duels[next - 1];
  const [here, there] = [placesInDuel(before, before.to), placesInDuel(duel, duel.from)];
  const share = clamp((time - before.to) / (duel.from - before.to), 0, 1);
  const spot = { u: lerp(here.guard.u, there.guard.u, share), v: lerp(here.guard.v, there.guard.v, share) };
  const pose =
    share < 0.5 ? blow("stab", LANDS + share, "spear", "shield") : onGuard(time, "spear", "shield");
  drawBody(floor, spot, lerp(here.angle, there.angle, share), pose, number);
}

function drawArcher(floor, gate, one, time) {
  const number = 9000 + one.number;
  if (time < one.gate) {
    return;
  }
  const arrives = onTheWay([gate, { u: -1.6, v: one.at.v * 0.6 }, one.at], (time - one.gate) * RUNNING);
  const leaves = IMPACT + 0.5 + (one.number % 5) * 0.14;
  if (arrives) {
    drawBody(
      floor,
      arrives.spot,
      arrives.angle,
      charging(((time - one.gate) * RUNNING) / STRIDE, "bow", null),
      number,
    );
  } else if (time < leaves) {
    drawBody(floor, one.at, 0, shooting((((time * 1.15 + one.number * 0.31) % 1) + 1) % 1), number);
  } else {
    const gone = (time - leaves) * 2.6;
    const goes = onTheWay([one.at, { u: -3.2, v: 0.2 }, { u: -22, v: 0.4 }], gone);
    if (goes) {
      drawBody(
        floor,
        goes.spot,
        goes.angle,
        running(gone / STRIDE, Math.sin(time * 3 + one.number) > 0.6 ? 1 : 0),
        number,
      );
    }
  }
}

function drawAttacker(floor, one, time, comes, bankAt, atWork) {
  const number = 9000 + one.number;
  if (one.dies && time >= one.dies.at) {
    drawDead(floor, one, time);
    return;
  }
  const arrives = IMPACT + one.late;
  const holdsHigh = one.weapon !== "spear";
  if (time < arrives) {
    const { u, moves, waits } = comingAt(comes, one.stop.u, one.late, time);
    const spot = { u, v: one.stop.v + bankAt(u) };
    if (moves) {
      const shieldUp = comes === "wall";
      const leap = one.leaps ? clamp((time - arrives + 0.42) / 0.42, 0, 1) : 0;
      const pose = leap
        ? blow("overhead", leap * 0.42, one.weapon, one.shield)
        : charging((-u + one.number) / STRIDE, one.weapon, one.shield, !shieldUp && holdsHigh);
      drawBody(floor, spot, Math.PI, pose, number, { up: 0.5 * 4 * leap * (1 - leap) });
    } else if (waits && one.shoots) {
      drawBody(
        floor,
        spot,
        Math.PI,
        shooting(((((time - 2.4) / 0.8 + one.number * 0.03) % 1) + 1) % 1, one.row === 0),
        number,
      );
    } else {
      const pose =
        comes === "wall"
          ? beatsShield(time + one.row * 0.05, one.weapon, one.shield)
          : cheers(time + one.number, one.weapon, one.shield);
      drawBody(floor, spot, Math.PI, pose, number);
    }
    return;
  }
  const duels = one.duels ?? [];
  let from = one.stop;
  let since = arrives;
  for (const duel of duels) {
    const start = placesInDuel(duel, duel.from).man;
    const runsAt = duel.from - Math.max(0.2, Math.hypot(start.u - from.u, start.v - from.v) / RUNNING);
    if (time < duel.from) {
      if (time < runsAt) {
        // Waits for his turn at a man who is still fighting somebody else.
        drawBody(
          floor,
          from,
          Math.atan2(duel.spot.v - from.v, duel.spot.u - from.u),
          onGuard(time + one.number, one.weapon, one.shield),
          number,
        );
      } else {
        const share = clamp((time - runsAt) / (duel.from - runsAt), 0, 1);
        const spot = { u: lerp(from.u, start.u, share), v: lerp(from.v, start.v, share) };
        drawBody(
          floor,
          spot,
          Math.atan2(start.v - from.v, start.u - from.u),
          charging((time * RUNNING) / STRIDE, one.weapon, one.shield, holdsHigh),
          number,
        );
      }
      return;
    }
    const finishes = duel.to + (one.chases ? 0 : 0.5);
    if (time < finishes) {
      drawDuellist(floor, duel, time, one, false);
      return;
    }
    from = placesInDuel(duel, finishes).man;
    since = finishes;
  }
  if (one.chases) {
    // After the man who ran, and he doesn't get far.
    const { fleeing, flees, breaks, falls } = one.chases;
    const caught = {
      u: flees.u + Math.cos(fleeing) * ((falls - breaks) * 2.5 - 0.62),
      v: flees.v + Math.sin(fleeing) * ((falls - breaks) * 2.5 - 0.62),
    };
    if (time < falls + 0.5) {
      const share = clamp((time - since) / (falls - since), 0, 1);
      const spot = { u: lerp(from.u, caught.u, share), v: lerp(from.v, caught.v, share) };
      const striking = (time - falls) / 0.92 + 0.46;
      const pose =
        striking > 0.1
          ? blow(one.blows[0], clamp(striking, 0, 1), one.weapon, one.shield)
          : charging((time * 3.4) / STRIDE, one.weapon, one.shield, holdsHigh);
      drawBody(floor, spot, fleeing, pose, number);
      return;
    }
    from = caught;
    since = falls + 0.5;
  }
  if (!one.rushes && time < since + 0.8) {
    drawBody(floor, from, one.number, cheers(time, one.weapon, one.shield), number);
    return;
  }
  atWork(one, from, one.rushes ? since : since + 0.8);
}

function drawArrow(floor, { at, from, to, takes, hits }, time) {
  const share = (time - at) / takes;
  if (share < 0 || (hits && share > 1) || time > OVER + 16) {
    return;
  }
  const flown = Math.min(1, share);
  const high = 0.25 + takes * 1.1;
  const [x, z] = floor.at({ u: lerp(from.u, to.u, flown), v: lerp(from.v, to.v, flown) });
  const y = lerp(0.72, to.up, flown) + high * 4 * flown * (1 - flown) * 0.5;
  const [dx, dz] = [(to.u - from.u) * floor.side, to.v - from.v];
  const climbs = to.up - 0.72 + high * 2 * (1 - 2 * Math.min(flown, 0.97));
  flying.name = "arrow";
  flying.direction.set(dx, climbs, dz);
  putLoose(x, standingHeight(x, z) + y, z);
}

const flying = { name: "", at: holder.position.clone(), direction: holder.position.clone() };
function putLoose(x, y, z) {
  holder.position.set(x, y, z);
  holder.rotation.set(0, 0, 0);
  holder.scale.setScalar(SIZE);
  holder.updateMatrix();
  drawThing(holder.matrix, flying);
}

// A spear or a shield that somebody has let go of turns through the air and stays where it lands.
function drawLoose(floor, { at, name, from, to, turn, spin, high }, time) {
  const share = clamp((time - at) / 0.55, 0, 1);
  if (time < at || time > OVER + 18) {
    return;
  }
  const [x, z] = floor.at({ u: lerp(from.u, to.u, share), v: lerp(from.v, to.v, share) });
  const flat = name === "shield" || name === "roundShield";
  const angle = turn + (1 - share) * spin;
  const tilt = (1 - share) * spin * 0.7;
  flying.name = name;
  if (flat) {
    // A shield comes down on its back.
    holder.position.set(
      x,
      standingHeight(x, z) + 0.03 + high * 4 * share * (1 - share) + (1 - share) * 0.45,
      z,
    );
    holder.rotation.set(-Math.PI / 2 + tilt, angle, 0);
    holder.scale.setScalar(SIZE);
    holder.updateMatrix();
    flying.direction.set(0, 1, 0);
    drawThing(holder.matrix, flying);
    return;
  }
  flying.direction.set(Math.cos(angle), Math.sin(tilt) * (1 - share) + 0.02, Math.sin(angle));
  putLoose(x, standingHeight(x, z) + 0.03 + high * 4 * share * (1 - share) + (1 - share) * 0.45, z);
}

// Dust that swells and thins out where somebody falls or a blow lands.
export function drawDust(x, z, age, size, number) {
  const share = age / (0.7 + size * 0.35);
  if (share <= 0 || share >= 1) {
    return;
  }
  const puffs = size > 1 ? 6 : 3;
  for (let i = 0; i < puffs; i++) {
    const angle = i * 2.4 + number;
    const far = (0.1 + (1 - (1 - share) ** 2) * 0.5) * size * (0.6 + (i % 3) * 0.3);
    const [puffX, puffZ] = [x + Math.cos(angle) * far, z + Math.sin(angle) * far * 0.8];
    const swell = (1 + share * 2.6) * size * (share > 0.55 ? (1 - share) / 0.45 : 1);
    putThing("smoke", puffX, standingHeight(puffX, puffZ) + 0.08 + share * 0.3 * size, puffZ, angle, swell);
  }
}

// `gate` is where the guard comes out, `bankAt` how far the bank has turned at a distance, and `atWork` draws somebody of the
// enemy once he's done with fighting.
export function drawBattle(plan, floor, gate, time, bankAt, atWork) {
  const { comes, costume } = plan.army;
  dressedAs(costume, () => {
    for (const one of plan.band) {
      drawAttacker(floor, one, time, comes, bankAt, atWork);
    }
  });
  for (const one of plan.guards) {
    drawGuard(floor, gate, one, time, comes);
  }
  for (const one of plan.archers) {
    drawArcher(floor, gate, one, time);
  }
  plan.arrows.forEach((arrow) => drawArrow(floor, arrow, time));
  plan.loose.forEach((thing) => drawLoose(floor, thing, time));
  plan.dust.forEach(({ at, u, v, size }, i) => drawDust(...floor.at({ u, v }), time - at, size, i));
  // The ground smokes under them as they come.
  if (time < IMPACT + 0.4) {
    for (let i = 0; i < 26; i++) {
      const age = (time * 1.4 + i * 0.381) % 1;
      const born = time - age / 1.4;
      const one = plan.band[(i * 7) % plan.band.length];
      const { u, moves } = comingAt(comes, one.stop.u, one.late, born);
      if (moves && born > 0 && !(one.dies && born > one.dies.at)) {
        drawDust(...floor.at({ u: u + 0.15, v: one.stop.v + bankAt(u) }), age * 0.9, 0.75, i);
      }
    }
  }
}
