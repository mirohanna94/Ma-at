// A stay in a city, as it stands on the map (src/art/great-city.js). The camera comes down into it, the places to go
// have signs, and it flies to where the pharaoh is going. It is the same city that you see from far away, so nothing opens or
// closes. What happens there is in src/events/thebes.js and
// src/events/walk-into-city.js.
import { cutTheWay, cuttingTakes, placesInTheWay } from "../canals/woods-in-the-way.js";
import { wayCutSoFar } from "../roads/road-progress.js";
import { GROWN, woods } from "../rules/acacia.js";
import { camera } from "../art/stage.js";
import { raidOrder, revoltOrder } from "../map/city-harm.js";
import { grownCities, housesBeingBuilt } from "../art/great-city.js";
import { showLand } from "../art/living-land.js";
import { byId, make } from "../lib/dom.js";
import { clamp, lerp, TAU } from "../lib/maths.js";
import { FLOOR_HEIGHT, HOUSE_SIZE, LARGEST } from "../map/city-plan.js";
import { GREAT_CITY, TEMPLE_FRONT } from "../map/great-city.js";
import { CITY_SPOTS, riverZ } from "../map/geography.js";
import { cityPlans } from "../map/growing-cities.js";
import { roadAt } from "../map/road-lines.js";
import { viewGoal } from "../movement/camera.js";
import { screenAt } from "../movement/picking.js";
import { kindOf, PAVED, ROADS, roadStore, seasonsOf } from "../roads/roads.js";
import { landMemory, MOST_DITCHES, MOST_FARMS } from "../rules/land.js";
import { LANDMARK_AT, MOST_SETTLED } from "../rules/settlements.js";
import { MEMPHIS } from "../rules/masons.js";
import { state } from "../rules/state.js";
import { SETTLEMENTS } from "../text/settlements.js";
import { endStroll, keepInTown, signReach, startStroll, strollOn } from "./city-stroll.js";
import { insideOf } from "./inside-cities.js";
import { offerGardens, stopGardening } from "./move-gardens.js";
import { spreadSigns } from "./spread-signs.js";

const FLIGHT = 2600;
const GLIDES = 1300;
const BY_ITSELF = 1100; // the city alone for a moment, before anybody speaks

// Where each place is, in houses of the city, and how the camera sees it: how far off, how high (0 is level) and how far to the
// side. In a small town they are closer together.
const THEBES = {
  temple: { u: 0, v: TEMPLE_FRONT - 1.5, d: 11, el: 0.44, side: 0.35 },
  quay: { u: 0, v: 0.8, d: 9, el: 0.5, side: -0.7 },
  market: { u: 10.5, v: 5, d: 7.5, el: 0.62, side: 0.3 },
  house: { u: -8.4, v: 3.4, d: 7, el: 0.52, side: 0.5 },
  streets: { u: -5, v: 2.6, d: 7, el: 0.7, side: -0.4 },
  lessons: { u: 8.8, v: 11, d: 7.5, el: 0.62, side: 0.5 },
  life: { u: -9.5, v: 10, d: 7.5, el: 0.62, side: -0.5 },
  granary: { u: 4.4, v: 14, d: 8.5, el: 0.8, side: -0.5 },
  camp: { u: 11, v: 15, d: 8.5, el: 0.72, side: 0.4 },
  south: { u: 15.5, v: 7.5, d: 9, el: 0.62, side: 0.3 },
  north: { u: -15, v: 6, d: 9, el: 0.62, side: -0.3 },
  bread: { u: -7, v: 4.6, d: 5.5, el: 0.62, side: 0.3 },
  well: { u: -5, v: 3.6, d: 5.5, el: 0.7, side: -0.2 },
  fight: { u: -3.6, v: 2.2, d: 5.5, el: 0.62, side: 0.6 },
  child: { u: -6.4, v: 1.6, d: 5.5, el: 0.62, side: 0 },
  grown: { u: -4.4, v: 1.2, d: 5.5, el: 0.62, side: 0.2 },
};
// Memphis is smaller, and the quarters of its guilds stay where they are while it grows.
const MEMPHIS_PLACES = {
  temple: { u: 0, v: 3.4, d: 7.5, el: 0.42, side: 0.35 },
  quay: { u: 0, v: 0.5, d: 6, el: 0.46, side: -0.5 },
  market: { u: -7, v: 4.4, d: 5.5, el: 0.62, side: 0.3 },
  house: { u: -4.9, v: 2.2, d: 5, el: 0.6, side: 0.4 },
  streets: { u: -6.4, v: 0.6, d: 5, el: 0.66, side: -0.3 },
  lessons: { u: 4.2, v: 6.4, d: 5.5, el: 0.7, side: 0.3 },
  life: { u: -4.2, v: 5.8, d: 5.5, el: 0.7, side: -0.4 },
  camp: { u: -9.2, v: 7.2, d: 6, el: 0.66, side: -0.4 },
  south: { u: 2.86, v: 2.4, d: 4.6, el: 0.62, side: 0.25 },
  north: { u: -5.55, v: 10.1, d: 4.8, el: 0.76, side: -0.2 },
};
// `arrive` is what you see first, and `views` are the ones with signs to choose from. `spreads` if places are further apart in a
// larger town, and `far` is the size at which the whole city needs the whole distance. The other cities: inside-cities.js.
const INSIDES = {
  thebes: {
    index: GREAT_CITY,
    spots: THEBES,
    spreads: true,
    far: LARGEST,
    nearest: 0.55,
    views: {
      thebes: { u: 0, v: 6.5, d: 21, el: 0.6, side: 0, all: true },
      street: { u: -5.4, v: 3, d: 8.5, el: 0.78, side: 0 },
    },
  },
  mem: {
    index: MEMPHIS,
    spots: MEMPHIS_PLACES,
    far: 0.6,
    nearest: 0.86,
    // first low over the river, with the pyramids behind the town
    arrive: { u: -0.5, v: 3, d: 15, el: 0.175, side: 0.42, all: true },
    views: { all: { u: -0.6, v: 4.6, d: 12.5, el: 0.62, side: 0.12, all: true } },
    // Then you go through it yourself, from the landing on, and may go this far.
    stroll: {
      from: { u: 0.9, v: 2.6, d: 5.4, el: 0.46, side: 0.1 },
      bounds: { u0: -9.6, v0: 0.2, u1: 9, v1: 11 },
    },
  },
};

