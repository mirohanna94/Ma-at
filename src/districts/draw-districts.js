// Draws the quarters of the guilds, and the signs of what a city loves about its god, on the map. Everything is built where it stands,
// row by row, and taken down the same way: when a guild begins, dies or changes. Who does the work is in district-people.js.
import { InstancedMesh, Object3D } from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { buildCopiesInRows, buildInRows } from "../art/being-built.js";
import { harmOfPlot } from "../art/city-harm.js";
import { grownCities, houseTop, STREET_LEVEL } from "../art/great-city.js";
import { addMesh, builtMaterial } from "../art/shapes.js";
import { world } from "../art/stage.js";
import { aged } from "../art/worn.js";
import { clamp } from "../lib/maths.js";
import { HOUSE_SIZE } from "../map/city-plan.js";
import { YARD } from "../map/district-ground.js";
import { unevenness } from "../map/land-spots.js";
import { view } from "../movement/camera.js";
import { state } from "../rules/state.js";
import { FACET_CORNERS } from "./facet-corner.js";
import { quartersNow, shownFacet } from "./quarters-now.js";
import { oldWalls, TRADE_BUILDINGS, yardGround } from "./trade-buildings.js";

const TAKES = { walls: 18, hall: 75, more: 40, done: 45, roof: 7, facet: 30 }; // seconds, while somebody looks on
const STAGGERED = 45; // seconds between the first roof and the last
const ROWS = 16;
const FLOOR = STREET_LEVEL - 0.004;
const NEW_HOUSE = 0.02; // a house has to be finished before anything lies on its roof
const FAR = 9; // how far outside the picture they are still kept up to date
const TOKEN_IN_YARD = { x: -1.28, z: 0.72 };

const place = new Object3D();
const shapes = new Map();
function shapeOf(name, make) {
  if (!shapes.has(name)) {
    shapes.set(name, aged(mergeGeometries(make().map((part) => (part.index ? part.toNonIndexed() : part)))));
  }
  return shapes.get(name);
}

// One thing that is built and taken down again: { share }, from 0 to 1.
function standing(name, make, spot, takes) {
  const mesh = addMesh(shapeOf(name, make), builtMaterial, spot.x, FLOOR, spot.z, spot.turn);
  mesh.scale.setScalar(HOUSE_SIZE);
  const rows = buildInRows(mesh, { rows: ROWS, colour: "#d8bd8c" });
  rows.set(0);
  return {
    share: 0,
    step(goal, seconds) {
      const before = this.share;
      this.share += clamp(goal - before, -seconds / takes, seconds / takes);
      if (this.share !== before) {
        rows.set(this.share);
      }
    },
    high: mesh.geometry.boundingBox?.max.y ?? 0,
    clear: () => world.remove(mesh),
  };
}

// ---- What lies on the roofs of one trade's streets ----

function roofsOf(trade, city, side) {
  const { roofs } = TRADE_BUILDINGS[trade];
  const plots = city.plan.plots
    .map((plot, number) => ({
      plot,
      number,
      luck: unevenness(number, 17),
      late: unevenness(number, 23),
      share: 0,
    }))
    .filter(({ plot }) => plot.district === side);
  const kinds = roofs.map((make, kind) => {
    const mine = plots.filter(({ number }) => number % roofs.length === kind);
    // Each has to know how far it is, so they can't share a shape with another street.
    const copies = new InstancedMesh(
      shapeOf(trade + ".roof" + kind, make).clone(),
      builtMaterial,
      Math.max(1, mine.length),
    );
    copies.castShadow = copies.receiveShadow = true;
    copies.frustumCulled = false;
    world.add(copies);
    const laid = buildCopiesInRows(copies, { rows: 5, colour: "#c4a071" });
    mine.forEach(({ plot }, i) => {
      place.position.set(plot.x, FLOOR + houseTop(plot) - 0.006, plot.z);
      place.rotation.set(0, plot.turn, 0);
      place.scale.set((plot.wide / 0.44) * HOUSE_SIZE, HOUSE_SIZE, HOUSE_SIZE);
      place.updateMatrix();
      copies.setMatrixAt(i, place.matrix);
      laid.set(i, 0);
    });
    return { copies, laid, mine };
  });
  let since = 0;
  return {
    step(part, seconds) {
      since += seconds;
      for (const { copies, laid, mine } of kinds) {
        let any = false;
        mine.forEach((one, i) => {
          const { plot, number, luck, late } = one;
          const lives = plot.from + NEW_HOUSE < city.size && plot.until > city.size;
          const harm = lives && harmOfPlot(city, number, plot);
          const whole = lives && !harm.caught && !harm.empty;
          const goal = whole && luck < part && since >= late * STAGGERED ? 1 : 0;
          // What lies on a house that burns is gone at once.
          one.share = whole
            ? one.share + clamp(goal - one.share, -seconds / TAKES.roof, seconds / TAKES.roof)
            : 0;
          laid.set(i, one.share);
          any ||= one.share > 0;
        });
        copies.visible = any;
      }
    },
    gone: () => plots.every(({ share }) => share === 0),
    clear: () => kinds.forEach(({ copies }) => world.remove(copies)),
  };
}

// ---- One quarter ----

function guildAt(trade, city, side, spot) {
  const { hall, more, done, main } = TRADE_BUILDINGS[trade];
  return {
    trade,
    main,
    hall: standing(trade + ".hall", hall, spot, TAKES.hall),
    more: standing(trade + ".more", more, spot, TAKES.more),
    done: standing(trade + ".done", done, spot, TAKES.done),
    roofs: roofsOf(trade, city, side),
  };
}
const partsOf = ({ hall, more, done }) => [hall, more, done];

