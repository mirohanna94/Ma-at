// The boats that carry goods to the cities that work them, and papyrus to the palace, and the smoke of the furnaces. Heavy
// goods are on the pharaoh's cedar boats, and light ones on feluccas.
import { manBoat, noteBoat } from "./boats-afloat.js";
import { cityModels } from "../art/city-models.js";
import { putThing } from "../art/river-life-models.js";
import { underSail } from "../art/sails.js";
import { OARS } from "../art/sailing-boats.js";
import { addMesh, models, paintedMaterial } from "../art/shapes.js";
import { showMines } from "../art/workplaces.js";
import { clamp } from "../lib/maths.js";
import { riverZ, workSpot } from "../map/geography.js";
import { crewsInShops } from "../rules/city-crews.js";
import { boatOf, sailIsTorn, sankWith } from "../rules/boats.js";
import { feluccasKnown, needed, needMending } from "../rules/feluccas.js";
import { copperFound, goalOf, loadsOnTheRiver, metalIn } from "../rules/metals.js";
import { state } from "../rules/state.js";
import { METAL_SHOPS } from "../rules/workshops.js";
import { smokeOf } from "./desert-life.js";
import { landShows, waterTop } from "./river-people.js";
import { CARGO, CEDAR, lowWhenWorn, piecesOf, sizeAboard } from "./cargo.js";
import { animateLoading, castOff, moveQuay, startLoading } from "./quayside.js";
import { sailsOn } from "./sail-stops.js";
import { clearWater, headingOf, hullSize, LANE } from "./river-traffic.js";

const SPEED = 3; // when a month has passed, the boat catches up with where it ought to be
const A_MONTH = 40; // seconds that it takes to drift most of a month's way while the pharaoh looks on
const FELUCCA = { size: 0.32, deck: 0.4 * 0.32, hold: [-0.55, -0.25, 0.25] };
const APART = 1.6;
const SETS_OFF = 0.62; // how far from the middle of the river
const MOST_TOGETHER = 4;
const LOW = 0.07;

// Rotten feluccas take in water, for anybody who looks.
export const lowInTheWater = () => (feluccasKnown() && needMending() ? LOW : 0);

let boats = new Map(); // "boat 3" for a cedar boat, or the load's id for feluccas → { x, goal, from, loads, age, months, ... }
let game = null;
const hulls = [];

// Everything that one cedar boat carries, or one load on feluccas.
function whatSails() {
  const sailing = new Map();
  for (const load of loadsOnTheRiver()) {
    if (load.by !== "donkey") {
      const key = load.by === "boat" ? "boat " + load.boat : load.id;
      sailing.set(key, [...(sailing.get(key) || []), load]);
    }
  }
  return sailing;
}
const farthest = (loads) =>
  loads.reduce((best, load) =>
    load.months > best.months || (load.months === best.months && load.n > best.n) ? load : best,
  );

// `atOnce` when a saved game opens, so that nobody has to come from anywhere.
function follow(key, loads, atOnce) {
  const load = farthest(loads);
  let boat = boats.get(key);
  // Home from her last voyage, and loaded again.
  const again = boat?.arrived && load.months === load.of;
  if (!boat || again) {
    const cedar = load.by === "boat";
    boat = {
      from: load.from,
      by: load.by,
      group: load.by === "boat" ? load.boat : load.id,
      age: 0,
      months: load.months,
      x: again ? boat.x : load.from + (goalOf(load) - load.from) * ((load.of - load.months) / load.of),
    };
    boat.fleetBoat = boatOf(load);
    boat.together = cedar ? 1 : Math.min(MOST_TOGETHER, needed(load.metal, load.n));
    boat.hulls = Array.from({ length: boat.together }, (_, place) => ({ place }));
    if (cedar && load.months === load.of) {
      startLoading(boat, load.boat, atOnce);
    }
    boats.set(key, boat);
  }
  if (boat.months !== load.months) {
    boat.months = load.months;
    boat.age = 0;
  }
  Object.assign(boat, {
    goal: goalOf(load),
    loads: loads.map(({ id, metal, n, to }) => ({ id, metal, n, to })),
  });
  // She only goes to another quay once there's nothing left for her at this one.
  if (boat.quay && load.months === load.of && !loads.some(({ from }) => from === boat.quay.from)) {
    moveQuay(boat.quay, load.from);
  }
  boat.pieces = piecesOf(loads, boat.together);
  const drifted = 0.9 * (1 - Math.exp(-boat.age / A_MONTH));
  boat.wants = boat.from + (boat.goal - boat.from) * ((load.of - load.months + drifted) / load.of);
}