let open; // { inside, city, signs, tap, before, flight, covered, shift, frame, last, strolls } while the pharaoh is there

export const cityIsOpen = () => !!open;
export const loadCityEarly = () => {}; // it is always there

const wait = (time) => new Promise((done) => setTimeout(done, window.__fast ? 0 : time));
const upright = () => innerHeight > innerWidth;

function placeOf({ u, v }) {
  const { inside, city } = open;
  if (!inside.spreads) {
    return city.plan.toMap(u, v);
  }
  const spread = clamp(0.35 + (0.65 * (city.size - 0.2)) / (LARGEST - 0.35), 0.35, 1);
  return city.plan.toMap(u * spread, v > 4 ? 4 + (v - 4) * spread : v);
}

function fly(spot) {
  const { x, z } = placeOf(spot);
  const { inside, city } = open;
  const around = city.plan.facing + spot.side;
  const allOfIt = !!spot.all;
  const town = clamp(city.size / inside.far, inside.nearest, 1);
  const goal = {
    x,
    z: z - riverZ(x) * 0.6,
    d: spot.d * (upright() ? (allOfIt ? 1.95 : 1.35) : 1) * (allOfIt ? town : 1),
    el: spot.el,
    az: around + Math.round((viewGoal.az - around) / TAU) * TAU,
  };
  flyTo(goal);
}

const flyTo = (goal, takes = FLIGHT) =>
  (open.flight = { from: { ...viewGoal }, goal, takes, began: performance.now() });

function advance(now) {
  if (!open) {
    return;
  }
  const { flight, covered, shift, strolls } = open;
  if (strolls) {
    strollOn(Math.min(0.1, (now - (open.last ?? now)) / 1000));
  }
  open.last = now;
  if (flight && open.flight === flight) {
    const quick = window.__fast || matchMedia("(prefers-reduced-motion: reduce)").matches;
    const share = quick ? 1 : clamp((now - flight.began) / flight.takes, 0, 1);
    const eased = share * share * (3 - 2 * share);
    for (const key in flight.goal) {
      viewGoal[key] = lerp(flight.from[key], flight.goal[key], eased);
    }
    if (share === 1) {
      open.flight = undefined;
    }
  }
  // The picture moves out from behind the words.
  shift.x = lerp(shift.x, covered.left * 0.5, 0.08);
  shift.y = lerp(shift.y, covered.bottom * 0.5, 0.08);
  camera.setViewOffset(innerWidth, innerHeight, -shift.x, shift.y, innerWidth, innerHeight);
  placeSigns();
  open.frame = requestAnimationFrame(advance);
}

