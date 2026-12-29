// What people do for themselves at one time of the year. In the flood there's no work in the fields: they wrestle, and
// boatmen push each other into the water. After the sowing, children keep the birds off the seed. At the harvest there is
// music and dancing for Renenutet, the snake goddess who gave the corn.
import { groundHeight } from "../art/ground.js";
import { cityModels } from "../art/city-models.js";
import { putThing } from "../art/river-life-models.js";
import { clamp } from "../lib/maths.js";
import { riverZ } from "../map/geography.js";
import { unevenness } from "../map/land-spots.js";
import { BANK_SPOTS, PLOTS } from "../map/river-life-spots.js";
import { fieldEdge } from "../map/river-shape.js";
import { childLook, manLook, townLook, womanLook, workerLook } from "../movement/looks.js";
import { workAt } from "../movement/river-clock.js";
import {
  drawAtWork,
  drawWalking,
  goBetween,
  peopleShow,
  standingHeight,
  waterTop,
} from "../movement/river-people.js";
import { placeFor } from "./places.js";

const TAU = Math.PI * 2;
const [FLOOD, SOWING] = [0, 1];
const SQUARE = { halfWide: 1.12, halfDeep: 0.85 }; // the open ground for games and dancing

// ---- The flood ----

function wrestling(index, time, number, keptClear) {
  const { x, z } = cityModels[index];
  const place = placeFor("square", index, [SQUARE], { x: x - 3, z: z + 3 }, keptClear);
  if (!place) {
    return;
  }
  putThing("wrestlingRing", place.x, standingHeight(place.x, place.z) - 0.025, place.z);
  // They push each other round and round.
  const round = time * 0.22 + Math.sin(time * 0.4) * 0.5;
  const shove = Math.sin(time * 1.8 * 0.33) * 0.05;
  for (const [i, end] of [-1, 1].entries()) {
    drawAtWork(
      place.x + Math.sin(round) * (end * 0.215 + shove),
      place.z + Math.cos(round) * (end * 0.215 + shove),
      round + (end > 0 ? Math.PI : 0),
      "wrestle",
      number + i,
      time * 3 + (i * Math.PI) / 0.6,
      { look: workerLook(number + i), still: true },
    );
  }
  const jobs = ["clap", "laugh", "waveBoth", "clap", "watch", "clap", "laugh"];
  jobs.forEach((job, i) => {
    // Nobody stands in front, so that everybody can see it.
    const angle = Math.PI * (0.62 + (i / (jobs.length - 1)) * 1.76) - Math.PI / 2;
    const child = i % 3 === 2;
    const [px, pz] = [place.x + Math.cos(angle) * 0.92, place.z + Math.sin(angle) * 0.74];
    drawAtWork(px, pz, Math.atan2(place.x - px, place.z - pz), job, number + 3 + i, time * 3 + i * 1.3, {
      child,
      look: child ? childLook(number + 3 + i) : townLook(number + 3 + i),
    });
  });
}

// Two reed boats over the flooded fields. One man holds each of them with a pole, and the other thrusts.
// Clear of the dock, and of the fishermen, who drift up and down beside their own place on the bank.
const JOUST_AT = [-3.3, 3.9, -4.4, 5, -5.5, 6.1];
const freeWater = (x, side) =>
  !BANK_SPOTS.some((spot) => spot.side === side && Math.abs(spot.x + 0.9 - x) < 2.5);
const JOUST = 0.62; // boats, from the middle to each of them
function jousting(index, time, number) {
  const { x, z } = cityModels[index];
  const side = z > riverZ(x) ? 1 : -1;
  const middle = JOUST_AT.map((along) => x + along).find((along) => freeWater(along, side));
  if (middle === undefined) {
    return;
  }
  const away = fieldEdge(middle) - 0.75;
  const top = waterTop();
  const near = Math.sin(time * 0.33) * 0.07;
  for (const [i, end] of [-1, 1].entries()) {
    const boatX = middle + end * (JOUST + 0.28 + near);
    const boatZ = riverZ(boatX) + side * away + end * 0.05;
    const rock = Math.sin(time * 1.9 + i * 2) * 0.05;
    putThing("canoe", boatX, top + 0.045, boatZ, Math.PI / 2, 0.8, 0, rock);
    const turn = end > 0 ? -Math.PI / 2 : Math.PI / 2;
    const own = time * 2.1 + i * Math.PI;
    drawAtWork(boatX - end * 0.2, boatZ, turn, "joust", number + i, own, {
      y: top + 0.09,
      look: workerLook(number + i),
      still: true,
    });
    drawAtWork(boatX + end * 0.26, boatZ, turn, "punt", number + 2 + i, time * 2 + i, {
      y: top + 0.09,
      look: workerLook(number + 2 + i),
      still: true,
    });
  }
}

// ---- The sowing ----

