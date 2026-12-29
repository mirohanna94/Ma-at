// Where in a city two men have room to fight: up on the houses, on the wall, and in the street behind the gate.
// It is read off the city as it was built, so every city has its own places.
import { HALF_DEPTH, HALF_WIDTH } from "../../map/city-size.js";

const STEP = 0.07;
const LEFT = -HALF_WIDTH - 0.35;
const BACK = -HALF_DEPTH - 0.35;
const ACROSS = Math.ceil((-2 * LEFT) / STEP) + 1;
const DEEP = Math.ceil((-2 * BACK) / STEP) + 1;
const APART = 0.33; // from the middle of the fight to each of the two
const FOOT = 0.06;
const LEVEL = 0.17; // what a foot can stand on, and still be flat
const HIGHEST = 1.35;

// How high the city is at every place in it: whatever is on top there.
export function heightsOf(places) {
  const heights = new Float32Array(ACROSS * DEEP);
  for (let i = 0; i < places.length; i += 9) {
    const [ax, ay, az, bx, by, bz, cx, cy, cz] = places.subarray(i, i + 9);
    const area = (bz - cz) * (ax - cx) + (cx - bx) * (az - cz);
    if (Math.abs(area) < 1e-8) {
      continue;
    }
    const first = (least, from) => Math.max(0, Math.ceil((least - from) / STEP));
    const last = (most, from, count) => Math.min(count - 1, Math.floor((most - from) / STEP));
    for (let row = first(Math.min(az, bz, cz), BACK); row <= last(Math.max(az, bz, cz), BACK, DEEP); row++) {
      for (
        let column = first(Math.min(ax, bx, cx), LEFT);
        column <= last(Math.max(ax, bx, cx), LEFT, ACROSS);
        column++
      ) {
        const [x, z] = [LEFT + column * STEP - cx, BACK + row * STEP - cz];
        const a = ((bz - cz) * x + (cx - bx) * z) / area;
        const b = ((cz - az) * x + (ax - cx) * z) / area;
        if (a >= 0 && b >= 0 && a + b <= 1) {
          const at = row * ACROSS + column;
          heights[at] = Math.max(heights[at], a * ay + b * by + (1 - a - b) * cy);
        }
      }
    }
  }
  return (x, z) => {
    const [column, row] = [Math.round((x - LEFT) / STEP), Math.round((z - BACK) / STEP)];
    return column < 0 || row < 0 || column >= ACROSS || row >= DEEP ? 0 : heights[row * ACROSS + column];
  };
}

// The height somebody stands at here, or nothing where the ground is too uneven to stand on.
function footing(heightAt, x, z) {
  let [low, high] = [9, 0];
  for (const dx of [-FOOT, 0, FOOT]) {
    for (const dz of [-FOOT, 0, FOOT]) {
      const height = heightAt(x + dx, z + dz);
      low = Math.min(low, height);
      high = Math.max(high, height);
    }
  }
  return high - low < LEVEL ? high : undefined;
}

// Up to `most` places with room for two who face each other along the city, well apart from each other.
// `levels` says how high the one on the left and the one on the right stand.
export function placesToFight(heightAt, most, chanceOf) {
  const found = [];
  for (let x = -HALF_WIDTH + 0.38; x <= HALF_WIDTH - 0.38; x += 0.06) {
    for (let z = -HALF_DEPTH + 0.2; z <= HALF_DEPTH + 0.02; z += 0.06) {
      const levels = [footing(heightAt, x - APART, z), footing(heightAt, x + APART, z)];
      const [one, other] = levels;
      if (one === undefined || other === undefined || Math.abs(one - other) > 0.4) {
        continue;
      }
      const high = Math.min(one, other);
      if (Math.max(one, other) < HIGHEST) {
        // Up high they are seen best, and so are those in front.
        found.push({ x, z, levels, score: Math.min(high, 0.8) + z * 0.25 + chanceOf(found.length) * 0.45 });
      }
    }
  }
  found.sort((one, other) => other.score - one.score);
  const chosen = [];
  for (const place of found) {
    const free = chosen.every(({ x, z }) => Math.hypot(x - place.x, (z - place.z) * 1.5) > 0.92);
    if (free && chosen.length < most) {
      chosen.push(place);
    }
  }
  return chosen;
}