function putUpSigns(places) {
  open.signs = places.map(({ at, sign, needs }) => {
    const button = make("button", "citysign" + (needs ? " needs" : ""));
    button.type = "button";
    button.append(make("span", "", sign));
    button.onclick = () => open?.tap?.(at);
    return { at, button };
  });
  byId("citysigns").replaceChildren(...open.signs.map(({ button }) => button));
}

function placeSigns() {
  const { signs, covered, flight, strolls } = open;
  byId("citysigns").classList.toggle("flying", !!flight);
  const least = covered.top + 54;
  const spots = signs.map(({ at, button }) => {
    const { x: mapX, z } = placeOf(open.inside.spots[at]);
    const [left, top] = screenAt({ x: mapX, y: FLOOR_HEIGHT, z }, 0.35);
    const half = button.offsetWidth / 2 + 4;
    if (strolls) {
      // Only the places close by, each over itself, and nothing at the edge of the screen.
      const away = Math.hypot(
        ...hereInTown().map((one, i) => one - [open.inside.spots[at].u, open.inside.spots[at].v][i]),
      );
      const seen = left > 20 && left < innerWidth - 20 && top > least && top < innerHeight - 20;
      const near = seen && away < signReach(viewGoal.d / open.closeness);
      button.classList.toggle("far", !near);
      return { x: clamp(left, half + 6, innerWidth - half - 6), y: top, half, off: false, near };
    }
    const x = clamp(left, covered.left + half + 6, innerWidth - half - 6);
    const y = clamp(top, least, innerHeight - covered.bottom - 12);
    return { x, y, half, off: x !== left || y !== top };
  });
  const close = spots.filter(({ near }) => near !== false);
  const up = new Map(spreadSigns(close, least).map((far, i) => [close[i], far]));
  for (const [i, { button }] of signs.entries()) {
    const { x, y, off } = spots[i];
    button.style.setProperty("--up", (up.get(spots[i]) ?? 0) + "px");
    button.classList.toggle("off", off);
    button.style.transform = `translate(${x}px,${y}px) translate(-50%,-100%)`;
  }
}

// Where in the town the view is, in houses.
function hereInTown() {
  return open.city.plan.toPlan(viewGoal.x, viewGoal.z + riverZ(viewGoal.x) * 0.6);
}

// Lets the pharaoh go through the town, and stop where there is one of `places`.
function stroll(places) {
  const { plan } = open.city;
  const { bounds } = open.inside.stroll;
  const wide = (3.75 * plan.templeSize) / HOUSE_SIZE + 0.2;
  const gate = { u0: -wide, u1: wide, v0: plan.templeFront - 0.1 };
  open.strolls = true;
  open.closeness = upright() ? 1.35 : 1;
  const inTown = ({ x, z }) => {
    const spot = plan.toMap(...keepInTown(plan.toPlan(x, z + riverZ(x) * 0.6), bounds, gate));
    return { x: spot.x, z: spot.z - riverZ(spot.x) * 0.6 };
  };
  const moved = () => {
    open.flight = undefined;
    if (!open.setOff) {
      open.setOff = true;
      document.body.classList.add("setoff");
      cityMakesRoom();
    }
  };
  offerGardens(open.city, moved);
  startStroll({
    plan,
    inTown,
    facing: plan.facing + Math.round((viewGoal.az - plan.facing) / TAU) * TAU,
    scale: open.closeness,
    furthest: open.inside.views.all.d * (upright() ? 1.95 : 1),
    places: places.map(({ at }) => ({ at, ...open.inside.spots[at] })),
    stopAt: (at) => fly(open.inside.spots[at]),
    glideTo([u, v]) {
      const spot = plan.toMap(...keepInTown([u, v], bounds, gate));
      flyTo({ x: spot.x, z: spot.z - riverZ(spot.x) * 0.6 }, GLIDES);
    },
    // As soon as you set off, the camera is yours, and whoever was speaking falls silent.
    moved,
  });
}

