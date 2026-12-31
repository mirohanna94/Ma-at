// Runs inside the page: the whole game, with a clock that river-check.mjs moves on. Looks at every boat and everybody on or
// beside the river, and says when one of them goes through another.
import "../../src/main.js";
import { landKinds } from "../../src/art/land-models.js";
import { farPeople } from "../../src/art/people-models.js";
import { CARGO_DECK } from "../../src/art/sailing-boats.js";
import { models } from "../../src/art/shapes.js";
import { renderer, stage } from "../../src/art/stage.js";
import { waterSurface } from "../../src/art/water.js";
import { drawFrame } from "../../src/movement/frame.js";
import { startSinking } from "../../src/movement/boat-sinks.js";
import { barge } from "../../src/movement/boats.js";
import { berthOf, longestWait, outOfLane } from "../../src/movement/river-traffic.js";
import { view, viewGoal } from "../../src/movement/camera.js";
import { riverZ } from "../../src/map/geography.js";
import { fromBoulders, onIsland } from "../../src/map/island.js";
import { fieldEdge, outOnRiver } from "../../src/map/river-shape.js";
import { newGame } from "../../src/rules/new-game.js";
import { beginTowns } from "../../src/rules/towns.js";
import { state } from "../../src/rules/state.js";
import { landMemory } from "../../src/rules/land.js";
import { fleet, sink } from "../../src/rules/boats.js";
import { feluccas } from "../../src/rules/feluccas.js";
import { metalsMove, sendLoad } from "../../src/rules/metals.js";
import { placeEveryone } from "../../src/rules/orders.js";
import { cityCrews } from "../../src/rules/city-crews.js";
import { sendCrew } from "../../src/rules/orders.js";
import { comeBackSurely } from "../../src/rules/later.js";
import { showState } from "../../src/art/show-state.js";
import { leaveTitle } from "../../src/ui/title-wall.js";
import { Matrix4, Vector3 } from "three";

const BOATS = [
  "felucca",
  "feluccaTiedUp",
  "goodsBoat",
  "cedarBoat",
  "cedarBoatTiedUp",
  "cedarBoatRowing",
  "canoe",
  "merchantBoat",
  "raft",
  "shrineBoat",
];
const HULL = 0.22; // what is higher than this above the water can pass over somebody else's side
const PERSON = 0.05;
// How high the floor of each boat is in its own size, where the river must never come.
const DECKS = {
  felucca: 0.36,
  feluccaTiedUp: 0.36,
  goodsBoat: 0.36,
  cedarBoat: CARGO_DECK,
  cedarBoatTiedUp: CARGO_DECK,
  cedarBoatRowing: CARGO_DECK,
  canoe: 0.065,
  merchantBoat: 0.13,
  raft: 0.025,
};
const DRY = 0.015; // over the water at least
const FLOOD_ENDS = 105; // the river of Nubia, further south, never rises

const names = new Map();
const nameOf = (geometry) => {
  if (!names.size) {
    for (const name of BOATS) {
      for (const shape of [models[name], landKinds[name]?.shape]) {
        if (shape) {
          names.set(shape, name);
        }
      }
    }
  }
  return names.get(geometry);
};

// How long and how wide the hull is at the water, in the boat's own size.
const footprints = new Map();
function footprint(geometry, scale) {
  const key = geometry.uuid + scale.y.toFixed(2);
  if (!footprints.has(key)) {
    const { position } = geometry.attributes;
    const box = { minX: 9, maxX: -9, minZ: 9, maxZ: -9 };
    for (let i = 0; i < position.count; i++) {
      if (position.getY(i) * scale.y < HULL) {
        box.minX = Math.min(box.minX, position.getX(i));
        box.maxX = Math.max(box.maxX, position.getX(i));
        box.minZ = Math.min(box.minZ, position.getZ(i));
        box.maxZ = Math.max(box.maxZ, position.getZ(i));
      }
    }
    footprints.set(key, box);
  }
  return footprints.get(key);
}

