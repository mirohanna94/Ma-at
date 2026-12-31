// Every worn and broken look can be made. Each is only built once the map needs it, so nothing else would notice a mistake.
import assert from "node:assert/strict";
import { test } from "node:test";

globalThis.matchMedia ??= () => ({ matches: false });

const { buildLandModels, landKinds, STATUES } = await import("../src/art/land-models.js");
const { osirisModel } = await import("../src/art/osiris-statue.js");
const { STATUE_SIZE } = await import("../src/art/land-marks.js");
const { BROKEN_LOOKS, tornGod } = await import("../src/art/gods.js");
const { loadModels } = await import("../src/art/shapes.js");
const { monumentModel } = await import("../src/art/monuments.js");
const { brokenMonument } = await import("../src/art/broken-monuments.js");
const { CITY_SPOTS } = await import("../src/map/geography.js");

const isSolid = (shape, name) => {
  const { array } = shape.attributes.position;
  assert.ok(array.length > 100, `${name} is empty`);
  assert.ok(
    array.every((value) => Number.isFinite(value)),
    `${name} has a broken corner`,
  );
};

test("every statue in a city can wear through all its looks", () => {
  loadModels();
  buildLandModels();
  // Whatever a city puts up has a size in land-marks.js, also the stones for a battle that was won or lost.
  const put = Object.keys(STATUE_SIZE).map((kind) => (kind === "pharaoh" ? "seatedPharaoh" : kind));
  for (const kind of new Set([...STATUES, ...put])) {
    for (const look of ["", 1, 2, 3]) {
      isSolid(landKinds[kind + look].shape, kind + look);
    }
  }
});

test("Osiris has all his looks, and every golden god can be torn", () => {
  for (const look of [0, 1, 2, 3, "down"]) {
    osirisModel(look).children.forEach((part) => isSolid(part.geometry, "Osiris " + look));
  }
  for (const { id } of CITY_SPOTS) {
    for (const look of BROKEN_LOOKS) {
      const { gold, stone } = tornGod(id, look);
      isSolid(gold, id);
      isSolid(stone, id);
    }
  }
});

test("every building has all its looks, torn or only old", () => {
  for (const type of ["temple", "pyramid", "obelisks", "quay", "fort"]) {
    for (const stage of [1, 2, 3]) {
      for (const torn of [false, true]) {
        const parts = [];
        brokenMonument(type, stage, torn, monumentModel(type, 1)).traverse(
          (part) => part.geometry && parts.push(part),
        );
        assert.ok(parts.length, type);
        parts.forEach((part) => isSolid(part.geometry, type + stage));
      }
    }
  }
});