function stopStrolling() {
  open.strolls = open.setOff = false;
  document.body.classList.remove("setoff", "strolls");
  stopGardening();
  endStroll();
}

// Comes back once the camera is down there. `name` is "thebes" or the id of a city.
export async function openCityView(name) {
  const inside = INSIDES[name] ?? insideOf(CITY_SPOTS.findIndex(({ id }) => id === name));
  const city = grownCities[inside.index];
  const { dead, at } = state.cities[inside.index];
  if (dead || at || !city.size) {
    return; // the stay is an ordinary conversation over the map
  }
  open = {
    inside,
    city,
    signs: [],
    before: { ...viewGoal },
    covered: { left: 0, bottom: 0, top: 0 },
    shift: { x: 0, y: 0 },
  };
  document.body.classList.add("incity");
  byId("city").hidden = false;
  byId("city").classList.add("on");
  fly(inside.arrive ?? Object.values(inside.views)[0]);
  open.frame = requestAnimationFrame(advance);
  if (inside.arrive) {
    await wait(FLIGHT + BY_ITSELF);
    if (open) {
      fly(inside.stroll?.from ?? Object.values(inside.views)[0]);
    }
  }
  await wait(FLIGHT + BY_ITSELF);
}

export function leaveCity() {
  if (!open) {
    return;
  }
  cancelAnimationFrame(open.frame);
  const { before } = open;
  stopStrolling();
  open = undefined;
  Object.assign(viewGoal, before);
  camera.clearViewOffset();
  document.body.classList.remove("incity", "bysigns");
  byId("citysigns").replaceChildren();
  byId("city").classList.remove("on");
  byId("city").hidden = true;
}

// While something that the pharaoh has had done is being watched (center-stage.js), the city has the whole screen.
export function cityStepsBack() {
  if (open) {
    open.flight = undefined;
    open.covered = { left: 0, bottom: 0, top: 0 };
    open.shift = { x: 0, y: 0 };
  }
}

// Flies to where the pharaoh is going.
export function goToPlace(at) {
  if (open?.inside.spots[at]) {
    stopStrolling();
    putUpSigns([]);
    fly(open.inside.spots[at]);
  }
}

// Puts up the signs, if this is where you choose a place. Gives back the options that are on them.
export function showInCity(signs, options, choose) {
  if (!open) {
    return [];
  }
  const places = signs ? options.filter(({ at }) => open.inside.spots[at]) : [];
  document.body.classList.toggle("bysigns", !!places.length);
  stopStrolling();
  if (places.length) {
    putUpSigns(places);
    if (open.inside.stroll) {
      document.body.classList.add("strolls");
      stroll(places);
    } else {
      fly(open.inside.views[signs]);
    }
  }
  open.tap = (at) => {
    const place = places.find((option) => option.at === at);
    if (place) {
      open.tap = undefined;
      choose(place);
    }
  };
  return places;
}

// Tells the city which part of the screen the words cover.
export function cityMakesRoom() {
  if (!open) {
    return;
  }
  const card = byId("card").getBoundingClientRect();
  const over = !open.setOff;
  const top = Math.max(...["who", "res"].map((name) => byId(name).getBoundingClientRect().bottom));
  open.covered =
    innerWidth > innerHeight
      ? { top, left: over ? card.right : 0, bottom: 0 }
      : { top, left: 0, bottom: over ? innerHeight - card.top : 0 };
}

