// The gold refiners and weapon makers, each at a bench under an awning outside their own city's gate.
// The metal comes in, the furnace is lit, it's hammered out, and the finished bars or spears stand waiting.
import { cityModels } from "../../art/city-models.js";
import { putThing } from "../../art/river-life-models.js";
import { groundHeight } from "../../art/ground.js";
import { riverZ } from "../../map/geography.js";
import { fieldEdge } from "../../map/river-shape.js";
import { crewsInShops } from "../../rules/city-crews.js";
import { metalIn } from "../../rules/metals.js";
import { METAL_SHOPS as SHOPS } from "../../rules/workshops.js";
import { smokeOf } from "../desert-life.js";
import { workAt } from "../river-clock.js";
import { landShows, peopleShow } from "../river-people.js";
import { inMonth, put, worker } from "./job-tools.js";

export function animateMetalShops(time) {
  const shopsAt = {};
  for (const crew of crewsInShops().filter(({ place }) => SHOPS[place])) {
    const model = cityModels[crew.city];
    if (model.x === undefined || !landShows(model.x)) {
      continue;
    }
    const nth = (shopsAt[crew.city] = (shopsAt[crew.city] ?? 0) + 1);
    const side = Math.sign(model.z - riverZ(model.x)) || 1;
    const x = model.x + 1.7 + nth * 1.9;
    const z = riverZ(x) + side * (fieldEdge(x) + 0.75);
    const metal = SHOPS[crew.place];
    const busy = metalIn(crew.city, metal) > 0;
    const now = workAt(x);
    const bar = metal === "gold" ? "goldBar" : "copperBar";
    put("workbench", x, z);
    put(busy && now.month > 1 ? "furnace" : "coldFurnace", x + 0.75, z - 0.3, { size: 0.85 });
    if (!busy) {
      continue;
    }
    const brought = inMonth(now, 1);
    const melted = inMonth(now, 2);
    const made = (inMonth(now, 3) + inMonth(now, 4)) / 2;
    if (now.month > 1) {
      smokeOf(x + 0.75, z - 0.3, time + crew.id, 1);
    }
    for (let i = 0; i < Math.round(brought * 8 * (1 - melted)); i++) {
      put(metal === "gold" ? "oreHeap" : bar, x - 0.75 + (i % 4) * 0.15, z + 0.4 + Math.floor(i / 4) * 0.12, {
        size: metal === "gold" ? 0.3 : 1.1,
        turn: i,
      });
    }
    if (metal === "gold") {
      for (let i = 0; i < Math.round(made * 9); i++) {
        putThing(
          "goldBar",
          x - 0.22 + (i % 3) * 0.17,
          groundHeight(x, z) + 0.26 + Math.floor(i / 6) * 0.05,
          z - 0.06 + Math.floor((i % 6) / 3) * 0.1,
          0,
          1.4,
        );
      }
    } else {
      for (let i = 0; i < Math.ceil(made * 3); i++) {
        put("spearHeads", x - 0.8 + i * 0.1, z - 0.15 + i * 0.36, { turn: 0.2 });
      }
    }
    if (peopleShow(x, 4)) {
      worker(x - 0.1, z + 0.32, [x, z], now.month === 1 ? "talk" : "maul", 330 + crew.id * 3, time);
      worker(
        x + 0.75,
        z + 0.15,
        [x + 0.75, z - 0.3],
        now.month > 1 ? "hoe" : "watch",
        331 + crew.id * 3,
        time,
      );
    }
  }
}
