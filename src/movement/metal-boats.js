// The boats that carry gold and copper bars to the cities that work them, and the smoke of the furnaces.
import { cityModels } from "../art/city-models.js";
import { putThing } from "../art/river-life-models.js";
import { addMesh, models, paintedMaterial } from "../art/shapes.js";
import { showCopperMine } from "../art/workplaces.js";
import { clamp } from "../lib/maths.js";
import { CITY_SPOTS, riverZ, workSpot } from "../map/geography.js";
import { riverHalfWidth } from "../map/river-shape.js";
import { crewsInShops } from "../rules/city-crews.js";
import { sankWith } from "../rules/boats.js";
import { copperFound, loadsOnTheRiver, metalIn } from "../rules/metals.js";
import { state } from "../rules/state.js";
import { SHOPS } from "../rules/workshops.js";
import { smokeOf } from "./desert-life.js";
import { landShows, waterTop } from "./river-people.js";

const SPEED = 5; // when a month has passed, the boat catches up with where it ought to be
const A_MONTH = 40; // seconds that it takes to drift most of a month's way while the pharaoh looks on
const SIZE = 0.3;
const DECK = 0.44;

let boats = new Map(); // load id → { x, goal, from, metal, bars, age, months }
let game = null;
const hulls = [];

function follow(load) {
  let boat = boats.get(load.id);
  if (!boat) {
    boat = { from: load.from, goal: CITY_SPOTS[load.to].x, metal: load.metal, age: 0, months: load.months };
    boat.x = load.from + (boat.goal - load.from) * ((load.of - load.months) / load.of);
    Object.assign(boat, { amount: load.n, to: load.to });
    boat.bars = clamp(Math.round(load.n * 1.5), 1, 9);
    boats.set(load.id, boat);
  }
  if (boat.months !== load.months) {
    boat.months = load.months;
    boat.age = 0;
  }
  const drifted = 0.9 * (1 - Math.exp(-boat.age / A_MONTH));
  boat.wants = boat.from + (boat.goal - boat.from) * ((load.of - load.months + drifted) / load.of);
}

function sail(boat, seconds, time, number) {
  boat.age += seconds;
  const left = boat.wants - boat.x;
  boat.x += Math.sign(left) * Math.min(Math.abs(left), SPEED * seconds);
  if (!landShows(boat.x)) {
    return;
  }
  const { x } = boat;
  const way = Math.sign(boat.goal - boat.from) || 1;
  // Out in the river, but beside the bank where it sets off and where it lands.
  const nearEnd = Math.min(Math.abs(x - boat.from), Math.abs(x - boat.goal));
  const z = riverZ(x) + 0.55 * riverHalfWidth(x) * (1 - 0.5 * clamp(nearEnd / 3, 0, 1));
  const y = waterTop() + Math.sin(time * 1.5 + boat.from) * 0.02;
  const slope = riverZ(x + 0.1) - riverZ(x);
  const hull = (hulls[number] ??= addMesh(models.boat, paintedMaterial));
  hull.scale.setScalar(SIZE);
  hull.visible = true;
  hull.position.set(x, y, z);
  hull.rotation.y = Math.atan2(way, way * slope * 10);
  for (let i = 0; i < boat.bars; i++) {
    putThing(
      boat.metal === "gold" ? "goldBar" : "copperBar",
      x + way * (0.42 - (i % 3) * 0.16),
      y + DECK + Math.floor(i / 3) * 0.1,
      z,
      Math.PI / 2,
      2.2,
    );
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
  let number = 0;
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
    sail(boat, seconds, time, number++);
  }
  if (found && state.at.copper) {
    const { x, z } = workSpot("copper");
    smokeOf(x - 1.9, z + 0.1, time, 1);
    smokeOf(x - 2.6, z + 0.1, time + 4, 0.9);
  }
  // A city's fires are lit when there's metal to work.
  for (const crew of crewsInShops()) {
    const { x, z } = cityModels[crew.city];
    const metal = SHOPS[crew.place];
    const busy =
      metalIn(crew.city, metal) || loads.some((load) => load.metal === metal && load.to === crew.city);
    if (x !== undefined && busy) {
      smokeOf(x + 0.8, z, time + crew.id, 1.3);
    }
  }
}