function hullFrom(name, geometry, matrix) {
  const scale = new Vector3().setFromMatrixScale(matrix);
  const box = footprint(geometry, scale);
  const corner = (x, z) => new Vector3(x, 0, z).applyMatrix4(matrix);
  const middle = corner((box.minX + box.maxX) / 2, (box.minZ + box.maxZ) / 2);
  const end = corner(box.maxX, (box.minZ + box.maxZ) / 2).sub(middle);
  const side = corner((box.minX + box.maxX) / 2, box.maxZ).sub(middle);
  const floor = matrix.elements[13] + DECKS[name] * scale.y;
  const turnsAround = [matrix.elements[12], matrix.elements[14]];
  return { name, floor, turnsAround, x: middle.x, z: middle.z, a: [end.x, end.z], b: [side.x, side.z] };
}

// Who drew whom: the last few functions of the game that led to each person.
const drawnBy = [];
function rememberWho() {
  const place = farPeople.setMatrixAt.bind(farPeople);
  farPeople.setMatrixAt = (index, matrix) => {
    const calls = new Error().stack.split("\n").slice(3, 11);
    drawnBy[index] = calls.map((line) => line.trim().split(" ")[1]).join(" < ");
    place(index, matrix);
  };
}

function look() {
  const boats = [];
  const people = [];
  const matrix = new Matrix4();
  stage.traverseVisible((mesh) => {
    if (mesh === farPeople) {
      for (let i = 0; i < mesh.count; i++) {
        mesh.getMatrixAt(i, matrix);
        const { elements } = matrix;
        if (Math.abs(elements[14] - riverZ(elements[12])) < fieldEdge(elements[12]) + 1) {
          people.push({ x: elements[12], y: elements[13], z: elements[14], who: drawnBy[i] });
        }
      }
    }
    const name = mesh.isMesh && (nameOf(mesh.geometry) || (BOATS.includes(mesh.name) && mesh.name));
    if (!name) {
      return;
    }
    for (let i = 0; i < (mesh.isInstancedMesh ? mesh.count : 1); i++) {
      if (mesh.isInstancedMesh) {
        mesh.getMatrixAt(i, matrix);
      } else {
        mesh.updateMatrix();
        matrix.copy(mesh.matrix);
      }
      const hull = hullFrom(name, mesh.geometry, matrix);
      if (matrix.elements[13] > -3 && Math.abs(hull.z - riverZ(hull.x)) < fieldEdge(hull.x) + 1) {
        boats.push(hull);
      }
    }
  });
  const { x, z } = barge.g.position;
  const turn = barge.g.rotation.y;
  boats.push({
    name: "barge",
    x,
    z,
    a: [Math.cos(turn) * 1.35, -Math.sin(turn) * 1.35],
    b: [Math.sin(turn) * 0.42, Math.cos(turn) * 0.42],
  });
  return { boats, people };
}

const dot = (one, other) => one[0] * other[0] + one[1] * other[1];
const unit = ([x, z]) => [x / Math.hypot(x, z), z / Math.hypot(x, z)];
const reach = ({ a, b }, axis) => Math.abs(dot(a, axis)) + Math.abs(dot(b, axis));
// How deep one is inside the other, or 0. Bow and stern are narrow, so a little is taken off both ends.
function depth(one, other) {
  const apart = [other.x - one.x, other.z - one.z];
  let least = 9;
  for (const axis of [one.a, one.b, other.a, other.b].map(unit)) {
    least = Math.min(least, reach(one, axis) + reach(other, axis) - Math.abs(dot(apart, axis)));
  }
  return Math.max(0, least);
}
const shorter = (hull) => ({ ...hull, a: hull.a.map((length) => length * 0.85) });

const nearest = (list, thing, far) =>
  list.reduce(
    (best, other) => {
      const away = Math.hypot(other.x - thing.x, other.z - thing.z);
      return away < best.away && (!thing.name || other.name === thing.name) ? { away, other } : best;
    },
    { away: far, other: null },
  ).other;

