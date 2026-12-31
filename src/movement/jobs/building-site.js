// The building site. Stakes and string mark the ground, stone comes by sledge, a ramp of earth and brick climbs beside
// the walls, and at the end the ramp is dug away and the painters come. The walls themselves rise a little each month:
// see src/art/site-progress.js.
import { buildingSpot } from "../../art/show-state.js";
import { groundHeight } from "../../art/ground.js";
import { drawingOf, layersOf, shareOfPart } from "../../art/monuments.js";
import { shownShare } from "../../art/site-progress.js";
import { HEAPING } from "../../art/wall-rows.js";
import { clamp } from "../../lib/maths.js";
import { PERSON_SIZE } from "../people.js";
import { drawBuilders } from "../builders-at-work.js";
import { SITE_SPOTS } from "../../map/geography.js";
import { state } from "../../rules/state.js";
import { workAt } from "../river-clock.js";
import { drawCarrier, drawWalking, landShows, peopleShow } from "../river-people.js";
import { handsIn, inMonth, JOB_NUMBERS, put, speaksFrom, worker } from "./job-tools.js";

// Those who lay the stones, on every part of the building that is going up now. src/art/monuments.js draws what they have done.
const NUMBERS = 32000;
let drawnAt = 0;
export function masonsAtWork(site, x, z, hands, crowd, time) {
  const seconds = clamp(time - drawnAt, 0, 0.1);
  drawnAt = time;
  const { at, great } = site;
  const share = shownShare(site);
  layersOf(drawingOf(site)).forEach((part, number) => {
    const done = shareOfPart(part, share);
    if (!crowd || !done || (done >= 1 && share > part.to + 0.08)) {
      return;
    }
    const { wide, deep, high, rows } = part;
    drawBuilders(
      "site" + at + number,
      {
        x: x + part.at[0],
        y: groundHeight(x, z) + 0.05,
        z: z + part.at[1],
        ...{ wide, deep, high, rows, of: "stone", solid: true, gangs: Math.min(2, hands) },
        size: PERSON_SIZE * 0.45,
        number: NUMBERS + number * 40,
        ...{ time, seconds, atOnce: true },
        home: { x: 3.4, z: great ? 3.1 : 2.4 },
      },
      HEAPING + (1 - HEAPING) * done,
    );
  });
}

export function animateBuildingSite(time) {
  if (!state.site || !buildingSpot) {
    return;
  }
  const [x, z] = buildingSpot;
  if (!landShows(x) || SITE_SPOTS[state.site.at].k.includes("quay")) {
    return;
  }
  const now = workAt(x);
  const hands = handsIn("site", now);
  if (now.season !== state.season || !hands) {
    return;
  }
  const crowd = peopleShow(x, 4);
  const share = state.site.p / state.site.c;
  // A greater temple takes up more room.
  const { great } = state.site;
  const yardX = x + (great ? 2.6 : 1.75);
  const yardZ = z + (great ? 2.7 : 2.1);
  const rampX = x - (great ? 3 : 2.05);
  const rampZ = z + (great ? 1.15 : 0.55);
  const wallZ = z + (great ? 2.15 : 1.5);
  const laid = (inMonth(now, 2) + inMonth(now, 3)) / 2;
  const cleared = inMonth(now, 4);
  if (share < 0.1 && now.month < 3 && !great) {
    put("stakes", x, z, { size: [2.6, 1, 2.6] });
  }
  masonsAtWork(state.site, x, z, hands, crowd, time);
  const high = laid * (0.35 + share * 0.85) * (1 - cleared);
  if (high > 0.05) {
    put("ramp", rampX, rampZ, { size: [1.9, high, 1.3], lift: 0 });
    for (let i = 0; i < 3 && crowd; i++) {
      const climb = (time * 0.05 + i / 3) % 1;
      const manX = rampX - 0.95 + climb * 1.75;
      drawWalking(manX, rampZ + (i - 1) * 0.12, Math.PI / 2, climb * 1.9 + i, JOB_NUMBERS + 300 + i, {
        load: "carriedStone",
        y: 0.1 + climb * high,
      });
      if (!i && now.month > 1 && now.month < 4) {
        speaksFrom("site", manX, rampZ);
      }
    }
  }
  if (now.month === 4) {
    put("paintPots", x + 0.75, wallZ + 0.05);
    put("ladder", x + 0.2, wallZ - 0.18, { tilt: -0.25 });
    put("mudHeap", rampX - 0.15, rampZ - 0.05, {
      size: 1.5 * Math.min(1, cleared * 4) * (1 - cleared * 0.7),
    });
  }
  if (!crowd) {
    return;
  }
  if (now.month === 1) {
    const pull = (time * 0.06) % 1;
    const sledgeZ = yardZ + 2.2 - pull * 1.4;
    put("sledge", yardX + 0.5, sledgeZ, { turn: Math.PI / 2 });
    speaksFrom("site", yardX + 0.5, sledgeZ - 0.5);
    for (let i = 0; i < 6; i++) {
      drawWalking(
        yardX + 0.5 + (i % 2 ? 0.15 : -0.15),
        sledgeZ - 0.5 - Math.floor(i / 2) * 0.26,
        Math.PI,
        pull * 1.4 + i * 0.03,
        JOB_NUMBERS + 305 + i,
        { load: "haul", amount: 0.7 },
      );
    }
  } else if (now.month === 4) {
    speaksFrom("site", x - 0.05, wallZ);
    for (let i = 0; i < 3; i++) {
      worker(x - 0.55 + i * 0.5, wallZ, [x - 0.55 + i * 0.5, z], "pick", 312 + i, time);
    }
    drawCarrier(
      [rampX + 0.05, rampZ + 0.35],
      [rampX - 1.05, rampZ + 0.95],
      JOB_NUMBERS + 316,
      time,
      "basket",
    );
  }
}
