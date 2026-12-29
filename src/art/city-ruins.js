// What is left of a house in a growing city: burned, with black walls and beams that have come down, or empty, without its roof
// and with the sand in it. And the fires and the smoke while it burns.
import { ConeGeometry, InstancedMesh, MeshBasicMaterial, Object3D } from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { dome, smokePuff } from "./round-shapes.js";
import { box, builtMaterial, paint } from "./shapes.js";
import { world } from "./stage.js";
import { aged } from "./worn.js";
import { chance } from "../lib/chance.js";
import { TAU } from "../lib/maths.js";

export const KINDS_OF_RUIN = 4;
const WIDE = 0.44; // as wide as the ruins are made
const DEEP = 0.42;
const THICK = 0.045;
const PIECES = 4; // each wall has broken off at as many heights
const CHARRED = ["#4a3a30", "#6b5341", "#38302b", "#8a6c51", "#574437"];
const MUD = ["#c99f69", "#bf9460", "#d3aa75"];
const SAND = "#dcb57c";
const MOST_FIRES = 120;
const PUFFS = 13; // to a column of smoke
const MOST_SMOKES = 30;

function brokenWalls(dice, colours, least, most) {
  const parts = [];
  const doorAt = Math.floor(dice() * PIECES);
  for (const side of [-1, 1]) {
    let height = least + dice() * (most - least);
    for (let i = 0; i < PIECES; i++) {
      height = Math.min(most, Math.max(least, height + (dice() - 0.5) * most * 0.8));
      const colour = colours[Math.floor(dice() * colours.length)];
      const at = (i + 0.5) / PIECES - 0.5;
      const inDoor = side > 0 && i === doorAt;
      parts.push(
        box(
          WIDE / PIECES,
          inDoor ? 0.02 : height,
          THICK,
          colour,
          at * WIDE,
          0,
          side * (DEEP / 2 - THICK / 2),
        ),
        box(
          THICK,
          height * (0.7 + dice() * 0.3),
          DEEP / PIECES,
          colour,
          side * (WIDE / 2 - THICK / 2),
          0,
          at * DEEP,
        ),
      );
    }
  }
  return parts;
}

const beam = (long, dice) =>
  box(long, 0.022, 0.022, CHARRED[2])
    .rotateZ((dice() - 0.5) * 1.1)
    .rotateY(dice() * TAU)
    .translate((dice() - 0.5) * 0.2, 0.1 + dice() * 0.05, (dice() - 0.5) * 0.2);

function burnedHouse(kind) {
  const dice = chance(kind * 17 + 3);
  return [
    ...brokenWalls(dice, CHARRED, 0.05, 0.34),
    box(WIDE * 0.86, 0.03, DEEP * 0.86, "#4b4039"),
    dome(0.13, 0.08, "#5c5048", (dice() - 0.5) * 0.15, 0.02, (dice() - 0.5) * 0.12, 7),
    ...Array.from({ length: 4 }, () => beam(0.24 + dice() * 0.12, dice)),
  ];
}

function emptyHouse(kind) {
  const dice = chance(kind * 23 + 9);
  const side = dice() < 0.5 ? -1 : 1;
  return [
    ...brokenWalls(dice, MUD, 0.08, 0.27),
    box(WIDE * 0.86, 0.04, DEEP * 0.86, SAND),
    dome(0.2, 0.1, SAND, (dice() - 0.5) * 0.1, 0.02, (dice() - 0.5) * 0.1, 9),
    // Against one wall it lies deeper.
    dome(0.24, 0.15, "#d6ae76", side * WIDE * 0.5, -0.01, (dice() - 0.5) * 0.12, 9),
    box(0.02, 0.02, DEEP * 0.8, "#7d5a3a")
      .rotateX(0.35)
      .translate(side * -0.08, 0.13, 0),
  ];
}

function copiesOf(shape, look, most) {
  const copies = new InstancedMesh(shape, look, most);
  copies.count = 0;
  copies.frustumCulled = false;
  copies.visible = false;
  world.add(copies);
  return copies;
}

export const ruins = { burned: [], empty: [] };
let flames;
let smoke;
let flameLook;

// `most` is how many houses there are altogether.
export function buildRuins(most) {
  for (let kind = 0; kind < KINDS_OF_RUIN; kind++) {
    for (const [name, parts] of [
      ["burned", burnedHouse(kind)],
      ["empty", emptyHouse(kind)],
    ]) {
      const copies = copiesOf(aged(mergeGeometries(parts)), builtMaterial, most);
      copies.castShadow = copies.receiveShadow = true;
      ruins[name].push(copies);
    }
  }
  const tongue = (wide, high, colour, x, z) =>
    paint(new ConeGeometry(wide, high, 5).translate(x, high / 2, z), colour);
  flameLook = new MeshBasicMaterial({ vertexColors: true });
  flames = copiesOf(
    mergeGeometries([
      tongue(0.12, 0.34, "#e2571c", 0, 0),
      tongue(0.08, 0.24, "#f08a24", 0.09, 0.03),
      tongue(0.07, 0.2, "#e2571c", -0.09, -0.04),
      tongue(0.06, 0.4, "#ffc247", 0.01, 0.05),
    ]),
    flameLook,
    MOST_FIRES,
  );
  smoke = copiesOf(
    smokePuff(),
    new MeshBasicMaterial({ color: "#4d4640", transparent: true, opacity: 0.13, depthWrite: false }),
    MOST_SMOKES * PUFFS,
  );
}

const place = new Object3D();

export function startFires() {
  flames.count = smoke.count = 0;
}

// `strong` goes from 0 to 1, and back to 0 when the fire dies down.
export function drawFire(x, y, z, size, strong, time, number) {
  if (flames.count >= MOST_FIRES || strong < 0.02) {
    return;
  }
  const flicker = 0.8 + Math.sin(time * 11 + number * 2.3) * 0.14 + Math.sin(time * 17 + number) * 0.1;
  place.position.set(x, y, z);
  place.rotation.set(0, number * 1.7 + Math.sin(time * 3 + number) * 0.3, 0);
  place.scale.set(size * strong, size * strong * flicker, size * strong);
  place.updateMatrix();
  flames.setMatrixAt(flames.count++, place.matrix);
}

// The wind comes from the north, and blows it south. A thin smoke is made of smaller puffs that don’t rise as high.
export function drawSmoke(x, y, z, size, strong, time, number) {
  if (smoke.count + PUFFS > MOST_SMOKES * PUFFS || strong < 0.02) {
    return;
  }
  for (let i = 0; i < PUFFS; i++) {
    const rise = (time * 0.09 + i / PUFFS + number * 0.37) % 1;
    const swell = (1.6 + rise * 6.5) * Math.min(1, rise * 6) * (rise > 0.65 ? (1 - rise) / 0.35 : 1);
    place.position.set(
      x + rise * rise * 2.1 * size * strong,
      y + rise * 2.6 * size * (0.4 + strong * 0.6),
      z + Math.sin(rise * 5 + number) * 0.12,
    );
    place.rotation.set(0, i + number, 0);
    place.scale.setScalar(Math.max(0.001, swell * size * strong));
    place.updateMatrix();
    smoke.setMatrixAt(smoke.count++, place.matrix);
  }
}

export function finishFires() {
  for (const copies of [flames, smoke]) {
    copies.visible = copies.count > 0;
    copies.instanceMatrix.needsUpdate = true;
  }
}