// Only for a copy of the game that is made for trying out how the city grows (src/rules/great-cities.js).
if (globalThis.maatTrying) {
  // Lays a road as far as `done`, from 0 to 1, and looks at it.
  globalThis.maatTrying.showRoad = (id, done, sand = 0) => {
    globalThis.maatTrying.watching = 0;
    const { list } = roadStore();
    let road = list.find((one) => one.id === id);
    if (!road) {
      road = { id, begun: state.turn, reign: state.reign, king: state.king.n };
      list.push(road);
    }
    Object.assign(road, { done, sand });
    if (done) {
      cutTheWay(id);
    }
    showLand();
    const { x, z } = roadAt(id, { thebes: 0.45, edfu: 0.75, karnak: 0.6 }[id] ?? 0.5);
    const far =
      {
        thebes: 14,
        abydos: 20,
        mine: 22,
        arm: 36,
        edfu: 24,
        wadi: 22,
        sais: 24,
        memphis: 28,
        karnak: 32,
        fayum: 26,
      }[id] ?? 34;
    Object.assign(viewGoal, {
      x,
      z:
        Math.abs(z) > 14 || kindOf(road) === "canal"
          ? z + (kindOf(road) === "canal" ? 4 : 0)
          : z - riverZ(x) * 0.6,
      d: far * (upright() ? 1.5 : 1),
      el: 0.75,
      az: z > riverZ(x) ? Math.PI : 0,
    });
  };
  // Builds the whole of a road in front of you, in less than two minutes.
  const WATCHED = 110; // seconds
  const CUTTING = 60; // of them at most for the trees in the way
  let watching = 0;
  globalThis.maatTrying.watchRoad = (id) => {
    cancelAnimationFrame(watching);
    const store = roadStore();
    globalThis.maatTrying.showRoad(id, 0);
    const road = store.list.find((one) => one.id === id);
    store.now = id;
    const trees =
      kindOf(road) === "canal" ? placesInTheWay(id).filter(({ wood }) => woods().trees[wood]) : [];
    trees.forEach(({ wood, place }) => (woods().trees[wood][place] = GROWN));
    showLand();
    let cut = trees.length ? 0 : 1;
    globalThis.maatTrying.watching = ROADS[id].kind === "sphinx" ? 3 : 1;
    let last = performance.now();
    const step = (now) => {
      const passed = Math.max(0, Math.min(0.1, (now - last) / 1000));
      if (cut < 1) {
        cut += passed / Math.min(CUTTING, 8 + trees.length * 5);
        globalThis.maatTrying.cuts = Math.min(1, cut) * cuttingTakes(id);
        if (cut >= 1) {
          cutTheWay(id);
          delete globalThis.maatTrying.cuts;
          showLand();
        }
      } else {
        road.done = Math.min(1, road.done + passed / WATCHED);
      }
      last = now;
      const share =
        ROADS[id].kind === "sphinx"
          ? road.done < PAVED
            ? road.done / PAVED
            : (road.done - PAVED) / (1 - PAVED)
          : road.done;
      const { x, z } = (cut < 1 && wayCutSoFar().standing[0]) || roadAt(id, share);
      if (!globalThis.maatTrying.held) {
        Object.assign(viewGoal, {
          x,
          z,
          d: 9 * (upright() ? 1.4 : 1),
          el: 0.72,
          az: z > riverZ(x) ? Math.PI : 0,
        });
      }
      globalThis.maatTrying.watched?.(road.done, road.done * seasonsOf(road) * 4);
      if (road.done < 1 && store.now === id && globalThis.maatTrying.watching) {
        watching = requestAnimationFrame(step);
      } else {
        store.now = null;
        globalThis.maatTrying.watching = 0;
      }
    };
    watching = requestAnimationFrame(step);
  };
  // Breaks a city down as a raid from the `north`, the `south` or the `desert`, a `revolt` or `hunger` would, or lets it `heal`.
  const SIDES = { north: -1, south: 1, desert: 0 };
  globalThis.maatTrying.harm = (index, how) => {
    const home = landMemory().cities[index];
    const size = grownCities[index].goal;
    const fire = (most, more) => ({ most, healed: 0, scar: 1, turn: state.turn, size, ...more });
    home.harm ??= {};
    globalThis.maatTrying.healPace = 0.012; // slow enough to see them build
    if (how === "heal") {
      home.tryEmpty = 0;
      for (const one of Object.values(home.harm)) {
        Object.assign(one, { healed: 1, scar: 0.35, turn: state.turn - 8 });
      }
    } else if (how === "hunger") {
      home.tryEmpty = (size - 0.2) * 0.6;
    } else if (how === "revolt") {
      home.harm = { revolt: fire(0.42) };
    } else {
      home.harm = { raid: fire(0.6, { side: SIDES[how] }) };
    }
    globalThis.maatTrying.goThere(index);
    // Closer to the first houses that fall in, or that are built again.
    const { plan, size: now, harm } = grownCities[index];
    const burning = home.harm.raid ?? home.harm.revolt;
    if (burning && how !== "hunger") {
      const order = home.harm.raid ? raidOrder(plan, now, burning.side) : revoltOrder(plan, now);
      const { heal, most: burned } = harm?.raid ?? harm?.revolt ?? {};
      const wanted = ({ number }) =>
        how === "heal" && heal
          ? heal[number] + (order[number] < burned * 0.8 ? 0 : 9)
          : Math.abs(order[number] - 0.14);
      const { plot } = plan.plots
        .map((one, number) => ({ plot: one, number }))
        .reduce((one, other) => (wanted(other) < wanted(one) ? other : one));
      Object.assign(viewGoal, { x: plot.x, z: plot.z - riverZ(plot.x) * 0.6, d: upright() ? 9 : 6 });
    }
  };
  // The farms, small towns and gardens of `share` of the best years, from 0 to 1.
  globalThis.maatTrying.settleLand = (share) => {
    const land = landMemory();
    // Another size is another city, and nothing has happened to it yet.
    for (const home of land.cities) {
      Object.assign(home, { harm: {}, tryEmpty: 0 });
    }
    for (const [field, most] of Object.entries(MOST_FARMS)) {
      const farms = land.farms[field];
      farms.age = Array.from(
        { length: Math.round(most * share * 0.8) },
        (_, i) => 6 + ((i * 7) % 30) * share,
      );
      farms.idle = farms.age.map(() => 0);
    }
    land.ditches = land.wet = Math.round(MOST_DITCHES * share);
    land.settlements = Object.fromEntries(
      Object.keys(SETTLEMENTS)
        .map((id, i) => [id, Math.round(MOST_SETTLED * share * (1 - (i % 4) * 0.12))])
        .filter(([, size]) => size > 2)
        .map(([id, size]) => [
          id,
          { size, most: size, idle: 0, ...(size >= LANDMARK_AT && { landmark: 1 }) },
        ]),
    );
    showLand();
  };
  globalThis.maatTrying.goThere = (index = GREAT_CITY) => {
    const plan = cityPlans[index];
    const { x, z } = plan.toMap(0, index === GREAT_CITY ? 6 : 4);
    const far = index === GREAT_CITY ? 24 : 15;
    Object.assign(viewGoal, {
      x,
      z: z - riverZ(x) * 0.6,
      d: far * (upright() ? 1.65 : 1),
      el: 0.62,
      az: plan.facing,
    });
  };
  // Looks closely at a house that is being built. It takes about two minutes, and more of them follow.
  globalThis.maatTrying.watchHouses = (index = GREAT_CITY) => {
    const city = grownCities[index];
    const sizes = grownCities.map(({ size }) => size);
    const pick = () => {
      const open = housesBeingBuilt(city).filter(({ built }) => built > 0.05 && built < 0.45);
      const near = open.filter(({ plot }) => Math.cos(plot.turn - city.plan.facing) > 0.5);
      // The one with the fewest houses between it and whoever looks.
      const [aheadX, aheadZ] = [Math.sin(city.plan.facing), Math.cos(city.plan.facing)];
      const hiddenBy = ({ plot }) =>
        city.plan.plots.filter(({ x, z, from }) => {
          const [dx, dz] = [x - plot.x, z - plot.z];
          const ahead = dx * aheadX + dz * aheadZ;
          return from < city.size && ahead > 0.1 && ahead < 1 && Math.abs(dx * aheadZ - dz * aheadX) < 0.3;
        }).length;
      return (near.length ? near : open).sort((one, other) => hiddenBy(one) - hiddenBy(other))[0];
    };
    sizes[index] = Math.min(0.79, sizes[index] + 0.05);
    Object.assign(globalThis.maatTrying, { citySize: sizes, cityPace: 0.002 });
    Object.assign(landMemory().cities[index], { harm: {}, tryEmpty: 0 }); // nobody builds in a city that has burned
    globalThis.maatTrying.goThere(index); // only a city in sight has houses to choose from
    showLand();
    const look = (tries) => {
      const house = pick();
      if (house) {
        // The city grows quickly until there is a house to look at, and then at a pace to watch.
        globalThis.maatTrying.cityPace = 0.0001;
        const { x, z } = house.plot;
        const d = upright() ? 4.2 : 3;
        Object.assign(viewGoal, { x, z: z - riverZ(x) * 0.6, d, el: 0.75, az: city.plan.facing });
      } else if (tries) {
        setTimeout(look, 400, tries - 1);
      }
    };
    look(60);
  };
  globalThis.maatTrying.allOfEgypt = () =>
    Object.assign(viewGoal, { x: 52, z: 6, d: upright() ? 110 : 62, el: 0.85, az: 0 });
}