const SLIDES = 0.12; // from this speed on, somebody would see it
const whoIsWet = new Map();
const goingDown = (x) => Math.abs((berthOf("wreck ")?.x ?? 999) - x) < 1.5;
function compare(before, now, seconds) {
  const found = [];
  const speed = (list, thing, far) => {
    const old = nearest(list, thing, far);
    return old && [(thing.x - old.x) / seconds, (thing.z - old.z) / seconds];
  };
  const boats = now.boats.map((boat) => ({ ...shorter(boat), v: speed(before.boats, boat, 0.8) }));
  const alone = ({ x, z }) => now.boats.every((boat) => Math.hypot(boat.x - x, boat.z - z) > 1.6);
  for (const person of now.people) {
    const { x, z } = person;
    const diving = person.who?.includes("raftAndDivers");
    if (!diving && outOnRiver(x, z) > 0.15 && alone(person)) {
      whoIsWet.set(person.who, (whoIsWet.get(person.who) ?? 0) + seconds);
      found.push({ kind: "person on the water", x, z: z - riverZ(x), deep: outOnRiver(x, z), size: [] });
    }
  }
  for (const { name, floor, x, z, a, b, turnsAround } of boats) {
    // A boat goes where her bow points.
    const old = nearest(before.boats, { name, x, z }, 0.8);
    const went = old?.turnsAround && turnsAround.map((at, i) => (at - old.turnsAround[i]) / seconds);
    const slides = went && Math.abs(dot(went, unit(Math.hypot(...a) > Math.hypot(...b) ? b : a)));
    if (slides > SLIDES) {
      found.push({ kind: `${name} goes sideways`, x, z: z - riverZ(x), deep: slides, size: went });
    }
    // One that is going down fills up, of course.
    if (floor < waterSurface() + DRY && x < FLOOD_ENDS && !goingDown(x)) {
      const deep = waterSurface() + DRY - floor;
      found.push({ kind: `water inside a ${name}`, x, z: z - riverZ(x), deep, size: [] });
    }
    // Bow, stern and both sides against the island and the boulders.
    for (const [dx, dz] of [a, b, a.map((far) => -far), b.map((far) => -far)]) {
      const [atX, d] = [x + dx, z + dz - riverZ(x + dx)];
      const deep = Math.max(onIsland(atX, d), -fromBoulders(atX, d));
      if (deep > 0.05) {
        found.push({ kind: `${name} + the island`, x: atX, z: d, deep, size: [] });
        break;
      }
    }
  }
  for (let i = 0; i < boats.length; i++) {
    for (let j = i + 1; j < boats.length; j++) {
      const [one, other] = [boats[i], boats[j]];
      const deep = Math.abs(one.x - other.x) < 3 ? depth(one, other) : 0;
      if (deep > 0.03) {
        found.push({
          kind: [one.name, other.name].sort().join(" + "),
          x: one.x,
          z: one.z - riverZ(one.x),
          deep,
          size: [Math.hypot(...one.a), Math.hypot(...one.b), Math.hypot(...other.a), Math.hypot(...other.b)],
        });
      }
    }
    for (const person of now.people) {
      const boat = boats[i];
      // The divers climb out onto their raft.
      if (boat.name === "raft" || Math.abs(person.x - boat.x) > 2) {
        continue;
      }
      const body = { x: person.x, z: person.z, a: [PERSON, 0], b: [0, PERSON] };
      const deep = depth(boat, body);
      const own = speed(before.people, person, 0.5);
      const fishing = person.who?.includes("twoFishermen") && Math.abs(person.x - boat.x) < 0.3;
      const crew = /drawSailors|drawBargeCrew/.test(person.who);
      const aboard =
        crew || fishing || (own && boat.v && Math.hypot(own[0] - boat.v[0], own[1] - boat.v[1]) < 0.5);
      if (deep > 0.02 && !aboard) {
        whoIsWet.set(person.who, (whoIsWet.get(person.who) ?? 0) + seconds);
        found.push({
          kind: `${boat.name} + person`,
          x: boat.x,
          z: boat.z - riverZ(boat.x),
          deep,
          size: [Math.hypot(...boat.a), Math.hypot(...boat.b), person.x - boat.x, person.z - boat.z],
        });
      }
    }
  }
  return found;
}

