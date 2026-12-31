// Water that flies up when somebody falls in, and dust when somebody is thrown on the ground.
import { putThing } from "../art/river-life-models.js";
import { clamp } from "../lib/maths.js";
import { unevenness } from "../map/land-spots.js";
import { drawRing } from "../movement/fish.js";
import { waterTop } from "../movement/river-people.js";

const DROPS = 16;
const FALLS = 2.6;
const RINGS = 3;

// `since` is how many seconds ago it began.
export function drawSplash(x, z, since, size = 1) {
  if (since < 0 || since > 2.6) {
    return;
  }
  for (let ring = 0; ring < RINGS; ring++) {
    drawRing(x, z, (since - ring * 0.28) / 1.9, 0.75 * size, false);
  }
  for (let i = 0; i < DROPS; i++) {
    const up = (0.55 + unevenness(i, 3) * 0.65) * size;
    const y = up * since - (FALLS * since * since) / 2;
    if (y < 0) {
      continue;
    }
    const angle = (i / DROPS) * Math.PI * 2 + unevenness(i, 5);
    const out = (0.05 + since * (0.16 + unevenness(i, 7) * 0.3)) * size;
    const drop = (0.7 + unevenness(i, 9) * 0.9) * size;
    putThing("splashDrop", x + Math.cos(angle) * out, waterTop() + y, z + Math.sin(angle) * out, 0, drop);
  }
}

export function drawDust(x, y, z, since) {
  if (since < 0 || since > 0.9) {
    return;
  }
  const share = since / 0.9;
  const size = Math.sin(clamp(share * 1.1 + 0.08, 0, 1) * Math.PI) * 0.9;
  for (let i = 0; i < 7; i++) {
    const angle = (i / 7) * Math.PI * 2 + 0.4;
    const out = 0.12 + Math.sqrt(share) * 0.28;
    putThing("dustPuff", x + Math.cos(angle) * out, y + share * 0.05, z + Math.sin(angle) * out, i, size);
  }
}
