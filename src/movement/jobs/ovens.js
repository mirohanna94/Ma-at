// The bakery: grain comes in, it's ground to flour, the ovens are lit, and in the last month everybody comes for bread.
import { workSpot } from "../../map/geography.js";
import { workAt } from "../river-clock.js";
import { drawCarrier, landShows, peopleShow } from "../river-people.js";
import { handsIn, inMonth, JOB_NUMBERS, put, speaksFrom, worker } from "./job-tools.js";

export function animateBakery(time) {
  const { x, z } = workSpot("ovens");
  if (!landShows(x)) {
    return;
  }
  const now = workAt(x);
  const hands = handsIn("ovens", now);
  if (!hands) {
    return;
  }
  const brought = inMonth(now, 1);
  const ground = inMonth(now, 2);
  const baked = inMonth(now, 3);
  const given = inMonth(now, 4, 90);
  const row = z - 0.75;
  for (let i = 0; i < Math.round(brought * (4 + hands * 4) * (1 - ground)); i++) {
    put("sack", x - 1.9 + (i % 6) * 0.17, row + Math.floor(i / 6) * 0.17, { size: 1.2, turn: i });
  }
  for (let i = 0; i < hands; i++) {
    put("flourHeap", x - 0.5 + i * 0.75, row, { size: ground * (1 - baked * 0.85) * 1.1 });
  }
  const loaves = Math.max(1, hands * 3);
  for (let i = 0; i < Math.round(loaves * baked * (1 - given * 0.75)); i++) {
    put("loaves", x + 1.75 - (i % 5) * 0.68, row - 0.05 - Math.floor(i / 5) * 0.36, { size: 1.05 });
  }
  if (!peopleShow(x, 4)) {
    return;
  }
  if (now.month > 2) {
    // The baker, who watches over the bread.
    worker(x + 2.15, row + 0.4, [x + 1.2, row], "talk", 290, time);
    speaksFrom("ovens", x + 2.15, row + 0.4);
  }
  if (now.month === 1) {
    for (let i = 0; i < hands + 1; i++) {
      drawCarrier(
        [x - 2.6 + i * 0.3, z - 2.1],
        [x - 1.5 + i * 0.2, row - 0.25],
        JOB_NUMBERS + 260 + i,
        time,
        "basket",
      );
    }
  } else if (now.month === 2) {
    speaksFrom("ovens", x - 0.7, row + 0.45);
    for (let i = 0; i < 2 + hands; i++) {
      worker(x - 0.7 + i * 0.5, row + 0.45, [x - 0.7 + i * 0.5, row], "grind", 260 + i, time);
    }
  } else if (now.month === 3) {
    for (let i = 0; i < hands; i++) {
      drawCarrier(
        [x - 0.9 + i * 0.6, z + 1.35],
        [x + 1.5 - i * 0.6, row + 0.3],
        JOB_NUMBERS + 260 + i,
        time,
        "breadBasket",
      );
    }
  } else {
    // They come from the road, and go home with bread.
    for (let i = 0; i < 4 + hands * 2; i++) {
      drawCarrier(
        [x + 1.6 - (i % 5) * 0.65, row - 0.5],
        [x + 3.2 - i * 0.9, z - 2.3 - (i % 3) * 0.2],
        JOB_NUMBERS + 270 + i,
        time,
        "breadBasket",
        { rest: 3, child: i % 5 === 4 },
      );
    }
  }
}
