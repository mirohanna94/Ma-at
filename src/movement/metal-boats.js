// The boats that carry goods to the cities that work them, and papyrus to the palace, and the smoke of the furnaces. Heavy
// goods are on the pharaoh's cedar boats, and light ones on feluccas.
import { cityModels } from "../art/city-models.js";
import { putThing } from "../art/river-life-models.js";
import { CARGO_DECK, OARS } from "../art/sailing-boats.js";
import { addMesh, models, paintedMaterial } from "../art/shapes.js";
import { showCopperMine } from "../art/workplaces.js";
import { clamp } from "../lib/maths.js";
import { riverZ, workSpot } from "../map/geography.js";
import { riverHalfWidth } from "../map/river-shape.js";
import { crewsInShops } from "../rules/city-crews.js";
import { sankWith } from "../rules/boats.js";
import { feluccasKnown, needed, needMending } from "../rules/feluccas.js";
import { copperFound, goalOf, loadsOnTheRiver, metalIn } from "../rules/metals.js";
import { state } from "../rules/state.js";
import { METAL_SHOPS } from "../rules/workshops.js";
import { smokeOf } from "./desert-life.js";
import { landShows, waterTop } from "./river-people.js";

const SPEED = 5; // when a month has passed, the boat catches up with where it ought to be
const A_MONTH = 40; // seconds that it takes to drift most of a month's way while the pharaoh looks on
export const CEDAR_SIZE = 0.38;
const FELUCCA = { size: 0.32, deck: 0.4 * 0.32, hold: [-0.55, -0.25, 0.25] };
const CEDAR = { size: CEDAR_SIZE, deck: CARGO_DECK * CEDAR_SIZE, hold: [-0.35, 0.05, 1.75] };
const APART = 1.35;
const MOST_TOGETHER = 4;
const LOW = 0.07;

// Rotten feluccas take in water, for anybody who looks.
export const lowInTheWater = () => (feluccasKnown() && needMending() ? LOW : 0);

const CARGO = {
  gold: "goldBar",
  copper: "copperBar",
  papyrus: "papyrusRolls",
  linen: "linenBale",
  acacia: "acaciaLogs",
};

let boats = new Map(); // load id → { x, goal, from, metal, bars, age, months }
let game = null;
const hulls = [];

function follow(load) {
  let boat = boats.get(load.id);
  if (!boat) {
    boat = {
      from: load.from,
      goal: goalOf(load),
      metal: load.metal,
      by: load.by,
      age: 0,
      months: load.months,
    };
    boat.x = load.from + (boat.goal - load.from) * ((load.of - load.months) / load.of);
    Object.assign(boat, { amount: load.n, to: load.to });
    boat.together = load.by === "felucca" ? Math.min(MOST_TOGETHER, needed(load.metal, load.n)) : 1;
    boat.bars = clamp(Math.round((load.n * 1.5) / Math.sqrt(boat.together)), 1, 9);
    boats.set(load.id, boat);
  }
  if (boat.months !== load.months) {
    boat.months = load.months;
    boat.age = 0;
  }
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

function sail(boat, seconds, time) {
  boat.age += seconds;
  const left = boat.wants - boat.x;
  boat.x += Math.sign(left) * Math.min(Math.abs(left), SPEED * seconds);
  if (!landShows(boat.x)) {
    return;
  }
  // Feluccas sail together, one behind another.
  for (let i = 0; i < boat.together; i++) {
    drawBoat(boat, i, time);
  }
}

let drawn = 0;
function drawBoat(boat, place, time) {
  const number = drawn++;
  const way = Math.sign(boat.goal - boat.from) || 1;
  const x = boat.x - way * place * APART;
  // Out in the river, but beside the bank where it sets off and where it lands.
  const nearEnd = Math.min(Math.abs(x - boat.from), Math.abs(x - boat.goal));
  const across = (0.55 - (place % 2) * 0.22) * (1 - 0.5 * clamp(nearEnd / 3, 0, 1));
  const z = riverZ(x) + across * riverHalfWidth(x);
  const y =
    waterTop() +
    Math.sin(time * 1.5 + boat.from + place * 1.7) * 0.02 -
    (boat.by === "felucca" ? lowInTheWater() : 0);
  const slope = riverZ(x + 0.1) - riverZ(x);
  const { size, deck, hold } = boat.by === "felucca" ? FELUCCA : CEDAR;
  const rowing = boat.by !== "felucca" && way < 0; // the wind comes from the north
  const hull = (hulls[number] ??= addMesh(models.felucca, paintedMaterial));
  hull.geometry = boat.by === "felucca" ? models.felucca : rowing ? models.cedarBoatRowing : models.cedarBoat;
  hull.scale.setScalar(size);
  hull.visible = true;
  hull.position.set(x, y, z);
  hull.rotation.y = Math.atan2(way, way * slope * 10);
  const sin = Math.sin(hull.rotation.y);
  const cos = Math.cos(hull.rotation.y);
  // A place on board, as far to the side and as far forward as in the model.
  const onBoard = (side, forward) => [
    x + (side * cos + forward * sin) * size,
    z + (forward * cos - side * sin) * size,
  ];
  for (let i = 0; i < boat.bars; i++) {
    const [barX, barZ] = onBoard(((i % 2) - 0.5) * 0.5, hold[Math.floor(i / 2) % 3]);
    putThing(
      CARGO[boat.metal],
      barX,
      y + deck + Math.floor(i / 6) * 0.08,
      barZ,
      hull.rotation.y + Math.PI / 2,
      boat.metal in { gold: 1, copper: 1 } ? 1.6 : 1,
    );
  }
  if (rowing) {
    drawOars(hull, time + number);
  }
}

// For the labels: where each boat is, what it carries and where to.
export const metalBoats = () =>
  [...boats].map(([id, { x, metal, amount, to }]) => ({ id, x, z: riverZ(x), metal, amount, to }));

export function animateMetals(seconds, time) {
  if (game !== state) {
    game = state;
    boats = new Map();
  }
  const found = copperFound();
  showCopperMine(found);
  // What goes by donkey is in donkey-trains.js.
  const loads = loadsOnTheRiver().filter((load) => load.by !== "donkey");
  loads.forEach(follow);
  hulls.forEach((hull) => (hull.visible = false));
  drawn = 0;
  for (const [id, boat] of boats) {
    if (sankWith(id)) {
      boats.delete(id); // only the wreck is left, and boatyard.js draws it
      continue;
    }
    if (!loads.some((load) => load.id === id)) {
      boat.wants = boat.goal; // it has arrived, and only has to be seen to
      if (Math.abs(boat.goal - boat.x) < 0.05) {
        boats.delete(id);
        continue;
      }
    }
    sail(boat, seconds, time);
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
      metalIn(crew.city, metal) || loads.some((load) => load.metal === metal && load.to === crew.city);
    if (x !== undefined && busy) {
      smokeOf(x + 0.8, z, time + crew.id, 1.3);
    }
  }
}
