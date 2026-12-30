// The city models: houses, temples, statues, flags, ruins, riots and smoke.
import { BufferGeometry, Color, Group, IcosahedronGeometry, SphereGeometry } from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { smokePuff } from "./round-shapes.js";
import { CITY_LOOKS, cityShape, gateHeight, HALF_DEPTH } from "./city-buildings.js";
import { buildInRows } from "./being-built.js";
import { breakDown } from "./breaking.js";
import { highWallShape } from "./high-wall.js";
import { BROKEN_LOOKS, brokenStoneLook, godShapes, goldenLook, tornGod } from "./gods.js";
import { STREET_LEVEL } from "./great-city.js";
import { SANDSTONE } from "./palette.js";
import { addMesh, box, cylinder, material, paint, builtMaterial, placeShape, stamp } from "./shapes.js";
import { world } from "./stage.js";
import { homeOfGod } from "../gods/faith.js";
import { lerp, TAU } from "../lib/maths.js";
import { cityMiddle } from "../map/city-lots.js";
import { CITY_SPOTS, riverZ } from "../map/geography.js";
import { quayEdge } from "../map/river-shape.js";
import { unevenness } from "../map/land-spots.js";
import { scatter } from "../map/scatter.js";
import { RIVERSIDE_CITIES } from "../map/sites.js";
import { frameCount } from "../movement/frame.js";
import { townLook } from "../movement/looks.js";
import { PERSON_SIZE } from "../movement/people.js";
import { beforeFire, beforeGodFalls, isSeenAsHeld, raidWrecks } from "../movement/raid-clock.js";
import { jobPose } from "../movement/poses.js";
import { landHasTurned } from "../movement/season-turn.js";
import { drawPerson } from "../movement/skeleton.js";
import { hatesKing } from "../rules/cities.js";
import { state } from "../rules/state.js";

export let cityModels;
export const ruins = {};

// A city that grows has no walls and houses here: src/art/great-city.js draws them. Its smoke and its place stay.
function hideTheSmallCity({ o, dock, smoke }, hide) {
  if (hide || o.hidden) {
    o.children.filter((part) => !smoke.includes(part)).forEach((part) => (part.visible = !hide));
    dock.visible = !hide;
    o.hidden = hide;
  }
}

export function animateCities(seconds, time) {
  const game = state;
  if (game.cities) {
    game.cities.forEach((city, index) => {
      const model = cityModels[index];
      const rioting = city.stage === 2;
      // Still smoking for a while after it fell.
      const burning = city.held && state.turn - city.held.turn < 2 && !beforeFire(index);
      const wrecked = raidWrecks(index) ?? city.wrecked ?? 0;
      // People put up their walls while you watch, and not between two seasons.
      const mending = model.wreck > wrecked && raidWrecks(index) === undefined;
      const rises = landHasTurned(model.x) ? seconds * 0.12 : 0;
      breakPart(model, index, mending ? Math.max(wrecked, model.wreck - rises) : wrecked);
      showHighWall(model, index, city.at ? city.highWall : null); // great-wall.js has those of the others
      if (model.rise) {
        model.rise = Math.min(0, lerp(model.rise, 0.08, seconds * 1.3));
        model.o.position.y = 0.04 + model.rise;
      }
      const great = !city.at && !city.dead;
      hideTheSmallCity(model, great);
      model.flag.visible = !great && !isSeenAsHeld(city) && !hatesKing(city);
      if (city.statue) {
        // Whoever only cut the name out left the god whole.
        const { crowd, enemy } = city.statue;
        const torn = (crowd || enemy) && !beforeGodFalls(index);
        standGod(model, homeOfGod(index), torn ? howBroken(index, city.statue) : "");
        if (!model.st0.visible) {
          model.st0.visible = true;
          if (frameCount > 30) {
            model.up = -2.2;
          }
        }
        model.up = lerp(model.up, 0, seconds * 0.9);
        model.st0.position.y = model.up;
        model.head.visible = !torn;
        model.damage.visible = !!torn;
        model.st0.visible = !great;
      } else {
        model.st0.visible = false;
      }
      model.hot = lerp(model.hot, rioting || burning ? 1 : 0, seconds * 1.2);
      model.smoke.forEach((puff, index2) => {
        puff.visible = model.hot > 0.05;
        if (!puff.visible) {
          return;
        }
        const rise = (time * 0.16 + index2 / 7) % 1;
        const chimneyX = index2 < 7 ? -0.9 : 0.75;
        puff.position.set(
          chimneyX + rise * 0.9 + Math.sin(index2 * 3 + time) * 0.06,
          0.5 + rise * 3,
          -0.4 + (index2 % 2) * 0.3,
        );
        puff.scale.setScalar((0.35 + rise * 1.5) * model.hot * (rise > 0.8 ? (1 - rise) * 5 : 1));
        puff.rotation.y = index2 + time * 0.3;
      });
      if (rioting) {
        for (let i = 0; i < 16; i++) {
          stamp.position.set(
            model.x - 1 + (i % 6) * 0.4 + (i % 2) * 0.1,
            great ? STREET_LEVEL : 0.08,
            model.z + (great && model.s > 0 ? -1 : 1) * (1.45 + Math.floor(i / 6) * 0.38),
          );
          stamp.rotation.set(0, Math.sin(i * 2.3) * 0.9, 0);
          stamp.scale.setScalar(PERSON_SIZE * 0.95);
          stamp.updateMatrix();
          drawPerson(stamp.matrix, jobPose("protest", time + i * 1.9), townLook(i));
        }
      }
    });
  }
}

