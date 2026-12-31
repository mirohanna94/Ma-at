// The mines. Gold: fires crack the rock, it's broken up in a heap, washed on sloping tables, and the gold stands packed
// for the donkeys. Copper: the ore is dug, charcoal is burnt, the furnaces are lit, and the bars pile up.
import { workSpot } from "../../map/geography.js";
import { copperFound } from "../../rules/metals.js";
import { smokeOf } from "../desert-life.js";
import { awake } from "../skeleton.js";
import { workAt } from "../river-clock.js";
import { guardsAt } from "../../medjay/escorts.js";
import { medjayLook } from "../looks.js";
import { drawAtWork, drawCarrier, landShows, peopleShow } from "../river-people.js";
import { handsIn, inMonth, JOB_NUMBERS, put, speaksFrom, worker } from "./job-tools.js";

function animateGold(time) {
  const { x, z } = workSpot("mine");
  if (!landShows(x)) {
    return;
  }
  const now = workAt(x);
  const hands = handsIn("mine", now);
  if (!hands) {
    return;
  }
  const crowd = peopleShow(x, 4);
  const yardX = x - 2.9;
  const yardZ = z + 1.6;
  const broken = inMonth(now, 2);
  const washed = inMonth(now, 3);
  const packed = inMonth(now, 4);
  if (now.month === 1) {
    for (const [i, away] of [-0.55, 0.55, 1.5].slice(0, 1 + Math.ceil(hands / 2)).entries()) {
      const flicker = 1 + Math.sin(time * 9 + i * 2) * 0.12;
      put("fire", x + away, z - 0.1 + i * 0.05, { size: [1.1, 1.1 * flicker, 1.1], turn: i });
      smokeOf(x + away, z - 0.1, time + i * 2, 1.3);
    }
  }
  const heaps = Math.min(4, 1 + Math.floor(hands / 2));
  for (let i = 0; i < heaps; i++) {
    put("oreHeap", yardX + (i % 2) * 0.85, yardZ + Math.floor(i / 2) * 0.7, {
      size: (0.15 + broken) * (1 - washed * 0.75),
      turn: i * 2,
    });
  }
  for (let i = 0; i < Math.min(3, hands); i++) {
    const tableX = yardX + 1.9 + i * 1.15;
    if (now.month > 1) {
      put("washingTable", tableX, yardZ, { size: 0.95 });
    }
    if (washed > 0 && packed < 1) {
      put("goldDust", tableX - 0.05, yardZ, { size: [0.2 + washed * 0.9 * (1 - packed), 1, 1], lift: 0.37 });
    }
    if (now.month === 3 && crowd) {
      speaksFrom("mine", tableX, yardZ + 0.36);
      worker(tableX, yardZ + 0.36, [tableX, yardZ], "wash", 170 + i, time);
      drawCarrier([yardX + 0.6, yardZ], [tableX - 0.3, yardZ - 0.35], JOB_NUMBERS + 175 + i, time, "basket");
    }
  }
  for (let i = 0; i < Math.round(packed * (3 + hands * 2)); i++) {
    put("goldJar", yardX + 0.9 + (i % 5) * 0.2, yardZ + 0.1 + Math.floor(i / 5) * 0.2, { turn: i });
  }
  if (now.month === 4 && crowd) {
    speaksFrom("mine", yardX + 0.6, yardZ + 0.45);
    worker(yardX + 0.6, yardZ + 0.45, [yardX + 1.2, yardZ + 0.2], "write", 180, time);
    worker(yardX + 1.5, yardZ - 0.35, [yardX + 1.2, yardZ + 0.2], "watch", 181, time);
  }
  if (now.month === 2 && crowd) {
    speaksFrom("mine", yardX - 0.4, yardZ - 0.55);
    for (let i = 0; i < 2 + hands; i++) {
      worker(
        yardX - 0.4 + (i % 4) * 0.55,
        yardZ + (i > 3 ? 1.1 : -0.55),
        [yardX + (i % 2) * 0.8, yardZ],
        "maul",
        182 + i,
        time,
      );
    }
  }
}

function animateCopper(time) {
  const { x, z } = workSpot("copper");
  if (!copperFound() || !landShows(x)) {
    return;
  }
  const now = workAt(x);
  const hands = handsIn("copper", now);
  if (!hands) {
    return;
  }
  const crowd = peopleShow(x, 4);
  const yardX = x + 2.7;
  const yardZ = z + 0.6;
  const dug = inMonth(now, 1);
  const burnt = inMonth(now, 2);
  const melted = inMonth(now, 3);
  const cast = inMonth(now, 4);
  for (let i = 0; i < 2; i++) {
    put("copperHeap", yardX + i * 0.85, yardZ, { size: (0.2 + dug) * (1 - melted * 0.8), turn: i * 2 });
    put("charcoal", yardX + i * 0.75, yardZ + 0.8, { size: burnt * 1.15 * (1 - cast * 0.8), turn: i });
    const hot = now.month > 2;
    put(hot ? "furnace" : "coldFurnace", yardX + 0.1 + i * 0.95, yardZ - 1);
    if (hot) {
      smokeOf(yardX + 0.1 + i * 0.95, yardZ - 1, time + i * 3, 1.3);
      if (crowd) {
        speaksFrom("copper", yardX + 0.55 + i * 0.95, yardZ - 0.7);
        worker(yardX + 0.55 + i * 0.95, yardZ - 0.7, [yardX + 0.1 + i, yardZ - 1], "hoe", 200 + i, time, {
          of: "spark",
        });
      }
    }
  }
  if (now.month === 2) {
    smokeOf(yardX + 0.4, yardZ + 0.8, time, 1.5);
  }
  for (let i = 0; i < Math.round(cast * (4 + hands * 3)); i++) {
    put("copperBar", yardX - 0.55 + (i % 3) * 0.17, yardZ + 1.45 + Math.floor((i % 9) / 3) * 0.12, {
      lift: 0.02 + Math.floor(i / 9) * 0.07,
      size: 1.2,
    });
  }
  if (crowd) {
    drawCarrier(
      [x + 0.3, z + 0.2],
      [yardX - 0.3, yardZ + (now.month === 2 ? 0.7 : 0)],
      JOB_NUMBERS + 204,
      time,
      now.month === 4 ? undefined : "basket",
    );
    drawCarrier(
      [x + 0.9, z + 0.1],
      [yardX - 0.2, yardZ + 0.2],
      JOB_NUMBERS + 205,
      time,
      now.month === 4 ? undefined : "basket",
    );
  }
}

// Medjay on three sides of the camp, looking out at the hills.
const AROUND = {
  mine: [
    [-4.7, 2.9, 0.4],
    [-0.4, 3.4, 0.1],
    [2.6, 1.7, 1.2],
  ],
  copper: [
    [0.6, 2.9, -0.3],
    [3.4, 3.1, 0.2],
    [5.1, 0.9, 1.4],
  ],
};
function guards(place, time) {
  const { x, z } = workSpot(place);
  if (!guardsAt(place) || !peopleShow(x, 5)) {
    return;
  }
  AROUND[place].forEach(([along, away, turn], i) => {
    const job = i === 1 ? "peer" : "guard";
    const more = { look: medjayLook(i + 12) };
    drawAtWork(x + along, z + away, turn, job, JOB_NUMBERS + 210 + i, time + i * 3, more);
  });
}

export function animateMines(time) {
  animateGold(time);
  animateCopper(time);
  // They're up all night.
  awake(() => ["mine", "copper"].forEach((place) => guards(place, time)));
}