// The oars of a cedar boat that is being rowed, all pulling together.
export function drawOars({ position, rotation, scale }, time) {
  const size = scale.x;
  const sin = Math.sin(rotation.y);
  const cos = Math.cos(rotation.y);
  const stroke = time * 2.2;
  const lift = Math.max(0, Math.cos(stroke)) * 0.07;
  for (const { x, y, z, side } of OARS) {
    putThing(
      "oar",
      position.x + (x * cos + z * sin) * size,
      position.y + y * size + lift,
      position.z + (z * cos - x * sin) * size,
      rotation.y + (side < 0 ? Math.PI : 0) + Math.sin(stroke) * 0.38 * side,
      size,
    );
  }
}

// Feluccas sail together, one behind another. Each sets off as soon as there's room for it on the water.
function sailOn(boat, id, seconds, time) {
  boat.age += seconds;
  const way = Math.sign(boat.goal - boat.from) || 1;
  const kind = boat.by === "felucca" ? "felucca" : "cedarBoat";
  const [long, wide] = hullSize(kind, (boat.by === "felucca" ? FELUCCA : CEDAR).size);
  const start = boat.d ?? way * SETS_OFF; // from the quay, if she was tied up at one
  boat.hulls = boat.hulls.filter((hull) => {
    const behind = boat.arrived ? 0 : way * hull.place * APART;
    const left = boat.wants - behind - (hull.x ?? boat.x);
    const name = `load ${id} ${hull.place}`;
    if (hull.x === undefined) {
      if (left * way < 0 || !clearWater(name, boat.x, start, long, wide)) {
        return true;
      }
      hull.x = boat.x;
    }
    const speed = way * clamp(left * way * 1.5, 0, SPEED); // never backwards
    const ship = sailsOn(name, {
      ...{ x: hull.x, d: start, speed, long, wide, seconds, lane: way * LANE },
      mayStop: kind === "felucca" || way > 0, // the others are rowed
      until: boat.wants - behind,
    });
    hull.x = ship.x;
    if (hull.place === 0) {
      boat.x = ship.x;
    }
    if (boat.arrived && Math.abs(boat.goal - hull.x) < 0.15) {
      return false; // it only had to be seen to arrive
    }
    if (landShows(hull.x)) {
      drawBoat(boat, ship, way, time, hull.place, name);
    }
    return true;
  });
}