const FLOCK = 9;
const SCARE = 26; // seconds from one time to the next
function scaringBirds(index, time, number) {
  const { x, z } = cityModels[index];
  const side = z > riverZ(x) ? 1 : -1;
  const plot = PLOTS.filter((one) => one.side === side && Math.abs(one.x - x) < 7).sort(
    (one, other) => Math.abs(one.x - x) - Math.abs(other.x - x),
  )[index % 2];
  if (!plot) {
    return;
  }
  const middle = riverZ(plot.x) + side * (fieldEdge(plot.x) - 0.75);
  const now = ((time + index * 5) % SCARE) / SCARE;
  // The birds come down, the children run at them, and they are off again.
  const inTheAir = clamp((now - 0.5) / 0.03, 0, 1) * (1 - clamp((now - 0.86) / 0.12, 0, 1));
  const flight = clamp((now - 0.5) / 0.48, 0, 1);
  for (let i = 0; i < FLOCK; i++) {
    const birdX = plot.x + (unevenness(i, number) - 0.5) * 1.5;
    const birdZ = middle + (unevenness(number, i) - 0.5) * 0.5;
    const y = groundHeight(birdX, birdZ) + 0.02;
    if (now < 0.5 || now > 0.985) {
      const pecks = Math.max(0, Math.sin(time * 2.6 + i * 1.7)) * 0.4;
      putThing("ibis", birdX, y, birdZ, i * 1.7 + Math.sin(time * 0.3 + i), [0.8, 0.8 * (1 - pecks), 0.8]);
    } else {
      const angle = i + flight * TAU;
      const reach = Math.sin(flight * Math.PI) * (1.6 + (i % 3) * 0.3);
      const wings = 0.35 + (1 + Math.sin(time * 16 + i * 2)) * 0.7;
      putThing(
        "ibisFlying",
        birdX + (Math.cos(angle) - Math.cos(i)) * reach * 0.6 + reach * 0.4,
        y + 0.05 + Math.sin(flight * Math.PI) * (1 + i * 0.07),
        birdZ + Math.sin(angle) * reach * 0.4,
        -angle - Math.PI / 2,
        [0.85, wings, 0.85],
      );
    }
  }
  const road = middle + side * 0.72;
  for (let i = 0; i < 3; i++) {
    const child = number + 1 + i;
    const startX = plot.x + 1.25 + i * 0.28;
    const runs = goBetween([startX, road], [plot.x - 0.75 + i * 0.5, middle + side * 0.36], 0, 1, 1);
    const length = Math.hypot(runs.x - (plot.x - 0.75 + i * 0.5), road - middle - side * 0.36);
    const out = clamp((now - 0.44) / 0.075, 0, 1);
    const back = clamp((now - 0.78) / 0.16, 0, 1);
    const share = out - back;
    const px = startX + (plot.x - 0.75 + i * 0.5 - startX) * share;
    const pz = road + (middle + side * 0.36 - road) * share;
    const toThem = Math.atan2(plot.x - 0.75 + i * 0.5 - startX, middle + side * 0.36 - road);
    const more = { child: true, look: childLook(child) };
    if ((out > 0 && out < 1) || (back > 0 && back < 1)) {
      const walked = (back > 0 ? back : out) * length;
      drawWalking(px, pz, back > 0 ? toThem + Math.PI : toThem, walked, child, more);
    } else {
      const job = inTheAir > 0.2 && back === 0 ? "clappers" : ["watch", "clappers", "laugh"][i];
      drawAtWork(
        px,
        pz,
        share ? Math.atan2(plot.x - px, middle - pz) : toThem,
        job,
        child,
        time * 3 + i,
        more,
      );
    }
  }
}

// ---- The harvest ----

function harvestFeast(index, time, number, keptClear, month) {
  const { x, z } = cityModels[index];
  const place = placeFor("square", index, [SQUARE], { x: x - 3, z: z + 3 }, keptClear);
  if (!place) {
    return;
  }
  const y = standingHeight(place.x, place.z) - 0.02;
  putThing("renenutet", place.x, y, place.z - 0.62, 0, 1.15);
  // Everybody brings her the first of what they have cut, and more of it every month.
  for (let i = 0; i < 2 + month * 2; i++) {
    const [dx, dz] = [(i % 2 ? 1 : -1) * (0.3 + Math.floor(i / 2) * 0.13), -0.52 + (i % 3) * 0.05];
    putThing(
      i % 3 === 1 ? "sheaf" : "basketOfGrain",
      place.x + dx,
      y,
      place.z + dz,
      i,
      i % 3 === 1 ? 0.95 : 0.7,
    );
  }
  const beat = time * 3;
  const look = (i) => womanLook(number + i);
  // The dancers move round in a small ring, all in step.
  for (let i = 0; i < 4; i++) {
    const angle = time * 0.16 + (i / 4) * TAU;
    drawAtWork(
      place.x + Math.cos(angle) * 0.38,
      place.z + 0.12 + Math.sin(angle) * 0.3,
      Math.atan2(Math.cos(angle) * -0.4, 1) + Math.sin(angle) * 0.2,
      "dance",
      number + i,
      beat,
      { look: look(i) },
    );
  }
  drawAtWork(place.x - 0.98, place.z - 0.12, 1.1, "flute", number + 5, beat, { look: manLook(number + 5) });
  drawAtWork(place.x - 0.95, place.z + 0.36, 1.35, "clap", number + 6, beat, { look: look(6) });
  drawAtWork(place.x + 0.96, place.z - 0.08, -1.15, "clap", number + 7, beat, { look: look(7) });
  drawAtWork(place.x + 0.98, place.z + 0.4, -1.4, "clap", number + 8, beat, {
    child: true,
    look: childLook(number + 8),
  });
}

export function animateSeason(index, time, number, keptClear) {
  const { x } = cityModels[index];
  const { season, month } = workAt(x);
  if (season === FLOOD) {
    wrestling(index, time, number, keptClear);
    if (peopleShow(x, 7)) {
      jousting(index, time, number + 20);
    }
  } else if (season === SOWING) {
    scaringBirds(index, time, number);
  } else {
    harvestFeast(index, time, number, keptClear, month);
  }
}
