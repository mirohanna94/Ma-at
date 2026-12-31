// Where people are content, the god comes out of the temple in a golden boat for everybody to see: in the second month
// of the flood, as at the Opet festival, and in the second month of the harvest, as at the Festival of the Valley.
import { noteHull } from "./boats-afloat.js";
import { isSeenAsHeld } from "./raid-clock.js";
import { cityModels } from "../art/city-models.js";
import { putThing } from "../art/river-life-models.js";
import { clamp } from "../lib/maths.js";
import { riverZ } from "../map/geography.js";
import { midStream } from "../map/island.js";
import { atIslandQuay, fieldEdge, quayEdge } from "../map/river-shape.js";
import { state } from "../rules/state.js";
import { barge } from "./boats.js";
import { clearWater, passes } from "./river-traffic.js";
import { townLook } from "./looks.js";
import { workAt } from "./river-clock.js";
import { drawAtWork, drawWalking, goBetween, landShows, peopleShow, waterTop } from "./river-people.js";

const CONTENT_ENOUGH = 64;
const FESTIVAL_MONTH = 2;
const SOWING = 1;
const GOES_AS_FAR_AS = 5;
const TOW_BOATS = 2;
const ROOM_BETWEEN = 13;

// The river is cleared before it comes out.
const CLEARED = 5;

// Which way the reed boats pull (1 or -1, and in between while they row around), and for how long the river has been cleared.
const outings = new Map();
const stream = (x) => riverZ(x) + midStream(x);
function goldenBoat(x, number, time, seconds) {
  const way = goBetween([x - GOES_AS_FAR_AS, 0], [x + GOES_AS_FAR_AS, 0], time, 0.32, 8);
  const ahead = way.back ? -1 : 1;
  const y = waterTop();
  const headingAt = (along) => -Math.atan2(stream(along + 0.5) - stream(along - 0.5), 1);
  const lift = Math.sin(time * 1.3) * 0.015;
  const old = outings.get(number);
  const outing = old && time - old.time < 1 ? old : { lead: ahead, cleared: 0, out: false };
  // While it rests at either end, the reed boats row around it to the other side.
  const lead = clamp(ahead, outing.lead - seconds / 3, outing.lead + seconds / 3);
  const beside = 1 - Math.abs(lead);
  const name = "god " + number;
  const middle = way.x + lead * 0.85; // with the reed boats in front of it
  const [long, wide] = [2.15, 0.44 + beside * 0.08];
  passes(name, middle, midStream(middle), long, wide, seconds);
  // It comes out once everybody has made room.
  const cleared = outing.cleared + seconds;
  const out = outing.out || (cleared > CLEARED && clearWater(name, middle, midStream(middle), long, wide));
  outings.set(number, { lead, cleared, out, time });
  if (!out) {
    return way;
  }
  noteHull(way.x, stream(way.x), headingAt(way.x) + Math.PI / 2, 1.5, 0.4);
  putThing("shrineBoat", way.x, y + lift, stream(way.x), headingAt(way.x), 1.15);
  // Two reed boats pull it, with somebody at the oar in each.
  for (let i = 0; i < TOW_BOATS; i++) {
    const boatX = way.x + lead * (2.1 + i * 0.35);
    const boatZ = stream(boatX) + (i ? 1 : -1) * (0.3 + beside * 0.09);
    const heading = headingAt(boatX);
    putThing("canoe", boatX, y + 0.07, boatZ, heading + Math.PI / 2, 0.8);
    putThing("rope", way.x + lead * 1.6, y + 0.16, (boatZ + stream(way.x)) / 2, heading, [0.8, 1, 1]);
    drawAtWork(boatX, boatZ, heading + (ahead * Math.PI) / 2, "hoe", number + i, time * 2.4 + i, {
      y: y + 0.09,
    });
  }
  for (let i = 0; i < 4; i++) {
    const rise = (time * 0.2 + i / 4) % 1;
    const swell = (0.3 + rise) * (rise > 0.7 ? (1 - rise) / 0.3 : 1);
    putThing(
      "smoke",
      way.x + 0.55 - ahead * rise * 0.5,
      y + 0.3 + rise,
      stream(way.x),
      i,
      Math.max(0.01, swell),
    );
  }
  return way;
}

function crowd(x, side, number, time, boatX) {
  const bank = (along) =>
    riverZ(along) + side * ((atIslandQuay(x, side) ? quayEdge(along, side) : fieldEdge(along)) + 0.42);
  for (let i = 0; i < 12; i++) {
    const place = x + (i - 5.5) * 0.62 + Math.sin(i * 5) * 0.12;
    const z = bank(place) + side * (i % 3) * 0.13;
    const near = Math.abs(place - boatX) < 2.6;
    const turn = Math.atan2(clamp(boatX - place, -3, 3), -side * 1.6);
    const child = i % 4 === 1;
    drawAtWork(place, z, turn, near ? "waveBoth" : "watch", number + 4 + i, time * 3 + i * 2, {
      child,
      look: townLook(number + i),
    });
  }
  // Somebody late runs along the bank to keep up.
  const runner = clamp(boatX, x - 4.4, x + 4.4);
  drawWalking(runner, bank(runner) - side * 0.12, 0, time * 0.32, number + 17, { child: true });
}

let busy = [];
// Nobody casts a net where the god goes by.
export const godGoesBy = (x) => busy.some((middle) => Math.abs(middle - x) < GOES_AS_FAR_AS + 3.5);

export function animateFestivals(seconds, time, keptClear) {
  // Two gods at once on the same stretch would be in each other's way.
  busy = [];
  state.cities.forEach((city, index) => {
    const { x, z } = cityModels[index];
    const unhappy = city.dead || isSeenAsHeld(city) || city.folk < CONTENT_ENOUGH;
    if (x === undefined || unhappy || !landShows(x)) {
      return;
    }
    const side = z > riverZ(x) ? 1 : -1;
    const { season, month } = workAt(x);
    // The river is left to the pharaoh when the royal barge is there.
    const pharaohHere = Math.abs(barge.st.x - x) < GOES_AS_FAR_AS + 4;
    if (season === SOWING || month !== FESTIVAL_MONTH || pharaohHere || keptClear({ x, side })) {
      return;
    }
    if (busy.some((other) => Math.abs(other - x) < ROOM_BETWEEN)) {
      return;
    }
    busy.push(x);
    const number = 5400 + index * 20;
    const way = goldenBoat(x, number, time + index * 13, seconds);
    if (peopleShow(x, 4)) {
      crowd(x, side, number, time, way.x);
    }
  });
}