// Every city can fall down. `share` is how much of it has: during a raid it grows from 0 to 1, from the gate to the back, and
// afterwards it shrinks again season by season as people put up their walls.
const WRECKED = {
  low: 0.14,
  high: 0.92,
  grain: 1.3,
  jag: 0.16,
  dent: 0.02,
  bare: 0.4,
  soot: 1,
  keep: 0.05,
  scatterOut: 0.2,
};
const FALLS_IN = 0.16;

// The builders' high wall goes up over the old one, in the same place. `broken` is how high it was when it was dug through.
function showHighWall(model, index, wall) {
  if (!wall) {
    if (model.high) {
      model.high.walls.visible = false;
    }
    return;
  }
  model.high ??= {
    walls: addMesh(highWallShape(CITY_SPOTS[index].id), builtMaterial, 0, 0, 0, 0, model.o),
  };
  const { walls } = model.high;
  const goal = wall.broken || wall.done;
  walls.visible = goal > 0;
  model.high.work ??= buildInRows(walls, { rows: 16, brick: 0.12 });
  model.high.work.set(goal);
  breakPart(model.high, index + 20, wall.broken ? (raidWrecks(index) ?? 1) : 0);
}

// Something that can come down: `walls` is the mesh. Both the city and its high wall are one.
function breakPart(model, index, share) {
  if ((model.wreck ?? 0) === share) {
    return;
  }
  model.wreck = share;
  const { geometry } = model.walls;
  if (!model.fall) {
    const { shape, when } = breakDown(geometry, { ...WRECKED, seed: index + 3 });
    model.fall = {
      when,
      from: geometry.attributes.position.array.slice(),
      to: shape.attributes.position.array,
      clean: geometry.attributes.color.array.slice(),
      burnt: shape.attributes.color.array,
    };
  }
  const { when, from, to, clean, burnt } = model.fall;
  const place = geometry.attributes.position;
  const colour = geometry.attributes.color;
  for (let i = 0; i < when.length; i++) {
    const gone = Math.min(1, Math.max(0, (share - when[i] * (1 - FALLS_IN)) / FALLS_IN));
    for (let k = i * 3; k < i * 3 + 3; k++) {
      // It drops like something heavy: slowly at first.
      place.array[k] = from[k] + (to[k] - from[k]) * gone * gone;
      colour.array[k] = clean[k] + (burnt[k] - clean[k]) * gone;
    }
  }
  place.needsUpdate = colour.needsUpdate = true;
}

// Bits of stone and gold round the feet of a god who has been broken.
function brokenPieces() {
  const pieces = [];
  for (let i = 0; i < 22; i++) {
    const uneven = (step) => unevenness(i + step, 7.3);
    const size = 0.012 + uneven(0.1) ** 2 * 0.035;
    const onGround = i > 9;
    const angle = uneven(0.4) * TAU;
    const far = onGround ? 0.4 + uneven(0.7) * 0.2 : 0.17 + uneven(0.7) * 0.07;
    const piece = paint(new IcosahedronGeometry(size, 0), i % 5 === 1 ? "#e0ab35" : "#efe0c2");
    piece.scale(1, 0.7, 0.8 + uneven(0.2) * 0.5);
    pieces.push(
      placeShape(
        piece,
        Math.cos(angle) * far,
        (onGround ? 0 : 0.2) + size * 0.4,
        Math.sin(angle) * far,
        angle,
        i,
      ),
    );
  }
  return mergeGeometries(pieces);
}

// Not the same in every city, nor when the same god is broken again in another reign.
const howBroken = (index, { r = 0, enemy }) =>
  BROKEN_LOOKS[(index + r + (enemy ? 1 : 0)) % BROKEN_LOOKS.length];