let drawn = 0;
function drawBoat(boat, ship, way, time, place, name) {
  const number = drawn++;
  const { x } = ship;
  const z = riverZ(x) + ship.d;
  const y =
    waterTop() +
    Math.sin(time * 1.5 + boat.from + number * 1.7) * 0.02 -
    (boat.by === "felucca" ? lowInTheWater() : lowWhenWorn(boat.fleetBoat));
  const { size, deck, hold } = boat.by === "felucca" ? FELUCCA : CEDAR;
  const rowing = boat.by !== "felucca" && way < 0; // the wind comes from the north
  const hull = (hulls[number] ??= addMesh(models.felucca, paintedMaterial));
  const torn = boat.fleetBoat && sailIsTorn(boat.fleetBoat);
  const kind = boat.by === "felucca" ? "felucca" : torn ? "cedarBoatTorn" : "cedarBoat";
  hull.geometry = rowing ? models.cedarBoatRowing : models[underSail(kind, name)];
  hull.scale.setScalar(size);
  hull.visible = true;
  hull.position.set(x, y, z);
  hull.rotation.y = headingOf(ship, way);
  noteBoat(boat.by === "felucca" ? "felucca" : "cedarBoat", x, z, hull.rotation.y, size);
  if (!rowing) {
    const crew = boat.by === "felucca" ? "felucca" : "cedarBoat";
    manBoat(crew, name, boat.group + place, x, y, z, hull.rotation.y, size);
  }
  const sin = Math.sin(hull.rotation.y);
  const cos = Math.cos(hull.rotation.y);
  // A place on board, as far to the side and as far forward as in the model.
  const onBoard = (side, forward) => [
    x + (side * cos + forward * sin) * size,
    z + (forward * cos - side * sin) * size,
  ];
  boat.pieces.forEach((thing, i) => {
    const [barX, barZ] = onBoard(((i % 2) - 0.5) * 0.5, hold[Math.floor(i / 2) % 3]);
    putThing(
      CARGO[thing],
      barX,
      y + deck + Math.floor(i / 6) * 0.08,
      barZ,
      hull.rotation.y + Math.PI / 2,
      sizeAboard(thing),
    );
  });
  if (rowing) {
    drawOars(hull, time + number);
  }
}

// For the labels: where each boat is, what she carries and where to. `quay` is the boat's id while she's being loaded.
export const metalBoats = () =>
  [...boats].map(([id, { x, quay, loads }]) => ({
    id,
    x: quay?.x ?? x,
    z: riverZ(quay?.x ?? x) + (quay?.d ?? 0),
    loads,
    quay: quay?.tied ? quay.boat : undefined,
  }));
// Where the pharaoh finds a boat that's being loaded.
export const quayOf = (boatId) => boats.get("boat " + boatId)?.quay;

export function animateMetals(seconds, time) {
  const opened = game !== state;
  if (opened) {
    game = state;
    boats = new Map();
  }
  const found = copperFound();
  showMines(seconds);
  // What goes by donkey is in donkey-trains.js.
  const sailing = whatSails();
  sailing.forEach((loads, key) => follow(key, loads, opened));
  hulls.forEach((hull) => (hull.visible = false));
  drawn = 0;
  for (const [key, boat] of boats) {
    const loads = sailing.get(key);
    const lost = boat.loads.find(({ id }) => sankWith(id));
    // Nobody at the palace knows yet that she has gone down.
    if (lost && state.fleet.news?.load !== lost.id) {
      boats.delete(key); // only the wreck is left, and boatyard.js draws it
      continue;
    }
    if (boat.quay) {
      if (loads?.some((load) => load.months === load.of)) {
        animateLoading(boat, seconds, time);
        continue;
      }
      // She's off. What was still on the bank has been put on board, unless all of it was taken off her.
      Object.assign(boat, castOff(boat.quay));
      boat.hulls = boat.x === undefined ? [] : [{ place: 0, x: boat.x }];
      delete boat.quay;
    }
    if (lost) {
      boat.wants = boat.x;
    } else if (!loads) {
      boat.wants = boat.goal;
      boat.arrived = true;
    }
    sailOn(boat, key, seconds, time);
    if (!boat.hulls.length) {
      boats.delete(key);
    }
  }
  if (found && state.at.copper) {
    const { x, z } = workSpot("copper");
    smokeOf(x - 1.9, z + 0.1, time, 1);
    smokeOf(x - 2.6, z + 0.1, time + 4, 0.9);
  }
  // A city's fires are lit when there's metal to work.
  for (const crew of crewsInShops().filter(({ place }) => METAL_SHOPS[place])) {
    const { x, z } = cityModels[crew.city];
    const metal = METAL_SHOPS[crew.place];
    const busy =
      metalIn(crew.city, metal) ||
      loadsOnTheRiver().some((load) => load.by !== "donkey" && load.metal === metal && load.to === crew.city);
    if (x !== undefined && busy) {
      smokeOf(x + 0.8, z, time + crew.id, 1.3);
    }
  }
}