const all = []; // every quarter there is: { city, side, spot, ground, ruin, now, open, stands }
const shrines = []; // { city, id, spots, stands }

export function buildDistricts() {
  for (const city of grownCities) {
    const { plan } = city;
    const spotOf = ({ u, v }) => ({ ...plan.toMap(u, v), turn: plan.facing });
    for (const yard of plan.yards) {
      const spot = spotOf(yard);
      all.push({
        ...{ city, side: yard.side, spot, stands: null, now: null },
        from: plan.reachedAt(yard.u, yard.v),
        ground: standing("yard", () => yardGround(YARD.wide, YARD.deep), spot, TAKES.walls),
        ruin: standing("ruin", oldWalls, spot, TAKES.walls),
      });
    }
    if (plan.shrines) {
      const inYards = plan.yards.map((yard) => {
        const { x, z, turn } = spotOf(yard);
        const [cos, sin] = [Math.cos(turn), Math.sin(turn)];
        const [dx, dz] = [TOKEN_IN_YARD.x * HOUSE_SIZE, TOKEN_IN_YARD.z * HOUSE_SIZE];
        return {
          x: x + dx * cos + dz * sin,
          z: z - dx * sin + dz * cos,
          turn,
          from: plan.reachedAt(yard.u, yard.v),
        };
      });
      const inTown = plan.shrines.tokens.map((one) => ({
        ...spotOf(one),
        from: plan.reachedAt(one.u, one.v),
      }));
      shrines.push({
        city,
        corner: spotOf(plan.shrines.corner),
        tokens: [...inTown, ...inYards],
        stands: null,
      });
    }
  }
}

function stepQuarter(quarter, now, seconds) {
  const { city, side, spot, ground, ruin } = quarter;
  quarter.now = now;
  quarter.open = city.size > 0 && (!!now || city.size > quarter.from);
  ground.step(quarter.open ? 1 : 0, seconds);
  // Whoever was there before is gone from it before the next begin to build.
  const { stands } = quarter;
  if (
    stands &&
    stands.trade !== now?.trade &&
    partsOf(stands).every(({ share }) => !share) &&
    stands.roofs.gone()
  ) {
    [...partsOf(stands), stands.roofs].forEach((one) => one.clear());
    quarter.stands = null;
  }
  ruin.step(quarter.open && !now && !quarter.stands ? 1 : 0, seconds);
  if (!quarter.stands && now && (ruin.share === 0 || seconds > TAKES.walls)) {
    ruin.step(0, seconds);
    quarter.stands = guildAt(now.trade, city, side, spot);
  }
  const mine = quarter.stands;
  if (mine) {
    const stays = quarter.open && mine.trade === now?.trade;
    mine.hall.step(stays ? 1 : 0, seconds);
    mine.more.step(stays && now.whole && (mine.hall.share === 1 || mine.more.share) ? 1 : 0, seconds);
    mine.done.step(stays && now.done && mine.more.share === 1 ? 1 : 0, seconds);
    mine.roofs.step(stays ? now.roofs : 0, seconds);
  }
}

function stepShrine(shrine, id, seconds) {
  const { city, corner, tokens } = shrine;
  if (shrine.stands && shrine.stands.id !== id && shrine.stands.parts.every(({ share }) => !share)) {
    shrine.stands.parts.forEach((one) => one.clear());
    shrine.stands = null;
  }
  if (!shrine.stands && id) {
    const { corner: large, token } = FACET_CORNERS[id];
    shrine.stands = {
      id,
      parts: [
        Object.assign(standing("facet." + id, large, corner, TAKES.facet), { from: 0 }),
        ...tokens.map((spot) =>
          Object.assign(standing("token." + id, token, spot, TAKES.facet), { from: spot.from }),
        ),
      ],
    };
  }
  shrine.stands?.parts.forEach((part) =>
    part.step(city.size > Math.max(0, part.from) && shrine.stands.id === id ? 1 : 0, seconds),
  );
}

export const allQuarters = all;
export const allShrines = shrines;
const LONG = 9999; // what nobody watched has been finished long ago

let game;
let turn;
const facets = new Map();
export function animateDistricts(seconds) {
  if (!state.cities) {
    return;
  }
  const isNew = game !== state.cities;
  game = state.cities;
  if (isNew || turn !== state.turn) {
    turn = state.turn;
    shrines.forEach(({ city }) => facets.set(city.plan.index, shownFacet(city.plan.index)));
  }
  const inSight = ({ city }) =>
    Math.abs(city.plan.middle.x - view.x) < city.plan.middle.reach + FAR + view.d * 1.15;
  for (const quarter of all) {
    const sees = inSight(quarter);
    if (sees || isNew) {
      const now = quartersNow(quarter.city.plan.index)[quarter.side];
      const passed = isNew || !quarter.seen ? LONG : seconds;
      // Twice, because the old walls have to go before the new ones come.
      stepQuarter(quarter, now, passed);
      if (passed === LONG) {
        [1, 2, 3].forEach(() => stepQuarter(quarter, now, passed));
      }
    }
    quarter.seen = sees;
  }
  for (const shrine of shrines) {
    const sees = inSight(shrine);
    if (sees || isNew) {
      stepShrine(shrine, facets.get(shrine.city.plan.index), isNew || !shrine.seen ? LONG : seconds);
    }
    shrine.seen = sees;
  }
}