// Puts a city's god on the plinth. A city can turn to another god, who comes from another city.
function standGod(model, home, torn = "") {
  if (model.god === home + torn) {
    return;
  }
  model.god = home + torn;
  const god = godShapes(CITY_SPOTS[home].id);
  const plinthDepth = Math.max(0.5, god.depth + 0.06);
  const put = (mesh, shape) => {
    mesh.geometry.dispose();
    mesh.geometry = shape;
  };
  // A long god, like the cat, has a plinth that reaches further out from the wall.
  model.st0.position.z = HALF_DEPTH + 0.55 + ((plinthDepth - 0.5) / 2) * 1.25;
  put(model.plinth, box(0.62, 0.2, plinthDepth, SANDSTONE));
  if (torn) {
    const left = tornGod(CITY_SPOTS[home].id, torn);
    put(model.body, left.gold);
    put(model.neck, left.stone);
  } else {
    put(model.body, god.body);
    put(model.head, god.head);
  }
}

export const DOCK_TOP = 0.2;

// A stone way from the city wall down to the water. It is one unit long, and stretched to fit.
function buildDock() {
  const dock = new Group();
  addMesh(box(0.72, 0.17, 1, "#e6cb95", 0, 0, 0.5), builtMaterial, 0, 0, 0, 0, dock);
  addMesh(
    mergeGeometries([
      box(1.35, 0.17, 0.42, "#dcbb84", 0, 0.002, 0.13),
      box(0.12, 0.38, 0.12, "#dcbb84", -0.62, 0.1, 0.02),
      box(0.12, 0.38, 0.12, "#dcbb84", 0.62, 0.1, 0.02),
    ]),
    builtMaterial,
    0,
    0,
    0,
    0,
    dock,
  );
  world.add(dock);
  return dock;
}

// Puts a city's dock where the city is now, reaching from the river to its wall.
export function placeDock(model) {
  const middle = riverZ(model.x);
  const side = model.z > middle ? 1 : -1;
  const water = quayEdge(model.x, side) - 0.12;
  model.dock.position.set(model.x, 0.03, middle + side * water);
  model.dock.rotation.y = side > 0 ? 0 : Math.PI;
  model.dock.children[0].scale.z = Math.max(0.5, Math.abs(model.z - middle) - 1.15 - water);
}

// How high somebody stands on a city's dock at this place, or 0 where there is no dock.
export function dockHeight(x, z) {
  const model = cityModels.find((city) => city.dock.visible && Math.abs(city.x - x) < 0.42);
  if (!model) {
    return 0;
  }
  const middle = riverZ(model.x);
  const away = (z - middle) * (model.z > middle ? 1 : -1);
  return away > 0 && away < Math.abs(model.z - middle) - 1.1 ? DOCK_TOP : 0;
}

// Nobody works the fields on a quay, or where the boats put down their goods beside it. Gives the nearest x that is clear.
const QUAY = { before: 0.95, after: 2.6 };
export function clearOfQuays(x, z) {
  const model = cityModels?.find(
    (city) => city.dock?.visible && x > city.x - QUAY.before && x < city.x + QUAY.after,
  );
  if (!model) {
    return x;
  }
  const middle = riverZ(model.x);
  const away = (z - middle) * (model.z > middle ? 1 : -1);
  if (away < 0 || away > Math.abs(model.z - middle)) {
    return x;
  }
  return x - model.x < (QUAY.after - QUAY.before) / 2 ? model.x - QUAY.before : model.x + QUAY.after;
}

// Whether somebody would have to cross the ground between a city and its quay to get from one x to the other.
export const quayBetween = (x, otherX, side) =>
  !!cityModels?.some(
    (city) =>
      city.dock?.visible && (city.z > riverZ(city.x) ? 1 : -1) === side && x < city.x !== otherX < city.x,
  );

