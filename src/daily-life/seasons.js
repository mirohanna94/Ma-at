// What people do for themselves at one time of the year. In the flood there's no work in the fields: they wrestle
// (wrestling.js), and boatmen push each other into the water (boat-fight.js). After the sowing, children keep the birds off the seed. At the harvest there is
// music and dancing for Renenutet, the snake goddess who gave the corn.
import { groundHeight } from "../art/ground.js";
import { cityModels } from "../art/city-models.js";
import { cityCovers } from "../art/great-city.js";
import { putThing } from "../art/river-life-models.js";
import { drawScene } from "../art/small-scenes.js";
import { beating, putWild } from "../art/wild-models.js";
import { clamp } from "../lib/maths.js";
import { riverZ } from "../map/geography.js";
import { unevenness } from "../map/land-spots.js";
import { PLOTS } from "../map/river-life-spots.js";
import { fieldEdge } from "../map/river-shape.js";
import { childLook, manLook, womanLook } from "../movement/looks.js";
import { workAt } from "../movement/river-clock.js";
import { drawAtWork, drawWalking, goBetween, peopleShow, standingHeight } from "../movement/river-people.js";
import { animateBoatFight } from "./boat-fight.js";
import { placeFor } from "./places.js";
import { animateWrestling } from "./wrestling.js";

const TAU = Math.PI * 2;
const [FLOOD, SOWING] = [0, 1];

const SQUARE = { halfWide: 1.12, halfDeep: 0.85 };
// The open ground for games and dancing.
function squareOf(index, keptClear) {
  return placeFor("square", index, [SQUARE], { x: -3, z: 1 }, keptClear);
}

// ---- The sowing ----

const FLOCK = 9;
const SCARE = 26; // seconds from one time to the next
const BESIDE_THE_CITY = 0.08;
const middleOfField = ({ x, side }) => riverZ(x) + side * (fieldEdge(x) - 0.75);
function animateBirds(index, time, number) {
  const { x, z } = cityModels[index];
  const side = z > riverZ(x) ? 1 : -1;
  // On the nearest field that the city hasn't grown over.
  const plot = PLOTS.filter(
    (one) =>
      one.side === side &&
      Math.abs(one.x - x) < 12 &&
      !cityCovers(one.x, middleOfField(one), BESIDE_THE_CITY),
  ).sort((one, other) => Math.abs(one.x - x) - Math.abs(other.x - x))[index % 2];
  if (plot) {
    const middle = middleOfField(plot);
    drawScene({ x: plot.x, z: middle }, () => scaringBirds(plot, middle, index, time, number));
  }
}

function scaringBirds(plot, middle, index, time, number) {
  const { side } = plot;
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
      putWild("ibis", birdX, y, birdZ, i * 1.7 + Math.sin(time * 0.3 + i), 0.8, {
        neck: -pecks * 3,
        tilt: -pecks * 0.8,
      });
    } else {
      const angle = i + flight * TAU;
      const reach = Math.sin(flight * Math.PI) * (1.6 + (i % 3) * 0.3);
      putWild(
        "ibisFlying",
        birdX + (Math.cos(angle) - Math.cos(i)) * reach * 0.6 + reach * 0.4,
        y + 0.05 + Math.sin(flight * Math.PI) * (1 + i * 0.07),
        birdZ + Math.sin(angle) * reach * 0.4,
        -angle - Math.PI / 2,
        0.85,
        beating(time * 16 + i * 2),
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
  const place = squareOf(index, keptClear);
  if (place) {
    drawScene(place, () => drawFeast(place, time, number, month));
  }
}
function drawFeast(place, time, number, month) {
  const y = standingHeight(place.x, place.z) - 0.02;
  putThing("renenutet", place.x, y, place.z - 0.62, 0, 1.15);
  // Everybody brings her the first of what they have cut, and more of it every month.
  for (let i = 0; i < 2 + month * 2; i++) {
    const [dx, dz] = [(i % 2 ? 1 : -1) * (0.3 + Math.floor(i / 2) * 0.13), -0.52 + (i % 3) * 0.05];
    putThing(
      i % 3 === 1 ? "sheaf" : "grainBasket",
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
    const place = squareOf(index, keptClear);
    if (place) {
      drawScene(place, () => animateWrestling(place, index, time, number));
    }
    if (peopleShow(x, 7)) {
      animateBoatFight(index, time);
    }
  } else if (season === SOWING) {
    animateBirds(index, time, number);
  } else {
    harvestFeast(index, time, number, keptClear, month);
  }
}
