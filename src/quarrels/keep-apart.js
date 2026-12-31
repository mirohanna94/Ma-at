// Nobody goes through anybody. A scene says where everybody goes, and here they give way to each other: whoever would brush
// through somebody steps a little aside, for as long as it takes, and both of them do half of it.
import { clamp, lerp } from "../lib/maths.js";

const WIDE = 0.165; // from the middle of a body to the outside of an arm
const DEEP = 0.09; // and to the front of the chest
const LEANS = 0.16; // how far a chest goes forward when a back bends
const KNEES = 0.5; // how much further the knees of somebody reach who crouches or sits
const STRIDES = 0.3;
const SOFT = 0.32; // seconds before and after, in which they step aside and come back
const ROUNDS = 8;
const JOINED = 0.5; // two moments closer than this are one meeting

// How far a body reaches from its middle, towards [dx, dz].
function reach({ turn, hip, stance }, dx, dz, scale) {
  const [sin, cos] = [Math.sin(turn), Math.cos(turn)];
  const low = clamp(0.35 - hip[1], 0, 0.3);
  const deep = DEEP + low * KNEES + Math.max(...stance.map(Math.abs)) * STRIDES;
  return scale * Math.hypot(WIDE * (dx * cos - dz * sin), deep * (dx * sin + dz * cos));
}
const middleOf = ({ x, z, turn, hip, bend }, scale) => {
  const forward = (hip[0] + LEANS * Math.sin(clamp(bend, -0.6, 1.2)) * 0.5) * scale;
  return [x + Math.sin(turn) * forward, z + Math.cos(turn) * forward];
};

/** `moments` has a list for each actor, `step` seconds apart. Gives how far each of them steps aside, as [x, z, x, z, ...]. */
export function keepApart(actors, moments, step) {
  const names = Object.keys(actors);
  const many = moments[names[0]].length;
  const shifts = Object.fromEntries(names.map((name) => [name, new Float32Array(many * 2)]));
  const middles = Object.fromEntries(
    names.map((name) => [name, moments[name].map((moment) => middleOf(moment, actors[name].scale))]),
  );
  const soft = Math.round(SOFT / step);
  const joined = Math.round(JOINED / step);

  function meeting(one, other, from, to) {
    const between = (i) => {
      const [a, b] = [middles[one][i], middles[other][i]];
      return [
        a[0] + shifts[one][i * 2] - b[0] - shifts[other][i * 2],
        a[1] + shifts[one][i * 2 + 1] - b[1] - shifts[other][i * 2 + 1],
      ];
    };
    // They give way to the side on which they pass each other.
    let closest = from;
    for (let i = from; i <= to; i++) {
      if (Math.hypot(...between(i)) < Math.hypot(...between(closest))) {
        closest = i;
      }
    }
    let [nx, nz] = between(closest);
    let long = Math.hypot(nx, nz);
    if (long < 0.02) {
      const [before, after] = [between(Math.max(0, from - 5)), between(Math.min(many - 1, to + 5))];
      [nx, nz] = [before[1] - after[1], after[0] - before[0]];
      long = Math.hypot(nx, nz) || 1;
    }
    [nx, nz] = [nx / long, nz / long];
    const needs = new Float32Array(to - from + 1);
    for (let i = from; i <= to; i++) {
      const [px, pz] = between(i);
      const far = Math.hypot(px, pz) || 1e-6;
      const [dx, dz] = [px / far, pz / far];
      const least =
        reach(moments[one][i], dx, dz, actors[one].scale) +
        reach(moments[other][i], dx, dz, actors[other].scale);
      if (far < least) {
        const along = px * nx + pz * nz;
        const aside = far * far - along * along;
        needs[i - from] = Math.max(0, Math.sqrt(Math.max(0, least * least - aside)) - along);
      }
    }
    // The most that is needed anywhere near, and then smoothly.
    const first = Math.max(0, from - 2 * soft);
    const last = Math.min(many - 1, to + 2 * soft);
    const most = [];
    for (let i = first - soft; i <= last + soft; i++) {
      let value = 0;
      for (let j = Math.max(from, i - soft); j <= Math.min(to, i + soft); j++) {
        value = Math.max(value, needs[j - from]);
      }
      most.push(value);
    }
    for (let i = first; i <= last; i++) {
      let [sum, weights] = [0, 0];
      for (let j = -soft; j <= soft; j++) {
        const weight = 1 + Math.cos((j / (soft + 1)) * Math.PI);
        sum += most[i - first + soft + j] * weight;
        weights += weight;
      }
      const half = (sum / weights) * 0.5;
      shifts[one][i * 2] += nx * half;
      shifts[one][i * 2 + 1] += nz * half;
      shifts[other][i * 2] -= nx * half;
      shifts[other][i * 2 + 1] -= nz * half;
    }
  }

  for (let round = 0; round < ROUNDS; round++) {
    let met = false;
    names.forEach((one, i) => {
      for (const other of names.slice(0, i)) {
        let from = -1;
        let to = -1;
        for (let k = 0; k <= many; k++) {
          let touches = false;
          if (k < many) {
            const [a, b] = [middles[one][k], middles[other][k]];
            const px = a[0] + shifts[one][k * 2] - b[0] - shifts[other][k * 2];
            const pz = a[1] + shifts[one][k * 2 + 1] - b[1] - shifts[other][k * 2 + 1];
            const far = Math.hypot(px, pz) || 1e-6;
            touches =
              far < 0.3 &&
              far + 0.003 <
                reach(moments[one][k], px / far, pz / far, actors[one].scale) +
                  reach(moments[other][k], px / far, pz / far, actors[other].scale);
          }
          if (touches) {
            from = from < 0 ? k : from;
            to = k;
          } else if (from >= 0 && (k === many || k - to > joined)) {
            meeting(one, other, from, to);
            met = true;
            from = -1;
          }
        }
      }
    });
    if (!met) {
      break;
    }
  }
  return shifts;
}

/** How far aside at one second, as [x, z]. */
export function asideAt(shift, second, step) {
  const at = clamp(second / step, 0, shift.length / 2 - 1.001);
  const first = Math.floor(at);
  return [0, 1].map((n) => lerp(shift[first * 2 + n], shift[first * 2 + 2 + n], at - first));
}