export function buildCities() {
  cityModels = CITY_SPOTS.map((spot, index) => {
    const group = new Group();
    const x = spot.x;
    const { z } = cityMiddle(index);
    group.position.set(x, 0.04, z);
    world.add(group);
    const white = CITY_LOOKS[spot.id].wall;
    // The old houses drew these numbers, and everything built after them would move without them.
    for (let i = 0; i < 18; i++) {
      scatter();
    }
    const walls = addMesh(cityShape(spot.id, index * 17.3 + 1), builtMaterial, 0, 0, 0, 0, group);
    const gate = gateHeight(spot.id);
    const poles = [-0.42, 0.42].map((side) =>
      cylinder(0.022, 0.016, gate + 0.75, "#8d3a22", side, 0, HALF_DEPTH + 0.19, 6),
    );
    addMesh(mergeGeometries(poles), builtMaterial, 0, 0, 0, 0, group);
    const streamers = [-0.42, 0.42].flatMap((side) => [
      box(0.36, 0.1, 0.02, "#ffffff", side - 0.19, gate + 0.6, HALF_DEPTH + 0.19),
      box(0.27, 0.1, 0.02, "#ffffff", side - 0.145, gate + 0.45, HALF_DEPTH + 0.19),
    ]);
    const mesh2 = addMesh(
      mergeGeometries(streamers),
      material(new Color(spot.flag).lerp(new Color("#d9c9a4"), 0.3)),
      0,
      0,
      0,
      0,
      group,
    );
    const look2 = material("#6d6058", {
      transparent: true,
      opacity: 0.35,
      depthWrite: false,
      flatShading: false,
    });
    const smoke = [...Array(14)].map((item, index2) => {
      const mesh3 = addMesh(smokePuff(3), look2, 0, 0, 0, 0, group);
      mesh3.castShadow = false;
      mesh3.visible = false;
      return mesh3;
    });
    const group2 = new Group();
    group2.position.set(1.25, 0, HALF_DEPTH + 0.55);
    group2.scale.setScalar(1.25);
    group.add(group2);
    // The shapes are filled in by standGod.
    const plinth = addMesh(new BufferGeometry(), builtMaterial, 0, 0, 0, 0, group2);
    const body = addMesh(new BufferGeometry(), goldenLook, 0, 0, 0, 0, group2);
    const head = addMesh(new BufferGeometry(), goldenLook, 0, 0, 0, 0, group2);
    // What only shows once somebody has broken it apart: the raw stone, and the pieces at the god's feet.
    const damage = new Group();
    group2.add(damage);
    addMesh(brokenPieces(), builtMaterial, 0, 0, 0, 0, damage);
    const neck = addMesh(new BufferGeometry(), brokenStoneLook, 0, 0, 0, 0, damage);
    group2.visible = false;
    const model = {
      o: group,
      walls,
      dock: buildDock(),
      x,
      z,
      x0: x,
      z0: z,
      s: spot.s,
      flag: mesh2,
      smoke,
      hot: 0,
      st0: group2,
      plinth,
      body,
      head,
      neck,
      damage,
      up: 0,
      wall: white,
    };
    standGod(model, index);
    return model;
  });
  for (const cityIndex of RIVERSIDE_CITIES) {
    const model = cityModels[cityIndex];
    const parts = [];
    const group = new Group();
    group.position.set(model.x0, 0.04, model.z0);
    for (let i = 0; i < 13; i++) {
      const angle = (i / 13) * TAU;
      const size = 0.1 + scatter() * 0.34;
      parts.push(
        box(
          0.3 + scatter() * 0.7,
          size,
          0.14,
          model.wall,
          Math.cos(angle) * 1.6,
          0,
          Math.sin(angle) * 0.95,
          -angle + Math.PI / 2 + scatter() * 0.2,
        ),
      );
    }
    for (let i = 0; i < 6; i++) {
      parts.push(
        box(
          0.4,
          0.08 + scatter() * 0.2,
          0.36,
          i % 2 ? "#c9a06a" : "#d6b27c",
          -1 + scatter() * 2,
          0,
          -0.5 + scatter() * 1,
          scatter(),
        ),
      );
    }
    for (let i = 0; i < 5; i++) {
      const shape = placeShape(
        paint(new SphereGeometry(0.5 + scatter() * 0.5, 10, 6, 0, TAU, 0, Math.PI / 2), "#e9c78e"),
        -1.5 + i * 0.75,
        -0.03,
        0.2 + scatter() * 0.9 - 0.5,
      );
      shape.scale(1, 0.34, 1);
      parts.push(shape);
    }
    addMesh(mergeGeometries(parts), builtMaterial, 0, 0, 0, 0, group);
    const group2 = new Group();
    group2.position.set(1.25, -0.55, 1.6);
    group2.rotation.set(0.12, 0.2, 0.16);
    group2.scale.setScalar(1.25);
    const look = material("#bfa678");
    addMesh(model.st0.children[1].geometry, look, 0, 0, 0, 0, group2);
    addMesh(model.st0.children[2].geometry, look, 0, 0, 0, 0, group2);
    group.add(group2);
    group.visible = false;
    world.add(group);
    ruins[cityIndex] = {
      o: group,
      god: group2,
    };
  }
}