let paint = null;
const pages = {
  // For pictures: the same river, seen from close by.
  film(seconds, step, camera, picture = false) {
    if (picture) {
      renderer.render = paint;
    }
    for (let i = 0; i < Math.round(seconds / step); i++) {
      Object.assign(view, camera);
      Object.assign(viewGoal, camera);
      drawFrame(step);
    }
    renderer.render = () => {};
    return berthOf("wreck ");
  },
  // A busy river: every city works, metal and goods are on their way, and a boat has gone down.
  begin(season, sunk, cargo = "stone") {
    window.requestAnimationFrame = () => 0;
    paint ??= renderer.render.bind(renderer);
    renderer.render = () => {};
    rememberWho();
    leaveTitle();
    newGame();
    beginTowns();
    document.getElementById("hud").hidden = false;
    Object.assign(state, { q: [], turn: 7, year: 3, season, grain: 200, gold: 20, stone: 5, atQuarry: 30 });
    state.flood = "over"; // the highest that the water comes
    state.cities.forEach((city) => (city.folk = 80));
    state.metals = {
      id: 0,
      loads: [],
      store: {},
      heap: 0,
      arms: { men: 0, q: 0 },
      found: 1,
      herders: "paid",
    };
    landMemory().crafts.copper.work = 5;
    for (let i = 0; i < 2; i++) {
      fleet().boats.push({ id: ++fleet().id, n: "Extra " + i, built: 0 });
    }
    Object.assign(feluccas(), { met: 1 });
    const jobs = {
      1: "wood",
      2: "mine",
      3: "scrolls",
      4: "site",
      5: "looms",
      6: "copper",
      7: "smithy",
      8: "quarry",
    };
    for (const [city, place] of Object.entries(jobs)) {
      const crew = cityCrews().find((one) => one.city === +city && one.nth === 0);
      if (crew) {
        sendCrew(crew, place);
      }
    }
    sendLoad("copper", 3, 7);
    sendLoad("gold", 3, 4);
    sendLoad("papyrus", 1, "palace", 3);
    sendLoad("linen", 1, "palace", 5);
    sendLoad("acacia", 1, "palace", 1);
    if (sunk) {
      const [boat] = fleet().boats;
      sink({ id: "check", from: 82, to: 4, metal: cargo, n: 0.4, of: 1, months: 1 }, boat);
      const { news } = fleet();
      comeBackSurely("boat-divers", 1, news);
      delete fleet().news;
      if (sunk === "now") {
        startSinking(news);
      }
    }
    placeEveryone();
    state.last[season] = { ...state.at };
    showState();
    Object.assign(view, { d: 140, x: 35 });
    Object.assign(viewGoal, { d: 140, x: 35 });
  },
  // Lets this many seconds go by. The barge sails somewhere now and then, and a month passes now and then.
  run(seconds, step, start = 0) {
    const found = {};
    let before = null;
    let worst = 0;
    let waited = 0;
    let swerved = 0;
    const steps = Math.round(seconds / step);
    for (let i = 0; i < steps; i++) {
      const time = start + i * step;
      if (Math.floor(time / 25) !== Math.floor((time - step) / 25)) {
        const goals = [59.7, -6.6, 80, 12, -6.6];
        barge.sailTo(goals[Math.floor(time / 25) % goals.length], Math.floor(time / 25) % 2 ? -1 : 1, 14);
        // The game would call it home at once.
        state.port = null;
      }
      if (Math.floor(time / 40) !== Math.floor((time - step) / 40) && state.aud > 1) {
        state.aud--;
        metalsMove();
      }
      Object.assign(view, { d: 140, x: 35 });
      Object.assign(viewGoal, { d: 140, x: 35 });
      drawFrame(step);
      const now = look();
      if (before && i > 20) {
        for (const { kind, x, z, deep, size } of compare(before, now, step)) {
          const row = (found[kind] ??= { seconds: 0, deepest: 0, at: "", first: time });
          row.seconds += step;
          if (deep > row.deepest) {
            Object.assign(row, {
              deepest: +deep.toFixed(2),
              at: `x ${x.toFixed(1)}, ${z.toFixed(2)} from the middle, at ${time.toFixed(1)} s (${size.map((n) => n.toFixed(2)).join(" ")})`,
            });
          }
        }
      }
      before = now;
      waited = Math.max(waited, longestWait());
      swerved += outOfLane() / steps;
      worst = Math.max(worst, now.people.length);
    }
    return {
      found,
      whoIsWet: [...whoIsWet],
      waited,
      swerved,
      people: worst,
      boats: before.boats.length,
      reach: before.boats.map((b) => b.name).join(),
    };
  },
};
window.riverCheck = pages;
