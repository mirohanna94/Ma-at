// Writes the game's own statues to page/statues.json, for the showcase. Usage: node export-statues.mjs
import { writeFileSync } from "node:fs";
import { TOWN_STATUES_MODEL as town } from "../../src/assets/town-statues-model.js";
import { GODS_MODEL as gods } from "../../src/assets/gods-model.js";
import { AMUN_MODEL } from "../../src/assets/amun-model.js";
const pick = {
  seated: town.seated,
  kneeling: town.kneeling,
  sphinx: town.sphinx,
  lioness: town.lioness,
  amun: AMUN_MODEL,
  osiris: gods.abd,
};
const out = {};
for (const [name, m] of Object.entries(pick)) {
  const lo = m.lo,
    p = new Uint16Array(Uint8Array.from(Buffer.from(m.p, "base64")).buffer);
  const hi = [0, 0, 0];
  for (let i = 0; i < p.length; i++) hi[i % 3] = Math.max(hi[i % 3], p[i] * m.s + lo[i % 3]);
  out[name] = { p: m.p, n: m.n, c: m.c, i: m.i, s: m.s, lo, hi, whole: m.broken || 0, head: m.head || 0 };
  console.log(
    name,
    "corners",
    p.length / 3,
    "triangles",
    Buffer.from(m.i, "base64").length / 6,
    "low",
    lo,
    "high",
    hi,
    m.middle,
    m.broken,
    m.head,
  );
}
writeFileSync(new URL("page/statues.json", import.meta.url), JSON.stringify(out));
