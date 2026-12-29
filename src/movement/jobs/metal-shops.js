// The gold refiners, weapon makers and other coppersmiths, each at a bench under an awning outside their own city's gate.
// The metal comes in, the furnace is lit, it's hammered out, and the finished bars, spears or bowls stand waiting.
import { putThing } from "../../art/river-life-models.js";
import { groundHeight } from "../../art/ground.js";
import { crewById } from "../../rules/city-crews.js";
import { copperMakes } from "../../rules/copper-goods.js";
import { metalIn } from "../../rules/metals.js";
import { METAL_SHOPS as SHOPS } from "../../rules/workshops.js";
import { bankWork } from "../bank-work.js";
import { smokeOf } from "../desert-life.js";
import { workAt } from "../river-clock.js";
import { landShows, peopleShow } from "../river-people.js";
import { inMonth, put, worker } from "./job-tools.js";

// As near to the city's gate as there's room, and each one clear of the others and of the weavers and papyrus makers.
const yards = Object.keys(SHOPS).map((shop) =>
  bankWork(
    shop,
    [
      3.6, -3.6, 4.4, -4.4, 5.2, -5.2, 6, -6, 6.7, -6.7, 7.4, -7.4, 8.4, -8.4, 9.6, -9.6, 10.8, -10.8, 12,
      -12,
    ],
  ),
);
export const metalYard = (city) =>
  yards.flatMap((yard) => yard.places()).find((place) => place.city === city);

const BEHIND_THE_PALMS = 0.75;
const MEMPHIS = 1; // the Sphinx lies where they would move back to

// What stands beside the bench once it's made: the model, its size, and how far one is behind the other.
const GOODS = {
  homes: ["bowlsAndMirrors", 1, 0.48],
  tools: ["copperTools", 1, 0.4],
  temples: ["templeDoor", 0.95, 0.3],
};

export function animateMetalShops(time) {
  for (const { x, z: edge, side, id } of yards.flatMap((yard) => yard.places())) {
    const crew = crewById(id);
    if (!crew || !landShows(x)) {
      continue;
    }
    const z = edge + side * (crew.city === MEMPHIS ? 0 : BEHIND_THE_PALMS);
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
        if (crew.place === "crafts") {
          const [name, size, apart] = GOODS[copperMakes()];
          put(name, x - 0.95 + i * 0.06, z - 0.2 + i * apart, { turn: 0.15, size });
        } else {
          put("spearHeads", x - 0.8 + i * 0.1, z - 0.15 + i * 0.36, { turn: 0.2 });
        }
      }
    }
    if (peopleShow(x, 4)) {
      worker(x - 0.1, z + 0.32, [x, z], now.month === 1 ? "talk" : "maul", 330 + crew.id * 3, time, {
        of: "spark",
      });
      worker(
        x + 0.75,
        z + 0.15,
        [x + 0.75, z - 0.3],
        now.month > 1 ? "hoe" : "watch",
        331 + crew.id * 3,
        time,
        { of: "spark" },
      );
    }
  }
}
